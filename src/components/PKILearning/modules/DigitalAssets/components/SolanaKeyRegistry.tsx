// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import React from 'react'
import { ExternalLink } from 'lucide-react'
import { REGISTRY_REV } from '../utils/draftRevisions'

const STEPS = [
  {
    label: 'Derive the backup keys',
    detail:
      'By default the wallet derives three key pairs from its own 32 B Ed25519 seed: ML-DSA-44 (always required), round-3 Falcon-512 and SLH-DSA-SHA2-128s. A quantum attacker can recover the signing scalar from the address, but not the seed behind it, because the scalar comes from a SHA-512 hash of the seed. Keys derived from the seed therefore stay secret.',
  },
  {
    label: 'Register one fingerprint',
    detail:
      'The wallet combines its post-quantum public keys into one 32 B Merkle root and stores it on-chain, signed with Ed25519. The chain never sees the keys themselves at this stage.',
  },
  {
    label: 'Protect the entry',
    detail:
      'Changing or deleting the entry also needs a signature from the registered ML-DSA-44 key, so a forged Ed25519 signature alone is not enough.',
  },
  {
    label: 'Recover, if Ed25519 breaks',
    detail:
      'The network would halt, return the registry to a chosen snapshot, and restart with validators that reject Ed25519 and accept a registered post-quantum key instead. The address and its funds stay in place. For a wallet that never registered, an attacker could register first, so only a snapshot from before the first forgery helps.',
  },
]

const FIT_ROWS = [
  { scheme: 'Falcon-512 (round 3)', bytes: 'up to 1,818 B', fit: 'Fits' },
  { scheme: 'ML-DSA-44', bytes: '3,901 B', fit: 'Fits, with 195 B left for everything else' },
  { scheme: 'SLH-DSA-SHA2-128s', bytes: '8,057 B', fit: 'Does not fit' },
]

/** The idea in three moments, before the mechanism. */
const MOMENTS = [
  {
    when: 'Today',
    what: 'The wallet creates backup post-quantum keys and records one short fingerprint of them on the blockchain. It proves the request is genuine with its normal Ed25519 signature, which still works.',
  },
  {
    when: 'If Ed25519 is broken',
    what: 'An attacker can now sign as any wallet, so an Ed25519 signature no longer proves ownership. The network would stop accepting it.',
  },
  {
    when: 'Recovery',
    what: 'The owner signs with a backup key. The network checks that key against the fingerprint recorded earlier. If they match, the owner keeps the same address and funds.',
  },
]

const LINKS = [
  { label: 'Registry code', href: 'https://github.com/solana-program/pq-key-registry' },
  {
    label: 'Registry protocol',
    href: `https://github.com/solana-program/pq-key-registry/blob/${REGISTRY_REV}/docs/PROTOCOL.md`,
  },
  {
    label: 'SIMD-0759',
    href: 'https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0759-typed-transaction-signers.md',
  },
]

export const SolanaKeyRegistry: React.FC = () => (
  <section data-section-id="solana-key-registry" className="glass-panel p-6 space-y-5 scroll-mt-20">
    <h2 className="type-section-title mb-3">Solana&apos;s Post-Quantum Key Registry</h2>
    <p className="text-sm text-foreground/80 leading-relaxed">
      <strong className="text-foreground">In short:</strong> a key registry is a public record on
      the blockchain where a wallet records, in advance, a fingerprint of its backup post-quantum
      keys. If today&apos;s signatures are ever broken, that record shows which backup keys belong
      to the real owner.
    </p>
    <p className="text-sm text-muted-foreground leading-relaxed">
      <strong className="text-foreground">Why Solana needs it.</strong> For an ordinary wallet, the
      Solana address <em>is</em> the Ed25519 public key. The owner cannot swap in a new key and keep
      the address. Once Ed25519 is broken, an attacker can produce the same signatures as the real
      owner, so a signature no longer shows who is who. This approach therefore needs the link
      between the address and its backup keys recorded before that happens.
    </p>
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="text-left p-2 font-semibold text-foreground">When</th>
            <th className="text-left p-2 font-semibold text-foreground">What happens</th>
          </tr>
        </thead>
        <tbody className="text-muted-foreground">
          {MOMENTS.map((m) => (
            <tr key={m.when} className="border-b border-border/50 align-top">
              <td className="p-2 font-medium text-foreground">{m.when}</td>
              <td className="p-2">{m.what}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    <div>
      <h3 className="type-block-title mb-2">How the Key Registry Works</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">
        The code for the recovery-key program is public. As of 22 December 2026 it calls itself a
        demo: it has not been audited and has no fixed program address. Its protocol text calls the
        first version frozen, yet a change merged on 21 December 2026 altered the key derivation and
        the registered value, so fingerprints made with the older code no longer match.
      </p>
    </div>

    <div className="space-y-3">
      {STEPS.map(({ label, detail }, i) => (
        <div key={label} className="flex items-start gap-3">
          <span className="w-6 h-6 rounded-full bg-success/20 text-success text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
            {i + 1}
          </span>
          <div>
            <p className="text-sm font-medium text-foreground">{label}</p>
            <p className="text-xs text-muted-foreground">{detail}</p>
          </div>
        </div>
      ))}
    </div>

    <div className="border-l-4 border-l-warning pl-3">
      <p className="text-xs text-muted-foreground leading-relaxed">
        <strong className="text-foreground">Registered is not the same as protected.</strong> The
        registry only records a commitment. It checks no post-quantum signature when a wallet
        registers, and Ed25519 keeps working until validators are changed. That validator change is
        not part of the registry, and no accepted proposal specifies it yet.
      </p>
    </div>

    <div>
      <h3 className="type-block-title mb-2">Will a recovery signature fit in a transaction?</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left p-2 font-semibold text-foreground">Scheme</th>
              <th className="text-right p-2 font-semibold text-foreground">
                Key, signature and proof
              </th>
              <th className="text-left p-2 font-semibold text-foreground">
                In a 4,096 B transaction
              </th>
            </tr>
          </thead>
          <tbody className="text-muted-foreground">
            {FIT_ROWS.map((r) => (
              <tr key={r.scheme} className="border-b border-border/50">
                <td className="p-2 font-medium text-foreground">{r.scheme}</td>
                <td className="p-2 text-right font-mono">{r.bytes}</td>
                <td className="p-2">{r.fit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground mt-2">
        SIMD-0742 (Draft) would raise the limit to 8,192 B. SLH-DSA-SHA2-128s would then leave only
        135 B, so the hash-based backup key needs a larger limit still. A newer draft, SIMD-0791,
        proposes 12,288 B.
      </p>
    </div>

    <div>
      <h3 className="type-block-title mb-2">Which wallets can register</h3>
      <ul className="text-xs text-muted-foreground space-y-1 list-disc pl-4">
        <li>
          <strong className="text-foreground">Wallets with a readable seed:</strong> the existing
          backup also covers the new keys.
        </li>
        <li>
          <strong className="text-foreground">Hardware and MPC wallets:</strong> they import keys
          made elsewhere, and the imported ML-DSA-44 key authorizes any change to the entry. Those
          keys need their own backup.
        </li>
        <li>
          <strong className="text-foreground">Program-derived addresses:</strong> they have no
          private key, so they cannot register. Each stays under the program that derives it, so
          protection depends on the wallets whose authority that program checks.
        </li>
      </ul>
    </div>

    <div>
      <h3 className="type-block-title mb-2">Three separate ideas</h3>
      <ul className="text-xs text-muted-foreground space-y-1 list-disc pl-4">
        <li>
          <strong className="text-foreground">Key registry:</strong> recover an existing address
          with keys registered in advance.
        </li>
        <li>
          <strong className="text-foreground">SIMD-0759:</strong> create new addresses that sign
          with ML-DSA-44 from the start. It is an early proposal (status: Idea) and does not migrate
          existing accounts.
        </li>
        <li>
          <strong className="text-foreground">Ed25519-PoKoS:</strong> prove ownership after a break,
          for any key whose 32 B secret seed the owner still has.
        </li>
      </ul>
    </div>

    <div className="flex flex-wrap gap-3">
      {LINKS.map((l) => (
        <a
          key={l.href}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
        >
          {l.label} <ExternalLink size={11} />
        </a>
      ))}
    </div>
    <SectionQuestions section="solana-key-registry" />
  </section>
)
