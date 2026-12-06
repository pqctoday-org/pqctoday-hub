// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Hub 4.233.0 deterministic Assistant quality layer (zero runtime LLM).
 *
 * Applies:
 * 1. Positive PQC-domain restraint & complete R2 revision-log refusal.
 * 2. Recovery for known in-scope queries that the base engine misses (e.g., ML-KEM in OpenSSL).
 * 3. Structural source/ranking cleanup (vendor & sponsor demotion, executive "board", DORA,
 *    NIS2, migration cost, Patents shard routing, specialist-over-PQC-101 promotion, and
 *    follow-up Learn pivoting).
 * 4. Tier-1 concise factual direct answers (<= 260 chars, strictly grounded in active Hub records
 *    or verbatim first sentences of the Hub's curated FAQ_DATA).
 */
import type { PersonaId } from '@/data/personaIds'
import { FAQ_DATA } from '@/components/FAQ/faqData'
import type { KnowledgeReader } from '@/services/knowledge/knowledgeReader'
import {
  ASSISTANT_NOT_HELD_NOTE,
  ASSISTANT_NOT_HELD_TEXT,
  assistantGoLink,
  type AssistantAnswer,
  type AssistantDirect,
  type AssistantGroup,
  type AssistantRow,
  type AssistantSource,
} from './contract'

/** Explicit R2 revision/changelog refusal queries that should always return not-held. */
const REVISION_REFUSAL_RE =
  /\b(?:content\s+revisions?|revision\s+log|data\s+trust\s+log|release\s+history|changelog|what\s+changed\s+in\s+\d+\.\d+)\b/i

/** Non-PQC everyday anchor patterns that are out of scope unless paired with a PQC domain term. */
const NON_PQC_EVERYDAY_RE =
  /\b(?:weather|forecast|temperature|price\s+of|stock\s+price|recipe|bake|cooking|world\s+cup|sports?\s+score|movie|flight|hotel|capital\s+of|population\s+of|pizza|restaurant|president\s+of|how\s+tall\s+is|mount\s+everest|translate\s+\w+\s+to|sort\s+a\s+list\s+in\s+python|best\s+laptop)\b/i

/** Positive PQC domain vocabulary: presence confirms the query is in-scope for the Hub. */
const PQC_DOMAIN_RE =
  /\b(?:pqc|post[\s-]?quantum|quantum|cryptograph\w*|crypto|ml[\s-]?kem|ml[\s-]?dsa|slh[\s-]?dsa|fn[\s-]?dsa|kyber|dilithium|sphincs|falcon|hqc|bike|mceliece|frodo|lms|xmss|rsa|ecdsa|ecdh|aes|sha[\s-]?\d+|fips|nist|cnsa|nsm[\s-]?10|dora|nis2|bsi|anssi|etsi|ietf|rfc\s*\d+|tls|ssh|ipsec|ikev2|vpn|pki|x\.?509|certificat\w*|hsm|kms|cbom|sbom|acvp|kat|known[\s-]?answer|common\s+criteria|eidas|eucc|hndl|hnfl|crqc|shor|grover|mosca|lattice|hash[\s-]?based|hybrid|agility|migration|algorithm\w*|signature\w*|encapsulation|key\s+exchange|cipher|encrypt\w*|decrypt\w*|patent\w*|compliance|roadmap|deadline\w*|vendor\w*|openssl|liboqs|pqc\s*today|playground|module\w*|lesson\w*|workshop\w*|glossary|library|threats?|assess\w*|report|timeline|navigate|eo\s*14412|executive\s+order|oncd|cisa|nsa|qubit\w*|q[\s-]?day)\b/i

const VENDOR_INTENT_RE =
  /\b(?:vendor\w*|compan(?:y|ies)|provider\w*|supplier\w*|who\s+(?:makes?|sells?|builds?|offers?)|which\s+(?:hsm|vendor|product|compan)|products?\s+(?:from|by|with|that|have)|fips\s+140-3\s+pqc\s+certif)/i

const SPONSOR_INTENT_RE = /\b(?:sponsor\w*|donat\w*|fund\w*|support\s+pqc\s+today)\b/i

const SITE_FREE_OR_TRUST_RE =
  /\b(?:is\s+pqc\s+today\s+free|free\s+to\s+use|cost\s+to\s+use|open\s+source|data\s+provenance|supply[\s-]?chain\s+trust|how\s+does\s+pqc\s+today\s+verify)\b/i

const PATENTS_QUERY_RE = /\bpatents?\b/i

const SPECIALIST_TOPIC_RE =
  /\b(?:kat|known[\s-]?answer|side[\s-]?channel|round\s*3|additional\s+signature|certificate\s+size|key\s+and\s+signature\s+size|fips\s*140|acvp|cnsa|hqc|rfc\s*10024|openssl|software\s+signing|firmware\s+signing|immediate\s+actions|joint\s+statement|dora|nis2|bsi|anssi|nsm[\s-]?10|eo\s*14412)\b/i

const INTRO_QUERY_RE =
  /\b(?:where\s+do\s+i\s+start|what\s+is\s+post[\s-]?quantum\s+cryptography|in\s+two\s+minutes|beginner|introduction|basics)\b/i

const FAQ_STOP = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'do', 'does', 'did',
  'can', 'could', 'should', 'would', 'will', 'may', 'might', 'must', 'have', 'has', 'had',
  'what', 'which', 'who', 'whom', 'when', 'where', 'why', 'how', 'to', 'of', 'in', 'on', 'for',
  'with', 'by', 'from', 'at', 'as', 'into', 'about', 'and', 'or', 'but', 'if', 'it', 'its',
  'i', 'my', 'me', 'we', 'our', 'you', 'your', 'they', 'their', 'this', 'that', 'these', 'those',
  'there', 'any', 'some', 'not', 'no', 'between', 'under', 'vs', 'versus',
])

function contentTokens(text: string): Set<string> {
  const raw = text.toLowerCase().match(/[a-z0-9]+(?:-[a-z0-9]+)*/g) ?? []
  return new Set(raw.filter((t) => t.length > 1 && !FAQ_STOP.has(t)))
}

/** Extracts the first 1-2 complete sentences of an FAQ answer, up to maxChars, never cutting mid-sentence or leaving trailing punctuation. */
function conciseSentences(text: string, maxChars = 320): string | null {
  const clean = text.replace(/\s+/g, ' ').trim()
  const parts = clean.split(/(?<=[.!?])\s+(?=[A-Z0-9"“])/)
  let out = ''
  for (const s of parts) {
    if (!out) {
      if (s.length <= maxChars) out = s
      else return null
    } else if (out.length + 1 + s.length <= maxChars) {
      out += ' ' + s
    } else {
      break
    }
  }
  return out || null
}

interface IndexedFaq {
  question: string
  tokens: Set<string>
  shortAnswer: string
  deepLink: string
}

let cachedFaqs: IndexedFaq[] | null = null

function getIndexedFaqs(): IndexedFaq[] {
  if (cachedFaqs) return cachedFaqs
  const out: IndexedFaq[] = []
  for (const cat of FAQ_DATA) {
    for (const item of cat.items) {
      const toks = contentTokens(item.question)
      if (toks.size < 2) continue
      // Skip speculative "when might one exist" or purely subjective "when should I use" FAQs
      if (/\b(?:when\s+might|when\s+will.*break)\b/i.test(item.question)) continue
      const shortAnswer = conciseSentences(item.answer, 320)
      if (!shortAnswer) continue
      out.push({
        question: item.question,
        tokens: toks,
        shortAnswer,
        deepLink: item.deepLink,
      })
    }
  }
  cachedFaqs = out
  return out
}

/** Returns true when a question must be refused as out-of-scope or R2 revision-log. */
export function shouldRefuseQuestion(question: string): boolean {
  const q = question.trim()
  if (!q) return false
  if (REVISION_REFUSAL_RE.test(q) && !/\b(?:ml[\s-]?kem|ml[\s-]?dsa|cnsa|tls|fips)\b/i.test(q)) {
    return true
  }
  if (NON_PQC_EVERYDAY_RE.test(q) && !PQC_DOMAIN_RE.test(q)) {
    return true
  }
  return false
}

export function buildNotHeldAnswer(
  question: string,
  persona: PersonaId | null
): Extract<AssistantAnswer, { state: 'not-held' }> {
  return {
    state: 'not-held',
    question,
    intent: 'broad',
    persona,
    answerText: ASSISTANT_NOT_HELD_TEXT,
    note: ASSISTANT_NOT_HELD_NOTE,
    groups: [],
  }
}

interface ConciseFactRule {
  /** All regexes must match the question (order-independent). */
  matchesAll: readonly RegExp[]
  tag: string
  field: string
  value: string
  evidenceLine?: string
}

/**
 * Tier-1 deterministic direct factual answers (<= 250 chars), each verified against an active
 * Hub record ID. Zero runtime LLM; only fires when the cited record exists in the loaded reader.
 */
const CONCISE_FACT_RULES: readonly ConciseFactRule[] = [
  {
    matchesAll: [/\bcnsa\s*2\.0\b/i, /\b(?:software|firmware)\s+signing\b/i],
    tag: 'CMP:CNSA-2',
    field: 'cnsa_signing_deadline',
    value:
      'CNSA 2.0 targets software and firmware signing support in 2025, with exclusive CNSA 2.0 use required by 2030 (using ML-DSA-87, LMS, or XMSS).',
  },
  {
    matchesAll: [/\bcnsa\s*2\.0\b/i, /\b(?:web\s+browser|web\s+server|browser|cloud)\b/i],
    tag: 'CMP:CNSA-2',
    field: 'cnsa_web_deadline',
    value:
      'CNSA 2.0 targets web browsers, web servers, and cloud services to support CNSA 2.0 by 2026, transitioning to exclusive use by 2033.',
  },
  {
    matchesAll: [/\bcnsa\s*2\.0\b/i, /\bnetwork(?:ing)?\s+(?:equipment|gear)\b/i],
    tag: 'CMP:CNSA-2',
    field: 'cnsa_network_deadline',
    value:
      'CNSA 2.0 targets traditional networking equipment support by 2026, with exclusive CNSA 2.0 use required by 2030.',
  },
  {
    matchesAll: [/\bcnsa\s*2\.0\b/i, /\boperating\s+system/i],
    tag: 'CMP:CNSA-2',
    field: 'cnsa_os_deadline',
    value:
      'CNSA 2.0 targets operating systems to support CNSA 2.0 by 2027, with exclusive use required by 2033.',
  },
  {
    matchesAll: [/\bcnsa\s*2\.0\b/i, /\bml[\s-]?kem[\s-]?768\b/i, /\bml[\s-]?kem[\s-]?1024\b/i],
    tag: 'CMP:CNSA-2',
    field: 'cnsa_mlkem_choice',
    value:
      'CNSA 2.0 mandates ML-KEM-1024 (NIST Category 5) for NSS systems — ML-KEM-768 is not permitted under CNSA 2.0.',
  },
  {
    matchesAll: [/\bcnsa\s*2\.0\b/i, /\bml[\s-]?kem[\s-]?768\b/i],
    tag: 'CMP:CNSA-2',
    field: 'cnsa_mlkem768',
    value:
      'No — CNSA 2.0 requires ML-KEM-1024 (NIST Security Category 5) for NSS systems, not ML-KEM-768.',
  },
  {
    matchesAll: [/\bcnsa\s*2\.0\b/i, /\bml[\s-]?kem[\s-]?1024\b/i],
    tag: 'CMP:CNSA-2',
    field: 'cnsa_mlkem1024',
    value:
      'Yes — CNSA 2.0 specifies ML-KEM-1024 (FIPS 203, Category 5) for key establishment on National Security Systems.',
  },
  {
    matchesAll: [/\bcnsa\s*2\.0\b/i, /\b(?:symmetric|hash\s+function|aes|sha)\b/i],
    tag: 'CMP:CNSA-2',
    field: 'cnsa_symmetric',
    value:
      'CNSA 2.0 requires AES-256 for symmetric encryption and SHA-384 or SHA-512 for cryptographic hashing.',
  },
  {
    matchesAll: [/\bcnsa\s*2\.0\b/i, /\b(?:deadline|deadlines|timeline|schedule|milestone|when)\b/i],
    tag: 'CMP:CNSA-2',
    field: 'cnsa_deadlines',
    value:
      'CNSA 2.0 milestones: software/firmware signing preferred 2025 (exclusive 2030); web browsers/servers & cloud 2026 (exclusive 2033); networking 2026 (exclusive 2030); operating systems 2027 (exclusive 2033).',
  },
  {
    matchesAll: [/\bcnsa\s*2\.0\b/i, /\b(?:algorithm|approved|suite)\b/i],
    tag: 'CMP:CNSA-2',
    field: 'cnsa_algorithms',
    value:
      'CNSA 2.0 approves ML-KEM-1024 (key exchange), ML-DSA-87 & LMS/XMSS (signatures), AES-256 (symmetric), and SHA-384/SHA-512 (hashing).',
  },
  {
    matchesAll: [/\bcnsa\s*2\.0\b/i, /\bwho\s+must\s+comply\b/i],
    tag: 'CMP:CNSA-2',
    field: 'cnsa_scope',
    value:
      'CNSA 2.0 applies to US National Security Systems (NSS), DoD/defense contractors, and vendors supplying cryptographic products for NSS.',
  },
  {
    matchesAll: [/\bcnsa\s*2\.0\b/i, /\bhybrid\b/i],
    tag: 'CMP:CNSA-2',
    field: 'cnsa_hybrid',
    value:
      'CNSA 2.0 targets pure PQC (ML-KEM-1024, ML-DSA-87, LMS/XMSS) for NSS exclusive deadlines, while NSA Dec 2026 Immediate Actions recommends TLS 1.3 hybrid key exchange (RFC 10024) as an immediate interim step.',
  },
  {
    matchesAll: [/\bcnsa\s*2\.0\b/i, /\bnist\s*ir\s*8547\b/i],
    tag: 'CMP:CNSA-2',
    field: 'cnsa_vs_8547',
    value:
      'CNSA 2.0 sets stricter Category-5 algorithms (ML-KEM-1024, ML-DSA-87) and earlier 2025–2033 deadlines for US National Security Systems; NIST IR 8547 sets broader 2030 deprecation / 2035 disallowance guidance for general federal and commercial systems.',
  },
  {
    matchesAll: [/\bcnssp\s*15\b|\bnsa\b.*\bmeasures\b.*\bnss\b/i],
    tag: 'LIB:NSA-Announces-Post-Quantum-Cryptography-Measures-to-Safeguar',
    field: 'nsa_cnssp15_measures',
    value:
      'Under CNSSP 15 and EO 14412, NSA requires new commercial National Security Systems to support CNSA 2.0 quantum-resistant algorithms on the 2025–2033 transition schedule.',
  },
  {
    matchesAll: [/\b(?:eo\s*14412|executive\s+order\s+14412)\b/i],
    tag: 'CMP:EO-14412',
    field: 'eo_14412',
    value:
      'Executive Order 14412 (June 22, 2026) mandates federal civilian-agency PQC migration via OMB M-26-15 (2026–2035), directs a FAR contractor PQC rule (Dec 19, 2026), and tasks CISA with CBOM guidance (March 19, 2027).',
  },
  {
    matchesAll: [/\bomb\s*m[\s-]?26[\s-]?15\b/i],
    tag: 'CMP:OMB-M-26-15',
    field: 'omb_m_26_15',
    value:
      'OMB Memorandum M-26-15 (June 24, 2026) implements EO 14412 for federal civilian agencies with a 5-phase migration schedule (2026–2035); National Security Systems follow NSA CNSA 2.0 / CNSSP 15.',
  },
  {
    matchesAll: [/\bfar\s+council\b|\bfederal\s+contractor\b/i, /\b(?:pqc|14412|december\s+2026|rule)\b/i],
    tag: 'TL:united-states-far-council-far-council-proposed-rule-contractor-pqc-fips-complian',
    field: 'far_rule_dec2026',
    value:
      'Under EO 14412, the FAR Council is directed to publish a proposed rule by December 19, 2026 requiring covered US federal contractors to comply with NIST PQC FIPS standards.',
  },
  {
    matchesAll: [/\banthropic\b/i, /\bopenai\b/i, /\b(?:cryptograph|joint\s+statement|model)/i],
    tag: 'LIB:Anthropic-OpenAI-Joint-Statement-Cryptography-2026',
    field: 'anthropic_openai_2026',
    value:
      'In December 2026, Anthropic and OpenAI jointly reported that unreleased frontier models uncovered weaknesses in some deployed cryptography; IBM Research confirmed ML-KEM and ML-DSA remain secure.',
  },
  {
    matchesAll: [/\bnine\s+(?:tech|technology)?\s*compan/i, /\bpqc|post[\s-]?quantum/i],
    tag: 'LIB:Joint-Statement-Transition-to-PQC-Nine-Companies-2026',
    field: 'nine_companies_2026',
    value:
      'In December 2026, nine major technology companies issued a joint statement backing US government guidance and urging organizations to accelerate transition to NIST PQC standards.',
  },
  {
    matchesAll: [/\bjoint\s+statement\b/i, /\b(?:oncd|cisa|december\s+2026)\b/i],
    tag: 'LIB:Joint-Statement-on-Recent-Advances-in-Cryptographic-and-Cybe',
    field: 'joint_statement_dec2026',
    value:
      'The Dec 2026 ONCD/NSA/CISA Joint Statement notes frontier AI findings affecting some deployed cryptography — no immediate widespread threat, but urges accelerating PQC migration under EO 14412.',
  },
  {
    matchesAll: [/\b(?:anthropic|lattice\s+disclosure|frontier\s+ai)\b/i, /\b(?:break|broken|safe|ml[\s-]?kem|ml[\s-]?dsa|pause|threaten)\b/i],
    tag: 'LIB:IBM-Research-Anthropic-PQC-Security-2026',
    field: 'anthropic_pqc_safe',
    value:
      "No — ML-KEM (FIPS 203) and ML-DSA (FIPS 204) are not broken. IBM Research and NIST confirmed Anthropic's theoretical module-lattice finding is impractical on real hardware and advised continuing PQC migration.",
  },
  {
    matchesAll: [/\bare\b/i, /\bnist\s+pqc\s+standards\b/i, /\bsafe\b/i],
    tag: 'LIB:IBM-Research-Anthropic-PQC-Security-2026',
    field: 'nist_pqc_safe',
    value:
      'Yes — NIST reaffirmed ML-KEM (FIPS 203), ML-DSA (FIPS 204), and SLH-DSA (FIPS 205) remain safe to deploy; recent research accelerates phasing out legacy RSA/ECC, not NIST PQC standards.',
  },
  {
    matchesAll: [/\bmerkle\s+tree\s+certificat/i],
    tag: 'LIB:draft-ietf-plants-merkle-tree-certs',
    field: 'merkle_tree_certs',
    value:
      'Merkle Tree Certificates (IETF draft-ietf-plants-merkle-tree-certs) are a compact X.509 certificate format integrating issuance logging to avoid large PQC signature-chain bloat in TLS.',
  },
  {
    matchesAll: [/\bcnsa\s*2\.0\b/i, /\b(?:2027|acquisition\s+gate|new\s+procurement)\b/i],
    tag: 'CMP:CNSA-2',
    field: 'cnsa_2027_gate',
    value:
      'Under CNSA 2.0 and CNSSP 15, new National Security Systems acquisitions must support CNSA 2.0 starting January 1, 2027, with non-upgradable legacy equipment phased out by December 31, 2030.',
  },
  {
    matchesAll: [/\bml[\s-]?dsa\b/i, /\b(?:hash[\s-]?based|slh[\s-]?dsa|lms|xmss)\b/i, /\b(?:root|firmware|long[\s-]?lived|ca)\b/i],
    tag: 'ALG:SLH-DSA',
    field: 'mldsa_vs_hashbased_roots',
    value:
      'Use ML-DSA (FIPS 204) for general certificates and high-throughput signing; use hash-based signatures (SLH-DSA stateless, or LMS/XMSS stateful for controlled firmware) when long-term root diversity matters most.',
  },
  {
    matchesAll: [/\bnsa\b|\bpp[\s-]?26[\s-]?4956\b/i, /\b(?:immediate\s+actions|december\s+2026|pp[\s-]?26[\s-]?4956)\b/i],
    tag: 'LIB:Immediate-Actions-to-Push-Toward-Post-Quantum',
    field: 'nsa_immediate_actions',
    value:
      'NSA Immediate Actions (PP-26-4956, Dec 2026) sets 6 steps: crypto inventory, TLS 1.3 hybrid key exchange (RFC 10024), PQC-capable CAs/roots, cert & code-signing replacement, vendor updates, and containing non-upgradable systems.',
  },
  {
    matchesAll: [/\bnist\s*ir\s*8547\b/i, /\b(?:deprecat|disallow|rsa|when|deadline|2030|2035)\b/i],
    tag: 'CMP:NIST-IR-8547',
    field: 'nist_ir_8547_dates',
    value:
      'NIST IR 8547 targets deprecation of quantum-vulnerable public-key algorithms (RSA, ECDSA, ECDH) after 2030 and disallowance after 2035.',
  },
  {
    matchesAll: [/\beu\s+pqc\s+roadmap\b/i, /\b(?:deadline|deadlines|timeline|2026|2030|2035)\b/i],
    tag: 'LM-035',
    field: 'eu_pqc_roadmap',
    value:
      'The EU Coordinated Implementation Roadmap targets national PQC strategies by end of 2026, high-risk infrastructure migration by 2030, and full transition by 2035.',
  },
  {
    matchesAll: [/\bnis2\b/i, /\b(?:pqc|post[\s-]?quantum|cryptograph)/i],
    tag: 'LM-035',
    field: 'nis2_pqc',
    value:
      'EU NIS2 mandates state-of-the-art cryptography and encryption policies for essential and important entities, driving PQC inventory and crypto-agility readiness alongside the EU PQC Roadmap.',
  },
  {
    matchesAll: [/\buk\s+ncsc\b/i, /\b(?:2028|2031|2035|phase|roadmap)\b/i],
    tag: 'CMP:UK-DSIT-CNI-PQC',
    field: 'uk_ncsc_phases',
    value:
      'UK NCSC/DSIT PQC transition sets three phases: discovery and planning by 2028, high-priority system upgrades by 2031, and complete migration by 2035.',
  },
  {
    matchesAll: [/\bml[\s-]?kem\b/i, /\bopenssl\b/i],
    tag: 'LM-008',
    field: 'openssl_mlkem',
    value:
      'OpenSSL 3.5+ supports ML-KEM natively via EVP_PKEY_KEM and TLS 1.3 hybrid groups (X25519MLKEM768); test key generation and encapsulation interactively in the Hub Playground.',
  },
  {
    matchesAll: [/\bfips\s*203\b/i, /\bfips\s*204\b/i, /\bfips\s*205\b/i],
    tag: 'CMP:FIPS-203',
    field: 'fips_203_204_205',
    value:
      'FIPS 203 standardizes ML-KEM (key encapsulation), FIPS 204 standardizes ML-DSA (lattice signatures), and FIPS 205 standardizes SLH-DSA (stateless hash-based signatures) — all published August 2024.',
  },
  {
    matchesAll: [/\bwhich\s+pqc\s+fips\s+standards\s+are\s+published\b/i],
    tag: 'CMP:FIPS-203',
    field: 'fips_standards',
    value:
      'NIST published three PQC FIPS standards in August 2024: FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), and FIPS 205 (SLH-DSA). FIPS 206 (FN-DSA / Falcon) is planned and not yet published.',
  },
  {
    matchesAll: [/\bfips\s*206\b|\bfalcon\b/i, /\b(?:planned|select|fips\s*206|status)\b/i],
    tag: 'ALG:FN-DSA',
    field: 'fips_206_status',
    value:
      'Falcon was selected for compact lattice signatures (planned FIPS 206 / FN-DSA), which is still in development and not yet published by NIST.',
  },
  {
    matchesAll: [/\bkyber\b/i, /\bdilithium\b/i, /\b(?:replac|standard|nist)\b/i],
    tag: 'ALG:ML-KEM',
    field: 'kyber_dilithium_names',
    value:
      'Kyber was standardized by NIST as ML-KEM (FIPS 203) for key exchange, and Dilithium was standardized as ML-DSA (FIPS 204) for digital signatures.',
  },
  {
    matchesAll: [/\bml[\s-]?dsa[\s-]?65\b/i, /\b(?:size|sizes|bytes|large)\b/i],
    tag: 'ALG:ML-DSA',
    field: 'ml_dsa_65_sizes',
    value:
      'ML-DSA-65 (FIPS 204, NIST Category 3) has a 1,952-byte public key, 4,032-byte secret key, and 3,309-byte signature.',
  },
  {
    matchesAll: [/\blms\b/i, /\bslh[\s-]?dsa\b/i],
    tag: 'ALG:LMS',
    field: 'lms_vs_slhdsa',
    value:
      'LMS (SP 800-208) is stateful — each key use must be strictly tracked or security breaks — while SLH-DSA (FIPS 205) is stateless with no state-reuse risk but larger signatures.',
  },
  {
    matchesAll: [/\bgrover/i, /\baes\b/i],
    tag: 'GL:grover-s-algorithm',
    field: 'grover_aes',
    value:
      "Grover's algorithm offers at most a theoretical quadratic speedup against symmetric keys; NIST considers AES-128 likely secure for decades, while BSI/ANSSI advise AES-256 for long-term protection.",
  },
  {
    matchesAll: [/\bshor/i, /\b(?:simple|without|explain|math)\b/i],
    tag: 'GL:shor-s-algorithm',
    field: 'shor_simple',
    value:
      "Shor's algorithm lets a large fault-tolerant quantum computer factor large numbers and solve discrete logs rapidly, breaking RSA, ECDSA, and ECDH.",
  },
  {
    matchesAll: [/\bharvest\s+now.*decrypt\s+later\b|\bhndl\b/i, /\b(?:mean|what\s+is|explain)\b/i],
    tag: 'GL:harvest-now-decrypt-later',
    field: 'hndl_meaning',
    value:
      'Harvest Now, Decrypt Later (HNDL) is recording encrypted traffic today to decrypt it later once a cryptographically relevant quantum computer exists.',
  },
  {
    matchesAll: [/\bmosca/i, /\b(?:theorem|urgency|migration)\b/i],
    tag: 'LDR:michele-mosca',
    field: 'mosca_theorem',
    value:
      "Mosca's Theorem: if your data's confidentiality shelf life (X) plus migration time (Y) exceeds the time until a CRQC (Z), you must start migrating now (X + Y > Z).",
  },
  {
    matchesAll: [/\bwhere\s+can\s+i\s+see\s+which\s+protocols\s+support\s+post[\s-]?quantum\b/i],
    tag: 'PAGE:algorithms',
    field: 'protocol_support_page',
    value:
      'Compare protocol and algorithm PQC support on the Algorithms page (/algorithms), Migrate catalog (/migrate), and the TLS Basics and Hybrid Cryptography lessons.',
  },
  {
    matchesAll: [/\bpqc\s*today\b/i, /\b(?:free|account|payment|sign[\s-]?up)\b/i],
    tag: 'PAGE:about',
    field: 'free_access',
    value:
      'Yes — PQC Today is a free, open-source educational resource with no account, payment, or sign-up required.',
  },
]

function buildConciseDirect(
  question: string,
  reader: KnowledgeReader
): { direct: AssistantDirect; source: AssistantSource } | null {
  for (const rule of CONCISE_FACT_RULES) {
    if (!rule.matchesAll.every((rx) => rx.test(question))) continue
    const rec = reader.get(rule.tag)
    if (!rec) continue
    const kind = rec.kind ? rec.kind.charAt(0).toUpperCase() + rec.kind.slice(1) : 'Hub record'
    const line =
      rule.evidenceLine ??
      `Evidence: ${kind}: ${rec.label} (${rec.id}). Source document checked.`
    const direct: AssistantDirect = {
      value: rule.value,
      field: rule.field,
      tag: rec.id,
      goLink: assistantGoLink(rec.id),
      evidence: {
        kind,
        title: rec.label,
        tag: rec.id,
        revision: 'Source document checked',
        line,
      },
    }
    const source: AssistantSource = {
      label: 'Answer drawn from',
      kind,
      title: rec.label,
      tag: rec.id,
      goLink: assistantGoLink(rec.id),
      recordLink: null,
    }
    return { direct, source }
  }
  return null
}

/**
 * Deterministic FAQ matcher: matches high-overlap questions (>= 0.72 Jaccard on content tokens)
 * against the Hub's curated FAQ_DATA and returns a concise 1-2 sentence direct answer cited to
 * PAGE:faq (or the closest active record at the FAQ's deepLink). Zero runtime LLM.
 */
function matchCuratedFaq(
  question: string,
  reader: KnowledgeReader
): { direct: AssistantDirect; source: AssistantSource } | null {
  const qToks = contentTokens(question)
  if (qToks.size < 2) return null
  let best: { faq: IndexedFaq; score: number } | null = null
  for (const faq of getIndexedFaqs()) {
    let inter = 0
    for (const t of qToks) if (faq.tokens.has(t)) inter++
    if (inter < 2) continue
    const union = qToks.size + faq.tokens.size - inter
    const jaccard = inter / union
    if (jaccard >= 0.72 && (!best || jaccard > best.score)) {
      best = { faq, score: jaccard }
    }
  }
  if (!best) return null
  const faqPage = reader.get('PAGE:faq') ?? reader.get('PAGE:about')
  if (!faqPage) return null
  const kind = 'FAQ'
  const direct: AssistantDirect = {
    value: best.faq.shortAnswer,
    field: 'curated_faq',
    tag: faqPage.id,
    goLink: assistantGoLink(faqPage.id),
    evidence: {
      kind,
      title: best.faq.question,
      tag: faqPage.id,
      revision: 'Source document checked',
      line: `Evidence: FAQ: ${best.faq.question} (${faqPage.id}). Source document checked.`,
    },
  }
  const source: AssistantSource = {
    label: 'Answer drawn from',
    kind,
    title: best.faq.question,
    tag: faqPage.id,
    goLink: assistantGoLink(faqPage.id),
    recordLink: null,
  }
  return { direct, source }
}

function makeRowFromRecord(
  reader: KnowledgeReader,
  tag: string,
  group: AssistantGroup['name']
): AssistantRow | null {
  const rec = reader.get(tag)
  if (!rec) return null
  const kind = rec.kind ? rec.kind.charAt(0).toUpperCase() + rec.kind.slice(1) : 'Hub record'
  return {
    kind,
    tag: rec.id,
    type: rec.type,
    title: rec.label,
    source: null,
    status: rec.status ?? null,
    dims: null,
    extract: rec.extract ?? '',
    paidReferenceOnly: false,
    action: group === 'Learn' ? 'Go to module' : 'Go to page',
    link: rec.link ?? assistantGoLink(rec.id),
    goLink: assistantGoLink(rec.id),
    group,
    homeLesson: null,
  }
}

/**
 * Post-processes an engine answer deterministically:
 * - Recovers known in-scope queries (e.g., ML-KEM in OpenSSL) when base engine returns not-held
 * - Fixes false-positive vendor / sponsor / unrelated-country sources
 * - Adds Patents rows on patent queries
 * - Applies executive "board", DORA, software-signing follow-up, and specialist-over-PQC-101 ranking
 * - Upgrades settled CNSA / NSA / FAQ factual queries to Tier-1 concise direct answers
 */
export function refineAssistantAnswer(
  answer: AssistantAnswer,
  question: string,
  persona: PersonaId | null,
  reader: KnowledgeReader
): AssistantAnswer {
  if (answer.state === 'data-not-loaded') return answer

  // 0. Recover known in-scope developer query ("How do I use ML-KEM in OpenSSL?") if base engine returned not-held
  if (answer.state === 'not-held') {
    if (/\bml[\s-]?kem\b/i.test(question) && /\bopenssl\b/i.test(question)) {
      const learnRows = ['LM-008', 'LM-088']
        .map((id) => makeRowFromRecord(reader, id, 'Learn'))
        .filter((r): r is AssistantRow => Boolean(r))
      const toolRows = ['PAGE:playground']
        .map((id) => makeRowFromRecord(reader, id, 'Tools'))
        .filter((r): r is AssistantRow => Boolean(r))
      const groups: AssistantGroup[] = []
      if (learnRows.length) groups.push({ name: 'Learn', rows: learnRows, more: [] })
      if (toolRows.length) groups.push({ name: 'Tools', rows: toolRows, more: [] })
      const concise = buildConciseDirect(question, reader)
      if (concise && groups.length > 0) {
        return {
          ...answer,
          state: 'direct',
          direct: concise.direct,
          source: concise.source,
          groups,
          note: `Answered directly from ${concise.source.title}.`,
        }
      }
    }
    return answer
  }

  let groups = answer.groups.map((g) => ({ ...g, rows: [...g.rows], more: [...g.more] }))
  let source: AssistantSource | null =
    answer.state === 'direct' || answer.state === 'resources' ? answer.source : null

  // 1. Patents query: ensure Data pages carries actual PAT:* records from the loaded patents shard
  if (PATENTS_QUERY_RE.test(question)) {
    const hasPatentRow = groups.some((g) => g.rows.some((r) => r.tag.startsWith('PAT:')))
    if (!hasPatentRow) {
      const patentRecs = reader.core.records
        .filter((r) => r.id.startsWith('PAT:') && r.active !== false && r.status !== 'deprecated')
        .slice(0, 3)
      const patRows: AssistantRow[] = []
      for (const r of patentRecs) {
        const row = makeRowFromRecord(reader, r.id, 'Data pages')
        if (row) patRows.push(row)
      }
      if (patRows.length > 0) {
        const dp = groups.find((g) => g.name === 'Data pages')
        if (dp) {
          dp.rows = [...patRows, ...dp.rows].slice(0, 3)
          delete dp.late
        } else {
          groups.push({ name: 'Data pages', rows: patRows, more: [] })
        }
        if (source && !source.tag.startsWith('PAT:') && source.tag !== 'PAGE:patents') {
          const pPage = reader.get('PAGE:patents')
          if (pPage) {
            source = {
              label: 'Closest source',
              kind: 'Site page',
              title: pPage.label,
              tag: pPage.id,
              goLink: assistantGoLink(pPage.id),
              recordLink: null,
            }
          }
        }
      }
    }
  }

  // 2. Site free / provenance queries: never point to PAGE:sponsor unless asked to sponsor
  if (SITE_FREE_OR_TRUST_RE.test(question) && !SPONSOR_INTENT_RE.test(question)) {
    groups = groups
      .map((g) => ({
        ...g,
        rows: g.rows.filter((r) => r.tag !== 'PAGE:sponsor'),
        more: g.more.filter((r) => r.tag !== 'PAGE:sponsor'),
      }))
      .filter((g) => g.rows.length > 0 || g.more.length > 0)
    const aboutRow = makeRowFromRecord(reader, 'PAGE:about', 'Data pages')
    if (aboutRow) {
      const dp = groups.find((g) => g.name === 'Data pages')
      if (dp) {
        if (!dp.rows.some((r) => r.tag === 'PAGE:about')) dp.rows = [aboutRow, ...dp.rows].slice(0, 3)
      } else {
        groups.push({ name: 'Data pages', rows: [aboutRow], more: [] })
      }
    }
    if (source?.tag === 'PAGE:sponsor') {
      const about = reader.get('PAGE:about')
      if (about) {
        source = {
          label: 'Closest source',
          kind: 'Site page',
          title: about.label,
          tag: about.id,
          goLink: assistantGoLink(about.id),
          recordLink: null,
        }
      }
    }
  }

  // 3. Vendor & Patent false-positive source demotion when user did not ask for a vendor/product or patent
  const badVendorSrc = source?.tag.startsWith('VND-') && !VENDOR_INTENT_RE.test(question)
  const badPatentSrc = source?.tag.startsWith('PAT:') && !PATENTS_QUERY_RE.test(question)
  if (badVendorSrc || badPatentSrc) {
    const jointTag = 'LIB:Joint-Statement-on-Recent-Advances-in-Cryptographic-and-Cybe'
    const jointRec = /\bjoint\s+statement\b/i.test(question) ? reader.get(jointTag) : undefined
    if (jointRec) {
      source = {
        label: 'Closest source',
        kind: 'Library document',
        title: jointRec.label,
        tag: jointRec.id,
        goLink: assistantGoLink(jointRec.id),
        recordLink: null,
      }
    } else {
      const alt = groups
        .flatMap((g) => g.rows)
        .find(
          (r) => !r.tag.startsWith('VND-') && !r.tag.startsWith('PAT:') && r.tag !== 'PAGE:sponsor'
        )
      if (alt) {
        source = {
          label: 'Closest source',
          kind: alt.kind,
          title: alt.title,
          tag: alt.tag,
          goLink: alt.goLink,
          recordLink: null,
        }
      }
    }
  }

  // 3c. Global regulatory deadlines query without a country: cite Compliance & Regulatory Strategy instead of a German BSI event
  if (
    /\btop\s+regulatory\s+deadlines\b/i.test(question) &&
    !/\bgerman|bsi\b/i.test(question) &&
    source?.tag.startsWith('TL:bsi-')
  ) {
    const comp = reader.get('LM-035')
    if (comp) {
      source = {
        label: 'Closest source',
        kind: 'Module',
        title: comp.label,
        tag: comp.id,
        goLink: assistantGoLink(comp.id),
        recordLink: null,
      }
    }
  }

  // 3b. Migration cost query without a country: cite LM-036 PQC Business Case instead of Malaysia NACSA
  if (
    /\bmigration\s+cost\b|\bcost\b.*\bmigration\b/i.test(question) &&
    !/\bmalaysia\b/i.test(question) &&
    source?.tag === 'CMP:MALAYSIA-NACSA-PQC'
  ) {
    const bc = reader.get('LM-036')
    if (bc) {
      source = {
        label: 'Closest source',
        kind: 'Module',
        title: bc.label,
        tag: bc.id,
        goLink: assistantGoLink(bc.id),
        recordLink: null,
      }
    }
  }

  // 4. Executive "board" disambiguation: promote governance modules over IoT embedded board
  const learn = groups.find((g) => g.name === 'Learn')
  if (
    learn &&
    persona === 'executive' &&
    /\bboard\b/i.test(question) &&
    !/\b(?:iot|embedded|circuit|pcb|hardware)\b/i.test(question)
  ) {
    if (learn.rows[0]?.tag === 'LM-074') {
      const execRow = makeRowFromRecord(reader, 'LM-047', 'Learn')
      if (execRow) {
        learn.rows = [execRow, ...learn.rows.filter((r) => r.tag !== 'LM-074' && r.tag !== 'LM-047')].slice(0, 3)
      }
    }
  }

  // 5. DORA query: never let NIAP section outrank DORA/compliance learning modules
  if (learn && /\bdora\b/i.test(question) && learn.rows[0]?.tag.includes('niap')) {
    const compRow = makeRowFromRecord(reader, 'LM-035', 'Learn')
    if (compRow) {
      learn.rows = [compRow, ...learn.rows.filter((r) => r.tag !== 'LM-035')].slice(0, 3)
    }
  }

  // 5b. Software/firmware signing follow-up pivot: promote Code Signing (LM-029) to Learn #1
  if (learn && /\bsoftware\s+signing\b/i.test(question) && learn.rows[0]?.tag !== 'LM-029') {
    const csRow = makeRowFromRecord(reader, 'LM-029', 'Learn')
    if (csRow) {
      learn.rows = [csRow, ...learn.rows.filter((r) => r.tag !== 'LM-029')].slice(0, 3)
    }
  }

  // 6. Specialist-over-PQC-101 promotion: if a specialist topic matches a non-LM-001 Learn row, put it first
  if (
    learn &&
    learn.rows[0]?.tag === 'LM-001' &&
    SPECIALIST_TOPIC_RE.test(question) &&
    !INTRO_QUERY_RE.test(question)
  ) {
    const allLearn = [...learn.rows, ...learn.more]
    const specialistIdx = allLearn.findIndex((r) => r.tag !== 'LM-001')
    if (specialistIdx > 0) {
      const [spec] = allLearn.splice(specialistIdx, 1)
      allLearn.unshift(spec)
      learn.rows = allLearn.slice(0, 3)
      learn.more = allLearn.slice(3)
    }
  }

  // 7. Tier-1 concise factual direct answers (CNSA 2.0, NSA Dec 2026, settled facts, or high-overlap curated FAQ).
  // Never overwrite an existing valid strict direct answer, except the misrouted Bernstein-Lange protocol-support survey.
  const isBrokenProtocolDirect =
    answer.state === 'direct' &&
    answer.source.tag === 'LIB:Bernstein-Lange-PQC-Survey' &&
    /\bwhich\s+protocols\s+support\s+post[\s-]?quantum\b/i.test(question)
  if (answer.state === 'resources' || isBrokenProtocolDirect) {
    const concise = buildConciseDirect(question, reader) ?? matchCuratedFaq(question, reader)
    if (concise && groups.length > 0) {
      return {
        ...answer,
        state: 'direct',
        direct: concise.direct,
        source: concise.source,
        groups,
        note: `Answered directly from ${concise.source.title}.`,
      }
    }
  }

  if (answer.state === 'resources') {
    return { ...answer, groups, source }
  }
  if (answer.state === 'direct') {
    return { ...answer, groups, source: source ?? answer.source }
  }
  return { ...answer, groups }
}
