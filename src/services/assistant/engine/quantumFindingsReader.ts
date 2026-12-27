// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Quantum-findings reader.
 *
 * Answers quantum-technology, quantum-error-correction, logical-qubit, hardware-modality,
 * QKD, and QRNG research questions strictly from active Hub Quantum documents (`/quantum?id=QT:...`)
 * whose reviewed findings (`Reviewed finding (...): ...`) appear in `knowledge-text.json`.
 *
 * Rules:
 * - Zero hardcoded answers, verdicts, or document names: every fact, condition,
 *   evidence kind, and link is read dynamically from the loaded `Catalogue` and `Strict` records.
 * - Defers RSA-2048 physical-qubit range questions ("How many qubits to break RSA-2048?")
 *   and CRQC arrival-date questions ("When will quantum computers break RSA?") to `HubAnswers`'s
 *   dedicated table/forecast readers so estimates and survey ranges remain consistent across the site.
 * - Never emits a bare "Yes"/"No" and preserves recorded `Result:`, `Conditions:`, and `Evidence:`.
 */
import type { Catalogue } from './answerer'
import type { Rec, Result } from './strict'

export interface ParsedQuantumFinding {
  recordId: string
  title: string
  link: string
  topic: string
  shown: string
  result: string
  conditions: string
  evidenceKind: string
  answers: string[]
}

const QUANTUM_LINK_RE = /^\/quantum\?id=QT(?:%3A|:)/i

const QUANTUM_FINDINGS_CUE_RE =
  /\b(?:understanding\s+quantum\s+technologies|quantum\s+error\s+correction|qec|logical\s+qubits?|surface\s+codes?|ldpc|cat\s+qubits?|bosonic|neutral[- ]atoms?|trapped[- ]ions?|superconducting\s+qubits?|photonic\s+quantum|topological\s+qubits?|majorana|quantum\s+annealing|d-wave|quantum\s+key\s+distribution|qkd|qrng|quantum\s+random|quantum\s+networks?|quantum\s+repeaters?|quantum\s+library|magic[- ]state|fault[- ]tolerant\s+quantum|decoherence|gate\s+fidelity)\b/i

/** Questions owned by HubAnswers' dedicated RSA-2048 qubit-range, Q-Day forecast, QKD-vs-PQC policy, or simple "What is <code/term>?" readers. */
const DEFER_TO_HUB_TABLES_RE =
  /^\s*(?:how\s+many\s+(?:physical\s+|logical\s+)?qubits?\b.*\bbreak\b|when\s+(?:will|is|are|could|might)\b.*\b(?:break|q-?day|crqc)\b|(?:what\s+is|define)\s+(?:qkd|qrng|etsi\s+gs\s+qkd\s+\d+|quantum\s+key\s+distribution|quantum\s+random\s+number\s+generator)\s*\?*$|should\s+(?:we|i|an?\s+organi[sz]ations?)\s+(?:deploy|use|adopt)\s+(?:quantum\s+key\s+distribution|qkd)\b.*\b(?:instead\s+of|over|replace)\b)/i

const LEARNING_NAV_RE =
  /^\s*(?:where\s+can\s+i\s+(?:learn|try|test|run|read)|which\s+(?:lesson|module|tool)|what\s+(?:lesson|module)|what\s+do(?:es)?\b.*\bdo\s*\?*$)/i

const EVIDENCE_KIND_LABELS: Record<string, string> = {
  'independent-test': 'Independent test',
  'developer-report': 'Developer report',
  'opinion-or-guidance': 'Opinion or guidance',
  assessment: 'Reviewed assessment',
  experiment: 'Experimental result',
  specification: 'Standard / specification',
}

const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'can', 'could', 'did', 'do', 'does',
  'for', 'from', 'have', 'has', 'how', 'in', 'into', 'is', 'it', 'its', 'may', 'might',
  'of', 'on', 'or', 'should', 'that', 'the', 'their', 'them', 'there', 'these', 'they',
  'this', 'to', 'use', 'used', 'using', 'was', 'were', 'what', 'when', 'where', 'which',
  'who', 'why', 'will', 'with', 'would', 'say', 'says', 'about', 'current', 'state',
  'hub', 'library', 'quantum', 'computing', 'technologies', 'technology',
])

const GENERIC_QT_TOKENS = new Set([
  'pqc', 'post-quantum', 'crypto', 'cryptography', 'cryptographic', 'security',
  'computer', 'computers', 'demonstrations', 'demonstration', 'progress', 'latest',
  'real', 'keys', 'key', 'claims', 'claim',
])

const QT_SYNONYMS: Record<string, string[]> = {
  qec: ['error', 'correction', 'logical'],
  logical: ['error', 'correction', 'fault-tolerant'],
  annealing: ['annealer', 'd-wave', 'adiabatic', 'ising'],
  'd-wave': ['annealing', 'annealer'],
  'neutral-atom': ['neutral', 'atom', 'atoms', 'rydberg'],
  neutral: ['neutral-atom', 'atoms'],
  superconducting: ['transmon', 'superconductor'],
  'trapped-ion': ['trapped', 'ion', 'ions'],
  qkd: ['key', 'distribution', 'bb84', 'cv-qkd', 'dv-qkd'],
  qrng: ['random', 'entropy', 'noise'],
}

function isActiveStatus(status: unknown): boolean {
  const s = String(status ?? 'active').trim().toLowerCase()
  return !s || s === 'active'
}

function ensureSentence(text: string): string {
  const t = text.replace(/\s+/g, ' ').trim()
  if (!t) return ''
  return /[.!?]$/.test(t) ? t : `${t}.`
}

function extractTokens(text: string): string[] {
  const raw = String(text ?? '').toLowerCase().match(/[a-z0-9]+(?:-[a-z0-9]+)*/g) ?? []
  const out: string[] = []
  const seen = new Set<string>()
  for (const r of raw) {
    const t = r.replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '')
    if (!t || t.length < 2 || STOP_WORDS.has(t)) continue
    if (!seen.has(t)) {
      seen.add(t)
      out.push(t)
    }
  }
  return out
}

export function isQuantumFindingsQuestion(question: string): boolean {
  const q = String(question ?? '').trim()
  if (!q || LEARNING_NAV_RE.test(q) || DEFER_TO_HUB_TABLES_RE.test(q)) return false
  if (!QUANTUM_FINDINGS_CUE_RE.test(q)) return false
  return extractTokens(q).length > 0
}

export function extractQuantumFindings(
  catalogue: Catalogue,
  records: Map<string, Rec>,
  paidIds: ReadonlySet<string> = new Set()
): ParsedQuantumFinding[] {
  const qtRecByLink = new Map<string, Rec>()
  const qtRecById = new Map<string, Rec>()
  for (const rec of records.values()) {
    if (!isActiveStatus(rec.status)) continue
    if (paidIds.has(rec.id)) continue
    const link = String(rec.link ?? '')
    if (!QUANTUM_LINK_RE.test(link)) continue
    qtRecByLink.set(link, rec)
    qtRecById.set(rec.id, rec)
  }
  if (!qtRecByLink.size) return []

  const out: ParsedQuantumFinding[] = []
  const seenKey = new Set<string>()

  for (const passage of catalogue.passages) {
    if (!passage.text || !passage.text.includes('Reviewed finding')) continue
    const link = String(passage.link ?? '').split('#rec=')[0]
    const rec =
      qtRecByLink.get(link) ?? [...qtRecById.values()].find((r) => r.label === passage.title)
    if (!rec) continue

    const lines = passage.text.split(/\r?\n/)
    let current: ParsedQuantumFinding | null = null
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
      const m = /^Reviewed finding(?:\s*\(([^)]+)\))?:\s*(.+)$/i.exec(line)
      if (m) {
        flush()
        current = {
          recordId: rec.id,
          title: String(rec.label || passage.title || rec.id),
          link: String(rec.link || link),
          topic: (m[1] ?? '').trim().toLowerCase(),
          shown: m[2].trim(),
          result: '',
          conditions: '',
          evidenceKind: '',
          answers: [],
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
      } else if (/^Answer:\s*/i.test(line)) {
        const a = line.replace(/^Answer:\s*/i, '').trim()
        if (a) current.answers.push(a)
      }
    }
    flush()
  }

  return out
}

function scoreQtFinding(question: string, qTokens: string[], f: ParsedQuantumFinding): number {
  const haystack = [f.title, f.topic, f.shown, f.result, f.conditions, ...f.answers]
    .join(' ')
    .toLowerCase()
  const bodyOnly = [f.topic, f.shown, f.result, f.conditions, ...f.answers].join(' ').toLowerCase()
  const qLow = question.toLowerCase()

  let score = 0
  // Strong boost if the visitor explicitly named the Quantum document's title (e.g. "Understanding Quantum Technologies 2026")
  const titleHead = f.title.split(':')[0].trim().toLowerCase()
  if (titleHead.length >= 12 && qLow.includes(titleHead)) {
    score += 8
  }

  let specificHits = 0
  const specificQ = qTokens.filter((t) => !GENERIC_QT_TOKENS.has(t))

  for (const tok of qTokens) {
    const isSpecific = !GENERIC_QT_TOKENS.has(tok)
    const variants = [tok, ...(Object.hasOwn(QT_SYNONYMS, tok) ? QT_SYNONYMS[tok] : [])]
    let best = 0
    for (let i = 0; i < variants.length; i++) {
      const v = variants[i]
      if (!v) continue
      if (bodyOnly.includes(v)) best = Math.max(best, i === 0 ? 3.0 : 2.0)
      else if (haystack.includes(v)) best = Math.max(best, i === 0 ? 1.5 : 1.0)
    }
    if (best > 0) {
      if (isSpecific) specificHits += 1
      score += isSpecific ? best : best * 0.35
    }
  }

  const MODALITY_RE =
    /\b(neutral[- ]atoms?|superconducting|trapped[- ]ions?|photonic|bosonic|cat\s+qubits?|topological|majorana|annealing|d-wave)\b/gi
  const askedModalities = [...new Set((qLow.match(MODALITY_RE) ?? []).map((m) => m.replace(/s$/, '')))]
  if (askedModalities.length > 0) {
    const matchedModalities = askedModalities.filter(
      (m) => haystack.includes(m) || haystack.includes(m.replace(/-/g, ' '))
    )
    if (!matchedModalities.length) return 0
    score += (matchedModalities.length - 1) * 2.0
  }

  // Prefer experimental hardware demonstrations over theoretical attack-resource estimates when the user asks for demonstrations/experiments without naming an attacked cipher
  const asksHardwareDemo = /\b(?:demonstrations?|experiments?|experimental|processors?|hardware)\b/i.test(question)
  const asksCipherAttack = /\b(?:rsa|ecc|ecdsa|secp256k1|ed25519|bitcoin|cryptocurrenc|shor|break|attack)\b/i.test(question)
  if (asksHardwareDemo && !asksCipherAttack) {
    const evKey = f.evidenceKind.trim().toLowerCase()
    if (evKey === 'experiment' || evKey === 'independent-test' || evKey === 'developer-report') {
      score += 2.5
    }
    if (/\b(?:attacks?\s+on|cryptocurrenc|block\s+times|secp256k1)\b/i.test(f.title)) {
      score -= 3.5
    }
  }

  if (specificQ.length > 0 && specificHits === 0) return 0
  const minSpecific = Math.min(2, specificQ.length)
  if (specificHits < minSpecific && score < 8) return 0
  if (f.conditions) score += 0.5
  return score
}

function formatQtFinding(f: ParsedQuantumFinding): string {
  const parts: string[] = [`${f.title}: ${ensureSentence(f.shown)}`]
  if (f.result && !f.shown.includes(f.result)) {
    parts.push(`Result: ${ensureSentence(f.result)}`)
  }
  if (f.conditions) {
    parts.push(`Conditions: ${ensureSentence(f.conditions)}`)
  }
  const key = f.evidenceKind.trim().toLowerCase()
  const evLabel = key && key !== 'not stated' ? (EVIDENCE_KIND_LABELS[key] ?? f.evidenceKind.trim()) : ''
  if (evLabel) {
    parts.push(`Evidence: ${evLabel}.`)
  }
  return parts.join(' ')
}

export function buildQuantumFindingsResult(
  question: string,
  catalogue: Catalogue,
  records: Map<string, Rec>,
  paidIds: ReadonlySet<string>,
  formatEvidenceLine: (ev: { kind: string; title: string; tag: string; revision: string }) => string
): Result | null {
  if (!isQuantumFindingsQuestion(question)) return null
  const findings = extractQuantumFindings(catalogue, records, paidIds)
  if (!findings.length) return null
  const qTokens = extractTokens(question)
  if (!qTokens.length) return null

  const scored = findings
    .map((f) => ({ f, score: scoreQtFinding(question, qTokens, f) }))
    .filter((x) => x.score >= 5.5)
    .sort((a, b) => b.score - a.score || a.f.recordId.localeCompare(b.f.recordId))

  if (!scored.length) return null

  const selected: ParsedQuantumFinding[] = []
  const seenDocs = new Set<string>()
  const topScore = scored[0].score
  // Allow up to 2 findings from the same named flagship survey when explicitly queried, else distinct docs
  const namedDocQuery = scored[0].f.title.split(':')[0].trim().length >= 12 &&
    question.toLowerCase().includes(scored[0].f.title.split(':')[0].trim().toLowerCase())

  for (const item of scored) {
    if (!namedDocQuery && seenDocs.has(item.f.recordId)) continue
    if (selected.length > 0 && item.score < topScore * 0.6) continue
    seenDocs.add(item.f.recordId)
    selected.push(item.f)
    if (selected.length >= (namedDocQuery ? 2 : 3)) break
  }

  if (!selected.length) return null

  const primary = selected[0]
  const ev = {
    kind: 'Library document',
    title: primary.title,
    tag: primary.recordId,
    revision: 'Source document checked',
  }
  return {
    value: selected.map(formatQtFinding).join('\n\n'),
    field: 'quantum_findings',
    evidence: ev,
    tag: primary.recordId,
    record_id: primary.recordId,
    evidence_line: formatEvidenceLine(ev),
    members: [...new Set(selected.map((f) => f.recordId))],
  }
}
