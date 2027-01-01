// SPDX-License-Identifier: AGPL-3.0-only
import type { PersonaId } from '@/data/personaIds'
import {
  ASSISTANT_GROUPS,
  ASSISTANT_NOT_HELD_NOTE,
  ASSISTANT_NOT_HELD_TEXT,
  assistantGoLink,
  type AssistantAnswer,
  type AssistantContext,
  type AssistantGroup,
  type AssistantGroupName,
  type AssistantHomeLesson,
  type AssistantRecordLink,
  type AssistantIntent,
  type AssistantRow,
  type AssistantRowAction,
  type AssistantSource,
} from './contract'
import { ensureKnowledgeShard, loadKnowledgeReader } from '@/services/knowledge/knowledgeReader'
import type { KnowledgeCore } from '@/services/knowledge/knowledgeTypes'
import { loadKnowledgeText } from '@/services/knowledge/knowledgeText'
import { buildEngineInput, stripRecordKey } from './buildEngine'
import patternFile from './data/answer.generated.json'
import dataFile from './data/data.generated.json'
import { Answerer } from './engine/answerer'
import { HubAnswers, type HubNeed } from './engine/hubAnswers'
import type { NeedVectorData } from './engine/needMatcher'
import needs from './data/needs.generated.json'
import needVectors from './data/needVectors.generated.json'
import questionMatcher from './data/questionMatcher.generated.json'
import { readable } from './engine/hubText'
import { hubQuantumData } from './hubQuantumData'
import { FAQ_DATA } from '@/components/FAQ/faqData'
import { buildOverview } from './overviewBuilder'
import { pageTagFor } from './pageTag'
import { homeLessonOf, recordLinkOf } from './recordLinks'
import type { Reading } from './engine/engine'
import { hasCertOrMipCue, queryCertsAndMip } from './engine/certMipReader'
import { hasCveCue, queryCves } from './engine/cveReader'
import { queryProductList } from './engine/productListReader'
import { queryAlgorithmStatus } from './engine/algorithmStatusReader'
import { queryLinks } from './engine/linkReader'
import { notStatable, offTopic } from './engine/answerFit'
import { isPlainLookup } from './engine/plainLookup'
import { UNCHECKED } from './engine/statementReader'
import { queryWorldAndCity, type WorldCityData } from './engine/worldCityReader'

/**
 * Loads the knowledge files and the engine and answers on the thread it runs on: the page's own thread where Web Workers
 * are not available, otherwise the worker (`engine.worker.ts`). Its imports are static on purpose: a worker is built as one
 * file, and the page's own thread loads this whole file only when there is no worker. Nothing here runs until the first question. A failed
 * load is never remembered, and it rejects: `adapter.ts` turns that into the data-not-loaded state.
 */

interface Loaded {
  answerer: Answerer
  /** The reader that builds an answer from the Hub's records. */
  hub: HubAnswers
  coreIdSet: ReadonlySet<string>
  /** A resource row for a record, showing the words of it that match the question. */
  rowOf: (id: string, extract: string) => Raw | null
  /** The kind and title of a record, for the evidence line. */
  /** What the record was checked against; null when a rule has no source to cite. */
  revisionOf: (tag: string) => string | null
  labelOf: (tag: string) => { kind: string; title: string } | null
  core: KnowledgeCore
  roles: Set<string>
  intents: Record<string, { label: string; direct: boolean }>
  /** The kind chip of a row: the engine's chip for the record's type, or the record's own kind when the engine has none. */
  chip: (tag: string, engineKind: string) => string
  /** Where a row opens: the engine's address, except a short `/go/` address, which becomes the record's own address. */
  address: (tag: string, engineLink: string) => string
  /** The knowledge tag of the page the learner is on (given as a tag or an address), or null when the page is not a record. */
  pageTag: (page: string | null | undefined) => string | null
  /** The knowledge record's type of a tag, or `undefined` when the tag is not a record of the knowledge file. */
  typeOf: (tag: string) => string | undefined
  /** What the knowledge file says about a record beside an answer: its home lesson and the link of its kind. */
  about: (
    tag: string,
    link: string
  ) => { homeLesson: AssistantHomeLesson | null; recordLink: AssistantRecordLink | null }
}

let loading: Promise<Loaded> | null = null

/** The PQC City and World Globe records: given by the page when a question can need them, never loaded here. */
let worldCityData: WorldCityData | null = null
export function setWorldCityData(data: WorldCityData | null): void {
  worldCityData = data
}

const YES_NO_VALUE = /^(?:yes|no|true|false)$/i
const YES_NO_QUESTION =
  /^\s*(?:is|are|was|were|does|do|did|can|could|must|should|will|would|has|have|may)\b/i

/**
 * Last check before a value is shown as a direct answer: when in doubt, resources only. A value that was cut short is
 * never shown, and a bare yes or no answers only a question that can be answered yes or no ("What does CNSA 2.0 require?"
 * is not one), and neither is the mark that says whether a rule asks for post-quantum cryptography.
 */
export function directValueFits(
  question: string,
  value: string,
  field: string | null = null
): boolean {
  const text = value.trim()
  if (!text || text.endsWith('…')) return false
  const yesNo = YES_NO_QUESTION.test(question)
  if (YES_NO_VALUE.test(text) && !yesNo) return false
  // a record's "requires post-quantum cryptography" mark never emits raw enum strings ("expected", "guidance") as a direct fact
  if (field === 'requires_pqc' && (!yesNo || !YES_NO_VALUE.test(text))) return false
  return true
}

async function load(): Promise<Loaded> {
  const [reader, text] = await Promise.all([loadKnowledgeReader(), loadKnowledgeText()])
  // Load the patents shard lazily for the Assistant (questions and releases are omitted from Assistant answers).
  if (reader.core.shards?.patents) {
    await ensureKnowledgeShard('patents').catch(() => undefined)
  }
  const { model, catalogue, statements } = buildEngineInput(reader.core, text)
  class GuardedAnswerer extends Answerer {
    override direct(
      question: string,
      reading: Reading,
      groups?: Parameters<Answerer['direct']>[2]
    ) {
      const found = super.direct(question, reading, groups)
      return found && directValueFits(question, String(found.value), found.field ?? null)
        ? found
        : null
    }
  }
  const hub = new HubAnswers(
    reader.core,
    text,
    FAQ_DATA.flatMap((c) => c.items.map(({ question, answer }) => ({ question, answer }))),
    hubQuantumData(),
    needs as HubNeed[],
    needVectors as NeedVectorData,
    questionMatcher
  )
  // read while the Assistant opens, so the first question does not wait for it
  hub.questions()
  const answerer = new GuardedAnswerer(dataFile, catalogue, model, patternFile, statements, {})
  const spec = dataFile as unknown as {
    roles: { roles: Record<string, unknown> }
    intents: { intents: Record<string, { label: string; direct: boolean }> }
    rows: { kind_chip: Record<string, string> }
  }
  const chip = (tag: string, engineKind: string): string => {
    const rec = reader.get(tag)
    if (!rec || rec.type in spec.rows.kind_chip) return engineKind
    return rec.kind.charAt(0).toUpperCase() + rec.kind.slice(1)
  }
  const address = (tag: string, engineLink: string): string =>
    engineLink.startsWith('/go/')
      ? (reader.get(tag)?.link ?? engineLink)
      : stripRecordKey(engineLink)
  const resourceOf = new Map(
    catalogue.resources.flatMap((r) => r.record_ids.map((id) => [id, r] as const))
  )
  return {
    answerer,
    hub,
    coreIdSet: new Set(reader.core.records.map((r) => r.id)),
    rowOf: (id, extract) => {
      const r = resourceOf.get(id)
      return r ? ({ ...answerer.row(r as never), extract, group: r.group } as Raw) : null
    },
    revisionOf: (tag) => {
      const rec = answerer.strict.records.get(tag)
      if (!rec || answerer.evidence(rec, {}) || rec.type === 'term' || tag === 'PAGE:faq')
        return 'Source document checked'
      if (['module', 'section', 'step', 'lesson'].includes(rec.type))
        return 'Source document checked'
      return rec.family === 'compliance' ? null : 'Source document checked'
    },
    labelOf: (tag) => {
      const rec = reader.get(tag)
      return rec
        ? { kind: rec.kind.charAt(0).toUpperCase() + rec.kind.slice(1), title: rec.label }
        : null
    },
    core: reader.core,
    roles: new Set(Object.keys(spec.roles.roles)),
    intents: spec.intents.intents,
    chip,
    address,
    pageTag: (page) => pageTagFor(page, reader),
    typeOf: (tag) => reader.get(tag)?.type,
    about: (tag, link) => ({
      homeLesson: homeLessonOf(reader, tag, link),
      recordLink: recordLinkOf(reader, tag),
    }),
  }
}

/** Loads the files and builds the engine now, so the first question finds it ready. Rejects when they do not load. */
export async function warmThisThread(): Promise<void> {
  await ensureLoaded()
}

function ensureLoaded(): Promise<Loaded> {
  const promise: Promise<Loaded> = (loading ??= load())
  promise.catch(() => {
    if (loading === promise) loading = null
  })
  return promise
}

/** Forgets the loaded engine (tests, and a retry after a deliberate reset). */
export function forgetThisThread(): void {
  loading = null
}

type Raw = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any -- the engine's own untyped result

const ACTIONS = new Set<string>([
  'Read here',
  'Try it here',
  'Go to module',
  'Go to section',
  'Open workshop step',
  'Go to page',
  'Open reference',
  'Open path',
])
const GROUP_SET = new Set<string>(ASSISTANT_GROUPS)
/** Strict-reader reasons that mean "the Hub does not hold this fact" (as opposed to "several records match"). */
const NOT_HELD_REASON =
  /no such value|holds no value|links nothing|no successor recorded|successor recorded but no supporting/

function toRow(raw: Raw, loaded: Loaded): AssistantRow {
  const { chip, address } = loaded
  const action = ACTIONS.has(raw.action) ? (raw.action as AssistantRowAction) : 'Go to page'
  const group: AssistantGroupName = GROUP_SET.has(raw.group) ? raw.group : 'Data pages'
  const where = address(String(raw.tag), String(raw.link))
  return {
    kind: chip(String(raw.tag), String(raw.kind)),
    tag: String(raw.tag),
    ...(typeof raw.type === 'string' ? { type: raw.type } : {}),
    title: String(raw.title),
    source: raw.source ?? null,
    status: raw.status ?? null,
    dims: raw.dims ?? null,
    extract: String(raw.extract ?? ''),
    paidReferenceOnly: raw.paidReferenceOnly === true,
    action,
    link: where,
    goLink: assistantGoLink(String(raw.tag)),
    group,
    homeLesson: loaded.about(String(raw.tag), where).homeLesson,
  }
}

const INTERNAL_STEP_NAME = /\bstep_\d+_\w+/
const KAT_QUERY_RE =
  /\b(?:kat(?:-[a-z0-9-]+|\b)|known[- ]answer\s+tests?|test\s+vectors?|acvp\s+vectors?)\b/i

/**
 * Deduplicates rows that resolve to the same canonical route, keeping the highest-ranked row per
 * route and omitting known-answer tests unless the question explicitly asks for KATs / test vectors
 * (and always omitting KATs carrying internal `step_N_...` names). Backfills each group's
 * visible `rows` from `more` up to the group's original `rows` count so cards keep their size.
 */
export function deduplicateGroupsByLink(
  groups: AssistantGroup[],
  excludeLinks: ReadonlySet<string> = new Set(),
  allowKats = true
): AssistantGroup[] {
  const seenLinks = new Set<string>(excludeLinks)
  const out: AssistantGroup[] = []
  for (const g of groups) {
    const keepCount = g.rows.length
    const deduped: AssistantRow[] = []
    for (const row of [...g.rows, ...g.more]) {
      if (row.tag.startsWith('KAT:') && (!allowKats || INTERNAL_STEP_NAME.test(row.title))) continue
      const canonical = stripRecordKey(row.link)
      if (canonical && seenLinks.has(canonical)) continue
      if (canonical) seenLinks.add(canonical)
      deduped.push(canonical === row.link ? row : { ...row, link: canonical })
    }
    const rows = deduped.slice(0, keepCount)
    const more = deduped.slice(keepCount)
    if (!rows.length && !more.length) continue
    out.push({
      name: g.name,
      rows,
      more,
      ...(g.late === true ? { late: true as const } : {}),
    })
  }
  return out
}

function toGroups(
  raw: Raw[],
  loaded: Loaded,
  excludeLinks: ReadonlySet<string> = new Set(),
  allowKats = false
): AssistantGroup[] {
  const groups: AssistantGroup[] = raw
    .filter((g) => GROUP_SET.has(g.name) && (g.rows.length || g.more.length))
    .map((g) => ({
      name: g.name as AssistantGroupName,
      rows: (g.rows as Raw[]).map((r) => toRow(r, loaded)),
      more: (g.more as Raw[]).map((r) => toRow(r, loaded)),
      ...(g.late === true ? { late: true as const } : {}),
    }))
  return deduplicateGroupsByLink(groups, excludeLinks, allowKats)
}

/** Records added per group for checking the answer, beside the rows the group already shows. */
const CHECKS = 1
/** Statements of further records a group shows on top of its own rows. */
const STATEMENTS = 2
/** The least score at which a statement is listed. */
const STATEMENT_MIN = 0.45
/** The same when nothing else was found for the question. */
const ALONE_MIN = 0.5
/** Everyday subjects the Hub does not cover (the weather, a price, a recipe), and the words of its own subject. */
const OFF_SUBJECT_RE = new RegExp(dataFile.rules.off_topic_rx, 'i')
const OWN_SUBJECT_RE = new RegExp(dataFile.rules.scope_rx, 'i')
const MARKET_RE =
  /\bhow\s+much\s+(?:is|are)\b.*\bworth\b|\b(?:buy|sell|invest(?:ing)?\s+in)\s+(?:some\s+|a\s+|more\s+)?(?:bitcoins?|ether(?:eum)?|shares|stocks|gold)\b/i
/** A question about such a subject, with no word of the Hub's own: a lesson that shares a word with it does not make it one for the Hub. */
const offSubject = (question: string) =>
  (OFF_SUBJECT_RE.test(question) || MARKET_RE.test(question)) && !OWN_SUBJECT_RE.test(question)
/** A technical name of the Hub written as one ("IND-CCA2", "SP 800-90B"): the question is on the subject. */
const namesHubTerm = (
  question: string,
  names: readonly { text: string; ids: readonly string[] }[]
) =>
  /\b(?:[A-Z]{2,}[-\s]?[A-Z]*\d|[A-Z]{3,}-[A-Z]{2,})/.test(question) &&
  names.some(
    (n) => n.ids.some((id) => /^(?:GL|ALG|CMP|LIB):/.test(id)) && /[\d-]|\b\w{2,}\s\w/.test(n.text)
  )
/** Questions whose stored resources are listed. */
const WITH_SOURCES = 2
/** Rows a group shows before "show more". */
const SHOWN = 3
/**
 * Adds the records the question can be checked against to their groups, after the first two rows, so every answer, direct or
 * not, shows them. A row shown before stays shown.
 */
function withSources(
  groups: AssistantGroup[],
  rows: AssistantRow[],
  namedTagSet: ReadonlySet<string> = new Set(),
  allowKats = false,
  priorityLinks: ReadonlySet<string> = new Set(),
  statementLinks: ReadonlySet<string> = new Set()
): AssistantGroup[] {
  if (!rows.length) return groups
  const names = [...new Set([...groups.map((g) => g.name), ...rows.map((r) => r.group)])]
  const merged = names.map((name) => {
    const g = groups.find((x) => x.name === name)
    const inGroup = rows.filter((r) => r.group === name)
    // a listed record shows what it says about the question; a statement of another record follows the leading row
    const says = new Map(inGroup.filter((r) => statementLinks.has(r.link)).map((r) => [r.link, r]))
    const led = (g?.rows ?? []).map((r) => {
      const own = says.get(r.link)
      return own ? { ...r, extract: own.extract } : r
    })
    const said = [...says.values()]
      .filter((r) => !led.some((x) => x.link === r.link))
      .slice(0, STATEMENTS)
    const shown = [...led.slice(0, 2), ...said, ...led.slice(2)]
    const links = new Set(shown.map((r) => r.link))
    // the page the question asks for comes first, also when the group already lists it further down
    const priority = inGroup.filter((r) => priorityLinks.has(r.link)).slice(0, SHOWN)
    const add = inGroup
      .filter((r) => !links.has(r.link) && !priorityLinks.has(r.link))
      .slice(0, CHECKS)
    const keepNamedCount =
      shown.length >= SHOWN &&
      (led.every((r) => namedTagSet.has(r.tag)) ||
        shown.some((r) => r.type === 'patent' || r.tag.startsWith('PAT:')))
        ? SHOWN + said.length
        : 2 + said.length
    const combined = priority.length
      ? [...priority, ...shown, ...add]
      : [...shown.slice(0, keepNamedCount), ...add, ...shown.slice(keepNamedCount)]
    const seen = new Set<string>()
    const unique = [...combined, ...(g?.more ?? [])].filter((r) => {
      if (seen.has(r.link)) return false
      seen.add(r.link)
      return true
    })
    // statements add rows; they do not push another resource out of sight
    const top = Math.min(SHOWN + said.length, new Set(combined.map((r) => r.link)).size)
    return {
      name,
      rows: unique.slice(0, top),
      more: unique.slice(top),
      ...(g?.late && !add.length && !priority.length ? { late: true as const } : {}),
    }
  })
  const order = ASSISTANT_GROUPS as readonly string[]
  return deduplicateGroupsByLink(
    merged.sort((x, y) => order.indexOf(x.name) - order.indexOf(y.name)),
    new Set(),
    allowKats
  )
}
/** The record a direct answer is read from is always among the rows shown: the last of its group's rows makes room for it. */
function withAnswerRecord(groups: AssistantGroup[], own: AssistantRow | null): AssistantGroup[] {
  if (!own || groups.some((g) => g.rows.some((r) => r.link === own.link))) return groups
  if (!groups.some((g) => g.name === own.group)) return groups
  return groups.map((g) => {
    if (g.name !== own.group) return g
    const kept = g.rows.length < SHOWN ? g.rows : g.rows.slice(0, -1)
    return {
      ...g,
      rows: [...kept, own],
      more: [...g.rows.slice(kept.length), ...g.more.filter((r) => r.link !== own.link)],
    }
  })
}
/**
 * Puts a list's products first in their group: the link to the whole filtered list, then the products, the first few as rows
 * and the rest behind "more", ahead of the rows the group already had.
 */
function withListedProducts(
  groups: AssistantGroup[],
  listed: AssistantRow[],
  allLink: string
): AssistantGroup[] {
  if (!listed.length) return groups
  const name = listed[0].group
  const have = groups.find((g) => g.name === name)
  const existing = have ? [...have.rows, ...have.more] : []
  const all = existing.find((r) => r.link === allLink)
  const listedLinks = new Set(listed.map((r) => r.link))
  const rest = existing.filter((r) => r !== all && !listedLinks.has(r.link))
  const ordered = [...(all ? [all] : []), ...listed, ...rest]
  const merged: AssistantGroup = {
    ...(have ?? { name, rows: [], more: [] }),
    name,
    rows: ordered.slice(0, SHOWN),
    more: ordered.slice(SHOWN),
  }
  const order = ASSISTANT_GROUPS as readonly string[]
  return [...groups.filter((g) => g !== have), merged].sort(
    (x, y) => order.indexOf(x.name) - order.indexOf(y.name)
  )
}
/** Asks for lessons, people, news or the site itself are answered by the rows; only a known way of asking adds an answer. */
const ROWS_ANSWER = new Set<string>(['site', 'learning', 'people', 'name'])
const clip = (t: string, max = 240) =>
  t.length <= max ? t : `${t.slice(0, t.lastIndexOf(' ', max - 1)).trim()}…`
/** Values the older readers quote from a text instead of reading from a field: the Hub reader is asked first. */
const LOOSE = new Set([
  'passage_answer',
  'definition',
  'definition+partial',
  'deadline+partial',
  'faq',
  'lesson_answer',
  'module_qa',
  'quantum_assessment',
  'pqc_support',
  'requires_pqc',
])
/** Readers of the data tables: they answer the exact question, so they come first. */
/** Readers that found the record by the name in the question. */
const NAMED = new Set(['definition', 'compareTerms'])
const TABLES = new Set(['timing', 'qubits', 'sizes', 'compare', 'replacement'])
const OUTSIDE = /outside what the hub states/i

function related(list: Raw[] | undefined) {
  return (list ?? []).map((x) => ({
    title: String(x.title),
    tag: String(x.tag),
    goLink: assistantGoLink(String(x.tag)),
  }))
}

/** A US patent number ("US10019235", "US 10,019,235"): answered from the patent record, or said to be not held. */
const PATENT_NUMBER_RE = /\bUS\s*(?:\d{1,3}(?:,\d{3}){2}|\d{7,11})\b/i

const REVISION_TAG_RE = /^(?:PAGE:revisions$|PAGE:changelog$|CHG:)/

function namedTagRank(tag: string): number {
  if (tag === 'GL:post-quantum-cryptography') return 5
  if (tag.startsWith('CMP:')) return 0
  if (tag.startsWith('ALG:')) return 1
  if (tag.startsWith('LIB:')) return 2
  if (tag.startsWith('GL:')) return 3
  return 4
}

function namedTagsFor(loaded: Loaded, question: string): string[] {
  const reading = loaded.answerer.engine.read(question)
  return [...new Set(reading.named_ids)]
    .filter((tag) => !REVISION_TAG_RE.test(tag))
    .sort((a, b) => namedTagRank(a) - namedTagRank(b) || a.localeCompare(b))
}

/** Answers one question on this thread. Rejects when the knowledge files do not load. */
export async function answerOnThisThread(
  question: string,
  ctx: AssistantContext = {}
): Promise<AssistantAnswer> {
  const loaded = await ensureLoaded()
  const persona: PersonaId | null =
    ctx.persona && loaded.roles.has(ctx.persona) ? ctx.persona : null
  const activePageTag = loaded.pageTag(ctx.page)
  const raw = loaded.answerer.ask(
    question,
    persona,
    null,
    activePageTag,
    ctx.objective ?? null
  ) as Raw
  const intent = raw.intent as AssistantIntent
  const excludeLinks =
    intent === 'name' && raw.nameCard?.link
      ? new Set<string>([stripRecordKey(String(raw.nameCard.link))])
      : undefined
  const allowKats = KAT_QUERY_RE.test(question)
  const namedTags = namedTagsFor(loaded, question)
  const had = toGroups(raw.groups ?? [], loaded, excludeLinks, allowKats)
  const asked = loaded.answerer.answerRaw(question)
  const outside = !had.length || OUTSIDE.test(String(asked.reason ?? ''))
  const isQuestionPhrase =
    /\?/.test(question) ||
    /^\s*(?:what|how|why|when|where|which|who|is|are|was|were|does|do|did|can|could|should|will|would|explain|define|describe|compare)\b/i.test(
      question
    )
  const nameCardType = raw.nameCard?.tag ? loaded.typeOf(String(raw.nameCard.tag)) : undefined
  const suppressNameCard =
    intent === 'name' &&
    (isQuestionPhrase || ['section', 'step', 'exercise'].includes(nameCardType ?? ''))
  const keepDirectNameCard = Boolean(intent === 'name' && raw.nameCard && !suppressNameCard)

  // Specialised Hub dataset readers (PQC City / World Globe, lazy certification and MIP/IUT register, lazy CVE snapshot)
  const worldHit =
    !keepDirectNameCard && worldCityData
      ? queryWorldAndCity(question, loaded.coreIdSet, worldCityData)
      : null
  const cveHit =
    !keepDirectNameCard && !worldHit && hasCveCue(question)
      ? await queryCves(question, loaded.coreIdSet, namedTags)
      : null
  // "What does ACVP #A5276 certify?" and "Who was it issued to?" are answered by the record's own link, not by the register
  const certRelation =
    Boolean(raw.direct?.value && raw.source) &&
    String(raw.direct?.tag ?? '').startsWith('CERT:') &&
    /\bcertif(?:y|ies)\b|\bissued\s+to\b/i.test(question)
  const certMipHit =
    !keepDirectNameCard && !worldHit && !cveHit && !certRelation && hasCertOrMipCue(question)
      ? await queryCertsAndMip(question, loaded.coreIdSet)
      : null
  // "Which cryptographic libraries support PQC?": a list read from the Migrate catalogue's own records
  const productListHit =
    !keepDirectNameCard && !worldHit && !cveHit && !certMipHit
      ? queryProductList(question, loaded.core, loaded.coreIdSet)
      : null
  // a list, a yes or no, or a side-by-side table read from the links between the Hub's records
  const questionRead = loaded.answerer.engine.read(question)
  const linkRead =
    !worldHit && !cveHit && !certMipHit
      ? queryLinks(question, loaded.core, questionRead.names, questionRead.filters)
      : null
  // one value of one record: the reader that already answers from the record's own field goes first
  const linkHit = linkRead?.single && raw.direct?.value ? null : linkRead
  // the catalogue opened at the kind asked about, where the page can filter by it
  if (linkHit?.field === 'linked_products' && productListHit)
    linkHit.deepLink = productListHit.deepLink
  const listHit = linkHit ?? productListHit
  // "Is RSA-2048 quantum-safe?": the status the algorithm's own record states
  const statusHit =
    !keepDirectNameCard && !listHit ? queryAlgorithmStatus(question, loaded.core) : null
  // a question the Hub offered itself, or one asked in the same words: the answer stored with it
  const storedHit = keepDirectNameCard ? null : loaded.hub.questions().answerTo(question)
  // a value read from the records is given only for a plain lookup; for any other question it is a resource
  const plain = (field: string | null, value: string, id: string) =>
    isPlainLookup(question, field, () =>
      loaded.hub.covers(question, value, loaded.labelOf(id)?.title ?? '')
    )
  const readHit = storedHit ? null : (worldHit ?? cveHit ?? certMipHit ?? listHit ?? statusHit)
  const specialHit =
    readHit && plain(readHit.field, `${readHit.value} ${readHit.rowExtract}`, readHit.id)
      ? readHit
      : null

  const REVISION_QUERY_RE =
    /\b(?:what\s+changed\s+in|changelog|release\s+notes?|version\s+4\.\d+|v?4\.\d{3})\b/i
  const CRYPTO_QUERY_RE =
    /\b(?:known[- ]answer|kats?|acvp|pqc|post-quantum|quantum|ml-kem|ml-dsa|slh-dsa|fn-dsa|kyber|dilithium|sphincs|falcon|hqc|mceliece|sike|frodo|bike|lms|xmss|sntrup\w*|mlkem\w*|rsa|ecc|ecdsa|ecdh|ed25519|x25519|diffie-hellman|aes|sha-\d+|sha3|tls|ssh|openssh|ipsec|ikev2|wireguard|jwt|x\.?509|pki|certificates?|signatures?|ciphertexts?|encrypt\w*|decrypt\w*|cryptograph\w*|cbom|hsms?|tpm|kms|fips|cnsa|nist|anssi|bsi|dora|nis2|clienthello|middlebox\w*|mtu|lattice\w*|lwe|mlwe|qkd|qrng|shor|grover|hndl|hashes|hashing|esv|eucc|cspn|cmvp|mip|iut|cve-\d{4}-\d+)\b/i
  // Page-context-invariant top Learn module IDs (up to 3) so section-guided retrieval and consensus never depend on ctx.page
  const invariantRaw =
    activePageTag === null
      ? raw
      : (loaded.answerer.ask(question, persona, null, null, ctx.objective ?? null) as Raw)
  const priorityModules = new Set<string>()
  const invariantLearn = (invariantRaw.groups ?? []).find((g: Raw) => g.name === 'Learn')
  if (invariantLearn) {
    for (const r of [...(invariantLearn.rows ?? []), ...(invariantLearn.more ?? [])]) {
      const modId = String(r.tag ?? '').split(/[#/]/)[0]
      if (/^LM-\d+$/.test(modId)) {
        priorityModules.add(modId)
        if (priorityModules.size >= 3) break
      }
    }
  }
  if (priorityModules.size < 3) {
    for (const src of loaded.hub.sources(question, 6)) {
      const modId = src.id.split(/[#/]/)[0]
      if (/^LM-\d+$/.test(modId)) {
        priorityModules.add(modId)
        if (priorityModules.size >= 3) break
      }
    }
  }
  // what the lessons say to this question in their own sentences
  const byWords = specialHit || notStatable(question) ? null : loaded.hub.lessonAnswer(question)
  // the lesson question the visitor means, however they put it, by the table made for the lessons that have one
  // (a question about the site itself asks for a page of it, not for a lesson's question)
  const meant =
    specialHit || intent === 'site' || notStatable(question) || offSubject(question)
      ? {
          hit: null,
          offer: [],
          pills: [],
          matcherTopQuestions: new Set<string>(),
          unsure: new Set<string>(),
        }
      : loaded.hub.meant(question, priorityModules)
  // shared words alone do not make a question the same where a table knows better; the same kind, subject and object do
  const lesson =
    byWords?.answer && !byWords.answer.parts.same && meant.unsure.has(byWords.answer.asked)
      ? { ...byWords, answer: null }
      : byWords
  // the closest questions the Hub can answer: offered with an answer, and instead of one
  // (when a record was last checked is the Hub's own upkeep, not something its statements tell)
  const asksUpkeep = /\blast\s+(?:verified|updated|reviewed|checked|refreshed)\b/i.test(question)
  const entityToks = had.length > 0 ? loaded.hub.namedEntityTokens(namedTags) : new Set<string>()
  const wordOptions =
    asksUpkeep && !had.length
      ? []
      : loaded.hub
          .questions()
          .closest(question, 10, entityToks, priorityModules)
          // where the engine found nothing, only a clearly close question shows that the Hub covers the subject
          .filter((o) => had.length > 0 || o.score >= ALONE_MIN)
  const strictWordOptions = wordOptions.filter((o) => o.rawScore >= 0.4)
  // For plain glossary definitions ("What is 3GPP?"), word-matched questions about the term itself lead so
  // tangential lesson-matcher offers do not displace the term's own Learn rows.
  const strictOptions = [
    ...strictWordOptions,
    ...meant.offer
      .filter((m) => !strictWordOptions.some((o) => o.question === m.question))
      .map((o) => ({ ...o, score: 1, rawScore: 1 })),
  ].slice(0, 5)
  // Joint pill fusion: consensus hits supported by BOTH QuestionMatcher top-10 and wordOptions top-10 lead,
  // followed by strong meant.pills (capped to 2 only when wordOptions has >= 3 strong matches, else up to 4) and wordOptions up to 5
  const strongWordCount = wordOptions.filter((o) => o.score >= 0.4).length
  const matcherPillCap = strongWordCount >= 3 ? 2 : 4
  const pillSeen = new Set<string>()
  const pillOptions: { id: string; question: string; answer: string; score: number }[] = []
  const pushPill = (o: { id: string; question: string; answer: string; score: number }) => {
    if (pillOptions.length >= 5 || pillSeen.has(o.question)) return false
    pillSeen.add(o.question)
    pillOptions.push(o)
    return true
  }
  const meantPillSet = new Set(meant.pills.map((m) => m.question))
  // Tier 1: supported by both QuestionMatcher top-10 and wordOptions top-10
  const consensusPills = wordOptions
    .filter((o) => meant.matcherTopQuestions.has(o.question))
    .sort(
      (a, b) =>
        Number(meantPillSet.has(b.question)) - Number(meantPillSet.has(a.question)) ||
        b.score - a.score
    )
  for (const o of consensusPills) pushPill(o)
  // Tier 2: preserve all strict QuestionMatcher top-3 offers ahead of lower-rawScore wordOptions (< 0.48)
  for (const o of meant.offer.slice(0, 3)) {
    if (pillOptions.length >= 5) break
    pushPill({ ...o, score: 1 })
  }
  // Tier 3: remaining strong meant.pills (sub-clauses & section rescues) up to matcherPillCap
  let matcherAdded = pillOptions.filter((o) => meantPillSet.has(o.question)).length
  for (const o of meant.pills) {
    if (matcherAdded >= matcherPillCap || pillOptions.length >= 5) break
    if (pushPill({ ...o, score: 1 })) matcherAdded++
  }
  // Tier 4: remaining wordOptions
  for (const o of wordOptions) {
    if (pillOptions.length >= 5) break
    pushPill(o)
  }
  // Tier 5: backfill any remaining meant.pills if fewer than 5 pills total
  for (const o of meant.pills) {
    if (pillOptions.length >= 5) break
    pushPill({ ...o, score: 1 })
  }
  // Tier 6: eliminate 0-pill / sparse dead ends via ctx.page-invariant priorityModules backfill up to 4 pills
  if (
    had.length > 0 &&
    !outside &&
    intent !== 'not_fact' &&
    !asksUpkeep &&
    !notStatable(question) &&
    !offSubject(question) &&
    pillOptions.length < 4 &&
    priorityModules.size > 0
  ) {
    for (const o of loaded.hub.priorityModulePills(question, priorityModules, 4)) {
      if (pillOptions.length >= 4) break
      pushPill(o)
    }
  }
  // Decline non-crypto out-of-scope or Hub-revision-log questions whenever the core engine and specialised readers returned zero matches!
  if (
    (offSubject(question) && !specialHit && !storedHit) ||
    (!had.length &&
      !specialHit &&
      !storedHit &&
      (REVISION_QUERY_RE.test(question) ||
        !(
          CRYPTO_QUERY_RE.test(question) ||
          PATENT_NUMBER_RE.test(question) ||
          loaded.hub.known(question) ||
          lesson?.near.length ||
          meant.offer.length ||
          namesHubTerm(question, questionRead.names)
        )))
  ) {
    return {
      state: 'not-held',
      question,
      intent,
      persona,
      answerText: ASSISTANT_NOT_HELD_TEXT,
      note: ASSISTANT_NOT_HELD_NOTE,
      groups: [],
    }
  }
  const asksRoleOrLessonList =
    !/^\s*who\b/i.test(question) &&
    !/\bcryptographic\s+modules?\b/i.test(question) &&
    (/\b(?:which|what)\s+(?:lessons?|modules?|courses?|paths?)\b/i.test(question) ||
      /\b(?:lessons?|modules?|courses?|paths?)\s+(?:are\s+)?for\b/i.test(question) ||
      /\bstart\s+learning\b/i.test(question))
  const effectiveRowsAnswer = asksRoleOrLessonList || (ROWS_ANSWER.has(intent) && !suppressNameCard)
  const asksFutureBreakByYear =
    /\b(?:will|going\s+to)\b.*\b(?:be\s+broken|break|cracked|fail)\b.*\bby\s+20\d\d\b/i.test(
      question
    )
  const scope = !had.length
    ? 'strict'
    : effectiveRowsAnswer && !suppressNameCard
      ? 'tables'
      : 'full'
  const asksToolOrWhereToTry =
    /^\s*where\s+(?:can|do|should)\s+i\s+(?:try|test|run|simulate|generate|experiment|practise|practice|inspect|search|browse|explore|view|see|track|compare)\b/i.test(
      question
    )
  // "What does <tool> do?" or "Where can I try/test <X>?" is answered by the tool/page rows themselves
  const aboutTool =
    asksToolOrWhereToTry ||
    (/\bdo(?:es)?\b.*\bdo\s*\?*$/i.test(question) &&
      namedTags.some((t) => ['tool', 'toolitem', 'playground'].includes(loaded.typeOf(t) ?? '')))
  const exactFaqHit = !specialHit ? loaded.hub.exactFaq(question) : null
  const suppressDirect =
    (intent === 'name' && !suppressNameCard) ||
    (aboutTool && !specialHit && !exactFaqHit) ||
    asksRoleOrLessonList ||
    asksFutureBreakByYear ||
    (intent === 'broad' && !isQuestionPhrase && !specialHit)
  const unstatable = !listHit && notStatable(question)
  const candidate = specialHit
    ? {
        reader: 'special' as const,
        id: specialHit.id,
        field: specialHit.field,
        value: specialHit.value,
        ...(listHit?.comparison && specialHit === listHit
          ? { comparison: listHit.comparison }
          : {}),
      }
    : suppressDirect
      ? null
      : (exactFaqHit ?? loaded.hub.answer(question, scope))
  // a quoted text about something else is worse than no answer: the closest statements are listed instead
  const fits = (value: string, id: string, match?: number) =>
    !offTopic(
      value,
      loaded.hub.coverOf(question, `${loaded.labelOf(id)?.title ?? ''} ${value}`),
      match
    )
  const chosen =
    candidate &&
    (unstatable ||
      (!specialHit &&
        candidate !== exactFaqHit &&
        !plain(candidate.field, candidate.value, candidate.id)) ||
      (!specialHit &&
        candidate !== exactFaqHit &&
        !('exact' in candidate && candidate.exact) &&
        !TABLES.has(candidate.reader) &&
        !NAMED.has(candidate.reader) &&
        !fits(
          candidate.value,
          candidate.id,
          candidate.reader.startsWith('need') && 'score' in candidate ? candidate.score : undefined
        )))
      ? null
      : candidate
  // a lesson's answer comes before a loose match, never before a table or an exact answer
  const firm =
    chosen &&
    (specialHit ||
      candidate === exactFaqHit ||
      ('exact' in chosen && chosen.exact) ||
      TABLES.has(chosen.reader) ||
      NAMED.has(chosen.reader))
  const taught =
    meant.hit && !firm && !suppressDirect
      ? {
          reader: 'lesson' as const,
          id: meant.hit.id,
          field: 'lesson_answer',
          value: `“${meant.hit.question}”
${meant.hit.answer}`,
        }
      : lesson?.answer && !firm && !suppressDirect
        ? {
            reader: 'lesson' as const,
            id: lesson.answer.id,
            field: 'lesson_answer',
            value: `“${lesson.answer.asked}”\n${lesson.answer.value}`,
          }
        : null
  const found = storedHit
    ? {
        reader: 'stored' as const,
        id: storedHit.id,
        field: 'stored_question',
        value: storedHit.answer,
      }
    : (taught ?? chosen)
  const plainDefinition = !storedHit && !meant.hit && found?.field === 'definition'
  // a plain glossary definition ("What is 3GPP?") keeps strict options so tangential lesson pills do not displace the term's own Learn rows
  const options = plainDefinition ? strictOptions : pillOptions
  // the question whose answer is already shown is not offered again
  const offered = options.filter((o) => !found || !found.value.includes(o.answer))
  // a withdrawn text is still listed, as what its record says and not as the answer
  const withdrawn = candidate && !chosen && !unstatable ? candidate : null
  const olderFits =
    !unstatable &&
    (!raw.direct ||
      plain(raw.direct.field ?? null, String(raw.direct.value), String(raw.direct.tag))) &&
    (!raw.direct ||
      !LOOSE.has(String(raw.direct.field ?? '')) ||
      fits(String(raw.direct.value), String(raw.direct.tag)))
  const closest =
    unstatable || (asksUpkeep && !had.length) ? [] : loaded.hub.closestStatements(question, 5)
  const near = closest.filter((x) => x.score >= STATEMENT_MIN)
  // where the engine found nothing at all, only a clearly close statement shows that the Hub covers the question
  const statements = had.length ? near : near.filter((x) => x.score >= ALONE_MIN)
  // a question the Hub does not cover gets no resources of its own, unless it is a known gap with a reading list or answered by HubAnswers
  const checks =
    (intent === 'name' && !suppressNameCard) ||
    (!found && (outside || effectiveRowsAnswer) && !loaded.hub.known(question))
      ? []
      : loaded.hub.sources(question)
  if (found && !specialHit) {
    const citedIds = [found.id, ...(('extraIds' in found ? found.extraIds : undefined) ?? [])]
    for (let i = citedIds.length - 1; i >= 0; i--) {
      const cid = citedIds[i]
      checks.unshift({
        id: cid,
        extract: checks.find((c) => c.id === cid)?.extract ?? found.value,
      })
    }
  }
  const checkRows = [...new Map(checks.map((c) => [c.id, c])).values()].flatMap((c) => {
    const rawRow = loaded.rowOf(c.id, clip(c.extract))
    return rawRow ? [toRow(rawRow, loaded)] : []
  })
  const priorityLinks = new Set<string>()
  // the questions the visitor most likely means bring the resources stored with them, whether or not an answer is shown
  const meantQuestions = [storedHit, meant.hit, ...(plainDefinition ? [] : meant.offer)].flatMap(
    (q) => q ?? []
  )
  // people, lessons and pages are answered by the rows found for them: a question that is only offered does not lead there
  // `found` is the answer shown: when it is a definition, the sources of a lesson question that only matched do not lead either
  const definitionShown = !storedHit && found?.field === 'definition'
  const rowsLead = definitionShown || (!storedHit && !meant.hit && effectiveRowsAnswer)
  for (const id of new Set(meantQuestions.slice(0, WITH_SOURCES).flatMap((q) => q.sources ?? []))) {
    const rec = loaded.core.records.find((r) => r.id === id)
    const rawRow = rec ? loaded.rowOf(id, clip(rec.extract ?? rec.label)) : null
    if (!rawRow) continue
    const row = toRow(rawRow, loaded)
    // a plain definition keeps the term's own records in front; a suggested question's sources follow them
    if (!rowsLead) priorityLinks.add(row.link)
    if (!checkRows.some((r) => r.link === row.link)) checkRows.push(row)
  }
  // what the closest records say about the question, each with its own words
  const statementLinks = new Set<string>()
  if (!(intent === 'name' && !suppressNameCard)) {
    const say = (id: string, text: string) => {
      const rawRow = loaded.rowOf(id, clip(text, 340))
      if (!rawRow) return
      const row = toRow(rawRow, loaded)
      if (statementLinks.has(row.link)) return
      const at = checkRows.findIndex((x) => x.link === row.link)
      if (at >= 0) checkRows.splice(at, 1)
      statementLinks.add(row.link)
      checkRows.push(row)
    }
    for (const x of lesson?.near ?? []) if (x.id !== found?.id) say(x.id, `“${x.asked}” ${x.value}`)
    // where a close question is answered is a resource for this one too
    for (const o of options.slice(0, 3))
      if (o.id !== found?.id) say(o.id, `“${o.question}” ${readable(o.answer)}`)
    for (const st of statements) say(st.id, `${st.summary ? UNCHECKED : ''}${st.text}`)
    if (withdrawn) say(withdrawn.id, readable(withdrawn.value))
  }
  if (specialHit) {
    const baseRaw =
      loaded.rowOf(specialHit.id, clip(specialHit.rowExtract)) ??
      loaded.rowOf('PAGE:world', clip(specialHit.rowExtract))
    if (baseRaw) {
      const specialRow: AssistantRow = {
        ...toRow(baseRaw, loaded),
        title: specialHit.rowTitle,
        link: specialHit.deepLink,
        extract: clip(specialHit.rowExtract),
      }
      priorityLinks.add(specialRow.link)
      checkRows.unshift(specialRow)
    }
  }
  // Surface interactive workbenches and explicit page/module `?tab=` deep-links on "Where can I..." navigation queries
  const asksWhereNav =
    /^\s*where\s+(?:is|are|can|do|should)\b/i.test(question) ||
    /\b(?:which\s+tab|open\s+the\s+.*\btab)\b/i.test(question)
  if ((asksToolOrWhereToTry || asksWhereNav) && !specialHit) {
    const qLow = question.toLowerCase()
    const workbenchCandidates: string[] = []
    if (asksToolOrWhereToTry) {
      if (/\b(?:openssl|cli|command|x\.?509|csr|pem|pkcs#?12)\b/.test(qLow))
        workbenchCandidates.push('TOOL:openssl-studio')
      if (/\b(?:hsm|pkcs#?11|softhsm|token)\b/.test(qLow))
        workbenchCandidates.push('TOOL:playground-hsm', 'PG:pkcs11-v32')
      if (/\b(?:kmip|cacp|control\s+plane|key\s+rotation|key\s+lifecycle)\b/.test(qLow))
        workbenchCandidates.push('TOOL:playground-cacp', 'PG:kmip3')
      if (/\b(?:docker|container|local\s+lab)\b/.test(qLow))
        workbenchCandidates.push('TOOL:playground-docker')
      if (/\b(?:ml-kem|kyber|kem|encapsulat|decapsulat|frodo|hqc)\b/.test(qLow))
        workbenchCandidates.push('TOOL:playground-kem-ops', 'TOOL:playground-interactive')
      if (/\b(?:ml-dsa|slh-dsa|fn-dsa|dilithium|sphincs|falcon|sign|verif|signature)\b/.test(qLow))
        workbenchCandidates.push('TOOL:playground-sign-verify', 'TOOL:playground-interactive')
      if (/\b(?:aes|symmetric|gcm)\b/.test(qLow))
        workbenchCandidates.push('TOOL:playground-symmetric', 'TOOL:playground-interactive')
      if (/\b(?:sha-?[23]|shake|hash|hashing)\b/.test(qLow))
        workbenchCandidates.push('TOOL:playground-hashing', 'TOOL:playground-interactive')
      if (
        !workbenchCandidates.length &&
        /\b(?:browser|playground|workbench|interactive)\b/.test(qLow)
      )
        workbenchCandidates.push('TOOL:playground-interactive')
    }
    if (
      asksWhereNav &&
      /\bcompliance\b/.test(qLow) &&
      /\b(?:rules?|mandates?|deadlines?)\b/.test(qLow)
    ) {
      workbenchCandidates.push('PAGE:compliance-rules-standards')
    }
    if (
      (asksWhereNav || asksToolOrWhereToTry) &&
      /\b(?:kats?|known[- ]answer\s+tests?|acvp\s+validation|algorithm\s+validation|algorithms?\b.*\bvalidation\b)\b/.test(
        qLow
      )
    ) {
      workbenchCandidates.push('PAGE:algorithms-validation')
    }
    if (
      (asksWhereNav || asksToolOrWhereToTry) &&
      /\bprotocols?\b.*\bsupport\b.*\b(?:pqc|post-quantum)\b/.test(qLow)
    ) {
      workbenchCandidates.push('PAGE:algorithms-protocols')
    }
    if (
      (asksWhereNav || asksToolOrWhereToTry) &&
      /\b(?:vendor\s+(?:pqc\s+)?roadmaps?|evidence\s+gaps?)\b/.test(qLow)
    ) {
      if (/\broadmaps?\b/.test(qLow)) workbenchCandidates.push('PAGE:migrate-vendor-roadmaps')
      if (/\bevidence\s+gaps?\b/.test(qLow)) workbenchCandidates.push('PAGE:migrate-evidence-gaps')
    }
    if (
      (asksWhereNav || asksToolOrWhereToTry) &&
      /\bpatents?\b/.test(qLow) &&
      /\b(?:search|browse|explore|assignee|inventor)\b/.test(qLow)
    ) {
      workbenchCandidates.push('PAGE:patents-search', 'PAGE:patents-explore', 'PAGE:patents')
    }
    if (/\bmigration\s+(?:consulting|advisory)\s+services?\b/.test(qLow)) {
      workbenchCandidates.push('PAGE:migrate-migration-services')
    }
    if (
      asksWhereNav &&
      /\b(?:learn(?:ing)?(?:\s+(?:page|center|catalog|catalogue|modules?))?|all\s+modules)\b/.test(
        qLow
      )
    ) {
      const learnTab: { slug: string; label: string } | null = /\bmy[- ]work\b/.test(qLow)
        ? { slug: 'my-work', label: 'My work' }
        : /\bupdates?\b/.test(qLow)
          ? { slug: 'updates', label: 'Updates' }
          : /\b(?:browse|all\s+modules)\b/.test(qLow)
            ? { slug: 'browse', label: 'All modules' }
            : /\brole[- ]map\b/.test(qLow)
              ? { slug: 'role-map', label: 'Role map' }
              : /\b(?:your\s+path|my\s+(?:pqc\s+)?learning\s+path|path\s+tab|learning\s+path\s+tab)\b/.test(
                    qLow
                  )
                ? { slug: 'path', label: 'Your path' }
                : null
      if (learnTab) {
        const learnRec = loaded.core.records.find((r) => r.id === 'PAGE:learn')
        const rawLearn = learnRec
          ? loaded.rowOf('PAGE:learn', clip(learnRec.extract ?? learnRec.label))
          : null
        if (learnRec && rawLearn) {
          const link = `/learn?tab=${learnTab.slug}`
          priorityLinks.add(link)
          checkRows.unshift({
            ...toRow(rawLearn, loaded),
            title: `${learnRec.label} — ${learnTab.label}`,
            link,
          })
        }
      }
    }
    const moduleTabWanted = /\btools\s+(?:and|&)\s+products\s+tab\b/.test(qLow)
      ? 'tools-products'
      : /\breferences\s+tab\b/.test(qLow)
        ? 'references'
        : /\bhands[- ]on\s+workshop\b|\bworkshop\s+tab\b/.test(qLow)
          ? 'workshop'
          : null
    if (moduleTabWanted) {
      const modTag =
        namedTags.find((t) => /^LM-\d+$/.test(t)) ??
        had
          .flatMap((g) => g.rows)
          .find((r) => /^LM-\d+$/.test(r.tag) && /^\/learn\/[a-z0-9-]+$/.test(r.link))?.tag
      const modRec = modTag ? loaded.core.records.find((r) => r.id === modTag) : undefined
      const rawMod = modRec ? loaded.rowOf(modRec.id, clip(modRec.extract ?? modRec.label)) : null
      if (modRec && rawMod) {
        const basePath = modRec.link.split('?')[0]
        const tabLabel =
          moduleTabWanted === 'tools-products'
            ? 'Tools & Products'
            : moduleTabWanted === 'references'
              ? 'References'
              : 'Hands-on Workshop'
        const modTabLink = `${basePath}?tab=${moduleTabWanted}`
        priorityLinks.add(modTabLink)
        checkRows.unshift({
          ...toRow(rawMod, loaded),
          title: `${modRec.label} — ${tabLabel}`,
          link: modTabLink,
        })
      }
    }
    for (let i = workbenchCandidates.length - 1; i >= 0; i--) {
      const wid = workbenchCandidates[i]
      const rec = loaded.core.records.find((r) => r.id === wid)
      const rawW = rec ? loaded.rowOf(wid, clip(rec.extract ?? rec.label)) : null
      if (rawW) {
        const rowW = toRow(rawW, loaded)
        priorityLinks.add(rowW.link)
        checkRows.unshift(rowW)
      }
    }
  }
  // a list's products: each linked to its own place on the Migrate page, the first few shown and the rest behind "more"
  const listedRows: AssistantRow[] =
    listHit && specialHit === listHit
      ? listHit.moreRows.flatMap((m) => {
          const rawRow = loaded.rowOf(m.id, clip(m.extract))
          return rawRow ? [toRow(rawRow, loaded)] : []
        })
      : []
  // the record the shown answer comes from: the older reader's own, or the one found here
  const answeredBy =
    found?.id ?? (!suppressDirect && olderFits && raw.direct?.value ? String(raw.direct.tag) : null)
  const answerRow = answeredBy
    ? loaded.rowOf(answeredBy, clip(found?.value ?? String(raw.direct.value)))
    : null
  const base = {
    question,
    intent,
    intentLabel: loaded.intents[intent]?.label ?? '',
    persona,
    answerText: String(raw.answerText),
    note: String(raw.note),
    groups: withListedProducts(
      withAnswerRecord(
        withSources(had, checkRows, new Set(namedTags), allowKats, priorityLinks, statementLinks),
        answerRow && !specialHit ? toRow(answerRow, loaded) : null
      ),
      listedRows,
      listHit?.deepLink ?? ''
    ),
    ...(namedTags.length ? { namedTags } : {}),
    ...(offered.length
      ? { questions: offered.map((o) => ({ question: o.question, tag: o.id })) }
      : {}),
  }

  if (intent === 'name' && (!suppressNameCard || !found)) {
    if (raw.choices) {
      return {
        ...base,
        state: 'choices',
        choices: (raw.choices as Raw[]).map((c) => ({
          kind: loaded.chip(String(c.tag), String(c.kind)),
          title: String(c.title),
          tag: String(c.tag),
          goLink: assistantGoLink(String(c.tag)),
        })),
      }
    }
    if (raw.nameCard) {
      const c = raw.nameCard as Raw
      return {
        ...base,
        state: 'name',
        nameCard: {
          kind: loaded.chip(String(c.tag), String(c.kind)),
          title: String(c.title),
          tag: String(c.tag),
          ...(loaded.typeOf(String(c.tag)) ? { type: loaded.typeOf(String(c.tag)) } : {}),
          link: String(c.link ?? ''),
          goLink: assistantGoLink(String(c.tag)),
          extract: String(c.extract ?? ''),
          taughtIn: related(c.taughtIn),
          tryIn: related(c.tryIn),
          recordLink: loaded.about(String(c.tag), String(c.link ?? '')).recordLink,
        },
      }
    }
  }

  const source = (s: Raw | null): AssistantSource | null =>
    s
      ? {
          label: s.label === 'Answer drawn from' ? 'Answer drawn from' : 'Closest source',
          kind: loaded.chip(String(s.tag), String(s.kind)),
          title: String(s.title),
          tag: String(s.tag),
          goLink: assistantGoLink(String(s.tag)),
          recordLink: loaded.about(String(s.tag), '').recordLink,
        }
      : null

  const older = (): AssistantAnswer => {
    const d = raw.direct as Raw
    const ev = d.evidence as Raw
    return {
      ...base,
      state: 'direct',
      direct: {
        value: String(d.value),
        field: d.field ?? null,
        tag: String(d.tag),
        goLink: assistantGoLink(String(d.tag)),
        evidence: {
          kind: String(ev.kind),
          title: String(ev.title),
          tag: String(ev.tag),
          revision: String(ev.revision),
          line: String(d.evidence_line),
        },
      },
      source: source(raw.source) as AssistantSource,
    }
  }
  const read =
    !suppressDirect && olderFits && raw.direct && raw.source && base.groups.length
      ? String(raw.direct.field ?? '')
      : null
  if (
    read !== null &&
    !LOOSE.has(read) &&
    !(found && (TABLES.has(found.reader) || ['special', 'stored'].includes(found.reader)))
  )
    return older()
  const label = found ? loaded.labelOf(found.id) : null
  const revision = found ? loaded.revisionOf(found.id) : null
  if (found && label && revision && base.groups.length) {
    const goLink = assistantGoLink(found.id)
    const comparison = 'comparison' in found ? found.comparison : undefined
    return {
      ...base,
      intent: ['broad', 'not_fact'].includes(intent) ? 'concept' : intent,
      state: 'direct',
      direct: {
        value: readable(found.value),
        field: found.field,
        tag: found.id,
        goLink,
        evidence: {
          ...label,
          tag: found.id,
          revision,
          line: `Evidence: ${label.kind}: ${label.title} (${found.id}). ${revision}. Checked against the record.`,
        },
        ...(comparison ? { comparison } : {}),
      },
      source: {
        label: 'Answer drawn from',
        ...label,
        tag: found.id,
        goLink,
        recordLink: loaded.about(found.id, '').recordLink,
      },
    }
  }
  if (
    read !== null &&
    read !== 'passage_answer' &&
    loaded.hub.covers(question, String(raw.direct.value), String(raw.direct.evidence?.title ?? ''))
  )
    return older()
  if (intent === 'broad' && base.groups.length) return { ...base, state: 'broad' }
  if ((intent === 'not_fact' || unstatable) && base.groups.length)
    return { ...base, state: 'not-a-fact' }
  if (!base.groups.length) {
    return {
      state: 'not-held',
      question,
      intent,
      persona,
      answerText: ASSISTANT_NOT_HELD_TEXT,
      note: ASSISTANT_NOT_HELD_NOTE,
      groups: [],
    }
  }
  const strict = loaded.answerer.answerRaw(question)
  const notHeld =
    loaded.intents[intent]?.direct === true &&
    strict.kind === 'unanswered' &&
    NOT_HELD_REASON.test(String(strict.reason ?? ''))
  const overview = notHeld
    ? undefined
    : buildOverview(question, intent, base.groups, loaded.core, base.namedTags ?? [])
  return {
    ...base,
    state: 'resources',
    source: source(raw.source),
    notHeld,
    ...(overview ? { overview } : {}),
  }
}
