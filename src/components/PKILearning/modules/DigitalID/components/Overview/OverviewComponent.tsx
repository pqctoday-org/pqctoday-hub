// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import React from 'react'
import {
  BookOpen,
  Shield,
  FileText,
  Users,
  Globe,
  Lock,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { useSectionAnchors } from '@/components/PKILearning/common/LearnSection'
import { Button } from '@/components/ui/button'
import { EudiPqcReadinessLadderVisual, EudiTrustBoundaryVisual } from '../DigitalIDVisuals'

interface OverviewComponentProps {
  onNavigateTo: (stepId: string) => void
}

export const OverviewComponent: React.FC<OverviewComponentProps> = ({ onNavigateTo }) => {
  // Makes the data-section-id anchors below live: URL-driven scroll plus
  // per-section read tracking. Deliberately NOT LearnSection accordions —
  // this tab is meant to read as continuous prose.
  useSectionAnchors()

  return (
    <div className="space-y-6 w-full">
      {/* What is eIDAS 2.0? */}
      <section data-section-id="eidas" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <BookOpen size={20} /> What is eIDAS 2.0?
        </h2>
        <p className="text-foreground/80 leading-relaxed">
          The European Digital Identity Regulation (
          <InlineTooltip term="eIDAS 2.0">eIDAS 2.0</InlineTooltip>, Regulation EU 2024/1183)
          entered into force on 20 May 2024 and mandates that all 27 EU member states provide people
          and organizations with at least one{' '}
          <InlineTooltip term="EUDI Wallet">EUDI Wallet</InlineTooltip> by December 2026. Unlike
          eIDAS 1.0 where national eID notification was voluntary, eIDAS 2.0 requires every Member
          State to offer a digital identity wallet, while using one stays voluntary — creating a
          pan-European trust framework for identity, attestations, and qualified electronic
          signatures.
        </p>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-border">
          <div className="py-3 first:pt-0 sm:py-0 sm:px-3 sm:first:pl-0">
            <div className="type-block-title text-primary mb-1">eIDAS 1.0 (2014)</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>National eID notification voluntary</li>
              <li>
                Qualified trust services in 5 areas: signatures, seals, time stamps, registered
                delivery and website certificates
              </li>
              <li>No wallet framework</li>
              <li>Limited cross-border recognition</li>
            </ul>
          </div>
          <div className="py-3 sm:py-0 sm:px-3">
            <div className="type-block-title text-success mb-1">eIDAS 2.0 (2024)</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>EUDI Wallet mandatory for all states</li>
              <li>Electronic attestations of attributes (EAA), including qualified ones (QEAA)</li>
              <li>Full cross-border mutual recognition</li>
              <li>Some private services must accept the wallet</li>
            </ul>
          </div>
          <div className="py-3 last:pb-0 sm:py-0 sm:px-3 sm:last:pr-0">
            <div className="type-block-title text-warning mb-1">Key Deadlines</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>20 May 2024: Regulation entered into force</li>
              <li>Nov 2024: Five implementing regulations adopted (published 4 Dec)</li>
              <li>24 Dec 2026: legal deadline for Member States to provide at least one wallet</li>
              <li>
                Late 2027: private services that must use strong user authentication accept the
                wallet when the user asks (micro and small enterprises excepted)
              </li>
            </ul>
          </div>
        </div>
        <SectionQuestions section="eidas" />
      </section>

      {/* Credential Formats */}
      <section data-section-id="credential-formats" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <FileText size={20} /> Credential Formats: mdoc vs SD-JWT
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-4">
          The EUDI Architecture Reference Framework (ARF) makes two attestation formats mandatory,
          and adds W3C Verifiable Credentials Data Model v2.0 as an optional third. Both mandatory
          formats enable{' '}
          <InlineTooltip term="Selective Disclosure">selective disclosure</InlineTooltip>, but serve
          different use cases.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-border">
          <div className="pb-4 sm:pb-0 sm:pr-4">
            <div className="type-block-title text-primary mb-2">mso_mdoc (ISO 18013-5)</div>
            <ul className="text-xs text-muted-foreground space-y-1.5">
              <li>
                <span className="font-medium text-foreground">Encoding:</span> CBOR (binary)
              </li>
              <li>
                <span className="font-medium text-foreground">Optimized for:</span> Proximity — NFC,
                BLE (in-person verification)
              </li>
              <li>
                <span className="font-medium text-foreground">Namespace:</span>{' '}
                eu.europa.ec.eudi.pid.1
              </li>
              <li>
                <span className="font-medium text-foreground">Device proof:</span> a device
                signature (for example ECDSA) or a MAC (HMAC 256/256 over an ECDH-derived key)
              </li>
              <li>
                <span className="font-medium text-foreground">Used in this module:</span> PID
                credential
              </li>
            </ul>
          </div>
          <div className="pt-4 sm:pt-0 sm:pl-4">
            <div className="type-block-title text-success mb-2">
              dc+sd-jwt (<InlineTooltip term="SD-JWT">SD-JWT</InlineTooltip> VC, built on SD-JWT RFC
              9901)
            </div>
            <ul className="text-xs text-muted-foreground space-y-1.5">
              <li>
                <span className="font-medium text-foreground">Encoding:</span> JSON (text-based)
              </li>
              <li>
                <span className="font-medium text-foreground">Optimized for:</span> Remote — online
                services, APIs
              </li>
              <li>
                <span className="font-medium text-foreground">Disclosure:</span> Hash-based
                selective claims
              </li>
              <li>
                <span className="font-medium text-foreground">Used in this module:</span> Diploma
                attestation
              </li>
            </ul>
          </div>
        </div>
        <SectionQuestions section="credential-formats" />
      </section>

      {/* Trust Framework */}
      <section data-section-id="trust-framework" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Shield size={20} /> Trust Framework
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-4">
          EUDI establishes a layered trust chain.{' '}
          <InlineTooltip term="Relying Party">Relying Parties</InlineTooltip> can verify credential
          authenticity without contacting the issuer, using public trust infrastructure.
        </p>
        <div className="flex flex-col divide-y divide-border text-sm">
          <div className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
            <Globe className="w-5 h-5 text-primary shrink-0" />
            <div>
              <span className="font-medium">National Trusted Lists</span>
              <span className="text-xs text-muted-foreground block">
                Each member state publishes a machine-readable list of Qualified Trust Service
                Providers (QTSPs).
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
            <Users className="w-5 h-5 text-success shrink-0" />
            <div>
              <span className="font-medium">
                <InlineTooltip term="QTSP">QTSPs (Qualified Trust Service Providers)</InlineTooltip>
              </span>
              <span className="text-xs text-muted-foreground block">
                Certified organizations that issue qualified attestations (QEAA) and provide the
                qualified certificates and services behind qualified electronic signatures ({' '}
                <InlineTooltip term="Qualified Electronic Signature">QES</InlineTooltip>).
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
            <Lock className="w-5 h-5 text-warning shrink-0" />
            <div>
              <span className="font-medium">Lists of Trusted Entities (LoTE)</span>
              <span className="text-xs text-muted-foreground block">
                PID Providers and Wallet Providers are not trust service providers, so their trust
                anchors (the public keys a verifier starts from) are published in these lists, not
                in the national Trusted Lists. A PID signature is checked against the PID Provider
                list.
              </span>
            </div>
          </div>
        </div>
        <div className="mt-4">
          <EudiTrustBoundaryVisual />
        </div>
        <SectionQuestions section="trust-framework" />
      </section>

      {/* Privacy & Data Minimization */}
      <section data-section-id="privacy" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Lock size={20} /> Privacy by Design
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-4">
          Regulation (EU) 2024/1183 sets privacy goals for the EUDI Wallet. Selective disclosure is
          meant to be a basic design feature that reinforces data minimization. A relying party
          registers the data it intends to request and may not request other data (Article 5b). The
          wallet&apos;s technical framework must not let attestation providers or other parties
          track, link or correlate a user&apos;s transactions without the user&apos;s explicit
          authorization, and must enable privacy-preserving techniques that ensure unlinkability
          where the attestation does not require identifying the user (Article 5a(16)). A credential
          format supplies only part of this: whether a request meets GDPR Art. 5(1)(c) (data
          adequate, relevant and limited to what is necessary for the purpose) also depends on what
          the verifier asks for and why.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-border">
          <div className="py-3 first:pt-0 sm:py-0 sm:px-3 sm:first:pl-0">
            <div className="type-block-title text-primary mb-1">Selective Disclosure</div>
            <p className="text-xs text-muted-foreground">
              The holder reveals only chosen attributes; SD-JWT conceals the value of claims that
              are not revealed. Disclosed claims can still identify or link the holder (a tax number
              does), and the format does not decide what a verifier should ask for.
            </p>
          </div>
          <div className="py-3 sm:py-0 sm:px-3">
            <div className="type-block-title text-success mb-1">Unlinkability</div>
            <p className="text-xs text-muted-foreground">
              A goal with limits, not an automatic property. Presenting one credential to several
              verifiers lets colluding verifiers recognize it. Batch issuance (a separate
              credential, with new key-binding keys and salts, for each verifier or session) can
              address verifier/verifier and presentation linkability; issuer/verifier collusion
              cannot be prevented in salted-hash formats such as SD-JWT and mDL/mDoc (RFC 9901,
              section 10.1). This workshop does not implement batch issuance or unlinkability.
            </p>
          </div>
          <div className="py-3 last:pb-0 sm:py-0 sm:px-3 sm:last:pr-0">
            <div className="type-block-title text-warning mb-1">Data Minimization</div>
            <p className="text-xs text-muted-foreground">
              The wallet can show what is requested; the relying party decides what to request and
              must keep to its registered purpose. In a production wallet, look for a stated purpose
              for each request, a warning when a request exceeds what was registered, and an easy
              way to decline. Whether a request is lawful is a legal assessment this module does not
              make.
            </p>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-3">
          Threat model for these limits: verifiers that ask for more than they need, verifiers that
          collude with each other or with the issuer, and observers who correlate fixed identifiers
          such as the issuer signature, the key-binding key and timestamps. The workshop uses sample
          credentials, so repeated presentations of the same credential are linkable by design.
        </p>
        <SectionQuestions section="privacy" />
      </section>

      {/* PQC Readiness */}
      <section data-section-id="pqc-readiness" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <AlertTriangle size={20} /> Post-Quantum Readiness
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-3">
          The OpenID4VP and OpenID4VCI specifications use classical{' '}
          <InlineTooltip term="ECDSA">ECDSA</InlineTooltip> (for example ECDSA with SHA-256 on a
          P-256 key) in most of their examples. A future large quantum computer could forge such
          signatures. The eIDAS 2.0 regulation text and the ARF text we checked do not mention
          quantum computing. The SD-JWT standard (RFC 9901) leaves the choice of signature algorithm
          to the application, including post-quantum algorithms &ldquo;when they are ready&rdquo;.
          NIST has standardized <InlineTooltip term="ML-DSA">ML-DSA</InlineTooltip> and{' '}
          <InlineTooltip term="SLH-DSA">SLH-DSA</InlineTooltip> as post-quantum signatures. ETSI TS
          119 312 V2.2.1 says that where protection against quantum attacks is required, ECDSA shall
          not be used alone: it has to be part of a hybrid signature (classical and post-quantum
          together) or be replaced by a post-quantum algorithm.
        </p>
        <div className="mb-3">
          <div className="text-xs font-bold text-foreground mb-1">
            NIS Cooperation Group Coordinated Implementation Roadmap, Part 1, version 1.1 (11 June
            2025): a recommended timeline for Member States
          </div>
          <ul className="text-xs text-muted-foreground space-y-1">
            <li>
              By 31 Dec 2026: First Steps implemented and initial national PQC transition roadmaps
              established; planning and pilots for high- and medium-risk use cases started
            </li>
            <li>
              By 31 Dec 2030: Next Steps implemented; PQC transition for high-risk use cases
              completed; quantum-safe software and firmware upgrades enabled by default
            </li>
            <li>
              By 31 Dec 2035: transition for medium-risk use cases completed; low-risk use cases as
              far as feasible
            </li>
          </ul>
          <p className="text-xs text-muted-foreground mt-2">
            The roadmap does not mention the EUDI Wallet by name; placing wallet components in a
            risk class is this module&apos;s planning judgment. Where the dates cannot be met, the
            roadmap says the individual risk has to be evaluated.
          </p>
        </div>
        <p className="text-xs text-muted-foreground">
          This simulation uses classical algorithms such as ECDSA. The December 2026 edition of
          ETSI&apos;s cryptographic suites specification (TS 119 312 V2.2.1) adds clauses on the
          EUDI Wallet: one on privacy-preserving techniques such as zero-knowledge proofs, one on
          secure elements in phones. Which proof system a credential format uses is left to the
          wallet&apos;s own technical specifications.
        </p>
        <div className="mt-4">
          <EudiPqcReadinessLadderVisual />
        </div>
        <SectionQuestions section="pqc-readiness" />
      </section>

      {/* Large-Scale Pilots */}
      <section data-section-id="large-scale-pilots" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Globe size={20} /> Large-Scale Pilots
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-3">
          The EU funded four Large-Scale Pilots (LSPs) testing EUDI wallets across 26+ countries,
          followed by a second wave in 2025.
        </p>
        <div className="space-y-3">
          <div>
            <div className="text-xs font-medium text-muted-foreground mb-1.5">
              Wave 1 (2023&ndash;2025)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="p-2 rounded border bg-muted/30 text-center">
                <div className="font-bold text-foreground">DC4EU</div>
                <div className="text-muted-foreground">Education & Social Security</div>
              </div>
              <div className="p-2 rounded border bg-muted/30 text-center">
                <div className="font-bold text-foreground">EWC</div>
                <div className="text-muted-foreground">Travel & Org Identity</div>
              </div>
              <div className="p-2 rounded border bg-muted/30 text-center">
                <div className="font-bold text-foreground">NOBID</div>
                <div className="text-muted-foreground">Payments</div>
              </div>
              <div className="p-2 rounded border bg-muted/30 text-center">
                <div className="font-bold text-foreground">POTENTIAL</div>
                <div className="text-muted-foreground">
                  Government, banking, telecoms, mobile driving licences (mDL), e-signatures, health
                </div>
              </div>
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-muted-foreground mb-1.5">
              Wave 2 (2025&ndash;2027)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="p-2 rounded border bg-muted/30 text-center">
                <div className="font-bold text-foreground">APTITUDE</div>
                <div className="text-muted-foreground">Travel Credentials & Banking</div>
              </div>
              <div className="p-2 rounded border bg-muted/30 text-center">
                <div className="font-bold text-foreground">WE BUILD</div>
                <div className="text-muted-foreground">Business Identity (NL/SE)</div>
              </div>
            </div>
          </div>
        </div>
        <SectionQuestions section="large-scale-pilots" />
      </section>

      {/* Start CTA */}
      <div className="text-center py-4">
        <Button
          variant="ghost"
          onClick={() => onNavigateTo('wallet')}
          className="inline-flex items-center gap-2 px-6 py-3 bg-primary/20 border border-primary text-primary rounded-full hover:bg-primary/30 transition-colors font-medium max-md:min-h-touch"
        >
          Start the Simulation <ArrowRight size={16} />
        </Button>
      </div>

      <ReadingCompleteButton />
    </div>
  )
}
