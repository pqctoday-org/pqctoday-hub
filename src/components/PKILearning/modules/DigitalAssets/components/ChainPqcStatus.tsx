// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import React from 'react'

type Match = 'Yes' | 'Partly' | 'No'

/** Where each post-quantum proposal stands, and whether it follows a published FIPS standard. */
const STATUS_ROWS: { proposal: string; status: string; match: Match; why: string }[] = [
  {
    proposal: 'Bitcoin: SHRINCS (BIP 363)',
    status: 'Draft',
    match: 'No',
    why: 'Combines a stateful path, where the signer must count its signatures, with a stateless path that needs no count. The stateless one uses SLH-DSA with parameters FIPS 205 does not allow.',
  },
  {
    proposal: 'Ethereum: leanSPHINCS',
    status: 'In the Ethereum Foundation plan; under audit',
    match: 'No',
    why: 'Based on SPHINCS+, but built differently and with another hash function.',
  },
  {
    proposal: 'Ethereum: Falcon (EIP-8052)',
    status: 'Draft',
    match: 'No',
    why: 'There is no published standard to follow: FIPS 206, for Falcon, is still planned. One of the two options also uses a hash function outside the NIST submission.',
  },
  {
    proposal: 'Solana: key registry',
    status: 'Unaudited demo',
    match: 'Partly',
    why: 'ML-DSA-44 and SLH-DSA-SHA2-128s use FIPS parameters. Its Falcon-512 is the older NIST submission, not a published standard.',
  },
  {
    proposal: 'Ethereum: ML-DSA (EIP-8051, EIP-8355)',
    status: 'Draft',
    match: 'Yes',
    why: 'Both accept standard FIPS 204 signatures made with an empty context string (an optional short label of up to 255 bytes that is signed together with the message). EIP-8051 takes 32-byte messages only.',
  },
  {
    proposal: 'Solana: ML-DSA-44 signers (SIMD-0759)',
    status: 'Early idea',
    match: 'Yes',
    why: 'Uses FIPS 204, with the signer address as the context string.',
  },
]

const MATCH_STYLE: Record<Match, string> = {
  Yes: 'bg-success/20 text-success',
  Partly: 'bg-warning/20 text-warning',

  No: 'bg-destructive/10 text-status-error',
}

const ACTIONS = [
  'Treat any blockchain post-quantum product as early. Expect formats and keys to change.',
  'Do not read “Falcon”, “SPHINCS+” or “SLH-DSA” on a product page as “FIPS”. Ask for the exact version and parameter set.',
  'Before buying a wallet, library or HSM for this, ask whether it can be updated when the chain and NIST finish.',
]

export const ChainPqcStatus: React.FC = () => (
  <section data-section-id="chain-pqc-status" className="glass-panel p-6 space-y-5 scroll-mt-20">
    <h2 className="type-section-title mb-3">
      Blockchain PQC Is Not Final, and Often Not FIPS-Compatible
    </h2>
    <div className="border-l-4 border-l-warning pl-3 space-y-2">
      <p className="text-base text-foreground leading-relaxed">
        <strong>Not final.</strong> The post-quantum signature proposals for Bitcoin, Ethereum and
        Solana below are drafts, plans or demos. None is finished.
      </p>
      <p className="text-base text-foreground leading-relaxed">
        <strong>Often not compatible.</strong> Several change the algorithm NIST chose. Software and
        hardware built for the FIPS version cannot be assumed to work with them.
      </p>
      <p className="text-base text-foreground leading-relaxed">
        <strong>NIST is not finished either.</strong> ML-DSA (FIPS 204) and SLH-DSA (FIPS 205) are
        published. FN-DSA, the planned standard based on Falcon (FIPS 206), is not. A Falcon product
        today may not match it.
      </p>
    </div>

    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="text-left p-2 font-semibold text-foreground">Proposal</th>
            <th className="text-left p-2 font-semibold text-foreground">Status</th>
            <th className="text-left p-2 font-semibold text-foreground">
              Follows a published FIPS standard?
            </th>
            <th className="text-left p-2 font-semibold text-foreground">Why</th>
          </tr>
        </thead>
        <tbody className="text-muted-foreground">
          {STATUS_ROWS.map((r) => (
            <tr key={r.proposal} className="border-b border-border/50 align-top">
              <td className="p-2 font-medium text-foreground">{r.proposal}</td>
              <td className="p-2">{r.status}</td>
              <td className="p-2">
                <span
                  className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${MATCH_STYLE[r.match]}`}
                >
                  {r.match}
                </span>
              </td>
              <td className="p-2">{r.why}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <p className="text-xs text-muted-foreground">
      Status as of 21 December 2026. Following a FIPS standard is not the same as being validated: a
      product still needs its own certificate.
    </p>

    <div>
      <h3 className="type-block-title mb-2">What to Do about It</h3>
      <ul className="text-sm text-muted-foreground space-y-1 list-disc pl-4">
        {ACTIONS.map((a) => (
          <li key={a}>{a}</li>
        ))}
      </ul>
    </div>

    <p className="text-sm text-muted-foreground">
      More detail:{' '}
      <a
        href="/learn/digital-assets?section=chain-scheme-variants"
        className="text-primary hover:underline"
      >
        what each version changes
      </a>{' '}
      and{' '}
      <a
        href="/learn/digital-assets?section=solana-key-registry"
        className="text-primary hover:underline"
      >
        how Solana&apos;s key registry works
      </a>
      .
    </p>
    <SectionQuestions section="chain-pqc-status" />
  </section>
)
