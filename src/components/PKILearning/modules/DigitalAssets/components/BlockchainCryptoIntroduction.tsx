// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import React from 'react'
import { useSectionAnchors } from '@/components/PKILearning/common/LearnSection'
import { Shield, Key, Wallet, PenTool, GitBranch, ArrowRight } from 'lucide-react'
import { HDWalletFlowDiagram } from './CryptoFlowDiagram'
import { CryptoTerm, CryptoTermsNote } from './CryptoTerm'
import { PQCThreatSummary } from './PQCThreatSummary'
import { ChainPqcStatus } from './ChainPqcStatus'
import { SchemeVariants } from './SchemeVariants'
import { SolanaKeyRegistry } from './SolanaKeyRegistry'
import { DERIVATION_PATH_EXPLANATIONS } from '../utils/cryptoConstants'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { SourcedSectionPanel } from '@/components/PKILearning/common/SourcedSection'
import { AIR_GAPPED_VAULT_SECTION } from '../data/airGappedVaultSection'
import { RoleButton } from '@/components/grammar'

interface BlockchainCryptoIntroductionProps {
  onNavigateToWorkshop: () => void
}

export const BlockchainCryptoIntroduction: React.FC<BlockchainCryptoIntroductionProps> = ({
  onNavigateToWorkshop,
}) => {
  useSectionAnchors()

  return (
    <div className="space-y-6 w-full">
      <ChainPqcStatus />

      {/* Section 1: What is Blockchain Cryptography? */}
      <section data-section-id="blockchain-crypto" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Shield size={20} /> What is Blockchain Cryptography?
        </h2>
        <p className="text-foreground/80 leading-relaxed">
          Blockchains are fundamentally cryptographic systems. Every transaction is authorized by a{' '}
          <InlineTooltip term="Digital Signature">digital signature</InlineTooltip>, a user address
          normally comes from a public key (Ethereum and older Bitcoin formats hash it; Bitcoin
          Taproot and Solana show a key directly), and every wallet generates its keys from elliptic
          curve mathematics. There is no central authority: signatures prove who controls a key, and
          the rules of the network prevent double spending.
        </p>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-border">
          <div className="py-3 first:pt-0 sm:py-0 sm:px-3 sm:first:pl-0">
            <div className="type-block-title text-primary mb-1">Keys & Signatures</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>Private key controls funds (256-bit secret)</li>
              <li>Public key derived via elliptic curve math</li>
              <li>Digital signatures prove transaction authority</li>
            </ul>
          </div>
          <div className="py-3 last:pb-0 sm:py-0 sm:px-3 sm:last:pr-0">
            <div className="type-block-title text-success mb-1">Hash Functions</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>SHA-256 secures Bitcoin blocks and addresses</li>
              <li>Keccak-256 derives Ethereum addresses</li>
              <li>RIPEMD-160 shortens Bitcoin address hashes</li>
            </ul>
          </div>
          <div className="py-3 last:pb-0 sm:py-0 sm:px-3 sm:last:pr-0">
            <div className="type-block-title text-warning mb-1">Address Derivation</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>
                Ethereum and older Bitcoin addresses hash the public key; Bitcoin Taproot and Solana
                addresses show a key directly
              </li>
              <li>Each chain uses a different derivation pipeline</li>
              <li>HD wallets generate unlimited addresses from one seed</li>
            </ul>
          </div>
        </div>
        <SectionQuestions section="blockchain-crypto" />
      </section>

      {/* Section 2: Elliptic Curves */}
      <section data-section-id="elliptic-curves" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Key size={20} /> Elliptic Curves: secp256k1 vs Ed25519
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-3">
          Blockchain private keys are random 256-bit numbers. The corresponding public key is
          derived via scalar multiplication on an{' '}
          <InlineTooltip term="Elliptic Curve Cryptography">elliptic curve</InlineTooltip> — a
          one-way function that is easy to compute forward but computationally infeasible to
          reverse. Two curves dominate:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-primary/5 rounded-lg p-3 border border-primary/20">
            <div className="type-block-title text-primary mb-1">
              <CryptoTerm term="secp256k1" />
            </div>
            <p className="text-xs text-muted-foreground">
              Used by Bitcoin and Ethereum. Defined in SEC 2 (Certicom, 2010). 128-bit security
              level. Public keys are 33 B (compressed), 65 B (uncompressed), or 32 B (x coordinate
              only) in Bitcoin Taproot. Signatures use <CryptoTerm term="ecdsa" />; Bitcoin Taproot
              (P2TR) spends use Schnorr signatures (BIP-340) on the same curve.
            </p>
          </div>
          <div className="bg-success/5 rounded-lg p-3 border border-success/20">
            <div className="type-block-title text-success mb-1">
              <CryptoTerm term="ed25519" />
            </div>
            <p className="text-xs text-muted-foreground">
              Used by Solana. Defined in RFC 8032. Signature scheme on the twisted Edwards curve
              edwards25519, with about 128-bit security. 32 B public keys. Signatures use{' '}
              <CryptoTerm term="eddsa" />, which derives each signature&apos;s nonce by hashing a
              secret part of the key together with the message, so signing needs no random number
              generator.
            </p>
          </div>
          <div className="bg-warning/5 rounded-lg p-3 border border-warning/20">
            <div className="type-block-title text-warning mb-1">Key Differences</div>
            <p className="text-xs text-muted-foreground">
              ECDSA needs a fresh, unique and unpredictable nonce k for every signature; reusing it
              or biasing it can reveal the private key. An implementation can draw k from a secure
              random source or derive it deterministically from the key and message (RFC 6979).
              Ed25519 EdDSA always derives its nonce deterministically from the key and message (RFC
              8032), so a weak random number generator at signing time cannot repeat a nonce.
              Neither scheme is immune to implementation flaws: both still need defenses against
              side-channel leaks.
            </p>
          </div>
        </div>
        <CryptoTermsNote terms={['secp256k1', 'ecdsa', 'ed25519', 'eddsa']} />
        <SectionQuestions section="elliptic-curves" />
      </section>

      {/* Section 3: Address Derivation */}
      <section data-section-id="address-derivation" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Wallet size={20} /> Address Derivation Across Chains
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-3">
          The same mathematical operation (private key &times; generator point = public key, where
          Ed25519 first hashes the private key to get the multiplier) is just the first step. Each
          blockchain then applies a different hashing and encoding pipeline to derive the final
          address:
        </p>
        <div className="bg-muted/50 rounded-lg p-4 border border-border font-mono text-sm space-y-3">
          <div>
            <span className="text-primary font-bold">Bitcoin</span>
            <span className="text-muted-foreground ml-3 text-xs">
              PubKey &rarr; <CryptoTerm term="sha256" /> &rarr; <CryptoTerm term="ripemd160" />{' '}
              &rarr; <CryptoTerm term="base58check" /> &rarr;{' '}
              <code className="text-primary">1...</code>
            </span>
          </div>
          <div>
            <span className="text-accent font-bold">Ethereum</span>
            <span className="text-muted-foreground ml-3 text-xs">
              PubKey (uncompressed, 64 B) &rarr; <CryptoTerm term="keccak256" /> &rarr; Last 20 B
              &rarr; <CryptoTerm term="eip55" /> &rarr; <code className="text-accent">0x...</code>
            </span>
          </div>
          <div>
            <span className="text-success font-bold">Solana</span>
            <span className="text-muted-foreground ml-3 text-xs">
              PubKey (32 B) &rarr; <CryptoTerm term="base58" /> encoding &rarr; Address = public key
              itself
            </span>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-3">
          Bitcoin addresses that start with 1 hash the key twice (SHA-256, then RIPEMD-160) to get a
          20 B hash before encoding, while Taproot addresses (bc1p) encode a 32 B public key
          directly. Ethereum uses Keccak-256 (note: this is the original Keccak submission, not the
          NIST SHA3-256 standard — they differ in padding). Solana is the simplest: the 32 B Ed25519
          public key is directly Base58-encoded as the address.
        </p>
        <CryptoTermsNote
          terms={['sha256', 'ripemd160', 'base58check', 'keccak256', 'eip55', 'base58']}
        />
        <SectionQuestions section="address-derivation" />
      </section>

      {/* Section 4: Digital Signatures */}
      <section data-section-id="signatures" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <PenTool size={20} /> Digital Signatures: ECDSA vs EdDSA
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-3">
          Digital signatures prove that a transaction was authorized by the holder of a private key
          without revealing the key itself. Each chain uses a different signature scheme with
          different trade-offs:
        </p>
        <div className="text-sm space-y-2">
          <div className="flex items-start gap-2">
            <span className="text-muted-foreground font-mono text-xs mt-0.5">1.</span>
            <span className="text-foreground/80">
              <strong className="text-primary">Hash the message</strong> — Bitcoin: double SHA-256
              for ECDSA, or a tagged SHA-256 hash for Taproot. Ethereum: Keccak-256. Solana
              (Ed25519): the message is signed directly (hashing is internal to EdDSA).
            </span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-muted-foreground font-mono text-xs mt-0.5">2.</span>
            <span className="text-foreground/80">
              <strong className="text-warning">Sign with private key</strong> —{' '}
              <CryptoTerm term="ecdsa" /> produces (r, s) using a per-signature nonce k that must be
              unique and unpredictable (random, or derived deterministically per RFC 6979).{' '}
              <CryptoTerm term="eddsa" /> produces (R, s) using a nonce derived deterministically
              from the private key and message — no random number generator needed at signing time.
            </span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-muted-foreground font-mono text-xs mt-0.5">3.</span>
            <span className="text-foreground/80">
              <strong className="text-success">Verify with public key</strong> — Anyone can verify
              the signature using the signer&apos;s public key + the original message + the
              signature. This is the foundation of trustless transaction validation.
            </span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-muted-foreground font-mono text-xs mt-0.5">4.</span>
            <span className="text-foreground/80">
              <strong className="text-accent">Ethereum special case</strong> — ECDSA signatures
              include a <CryptoTerm term="recoveryParam" />, allowing the signer&apos;s public key
              (and therefore address) to be recovered from the signature itself. This is why
              Ethereum transactions don&apos;t need to include the sender&apos;s public key. In
              older transactions EIP-155 also puts the chain ID into v, to stop replay on another
              chain; newer typed transactions carry the chain ID in its own field.
            </span>
          </div>
        </div>
        <CryptoTermsNote terms={['ecdsa', 'eddsa', 'recoveryParam']} />
        <SectionQuestions section="signatures" />
      </section>

      {/* Section 5: HD Wallets */}
      <section data-section-id="hd-wallets" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <GitBranch size={20} /> HD Wallets and Key Management
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-3">
          Rather than managing separate private keys for each address,{' '}
          <InlineTooltip term="HD Wallet">Hierarchical Deterministic (HD) wallets</InlineTooltip>{' '}
          derive an unlimited number of keys from a single seed. The <CryptoTerm term="bip39" />{' '}
          standard converts random entropy into a mnemonic phrase of 12 to 24 words for
          human-readable backup. <CryptoTerm term="bip32" /> defines the tree derivation, and{' '}
          <CryptoTerm term="bip44" /> standardizes the path structure across chains.
        </p>

        <HDWalletFlowDiagram />

        <div
          className="mt-4 overflow-x-auto"
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- required by WCAG: a scrollable region with no focusable content is unreachable by keyboard; making a scrollable region focusable is axe's documented fix for `scrollable-region-focusable` (same pattern as VpnSimulationPanel.tsx).
          tabIndex={0}
          role="region"
          aria-label="HD wallet derivation paths by chain"
        >
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-border">
                <th className="p-2 font-semibold text-foreground">Chain</th>
                <th className="p-2 font-semibold text-foreground">Derivation Path</th>
                <th className="p-2 font-semibold text-foreground">Standard</th>
                <th className="p-2 font-semibold text-foreground">Notes</th>
              </tr>
            </thead>
            <tbody className="text-muted-foreground">
              <tr className="border-b border-border/50">
                <td className="p-2 font-medium text-foreground">Bitcoin</td>
                <td className="p-2 font-mono text-xs">
                  {DERIVATION_PATH_EXPLANATIONS.bitcoin.path}
                </td>
                <td className="p-2">BIP-32 / BIP-44</td>
                <td className="p-2 text-xs">
                  Coin type 0, supports non-hardened child keys. This path is for older addresses
                  (1...); SegWit addresses (bc1q) use BIP-84 paths that start with m/84&apos;
                </td>
              </tr>
              <tr className="border-b border-border/50">
                <td className="p-2 font-medium text-foreground">Ethereum</td>
                <td className="p-2 font-mono text-xs">
                  {DERIVATION_PATH_EXPLANATIONS.ethereum.path}
                </td>
                <td className="p-2">BIP-32 / BIP-44</td>
                <td className="p-2 text-xs">Coin type 60, same derivation as Bitcoin</td>
              </tr>
              <tr>
                <td className="p-2 font-medium text-foreground">Solana</td>
                <td className="p-2 font-mono text-xs">
                  {DERIVATION_PATH_EXPLANATIONS.solana.path}
                </td>
                <td className="p-2">
                  <CryptoTerm term="slip0010" />
                </td>
                <td className="p-2 text-xs">
                  All segments hardened — SLIP-0010 supports only hardened derivation for Ed25519
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <CryptoTermsNote terms={['bip39', 'bip32', 'bip44', 'slip0010']} />
        <SectionQuestions section="hd-wallets" />
      </section>

      {/* Section 6: PQC Threats */}
      <section data-section-id="pqc-blockchain" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          Post-Quantum Threats to Blockchains
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-4">
          Every cryptographic algorithm covered above — <CryptoTerm term="secp256k1" /> (ECDSA),{' '}
          <CryptoTerm term="ed25519" /> (EdDSA), and the elliptic curves underlying HD wallets — is
          vulnerable to <CryptoTerm term="shors" />. Understanding these threats is essential before
          working with blockchain cryptography hands-on.
        </p>

        <PQCThreatSummary />

        <div className="mt-4">
          <RoleButton
            emphasis="primary"
            onClick={onNavigateToWorkshop}
            className="flex items-center gap-2 px-4 py-2 max-md:min-h-touch"
          >
            Try It in the Workshop <ArrowRight size={16} />
          </RoleButton>
        </div>
        <CryptoTermsNote terms={['secp256k1', 'ed25519', 'shors']} />
        <SectionQuestions section="pqc-blockchain" />
      </section>

      <SolanaKeyRegistry />

      <SchemeVariants />

      <SourcedSectionPanel section={AIR_GAPPED_VAULT_SECTION} />

      <ReadingCompleteButton />
    </div>
  )
}
