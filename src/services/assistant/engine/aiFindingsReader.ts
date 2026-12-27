// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Track 1: AI-findings reader.
 *
 * Answers AI-and-cryptography questions strictly from active Hub AI documents
 * (`/ai?id=AI:...`) whose reviewed findings appear in `knowledge-text.json`.
 *
 * Rules:
 * - Zero hardcoded answers, verdicts, or document names: every fact, condition,
 *   evidence kind, and link is read dynamically from the loaded `Catalogue` and
 *   `Strict` records.
 * - Never present a developer's own claim as an independent result: always show
 *   the recorded `Evidence kind` when present, and never emit a bare "Yes"/"No".
 * - When multiple documents hold relevant findings, show up to 3 distinct
 *   documents with their conditions and sources instead of merging them into a
 *   single verdict.
 */
import type { Catalogue } from './answerer'
import type { Rec, Result } from './strict'

export interface ParsedAiFinding {
  recordId: string
  title: string
  link: string
  topic: string
  shown: string
  result: string
  conditions: string
  evidenceKind: string
  models: string
  answers: string[]
  guidance: string[]
}

const AI_LINK_RE = /^\/ai\?id=AI(?:%3A|:)/i

const AI_SUBJECT_RE =
  /\b(?:ai|artificial\s+intelligence|llms?|large\s+language\s+models?|agentic|ai\s+agents?|frontier\s+models?|machine\s+learning)\b/i

/** Neutral display labels for the CSV `evidence_kind` enum values. */
const EVIDENCE_KIND_LABELS: Record<string, string> = {
  'independent-test': 'Independent test',
  'developer-report': 'Developer report',
  'opinion-or-guidance': 'Opinion or guidance',
  competition: 'Competition benchmark',
  'real-attacks-or-code': 'Real attacks or code',
}

const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'can', 'could', 'did', 'do', 'does',
  'for', 'from', 'have', 'has', 'how', 'in', 'into', 'is', 'it', 'its', 'may', 'might',
  'of', 'on', 'or', 'should', 'that', 'the', 'their', 'them', 'there', 'these', 'they',
  'this', 'to', 'use', 'used', 'using', 'was', 'were', 'what', 'when', 'where', 'which',
  'who', 'why', 'will', 'with', 'would', 'ai', 'artificial', 'intelligence', 'llm', 'llms',
  'model', 'models', 'agent', 'agents',
])

const QUERY_SYNONYMS: Record<string, string[]> = {
  break: ['broken', 'breaks', 'attack', 'attacks', 'exploit', 'exploitation', 'cryptanalysis'],
  broken: ['break', 'breaks', 'attack', 'exploit'],
  patch: ['patching', 'patched', 'fix', 'fixed', 'repair', 'remediate', 'remediation'],
  patching: ['patch', 'patched', 'fix', 'repair', 'remediation'],
  vulnerabilities: ['vulnerability', 'weakness', 'weaknesses', 'cwe', 'flaw', 'flaws', 'bugs'],
  vulnerability: ['vulnerabilities', 'weakness', 'weaknesses', 'cwe', 'flaw', 'bugs'],
  cryptographic: ['crypto', 'cryptography', 'tls', 'cipher', 'pqc', 'lattice', 'rsa', 'ml-kem'],
  remediation: ['remediate', 'patch', 'patching', 'repair', 'fix', 'defense', 'defensive', 'mitigation'],
  proactive: ['prevent', 'preventive', 'audit', 'scanning', 'detection', 'defense', 'defensive'],
  reactive: ['patch', 'patching', 'repair', 'incident', 'response', 'fix', 'remediation'],
  find: ['found', 'discover', 'discovery', 'detect', 'detection', 'identify', 'audit'],
}

function isActiveStatus(status: unknown): boolean {
  const s = String(status ?? 'active').trim().toLowerCase()
  return !s || s === 'active'
}

const LEARNING_NAV_RE = /^\s*(?:where\s+can\s+i\s+learn|which\s+(?:lesson|module)|what\s+(?:lesson|module)|open\s+the\s+(?:lesson|module))\b/i

export function isAiFindingsQuestion(question: string): boolean {
  const q = String(question ?? '').trim()
  if (!q || !AI_SUBJECT_RE.test(q) || LEARNING_NAV_RE.test(q)) return false
  // Purely asking "what is AI" with no other content words is too broad for a findings answer.
  const content = extractContentTokens(q)
  return content.length > 0
}

function normalizeToken(tok: string): string {
  return tok.toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '')
}

function extractContentTokens(text: string): string[] {
  const raw = String(text ?? '').toLowerCase().match(/[a-z0-9]+(?:-[a-z0-9]+)*/g) ?? []
  const out: string[] = []
  const seen = new Set<string>()
  for (const r of raw) {
    const t = normalizeToken(r)
    if (!t || t.length < 2 || STOP_WORDS.has(t)) continue
    if (!seen.has(t)) {
      seen.add(t)
      out.push(t)
    }
  }
  return out
}

function formatEvidenceKind(raw: string): string {
  const key = raw.trim().toLowerCase()
  if (!key || key === 'not stated') return ''
  return EVIDENCE_KIND_LABELS[key] ?? raw.trim()
}

function ensureSentence(text: string): string {
  const t = text.replace(/\s+/g, ' ').trim()
  if (!t) return ''
  return /[.!?]$/.test(t) ? t : `${t}.`
}

/**
 * Extracts all structured `Reviewed finding` entries from active AI documents
 * (`/ai?id=AI:...`) present in the loaded `Catalogue` and `Strict` records.
 */
export function extractAiFindings(
  catalogue: Catalogue,
  records: Map<string, Rec>,
  paidIds: ReadonlySet<string> = new Set()
): ParsedAiFinding[] {
  // Build link -> active AI Rec map
  const aiRecByLink = new Map<string, Rec>()
  const aiRecById = new Map<string, Rec>()
  for (const rec of records.values()) {
    if (!isActiveStatus(rec.status)) continue
    if (paidIds.has(rec.id)) continue
    const link = String(rec.link ?? '')
    if (!AI_LINK_RE.test(link)) continue
    aiRecByLink.set(link, rec)
    aiRecById.set(rec.id, rec)
  }
  if (!aiRecByLink.size) return []

  const out: ParsedAiFinding[] = []
  const seenKey = new Set<string>()

  for (const passage of catalogue.passages) {
    if (!passage.text || !passage.text.includes('Reviewed finding')) continue
    const link = String(passage.link ?? '')
    const rec = aiRecByLink.get(link) ?? [...aiRecById.values()].find((r) => r.label === passage.title)
    if (!rec) continue

    const lines = passage.text.split(/\r?\n/)
    let current: ParsedAiFinding | null = null
    const flush = () => {
      if (!current || !current.shown) return
      const key = `${current.recordId}::${current.shown.toLowerCase()}`
      if (!seenKey.has(key)) {
        seenKey.add(key)
        out.push(current)
      }
      current = null
    }

    for (const rawLine of lines) {
      const line = rawLine.trim()
      if (!line) continue
      const findingMatch = /^Reviewed finding(?:\s*\(([^)]+)\))?:\s*(.+)$/i.exec(line)
      if (findingMatch) {
        flush()
        current = {
          recordId: rec.id,
          title: String(rec.label || passage.title || rec.id),
          link: String(rec.link || link),
          topic: (findingMatch[1] ?? '').trim().toLowerCase(),
          shown: findingMatch[2].trim(),
          result: '',
          conditions: '',
          evidenceKind: '',
          models: '',
          answers: [],
          guidance: [],
        }
        continue
      }
      if (!current) continue
      if (/^Result:\s*/i.test(line)) {
        current.result = line.replace(/^Result:\s*/i, '').trim()
      } else if (/^Conditions:\s*/i.test(line)) {
        current.conditions = line.replace(/^Conditions:\s*/i, '').trim()
      } else if (/^Evidence kind:\s*/i.test(line)) {
        current.evidenceKind = line.replace(/^Evidence kind:\s*/i, '').trim()
      } else if (/^Models:\s*/i.test(line)) {
        current.models = line.replace(/^Models:\s*/i, '').trim()
      } else if (/^Answer:\s*/i.test(line)) {
        const a = line.replace(/^Answer:\s*/i, '').trim()
        if (a) current.answers.push(a)
      } else if (/^Defender guidance:\s*/i.test(line)) {
        const g = line.replace(/^Defender guidance:\s*/i, '').trim()
        if (g) current.guidance.push(g)
      }
    }
    flush()
  }

  return out
}

/** Broad framing tokens that match almost any crypto/code paper and must not carry a match without a specific topic hit. */
const GENERIC_AI_QUERY_TOKENS = new Set([
  'pqc',
  'post-quantum',
  'quantum',
  'crypto',
  'cryptography',
  'cryptographic',
  'security',
  'secure',
  'code',
  'source',
  'software',
  'system',
  'systems',
  'attack',
  'attacks',
  'improve',
  'accelerate',
  'automate',
  'help',
  'machine',
  'learning',
  'neural',
  'classical',
  'implementations',
  'implementation',
  'parameters',
  'parameter',
  'difference',
  'between',
  'hub',
  'library',
])

/** Hyphenated algorithm/standard tokens (e.g. `ml-kem`, `ml-dsa`, `rsa-2048`, `aes-256`, `slh-dsa`). */
const SPECIFIC_ENTITY_RE = /\b(?:ml-kem(?:-\d+)?|ml-dsa(?:-\d+)?|slh-dsa(?:-[a-z0-9-]+)?|rsa(?:-\d+)?|ecdsa|ecdh|aes(?:-\d+)?|tls(?:\s*1\.[23])?|cnsa|fips|lattice|lattices|kyber|dilithium|lwe|mlwe|hawk)\b/gi

function scoreFinding(question: string, qTokens: string[], finding: ParsedAiFinding): number {
  const haystack = [
    finding.title,
    finding.topic,
    finding.shown,
    finding.result,
    finding.conditions,
    finding.models,
    ...finding.answers,
    ...finding.guidance,
  ]
    .join(' ')
    .toLowerCase()

  const findingTextOnly = [finding.topic, finding.shown, finding.result, finding.conditions, ...finding.answers]
    .join(' ')
    .toLowerCase()

  // Reject a purely quantum-algorithm finding when the visitor explicitly asked about classical-only cryptanalysis or ML side-channels.
  const asksClassicalOnly = /\bclassical\b/i.test(question) && !/\bquantum\b/i.test(question)
  const isQuantumAlgoFinding =
    /^\s*quantum\s+attack\b/i.test(finding.conditions) ||
    /\bquantum[,\s-]+(?:quasi-polynomial|polynomial|exponential|subexponential)?[- ]*(?:time\s+)?(?:algorithm|attack|circuit)\b/i.test(
      `${finding.conditions} ${finding.shown}`
    )
  if (asksClassicalOnly && isQuantumAlgoFinding && !/\bclassical\b/i.test(finding.shown)) {
    return 0
  }
  const asksSideChannel = /\b(?:side-channel|power\s+analysis|electromagnetic|fault\s+injection)\b/i.test(
    question
  )
  if (
    asksSideChannel &&
    !/\b(?:side-channel|power\s+analysis|electromagnetic|fault\s+injection)\b/i.test(findingTextOnly)
  ) {
    return 0
  }

  // Check if question names specific cryptographic entities; if so, reward exact mentions strongly.
  const entities = [...new Set((question.toLowerCase().match(SPECIFIC_ENTITY_RE) ?? []).map((e) => e.trim()))]
  let entityHits = 0
  for (const ent of entities) {
    if (haystack.includes(ent) || ((ent === 'kyber' || ent === 'lwe' || ent === 'mlwe') && haystack.includes('lattice'))) {
      entityHits += 1
    }
  }
  if (entities.length > 0 && entityHits === 0) {
    // Question asked about a specific algorithm/protocol (e.g. ML-KEM) that this finding doesn't mention at all.
    return 0
  }

  const specificQTokens = qTokens.filter((t) => !GENERIC_AI_QUERY_TOKENS.has(t) && !entities.includes(t))
  let score = entityHits * 6
  let matchedTokens = 0
  let matchedSpecificTokens = 0

  for (const tok of qTokens) {
    const isSpecific = !GENERIC_AI_QUERY_TOKENS.has(tok) && !entities.includes(tok)
    const variants = isSpecific ? [tok, ...(Object.hasOwn(QUERY_SYNONYMS, tok) ? QUERY_SYNONYMS[tok] : [])] : [tok]
    let bestHit = 0
    for (let i = 0; i < variants.length; i++) {
      const v = variants[i]
      if (!v) continue
      const inFinding = findingTextOnly.includes(v)
      const inAny = inFinding || haystack.includes(v)
      if (inFinding) {
        bestHit = Math.max(bestHit, i === 0 ? 3.0 : 2.0)
      } else if (inAny) {
        bestHit = Math.max(bestHit, i === 0 ? 1.5 : 1.0)
      }
    }
    if (bestHit > 0) {
      matchedTokens += 1
      if (isSpecific) matchedSpecificTokens += 1
      score += isSpecific ? bestHit : bestHit * 0.4
    }
  }

  // When the visitor asked about a specific technical mechanism (e.g. "side-channel power analysis",
  // "CBOM discovery", "model weights"), at least one specific topic word must appear in the finding.
  if (specificQTokens.length > 0 && matchedSpecificTokens === 0 && entityHits === 0) {
    return 0
  }
  if (
    /\b(?:side-channel|power\s+analysis|electromagnetic|cbom|bill\s+of\s+materials|model\s+weights)\b/i.test(question) &&
    matchedSpecificTokens === 0
  ) {
    return 0
  }

  // Topic alignment bonus
  if (finding.topic === 'remediation' && /\b(?:remediation|remediate|patch|patching|fix|repair|proactive|reactive|defense|defensive)\b/i.test(question)) {
    score += 3.5
  } else if (finding.topic === 'threat' && /\b(?:break|broken|threat|attack|vulnerable|vulnerability|risk)\b/i.test(question)) {
    score += 2.5
  } else if (finding.topic === 'offense' && /\b(?:exploit|exploitation|offense|offensive|attack|find\s+vulnerabilit)\b/i.test(question)) {
    score += 2.0
  }

  // Require at least 1 real content token match (or 2 when multiple tokens were asked and no specific entity matched).
  const minTokens = entities.length > 0 ? 1 : Math.min(2, qTokens.length)
  if (matchedTokens < minTokens) return 0

  // Small preference for findings that carry explicit conditions (more informative and less prone to overstatement).
  if (finding.conditions) score += 0.5
  if (finding.evidenceKind) score += 0.25

  return score
}

function formatFindingParagraph(f: ParsedAiFinding, includeGuidance: boolean): string {
  const parts: string[] = [`${f.title}: ${ensureSentence(f.shown)}`]
  if (f.result && !f.shown.includes(f.result)) {
    parts.push(`Result: ${ensureSentence(f.result)}`)
  }
  if (f.conditions) {
    parts.push(`Conditions: ${ensureSentence(f.conditions)}`)
  }
  const evLabel = formatEvidenceKind(f.evidenceKind)
  if (evLabel) {
    parts.push(`Evidence: ${evLabel}.`)
  }
  if (includeGuidance && f.guidance.length > 0) {
    parts.push(`Defender guidance: ${ensureSentence(f.guidance[0])}`)
  }
  return parts.join(' ')
}

export interface AiFindingsAnswer {
  value: string
  field: 'ai_findings'
  primary: ParsedAiFinding
  selected: ParsedAiFinding[]
  members: string[]
}

/**
 * Answers an AI-and-cryptography question from reviewed Hub AI findings, or
 * returns `null` when the question is not about AI findings or no active Hub
 * AI finding matches it.
 */
export function answerFromAiFindings(
  question: string,
  catalogue: Catalogue,
  records: Map<string, Rec>,
  paidIds: ReadonlySet<string> = new Set()
): AiFindingsAnswer | null {
  if (!isAiFindingsQuestion(question)) return null

  const findings = extractAiFindings(catalogue, records, paidIds)
  if (!findings.length) return null

  const qTokens = extractContentTokens(question)
  if (!qTokens.length) return null

  const scored = findings
    .map((f) => ({ finding: f, score: scoreFinding(question, qTokens, f) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.finding.recordId.localeCompare(b.finding.recordId))

  if (!scored.length) return null

  // If the question specifically asks about CBOM generation or cryptographic inventory discovery, require the AI finding itself to address CBOM / cryptographic inventory (otherwise yield to Hub CBOM tools & lessons).
  const asksCbomDiscovery = /\b(?:cboms?|cryptographic\s+bill\s+of\s+materials|cryptographic\s+(?:discovery|inventory))\b/i.test(
    question
  )
  if (
    asksCbomDiscovery &&
    !scored.some((x) =>
      /\b(?:cbom|bill\s+of\s+materials|cryptographic\s+(?:discovery|inventory))\b/i.test(
        `${x.finding.title} ${x.finding.shown} ${x.finding.result}`
      )
    )
  ) {
    return null
  }

  // Pick up to 3 findings from distinct documents so differing findings are shown side by side rather than merged.
  const selected: ParsedAiFinding[] = []
  const seenDocs = new Set<string>()
  const topScore = scored[0].score
  for (const item of scored) {
    if (seenDocs.has(item.finding.recordId)) continue
    // Keep secondary findings only if they are reasonably close to the top match.
    if (selected.length > 0 && item.score < topScore * 0.55) continue
    seenDocs.add(item.finding.recordId)
    selected.push(item.finding)
    if (selected.length >= 3) break
  }

  if (!selected.length) return null

  const includeGuidance = /\b(?:remediation|remediate|proactive|reactive|defend|defender|mitigat|how\s+is\s+ai\s+used)\b/i.test(question)
  const paragraphs = selected.map((f) => formatFindingParagraph(f, includeGuidance))
  const value = paragraphs.join('\n\n')

  return {
    value,
    field: 'ai_findings',
    primary: selected[0],
    selected,
    members: selected.map((f) => f.recordId),
  }
}

/** Convenience wrapper returning the `Answerer` `Result` shape. */
export function buildAiFindingsResult(
  question: string,
  catalogue: Catalogue,
  records: Map<string, Rec>,
  paidIds: ReadonlySet<string>,
  formatEvidenceLine: (ev: { kind: string; title: string; tag: string; revision: string }) => string
): Result | null {
  const ans = answerFromAiFindings(question, catalogue, records, paidIds)
  if (!ans) return null
  const ev = {
    kind: 'Library document',
    title: ans.primary.title,
    tag: ans.primary.recordId,
    revision: 'Source document checked',
  }
  return {
    value: ans.value,
    field: ans.field,
    evidence: ev,
    tag: ans.primary.recordId,
    record_id: ans.primary.recordId,
    evidence_line: formatEvidenceLine(ev),
    members: ans.members,
  }
}
