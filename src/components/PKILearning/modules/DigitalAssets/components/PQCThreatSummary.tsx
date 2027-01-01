// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { Link } from 'react-router'
import { ShieldAlert, ExternalLink, Bitcoin, Hexagon, Zap } from 'lucide-react'
import { CryptoTerm, CryptoTermsNote } from './CryptoTerm'

export const PQCThreatSummary: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Intro */}
      <div className="flex items-start gap-3">
        <ShieldAlert className="text-destructive mt-1 shrink-0" size={24} />
        <div>
          <h3 className="type-block-title mb-2">Why This Matters: Quantum Threats to Blockchain</h3>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Every cryptographic algorithm you used in this module — secp256k1 (ECDSA), Ed25519
            (EdDSA), and the elliptic curves underlying HD wallets — is vulnerable to{' '}
            <CryptoTerm term="shors" />. A sufficiently powerful quantum computer (
            <CryptoTerm term="qday" />) could derive private keys from public keys, breaking the
            security of all three blockchains.
          </p>
          <CryptoTermsNote terms={['shors', 'qday', 'hnfl']} />
        </div>
      </div>

      {/* Vulnerability Table */}
      <div className="glass-panel p-0 overflow-hidden">
        <div
          className="overflow-x-auto"
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- required by WCAG: a scrollable region with no focusable content is unreachable by keyboard; making a scrollable region focusable is axe's documented fix for `scrollable-region-focusable` (same pattern as VpnSimulationPanel.tsx).
          tabIndex={0}
          role="region"
          aria-label="Blockchain quantum vulnerability by chain"
        >
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left p-3 font-semibold text-foreground">Chain</th>
                <th className="text-left p-3 font-semibold text-foreground">Algorithm</th>
                <th className="text-left p-3 font-semibold text-foreground">Quantum Threat</th>
                <th className="text-left p-3 font-semibold text-foreground">Migration Status</th>
              </tr>
            </thead>
            <tbody className="text-muted-foreground">
              <tr className="border-b border-border/50">
                <td className="p-3 font-medium text-foreground">Bitcoin</td>
                <td className="p-3 font-mono text-xs">
                  secp256k1 ECDSA; Schnorr (BIP-340) for Taproot
                </td>
                <td className="p-3">
                  Shor's algorithm breaks ECDLP, and with it both ECDSA and Schnorr signatures.
                  Every early P2PK (pay to public key) output shows its public key on-chain.
                </td>
                <td className="p-3 space-y-1">
                  <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-warning/20 text-warning">
                    BIP-360 (P2MR) — Draft
                  </span>
                  <p className="text-xs text-muted-foreground">
                    New output type via soft fork; no post-quantum signature yet
                  </p>
                </td>
              </tr>
              <tr className="border-b border-border/50">
                <td className="p-3 font-medium text-foreground">Ethereum</td>
                <td className="p-3 font-mono text-xs">secp256k1 ECDSA + BLS12-381</td>
                <td className="p-3">
                  All ordinary accounts that have sent a transaction expose their public keys.
                  Validator BLS signatures also vulnerable.
                </td>
                <td className="p-3 space-y-1">
                  <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-accent/20 text-accent">
                    ERC-4337 + EIP-7702 — Active
                  </span>
                  <p className="text-xs text-muted-foreground">
                    Custom validation possible via smart accounts (prototype PQ verifiers; no
                    mainnet PQ precompile yet); Ethlabs targets the first half of 2027, and no
                    upgrade has a confirmed date
                  </p>
                </td>
              </tr>
              <tr>
                <td className="p-3 font-medium text-foreground">Solana</td>
                <td className="p-3 font-mono text-xs">Ed25519 EdDSA</td>
                <td className="p-3">
                  Shor&apos;s algorithm breaks Ed25519, and also the BLS12-381 signatures that
                  validators vote with. A keypair wallet's address is its public key, so it is
                  always exposed.
                </td>
                <td className="p-3 space-y-1">
                  <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-warning/20 text-warning">
                    Announced plan (Dec 2026)
                  </span>
                  <p className="text-xs text-muted-foreground">
                    Recovery-key native program targeted for Q1 2027; structural migration challenge
                    remains for keys without one
                  </p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* HNFL Callout */}
      <div className="glass-panel p-4 border-l-4 border-l-destructive">
        <h4 className="type-block-title mb-2 flex items-center gap-2">
          <CryptoTerm term="hnfl" /> Risk for Blockchains
        </h4>
        <p className="text-sm text-muted-foreground leading-relaxed">
          On-chain data is <strong className="text-foreground">immutable</strong> — unlike
          traditional systems where you can rotate keys, blockchain transaction history is
          permanent. Public keys exposed in past transactions remain harvestable indefinitely. When
          cryptographically relevant quantum computers arrive, every previously exposed public key
          becomes a target. This makes the HNFL threat particularly severe for blockchains: there is
          no retroactive fix for past data: a published public key stays public. Funds can be
          protected only by moving them or changing the protocol in time.
        </p>
        <p className="text-xs text-muted-foreground mt-2 italic">
          Source: Federal Reserve Board FEDS Paper 2025-093, September 2025 (authors&apos; views; it
          studies data privacy)
        </p>
      </div>

      {/* Active Migration Initiatives */}
      <div className="space-y-3">
        <h4 className="type-block-title flex items-center gap-2">
          <ShieldAlert size={16} className="text-primary" />
          Active PQC Protection Initiatives
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Bitcoin */}
          <div className="glass-panel p-4 space-y-2">
            <div className="flex items-center gap-2">
              <Bitcoin size={18} className="text-warning shrink-0" />
              <span className="type-block-title text-foreground">Bitcoin — BIP-360 (P2MR)</span>
            </div>
            <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-warning/20 text-warning">
              Draft
            </span>
            <p className="text-xs text-muted-foreground leading-relaxed">
              The proposal introduces a new SegWit v2 output type (
              <code className="font-mono">bc1z…</code>) that works like Taproot with the
              quantum-vulnerable key-spend path removed. Requires a soft fork. It contains no
              post-quantum signature: its authors say they intend to offer a separate proposal for
              that upon further research. SHRINCS, a draft hash-based signature scheme written for
              Bitcoin (48 B public key; 548–4,615 B stateful or 5,777 B stateless signatures), is
              one candidate.
            </p>
            <a
              href="https://github.com/bitcoin/bips/blob/master/bip-0360.mediawiki"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
            >
              View proposal <ExternalLink size={11} />
            </a>
          </div>

          {/* Ethereum */}
          <div className="glass-panel p-4 space-y-2">
            <div className="flex items-center gap-2">
              <Hexagon size={18} className="text-accent shrink-0" />
              <span className="type-block-title text-foreground">Ethereum — AA + EIP-7702</span>
            </div>
            <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-accent/20 text-accent">
              Active Research
            </span>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Two complementary paths: ERC-4337 Account Abstraction (live, algorithm-agnostic) lets
              smart-contract wallets deploy custom validation logic (including prototype PQ
              verifiers, though no PQ signature precompile is live on mainnet). EIP-7702 (Pectra)
              lets EOAs set persistent delegation code (active until replaced or cleared), though
              the underlying secp256k1 key retains authority. In the post-quantum plan at
              pq.ethereum.org (as of 30 December 2026), validators sign with hash-based XMSS in
              place of BLS on test networks, accounts would sign with the hash-based leanSPHINCS
              inside EIP-8141 frame transactions, and EIP-7851, a draft, would let accounts retire
              their ECDSA keys. Both account changes are scheduled for the Bogotá upgrade, which has
              no confirmed date. Hash-based leanDA commitments would replace KZG in later work that
              has no date yet.
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href="https://pq.ethereum.org/plan/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
              >
                EF PQ plan <ExternalLink size={11} />
              </a>
              <a
                href="https://ethresear.ch/t/tasklist-for-post-quantum-eth/21296"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
              >
                EF PQC tasklist <ExternalLink size={11} />
              </a>
              <a
                href="https://ethereum.org/roadmap/future-proofing/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
              >
                Roadmap <ExternalLink size={11} />
              </a>
              <a
                href="https://ethereum.org/roadmap/security/quantum-resistance/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
              >
                Quantum resistance <ExternalLink size={11} />
              </a>
            </div>
          </div>

          {/* Solana */}
          <div className="glass-panel p-4 space-y-2">
            <div className="flex items-center gap-2">
              <Zap size={18} className="text-success shrink-0" />
              <span className="type-block-title text-foreground">Solana — Recovery Keys</span>
            </div>
            <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-success/20 text-success">
              Announced Plan
            </span>
            <p className="text-xs text-muted-foreground leading-relaxed">
              The core challenge is structural: Solana addresses <em>are</em> Ed25519 public keys —
              there is no hash layer to hide behind. The Solana Foundation&apos;s plan (3 December
              2026, sped up on 17 December) targets February 2027 for ML-DSA-44 signatures on
              mainnet and for a first layer of post-quantum consensus safety (SIMD-0772, a draft).
              It also includes a native program where holders pre-register recovery keys under
              Falcon-512, ML-DSA-44 or SLH-DSA-128s, and Ed25519-PoKoS, a zero-knowledge proof of
              ownership for seed-derived keys that stays usable after a curve break. Quantumglow, a
              hash-based consensus upgrade replacing BLS12-381, is targeted for the end of 2027. An
              earlier Falcon syscall proposal, SIMD-0461, was closed by its author on 2026-06-17.
              The recovery-key code is public but is still an unaudited demo; the PQC Defense
              workshop step shows how it works.
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href="https://solana.com/news/solana-is-going-post-quantum"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
              >
                Solana Foundation plan <ExternalLink size={11} />
              </a>
              <a
                href="https://github.com/solana-foundation/solana-improvement-documents"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
              >
                SIMD repository <ExternalLink size={11} />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Explore Further */}
      <div className="flex flex-wrap justify-center gap-3">
        <Link
          to="/threats?industry=Cryptocurrency%20%2F%20Blockchain"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border hover:bg-muted/50 text-sm font-medium text-foreground transition-colors"
        >
          <ExternalLink size={16} />
          Explore Full Quantum Threat Dashboard
        </Link>
        <Link
          to="/learn/quantum-threats"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border hover:bg-muted/50 text-sm font-medium text-foreground transition-colors"
        >
          <ExternalLink size={16} />
          Quantum Threats Module — understand how quantum computers break cryptography
        </Link>
      </div>
    </div>
  )
}
