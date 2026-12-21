// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { SHRINCS_REV, LEAN_SPHINCS_REV, REGISTRY_REV } from '../utils/draftRevisions'
import { ExternalLink } from 'lucide-react'

/** Falcon family: what each proposal keeps and what it changes. */
const FALCON_ROWS = [
  {
    name: 'Falcon round 3 (v1.2)',
    where: 'The NIST submission',
    differs:
      'The common starting point. Signing adds a fresh 40 B random salt and hashes with SHAKE256.',
  },
  {
    name: 'FN-DSA (planned FIPS 206)',
    where: 'NIST, not published',
    differs:
      'NIST previewed changes in September 2025, all provisional: randomised signing only, the public key hashed into the signed message, a different public key encoding, extra signature checks, and no export of key generation seeds.',
  },
  {
    name: 'Falcon-512 round 3',
    where: 'Solana key registry',
    differs:
      'Fixed to round 3. By default, keys are regenerated from a seed derived from the wallet. The final FIPS 206 scheme would get its own numbers.',
  },
  {
    name: 'Deterministic Falcon-1024',
    where: 'Algorand',
    differs:
      'Same keys, larger parameter set. A fixed, versioned salt replaces the random one, and the internal signing choices are computed from the key and message, so the same message gives the same signature. The planned FN-DSA would not allow this.',
  },
  {
    name: 'Falcon-512, two hash options',
    where: 'Ethereum EIP-8052 (Draft)',
    differs:
      'One option hashes with SHAKE256 as in the NIST submission. The other uses a Keccak-256 generator, which is cheaper in the EVM but gives signatures a standard Falcon verifier rejects.',
  },
]

/** SPHINCS+ family: FIPS 205 notation (h, d, a, k, w). */
const SPHINCS_ROWS = [
  {
    name: 'SLH-DSA-SHA2-128s',
    where: 'FIPS 205; Solana key registry',
    params: 'h=63, d=7, a=12, k=14, w=16',
    limit: '2^64',
    pk: '32 B',
    sig: '7,856 B',
  },
  {
    name: 'SLH-DSA-SHA2-128-24',
    where: 'NIST SP 800-230 (draft)',
    params: 'h=22, d=1, a=24, k=6, w=4',
    limit: '2^24',
    pk: '32 B',
    sig: '3,856 B',
  },
  {
    name: 'SHRINCS, stateless path',
    where: 'Bitcoin draft',
    params: 'h=45, d=5, a=13, k=10, w=16',
    limit: '2^40',
    pk: '48 B',
    sig: '5,777 B',
  },
  {
    name: 'leanSPHINCS',
    where: 'Ethereum plan',
    params: 'h=30 (20+5+5), d=3, a=10, k=17, w=16',
    limit: '130,687 requests (33,981,680 for automated signers)',
    pk: '40 B',
    sig: '6,772 B',
  },
]

/** What each choice means for a library or HSM built to the published standards. */
const COMPATIBILITY_ROWS = [
  {
    proposal: 'ML-DSA-44 on Solana (SIMD-0759)',
    support: 'Standard scheme',
    detail:
      'Uses FIPS 204 as published, but the signer address must be passed as the context string. PKCS#11 v3.2 and OpenSSL can do this; products that allow only an empty context cannot. Some key management services also leave out ML-DSA-44.',
  },
  {
    proposal: 'ML-DSA on Ethereum (EIP-8051, EIP-8355)',
    support: 'Standard scheme',
    detail:
      'Both take FIPS 204 keys and signatures, with an empty context string only. EIP-8051 covers ML-DSA-65 and ML-DSA-87 and a 32 B message; EIP-8355 covers all three sets and any message length.',
  },
  {
    proposal: 'Solana key registry',
    support: 'Partly',
    detail:
      'ML-DSA-44 and SLH-DSA-SHA2-128s are standard, and an HSM can keep the private keys while the wallet registers the public ones. Every wallet must include an ML-DSA-44 key, so an HSM without that set cannot hold all the keys on its own. Round-3 Falcon has no PKCS#11 v3.2 mechanism. The default derivation from the wallet seed does not meet the FIPS 204 rule that the key generation seed is fresh output of an approved random generator.',
  },
  {
    proposal: 'Falcon with Keccak (EIP-8052), deterministic Falcon (Algorand)',
    support: 'Needs its own code',
    detail:
      'Each needs a signer written for that variant. Support for FN-DSA, once published, would not add either one.',
  },
  {
    proposal: 'SHRINCS',
    support: 'Needs its own code',
    detail:
      'The stateless path can reuse an SLH-DSA implementation only if it accepts custom parameters. The stateful path also needs a signature counter that is never restored from a backup.',
  },
  {
    proposal: 'leanSPHINCS',
    support: 'Needs its own code',
    detail:
      'A separate construction, still under audit. Its authors say not to use it in production.',
  },
]

const SUPPORT_STYLE: Record<string, string> = {
  'Standard scheme': 'bg-success/20 text-success',
  Partly: 'bg-warning/20 text-warning',
  'Needs its own code': 'bg-destructive/10 text-status-error',
}

const VENDOR_QUESTIONS = [
  'Which exact parameter sets does the product support, and which of those does its certificate cover?',
  'Can it sign and verify with a non-empty context string?',
  'For Falcon: is it round 3 or FN-DSA, and what happens to existing keys when FIPS 206 is published?',
  'Can firmware be updated to add a scheme, and does the update keep the certification?',
]

const SOURCES = [
  {
    label: 'NIST FIPS 206 status talk (2025)',
    href: 'https://csrc.nist.gov/presentations/2025/fips-206-fn-dsa-falcon',
  },
  { label: 'FIPS 205', href: 'https://csrc.nist.gov/pubs/fips/205/final' },
  { label: 'SP 800-230 draft', href: 'https://csrc.nist.gov/pubs/sp/800/230/ipd' },
  {
    label: 'Solana registry protocol',
    href: `https://github.com/solana-program/pq-key-registry/blob/${REGISTRY_REV}/docs/PROTOCOL.md`,
  },
  { label: 'EIP-8052', href: 'https://eips.ethereum.org/EIPS/eip-8052' },
  {
    label: 'SHRINCS draft (BIP 363)',
    href: `https://github.com/SHRINCS/shrincs-bip/blob/${SHRINCS_REV}/SHRINCS.md`,
  },
  {
    label: 'leanSPHINCS',
    href: `https://github.com/ethereum/lean-sphincs/tree/${LEAN_SPHINCS_REV}`,
  },
  {
    label: 'PKCS#11 v3.2 header',
    href: 'https://github.com/oasis-tcs/pkcs11/blob/master/published/3-02/pkcs11t.h',
  },
]

export const SchemeVariants: React.FC = () => (
  <section
    data-section-id="chain-scheme-variants"
    className="glass-panel p-6 space-y-5 scroll-mt-20"
  >
    <h2 className="type-section-title mb-3">Chain Schemes vs. NIST Standards</h2>
    <p className="text-sm text-muted-foreground leading-relaxed">
      Many chain proposals build on Falcon or SPHINCS+, two families NIST selected, but not always
      on the version NIST standardised. They change parameters or details to save space or
      verification cost, and that decides whether existing libraries and hardware can be used.
      Figures are as of 21 December 2026, and the drafts still change.
    </p>

    <div>
      <h3 className="type-block-title mb-2">Falcon: the Details Change</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left p-2 font-semibold text-foreground">Version</th>
              <th className="text-left p-2 font-semibold text-foreground">Where</th>
              <th className="text-left p-2 font-semibold text-foreground">What is different</th>
            </tr>
          </thead>
          <tbody className="text-muted-foreground">
            {FALCON_ROWS.map((r) => (
              <tr key={r.name} className="border-b border-border/50 align-top">
                <td className="p-2 font-medium text-foreground">{r.name}</td>
                <td className="p-2">{r.where}</td>
                <td className="p-2">{r.differs}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>

    <div>
      <h3 className="type-block-title mb-2">SPHINCS+: the Parameters Change</h3>
      <p className="text-xs text-muted-foreground mb-2">
        A signature is a stack of <span className="font-mono">d</span> tree layers of total height{' '}
        <span className="font-mono">h</span>, plus <span className="font-mono">k</span> small trees
        of height <span className="font-mono">a</span>; <span className="font-mono">w</span> sets
        the length of the hash chains. A lower limit on signatures per key allows a smaller
        signature.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left p-2 font-semibold text-foreground">Version</th>
              <th className="text-left p-2 font-semibold text-foreground">Where</th>
              <th className="text-left p-2 font-semibold text-foreground">Parameters</th>
              <th className="text-left p-2 font-semibold text-foreground">Signing limit per key</th>
              <th className="text-right p-2 font-semibold text-foreground">Public key</th>
              <th className="text-right p-2 font-semibold text-foreground">Signature</th>
            </tr>
          </thead>
          <tbody className="text-muted-foreground">
            {SPHINCS_ROWS.map((r) => (
              <tr key={r.name} className="border-b border-border/50 align-top">
                <td className="p-2 font-medium text-foreground">{r.name}</td>
                <td className="p-2">{r.where}</td>
                <td className="p-2 font-mono">{r.params}</td>
                <td className="p-2">{r.limit}</td>
                <td className="p-2 text-right font-mono">{r.pk}</td>
                <td className="p-2 text-right font-mono">{r.sig}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground mt-2">
        The stateless path of SHRINCS uses the FIPS 205 algorithms with other parameters, inside a
        thin wrapper with its own 48 B public key. SHRINCS also has a separate stateful path with
        smaller signatures. leanSPHINCS also changes the construction: it uses WOTS+C one-time
        signatures and Keccak-256, so a FIPS 205 verifier cannot check its signatures even with the
        parameters adjusted.
      </p>
    </div>

    <div className="border-l-4 border-l-warning pl-3">
      <p className="text-sm text-muted-foreground leading-relaxed">
        <strong className="text-foreground">Why it matters.</strong> For compatibility and
        validation, a changed parameter set is a different scheme. FIPS 205 approves only the 12
        parameter sets it lists. PKCS#11 v3.2, OpenSSL and NIST&apos;s validation tests cover the
        same 12, so &ldquo;supports SLH-DSA&rdquo; does not mean support for SHRINCS, leanSPHINCS or
        the draft SP 800-230 sets. PKCS#11 v3.2 defines no Falcon or FN-DSA mechanism at all.
      </p>
    </div>

    <div>
      <h3 className="type-block-title mb-2">Will Existing Libraries and Hardware Work?</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left p-2 font-semibold text-foreground">Proposal</th>
              <th className="text-left p-2 font-semibold text-foreground">Existing support</th>
              <th className="text-left p-2 font-semibold text-foreground">What to check</th>
            </tr>
          </thead>
          <tbody className="text-muted-foreground">
            {COMPATIBILITY_ROWS.map((r) => (
              <tr key={r.proposal} className="border-b border-border/50 align-top">
                <td className="p-2 font-medium text-foreground">{r.proposal}</td>
                <td className="p-2">
                  <span
                    className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${SUPPORT_STYLE[r.support]}`}
                  >
                    {r.support}
                  </span>
                </td>
                <td className="p-2">{r.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>

    <div>
      <h3 className="type-block-title mb-2">What to Ask a Library or HSM Vendor</h3>
      <ul className="text-xs text-muted-foreground space-y-1 list-disc pl-4">
        {VENDOR_QUESTIONS.map((q) => (
          <li key={q}>{q}</li>
        ))}
      </ul>
    </div>

    <div className="flex flex-wrap gap-3">
      {SOURCES.map((s) => (
        <a
          key={s.href}
          href={s.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
        >
          {s.label} <ExternalLink size={11} />
        </a>
      ))}
    </div>
  </section>
)
