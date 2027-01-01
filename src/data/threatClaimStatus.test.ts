// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import {
  claimsCheckedText,
  formatSourceCaveat,
  getSourceCaveat,
  lineageFor,
  secondSourceLines,
  SOURCE_CAVEAT_TEXT,
  sourceCaveatFor,
  sourceFactLines,
  sourceIdentityText,
  type ThreatClaimStatusFile,
} from './threatClaimStatus'

const FILE: ThreatClaimStatusFile = {
  version: 1,
  rows: {
    'T-SUP': { claims: { threat_description: { verdict: 'supported', decidedAt: '2026-09-16' } } },
    'T-UND': {
      claims: { threat_description: { verdict: 'undeterminable', decidedAt: '2026-09-16' } },
    },
    'T-CON': {
      claims: { threat_description: { verdict: 'contradicted', decidedAt: '2026-09-17' } },
    },
    // Only another claim decided — no verdict on the description.
    'T-OTHER': { claims: { crypto_at_risk: { verdict: 'undeterminable' } } },
  },
}

describe('threat source caveat', () => {
  it('no caveat when the description is supported by the cited source', () => {
    expect(sourceCaveatFor('T-SUP', FILE)).toBeNull()
  })

  it('caveat, with its date, when the verdict is undeterminable', () => {
    const c = sourceCaveatFor('T-UND', FILE)
    expect(c).toEqual({ text: SOURCE_CAVEAT_TEXT, checkedAt: '2026-09-16' })
    expect(formatSourceCaveat(c!)).toBe(`${SOURCE_CAVEAT_TEXT} (checked 16 Sep 2026)`)
  })

  it('"contradicted" gets exactly the same caveat — the page never says the source disagrees', () => {
    const c = sourceCaveatFor('T-CON', FILE)
    expect(c?.text).toBe(SOURCE_CAVEAT_TEXT)
    expect(formatSourceCaveat(c!)).not.toMatch(/contradict|disagree/i)
  })

  it('no caveat when the row, its description verdict, or the whole file is absent', () => {
    expect(sourceCaveatFor('T-MISSING', FILE)).toBeNull()
    expect(sourceCaveatFor('T-OTHER', FILE)).toBeNull()
    expect(sourceCaveatFor('T-UND', null)).toBeNull()
    expect(sourceCaveatFor('T-UND', {})).toBeNull()
  })

  it('the bundled lookup never throws, whether or not the file is present', () => {
    expect(getSourceCaveat('NO-SUCH-THREAT')).toBeNull()
  })
})

describe('approved second sources', () => {
  it('a second source stating the description replaces the caveat', () => {
    const second = [{ ref: 'RFC 7935', claims: ['threat_description'] }]
    expect(sourceCaveatFor('T-UND', FILE, second)).toBeNull()
  })

  it('a second source for other claims leaves the description caveat in place', () => {
    const second = [{ ref: 'RFC 6605', claims: ['crypto_at_risk'] }]
    expect(sourceCaveatFor('T-UND', FILE, second)?.text).toBe(SOURCE_CAVEAT_TEXT)
  })

  it('names exactly the claims each source was checked to state', () => {
    expect(
      secondSourceLines([
        { ref: 'RFC 6605', claims: ['crypto_at_risk'] },
        { ref: 'draft-x-00', claims: ['crypto_at_risk', 'pqc_replacement', 'threat_description'] },
        { ref: 'RFC 1', claims: ['not_a_claim'] },
      ])
    ).toEqual([
      { ref: 'RFC 6605', claims: 'the cryptography at risk', only: false },
      {
        ref: 'draft-x-00',
        claims: 'the cryptography at risk, the replacement and the threat description',
        only: false,
      },
    ])
    // What the cited document does not state has a line of its own.
    expect(
      secondSourceLines([
        { ref: 'X', claims: ['crypto_at_risk', 'pqc_replacement'], only: ['pqc_replacement'] },
      ])
    ).toEqual([
      { ref: 'X', claims: 'the replacement', only: true },
      { ref: 'X', claims: 'the cryptography at risk', only: false },
    ])
    expect(secondSourceLines(undefined)).toEqual([])
  })
})

describe('threat lineage — the Evidence panel (ruling R2)', () => {
  const LEDGER: ThreatClaimStatusFile = {
    rows: {
      'L-1': {
        claims: {
          main_source: { verdict: 'MATCH', decidedAt: '2026-09-24' },
          threat_description: { verdict: 'supported' },
          crypto_at_risk: { verdict: 'undeterminable' },
          pqc_replacement: { verdict: 'contradicted' },
          vetting_body: { verdict: 'FOUND' },
        },
      },
      'L-2': { claims: { main_source: { verdict: 'WEAK' } } },
    },
  }

  it('confirms the source only on MATCH, and counts the three reader-facing claims', () => {
    const l = lineageFor('L-1', LEDGER)
    expect(l).toEqual({
      sourceConfirmed: true,
      sourceCheckedAt: '2026-09-24',
      supported: 1,
      supportedElsewhere: 0,
      supportedBySecondReader: 0,
      unconfirmed: 2,
      notChecked: 0,
    })
    expect(sourceIdentityText(l)).toBe('We confirmed that the link opens the document named here.')
    expect(claimsCheckedText(l)).toBe(
      '3 claims checked against the source; 1 found there, 2 not found there (our own analysis).'
    )
  })

  it('never counts a claim found in another document as found in the cited one', () => {
    const ledger = (description: string): ThreatClaimStatusFile => ({
      rows: {
        E: {
          claims: {
            threat_description: { verdict: 'supported', basis: description },
            crypto_at_risk: { verdict: 'supported', basis: 'second-source' },
            pqc_replacement: { verdict: 'supported', basis: 'second-source' },
          },
        },
      },
    })
    expect(claimsCheckedText(lineageFor('E', ledger('second-source')))).toBe(
      '3 claims checked and found in the other documents named below.'
    )
    expect(claimsCheckedText(lineageFor('E', ledger('')))).toBe(
      '3 claims checked: 1 found in the source, 2 in the other documents named below.'
    )
    // The second document is the cited one: found in the source.
    expect(
      claimsCheckedText(lineageFor('E', ledger(''), ['crypto_at_risk', 'pqc_replacement']))
    ).toBe('3 claims checked against the source and found there.')
  })

  it('says when an AI second reader (the Codex claim check) confirmed a claim', () => {
    const l = lineageFor('C-1', {
      rows: {
        'C-1': {
          claims: {
            threat_description: { verdict: 'supported', basis: 'codex-review', codexLog: 'cx-1' },
            crypto_at_risk: { verdict: 'supported' },
            pqc_replacement: { verdict: 'undeterminable' },
          },
        },
      },
    })
    expect(l.supportedBySecondReader).toBe(1)
    expect(claimsCheckedText(l)).toBe(
      '3 claims checked against the source; 2 found there, 1 not found there (our own analysis). AI helped with the reading.'
    )
  })

  it('counts a claim with no verdict as not yet checked — "1 of 3", never "1 of 1" (ACC-3)', () => {
    const l = lineageFor('P-1', {
      rows: { 'P-1': { claims: { threat_description: { verdict: 'supported' } } } },
    })
    expect(l.notChecked).toBe(2)
    expect(claimsCheckedText(l)).toBe(
      '1 claim checked against the source and found there; 2 not checked yet.'
    )
  })

  it('"contradicted" counts as could-not-be-confirmed — never as a disagreement', () => {
    expect(claimsCheckedText(lineageFor('L-1', LEDGER))).not.toMatch(/contradict|disagree/i)
  })

  it('WEAK, an absent row, or an absent file → not yet confirmed, claims not yet checked', () => {
    for (const l of [
      lineageFor('L-2', LEDGER),
      lineageFor('NOPE', LEDGER),
      lineageFor('L-1', null),
    ]) {
      expect(sourceIdentityText(l)).toBe('The source document is not yet confirmed.')
      expect(claimsCheckedText(l)).toBe(
        'Its three main claims are not yet checked one by one against the source.'
      )
    }
  })

  it('no text it produces carries a percentage or a confidence number', () => {
    const l = lineageFor('L-1', LEDGER)
    for (const t of [sourceIdentityText(l), claimsCheckedText(l)]) {
      expect(t).not.toMatch(/%|confidence|accuracy/i)
    }
  })
})

describe('source facts — peer review and vetting body (ruling R2, adjusted)', () => {
  it('states each as a plain fact, only when the row has a value', () => {
    expect(
      sourceFactLines({ peerReviewed: 'partial', vettingBody: ['IETF', ' NIST '] }).map(
        (l) => l.text
      )
    ).toEqual(['Peer reviewed: in part', 'Reviewed or issued by: IETF; NIST'])
    expect(sourceFactLines({ peerReviewed: 'no' }).map((l) => l.text)).toEqual([
      'Peer reviewed: no',
    ])
    expect(sourceFactLines({})).toEqual([])
    expect(sourceFactLines({ vettingBody: [] })).toEqual([])
  })
})
