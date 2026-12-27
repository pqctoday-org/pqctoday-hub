// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Zero-runtime-AI Hybrid Need Matcher (Option B).
 *
 * Combines:
 * 1. Exact lexical IDF cosine similarity over all ways of asking each need (max + top-3 mean).
 * 2. Static pre-computed 128-dim int8 word-meaning lookup table + need centroids (pure integer/float
 *    dot-product math in JS, < 2 ms per query, zero runtime AI, zero model download).
 * 3. Strict entity & numbered-variant lock (prevents substituting ML-DSA-65 for ML-DSA-87, SP 800-131A
 *    for SP 800-227, RSA-2048 for P-256, or one unrelated product for Java/Cloudflare).
 * 4. Known-gap short-circuit (`answerable: false` entries stop fallback passage-scraping hallucinations).
 * 5. Two-part question splitter ("What is X and why/how/when Y?") so both halves are answered from
 *    verified Hub quotes when both halves match confidently.
 */
import type { HubNeed } from './hubAnswers'

export interface NeedVectorData {
  dim: number
  words: string[]
  idf: number[]
  wordVecsB64: string
  needVecsB64: string
}

export interface NeedMatchHit {
  need: HubNeed
  index: number
  score: number
  margin: number
}

export interface CompoundNeedHit {
  first: NeedMatchHit
  second: NeedMatchHit
  secondIsGap?: boolean
}

const VOCAB_TOK_RE = /[a-z0-9]+(?:[.+][0-9a-z]+)*/g
const EXACT_TOK_RE = /[a-z0-9]+(?:[-.+][0-9a-z]+)*/g

/** Numbered variants & standards that must never be swapped for a sibling number. */
const VARIANT_RE =
  /\b(?:ml-kem-(?:512|768|1024)|ml-dsa-(?:44|65|87)|slh-dsa-(?:sha2|shake)-(?:128|192|256)[sf]|fn-dsa-(?:512|1024)|falcon-(?:512|1024)|rsa-(?:1024|2048|3072|4096)|aes-(?:128|192|256)|sha-(?:1|224|256|384|512|3)|sha3-(?:256|384|512)|p-(?:256|384|521)|fips[\s-]*(?:140-[23]|186-\d+|197|198|202|203|204|205|206)|sp[\s-]*800-(?:38\w*|56\w*|57|90\w*|108|131a|186|208|227)|ir[\s-]*854[57]|nsm-10|nsm-8|cnsa[\s-]*[12]\.0|tls[\s-]*1\.[23]|ssh|x\.?509|pkcs\s*#?\s*11|pkcs\s*#?\s*12)\b/gi

const STOP = new Set([
  'a', 'an', 'the', 'of', 'to', 'in', 'on', 'for', 'and', 'or', 'is', 'are', 'was', 'were',
  'be', 'been', 'being', 'what', 'which', 'who', 'whom', 'how', 'does', 'do', 'did', 'can',
  'could', 'would', 'should', 'will', 'may', 'might', 'i', 'me', 'my', 'we', 'our', 'you',
  'your', 'it', 'its', 'this', 'that', 'these', 'those', 'with', 'by', 'from', 'about',
  'tell', 'show', 'give', 'there', 'any', 'some', 'as', 'at', 'into', 'if', 'when', 'where', 'why',
  'have', 'has', 'had', 'use', 'used', 'using', 'need', 'needs', 'needed', 'get',
])

const GENERIC_DOMAIN = new Set([
  'pqc', 'post', 'quantum', 'cryptography', 'cryptographic', 'crypto', 'algorithm', 'algorithms',
  'security', 'secure', 'safe', 'resistant', 'readiness', 'ready', 'system', 'systems', 'support',
  'supports', 'supported', 'standard', 'standards', 'migration', 'migrate', 'post-quantum',
  'quantum-safe', 'quantum-resistant', 'key', 'keys', 'public', 'private', 'signature', 'signatures',
  'signing', 'encryption', 'encrypt', 'scheme', 'schemes', 'work', 'works', 'mean', 'means',
])

/** Proper technical identifiers (algorithms, protocols, platforms, agencies, standards) whose presence in BOTH query and answer quote is strictly enforced. */
const PROPER_ENTITY_RE =
  /\b(?:ml-kem(?:-\d+)?|ml-dsa(?:-\d+)?|slh-dsa(?:-[a-z0-9-]+)?|fn-dsa(?:-\d+)?|falcon(?:-\d+)?|kyber|dilithium|sphincs\+?|hqc|sike|frodo(?:kem)?|bike|mceliece|ntru|lms|hss|xmss|sqisign|mayo|hawk|cross|snova|uov|faest|ascon|rsa(?:-\d+)?|ecdsa|ecdh|ecc|diffie-hellman|ed25519|x25519|x448|ed448|p-(?:256|384|521)|secp256k1|aes(?:-\d+)?|sha-(?:1|224|256|384|512|3)|sha3|chacha20|tls(?:\s*1\.[23])?|quic|dtls|ssh|openssh|ipsec|ikev2|wireguard|openvpn|bgp|dnssec|smime|s\/mime|pgp|openpgp|jwt|jose|cose|x\.?509|pkcs|est|cmp|acme|ocsp|crl|ct|mtc|cbom|sbom|qkd|qrng|hsm|tpm|tee|sgx|sev|kms|cng|schannel|openssl|boringssl|libressl|wolfssl|mbedtls|gnutls|aws-lc|liboqs|oqs|bouncycastle|bouncy|sigstore|java|jdk|openjdk|python|golang|rust|dotnet|\.net|nodejs|node\.js|c\+\+|windows|linux|macos|ios|android|chrome|chromium|firefox|safari|edge|kubernetes|k8s|docker|nginx|apache|envoy|haproxy|cloudflare|aws|amazon|azure|microsoft|gcp|google|thales|entrust|utimaco|digicert|letsencrypt|nist|cmvp|cavp|acvp|fips|cnsa|nsm-10|nsm-8|anssi|bsi|ncsc|enisa|etsi|ietf|iso|pci|hipaa|healthcare|gdpr|dora|nis2|cra|fedramp|cisa|nsa|omb|mas|hkma|osfi|apra|kisa|cryptrec|cccs|asd|bitcoin|ethereum|blockchain|microcontroller|cortex-m4|firmware|uefi|iot|hybrid|stateful|stateless|floating-point|grover|shor|mosca|hndl|symmetric|lattice|lattices|code-based|multivariate|isogeny)\b/gi

const SYNONYM_MAP = new Map<string, string[]>([
  ['pq', ['pqc', 'post-quantum']],
  ['pqc', ['post-quantum']],
  ['post-quantum', ['pqc']],
  ['module-lwe', ['mlwe', 'lwe', 'learning', 'errors']],
  ['mlwe', ['lwe', 'learning', 'errors']],
  ['ring-lwe', ['rlwe', 'lwe', 'learning', 'errors']],
  ['hashing', ['hash', 'hashes', 'sha-256', 'sha-3']],
  ['hashes', ['hash', 'sha-256', 'sha-3']],
  ['mtu', ['fragmentation', 'packet', 'packets', 'middleboxes', 'middlebox']],
  ['fragmentation', ['fragment', 'packets', 'mtu', 'middleboxes']],
  ['clienthello', ['tls', 'handshake', 'middleboxes']],
  ['kyber', ['ml-kem']],
  ['dilithium', ['ml-dsa']],
  ['sphincs', ['slh-dsa']],
  ['sphincs+', ['slh-dsa']],
  ['falcon', ['fn-dsa']],
  ['cbom', ['cryptographic', 'bill', 'materials']],
  ['hndl', ['harvest', 'decrypt', 'later']],
  ['sndl', ['harvest', 'decrypt', 'later']],
  ['crqc', ['cryptographically', 'relevant', 'quantum', 'computer']],
  ['qkd', ['quantum', 'key', 'distribution']],
  ['qrng', ['quantum', 'random', 'number']],
  ['make', ['build', 'generate', 'create', 'produce']],
  ['create', ['build', 'generate', 'make', 'produce']],
  ['build', ['make', 'generate', 'create']],
])

const ALGO_HISTORICAL_SYNS = new Set(['kyber', 'dilithium', 'sphincs', 'sphincs+', 'falcon'])

function decodeBase64Int8(b64: string): Int8Array {
  if (typeof Buffer !== 'undefined') {
    const buf = Buffer.from(b64, 'base64')
    return new Int8Array(buf.buffer, buf.byteOffset, buf.byteLength)
  }
  const bin = atob(b64)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return new Int8Array(out.buffer)
}

function normalizeHybridTokens(text: string): string {
  return text
    .replace(
      /\b(?:x25519[-_]?ml[-_]?kem[-_]?768|ml[-_]?kem[-_]?768[-_]?x25519)(?:[-_]?sha256)?\b/gi,
      'x25519mlkem768 x25519 ml-kem ml-kem-768 hybrid'
    )
    .replace(
      /\bsecp256r1[-_]?ml[-_]?kem[-_]?768\b/gi,
      'secp256r1mlkem768 p-256 ml-kem ml-kem-768 hybrid'
    )
    .replace(
      /\bsecp384r1[-_]?ml[-_]?kem[-_]?1024\b/gi,
      'secp384r1mlkem1024 p-384 ml-kem ml-kem-1024 hybrid'
    )
    .replace(
      /\bsntrup761[-_]?x25519(?:[-_]?sha512)?\b/gi,
      'sntrup761x25519 sntrup761 ntru x25519 hybrid'
    )
    .replace(/\bmodule[- ]lwe\b/gi, 'mlwe lwe learning errors')
    .replace(/\bring[- ]lwe\b/gi, 'rlwe lwe learning errors')
    .replace(/\bca\/b(?:rowser)?\s+forum\b/gi, 'cab ca browser forum')
}

function tokenizeVocab(text: string): string[] {
  return normalizeHybridTokens(text).toLowerCase().replace(/\u2019/g, "'").match(VOCAB_TOK_RE) ?? []
}

function tokenizeExact(text: string): string[] {
  return normalizeHybridTokens(text).toLowerCase().replace(/\u2019/g, "'").match(EXACT_TOK_RE) ?? []
}

function normalizeVariant(v: string): string {
  return v.toLowerCase().replace(/\s+/g, '-').replace(/#-?/, '')
}

/** Groups numbered variants into families so we only apply the heavy -0.28 penalty when a conflicting sibling number is present. */
function variantFamily(v: string): string {
  if (v.startsWith('ml-kem-')) return 'ml-kem'
  if (v.startsWith('ml-dsa-')) return 'ml-dsa'
  if (v.startsWith('slh-dsa-')) return 'slh-dsa'
  if (v.startsWith('fn-dsa-') || v.startsWith('falcon-')) return 'fn-dsa'
  if (v.startsWith('rsa-')) return 'rsa'
  if (v.startsWith('aes-')) return 'aes'
  if (v.startsWith('sha-') || v.startsWith('sha3-')) return 'sha'
  if (v.startsWith('p-')) return 'nist-curve'
  if (v.startsWith('fips-140-')) return 'fips-140'
  if (v.startsWith('fips-')) return 'fips-pub'
  if (v.startsWith('sp-800-')) return 'sp-800'
  if (v.startsWith('ir-')) return 'nist-ir'
  if (v.startsWith('nsm-')) return 'nsm'
  if (v.startsWith('cnsa-')) return 'cnsa'
  if (v.startsWith('tls-')) return 'tls'
  if (v.startsWith('pkcs')) return 'pkcs'
  return v
}

function extractVariants(text: string): string[] {
  const m = normalizeHybridTokens(text).match(VARIANT_RE) ?? []
  return [...new Set(m.map(normalizeVariant))]
}

function extractProperEntities(text: string): string[] {
  const normalized = normalizeHybridTokens(text)
    .toLowerCase()
    .replace(/\bpost-quantum\s+cryptography\b/g, 'pqc')
    .replace(/\bquantum\s+cryptography\b/g, 'qkd')
    .replace(/\bcryptographic\s+bill\s+of\s+materials\b/g, 'cbom')
    .replace(/\bquantum\s+key\s+distribution\b/g, 'qkd')
    .replace(/\bquantum\s+random\s+number\b/g, 'qrng')
    .replace(/\bharvest\s+now[, ]+decrypt\s+later\b/g, 'hndl')
    .replace(/\bstore\s+now[, ]+decrypt\s+later\b/g, 'hndl')
    .replace(/\bbouncy\s+castle\b/g, 'bouncycastle')
    .replace(/\blet'?s\s+encrypt\b/g, 'letsencrypt')
    .replace(/\bgoogle\s+cloud\b/g, 'gcp google')
  const m = normalized.match(PROPER_ENTITY_RE) ?? []
  return [...new Set(m.map((e) => e.toLowerCase().replace(/\s+/g, '-')))]
}

function makeContentBigrams(text: string): string[] {
  const toks = tokenizeExact(text).filter((t) => t.length > 1 && !STOP.has(t))
  const out: string[] = []
  for (let i = 0; i + 1 < toks.length; i++) {
    out.push(`${toks[i]}_${toks[i + 1]}`)
  }
  return out
}

interface IndexedPhrase {
  needIdx: number
  /** Sorted parallel arrays of (wordIdx, normalizedWeight) for fast sparse dot product. */
  idxs: Int32Array
  vals: Float32Array
}

export class HybridNeedMatcher {
  private readonly dim: number
  private readonly wordIdx = new Map<string, number>()
  private readonly idf: Float32Array
  private readonly wordVecs: Float32Array // dequantized unit vectors: numWords * dim
  private readonly needVecs: Float32Array // dequantized unit centroids: numNeeds * dim
  private readonly phrasesByNeed: IndexedPhrase[][]
  private readonly titlePhraseIdx: Int32Array
  private readonly needBigrams: Set<string>[]
  private readonly inverted = new Map<number, number[]>() // wordIdx -> phrase global indices
  private readonly allPhrases: IndexedPhrase[] = []
  private readonly needAllText: string[]
  private readonly needVariants: Set<string>[]
  private readonly needVariantFamilies: Set<string>[]
  private readonly needTokens: Set<string>[]
  /** Tokens present in `need.need` + `quotes` (what an answerable entry actually says, excluding noisy ask phrasings). */
  private readonly needAnswerTokens: Set<string>[]
  /** Specific named entities that define a narrow need (from `need.need` title + >=55% of `ask` phrasings). */
  private readonly needCoreEntities: string[][]
  private readonly needs: readonly HubNeed[]
  private readonly exactDf = new Map<string, number>()

  constructor(needs: readonly HubNeed[], vecData: NeedVectorData) {
    this.needs = needs
    this.dim = vecData.dim
    const numWords = vecData.words.length
    this.idf = new Float32Array(vecData.idf)
    for (let i = 0; i < numWords; i++) {
      this.wordIdx.set(vecData.words[i], i)
    }

    const rawW = decodeBase64Int8(vecData.wordVecsB64)
    this.wordVecs = new Float32Array(numWords * this.dim)
    for (let w = 0; w < numWords; w++) {
      const off = w * this.dim
      let normSq = 0
      for (let d = 0; d < this.dim; d++) {
        const v = rawW[off + d]
        normSq += v * v
      }
      const inv = normSq > 0 ? 1 / Math.sqrt(normSq) : 0
      for (let d = 0; d < this.dim; d++) {
        this.wordVecs[off + d] = rawW[off + d] * inv
      }
    }

    const rawN = decodeBase64Int8(vecData.needVecsB64)
    this.needVecs = new Float32Array(needs.length * this.dim)
    for (let n = 0; n < needs.length; n++) {
      const off = n * this.dim
      let normSq = 0
      for (let d = 0; d < this.dim; d++) {
        const v = rawN[off + d] ?? 0
        normSq += v * v
      }
      const inv = normSq > 0 ? 1 / Math.sqrt(normSq) : 0
      for (let d = 0; d < this.dim; d++) {
        this.needVecs[off + d] = (rawN[off + d] ?? 0) * inv
      }
    }

    this.phrasesByNeed = Array.from({ length: needs.length }, () => [])
    this.titlePhraseIdx = new Int32Array(needs.length).fill(-1)
    this.needBigrams = new Array(needs.length)
    this.needAllText = new Array(needs.length)
    this.needVariants = new Array(needs.length)
    this.needVariantFamilies = new Array(needs.length)
    this.needTokens = new Array(needs.length)
    this.needAnswerTokens = new Array(needs.length)
    this.needCoreEntities = new Array(needs.length)
    const askCountsPerNeed: Map<string, number>[] = new Array(needs.length)
    const askWordCountsPerNeed: Map<string, number>[] = new Array(needs.length)

    for (let ni = 0; ni < needs.length; ni++) {
      const need = needs[ni]
      const phrases = [need.need, ...need.ask]
      const bigrams = new Set<string>()
      for (let pi = 0; pi < phrases.length; pi++) {
        const p = phrases[pi]
        for (const bg of makeContentBigrams(p)) bigrams.add(bg)
        const vec = this.makeSparseBag(p)
        if (!vec) continue
        const phraseObj: IndexedPhrase = { needIdx: ni, idxs: vec.idxs, vals: vec.vals }
        const pIdx = this.allPhrases.length
        if (pi === 0) this.titlePhraseIdx[ni] = pIdx
        this.allPhrases.push(phraseObj)
        this.phrasesByNeed[ni].push(phraseObj)
        for (let k = 0; k < vec.idxs.length; k++) {
          const wi = vec.idxs[k]
          const list = this.inverted.get(wi)
          if (list) list.push(pIdx)
          else this.inverted.set(wi, [pIdx])
        }
      }
      this.needBigrams[ni] = bigrams

      const askCounts = new Map<string, number>()
      const askWordCounts = new Map<string, number>()
      for (const a of need.ask) {
        const seenPe = new Set<string>()
        for (const rawPe of extractProperEntities(a)) {
          const canon =
            rawPe === 'sphincs+' || rawPe === 'sphincs'
              ? 'slh-dsa'
              : rawPe === 'kyber'
                ? 'ml-kem'
                : rawPe === 'dilithium'
                  ? 'ml-dsa'
                  : rawPe === 'falcon'
                    ? 'fn-dsa'
                    : rawPe
          seenPe.add(canon)
          seenPe.add(rawPe)
        }
        for (const pe of seenPe) {
          askCounts.set(pe, (askCounts.get(pe) ?? 0) + 1)
        }
        for (const w of new Set(tokenizeExact(a))) {
          if (!STOP.has(w) && !GENERIC_DOMAIN.has(w) && w.length >= 3) {
            askWordCounts.set(w, (askWordCounts.get(w) ?? 0) + 1)
          }
        }
      }
      askCountsPerNeed[ni] = askCounts
      askWordCountsPerNeed[ni] = askWordCounts

      const quoteText = need.quotes.map((q) => `${q.question ?? ''} ${q.text}`).join(' ')
      const answerOnlyText = `${need.need} ${quoteText}`.toLowerCase()
      const fullText = `${need.need} ${need.ask.join(' ')} ${quoteText}`.toLowerCase()
      this.needAllText[ni] = fullText
      const vList = extractVariants(need.answerable ? answerOnlyText : fullText)
      this.needVariants[ni] = new Set(vList)
      this.needVariantFamilies[ni] = new Set(vList.map(variantFamily))
      const exactSet = new Set([
        ...tokenizeExact(fullText),
        ...tokenizeVocab(fullText),
        ...extractProperEntities(fullText),
      ])
      this.needTokens[ni] = exactSet
      this.needAnswerTokens[ni] = need.answerable
        ? new Set([
            ...tokenizeExact(answerOnlyText),
            ...tokenizeVocab(answerOnlyText),
            ...extractProperEntities(answerOnlyText),
          ])
        : exactSet
      for (const t of exactSet) {
        this.exactDf.set(t, (this.exactDf.get(t) ?? 0) + 1)
      }
    }

    // Populate reverse-specificity core entities & rare title qualifiers (`offline`, `tde`, `tokenization`, `smime`, etc.)
    for (let ni = 0; ni < needs.length; ni++) {
      const denom = Math.max(1, needs[ni].ask.length)
      const coreSet = new Set<string>()
      for (const [pe, cnt] of askCountsPerNeed[ni]) {
        if (
          cnt / denom >= 0.62 ||
          (['blockchain', 'bitcoin', 'ethereum', 'qkd'].includes(pe) && cnt / denom >= 0.35)
        ) {
          coreSet.add(pe)
        }
      }
      const titleHead = needs[ni].need.split(/\b(?:versus|vs\.?)\b/i)[0] ?? needs[ni].need
      const hasMultiEntityConj = /\b(?:and|or)\b/i.test(titleHead)
      const titleMinAskShare = hasMultiEntityConj ? 0.55 : 0.25
      for (const pe of extractProperEntities(titleHead)) {
        const askCnt = askCountsPerNeed[ni].get(pe) ?? 0
        if (
          (this.exactDf.get(pe) ?? 999) <= 240 &&
          (askCnt / denom >= titleMinAskShare || needs[ni].ask.length === 0)
        ) {
          coreSet.add(pe)
        }
      }
      // Also require explicit narrow sub-domain qualifiers (`offline`, `tde`, `tokenization`, `imessage`, `smime`, `revocation`, `ocsp`, `uefi`, `plc`)
      // when they appear in BOTH the title head AND >=40% of the entry's `ask` phrasings!
      const NARROW_QUALIFIERS = new Set([
        'offline',
        'tde',
        'tokenization',
        'imessage',
        'smime',
        'revocation',
        'ocsp',
        'crl',
        'uefi',
        'plc',
        'scada',
        'kerberos',
        'dnssec',
        'bgp',
        'mtls',
        'pkcs11',
      ])
      for (const w of tokenizeExact(titleHead)) {
        if (!NARROW_QUALIFIERS.has(w)) continue
        const wCnt = askWordCountsPerNeed[ni].get(w) ?? 0
        if (wCnt / denom >= 0.4) {
          coreSet.add(w)
        }
      }
      this.needCoreEntities[ni] = [...coreSet]
    }
  }

  private makeSparseBag(
    text: string,
    skipHistoricalAlgoSyn = false
  ): { idxs: Int32Array; vals: Float32Array } | null {
    const normalizedPhrase = normalizeHybridTokens(text)
      .toLowerCase()
      .replace(/\bpost[- ]quantum\b/g, 'pqc post quantum')
      .replace(/\bquantum[- ](?:safe|resistant)\b/g, 'pqc quantum safe resistant')
      .replace(/\bcryptographic\s+bill\s+of\s+materials\b/g, 'cbom cryptographic bill of materials')
      .replace(/\bharvest\s+now[, ]+decrypt\s+later\b/g, 'hndl harvest now decrypt later')
      .replace(/\bstore\s+now[, ]+decrypt\s+later\b/g, 'hndl store now decrypt later')
      .replace(/\bquantum\s+key\s+distribution\b/g, 'qkd quantum key distribution')
    const toks = tokenizeVocab(normalizedPhrase)
    if (!toks.length) return null
    const uniqIdxs = new Set<number>()
    for (const t of toks) {
      const wi = this.wordIdx.get(t)
      if (wi !== undefined) uniqIdxs.add(wi)
      if (skipHistoricalAlgoSyn && ALGO_HISTORICAL_SYNS.has(t)) continue
      const syns = SYNONYM_MAP.get(t)
      if (syns) {
        for (const s of syns) {
          for (const st of tokenizeVocab(s)) {
            const swi = this.wordIdx.get(st)
            if (swi !== undefined) uniqIdxs.add(swi)
          }
        }
      }
    }
    if (!uniqIdxs.size) return null
    const sorted = [...uniqIdxs].sort((a, b) => a - b)
    const idxs = new Int32Array(sorted)
    const vals = new Float32Array(sorted.length)
    let normSq = 0
    for (let i = 0; i < sorted.length; i++) {
      const w = this.idf[sorted[i]]
      vals[i] = w
      normSq += w * w
    }
    const inv = normSq > 0 ? 1 / Math.sqrt(normSq) : 0
    for (let i = 0; i < vals.length; i++) vals[i] *= inv
    return { idxs, vals }
  }

  private makeQueryDenseVec(qBag: { idxs: Int32Array; vals: Float32Array }): Float32Array {
    const out = new Float32Array(this.dim)
    for (let i = 0; i < qBag.idxs.length; i++) {
      const wi = qBag.idxs[i]
      const weight = qBag.vals[i]
      const off = wi * this.dim
      for (let d = 0; d < this.dim; d++) {
        out[d] += this.wordVecs[off + d] * weight
      }
    }
    let normSq = 0
    for (let d = 0; d < this.dim; d++) normSq += out[d] * out[d]
    if (normSq > 0) {
      const inv = 1 / Math.sqrt(normSq)
      for (let d = 0; d < this.dim; d++) out[d] *= inv
    }
    return out
  }

  /** The direction a text points in, from the meanings of its words (unit length), or null when none is known. */
  meaning(text: string): Float32Array | null {
    const bag = this.makeSparseBag(text)
    return bag ? this.makeQueryDenseVec(bag) : null
  }

  /** Ranks the closest needs for a single question clause. */
  rank(question: string, topK = 5): NeedMatchHit[] {
    const q = question.trim()
    if (!q) return []
    const qLower = q.toLowerCase()
    const contrastsHistorical =
      (/\bkyber\b/.test(qLower) && /\bml-?kem\b/.test(qLower)) ||
      (/\bdilithium\b/.test(qLower) && /\bml-?dsa\b/.test(qLower)) ||
      (/\bsphincs\+?\b/.test(qLower) && /\bslh-?dsa\b/.test(qLower)) ||
      (/\bfalcon\b/.test(qLower) && /\bfn-?dsa\b/.test(qLower)) ||
      /^\s*what\s+is\s+(?:crystals-)?(?:kyber|dilithium|sphincs\+?)\s*[?.!]*$/i.test(q)

    const qBag = this.makeSparseBag(q, contrastsHistorical)
    if (!qBag) return []

    const contentToks = tokenizeExact(q).filter((t) => t.length > 1 && !STOP.has(t))
    if (!contentToks.length) return []
    const qBigrams = makeContentBigrams(q)

    // 1. Fast sparse lexical similarity against all 17.5k phrases via inverted index
    const phraseSim = new Float32Array(this.allPhrases.length)
    for (let i = 0; i < qBag.idxs.length; i++) {
      const wi = qBag.idxs[i]
      const qw = qBag.vals[i]
      const postings = this.inverted.get(wi)
      if (!postings) continue
      for (let p = 0; p < postings.length; p++) {
        const pIdx = postings[p]
        const phrase = this.allPhrases[pIdx]
        // Binary search wi in phrase.idxs
        let lo = 0
        let hi = phrase.idxs.length - 1
        while (lo <= hi) {
          const mid = (lo + hi) >>> 1
          const v = phrase.idxs[mid]
          if (v === wi) {
            phraseSim[pIdx] += qw * phrase.vals[mid]
            break
          }
          if (v < wi) lo = mid + 1
          else hi = mid - 1
        }
      }
    }

    // 2. Dense 128d int8 centroid dot product
    const qVec = this.makeQueryDenseVec(qBag)

    // 3. Extract specific variants, proper technical entities, and rare content tokens in the question
    const qVariants = extractVariants(q)
    const qProper = extractProperEntities(q)
    const qExactSet = new Set([...contentToks, ...tokenizeVocab(q), ...qProper])
    if (!contrastsHistorical) {
      for (const t of [...qExactSet]) {
        for (const s of SYNONYM_MAP.get(t) ?? []) qExactSet.add(s)
      }
    }

    const rareContent = contentToks.filter((t) => {
      if (GENERIC_DOMAIN.has(t)) return false
      const df = this.exactDf.get(t) ?? 0
      return df >= 1 && df <= 90
    })

    // Question intent & aspect cues
    const asksWhy = /^\s*why\b|\bwhy\s+(?:is|are|was|were|did|does|do)\b/i.test(q)
    const asksHowTo = /^\s*how\s+(?:do|can|to|should)\b/i.test(q)
    const asksWhen = /^\s*when\b|\b(?:deadline|timeline|by\s+what\s+year)\b/i.test(q)
    const asksSpeed = /\b(?:faster|fastest|slower|slowest|speed|latency|throughput|performance|benchmark|cycles)\b/i.test(q)
    const asksCost = /\b(?:cost|costs|price|pricing|budget|expensive|spend|roi)\b/i.test(q)

    const SPEED_TOKENS = ['fast', 'faster', 'fastest', 'slow', 'slower', 'slowest', 'speed', 'latency', 'throughput', 'performance', 'cycles', 'milliseconds', 'ms', 'overhead']
    const COST_TOKENS = ['cost', 'costs', 'budget', 'price', 'spend', 'dollar', 'financial', 'roi', 'expensive', 'funding']

    const scores = new Float32Array(this.needs.length)
    let pCursor = 0
    for (let ni = 0; ni < this.needs.length; ni++) {
      const count = this.phrasesByNeed[ni].length
      let s1 = 0
      let s2 = 0
      let s3 = 0
      for (let c = 0; c < count; c++) {
        const s = phraseSim[pCursor++]
        if (s > s1) {
          s3 = s2
          s2 = s1
          s1 = s
        } else if (s > s2) {
          s3 = s2
          s2 = s
        } else if (s > s3) {
          s3 = s
        }
      }
      const lexMax = s1
      const denom = Math.min(3, Math.max(1, count))
      const lexTop3 = denom === 3 ? (s1 + s2 + s3) / 3 : denom === 2 ? (s1 + s2) / 2 : s1
      const tIdx = this.titlePhraseIdx[ni]
      const titleSim = tIdx >= 0 ? phraseSim[tIdx] : lexMax

      let vecSim = 0
      const off = ni * this.dim
      for (let d = 0; d < this.dim; d++) {
        vecSim += qVec[d] * this.needVecs[off + d]
      }
      if (vecSim < 0) vecSim = 0

      let score = 0.30 * lexMax + 0.18 * lexTop3 + 0.16 * titleSim + 0.36 * vecSim
      // Direct reviewed-phrasing boost when the query closely matches an explicit reviewed `ask`
      if (lexMax >= 0.78) {
        score += 0.16 * ((lexMax - 0.78) / 0.22)
      }

      if (qBigrams.length > 0) {
        const nb = this.needBigrams[ni]
        let bgHits = 0
        for (const bg of qBigrams) {
          if (nb.has(bg)) bgHits += 1
        }
        if (bgHits > 0) {
          score += Math.min(0.06, 0.06 * (bgHits / qBigrams.length))
        }
      }

      // Proper technical entity check against `needAnswerTokens` (what the answer actually covers!)
      const ansToks = this.needAnswerTokens[ni]
      const fullToks = this.needTokens[ni]
      if (qProper.length > 0) {
        let hitCount = 0
        for (const pe of qProper) {
          const allowSyn = !(contrastsHistorical && ALGO_HISTORICAL_SYNS.has(pe))
          const baseMatch = /^(ml-kem|ml-dsa|slh-dsa|fn-dsa|falcon|rsa|aes|tls)-/.exec(pe)
          if (
            ansToks.has(pe) ||
            (allowSyn && (SYNONYM_MAP.get(pe)?.some((s) => ansToks.has(s)) ?? false)) ||
            (pe === 'ecc' && (ansToks.has('ecdsa') || ansToks.has('ecdh') || ansToks.has('elliptic'))) ||
            (pe === 'microsoft' && (ansToks.has('windows') || ansToks.has('cng') || ansToks.has('schannel'))) ||
            (pe === 'google' && ansToks.has('gcp')) ||
            (pe === 'amazon' && ansToks.has('aws')) ||
            (pe === 'java' && (ansToks.has('jdk') || ansToks.has('openjdk'))) ||
            (pe === 'jdk' && (ansToks.has('java') || ansToks.has('openjdk'))) ||
            (pe === 'lattice' && ansToks.has('lattices')) ||
            (pe === 'lattices' && ansToks.has('lattice')) ||
            (pe === 'blockchain' && (ansToks.has('blockchains') || ansToks.has('bitcoin') || ansToks.has('ethereum'))) ||
            (pe === 'nist' && (ansToks.has('fips') || ansToks.has('ml-kem') || ansToks.has('ml-dsa'))) ||
            (pe === 'ssh' && ansToks.has('openssh')) ||
            (pe === 'openssh' && ansToks.has('ssh')) ||
            (pe === 'pgp' && ansToks.has('openpgp')) ||
            (pe === 'openpgp' && ansToks.has('pgp'))
          ) {
            hitCount += 1
          } else if (baseMatch && ansToks.has(baseMatch[1])) {
            hitCount += 0.85
          } else if (
            ['rsa', 'ecc', 'ecdsa', 'aes', 'tls'].includes(pe) &&
            /\b(?:find|discover\w*|inventor\w*|scan\w*|detect\w*|where)\b/i.test(q) &&
            (ansToks.has('inventory') || ansToks.has('cbom') || ansToks.has('discovery') || ansToks.has('scanning'))
          ) {
            hitCount += 0.85
          }
        }
        const cov = hitCount / qProper.length
        if (cov === 0) {
          score *= 0.38
        } else if (cov < 1) {
          score *= 0.65 + 0.35 * cov
        } else {
          score += 0.04
        }
      } else if (rareContent.length > 0) {
        // General content words check `fullToks` (including ask phrasings!)
        let hitCount = 0
        for (const rc of rareContent) {
          if (fullToks.has(rc) || (SYNONYM_MAP.get(rc)?.some((s) => fullToks.has(s)) ?? false)) {
            hitCount += 1
          }
        }
        const cov = hitCount / rareContent.length
        if (cov === 0) score *= 0.55
        else if (cov === 1) score += 0.02
      }

      // Aspect locks: check `ansToks` (`need.need + quotes`) for speed/cost so "breaks ECC faster" in `ask` never masquerades as algorithm execution speed
      if (asksSpeed && this.needs[ni].answerable) {
        if (!SPEED_TOKENS.some((st) => ansToks.has(st))) {
          score *= 0.35
        }
      }
      if (asksCost && this.needs[ni].answerable) {
        if (!COST_TOKENS.some((ct) => ansToks.has(ct))) {
          score *= 0.35
        }
      }

      // Reverse specificity: penalize narrow needs whose core named entities or rare qualifiers were NOT asked by the visitor
      // (skipped ONLY when `lexMax >= 0.97`, meaning a verbatim 100% token match to a reviewed `ask` with zero extra unasked qualifiers!)
      const coreEnts = this.needCoreEntities[ni]
      if (coreEnts.length > 0 && lexMax < 0.97) {
        let missing = 0
        for (const ce of coreEnts) {
          const allowSyn = !(contrastsHistorical && ALGO_HISTORICAL_SYNS.has(ce))
          const present =
            qExactSet.has(ce) ||
            (allowSyn && (SYNONYM_MAP.get(ce)?.some((s) => qExactSet.has(s)) ?? false)) ||
            (ce === 'java' && (qExactSet.has('jdk') || qExactSet.has('openjdk'))) ||
            (ce === 'jdk' && (qExactSet.has('java') || qExactSet.has('openjdk'))) ||
            (ce === 'gcp' && qExactSet.has('google')) ||
            (ce === 'aws' && qExactSet.has('amazon')) ||
            (ce === 'openssh' && qExactSet.has('ssh')) ||
            (ce === 'ssh' && qExactSet.has('openssh'))
          if (!present) missing += 1
        }
        if (missing > 0) {
          score -= 0.18 * (missing / coreEnts.length)
        }
      }

      // Smart variant lock: heavy -0.28 penalty ONLY when a conflicting sibling variant of the same family is present
      // (e.g. ML-DSA-65 vs ML-DSA-87, or SP 800-131A vs SP 800-227); gentle -0.05 when a family-level need covers all parameter sets.
      if (qVariants.length > 0) {
        const nv = this.needVariants[ni]
        const nFams = this.needVariantFamilies[ni]
        const nText = this.needAllText[ni]
        let hasExactAll = true
        let hasSiblingConflict = false
        for (const v of qVariants) {
          if (!nv.has(v) && !nText.includes(v)) {
            hasExactAll = false
            if (nFams.has(variantFamily(v))) {
              hasSiblingConflict = true
            }
          }
        }
        if (hasExactAll) {
          score += 0.05
        } else if (hasSiblingConflict) {
          score -= 0.28
        } else {
          score -= 0.05
        }
      }

      // Mild intent alignment bonus
      const needTitle = this.needs[ni].need.toLowerCase()
      if (asksWhy && /\bwhy\b|\breason\b|\bbecause\b/.test(needTitle)) score += 0.03
      if (asksHowTo && /\bhow\s+to\b|\bcommand\b|\bsteps?\b|\bbuilding\b|\bcreating\b|\bmaking\b|\bchecking\b|\btesting\b/.test(needTitle)) score += 0.03
      if (asksWhen && /\bwhen\b|\bdeadline\b|\btimeline\b|\bdates?\b/.test(needTitle)) score += 0.03

      scores[ni] = score
    }

    // Extract top-K + margin
    const indices = Array.from({ length: this.needs.length }, (_, i) => i)
    indices.sort((a, b) => scores[b] - scores[a])

    // Prefer an answerable need if it is close to a broad gap entry:
    // - within 0.025 when gap < 0.78, OR
    // - within 0.06 when the answerable entry itself is a strong specific match (>= 0.72)
    const top0 = indices[0]
    const top1 = indices[1] ?? top0
    if (
      !this.needs[top0].answerable &&
      this.needs[top1]?.answerable &&
      ((scores[top0] < 0.65 && scores[top1] >= scores[top0] - 0.025) ||
        (scores[top1] >= 0.78 && scores[top1] >= scores[top0] - 0.05))
    ) {
      indices[0] = top1
      indices[1] = top0
    }

    const bestScore = scores[indices[0]]
    const secondScore = indices.length > 1 ? scores[indices[1]] : 0
    const margin = bestScore - secondScore

    return indices.slice(0, topK).map((idx, rank) => ({
      need: this.needs[idx],
      index: idx,
      score: scores[idx],
      margin: rank === 0 ? margin : scores[idx] - (scores[indices[rank + 1]] ?? 0),
    }))
  }

  /**
   * Splits a two-part question ("What is HQC and why did NIST pick it?",
   * "What is a CBOM and how do I make one?") into two clauses and matches both
   * when both clauses independently resolve to distinct, confident answerable needs.
   */
  matchCompound(question: string, minScore = 0.52): CompoundNeedHit | null {
    const q = question.trim().replace(/[?!.]+$/, '').trim()
    const m = /^(.{8,}?)\s*,?\s+and\s+((?:how|why|when|what|where|which|who|is|are|does|do|can|should|will)\b.{5,})$/i.exec(q)
    if (!m) return null

    const part1 = m[1].trim()
    let part2 = m[2].trim()

    // Extract main subject from part 1 (e.g. "What is HQC" -> "HQC", "What is a cryptographic bill of materials" -> "cryptographic bill of materials")
    const subjMatch =
      /^(?:what\s+(?:is|are|does)\s+(?:an?\s+|the\s+)?|explain\s+(?:an?\s+|the\s+)?|define\s+(?:an?\s+|the\s+)?)(.+)$/i.exec(
        part1
      )
    const subject = subjMatch?.[1]?.trim() ?? ''

    if (subject && subject.split(/\s+/).length <= 7) {
      if (/\b(?:it|its|one|they|them|their)\b/i.test(part2)) {
        part2 = part2
          .replace(/\bone\b/gi, subject)
          .replace(/\bits\b/gi, `${subject}'s`)
          .replace(/\b(?:it|they|them)\b/gi, subject)
          .replace(/\btheir\b/gi, `${subject}'s`)
      } else if (!part2.toLowerCase().includes(subject.toLowerCase())) {
        part2 = `${part2} (${subject})`
      }
    }

    const hit1 = this.rank(part1, 2)[0]
    const hit2 = this.rank(part2, 2)[0]
    if (!hit1 || !hit2) return null
    if (hit1.index === hit2.index) return null
    if (hit1.score < minScore || hit2.score < minScore) return null

    if (hit1.need.answerable && !hit2.need.answerable) {
      return { first: hit1, second: hit2, secondIsGap: true }
    }
    if (!hit1.need.answerable || !hit2.need.answerable) return null

    // Avoid merging two needs whose quotes are identical
    const q1Ids = new Set(hit1.need.quotes.map((x) => `${x.id}:${x.text.slice(0, 40)}`))
    if (hit2.need.quotes.every((x) => q1Ids.has(`${x.id}:${x.text.slice(0, 40)}`))) return null

    return { first: hit1, second: hit2 }
  }
}
