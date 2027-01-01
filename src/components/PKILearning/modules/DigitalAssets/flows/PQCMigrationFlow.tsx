// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState } from 'react'
import {
  ShieldAlert,
  Bitcoin,
  Hexagon,
  Zap,
  FlaskConical,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  ArrowRight,
} from 'lucide-react'
import { PQCLiveComparisonFlow } from './PQCLiveComparisonFlow'
import { SHRINCS_REV } from '../utils/draftRevisions'
import { KatValidationPanel } from '@/components/shared/KatValidationPanel'
import type { KatTestSpec } from '@/utils/katRunner'
import { Button } from '@/components/ui/button'
import { RoleButton } from '@/components/grammar'

const DIGITAL_ASSETS_KAT_SPECS: KatTestSpec[] = [
  {
    id: 'da-txn-sigver',
    useCase: 'Quantum-safe transaction signing',
    standard: 'NIST FIPS 204 (ACVP)',
    referenceUrl:
      'https://github.com/usnistgov/ACVP-Server/tree/master/gen-val/json-files/ML-DSA-sigGen-FIPS204',
    kind: { type: 'mldsa-sigver', variant: 65 },
  },
  {
    id: 'da-multisig-sigver',
    useCase: 'High-value custodial multi-sig',
    standard: 'NIST FIPS 204 (ACVP)',
    referenceUrl:
      'https://github.com/usnistgov/ACVP-Server/tree/master/gen-val/json-files/ML-DSA-sigGen-FIPS204',
    kind: { type: 'mldsa-sigver', variant: 87 },
  },
  {
    id: 'da-bip39-pbkdf2',
    useCase: 'BIP-39 mnemonic key derivation (PBKDF2)',
    standard: 'BIP-39 + NIST SP 800-132',
    referenceUrl: 'https://csrc.nist.gov/pubs/sp/800/132/final',
    kind: { type: 'pbkdf2-derive', prf: 'SHA-512' },
  },
]

interface PQCMigrationFlowProps {
  onBack?: () => void
  onComplete?: () => void
}

const PARTS = [
  {
    id: 'vulnerability-landscape',
    title: 'Part 1: Vulnerability Landscape',
    shortTitle: 'Threat Impact',
    icon: ShieldAlert,
  },
  {
    id: 'bitcoin-p2qrh',
    title: 'Part 2: Bitcoin — BIP-360 (P2MR)',
    shortTitle: 'Bitcoin P2MR',
    icon: Bitcoin,
  },
  {
    id: 'ethereum-pqc',
    title: 'Part 3: Ethereum — Two Paths to PQC',
    shortTitle: 'Ethereum AA',
    icon: Hexagon,
  },
  {
    id: 'solana-hard-problem',
    title: 'Part 4: Solana — The Hard Problem',
    shortTitle: 'Solana Plan',
    icon: Zap,
  },
  {
    id: 'live-comparison',
    title: 'Part 5: Try It Live',
    shortTitle: 'Live Demo',
    icon: FlaskConical,
  },
]

const VulnerabilityLandscape: React.FC = () => (
  <div className="space-y-6">
    <div className="border-l-4 border-l-warning pl-3">
      <p className="text-sm text-foreground leading-relaxed">
        <strong>Before you start:</strong> the post-quantum proposals in this workshop are not
        final, and several are not compatible with the FIPS versions of the same algorithms.{' '}
        <a
          href="/learn/digital-assets?section=chain-pqc-status"
          className="text-primary hover:underline"
        >
          See the status of each one
        </a>
        .
      </p>
    </div>

    <p className="text-muted-foreground text-sm leading-relaxed">
      All three major blockchains face the same fundamental threat: Shor&apos;s algorithm running on
      a cryptographically relevant quantum computer (CRQC) can derive a private key from any exposed
      elliptic curve public key in polynomial time. The impact differs in scale and structural
      recoverability.
    </p>

    {/* Per-chain impact table */}
    <div className="glass-panel p-0 overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/30">
            <th className="text-left p-3 font-semibold text-foreground">Chain</th>
            <th className="text-left p-3 font-semibold text-foreground">Key Exposure</th>
            <th className="text-left p-3 font-semibold text-foreground">Est. Value at Risk</th>
            <th className="text-left p-3 font-semibold text-foreground">
              How long keys stay exposed
            </th>
            <th className="text-left p-3 font-semibold text-foreground">Migration Complexity</th>
          </tr>
        </thead>
        <tbody className="text-muted-foreground">
          <tr className="border-b border-border/50">
            <td className="p-3 font-medium text-foreground">Bitcoin</td>
            <td className="p-3 text-xs">
              P2PK and Taproot (P2TR) outputs (always exposed); reused P2PKH addresses
            </td>
            <td className="p-3 font-medium text-status-warning">
              About 6.9 million BTC, a third of supply (Project Eleven, Feb 2026)
            </td>
            <td className="p-3 text-xs">Permanent — transaction history is immutable</td>
            <td className="p-3">
              <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-destructive/10 text-status-error">
                High
              </span>
              <p className="text-xs mt-1">Soft fork required; legacy UTXOs remain vulnerable</p>
            </td>
          </tr>
          <tr className="border-b border-border/50">
            <td className="p-3 font-medium text-foreground">Ethereum</td>
            <td className="p-3 text-xs">
              Every ordinary account that has sent a transaction: its public key can be recovered
              from the ECDSA signature
            </td>
            <td className="p-3 font-medium text-status-warning">
              ETH and tokens in every account that has sent a transaction
            </td>
            <td className="p-3 text-xs">Permanent — transaction history is immutable</td>
            <td className="p-3">
              <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-warning/20 text-warning">
                Medium
              </span>
              <p className="text-xs mt-1">
                Custom validation via smart accounts (prototype PQ verifiers; no mainnet PQ
                precompile yet); no hard fork needed for early adopters
              </p>
            </td>
          </tr>
          <tr>
            <td className="p-3 font-medium text-foreground">Solana</td>
            <td className="p-3 text-xs">
              Every keypair wallet: the Ed25519 public key IS the address, exposed from first use
            </td>
            <td className="p-3 font-medium text-status-warning">All SOL + SPL tokens</td>
            <td className="p-3 text-xs">Permanent — and unavoidable by design</td>
            <td className="p-3">
              <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-destructive/10 text-status-error">
                Very High
              </span>
              <p className="text-xs mt-1">
                Address = pubkey; announced plan: pre-registered post-quantum recovery keys (target
                Q1 2027)
              </p>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    {/* HNFL callout */}
    <div className="glass-panel p-4 border-l-4 border-l-destructive">
      <h4 className="type-block-title mb-2">Why Blockchain HNFL is Uniquely Severe</h4>
      <p className="text-sm text-muted-foreground leading-relaxed">
        Traditional systems can rotate keys and revoke certificates. Blockchain transaction records
        are <strong className="text-foreground">immutable and public</strong> — any public key ever
        used in a transaction is permanently harvestable. There is no retroactive remediation; funds
        must be moved to quantum-safe addresses <em>before</em> a CRQC arrives. Every day without a
        migration path is another day of increasing HNFL exposure.
      </p>
    </div>

    {/* Signature size preview */}
    <div className="glass-panel p-4">
      <h4 className="type-block-title mb-3">Why Migration Is Non-Trivial: Size Overhead</h4>
      <p className="text-xs text-muted-foreground mb-3">
        Post-quantum signatures are significantly larger than elliptic curve signatures. This
        directly increases transaction fees and block space requirements. On Bitcoin these sizes
        apply to a future post-quantum signature scheme; BIP-360 itself does not include one. Some
        chains propose changed versions of these schemes: see &ldquo;FIPS Standards vs. Blockchain
        Versions&rdquo; in the Learn tab.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left p-2 font-semibold text-foreground">Algorithm</th>
              <th className="text-right p-2 font-semibold text-foreground">Public Key</th>
              <th className="text-right p-2 font-semibold text-foreground">Signature</th>
              <th className="text-right p-2 font-semibold text-foreground">Size vs secp256k1</th>
            </tr>
          </thead>
          <tbody className="text-muted-foreground">
            <tr className="border-b border-border/50">
              <td className="p-2 font-medium text-foreground">secp256k1 (current)</td>
              <td className="p-2 text-right font-mono">33 B</td>
              <td className="p-2 text-right font-mono">72 B</td>
              <td className="p-2 text-right text-muted-foreground">baseline</td>
            </tr>
            <tr className="border-b border-border/50">
              <td className="p-2 font-medium text-foreground">FN-DSA-512</td>
              <td className="p-2 text-right font-mono">897 B</td>
              <td className="p-2 text-right font-mono">~666 B</td>
              <td className="p-2 text-right">
                <span className="text-status-warning font-medium">~9× larger</span>
              </td>
            </tr>
            <tr>
              <td className="p-2 font-medium text-foreground">ML-DSA-65</td>
              <td className="p-2 text-right font-mono">1952 B</td>
              <td className="p-2 text-right font-mono">3309 B</td>
              <td className="p-2 text-right">
                <span className="text-destructive font-medium">~46× larger</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
)

const BitcoinP2QRH: React.FC = () => (
  <div className="space-y-6">
    <div className="flex items-start gap-3">
      <Bitcoin size={24} className="text-warning mt-1 shrink-0" />
      <div>
        <h3 className="type-block-title mb-1">BIP-360: Pay-to-Merkle-Root (P2MR)</h3>
        <p className="text-sm text-muted-foreground">
          A draft BIP by Hunter Beast, Ethan Heilman and Isabel Foxen Duke (number assigned
          2024-12-18). A proposed soft fork that adds a new native SegWit output type, working like
          Taproot with the elliptic curve key-spend path removed. It contains no post-quantum
          signature scheme.
        </p>
      </div>
    </div>

    {/* How it works */}
    <div className="glass-panel p-4">
      <h4 className="type-block-title mb-3">How P2MR Works</h4>
      <div className="space-y-3">
        <div className="flex items-start gap-3">
          <span className="w-6 h-6 rounded-full bg-warning/20 text-warning text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
            1
          </span>
          <div>
            <p className="text-sm font-medium text-foreground">Commit to a script tree</p>
            <p className="text-xs text-muted-foreground">
              Build a script tree as in Taproot (BIP-341). The output commits to the 32 B Merkle
              root of that tree and, unlike Taproot, to no internal public key.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <span className="w-6 h-6 rounded-full bg-warning/20 text-warning text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
            2
          </span>
          <div>
            <p className="text-sm font-medium text-foreground">Remove the key-path spend</p>
            <p className="text-xs text-muted-foreground">
              A Taproot output can be spent with just a Schnorr signature (the key path). P2MR drops
              that path, so every spend is a script-path spend that reveals a leaf script and a
              control block.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <span className="w-6 h-6 rounded-full bg-warning/20 text-warning text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
            3
          </span>
          <div>
            <p className="text-sm font-medium text-foreground">
              New address type: <code className="font-mono text-warning">bc1z…</code> (SegWit v2)
            </p>
            <p className="text-xs text-muted-foreground">
              Bech32m encoding with SegWit version 2. Distinguishable from current SegWit v0 (
              <code className="font-mono">bc1q…</code>) and Taproot v1 (
              <code className="font-mono">bc1p…</code>) addresses.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <span className="w-6 h-6 rounded-full bg-warning/20 text-warning text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
            4
          </span>
          <div>
            <p className="text-sm font-medium text-foreground">
              Spending reveals a leaf script, not a PQC signature
            </p>
            <p className="text-xs text-muted-foreground">
              The witness carries the chosen leaf script, its input stack and the control block.
              Existing tapscript programs can be used in P2MR outputs mostly without modification,
              so P2MR on its own does not change which signature scheme is used.
            </p>
          </div>
        </div>
      </div>
    </div>

    {/* Comparison with P2TR */}
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div className="glass-panel p-4">
        <h4 className="type-block-title mb-2">P2TR (Current Taproot)</h4>
        <ul className="text-xs text-muted-foreground space-y-1">
          <li className="flex items-start gap-1.5">
            <span className="text-status-success mt-0.5">✓</span> Small key-path spend (32 B pubkey)
          </li>
          <li className="flex items-start gap-1.5">
            <span className="text-status-success mt-0.5">✓</span> Tapscript flexibility
          </li>
          <li className="flex items-start gap-1.5">
            <span className="text-destructive mt-0.5">✗</span> Key-path exposes x-only pubkey
            directly
          </li>
          <li className="flex items-start gap-1.5">
            <span className="text-destructive mt-0.5">✗</span> secp256k1 vulnerable to Shor&apos;s
          </li>
        </ul>
      </div>
      <div className="glass-panel p-4">
        <h4 className="type-block-title mb-2">P2MR (Proposed BIP-360)</h4>
        <ul className="text-xs text-muted-foreground space-y-1">
          <li className="flex items-start gap-1.5">
            <span className="text-status-success mt-0.5">✓</span> Removes quantum-vulnerable
            key-spend path
          </li>
          <li className="flex items-start gap-1.5">
            <span className="text-status-success mt-0.5">✓</span> Resists long-exposure attacks,
            provided public keys are not reused
          </li>
          <li className="flex items-start gap-1.5">
            <span className="text-status-success mt-0.5">✓</span> Soft fork — backwards compatible
          </li>
          <li className="flex items-start gap-1.5">
            <span className="text-destructive mt-0.5">✗</span> No post-quantum signature of its own:
            does not by itself stop short-exposure attacks on keys revealed in the mempool
          </li>
          <li className="flex items-start gap-1.5">
            <span className="text-status-warning mt-0.5">~</span> Witness is always larger than a
            Taproot key-path spend (135 vs 66 B in the BIP&apos;s depth-1 example)
          </li>
        </ul>
      </div>
    </div>

    {/* Status */}
    <div className="glass-panel p-4 border-l-4 border-l-warning">
      <h4 className="type-block-title mb-2">Current Status</h4>
      <p className="text-sm text-muted-foreground leading-relaxed">
        BIP-360 is in <strong className="text-foreground">Draft</strong> status. Bitcoin&apos;s
        conservative upgrade process (demonstrated by the multi-year SegWit and Taproot activations)
        means timeline to mainnet activation is uncertain. The proposal has changed substantially:
        earlier drafts were titled P2QRH and included post-quantum signature algorithms, then were
        renamed P2TSH (2025-09-17) and P2MR (2026-02-10), and moved from SegWit version 3 to version
        2 (2025-07-20). Descriptions of the earlier P2QRH design are out of date.
      </p>
      <p className="text-sm text-muted-foreground leading-relaxed mt-2">
        <strong className="text-foreground">
          Post-quantum signatures are a separate proposal.
        </strong>{' '}
        The BIP&apos;s authors say they intend to offer one upon further research. The BIP names
        ML-DSA and SLH-DSA only as examples that should be scrutinized before use, and says its
        authors are still researching options. The sizes in the live demo apply to such a future
        signature scheme, not to P2MR itself.
      </p>
      <p className="text-sm text-muted-foreground leading-relaxed mt-2">
        <strong className="text-foreground">Coins that are already exposed</strong> are the subject
        of another draft, BIP-361 (Draft, February 2026). It would first stop new payments to
        quantum-vulnerable addresses, then allow ECDSA and Schnorr spends only together with a
        quantum-safe rescue proof, for example a proof that the owner knows the wallet seed. The
        draft does not yet specify that proof.
      </p>
      <a
        href="https://github.com/bitcoin/bips/blob/master/bip-0360.mediawiki"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-2"
      >
        Read BIP-360 <ExternalLink size={11} />
      </a>
    </div>

    {/* Candidate PQ signature scheme: SHRINCS */}
    <div className="glass-panel p-4">
      <h4 className="type-block-title mb-2">A Candidate Signature Scheme: SHRINCS (Draft)</h4>
      <p className="text-sm text-muted-foreground leading-relaxed">
        SHRINCS (&ldquo;Shrunken SPHINCS&rdquo;) is a draft specification of a compact hash-based
        signature scheme written for use in Bitcoin transaction authorization. It was given the
        number BIP 363 on 15 December 2026. It combines two parts under one 48 B public key: a small{' '}
        <em>stateful</em> signature built from a tree of one-time signatures, and a{' '}
        <em>stateless</em> fallback that is SLH-DSA (FIPS 205) with a non-standard parameter set.
        Its security target is NIST category 1, and it uses only SHA-256.
      </p>
      <div className="overflow-x-auto mt-3">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left p-2 font-semibold text-foreground">SHRINCS path</th>
              <th className="text-right p-2 font-semibold text-foreground">Signature</th>
              <th className="text-left p-2 font-semibold text-foreground">When it is used</th>
            </tr>
          </thead>
          <tbody className="text-muted-foreground">
            <tr className="border-b border-border/50">
              <td className="p-2 font-medium text-foreground">Stateful</td>
              <td className="p-2 text-right font-mono">548–4,615 B</td>
              <td className="p-2">
                While the signer still holds a trusted counter of the one-time keys it has used
              </td>
            </tr>
            <tr>
              <td className="p-2 font-medium text-foreground">Stateless (SLH-DSA)</td>
              <td className="p-2 text-right font-mono">5,777 B</td>
              <td className="p-2">
                When that state is lost or uncertain: up to 2<sup>40</sup> signatures per key
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed mt-3">
        The stateless signature is 26% smaller than SLH-DSA-SHA2-128s (7,856 B) because it allows 2
        <sup>40</sup> signatures per key instead of 2<sup>64</sup>. The draft says an implementation
        must refuse stateful signing if its counter is lost, corrupted or uncertain, so a wallet
        restored from backup falls back to the larger stateless signature. The draft does not define
        how Bitcoin script would use SHRINCS: it names no opcode, no tapscript leaf version and no
        link to BIP-360. Its full set of test vectors is still to be written. It is a candidate for
        the separate post-quantum signature proposal, not part of P2MR.
      </p>
      <a
        href={`https://github.com/SHRINCS/shrincs-bip/blob/${SHRINCS_REV}/SHRINCS.md`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-2"
      >
        Read the SHRINCS draft <ExternalLink size={11} />
      </a>
    </div>
  </div>
)

const EthereumPQC: React.FC = () => (
  <div className="space-y-6">
    <div className="flex items-start gap-3">
      <Hexagon size={24} className="text-accent mt-1 shrink-0" />
      <div>
        <h3 className="type-block-title mb-1">Ethereum: Two Paths to Quantum Resistance</h3>
        <p className="text-sm text-muted-foreground">
          Ethereum has a structural advantage over Bitcoin and Solana: smart accounts can deploy
          prototype PQ signature verifiers today without a hard fork using its Account Abstraction
          infrastructure (subject to gas costs and audit maturity; no mainnet PQ precompile is
          live). A protocol-level replacement is planned, with Ethlabs targeting the first half of
          2027, but no upgrade has a confirmed date.
        </p>
      </div>
    </div>

    {/* Path A: AA */}
    <div className="glass-panel p-4">
      <div className="flex items-center gap-2 mb-3">
        <span className="w-6 h-6 rounded-full bg-accent/20 text-accent text-xs font-bold flex items-center justify-center shrink-0">
          A
        </span>
        <h4 className="type-block-title">Account Abstraction (ERC-4337) — Available Now</h4>
        <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-accent/20 text-accent">
          Live on Mainnet
        </span>
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed mb-3">
        ERC-4337 introduced <em>smart contract wallets</em> (also called smart accounts) that can
        define arbitrary signature validation logic. ERC-4337 itself specifies no post-quantum
        algorithm; a smart account can deploy custom validation code (such as prototype in-contract
        ML-DSA or Falcon verifiers) without a protocol change, subject to gas cost and audit
        maturity.
      </p>
      <div className="bg-muted/50 rounded p-3 space-y-2 text-xs">
        <div className="flex items-start gap-2">
          <ArrowRight size={12} className="text-accent mt-0.5 shrink-0" />
          <span className="text-muted-foreground">
            User deploys a smart account with a custom PQC verification module
          </span>
        </div>
        <div className="flex items-start gap-2">
          <ArrowRight size={12} className="text-accent mt-0.5 shrink-0" />
          <span className="text-muted-foreground">
            Transactions are signed with an ML-DSA or Falcon key pair off-chain
          </span>
        </div>
        <div className="flex items-start gap-2">
          <ArrowRight size={12} className="text-accent mt-0.5 shrink-0" />
          <span className="text-muted-foreground">
            The smart account validates the PQC signature on-chain via inline contract verification
            (no PQ signature precompile is live on Ethereum mainnet; precompile EIPs remain drafts)
          </span>
        </div>
        <div className="flex items-start gap-2">
          <ArrowRight size={12} className="text-accent mt-0.5 shrink-0" />
          <span className="text-muted-foreground">
            Gas boundaries differ: ~21k is the standard ETH-transfer baseline, not the cost of ECDSA
            verification. The ~300k–500k gas often quoted for post-quantum verification is an
            illustration, not a measurement. For your selected implementation, assess transaction
            base cost, calldata, contract or precompile verification, account validation and bundler
            overhead separately.
          </span>
        </div>
      </div>
      <a
        href="https://eips.ethereum.org/EIPS/eip-4337"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-2"
      >
        Read ERC-4337 <ExternalLink size={11} />
      </a>
    </div>

    {/* Path B: EIP-7702 */}
    <div className="glass-panel p-4">
      <div className="flex items-center gap-2 mb-3">
        <span className="w-6 h-6 rounded-full bg-accent/20 text-accent text-xs font-bold flex items-center justify-center shrink-0">
          B
        </span>
        <h4 className="type-block-title">EIP-7702 Code Delegation — Pectra Hard Fork</h4>
        <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-accent/20 text-accent">
          Live (Pectra)
        </span>
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed">
        EIP-7702 (live in Pectra) lets Externally Owned Accounts (EOAs) set persistent delegation
        code that remains active across transactions until replaced or cleared. Because the
        EOA&apos;s underlying secp256k1 key retains authority to re-delegate (and remains accepted
        by legacy <code className="font-mono">ecrecover</code> /{' '}
        <code className="font-mono">permit</code> paths), EIP-7702 alone does not remove quantum
        exposure to that legacy key.
      </p>
      <a
        href="https://eips.ethereum.org/EIPS/eip-7702"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-2"
      >
        Read EIP-7702 <ExternalLink size={11} />
      </a>
    </div>

    {/* Long-term protocol — Ethereum Foundation post-quantum plan */}
    <div className="glass-panel p-4 border-l-4 border-l-accent">
      <h4 className="type-block-title mb-2">
        The Ethereum Foundation&apos;s Post-Quantum Plan (as of 30 December 2026)
      </h4>
      <p className="text-sm text-muted-foreground leading-relaxed mb-3">
        The Ethereum Foundation&apos;s post-quantum team keeps a living plan at pq.ethereum.org. The
        page names the first half of 2027 as the target of Ethlabs for the transition; none of the
        upgrades has a confirmed date. The plan replaces each elliptic-curve component with a
        hash-based one:
      </p>
      <div className="space-y-2 text-xs">
        <div className="flex items-start gap-2">
          <span className="w-5 h-5 rounded-full bg-accent/20 text-accent type-small font-bold flex items-center justify-center shrink-0 mt-0.5">
            1
          </span>
          <span className="text-muted-foreground">
            <strong className="text-foreground">Validator signatures (BLS)</strong>: on test
            networks, validators have signed with hash-based XMSS in place of BLS, and the leanVM
            zkVM has combined their signatures into one proof. Validators register a leanXMSS key
            through EIP-8483, scheduled for the Heze upgrade and a companion upgrade beside it.
            Under the current draft, the later Izar upgrade switches BLS keys off and removes
            validators that have not registered. On 22 December 2026 the developers chose PQ Orbit,
            an interim consensus design, for Izar; what replaces it later is not settled.
          </span>
        </div>
        <div className="flex items-start gap-2">
          <span className="w-5 h-5 rounded-full bg-accent/20 text-accent type-small font-bold flex items-center justify-center shrink-0 mt-0.5">
            2
          </span>
          <span className="text-muted-foreground">
            <strong className="text-foreground">User accounts (ECDSA)</strong>: accounts would sign
            with leanSPHINCS, a stateless hash-based signature in the SPHINCS+ family, inside
            EIP-8141 frame transactions, which are scheduled for the Bogotá upgrade. Accounts are
            not switched automatically: each has to adopt the new signature. leanSPHINCS has a 40 B
            public key and a 6,772 B signature, and uses Keccak. Checking a signature takes about
            80,800 gas. Sending its data costs more: at least 469,912 gas after the Glamsterdam
            upgrade, and that minimum already covers the check. It uses its own construction (WOTS+C
            one-time signatures and a 20+5+5 hypertree), so it is not a FIPS 205 SLH-DSA parameter
            set, and its authors say it is under audit and not for production use.
          </span>
        </div>
        <div className="flex items-start gap-2">
          <span className="w-5 h-5 rounded-full bg-accent/20 text-accent type-small font-bold flex items-center justify-center shrink-0 mt-0.5">
            3
          </span>
          <span className="text-muted-foreground">
            <strong className="text-foreground">Blob data commitments (KZG)</strong>: leanDA would
            replace the elliptic-curve KZG commitments used for blobs today with hash-based
            commitments for data availability sampling.
          </span>
        </div>
        <div className="flex items-start gap-2">
          <span className="w-5 h-5 rounded-full bg-accent/20 text-accent type-small font-bold flex items-center justify-center shrink-0 mt-0.5">
            4
          </span>
          <span className="text-muted-foreground">
            <strong className="text-foreground">Retiring ECDSA</strong>: EIP-7851 (still a draft)
            lets an account retire its ECDSA key and is scheduled for the Bogotá upgrade. The
            plan&apos;s end state, &ldquo;post-quantum by default&rdquo;, retires ECDSA. Until then,
            post-quantum smart accounts through ERC-4337 are in active development.
          </span>
        </div>
      </div>
      <p className="text-xs text-muted-foreground mt-3">
        Upgrade timing in the plan: Glamsterdam is pencilled in for mainnet on 26 January 2027 and
        carries no post-quantum work; on 29 December 2026 the developers split the upgrade that was
        to carry both key registration and frame transactions. Heze and its companion would now
        bring key registration, then Izar PQ Orbit, and later Bogotá the frame transactions for
        accounts. None of these has a confirmed date. leanSPHINCS aggregation and leanDA are later
        work without a date or an upgrade. These are plans and targets, not adopted rules, and the
        page changes often.
      </p>
      <div className="flex flex-wrap gap-2 mt-3">
        <a
          href="https://pq.ethereum.org/plan/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
        >
          Ethereum Foundation PQ plan <ExternalLink size={11} />
        </a>
        <a
          href="https://github.com/ethereum/lean-sphincs"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
        >
          leanSPHINCS specification <ExternalLink size={11} />
        </a>
        <a
          href="https://ethresear.ch/t/tasklist-for-post-quantum-eth/21296"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
        >
          Ethereum Foundation PQC tasklist <ExternalLink size={11} />
        </a>
      </div>
    </div>

    {/* Why Ethereum is better positioned */}
    <div className="glass-panel p-4 bg-muted/30">
      <h4 className="type-block-title mb-2">
        Why Ethereum is Better Positioned than Bitcoin or Solana
      </h4>
      <ul className="text-xs text-muted-foreground space-y-1">
        <li className="flex items-start gap-1.5">
          <CheckCircle size={12} className="text-status-success mt-0.5 shrink-0" /> Keccak-256
          hashing of pubkeys means addresses don&apos;t directly expose the public key until
          spending
        </li>
        <li className="flex items-start gap-1.5">
          <CheckCircle size={12} className="text-status-success mt-0.5 shrink-0" /> ERC-4337 lets
          smart accounts deploy custom signature validation without a protocol change (subject to
          verifier maturity and gas costs)
        </li>
        <li className="flex items-start gap-1.5">
          <CheckCircle size={12} className="text-status-success mt-0.5 shrink-0" /> EIP-7702 lets
          existing EOAs delegate persistently to smart-account code, though the underlying secp256k1
          key retains authority until key deactivation is adopted
        </li>
        <li className="flex items-start gap-1.5">
          <CheckCircle size={12} className="text-status-success mt-0.5 shrink-0" /> Ethereum&apos;s
          history of hard forks (Merge, Cancun, Pectra) demonstrates a viable upgrade path
        </li>
      </ul>
    </div>
  </div>
)

const SolanaHardProblem: React.FC = () => (
  <div className="space-y-6">
    <div className="flex items-start gap-3">
      <Zap size={24} className="text-success mt-1 shrink-0" />
      <div>
        <h3 className="type-block-title mb-1">Solana: The Structural Challenge</h3>
        <p className="text-sm text-muted-foreground">
          Solana&apos;s quantum vulnerability is architecturally different from Bitcoin and
          Ethereum. Its design decision — making addresses equal to Ed25519 public keys — creates a
          uniquely difficult migration problem.
        </p>
      </div>
    </div>

    {/* Core challenge */}
    <div className="glass-panel p-4 border-l-4 border-l-destructive">
      <h4 className="type-block-title mb-2">The Core Problem: Address = Public Key</h4>
      <p className="text-sm text-muted-foreground leading-relaxed">
        In Bitcoin and Ethereum, addresses are derived from public keys via hash functions. The hash
        hides the public key until a transaction is signed. In Solana, the 32 B Ed25519 public key
        is Base58-encoded and used directly as the account address. From the moment an account is
        created, its public key is permanently visible on-chain — there is no hash layer to provide
        partial protection. Program-derived addresses are the exception: they are chosen so that no
        private key exists for them. Their exposure sits with the wallets whose authority the
        program checks.
      </p>
    </div>

    {/* Announced plan */}
    <div className="glass-panel p-4 border-l-4 border-l-success">
      <h4 className="type-block-title mb-2">
        Solana&apos;s Announced Plan (updated 17 December 2026)
      </h4>
      <p className="text-sm text-muted-foreground leading-relaxed">
        The Solana Foundation has announced a target of February 2027, moved up from 31 March, for
        holders to be able to secure their assets on mainnet with post-quantum signatures and for a
        first layer of post-quantum consensus safety (SIMD-0772). Quantumglow, the full consensus
        upgrade, is planned for the end of 2027. Core developers are pursuing two changes:
      </p>
      <ul className="text-xs text-muted-foreground space-y-2 mt-3">
        <li className="flex items-start gap-1.5">
          <ArrowRight size={12} className="text-primary mt-0.5 shrink-0" />
          <span>
            <strong className="text-foreground">Recovery keys</strong>: a new native program (on the
            plan for December 2026) where users pre-register backup keys under several post-quantum
            signature schemes. If one scheme breaks, the network stops accepting it and moves to a
            key the user still holds. Exchanges and custodians are asked to plan backup-key
            registration for the accounts they manage.
          </span>
        </li>
        <li className="flex items-start gap-1.5">
          <ArrowRight size={12} className="text-primary mt-0.5 shrink-0" />
          <span>
            <strong className="text-foreground">Quantumglow</strong>: an upgrade to the Alpenglow
            consensus that replaces BLS12-381 with a custom hash-based signature called Ax, in the
            same family as XMSS, targeted for the end of 2027.
          </span>
        </li>
      </ul>
      <div className="overflow-x-auto mt-3">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left p-2 font-semibold text-foreground">
                Scheme for the recovery-key program
              </th>
              <th className="text-left p-2 font-semibold text-foreground">Basis</th>
              <th className="text-right p-2 font-semibold text-foreground">Public key</th>
              <th className="text-right p-2 font-semibold text-foreground">Signature</th>
            </tr>
          </thead>
          <tbody className="text-muted-foreground">
            <tr className="border-b border-border/50">
              <td className="p-2 font-medium text-foreground">Falcon-512 (round 3)</td>
              <td className="p-2">Lattice</td>
              <td className="p-2 text-right font-mono">897 B</td>
              <td className="p-2 text-right font-mono">666 B padded, up to 752 B compressed</td>
            </tr>
            <tr className="border-b border-border/50">
              <td className="p-2 font-medium text-foreground">ML-DSA-44</td>
              <td className="p-2">Lattice</td>
              <td className="p-2 text-right font-mono">1,312 B</td>
              <td className="p-2 text-right font-mono">2,420 B</td>
            </tr>
            <tr>
              <td className="p-2 font-medium text-foreground">SLH-DSA-SHA2-128s</td>
              <td className="p-2">Hash-based</td>
              <td className="p-2 text-right font-mono">32 B</td>
              <td className="p-2 text-right font-mono">7,856 B</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed mt-3">
        <strong className="text-foreground">Proving ownership after a break.</strong> Anza&apos;s
        Ed25519-PoKoS is a zero-knowledge proof of ownership of an Ed25519 key that reveals neither
        the key nor its secrets and stays usable after a curve break. It covers keys derived from a
        seed phrase, which is how most wallets create keys (see the HD Wallet flow); a separate path
        for keys imported without a seed is still to be detailed. Supporting work already done:
        transaction format v1 went live on 15 September 2026 and raised the maximum transaction size
        from 1,232 B to 4,096 B, room for some post-quantum signatures but not all (see the key
        registry section); and a prototype cluster with every signature replaced by a post-quantum
        one sustains about 18,500 simple transfers per second. Still to come: SIMD-0579, a
        Keccak-p1600 syscall written in July 2026 and targeted for the first quarter of 2027, which
        the Foundation says halves the cost of post-quantum signatures.
      </p>
      <a
        href="https://solana.com/news/solana-is-going-post-quantum"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-2"
      >
        Solana Foundation announcement <ExternalLink size={11} />
      </a>
    </div>

    <div className="glass-panel p-4">
      <h4 className="type-block-title mb-2">The Key Registry behind the Recovery Keys</h4>
      <p className="text-sm text-muted-foreground leading-relaxed">
        A public demo of this program already exists. Registering a key does not protect a wallet by
        itself, and the hash-based backup signature does not fit in today&apos;s transactions. The
        Learn tab explains the idea, the steps and the size limits.
      </p>
      <a
        href="/learn/digital-assets?section=solana-key-registry"
        className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-2"
      >
        Read how the key registry works <ArrowRight size={11} />
      </a>
    </div>

    {/* Migration steps */}
    <div className="glass-panel p-4">
      <h4 className="type-block-title mb-3">What a Manual Migration Would Require</h4>
      <p className="text-xs text-muted-foreground mb-3">
        For an account with no registered recovery key, moving to a new post-quantum account by hand
        would take these steps. The first is not possible at network level yet:
      </p>
      <div className="space-y-3">
        {[
          {
            step: 1,
            label: 'Generate a new PQC-keyed account',
            detail:
              'Create a new Solana account controlled by a post-quantum key (e.g., ML-DSA-44). The network accepts only Ed25519 transaction signatures today; SIMD-0759 (status: Idea) proposes adding ML-DSA-44.',
          },
          {
            step: 2,
            label: 'Transfer all SOL and SPL tokens',
            detail:
              'Every asset — SOL balance, each SPL token — must be explicitly sent to the new account. Unlike Ethereum, there is no "delegate" mechanism.',
          },
          {
            step: 3,
            label: 'Migrate DeFi positions and staking',
            detail:
              'A stake account can be handed over by changing its stake and withdraw authorities. Liquidity positions and DeFi vault shares depend on each protocol: it must support migration, or users must exit the position.',
          },
          {
            step: 4,
            label: 'Migrate NFTs and program-derived addresses',
            detail:
              'NFTs held in the old account, PDAs derived from it, and any cross-program ownership links must be separately handled.',
          },
          {
            step: 5,
            label: 'Abandon or drain the old account',
            detail:
              'The old Ed25519-keyed account cannot be made safe retroactively. It should be drained entirely before a CRQC arrives.',
          },
        ].map(({ step, label, detail }) => (
          <div key={step} className="flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-destructive/10 text-status-error text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
              {step}
            </span>
            <div>
              <p className="text-sm font-medium text-foreground">{label}</p>
              <p className="text-xs text-muted-foreground">{detail}</p>
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* SIMD process */}
    <div className="glass-panel p-4">
      <h4 className="type-block-title mb-3">The SIMD Process</h4>
      <p className="text-sm text-muted-foreground leading-relaxed mb-3">
        Solana protocol changes go through Solana Improvement Documents (SIMDs) — a process similar
        to Bitcoin&apos;s BIPs and Ethereum&apos;s EIPs. A concrete proposal, SIMD-0461, would have
        added a Falcon (FN-DSA) signature-verification syscall as an exploratory, verification-only
        addition that would not replace Ed25519. Its author closed the pull request on 2026-06-17
        and said it would be reopened if there is more demand, pointing to an existing Falcon
        implementation that runs as an on-chain (SBF) program. A commenter in the thread says
        Falcon-512 and Hawk-512 verifiers already exist as on-chain programs and work without
        protocol changes, and that a Keccak-p1600 syscall (no. 563) is planned instead to speed up
        many such signature schemes; the Foundation&apos;s December plan lists the Keccak-p1600
        syscall as SIMD-0579, written in July 2026. (HAWK has since been withdrawn from the NIST
        process after a key-recovery attack.) Approaches that have been discussed include:
      </p>
      <ul className="text-xs text-muted-foreground space-y-2">
        <li className="flex items-start gap-1.5">
          <ArrowRight size={12} className="text-primary mt-0.5 shrink-0" />
          <span>
            <strong className="text-foreground">Post-quantum addresses (SIMD-0759)</strong>: a new
            transaction format in which an address can sign with ML-DSA-44 instead of Ed25519. The
            proposal text was accepted into the repository on 17 December 2026 with the status Idea.
            It leaves out Falcon because FIPS 206 is not final.
          </span>
        </li>
        <li className="flex items-start gap-1.5">
          <ArrowRight size={12} className="text-primary mt-0.5 shrink-0" />
          <span>
            <strong className="text-foreground">Hybrid transition accounts</strong>: Accounts that
            accept both Ed25519 and PQC signatures during a transition window, then lock to PQC-only
            after a deadline.
          </span>
        </li>
        <li className="flex items-start gap-1.5">
          <ArrowRight size={12} className="text-primary mt-0.5 shrink-0" />
          <span>
            <strong className="text-foreground">Program-level PQC verification</strong>: Using
            Solana&apos;s native programs to verify PQC signatures, similar to how Ethereum&apos;s
            ERC-4337 uses smart contracts — but with Solana&apos;s program model. A comment in the
            SIMD-0461 thread cites a Falcon implementation in SBF at under 170,000 compute units.
          </span>
        </li>
      </ul>
      <div className="flex flex-wrap gap-3 mt-3">
        <a
          href="https://github.com/solana-foundation/solana-improvement-documents"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
        >
          SIMD repository <ExternalLink size={11} />
        </a>
        <a
          href="https://github.com/solana-foundation/solana-improvement-documents/pull/461"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
        >
          SIMD-0461 (closed) <ExternalLink size={11} />
        </a>
      </div>
    </div>

    {/* Comparison table */}
    <div className="glass-panel p-0 overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/30">
            <th className="text-left p-3 font-semibold text-foreground">Aspect</th>
            <th className="text-left p-3 font-semibold text-foreground">Ethereum</th>
            <th className="text-left p-3 font-semibold text-foreground">Solana</th>
          </tr>
        </thead>
        <tbody className="text-muted-foreground text-xs">
          <tr className="border-b border-border/50">
            <td className="p-3 font-medium text-foreground">Address reveals pubkey?</td>
            <td className="p-3">No — Keccak-256 hides it</td>
            <td className="p-3 text-destructive font-medium">Yes — address IS the pubkey</td>
          </tr>
          <tr className="border-b border-border/50">
            <td className="p-3 font-medium text-foreground">AA migration path?</td>
            <td className="p-3 text-status-success font-medium">Yes — ERC-4337 live today</td>
            <td className="p-3">
              No direct equivalent. A recovery-key program is planned for Q1 2027; its public code
              is a demo so far.
            </td>
          </tr>
          <tr className="border-b border-border/50">
            <td className="p-3 font-medium text-foreground">PQC usable today?</td>
            <td className="p-3 text-status-success font-medium">
              Custom validation via smart accounts (prototype PQ verifiers; no mainnet PQ precompile
              yet).
            </td>
            <td className="p-3">
              Reported in the SIMD-0461 thread: Falcon-512 and Hawk-512 verifiers run as on-chain
              programs without protocol changes. HAWK has since been withdrawn by its submission
              team from NIST&apos;s additional-signatures process.
            </td>
          </tr>
          <tr className="border-b border-border/50">
            <td className="p-3 font-medium text-foreground">Official PQC proposal?</td>
            <td className="p-3 text-status-success font-medium">
              ERC-4337 &amp; EIP-7702 live (algorithm-agnostic); EIP-8141 native AA draft; PQ
              precompile EIPs drafts. Ethlabs targets the first half of 2027; no upgrade has a
              confirmed date.
            </td>
            <td className="p-3 text-status-warning">
              Solana Foundation plan (December 2026): ML-DSA-44 signatures and a first layer of
              consensus safety by February 2027, a registry for recovery keys (planned for December
              2026), SIMD-0579, and Quantumglow consensus by the end of 2027. SIMD-0759 (ML-DSA-44
              addresses) has the status Idea. SIMD-0461 (Falcon syscall) closed in June 2026.
            </td>
          </tr>
          <tr>
            <td className="p-3 font-medium text-foreground">Migration complexity</td>
            <td className="p-3 text-status-warning">Medium</td>
            <td className="p-3 text-destructive font-medium">
              Very High without a recovery key; pre-registered recovery keys (keypair wallets) and
              Ed25519-PoKoS proofs (seed-derived keys) are meant to lower it.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div className="glass-panel p-4 bg-muted/30">
      <p className="text-xs text-muted-foreground leading-relaxed italic">
        <strong className="text-foreground not-italic">Key takeaway:</strong> Solana&apos;s quantum
        risk is structurally higher than Ethereum&apos;s. Every keypair wallet&apos;s public key is
        permanently and irrevocably on-chain from the moment of first use. The announced answer is
        to let holders pre-register post-quantum recovery keys and, for seed-derived keys, prove
        ownership with a zero-knowledge proof even after Ed25519 is broken. The exposure remains
        until three things are true: the program has shipped (target Q1 2027), wallets and
        custodians support it, and validators can accept a registered key in place of Ed25519.
      </p>
    </div>
  </div>
)

export const PQCMigrationFlow: React.FC<PQCMigrationFlowProps> = ({ onBack, onComplete }) => {
  const [currentPart, setCurrentPart] = useState(0)

  return (
    <div className="space-y-6">
      {/* Step progress indicator */}
      <div className="glass-panel p-4">
        <div className="flex items-center justify-between">
          {PARTS.map((part, idx) => {
            const Icon = part.icon
            return (
              <React.Fragment key={part.id}>
                <Button
                  variant="ghost"
                  onClick={() => setCurrentPart(idx)}
                  aria-label={part.shortTitle}
                  className={`flex flex-col items-center gap-1 group ${
                    idx === currentPart
                      ? 'text-primary'
                      : idx < currentPart
                        ? 'text-status-success'
                        : 'text-muted-foreground'
                  } max-md:min-h-touch max-md:min-w-touch`}
                >
                  <div
                    className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all ${
                      idx === currentPart
                        ? 'border-primary bg-primary/10'
                        : idx < currentPart
                          ? 'border-[hsl(var(--status-success))] bg-[hsl(var(--status-success)/0.1)]'
                          : 'border-border bg-background'
                    }`}
                  >
                    <Icon size={18} />
                  </div>
                  <span className="text-xs font-medium hidden sm:block text-center leading-tight max-w-[80px]">
                    {part.shortTitle}
                  </span>
                </Button>
                {idx < PARTS.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-1 ${idx < currentPart ? 'bg-[hsl(var(--status-success))]' : 'bg-border'}`}
                  />
                )}
              </React.Fragment>
            )
          })}
        </div>
      </div>

      {/* Content area */}
      {currentPart === 4 && (
        <KatValidationPanel
          specs={DIGITAL_ASSETS_KAT_SPECS}
          label="Digital Assets PQC Known Answer Tests"
          authorityNote="NIST FIPS 204"
        />
      )}

      {currentPart < 4 ? (
        <div className="glass-panel p-6 min-h-[400px] md:min-h-[600px]">
          <div className="mb-6 border-b border-border pb-4">
            <h2 className="type-section-title">{PARTS[currentPart].title}</h2>
          </div>
          {currentPart === 0 && <VulnerabilityLandscape />}
          {currentPart === 1 && <BitcoinP2QRH />}
          {currentPart === 2 && <EthereumPQC />}
          {currentPart === 3 && <SolanaHardProblem />}
        </div>
      ) : (
        <PQCLiveComparisonFlow onBack={() => setCurrentPart(3)} onComplete={onComplete ?? onBack} />
      )}

      {/* Navigation — hidden on Part 5 (StepWizard has its own nav) */}
      {currentPart < 4 && (
        <div className="flex justify-between gap-3">
          <Button
            variant="ghost"
            onClick={() => setCurrentPart((p) => Math.max(0, p - 1))}
            disabled={currentPart === 0}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border hover:bg-muted/50 transition-colors text-sm text-foreground disabled:opacity-40 disabled:cursor-not-allowed max-md:min-h-touch"
          >
            <ChevronLeft size={16} />
            Previous
          </Button>
          {currentPart < PARTS.length - 1 ? (
            <RoleButton
              emphasis="primary"
              onClick={() => setCurrentPart((p) => Math.min(PARTS.length - 1, p + 1))}
              className="flex items-center gap-2 px-4 py-2 rounded-lg transition-colors text-sm font-medium"
            >
              Next
              <ChevronRight size={16} />
            </RoleButton>
          ) : (
            <RoleButton
              emphasis="primary"
              onClick={onBack}
              className="flex items-center gap-2 px-4 py-2 rounded-lg transition-colors text-sm font-medium"
            >
              Complete ✓
            </RoleButton>
          )}
        </div>
      )}
    </div>
  )
}
