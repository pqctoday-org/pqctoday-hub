// SPDX-License-Identifier: AGPL-3.0-only
import { normName } from '@/services/knowledge/knowledgeReader'

export type QuestionAct =
  | 'size_metric'
  | 'deadline'
  | 'version_support'
  | 'yes_no_safety'
  | 'yes_no_capability'
  | 'comparison'
  | 'definition'
  | 'mechanism'
  | 'impact'
  | 'why_reason'
  | 'how_to'
  | 'event'
  | 'recommendation'
  | 'status'
  | 'other'

export type MetricKind = 'pk' | 'sk' | 'ct' | 'sig'

export interface NamedSpan {
  text: string
  ids: string[]
}

export interface ClauseFrame {
  text: string
  masked: string
  act: QuestionAct
  negated: boolean
  passive: boolean
  isFuturePrediction: boolean
  coord: 'and' | 'or' | null
  subject: NamedSpan[]
  objects: NamedSpan[]
  /** Attribute/metric spans separated out of subject (e.g. "public key", "ciphertext", "signature"). */
  metrics: NamedSpan[]
  /** Normalized metric kinds requested (pk/sk/ct/sig); empty means generic size query (return all). */
  metricsRequested: MetricKind[]
  /** Trailing or adverbial capability constraints ("fips", "by_default", "native", "production"). */
  constraints: string[]
  left: NamedSpan | null
  right: NamedSpan | null
  qualifiers: { version?: string; year?: string }
  isProceduralHowTo: boolean
}

export interface ParsedQuestion {
  /** Normalized full question text (contractions expanded, politeness stripped). */
  normalized: string
  /** Parsed frames for each independent clause (1 for simple questions, 2+ for compound). */
  clauses: ClauseFrame[]
  /** Primary clause text. */
  primaryClause: string
  /** Secondary clause text (if 2+ clauses), preserving its interrogative word. */
  secondaryClause: string | null
  /** Act of the primary clause. */
  act: QuestionAct
  /** Negation polarity of the primary clause. */
  negated: boolean
  /** True when the primary clause asks a future timeline prediction ("Will X break Y before 2030 / within 10 years?"). */
  isFuturePrediction: boolean
  /** Subject spans of the primary clause. */
  subject: NamedSpan[]
  /** Object / modifier spans of the primary clause. */
  objects: NamedSpan[]
  /** Metric/attribute spans of the primary clause. */
  metrics: NamedSpan[]
  /** Capability constraints of the primary clause ("fips", "by_default", "native", "production"). */
  constraints: string[]
  /** Left-hand entity for binary comparisons. */
  left: NamedSpan | null
  /** Right-hand entity for binary comparisons. */
  right: NamedSpan | null
  /** Extracted qualifiers (version numbers, target years) of the primary clause. */
  qualifiers: { version?: string; year?: string }
  /** True when the primary clause asks a procedural how-to ("how do I check / generate / enable ..."). */
  isProceduralHowTo: boolean
}

const CONTRACTIONS: ReadonlyArray<[RegExp, string]> = [
  [/\bwhat['’]s\b/gi, 'what is'],
  [/\bwhere['’]s\b/gi, 'where is'],
  [/\bwho['’]s\b/gi, 'who is'],
  [/\bwhen['’]s\b/gi, 'when is'],
  [/\bhow['’]s\b/gi, 'how is'],
  [/\bisn['’]t\b/gi, 'is not'],
  [/\baren['’]t\b/gi, 'are not'],
  [/\bdoesn['’]t\b/gi, 'does not'],
  [/\bdon['’]t\b/gi, 'do not'],
  [/\bcan['’]t\b/gi, 'cannot'],
  [/\bwon['’]t\b/gi, 'will not'],
  [/\bshouldn['’]t\b/gi, 'should not'],
  [/\bwouldn['’]t\b/gi, 'would not'],
  [/\bhaven['’]t\b/gi, 'have not'],
  [/\bhasn['’]t\b/gi, 'has not'],
]

// Only strip modal politeness prefixes when followed by a speech-act verb ("can you tell me / explain / describe / show"),
// never when "can you" IS the real capability question ("Can you use ML-KEM in TLS 1.2?").
const POLITENESS_PREFIX_RE =
  /^(?:(?:hi|hello|hey|please)[,!\s]+|(?:can|could|would)\s+you\s+(?:please\s+)?(?=(?:tell\s+me|explain|describe|show\s+me|give\s+me|list)\b)(?:tell\s+me\s+)?)/i

/**
 * Splits compound questions while preserving the interrogative word of each following clause
 * and never splitting numeric ranges ("2025 – 2030") or entity subtitles ("ML-KEM – FIPS 203").
 */
const CLAUSE_SPLIT_CAPTURE_RE =
  /(\s+(?:and|or)\s+(?=(?:how|what|why|when|where|which|should|does|do|is|are|can|will)\b)|\s*;\s*|\s*[—–]\s*(?=(?:how|what|why|when|where|which|should|does|do|is|are|can|will)\b))/i

const PROCEDURAL_HOWTO_RE =
  /\bhow\s+(?:do|can|should)\s+(?:i|we|you)\s+(?:check|test|verify|detect|tell|see|configure|enable|generate|create|build|avoid|train|measure|track|decommission|practice|manage|migrate|transition|start|prioritize)\b/i

const CAPABILITY_VERBS_RE =
  /\b(?:support|supports|supported|supporting|offer|offers|offered|enable|enables|enabled|require|requires|required|handle|handles|handled|run|runs|running)\b/i

const SAFETY_CUES_RE =
  /\b(?:safe|unsafe|vulnerable|vulnerability|quantum[- ]resistant|quantum[- ]safe|break|breaks|broken|crack|cracks|protect|protects|protected|hold\s+up|grover|shor)\b/i

const MIGRATION_ADVICE_RE = /\b(?:switch\s+from|re-encrypt)\b/i

const IMPACT_VERBS_RE =
  /\b(?:affect|affects|affected|impact|impacts|impacted|change|changes|changed|migrate|migrates|migrating|interact|interacts|scale|scales|protect|protects|handle|handles|evaluate|evaluates|terminate|terminates|plan)\b/i

const METRIC_ATTRIBUTE_RE =
  /^(?:public key|public keys|private key|private keys|secret key|secret keys|ciphertext|ciphertexts|signature|signatures|key size|key sizes|signature size|signature sizes|ciphertext size|ciphertext sizes)$/i

// Predicate-cue spans (like "quantum resistant" or "quantum safe") must NOT be masked into entity slots,
// so they remain visible to act classification (`SAFETY_CUES_RE`) and never become spurious co-subjects (P1-4).
const PREDICATE_CUE_SPAN_RE =
  /^(?:quantum[- ]?(?:resistant|resistance|safe|secure|security|vulnerable|vulnerability)|post[- ]?quantum|deprecation|disallowance|status|standardization)$/i

const FUTURE_TEMPORAL_RE =
  /\b(?:by|before|until|in|within|after|over\s+the\s+next)\s+(?:20\d{2}|\d+\s+years?)\b/i

function normalizeQuestionText(raw: string): string {
  let s = raw.replace(/\s+/g, ' ').trim()
  for (const [rx, rep] of CONTRACTIONS) s = s.replace(rx, rep)
  let changed = true
  while (changed) {
    changed = false
    const next = s.replace(POLITENESS_PREFIX_RE, '').trim()
    if (next && next !== s) {
      s = next
      changed = true
    }
  }
  return s
}

interface PlacedSlot {
  slotId: string
  span: NamedSpan
  norm: string
  startTok: number
  endTok: number
  isUmbrella: boolean
  isMetricAttr: boolean
}

function maskEntitiesInClause(
  clause: string,
  names: NamedSpan[],
  isUmbrellaFn?: (span: NamedSpan) => boolean
): { masked: string; slots: PlacedSlot[]; rawTokens: string[] } {
  const rawTokens = normName(clause).split(' ').filter(Boolean)
  const sortedNames = [...names]
    .map((span) => ({ span, toks: normName(span.text).split(' ').filter(Boolean), norm: normName(span.text) }))
    .filter((x) => x.toks.length > 0 && !PREDICATE_CUE_SPAN_RE.test(x.norm))
    .sort((a, b) => b.toks.length - a.toks.length || a.norm.localeCompare(b.norm))

  const occupied = new Array<boolean>(rawTokens.length).fill(false)
  const placements: { span: NamedSpan; norm: string; startTok: number; endTok: number }[] = []

  for (const cand of sortedNames) {
    const len = cand.toks.length
    for (let i = 0; i + len <= rawTokens.length; i++) {
      let overlap = false
      for (let k = i; k < i + len; k++) {
        if (occupied[k]) { overlap = true; break }
      }
      if (overlap) continue
      let match = true
      for (let k = 0; k < len; k++) {
        if (rawTokens[i + k] !== cand.toks[k]) { match = false; break }
      }
      if (match) {
        for (let k = i; k < i + len; k++) occupied[k] = true
        placements.push({ span: cand.span, norm: cand.norm, startTok: i, endTok: i + len })
        break
      }
    }
  }

  placements.sort((a, b) => a.startTok - b.startTok || a.norm.localeCompare(b.norm))

  const slots: PlacedSlot[] = placements.map((p, idx) => ({
    slotId: `__e${idx}__`,
    span: p.span,
    norm: p.norm,
    startTok: p.startTok,
    endTok: p.endTok,
    isUmbrella: isUmbrellaFn ? isUmbrellaFn(p.span) : false,
    isMetricAttr: METRIC_ATTRIBUTE_RE.test(p.norm),
  }))

  const outToks: string[] = []
  let cursor = 0
  for (const sl of slots) {
    while (cursor < sl.startTok) outToks.push(rawTokens[cursor++])
    outToks.push(sl.slotId)
    cursor = sl.endTok
  }
  while (cursor < rawTokens.length) outToks.push(rawTokens[cursor++])

  return { masked: outToks.join(' '), slots, rawTokens }
}

function extractQualifiers(rawClause: string, masked: string, slots: PlacedSlot[]): { version?: string; year?: string } {
  const out: { version?: string; year?: string } = {}
  const yr = /\b(?:by|before|until|in|after)\s+(20\d{2})\b/i.exec(rawClause)
  if (yr) out.year = yr[1]

  // 1. Dotted version numbers (including v-prefixed like "v3.5" or "1.1.1"), excluding standard/protocol versions.
  const NON_PRODUCT_VER_PREFIX =
    /\b(?:tls|dtls|http|https|cnsa|ssh|eidas|saml|oauth|oidc|fido|tpm|kmip|pkcs|pci|kmo|iso|etsi|nist|fips|rfc|sp|ir|cswp|v2x|iec|ieee|dnp3|mtls)\s*$/i
  for (const m of rawClause.matchAll(/(?:^|[^a-z0-9])v?(\d+\.\d+(?:\.\d+)?)(?!\d)/gi)) {
    const idx = m.index ?? 0
    const before = rawClause.slice(Math.max(0, idx - 16), idx + 1)
    if (NON_PRODUCT_VER_PREFIX.test(before)) continue
    out.version = m[1]
    break
  }

  // 2. Integer version immediately following a product/vendor slot (e.g. "Java 17", "Windows 11", "Chrome 150")
  //    when not a year (20xx) or parameter set size (128/192/256/384/512/768/1024/2048/3072/4096).
  const PARAM_SIZES = new Set(['128', '192', '256', '384', '512', '768', '1024', '2048', '3072', '4096'])
  if (!out.version) {
    const m = /\b(__e\d+__)\s+v?(\d{1,3})\b/i.exec(masked)
    if (m) {
      const sl = slots.find((s) => s.slotId === m[1])
      if (
        sl &&
        !NON_PRODUCT_VER_PREFIX.test(sl.norm) &&
        !PARAM_SIZES.has(m[2]) &&
        !/\d+$/.test(sl.norm)
      ) {
        out.version = m[2]
      }
    }
  }
  return out
}

function extractMetricsRequested(rawClause: string): MetricKind[] {
  const out: MetricKind[] = []
  if (/\bpublic\s+keys?\b/i.test(rawClause)) out.push('pk')
  if (/\b(?:private|secret)\s+keys?\b/i.test(rawClause)) out.push('sk')
  if (/\bciphertexts?\b/i.test(rawClause)) out.push('ct')
  if (/\bsignatures?\b/i.test(rawClause)) out.push('sig')
  return out
}

function extractConstraints(rawClause: string): string[] {
  const out: string[] = []
  if (/\bin\s+fips(?:\s+140[- ]?[23])?\s+mode\b|\bfips[- ]validated\b/i.test(rawClause)) out.push('fips')
  if (/\bby\s+default\b/i.test(rawClause)) out.push('by_default')
  if (/\bnatively\b|\bnative\s+(?:support|ml-kem|ml-dsa)\b/i.test(rawClause)) out.push('native')
  if (/\bin\s+production\b/i.test(rawClause)) out.push('production')
  return out
}

function classifyClauseAct(masked: string, rawClause: string): QuestionAct {
  if (PROCEDURAL_HOWTO_RE.test(rawClause)) return 'how_to'
  if (/^what\s+happened\s+to\b/i.test(masked)) return 'event'

  // Head-noun frames: "What is/are the <relational noun> of X ..." must NOT collapse to `definition`.
  if (
    /^what\s+(?:is|are)\s+the\s+(?:best|worst|safest|most\s+secure|recommended)\b/i.test(masked) ||
    (/^should\s+(?:i|we|organizations?|companies|enterprises?)\b/i.test(masked) && MIGRATION_ADVICE_RE.test(masked))
  ) {
    return 'recommendation'
  }
  if (/^what\s+(?:is|are)\s+the\s+(?:status|state|maturity|readiness)\s+of\b/i.test(masked)) {
    return 'status'
  }
  if (/^what\s+(?:is|are)\s+the\s+(?:impact|impacts|effect|effects|role|influence|implication|implications|consequence|consequences|challenges?)\s+(?:of|for)\b/i.test(masked)) {
    return 'impact'
  }

  if (/^(?:which|what)\s+versions?\s+of\b/i.test(masked)) return 'version_support'

  // Size metric: requires an explicit key/signature/ciphertext metric anchor (P1-2),
  // never firing on bare "size" like "What size quantum computer is needed to break RSA-2048?"
  // or handshake overhead ("how many bytes does TLS handshake add").
  if (
    /\b(?:how\s+big|key\s+sizes?|signature\s+sizes?|ciphertext\s+sizes?)\b/i.test(masked) ||
    (extractMetricsRequested(rawClause).length > 0 &&
      /\b(?:bytes|kilobytes|size|sizes|length|lengths|big|large)\b/i.test(masked) &&
      !/\b(?:handshake|packet|udp|mtu|overhead|add|adds|fragmentation)\b/i.test(masked))
  ) {
    return 'size_metric'
  }

  // Comparisons
  if (
    /\b(?:difference|differences|differ|differs|different\s+from|compare|compared\s+to|vs|versus|better\s+than|which\s+is\s+better)\b/i.test(
      masked
    ) ||
    /\bshould\s+(?:i|we)\s+(?:use|choose|pick)\s+.*__e\d+__.*\bor\b.*__e\d+__/i.test(masked) ||
    /^__e\d+__\s+or\s+__e\d+__$/i.test(masked)
  ) {
    return 'comparison'
  }

  // Capability questions BEFORE safety ONLY when the main predicate is a capability verb
  // (not inside a subordinate relative clause like "Is AES-256 safe for systems that run ...").
  const maskedMainClause = masked.replace(/\b(?:that|which|who)\s+(?:run|runs|running|use|uses|using|require|requires|handle|handles|support|supports|offer|offers)\b.*$/i, '')
  const safetyFirst = /^(?:is|are)\s+__e\d+__\s+(?:still\s+)?(?:safe|unsafe|vulnerable|quantum[- ]safe|quantum[- ]resistant)\b/i.test(maskedMainClause)
  if (!safetyFirst && /^(?:does|do|can|is|are)\b/i.test(maskedMainClause) && CAPABILITY_VERBS_RE.test(maskedMainClause)) {
    return 'yes_no_capability'
  }

  // Yes/no safety questions
  if (/^(?:is|are|can|does|do|will|should)\b/i.test(masked) && SAFETY_CUES_RE.test(masked)) {
    return 'yes_no_safety'
  }

  // Deadlines
  if (
    /\b(?:deadline|deadlines|deprecation|disallowance|cutoff)\b/i.test(masked) ||
    /\b(?:compliance|migration|transition)\s+(?:dates?|timeline|roadmap)\b/i.test(masked) ||
    /^when\s+(?:is|are)\b.+\b(?:deadline|deprecated|disallowed|mandatory|required|due)\b/i.test(masked)
  ) {
    return 'deadline'
  }

  // Mechanism ("how does it work", "how does X work")
  if (/^how\s+(?:does|do)\s+(?:__e\d+__|it|they|this|that)\s+work\b/i.test(masked)) {
    return 'mechanism'
  }

  // Impact / how-does-X-work
  if (
    (/^how\s+(?:does|do|is|are)\b/i.test(masked) && IMPACT_VERBS_RE.test(masked)) ||
    /^what\s+happens\s+to\b/i.test(masked)
  ) {
    return 'impact'
  }

  // Why / causal
  if (/^why\s+(?:did|does|do|is|are|was|were|would|should)\b/i.test(masked)) {
    return 'why_reason'
  }

  // Definitions
  if (/^(?:what\s+(?:is|are)|define|explain|describe)\b/i.test(masked)) {
    return 'definition'
  }

  return 'other'
}

function parseSingleClause(
  rawClause: string,
  names: NamedSpan[],
  prevSubjects: NamedSpan[],
  isUmbrellaFn?: (span: NamedSpan) => boolean
): ClauseFrame {
  const { masked, slots } = maskEntitiesInClause(rawClause, names, isUmbrellaFn)
  const act = classifyClauseAct(masked, rawClause)
  const isProceduralHowTo = act === 'how_to' || PROCEDURAL_HOWTO_RE.test(rawClause)
  // Auxiliary-attached negation only (do not treat "without a flag" as global negation).
  const negated = /\b(?:is|are|was|were|does|do|did|can|cannot|will|should|would|has|have|had)\s+(?:not|never)\b|\bcannot\b/i.test(masked)
  const qualifiers = extractQualifiers(rawClause, masked, slots)
  const constraints = extractConstraints(rawClause)
  const isFuturePrediction =
    (/^(?:will|could)\b|^when\s+will\b|\bgoing\s+to\b/i.test(masked) && (FUTURE_TEMPORAL_RE.test(rawClause) || Boolean(qualifiers.year))) ||
    /^when\s+will\b/i.test(masked) ||
    (Boolean(qualifiers.year) && SAFETY_CUES_RE.test(rawClause))

  // Separate metric attribute spans ("public key", "ciphertext", "signature") from entity candidates on size questions.
  const metrics = act === 'size_metric' ? slots.filter((s) => s.isMetricAttr).map((s) => s.span) : []
  const metricsRequested = act === 'size_metric' ? extractMetricsRequested(rawClause) : []
  const entitySlots = act === 'size_metric' ? slots.filter((s) => !s.isMetricAttr) : slots
  const nonUmbrella = entitySlots.filter((s) => !s.isUmbrella)
  const candidates = nonUmbrella.length ? nonUmbrella : entitySlots

  const slotPos = (slotId: string) => masked.indexOf(slotId)
  let subject: NamedSpan[] = []
  let objects: NamedSpan[] = []
  let left: NamedSpan | null = null
  let right: NamedSpan | null = null
  let passive = false

  // Grammatical-role pronoun binding: if the subject position right after the leading interrogative/auxiliary
  // is a pronoun ("how does it replace RSA and ECDH?", "does it support ML-KEM?", "how does it work?"),
  // bind subject to prevSubjects and demote all of this clause's own entity candidates to objects.
  const SUBJECT_PRONOUN_RE =
    /^(?:(?:how|what|why|when|where)\s+(?:does|do|is|are|can|will|should|did|was|were)\s+|(?:does|do|is|are|can|will|should|did|was|were)\s+)(?:it|they|its|their)\b/i
  if (prevSubjects.length && SUBJECT_PRONOUN_RE.test(masked)) {
    subject = [...prevSubjects]
    objects = candidates.map((c) => c.span)
  } else if (act === 'comparison' && candidates.length >= 2) {
    const pivots = [/\b(?:vs|versus|compared\s+to|different\s+from|better\s+than)\b/i, /\band\b/i, /\bor\b/i]
    for (const rx of pivots) {
      const m = rx.exec(masked)
      if (!m) continue
      const before = candidates.filter((c) => slotPos(c.slotId) < m.index)
      const after = candidates.filter((c) => slotPos(c.slotId) > m.index)
      if (before.length && after.length) {
        left = before[before.length - 1].span
        right = after[0].span
        break
      }
    }
    if (!left || !right) {
      left = candidates[0].span
      right = candidates[1].span
    }
    subject = candidates.map((c) => c.span)
  } else if (act === 'yes_no_capability' || act === 'version_support') {
    const passiveMatch = /\b(?:supported|offered|enabled|handled|required)\s+by\b/i.exec(masked)
    if (passiveMatch) {
      passive = true
      const before = candidates.filter((c) => slotPos(c.slotId) < passiveMatch.index)
      const after = candidates.filter((c) => slotPos(c.slotId) > passiveMatch.index)
      if (after.length) {
        subject = after.map((c) => c.span)
        objects = before.map((c) => c.span)
      }
    } else {
      const verb = CAPABILITY_VERBS_RE.exec(masked)
      if (verb) {
        const before = candidates.filter((c) => slotPos(c.slotId) < verb.index)
        const after = candidates.filter((c) => slotPos(c.slotId) > verb.index)
        if (before.length) {
          subject = before.map((c) => c.span)
          objects = after.map((c) => c.span)
        }
      }
    }
  } else if (act === 'impact') {
    const pivot = /\b(?:affect|affects|affected|impact|impacts|impacted|challenges\s+for|happens\s+to|interact\s+with)\b/i.exec(
      masked
    )
    if (pivot) {
      const after = candidates.filter((c) => slotPos(c.slotId) > pivot.index)
      const before = candidates.filter((c) => slotPos(c.slotId) < pivot.index)
      if (after.length) {
        subject = after.map((c) => c.span)
        objects = before.map((c) => c.span)
      }
    }
  }

  if (!subject.length) {
    if (candidates.length) {
      if (['definition', 'size_metric', 'deadline', 'yes_no_safety', 'status'].includes(act)) {
        const prep = /\b(?:in|for|against|with|on|from|under|by)\b/i.exec(masked)
        const beforePrep = prep ? candidates.filter((c) => slotPos(c.slotId) < prep.index) : candidates
        let subjSlots = beforePrep.length ? beforePrep : [candidates[0]]
        // P1-5: Contiguous non-coordinated spans (e.g. "NSA CNSA 2.0", "NIST IR 8547") are modifier + head noun,
        // NOT multiple independent co-subjects. Comma-separated lists ("FIPS 203, FIPS 204, and FIPS 205") stay multi-subject.
        if (subjSlots.length >= 2) {
          const reduced: PlacedSlot[] = [subjSlots[0]]
          for (let i = 1; i < subjSlots.length; i++) {
            const prev = reduced[reduced.length - 1]
            const curr = subjSlots[i]
            const between = masked.slice(slotPos(prev.slotId) + prev.slotId.length, slotPos(curr.slotId)).trim()
            const prevEsc = prev.span.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '[-\\s]+')
            const hasCommaAfterPrev = new RegExp(`${prevEsc}\\s*,`, 'i').test(rawClause)
            if (!hasCommaAfterPrev && (!between || /^(?:of|the|a|an)$/i.test(between))) {
              // Adjacent modifier + head noun: keep the head noun (curr) as the subject
              reduced[reduced.length - 1] = curr
            } else {
              reduced.push(curr)
            }
          }
          subjSlots = reduced
        }
        subject = subjSlots.map((c) => c.span)
        objects = candidates.filter((c) => !subjSlots.includes(c)).map((c) => c.span)
      } else {
        subject = [candidates[0].span]
        objects = candidates.slice(1).map((c) => c.span)
      }
    } else if (prevSubjects.length && /\b(?:it|its|they|their|them)\b/i.test(masked)) {
      subject = [...prevSubjects]
    }
  }

  let coord: 'and' | 'or' | null = null
  if (subject.length >= 2) {
    const subjSlots = candidates.filter((c) => subject.includes(c.span))
    if (subjSlots.length >= 2) {
      const between = masked.slice(slotPos(subjSlots[0].slotId), slotPos(subjSlots[subjSlots.length - 1].slotId))
      if (/\bor\b/i.test(between)) coord = 'or'
      else if (/\band\b/i.test(between)) coord = 'and'
    }
  }

  return {
    text: rawClause,
    masked,
    act,
    negated,
    passive,
    isFuturePrediction,
    coord,
    subject,
    objects,
    metrics,
    metricsRequested,
    constraints,
    left,
    right,
    qualifiers,
    isProceduralHowTo,
  }
}

export function parseQuestion(
  clean: string,
  names: NamedSpan[],
  isUmbrellaFn?: (span: NamedSpan) => boolean
): ParsedQuestion {
  const normalized = normalizeQuestionText(clean)
  // Split compound clauses, but re-merge an `or <aux> ... <pronoun>` alternative elaboration
  // (e.g. "Is AES-256 safe against quantum computers or does Grover's algorithm break it?")
  // so a single yes/no proposition is not broken into two independent clauses.
  const parts = normalized.split(CLAUSE_SPLIT_CAPTURE_RE)
  const rawClauses: string[] = []
  for (let i = 0; i < parts.length; i += 2) {
    const clause = (parts[i] ?? '').trim()
    const sep = i > 0 ? (parts[i - 1] ?? '') : ''
    if (!clause) continue
    if (
      rawClauses.length > 0 &&
      /\bor\b/i.test(sep) &&
      /\b(?:it|them|this|that)\b\s*\??$/i.test(clause)
    ) {
      rawClauses[rawClauses.length - 1] = `${rawClauses[rawClauses.length - 1]} or ${clause}`
    } else {
      rawClauses.push(clause)
    }
  }
  const clauseTexts = rawClauses.length ? rawClauses : [normalized]

  const clauses: ClauseFrame[] = []
  let prevSubjects: NamedSpan[] = []
  for (const ct of clauseTexts) {
    const frame = parseSingleClause(ct, names, prevSubjects, isUmbrellaFn)
    clauses.push(frame)
    if (frame.subject.length) prevSubjects = frame.subject
  }

  const primary = clauses[0]
  return {
    normalized,
    clauses,
    primaryClause: primary.text,
    secondaryClause: clauses.length > 1 ? clauses[1].text : null,
    act: primary.act,
    negated: primary.negated,
    isFuturePrediction: primary.isFuturePrediction,
    subject: primary.subject,
    objects: primary.objects,
    metrics: primary.metrics,
    constraints: primary.constraints,
    left: primary.left,
    right: primary.right,
    qualifiers: primary.qualifiers,
    isProceduralHowTo: primary.isProceduralHowTo,
  }
}
