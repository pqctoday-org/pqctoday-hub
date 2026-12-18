// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Grounded follow-up chip generator (4.236 Track 2).
 *
 * Pure function: derives 2 to 4 follow-up chips strictly from the records and tabs actually
 * present in the current answer. Never fabricates ungrounded topics, never emits raw Hub record
 * IDs (`LM-001`, `LIB:...`, `GL:...`), and never repeats the user's current intent/question.
 */
import type { AssistantRow } from '@/services/assistant/contract'
import { prepareAnswer, type RenderableAnswer } from './answerRules'
import { tabOf } from './resourceTabs'

export interface FollowUpChip {
  label: string
  question: string
}

const MAX_CHIPS = 4
const MAX_ENTITY_CHARS = 36

/** Raw Hub record tags/IDs that must never appear in user-facing chip labels or questions. */
const RAW_ID_PREFIX_RX =
  /^(?:LM[-:]|LIB:|GL:|ALG:|CMP:|PRD:|VND-|TL:|THR:|TOOL:|PT-\d|BT:|PL:|PG:|QZ:|QC:|PAGE:|CERT:|PAT:|LDR:|CHG:|KAT:|SRC:|CHK:|NICE:|PATH:|STG:|TRK:|IL:|assessment:|transition:|implattack:|protocol:|industrystandard:|country:|toolitem:|mission:|roleboard:|industry:|sector:|workrole:|persona:|requirement:|step_\d+_)/i

const RAW_ID_INLINE_RX =
  /\b(?:LM-\d+(?:\/[swev]:[\w-]+)?|LM:[\w-]+|LIB:[\w.-]+|GL:[\w-]+|ALG:[\w-]+|CMP:[\w-]+|PRD:[\w-]+|VND-[\w-]+|TL:[\w-]+|THR:[\w-]+|TOOL:[\w-]+|PT-\d+|BT:[\w-]+|QZ:[\w-]+|QC:[\w-]+|PAGE:[\w-]+|CERT:[\w-]+|PAT:[\w-]+|CHG:[\w-]+|KAT:[\w-]+|NICE:[\w-]+|step_\d+_\w+)\b/i

const TRAILING_RAW_TAG_RX = /\s*\((?:[A-Z]{2,5}:[^)]+|LM-\d+[^)]*|PT-\d+|VND-[\w-]+)\)\s*$/

function sanitizeEntityLabel(raw: string | null | undefined): string | null {
  if (!raw) return null
  let cleaned = raw.trim().replace(/\s+/g, ' ')
  if (!cleaned) return null
  cleaned = cleaned.replace(TRAILING_RAW_TAG_RX, '').trim()
  if (!cleaned) return null
  if (RAW_ID_PREFIX_RX.test(cleaned) || RAW_ID_INLINE_RX.test(cleaned)) return null
  if (/\/[swev]:/i.test(cleaned)) return null

  // Shorten long standard/document titles with a concise colon prefix ("FIPS 203: Module-Lattice-Based ...")
  if (cleaned.length > MAX_ENTITY_CHARS) {
    const colonIdx = cleaned.indexOf(':')
    if (colonIdx > 1 && colonIdx <= 24) {
      const prefix = cleaned.slice(0, colonIdx).trim()
      if (prefix && !RAW_ID_PREFIX_RX.test(prefix) && !RAW_ID_INLINE_RX.test(prefix)) {
        return prefix
      }
    }
    return null
  }
  return cleaned
}

function resolveEntityLabel(
  answer: RenderableAnswer,
  explicitLabel?: string | null
): string | null {
  const fromExplicit = sanitizeEntityLabel(explicitLabel)
  if (fromExplicit) return fromExplicit

  if (answer.state === 'name' && answer.nameCard) {
    const fromCard = sanitizeEntityLabel(answer.nameCard.title)
    if (fromCard) return fromCard
  }
  if (answer.state === 'direct' && answer.direct.tag !== 'PAGE:faq') {
    const fromDirect = sanitizeEntityLabel(answer.direct.evidence.title)
    if (fromDirect) return fromDirect
  }
  if (
    (answer.state === 'direct' || answer.state === 'resources') &&
    answer.source &&
    !answer.source.tag.startsWith('PAGE:')
  ) {
    const fromSource = sanitizeEntityLabel(answer.source.title)
    if (fromSource) return fromSource
  }
  return null
}

function isQuizRow(row: AssistantRow): boolean {
  const kindLow = row.kind.trim().toLowerCase()
  return (
    row.tag.startsWith('QZ:') ||
    row.tag.startsWith('QC:') ||
    row.tag === 'PAGE:quiz' ||
    row.tag === 'LM:quiz' ||
    kindLow.includes('quiz') ||
    /^\/learn\/quiz(?:$|[/?#])/.test(row.link ?? '')
  )
}

function isWorkshopOrToolRow(row: AssistantRow): boolean {
  return (
    tabOf(row) === 'tools' ||
    row.tag.includes('/w:') ||
    row.tag.includes('/e:') ||
    row.group === 'Tools' ||
    row.action === 'Try it here' ||
    row.action === 'Open workshop step'
  )
}

function isLearnRow(row: AssistantRow): boolean {
  if (isQuizRow(row) || row.tag.includes('/w:') || row.tag.includes('/e:')) return false
  return tabOf(row) === 'learn' || row.group === 'Learn'
}

function normalizeQuestion(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[?!.]+$/, '')
    .replace(/\s+/g, ' ')
}

/**
 * Builds 2 to 4 grounded follow-up chips derived strictly from the records/tabs actually present
 * in `answer`. Returns `[]` for `not-held`, `choices`, or empty answers.
 */
export function buildFollowUpChips(
  answer: RenderableAnswer,
  entityLabel?: string | null
): FollowUpChip[] {
  if (answer.state === 'not-held' || answer.state === 'choices') return []

  const prepared = prepareAnswer(answer)
  if (prepared.state === 'not-held' || prepared.held) return []

  const allRows: AssistantRow[] = []
  const seenTags = new Set<string>()
  for (const group of answer.groups) {
    for (const row of [...group.rows, ...group.more]) {
      if (seenTags.has(row.tag)) continue
      seenTags.add(row.tag)
      allRows.push(row)
    }
  }

  const hasNameTryIn = answer.state === 'name' && (answer.nameCard?.tryIn.length ?? 0) > 0
  const hasNameTaughtIn = answer.state === 'name' && (answer.nameCard?.taughtIn.length ?? 0) > 0

  const hasWorkshopOrTool = hasNameTryIn || allRows.some(isWorkshopOrToolRow)
  const hasLearn = hasNameTaughtIn || allRows.some(isLearnRow)
  const hasQuiz = allRows.some(isQuizRow)
  const hasProducts = allRows.some((r) => tabOf(r) === 'products')
  const hasTimeline =
    allRows.some((r) => tabOf(r) === 'timeline') ||
    answer.overview?.kind === 'deadlines' ||
    answer.overview?.kind === 'date-cohort'
  const hasCompliance = allRows.some((r) => tabOf(r) === 'compliance')
  const hasReferences = allRows.some((r) => tabOf(r) === 'library')
  const hasAlgorithms = allRows.some((r) => tabOf(r) === 'algorithms')
  const hasThreats = allRows.some((r) => tabOf(r) === 'threats')
  const hasCertifications = allRows.some((r) => tabOf(r) === 'certifications')

  const entity = resolveEntityLabel(answer, entityLabel)
  const intent = answer.intent
  const currentQ = normalizeQuestion(answer.question)

  const candidates: FollowUpChip[] = []

  if (hasWorkshopOrTool && intent !== 'technical_tool' && intent !== 'business_tool') {
    candidates.push({
      label: entity ? `Try ${entity} hands-on` : 'Try a hands-on tool',
      question: entity ? `Try ${entity} hands-on workshop` : 'Show hands-on workshop tools',
    })
  }

  if (hasLearn && intent !== 'learning') {
    candidates.push({
      label: entity ? `Read lesson on ${entity}` : 'Read the lesson',
      question: entity ? `Learn about ${entity}` : 'Which lessons cover this topic?',
    })
  }

  if (hasQuiz) {
    candidates.push({
      label: entity ? `Quiz on ${entity}` : 'Test your knowledge',
      question: entity ? `${entity} quiz` : 'Test my knowledge with a quiz',
    })
  }

  if (hasProducts && intent !== 'products') {
    candidates.push({
      label: entity ? `Products supporting ${entity}` : 'Products & vendors',
      question: entity
        ? `Which products support ${entity}?`
        : 'Which products and vendors support this?',
    })
  }

  if (hasTimeline && intent !== 'dates') {
    candidates.push({
      label: entity ? `${entity} deadlines` : 'Migration deadlines',
      question: entity ? `What are the ${entity} deadlines?` : 'What are the migration deadlines?',
    })
  }

  if (hasCompliance && intent !== 'rules') {
    candidates.push({
      label: entity ? `${entity} compliance rules` : 'Compliance requirements',
      question: entity
        ? `Which compliance rules apply to ${entity}?`
        : 'Which compliance frameworks apply?',
    })
  }

  if (hasReferences && intent !== 'source_document') {
    candidates.push({
      label: entity ? `${entity} standards` : 'Authoritative standards',
      question: entity
        ? `Which standards specify ${entity}?`
        : 'Which standards and references cover this?',
    })
  }

  if (hasAlgorithms && intent !== 'compare' && intent !== 'name') {
    candidates.push({
      label: entity ? `Compare ${entity} algorithms` : 'Compare PQC algorithms',
      question: entity
        ? `Compare algorithms related to ${entity}`
        : 'Compare post-quantum algorithms',
    })
  }

  if (hasThreats && intent !== 'risk') {
    candidates.push({
      label: entity ? `${entity} threats` : 'Quantum threats',
      question: entity
        ? `What quantum threats relate to ${entity}?`
        : 'What quantum threats apply?',
    })
  }

  if (hasCertifications) {
    candidates.push({
      label: entity ? `${entity} certifications` : 'Certifications',
      question: entity ? `Which certifications cover ${entity}?` : 'Which certifications apply?',
    })
  }

  const out: FollowUpChip[] = []
  const seenLabels = new Set<string>()
  const seenQuestions = new Set<string>()

  for (const chip of candidates) {
    if (out.length >= MAX_CHIPS) break
    if (RAW_ID_INLINE_RX.test(chip.label) || RAW_ID_INLINE_RX.test(chip.question)) continue
    const normLabel = chip.label.trim().toLowerCase()
    const normQuestion = normalizeQuestion(chip.question)
    if (!normLabel || !normQuestion) continue
    if (normQuestion === currentQ) continue
    if (seenLabels.has(normLabel) || seenQuestions.has(normQuestion)) continue
    seenLabels.add(normLabel)
    seenQuestions.add(normQuestion)
    out.push(chip)
  }

  return out
}
