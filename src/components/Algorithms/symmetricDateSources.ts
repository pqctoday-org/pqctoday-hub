// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The documents behind the transition dates of hashes, MACs and symmetric ciphers on NIST rows. The
 * table has no column for the source of a date, so each rule names the row, the words it may stand
 * beside and the document that carries them. A rule is tied to the words: when a row says more than
 * its document does, no rule matches and the row keeps saying that its source is not recorded.
 */
export interface DatePart {
  /** What the document covers, as the start of the line: "2030 date set by". */
  lead: string
  /** The document's short name. */
  label: string
  url: string
}

export interface DateRule {
  classical: readonly string[]
  /** The whole wording of the date the documents support. */
  words: RegExp
  parts: readonly DatePart[]
  /** The part of the wording that the parts above do not cover, and the document that would. */
  gap?: { sentence: string; document: DatePart }
}

const IR_8547 = {
  label: 'NIST IR 8547',
  url: 'https://nvlpubs.nist.gov/nistpubs/ir/2026/NIST.IR.8547.pdf',
}
const SP_800_131A = {
  label: 'NIST SP 800-131A Rev. 2',
  url: 'https://nvlpubs.nist.gov/nistpubs/specialpublications/nist.sp.800-131ar2.pdf',
}
const CNSA_FAQ = {
  label: 'NSA CNSA 2.0 FAQ',
  url: 'https://media.defense.gov/2022/Sep/07/2003071836/-1/-1/0/CSI_CNSA_2.0_FAQ_.PDF',
}

export const SYMMETRIC_DATE_RULES: readonly DateRule[] = [
  {
    // IR 8547, note 4 to the hash table: "currently deprecated for all remaining technical
    // applications and will be disallowed ... after 2030". It gives no year for signatures.
    classical: ['SHA-1'],
    words:
      /^Signature generation: deprecated 2011, disallowed after 2013; other uses: deprecated, disallowed after 2030\b/,
    parts: [{ lead: '2030 date set by', ...IR_8547 }],
    gap: {
      sentence: 'The source of the years 2011 and 2013 is not recorded.',
      // "From January 1, 2011 through December 31, 2013, the use of SHA-1 is deprecated for digital
      // signature generation"; "shall not be used ... after December 31, 2013".
      document: {
        lead: '2011 and 2013 dates set by',
        label: 'NIST SP 800-131A (January 2011)',
        url: 'https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-131a.pdf',
      },
    },
  },
  {
    // SP 800-131A Rev. 2, section 9 (signature generation "is disallowed"), and the same note 4.
    classical: ['SHA-1'],
    words:
      /^Signature generation: disallowed; other uses: deprecated, disallowed after 2030(?: — classically broken)?$/,
    parts: [
      { lead: '2030 date set by', ...IR_8547 },
      { lead: 'Signature generation:', ...SP_800_131A },
    ],
  },
  {
    classical: ['SHA-1 (HMAC)'],
    words: /^Deprecated \/ After 2030 \(Disallowed\)$/,
    parts: [{ lead: 'Date set by', ...IR_8547 }],
  },
  {
    // SP 800-131A Rev. 2, section 9: "acceptable for all hash function applications". IR 8547,
    // section 2.1.3: no expected need to move away from these standards.
    classical: ['SHA-256'],
    words:
      /^Not deprecated by NIST — approved for all hash uses; no need to move from SHA-2 to SHA-3$/,
    parts: [
      { lead: 'Approved uses:', ...SP_800_131A },
      { lead: 'No move expected:', ...IR_8547 },
    ],
  },
  {
    // IR 8547, section 2.1.3 and the block cipher table; the FAQ: "Use 256-bit keys".
    classical: ['AES-128'],
    words:
      /^Not deprecated by NIST — security category 1; NIST does not expect to move away from AES in the PQC migration; CNSA 2\.0 requires AES-256 for national security systems$/,
    parts: [
      { lead: 'Source:', ...IR_8547 },
      { lead: 'For CNSA 2.0:', ...CNSA_FAQ },
    ],
  },
  {
    classical: ['AES-192', 'AES-256'],
    words:
      /^Not deprecated by NIST — security category [35]; NIST does not expect to move away from AES in the PQC migration$/,
    parts: [{ lead: 'Source:', ...IR_8547 }],
  },
  {
    // RFC 6151, section 2: "since MD5 must not be used for digital signatures". SP 800-52 Rev. 2,
    // page 20: "While MD5 is not a NIST-approved algorithm".
    classical: ['MD5'],
    words:
      /^Broken and not NIST-approved: must not be used for digital signatures; no transition date published$/,
    parts: [
      {
        lead: 'Signatures:',
        label: 'RFC 6151',
        url: 'https://www.rfc-editor.org/rfc/rfc6151.html',
      },
      {
        lead: 'Not approved:',
        label: 'NIST SP 800-52 Rev. 2',
        url: 'https://nvlpubs.nist.gov/nistpubs/specialpublications/nist.sp.800-52r2.pdf',
      },
    ],
  },
  {
    // SP 800-77 Rev. 1: "has never been a NIST-approved algorithm and shall not be used".
    classical: ['HMAC-MD5'],
    words: /^Never approved by NIST; must not be used$/,
    parts: [
      {
        lead: 'Source:',
        label: 'NIST SP 800-77 Rev. 1',
        url: 'https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-77r1.pdf',
      },
    ],
  },
  {
    // SP 800-131A Rev. 2, section 2: three-key TDEA.
    classical: ['3DES'],
    words: /^Encryption disallowed after 31 December 2023; decrypting old data still allowed$/,
    parts: [{ lead: 'Date set by', ...SP_800_131A }],
  },
  {
    // 70 FR 28907: "no longer provides the security that is needed to protect Federal government
    // information"; "withdrawn as of May 19, 2005".
    classical: ['DES'],
    words:
      /^Withdrawn 19 May 2005: no longer provides the security needed to protect US federal government information$/,
    parts: [
      {
        lead: 'Source:',
        label: 'US notice withdrawing DES (2005)',
        url: 'https://www.govinfo.gov/content/pkg/FR-2005-05-19/html/05-9945.htm',
      },
    ],
  },
]

/** The rule whose document carries exactly what a NIST row says, or null. */
export function symmetricDateRule(t: {
  classical: string
  region: string
  deprecationDate: string
}): DateRule | null {
  if (t.region !== 'NIST') return null
  const words = t.deprecationDate.trim()
  return (
    SYMMETRIC_DATE_RULES.find((r) => r.classical.includes(t.classical) && r.words.test(words)) ??
    null
  )
}
