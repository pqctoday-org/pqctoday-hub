// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import React from 'react'
import { Link } from 'react-router'
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Globe,
  Smartphone,
  ShoppingCart,
  Monitor,
  AlertTriangle,
  ArrowRight,
  ArrowRightLeft,
  Lock,
  Scale,
  Landmark,
  FileKey,
} from 'lucide-react'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { Button } from '@/components/ui/button'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { LearnSection, useActiveLearnPath } from '@/components/PKILearning/common/LearnSection'
import {
  SETTLEMENT_RAILS,
  KEY_BLOCK_FACTS,
  EPC_PQC_POSITION,
  SECTOR_BODIES,
} from '../data/bankingData'
import { PAYMENT_NETWORKS } from '../data/paymentNetworkData'
import { EMV_CARD_POPULATION } from '../data/emvCardPopulation'
import { CARD_AUTH_SPECS } from '../data/cardCryptoData'
import { MOBILE_WALLETS } from '../data/tokenizationData'
import { POS_TERMINAL_PROFILES } from '../data/posCryptoData'
import { MIGRATION_VECTORS } from '../data/migrationRiskData'
import {
  PQC_POSTURE_COLORS,
  PQC_POSTURE_LABELS,
  SEVERITY_COLORS,
  SEVERITY_LABELS,
} from '../data/emvConstants'
import { RoleButton } from '@/components/grammar'

// The local CollapsibleSection this module used to declare was replaced by the
// shared, anchored LearnSection (2026-07-30) so that industry deep links can
// land on a specific section and per-section reading is actually recorded.

// ── Introduction Component ───────────────────────────────────────────────

interface EMVPaymentIntroductionProps {
  onNavigateToWorkshop: (step?: number) => void
}

export const EMVPaymentIntroduction: React.FC<EMVPaymentIntroductionProps> = ({
  onNavigateToWorkshop,
}) => {
  // Records `?path=` when a learner arrives from the Industry Landscape, so
  // this module completes on their path's sections rather than all twelve.
  useActiveLearnPath()

  const reviewedNetworks = PAYMENT_NETWORKS.filter((n) => n.officialSources.length > 0).length
  const criticalVectors = MIGRATION_VECTORS.filter((v) => v.severity === 'critical').length

  return (
    <div className="w-full space-y-6">
      {/* ── Section 1: The EMV Payment Ecosystem ── */}
      <LearnSection
        sectionId="emv-ecosystem"
        title="1. The EMV Payment Ecosystem"
        icon={<Globe size={20} className="text-primary" />}
        defaultOpen
      >
        <p className="text-muted-foreground">
          <InlineTooltip term="EMV">
            <strong className="text-foreground">EMV</strong>
          </InlineTooltip>{' '}
          (Europay, Mastercard, Visa) is the global standard for chip-based payment card
          authentication. Originally developed in the 1990s, EMV is now managed by{' '}
          <strong className="text-foreground">EMVCo</strong>, jointly owned by the six major payment
          networks. EMVCo reports{' '}
          <strong className="text-foreground">{EMV_CARD_POPULATION.count}</strong> EMV Chip cards in
          global circulation at the {EMV_CARD_POPULATION.asOf} in its{' '}
          <a
            href={EMV_CARD_POPULATION.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline"
          >
            15 July 2026 newsletter
          </a>
          . This is a global fleet total, not a count of cards using RSA or offline authentication.
          The RSA-based examples here coexist with other EMV profiles, including ECC-based
          authentication.
        </p>

        <div className="glass-panel p-4">
          <h3 className="type-block-title mb-3">Major Payment Networks</h3>
          <p className="text-xs text-muted-foreground mb-3">
            Five of EMVCo&rsquo;s six owners are profiled below. JCB, the sixth, is not — its
            published PQC position and card-fleet figures are not sourced to the standard the other
            five rows meet, and this module does not assert what it cannot cite.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 pr-4 text-muted-foreground font-medium">Network</th>
                  <th className="text-left py-2 pr-4 text-muted-foreground font-medium">Region</th>
                  <th className="text-right py-2 pr-4 text-muted-foreground font-medium">Cards</th>
                  <th className="text-right py-2 pr-4 text-muted-foreground font-medium">Volume</th>
                  <th className="text-left py-2 text-muted-foreground font-medium">PQC Posture</th>
                </tr>
              </thead>
              <tbody>
                {PAYMENT_NETWORKS.map((n) => (
                  <tr key={n.id} className="border-b border-border/50">
                    <td className="py-2 pr-4 font-medium text-foreground">{n.name}</td>
                    <td className="py-2 pr-4 text-muted-foreground">{n.headquartersRegion}</td>
                    <td className="py-2 pr-4 text-right text-foreground">{n.cardsInCirculation}</td>
                    <td className="py-2 pr-4 text-right text-foreground">
                      {n.annualTransactionVolume}
                    </td>
                    <td className="py-2">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded text-xs font-medium border ${PQC_POSTURE_COLORS[n.pqcPosture]}`}
                      >
                        {PQC_POSTURE_LABELS[n.pqcPosture]}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="glass-panel p-4">
          <h3 className="type-block-title mb-3">Four-Party Payment Model</h3>
          <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-muted-foreground">
            <span className="px-3 py-1.5 rounded border border-primary/30 bg-primary/10 text-primary font-medium">
              Cardholder
            </span>
            <ArrowRight size={16} className="text-muted-foreground" />
            <span className="px-3 py-1.5 rounded border border-status-warning/30 bg-status-warning/10 text-status-warning font-medium">
              Merchant
            </span>
            <ArrowRight size={16} className="text-muted-foreground" />
            <span className="px-3 py-1.5 rounded border border-accent/30 bg-accent/10 text-accent font-medium">
              Acquirer
            </span>
            <ArrowRight size={16} className="text-muted-foreground" />
            <span className="px-3 py-1.5 rounded border border-status-info/30 bg-status-info/10 text-status-info font-medium">
              Network
            </span>
            <ArrowRight size={16} className="text-muted-foreground" />
            <span className="px-3 py-1.5 rounded border border-status-success/30 bg-status-success/10 text-status-success font-medium">
              Issuer
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-3 text-center">
            The four parties are the cardholder, the merchant, the acquirer (the merchant&apos;s
            bank) and the issuer (the cardholder&apos;s bank); the network connects them. Every
            transaction traverses this chain. Cryptography protects each link.
          </p>
        </div>
        <SectionQuestions section="emv-ecosystem" />
      </LearnSection>

      {/* ── Section 2: Card Authentication ── */}
      <LearnSection
        sectionId="card-auth"
        title="2. Card Authentication: SDA, DDA & CDA"
        icon={<Shield size={20} className="text-primary" />}
      >
        <p className="text-muted-foreground">
          This section models the three offline data authentication methods of EMV Book 2 v4.3 (SDA,
          DDA and CDA), which that book specifies with{' '}
          <strong className="text-foreground">RSA signatures</strong>: its only defined signature
          algorithm indicator is the one for RSA. The card carries the issuer certificate and its
          own ICC certificate; the terminal holds the payment-system (scheme) CA public key and
          verifies the chain up to it, so it can authenticate the card without contacting the
          issuer. In SDA the card presents Signed Static Application Data, signed once by the issuer
          and identical on every transaction; in DDA and CDA the card signs fresh data with its own
          key to produce the Signed Dynamic Application Data (SDAD), and in CDA that signature also
          covers the transaction details.
        </p>
        <p className="text-sm text-muted-foreground border-l-2 border-border pl-3">
          <strong className="text-foreground">Scope of this model.</strong> The workshops use an RSA
          profile as a modeling simplification, at EMV&rsquo;s limit of 1984 bits (248 B). EMV is
          not RSA-only: EMV Book 2 v4.4 adds XDA (Extended Data Authentication), an elliptic-curve
          method for contact cards (EC-SDSA, a Schnorr signature, on curve P-256), and the
          contactless Kernel 8 (specified in Book C-8, with its cryptography in Book E) uses
          elliptic-curve key agreement (blinded Diffie-Hellman) with an AES-based MAC (
          <Link to="/library?ref=EMVCo-JCF-Webinar-2024" className="text-primary hover:underline">
            EMVCo, 2024
          </Link>
          ). Shor&apos;s algorithm breaks elliptic-curve cryptography too. So &ldquo;all offline
          authentication is RSA&rdquo; is not a safe general statement. The prevalence figures on
          the cards below are this module&rsquo;s illustrative numbers, not deployment statistics.
        </p>

        <div className="grid gap-4">
          {CARD_AUTH_SPECS.map((spec) => (
            <div key={spec.id} className="glass-panel p-4">
              <div className="flex items-center gap-3 mb-2">
                <span className="px-2 py-0.5 rounded text-xs font-bold bg-primary/20 text-primary border border-primary/30">
                  {spec.name}
                </span>
                <span className="text-sm font-medium text-foreground">{spec.fullName}</span>
                <span className="text-xs text-muted-foreground ml-auto">{spec.prevalence}</span>
              </div>
              <p className="text-sm text-muted-foreground mb-3">{spec.description}</p>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="px-2 py-0.5 rounded bg-muted text-muted-foreground">
                  {spec.algorithm}
                </span>
                <span className="px-2 py-0.5 rounded bg-muted text-muted-foreground">
                  Key: {spec.keySize} bits
                </span>
                <span className="px-2 py-0.5 rounded bg-muted text-muted-foreground">
                  Sig: {spec.signatureBytes} B
                </span>
                {spec.quantumVulnerable && (
                  <span className="px-2 py-0.5 rounded bg-status-error/20 text-status-error border border-status-error/30">
                    Quantum Vulnerable
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="p-3 rounded-lg bg-status-warning/10 border border-status-warning/20">
          <p className="text-sm text-status-warning">
            <strong>Key insight:</strong> In the RSA profile modeled here, all three methods rely on
            RSA. A quantum computer capable of running Shor&apos;s algorithm could forge ICC
            certificates, enabling counterfeit cards to pass offline terminal verification.
          </p>
        </div>
        <SectionQuestions section="card-auth" />
      </LearnSection>

      {/* ── Section 3: Payment Network Architecture ── */}
      <LearnSection
        sectionId="network-architecture"
        title="3. Payment Network Architecture"
        icon={<Globe size={20} className="text-primary" />}
      >
        <p className="text-muted-foreground">
          Every online EMV transaction follows a precise authorization flow. The card generates an{' '}
          <InlineTooltip term="ARQC">
            <strong className="text-foreground">ARQC</strong>
          </InlineTooltip>{' '}
          (Authorization Request Cryptogram) using symmetric keys, which travels through the
          acquirer and network to the issuer. The issuer verifies and responds with an{' '}
          <InlineTooltip term="ARPC">
            <strong className="text-foreground">ARPC</strong>
          </InlineTooltip>{' '}
          (Authorization Response Cryptogram).
        </p>

        <div className="glass-panel p-4 space-y-3">
          <h3 className="type-block-title">Crypto at Each Hop</h3>
          <div className="space-y-2 text-sm">
            <div className="flex items-start gap-3">
              <span className="shrink-0 w-28 font-medium text-foreground">Card → Terminal</span>
              <span className="text-muted-foreground">
                RSA certificate chain verification (offline auth, in the modeled RSA profile) +
                3DES/AES ARQC generation (symmetric)
              </span>
            </div>
            <div className="flex items-start gap-3">
              <span className="shrink-0 w-28 font-medium text-foreground">Terminal → Acquirer</span>
              <span className="text-muted-foreground">
                TLS 1.2/1.3: (EC)DHE key exchange (RSA key transport only in legacy TLS 1.2), RSA or
                ECDSA certificate signatures for authentication, AES-GCM record protection
              </span>
            </div>
            <div className="flex items-start gap-3">
              <span className="shrink-0 w-28 font-medium text-foreground">Acquirer → Network</span>
              <span className="text-muted-foreground">
                TLS (network-to-network) + ISO 8583 MAC (3DES/AES symmetric)
              </span>
            </div>
            <div className="flex items-start gap-3">
              <span className="shrink-0 w-28 font-medium text-foreground">Network → Issuer</span>
              <span className="text-muted-foreground">
                TLS where the link uses it, with ARQC verification in the issuer HSM (symmetric)
              </span>
            </div>
          </div>
        </div>

        <p className="text-sm text-muted-foreground">
          <strong className="text-foreground">Online vs Offline:</strong> Online transactions get
          real-time issuer authorization, providing a second layer of defense. In the RSA profile
          modeled here, offline transactions rely entirely on the RSA certificate chain — the
          quantum attack surface is larger.
        </p>
        <SectionQuestions section="network-architecture" />
      </LearnSection>

      {/* ── Section 4: Tokenization & Mobile Payments ── */}
      <LearnSection
        sectionId="tokenization"
        title="4. Tokenization & Mobile Payments"
        icon={<Smartphone size={20} className="text-primary" />}
      >
        <p className="text-muted-foreground">
          Payment tokenization replaces the real{' '}
          <InlineTooltip term="PAN">
            <strong className="text-foreground">PAN</strong>
          </InlineTooltip>{' '}
          with a surrogate token managed by a{' '}
          <InlineTooltip term="TSP">
            <strong className="text-foreground">Token Service Provider (TSP)</strong>
          </InlineTooltip>
          . Each major network operates its own TSP: Visa Token Service (VTS), Mastercard MDES, and
          American Express Token Service (AETS).
        </p>

        <div className="glass-panel p-4">
          <h3 className="type-block-title mb-3">Mobile Wallets</h3>
          <div className="divide-y divide-border">
            {MOBILE_WALLETS.map((w) => (
              <div
                key={w.id}
                className="flex flex-col sm:flex-row sm:items-center gap-2 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex-1">
                  <span className="font-medium text-foreground text-sm">{w.name}</span>
                  <p className="text-xs text-muted-foreground mt-0.5">SE: {w.secureElement}</p>
                </div>
                <p className="text-xs text-muted-foreground max-w-sm">{w.pqcStatus}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="p-3 rounded-lg bg-status-info/10 border border-status-info/20">
          <p className="text-sm text-status-info">
            <strong>Key insight:</strong> Per-transaction cryptograms are symmetric (3DES or AES)
            and are not the quantum weak point. The quantum vulnerability is in the{' '}
            <em>provisioning</em> phase — RSA/ECDSA device attestation and TLS key exchange to the
            TSP.
          </p>
        </div>
        <SectionQuestions section="tokenization" />
      </LearnSection>

      {/* ── Section 5: E-Commerce & Card-Not-Present ── */}
      <LearnSection
        sectionId="ecommerce"
        title="5. E-Commerce, Card-Not-Present & Retail Checkout"
        icon={<ShoppingCart size={20} className="text-primary" />}
      >
        <p className="text-muted-foreground">
          Card-not-present (CNP) transactions transmit card data over TLS to payment gateways.{' '}
          <InlineTooltip term="3-D Secure">
            <strong className="text-foreground">EMV 3-D Secure 2.x</strong>
          </InlineTooltip>{' '}
          (current specification 2.3.1; Visa Secure, Mastercard Identity Check) adds cardholder
          authentication: the merchant sends the issuer data about the transaction, payment method
          and device, and the issuer may require a challenge such as a one-time passcode,
          knowledge-based questions or biometrics (EMVCo&rsquo;s public EMV 3DS overview). That
          overview names no cryptographic algorithm. This module does not verify the signing
          details; open sources describe an issuer-signed token that may use ES256 (ECDSA P-256) or
          PS256 (RSA-PSS), a P-256 Diffie-Hellman key agreement for the challenge channel, and
          device information encrypted to the directory server&apos;s public key. PCI SSC lists a
          separate PCI 3DS Core standard among its standards; this module does not state what it
          covers or requires.
        </p>

        <div className="glass-panel p-4 space-y-2">
          <h3 className="type-block-title">Quantum Attack Surface</h3>
          <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
            <li>
              <strong className="text-foreground">TLS key exchange:</strong> (EC)DHE, and RSA key
              transport in legacy TLS 1.2, are vulnerable to Shor&apos;s algorithm — this is the
              harvest-now-decrypt-later exposure for payment data in transit
            </li>
            <li>
              <strong className="text-foreground">TLS and certificate authentication:</strong>{' '}
              RSA/ECDSA signatures prove identity, not secrecy. Forging them needs a quantum
              computer at connection time and allows impersonation from then on; it does not decrypt
              traffic recorded earlier
            </li>
            <li>
              <strong className="text-foreground">3DS signed token and key agreement:</strong> where
              the issuer&apos;s signed token uses ES256 (ECDSA P-256) or PS256 (RSA-PSS), or the
              challenge channel uses a P-256 Diffie-Hellman key agreement, Shor&apos;s algorithm
              breaks those primitives
            </li>
            <li>
              <strong className="text-foreground">Payment gateway certificates:</strong> X.509
              certificates with RSA/ECDSA keys
            </li>
          </ul>
          <p className="text-xs text-muted-foreground mt-2">
            E-commerce TLS is the fastest migration path — hybrid ML-KEM TLS 1.3 is already
            supported by major CDN providers and browsers.
          </p>
        </div>
        <SectionQuestions section="ecommerce" />
      </LearnSection>

      {/* ── Section 6: POS Terminals & Key Injection ── */}
      <LearnSection
        sectionId="pos-terminals"
        title="6. POS Terminals & Key Injection"
        icon={<Monitor size={20} className="text-primary" />}
      >
        <p className="text-muted-foreground">
          Payment terminals range from powerful ATMs to constrained mPOS dongles.{' '}
          <InlineTooltip term="DUKPT">
            <strong className="text-foreground">DUKPT</strong>
          </InlineTooltip>{' '}
          (Derived Unique Key Per Transaction) ensures each transaction uses a unique symmetric key
          derived from a{' '}
          <InlineTooltip term="BDK">
            <strong className="text-foreground">Base Derivation Key (BDK)</strong>
          </InlineTooltip>
          .
        </p>

        <p className="text-sm text-muted-foreground">
          PIN protection has two cases. An online PIN block is protected with symmetric keys (3DES
          or AES). The optional offline enciphered PIN, used with contact cards, is different: the
          terminal encrypts the PIN with the card&rsquo;s RSA public key, so that step is
          quantum-vulnerable too (
          <Link
            to="/library?ref=EMV-Break-Fix-Verify-2021"
            className="text-primary hover:underline"
          >
            The EMV Standard: Break, Fix, Verify
          </Link>
          ).
        </p>

        <div className="glass-panel p-4">
          <h3 className="type-block-title mb-3">Terminal Types</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {POS_TERMINAL_PROFILES.map((t) => (
              <div key={t.id} className="p-2 text-center">
                <span className="text-sm font-medium text-foreground">{t.name}</span>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {t.ramKB >= 1024 ? `${(t.ramKB / 1024).toFixed(0)} MB` : `${t.ramKB} KB`} RAM
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="p-3 rounded-lg bg-status-error/10 border border-status-error/20">
          <p className="text-sm text-status-error">
            <strong>Illustrative vulnerability:</strong> The DUKPT symmetric derivation chain is
            quantum-safe when it uses AES; older 3DES chains should move to AES. In the fictional
            RSA-based remote key loading case this module models at{' '}
            <InlineTooltip term="KIF">
              <strong>Key Injection Facilities</strong>
            </InlineTooltip>
            , the quantum attack point is the RSA key transport of the terminal&rsquo;s derived
            initial key. The BDK is meant to stay inside the authorized HSM: PCI PIN Security
            Requirements v3.1 (requirement 20-3) say base derivation keys must never be loaded onto
            POI devices, only the derived key. Compromising the BDK would allow deriving the
            transaction keys of every terminal that shares it, which is why it is kept in the HSM.
          </p>
        </div>

        <p className="text-sm text-muted-foreground">
          <strong className="text-foreground">What certifies the device.</strong> PCI SSC assigns
          and lists PIN Transaction Security (PTS) approvals for HSMs and for point-of-interaction
          (POI) devices (
          <Link
            to="/library?ref=PCI-PTS-Listing-Field-Definitions"
            className="text-primary hover:underline"
          >
            PTS listing definitions
          </Link>
          ). Whether a PCI operational standard accepts a FIPS certificate in place of a PTS HSM
          approval is set in that standard&apos;s own requirement text, which this module does not
          state. Check any post-quantum change to key transport or terminal firmware against these
          approval regimes, not only against the algorithm.
        </p>

        <Link
          to="/learn/hsm-pqc?tab=workshop&step=0"
          className="inline-flex items-center gap-1.5 text-xs text-primary hover:text-primary-hover transition-colors font-medium"
        >
          <ArrowRight size={12} />
          Explore Payment HSMs in the HSM & PQC Module
        </Link>
        <SectionQuestions section="pos-terminals" />
      </LearnSection>

      {/* ── Section 7: Interbank Rails & Settlement ── */}
      <LearnSection
        sectionId="interbank-rails"
        title="7. Interbank Rails & Settlement"
        icon={<Landmark size={20} className="text-primary" />}
      >
        <p className="text-muted-foreground">
          Cards are only one half of the payments estate. The other half moves money between
          institutions — and it has a different threat profile, because settlement traffic is
          long-lived, highly structured, and traverses parties you do not control.
        </p>
        <div className="space-y-3">
          {SETTLEMENT_RAILS.map((rail) => (
            <div key={rail.id} className="p-4 rounded-lg bg-muted/50 border border-border">
              <h4 className="type-block-title">{rail.label}</h4>
              <p className="mt-1 text-sm text-muted-foreground">{rail.description}</p>
              <dl className="mt-3 grid gap-2 sm:grid-cols-3 text-sm">
                <div>
                  <dt className="type-eyebrow text-muted-foreground">Protected today by</dt>
                  <dd className="mt-0.5 text-foreground">{rail.classical}</dd>
                </div>
                <div>
                  <dt className="type-eyebrow text-muted-foreground">Data lifetime</dt>
                  <dd className="mt-0.5 text-foreground">{rail.dataLifetime}</dd>
                </div>
                <div>
                  <dt className="type-eyebrow text-muted-foreground">PQC posture</dt>
                  <dd className="mt-0.5 text-foreground">{rail.pqcPosture}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
        <div className="p-4 rounded-lg bg-status-warning/10 border border-status-warning/30">
          <p className="text-sm">
            <AlertTriangle size={14} className="inline mr-1.5 -mt-0.5 text-status-warning" />
            The correspondent chain is the structural problem: a payment crosses several
            institutions, each retaining its own records, and no participant can migrate the chain
            unilaterally. This is why the sector publishes jointly rather than per-bank.
          </p>
        </div>
        <Button variant="outline" onClick={() => onNavigateToWorkshop(6)} className="text-sm">
          Model settlement exposure in the Workshop <ArrowRight size={14} className="ml-1" />
        </Button>
        <SectionQuestions section="interbank-rails" />
      </LearnSection>

      {/* ── Section 8: Banking Key Management & Key Blocks ── */}
      <LearnSection
        sectionId="banking-key-management"
        title="8. Banking Key Management & Key Blocks"
        icon={<FileKey size={20} className="text-primary" />}
      >
        <p className="text-muted-foreground">{KEY_BLOCK_FACTS.what}</p>
        <p className="text-muted-foreground">{KEY_BLOCK_FACTS.controlVector}</p>

        <div className="p-4 rounded-lg bg-muted/50 border border-border">
          <h4 className="type-block-title">Cite the current standard, not the famous one</h4>
          <p className="mt-1 text-sm text-muted-foreground">
            The key-block specification most people name is{' '}
            <strong className="text-foreground">{KEY_BLOCK_FACTS.supersededStandard}</strong>. The
            current one is{' '}
            <strong className="text-foreground">{KEY_BLOCK_FACTS.currentStandard}</strong>.{' '}
            {KEY_BLOCK_FACTS.supersessionNote}
          </p>
        </div>

        <div className="p-4 rounded-lg bg-status-info/10 border border-status-info/30">
          <p className="text-sm text-muted-foreground">
            <strong className="text-foreground">
              Why this module teaches around those documents.
            </strong>{' '}
            {KEY_BLOCK_FACTS.paywallNote}
          </p>
        </div>

        <p className="text-muted-foreground">{KEY_BLOCK_FACTS.pciMandate}</p>

        <div className="p-4 rounded-lg bg-muted/50 border border-border space-y-2">
          <h4 className="type-block-title">
            Where payments cryptography stands, in the sector&rsquo;s own words
          </h4>
          <p className="text-sm text-muted-foreground">{EPC_PQC_POSITION.standardised}</p>
          <p className="text-sm text-muted-foreground">{EPC_PQC_POSITION.inPreparation}</p>
          <p className="text-sm text-muted-foreground">{EPC_PQC_POSITION.tlsDirection}</p>
          <p className="text-sm text-muted-foreground">{EPC_PQC_POSITION.hndlDriver}</p>
          <p className="text-sm text-muted-foreground">{EPC_PQC_POSITION.symmetricNote}</p>
          <p className="text-xs text-muted-foreground pt-1">
            Source: EPC 342-08 v16.0.1, 24 June 2026 —{' '}
            <Link
              to="/library?ref=EPC-342-08-v16-0-1-Guidelines-on-Cryptographic-Algorithms-Us"
              className="text-primary hover:underline"
            >
              open in the Library
            </Link>
            .
          </p>
          <p className="text-sm text-muted-foreground border-t border-border pt-2">
            <strong className="text-foreground">Since that text:</strong>{' '}
            {EPC_PQC_POSITION.tlsUpdate}{' '}
            <Link to="/library?ref=RFC-10024" className="text-primary hover:underline">
              RFC 10024 in the Library
            </Link>
            .
          </p>
        </div>
        <SectionQuestions section="banking-key-management" />
      </LearnSection>

      {/* ── Section 9: Sector Regulation & Deadlines ── */}
      <LearnSection
        sectionId="sector-regulation"
        title="9. Sector Regulation & Deadlines"
        icon={<Scale size={20} className="text-primary" />}
      >
        <p className="text-muted-foreground">
          No single authority sets the financial sector&rsquo;s post-quantum timetable. The nine
          bodies below include global, regional and national ones, and most of them issue guidance
          that binds nobody, so which rules bind a given institution depends on where it is
          regulated — not on where it operates.
        </p>
        <div className="space-y-2">
          {SECTOR_BODIES.map((b) => (
            <div
              key={b.id}
              className="flex flex-wrap items-baseline gap-2 p-3 rounded-lg bg-muted/50 border border-border"
            >
              <Link
                to={`/library?ref=${encodeURIComponent(b.libraryRef)}`}
                className="font-medium text-primary hover:underline"
              >
                {b.label}
              </Link>
              <span className="text-xs px-2 py-0.5 rounded-full bg-background text-muted-foreground">
                {b.jurisdiction}
              </span>
              <p className="w-full text-sm text-muted-foreground">{b.contribution}</p>
            </div>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          Unlike Government &amp; Defense, none of these carries a dated{' '}
          <strong className="text-foreground">algorithm</strong> mandate of the CNSA 2.0 kind —
          nothing here names a specific algorithm and a date it must be running by. The EU NIS CG
          Coordinated Implementation Roadmap (above) is the closest exception: it sets a dated{' '}
          <strong className="text-foreground">transition expectation</strong> for EU Member States —
          high-risk use cases transitioned by end-2030 — that reaches EU-regulated banks indirectly
          through NIS2 and DORA&rsquo;s cryptography rules, which expect firms to keep up with
          advances in cryptanalysis. It is a roadmap of the NIS Cooperation Group that follows a
          Commission Recommendation, not a law, and it names no algorithm. The Nacha roadmap (above)
          is a recommendation, not a mandate: an industry alliance project team recommends that all
          requests for information and proposals require vendors to be quantum-safe by 2030.
          Otherwise, the sector&rsquo;s pressure comes from operational-resilience regulation and
          from harvest-now-decrypt-later exposure, not from a compliance cliff.
        </p>
        <p className="text-sm text-muted-foreground border-l-2 border-border pl-3">
          <strong className="text-foreground">Out of scope.</strong> This module covers card
          payments, interbank rails, and — as of the next section — open banking APIs and PSD2
          Strong Customer Authentication. Instant-payment schemes (SEPA Instant, FedNow) and central
          bank digital currencies raise their own post-quantum questions — different threat models,
          different standards bodies — that this module does not address. They are not covered here
          because the library does not yet hold a substantive PQC source for either; this note will
          be narrowed further once one is acquired, not expanded from general knowledge.
        </p>
        <SectionQuestions section="sector-regulation" />
      </LearnSection>

      {/* ── Section 10: Open Banking & PSD2 Strong Customer Authentication ── */}
      <LearnSection
        sectionId="open-banking-psd2"
        title="10. Open Banking & PSD2 Strong Customer Authentication"
        icon={<ArrowRightLeft size={20} className="text-primary" />}
      >
        <p className="text-muted-foreground">
          Open banking gives account information service providers (AISPs) and payment initiation
          service providers (PISPs) — often fintechs, not banks — programmatic access to a
          customer&rsquo;s account at their bank. In the EU this is not a voluntary API program; it
          rests on rights in{' '}
          <Link
            to="/library?ref=PSD2-Directive-EU-2015-2366"
            className="text-primary hover:underline"
          >
            PSD2
          </Link>
          : Article 66 gives a payer the right to use a payment initiation service, and Article 67
          gives a payment service user the right to use account information services, in each case
          where the payment account is accessible online. Separately, Article 97 requires strong
          customer authentication (SCA) when the payer accesses its payment account online,
          initiates an electronic payment transaction, or carries out an action through a remote
          channel that may imply a risk of payment fraud; the RTS requires two or more elements from
          knowledge, possession and inherence. Only for electronic remote payment transactions does
          Article 97(2) add elements that dynamically link the transaction to a specific amount and
          payee. Article 97(4) applies that dynamic-linking paragraph to payments initiated through
          a payment initiation service provider, but applies only paragraphs 1 and 3 to information
          requested through an account information service provider, so reading account data does
          not carry a dynamic-linking obligation. The RTS also sets exemptions from SCA (for example
          for limited access to balances and recent transactions, and for low-value contactless
          payments), so SCA is not applied in every case. This describes the texts as adopted; the
          RTS has since been amended (for example by Delegated Regulation (EU) 2022/2360 on
          account-information access) and the EU Payment Services Regulation that will replace part
          of these rules was signed on 16 December 2026, so check the current consolidated text.
        </p>
        <div className="p-4 rounded-lg bg-muted/50 border border-border space-y-2">
          <h4 className="type-block-title">
            The RTS on SCA (Commission Delegated Regulation (EU) 2018/389)
          </h4>
          <p className="text-sm text-muted-foreground">
            PSD2 sets the legal requirement; the RTS is where the technical shape of it lives — and
            where the cryptography actually shows up.
          </p>
          <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
            <li>
              <strong className="text-foreground">Access interface (Art. 30&ndash;31).</strong> A
              bank (an account servicing payment service provider) that offers a payment account
              accessible online must have in place at least one interface through which AISPs, PISPs
              and card-based payment instrument issuers can identify themselves and communicate
              securely, to request account information and to initiate payment orders (Art. 30(1)).
              Art. 31 lets the bank meet this with a dedicated interface or by allowing those
              providers to use the interfaces its own customers use for authentication and
              communication. A dedicated API is the common implementation, not the only legal form.
            </li>
            <li>
              <strong className="text-foreground">
                Contingency measures and fallback (Art. 33).
              </strong>{' '}
              A bank that chose a dedicated interface must plan contingency measures for when that
              interface does not perform as Art. 32 requires (the same availability and performance
              as the interfaces its own customers use) or is unexpectedly unavailable; Art. 33(1)
              allows unplanned unavailability to be presumed once five consecutive requests go
              unanswered for 30 seconds. As part of that mechanism, third-party providers are
              allowed to use the interfaces the bank offers its own customers until the dedicated
              interface is restored (Art. 33(4)). A bank is released from setting up that fallback
              only where its national competent authority, after consulting the EBA, exempts it, and
              only if the dedicated interface meets all four conditions of Art. 33(6): it complies
              with the Art. 32 obligations; it was designed and tested to the satisfaction of the
              providers that use it; it has been widely used by providers for at least three months;
              and any problem with it has been resolved without undue delay. Three months of use is
              one condition, not an exemption by itself, and the authority must revoke the exemption
              if conditions (a) and (d) are not met for more than two consecutive calendar weeks
              (Art. 33(7)). This describes the regulation as published on 13 March 2018; check the
              current text.
            </li>
            <li>
              <strong className="text-foreground">eIDAS qualified certificates (Art. 34).</strong>{' '}
              AISPs, PISPs, and banks identify themselves to each other using qualified certificates
              for website authentication (QWAC) or electronic seals (QSealC) under eIDAS — the same
              certificate framework{' '}
              <Link to="/learn/digital-id" className="text-primary hover:underline">
                the Digital ID module
              </Link>{' '}
              covers for the EUDI Wallet.
            </li>
            <li>
              <strong className="text-foreground">Channel encryption (Art. 35).</strong> The
              regulation requires &ldquo;strong and widely recognised encryption techniques&rdquo;
              for the communication channel — it names no algorithm and no TLS version. That wording
              is deliberately technology-neutral: migrating a dedicated interface to hybrid ML-KEM
              TLS needs no legislative change, only an implementation one.
            </li>
          </ul>
          <p className="text-xs text-muted-foreground pt-1">
            Sources:{' '}
            <Link
              to="/library?ref=PSD2-Directive-EU-2015-2366"
              className="text-primary hover:underline"
            >
              Directive (EU) 2015/2366, Art. 66, 67, 97
            </Link>
            ;{' '}
            <Link to="/library?ref=EBA-RTS-SCA-2018-389" className="text-primary hover:underline">
              Commission Delegated Regulation (EU) 2018/389, Art. 4, 5, 10, 11, 30, 31, 33, 34, 35
            </Link>
            .
          </p>
        </div>
        <p className="text-sm text-muted-foreground border-l-2 border-border pl-3">
          <strong className="text-foreground">One published technical specification</strong> for the
          dedicated-interface option is the Berlin Group&rsquo;s NextGenPSD2 Framework, which its
          own site describes as &ldquo;a detailed Access to Account Open Banking Framework with
          conceptual, logical and physical data models&rdquo;. This module does not cite the
          specification&rsquo;s content or say how widely it is used.
        </p>
        <SectionQuestions section="open-banking-psd2" />
      </LearnSection>

      {/* ── Section 11: Quantum Threats to Payment Systems ── */}
      <LearnSection
        sectionId="quantum-threats"
        title="11. Quantum Threats to Payment Systems"
        icon={<ShieldAlert size={20} className="text-primary" />}
      >
        <p className="text-muted-foreground">
          The payment ecosystem faces multiple quantum threat vectors, from offline card
          authentication to key injection infrastructure. The global fleet includes{' '}
          <strong className="text-foreground">{EMV_CARD_POPULATION.count} EMV Chip cards</strong> (
          {EMV_CARD_POPULATION.asOf}, EMVCo). This context helps explain the coordination challenge;
          it does not count the RSA-dependent subset or set a replacement duration.
        </p>

        <div className="glass-panel p-4">
          <h3 className="type-block-title mb-3">
            Payment Component Risk Summary (years show the illustrative migration timeline)
          </h3>
          <div className="divide-y divide-border">
            {MIGRATION_VECTORS.filter((v) => v.severity === 'critical' || v.severity === 'high')
              .slice(0, 6)
              .map((v) => (
                <div key={v.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <span
                    className={`shrink-0 px-2 py-0.5 rounded text-xs font-medium border ${SEVERITY_COLORS[v.severity]}`}
                  >
                    {SEVERITY_LABELS[v.severity]}
                  </span>
                  <span className="text-sm text-foreground flex-1">{v.componentLabel}</span>
                  {v.hndlExposure && (
                    <AlertTriangle size={14} className="text-status-warning shrink-0" />
                  )}
                  <span className="text-xs text-muted-foreground shrink-0">
                    {v.migrationTimeline}
                  </span>
                </div>
              ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="glass-panel p-3 text-center">
            <div className="type-stat text-status-error">{criticalVectors}</div>
            <div className="text-xs text-muted-foreground">Critical Vectors</div>
          </div>
          <div className="glass-panel p-3 text-center">
            <div className="type-stat text-status-warning">
              {MIGRATION_VECTORS.filter((v) => v.hndlExposure).length}
            </div>
            <div className="text-xs text-muted-foreground">
              HNDL Exposed (of the 10 components in the Workshop)
            </div>
          </div>
          <div className="glass-panel p-3 text-center">
            <div className="type-stat text-primary">
              {reviewedNetworks}/{PAYMENT_NETWORKS.length}
            </div>
            <div className="text-xs text-muted-foreground">Network Profiles Reviewed</div>
          </div>
        </div>
        <SectionQuestions section="quantum-threats" />
      </LearnSection>

      {/* ── Section 12: PQC Migration Landscape ── */}
      <LearnSection
        sectionId="migration-landscape"
        title="12. PQC Migration Landscape"
        icon={<Lock size={20} className="text-primary" />}
      >
        <p className="text-muted-foreground">
          The payment industry is at an inflection point. EMVCo does not expect quantum computing to
          threaten EMV infrastructure before <strong className="text-foreground">2040</strong> — its
          2024 statement calls the threat unlikely before then — while the G7 Cyber Expert Group
          points to <strong className="text-foreground">the early 2030s</strong> for the most
          critical financial systems, against a broader{' '}
          <strong className="text-foreground">2035</strong> horizon. The G7 CEG is explicit that
          this is not a deadline: the period &ldquo;is reflective of the variety of envisaged
          approaches taken across G7 jurisdictions&rdquo;, and the statement &ldquo;does not set
          guidance or regulatory expectations&rdquo;. Among the card networks,{' '}
          <strong className="text-foreground">Mastercard</strong> has published financial-sector
          migration guidance and described prototype testing;{' '}
          <strong className="text-foreground">Visa</strong> has published quantum-readiness steps
          for stablecoins and digital payments; and{' '}
          <strong className="text-foreground">American Express</strong> publicly describes an
          enterprise PQC-readiness and crypto-agility program. UnionPay and Discover have no
          network-specific public roadmap located in this review, so their rows show the shared
          EMVCo work separately from a clearly labeled tentative dependency plan.
        </p>

        <div className="glass-panel p-4 space-y-3">
          <h3 className="type-block-title">Key Migration Factors</h3>
          <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1.5">
            <li>
              <strong className="text-foreground">FN-DSA (Falcon, FIPS 206 in development):</strong>{' '}
              Compact signatures (666 B, a fixed padded size, vs ML-DSA&apos;s 2,420 B) make it
              attractive for constrained card chips on size alone. EMVCo&apos;s March 2024 position
              statement named no post-quantum algorithm for EMV cards. Its second statement, of 24
              August 2026, looks deeper at the quantum timeline. Early card-side evidence was
              research, such as a 2022 IDEMIA prototype that tried Falcon and Dilithium on a banking
              card; in October 2026 IDEMIA Secure Transactions announced the first EMVCo-certified
              payment card platform with access to post-quantum algorithms
            </li>
            <li>
              <strong className="text-foreground">Hybrid approach:</strong> Dual-signature cards
              (RSA + FN-DSA) during transition enable backwards compatibility with legacy terminals
            </li>
            <li>
              <strong className="text-foreground">Card replacement cycle:</strong> an assumed 3-5
              years per card fleet (this module&apos;s estimate, not a sourced figure) — on that
              assumption, cards issued today could stay in circulation until about 2029-2031
            </li>
            <li>
              <strong className="text-foreground">HSM dependency:</strong> Payment HSMs must support
              PQC key wrapping before keys can be delivered to terminals under PQC protection. PCI
              PTS HSM v5.0 (announced 18 May 2026) adds, in PCI SSC&rsquo;s words, &ldquo;support
              for post-quantum cryptography considerations&rdquo;; the announcement names no
              post-quantum algorithm (
              <Link
                to="/library?ref=PCI-SSC-Blog-Publishes-PTS-HSM-v5-0"
                className="text-primary underline"
              >
                PCI SSC announcement
              </Link>
              ). Separately, the PTS listing&apos;s expiry table gives HSM v4.x &ldquo;Expiration of
              Requirements Approval&rdquo; June 2027 and &ldquo;Expiration of Device Models&rdquo;
              April 2033 (
              <Link
                to="/library?ref=PCI-PTS-Listing-Field-Definitions"
                className="text-primary underline"
              >
                PTS listing definitions
              </Link>
              ): those are approval-expiry dates, not post-quantum deadlines
            </li>
            <li>
              <strong className="text-foreground">PCI P2PE and PKCS#11:</strong> The public P2PE
              pages (the program page and the P2PE v3.2 announcement) do not mention post-quantum
              cryptography, so this module states no P2PE algorithm requirement or deadline (
              <Link to="/library?ref=PCI-SSC-P2PE-Program-Page" className="text-primary underline">
                P2PE program page
              </Link>
              ). On the interface side, PKCS#11 v3.2 (OASIS Standard, 3 June 2026) now defines
              ML-KEM key-encapsulation mechanisms (
              <Link to="/library?ref=PKCS11-V32-OS-OASIS" className="text-primary underline">
                PKCS#11 v3.2
              </Link>
              )
            </li>
            {/* NARROWED 2026-08-23. This read "v4.0.1 is the current standard — there is no
                v5.0. PCI SSC opened a six-week request for comments on it on 3 June 2026".
                Neither half was sourceable: nothing in the library supports the negative or the
                date, PCI SSC's own page is JS-rendered so no version string is retrievable, and
                the only "v5.0" in our evidence is PCI PTS HSM v5.0 — a DIFFERENT standard, which
                is a plausible origin for the confusion. What remains is checkable: the library
                holds PCI DSS v4.0.1, and that 794,273-character document contains zero
                occurrences of "post-quantum", "quantum", "ML-KEM", "ML-DSA" or "FIPS 203". */}
            <li>
              <strong className="text-foreground">PCI DSS alignment:</strong> this module works
              against PCI DSS v4.0.1, the version in the standards library. It is a limited revision
              that neither adds nor deletes requirements
            </li>
          </ul>
        </div>
        <SectionQuestions section="migration-landscape" />
      </LearnSection>

      <div className="flex items-center justify-start">
        <RoleButton emphasis="primary" onClick={() => onNavigateToWorkshop()}>
          <ShieldCheck size={16} className="mr-2" />
          Start Workshop
        </RoleButton>
      </div>
      <ReadingCompleteButton />
    </div>
  )
}
