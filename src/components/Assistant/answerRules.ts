// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The rules the drawer enforces on whatever an engine hands it, so that a faulty answer can never
 * show more than the contract allows. The drawer reads only the fields of the contract: anything
 * else on an answer object (a private field, a code) is never drawn.
 */
import { groupOf } from '@/services/assistant/buildEngine'
import {
  ASSISTANT_NOT_HELD_NOTE,
  ASSISTANT_NOT_HELD_TEXT,
  type AssistantAnswer,
  type AssistantChoice,
  type AssistantDirect,
  type AssistantGroup,
  type AssistantNameCard,
  type AssistantRow,
  type AssistantSource,
} from '@/services/assistant/contract'
import { COPY } from './copy'

/** An answer the drawer can draw: everything except the failure state, which has its own notice. */
export type RenderableAnswer = Exclude<AssistantAnswer, { state: 'data-not-loaded' }>

/** A module's own text, shown in a box after a built sentence about that module (not in the contract yet). */
export interface PassageBox {
  heading: string
  text: string
}

export interface PreparedAnswer {
  state: RenderableAnswer['state']
  question: string
  answerText: string
  note: string
  passage: PassageBox | null
  direct: AssistantDirect | null
  source: AssistantSource | null
  nameCard: AssistantNameCard | null
  choices: AssistantChoice[]
  groups: AssistantGroup[]
  /** True when the Hub holds nothing: no groups, no card, no direct answer. */
  held: boolean
  /** True when a direct answer lacked evidence and the drawer drew "resources only" instead. */
  downgraded: boolean
}

const filled = (s: string | null | undefined): s is string =>
  typeof s === 'string' && s.trim().length > 0

/** Scrub duplicated "Classical Classical" phrasing and raw internal citation parentheticals `(PAGE:...)` / `(GL:...)`. */
function sanitizeAssistantCopy(text: string): string {
  return (
    text
      .replace(/\bClassical\s+Classical\b/gi, 'Classical')
      .replace(/[ \t]*\((?:PAGE|GL|LM|TOOL|BT):[^)]+\)/g, '')
      // Spaces only: the answer is shown with its line breaks.
      .replace(/(\S)[ \t]{2,}/g, '$1 ')
      .trim()
  )
}

/** A direct answer needs a value and complete evidence. Otherwise it is not one. */
export function validDirect(direct: AssistantDirect | undefined): AssistantDirect | null {
  if (!direct || !filled(direct.value)) return null
  const e = direct.evidence
  if (!e || ![e.kind, e.title, e.tag, e.revision].every(filled)) return null
  return direct
}

function strongGroups(groups: readonly AssistantGroup[] | undefined): AssistantGroup[] {
  const shown = (groups ?? []).filter((group) => group.rows.length > 0)
  const strong = shown.filter((group) => !group.late)
  return strong.length ? strong : shown.slice(0, 1)
}

export function prepareAnswer(answer: RenderableAnswer): PreparedAnswer {
  const groups = strongGroups(answer.groups)
  const rawPassage =
    (answer as { passage?: PassageBox }).passage &&
    filled((answer as { passage?: PassageBox }).passage?.text)
      ? ((answer as { passage?: PassageBox }).passage as PassageBox)
      : null
  const passage = rawPassage
    ? { ...rawPassage, text: sanitizeAssistantCopy(rawPassage.text) }
    : null
  const common = {
    state: answer.state,
    question: answer.question,
    passage,
    groups,
  }

  if (answer.state === 'not-held') {
    return {
      ...common,
      answerText: filled(answer.answerText) ? answer.answerText : ASSISTANT_NOT_HELD_TEXT,
      note: filled(answer.note) ? answer.note : ASSISTANT_NOT_HELD_NOTE,
      direct: null,
      source: null,
      nameCard: null,
      choices: [],
      groups: [],
      held: true,
      downgraded: false,
    }
  }

  let direct: AssistantDirect | null = null
  let downgraded = false
  let note = answer.note ?? ''
  let source: AssistantSource | null = null

  if (answer.state === 'direct') {
    direct = validDirect(answer.direct)
    // a direct answer kept from before 6 Dec 2026 that was read from a revision record is not shown: resources only
    if (direct && (isRevisionTag(direct.tag) || isRevisionTag(direct.evidence.tag))) direct = null
    downgraded = !direct
    if (downgraded && !note.includes(COPY.noDirect)) note = `${note} ${COPY.noDirect}`.trim()
    source = answer.source ?? null
    // Without a valid direct answer the source is only the closest one.
    if (source && !direct) source = { ...source, label: 'Closest source' }
  } else if (answer.state === 'resources') {
    source = answer.source ?? null
    if (source && source.label !== 'Closest source') source = { ...source, label: 'Closest source' }
  }

  // an answer kept from before 6 Dec 2026 may name the Content Revisions page, the changelog or a release note: never shown
  if (source && isRevisionTag(source.tag)) source = null
  const card = answer.state === 'name' ? (answer.nameCard ?? null) : null
  const nameCard = card && !isRevisionTag(card.tag) ? card : null
  const choices =
    answer.state === 'choices' ? (answer.choices ?? []).filter((c) => !isRevisionTag(c.tag)) : []
  const held =
    groups.length === 0 &&
    !direct &&
    !nameCard &&
    choices.length === 0 &&
    (answer.state !== 'name' || Boolean(card && isRevisionTag(card.tag)))

  const rawAnswerText = filled(answer.answerText)
    ? answer.answerText
    : nameCard
      ? COPY.answerName
      : COPY.answerDefault
  return {
    ...common,
    answerText: sanitizeAssistantCopy(rawAnswerText),
    note: note ? sanitizeAssistantCopy(note) : note,
    direct: direct ? { ...direct, value: sanitizeAssistantCopy(direct.value) } : null,
    source,
    nameCard: nameCard
      ? {
          ...nameCard,
          extract: nameCard.extract ? sanitizeAssistantCopy(nameCard.extract) : nameCard.extract,
        }
      : null,
    choices,
    held,
    downgraded,
  }
}

/** The Content Revisions page, the changelog and release notes: an answer kept from before 6 Dec 2026 may name them; never shown. */
export function isRevisionTag(tag: string | undefined | null): boolean {
  return !!tag && /^(?:PAGE:revisions$|PAGE:changelog$|CHG:)/.test(tag)
}

const ASSESSMENT_BITS_RE =
  /^assessment:([a-z0-9-]+?)-(?:128|192|256|384|512|768|1024|2048|3072|4096)$/

/** Ordered unique candidate tags for matching a loaded entity profile ("At a glance" card). */
export function profileCandidateTags(answer: RenderableAnswer, prepared: PreparedAnswer): string[] {
  const tags: string[] = []
  const push = (tag: string | undefined | null) => {
    if (tag && !isRevisionTag(tag) && !tags.includes(tag)) tags.push(tag)
  }
  if (answer.state === 'name' && answer.nameCard) push(answer.nameCard.tag)
  if (answer.state === 'direct') {
    push(answer.direct.tag)
    if (prepared.source) push(prepared.source.tag)
  }
  const named = answer.namedTags ?? []
  const specificNamed = named.filter((t) => t !== 'GL:post-quantum-cryptography')
  for (const tag of specificNamed) push(tag)
  for (const tag of specificNamed) {
    const m = ASSESSMENT_BITS_RE.exec(tag)
    if (m) push(`GL:${m[1]}`)
  }
  return tags
}

const REGION_LABEL: Record<string, string> = {
  GLOBAL: 'Global',
  EU: 'EU',
  US: 'US',
  UK: 'UK',
  APAC: 'APAC',
  LATAM: 'LATAM',
  MENA: 'MENA',
  AFRICA: 'Africa',
  NORTH_AMERICA: 'North America',
}

/** Formats card dimension strings so internal region codes (`PQC-REGION-EU`, `PQC-REGION-GLOBAL`) render in plain English. */
export function formatDims(dims: string | null | undefined): string | null {
  if (!dims || !dims.trim()) return null
  return dims.replace(/\bPQC-REGION-([A-Z0-9_-]+)/g, (_, code: string) => {
    const key = code.toUpperCase().replace(/-/g, '_')
    return REGION_LABEL[key] ?? code.replace(/[-_]+/g, ' ')
  })
}

/** A data file revision or check date an answer kept from before 6 Dec 2026 may carry in its evidence ("Data file x_r3", "Verified 2026-09-08, x_r6"). */
const OLD_REVISION = /\b(?:Verified \d{4}-\d{2}-\d{2}(?:, [\w-]+)?|Data file [\w-]+)/g

/**
 * Evidence line of a direct answer: the engine's own line (which keeps a successor answer's quoted proof and source), built the same
 * way when it has none. No data file, revision or check date is shown, even in an answer kept from before they were removed (owner
 * decision 6 Dec 2026): such a stored revision reads "Source document checked".
 */
export function evidenceLine(d: AssistantDirect): string {
  if (filled(d.evidence.line))
    return d.evidence.line.replace(OLD_REVISION, 'Source document checked')
  return `Evidence: ${d.evidence.kind}: ${d.evidence.title} (${d.evidence.tag}). Source document checked. Checked against the record.`
}

/** Source line text. */
export function sourceLineText(s: AssistantSource): string {
  return `${s.label}: ${s.kind}: ${s.title} (${s.tag})`
}

/** The shortened source line: "From: <kind>: <title> (<tag>)" or "Closest: ...". */
export function shortSourceLine(s: AssistantSource): string {
  const label = s.label === 'Closest source' ? COPY.sourceClosest : COPY.sourceFrom
  return `${label}: ${s.kind}: ${s.title} (${s.tag})`
}

/** Every row tag in an answer, for a saved answer (tags only, never the rows' text). */
export function rowTagsOf(answer: RenderableAnswer): string[] {
  const tags = new Set<string>()
  for (const group of strongGroups(answer.groups)) for (const row of group.rows) tags.add(row.tag)
  if (answer.state === 'name' && answer.nameCard) tags.add(answer.nameCard.tag)
  if (answer.state === 'choices') for (const c of answer.choices ?? []) tags.add(c.tag)
  return [...tags].filter((t) => !isRevisionTag(t)) // never saved or counted: see `isRevisionTag`
}

export function resourceCount(answer: RenderableAnswer): number {
  return rowTagsOf(answer).length
}

/** The tag of the answer's source, for a saved answer. */
export function sourceTagOf(answer: RenderableAnswer): string | undefined {
  const tag =
    answer.state === 'direct' || answer.state === 'resources' ? answer.source?.tag : undefined
  return tag && !isRevisionTag(tag) ? tag : undefined
}

/** A name card as a row, so the one row action and the record viewer can take it. */
export function nameCardAsRow(card: AssistantNameCard): AssistantRow {
  return {
    kind: card.kind,
    tag: card.tag,
    ...(card.type ? { type: card.type } : {}),
    title: card.title,
    source: null,
    status: null,
    dims: null,
    extract: card.extract,
    paidReferenceOnly: false,
    action: 'Go to page',
    link: card.link,
    goLink: card.goLink,
    // the record's own group, as the engine files it (a workshop step saved without its type is known by its tag)
    group: groupOf(
      card.link,
      card.type ?? (card.tag.includes('/w:') ? 'step' : '')
    ) as AssistantRow['group'],
  }
}

/** A named choice as a row. */
export function choiceAsRow(choice: AssistantChoice): AssistantRow {
  return {
    kind: choice.kind,
    tag: choice.tag,
    title: choice.title,
    source: null,
    status: null,
    dims: null,
    extract: '',
    paidReferenceOnly: false,
    action: 'Go to page',
    link: choice.goLink,
    goLink: choice.goLink,
    group: 'Data pages',
  }
}
