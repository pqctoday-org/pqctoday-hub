// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import React from 'react'
import { useSectionAnchors } from '@/components/PKILearning/common/LearnSection'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { Shield, Eye, Bell, Map, Network, ArrowRight, Wrench } from 'lucide-react'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { NGFW_VENDORS, INSPECTION_CHALLENGES, IDS_RULE_CATEGORIES } from '../data/networkConstants'
import {
  VENDOR_MIGRATION_DATA,
  PQC_STATUS_LABELS,
  getVendorPqcStatus,
  type PQCStatusKey,
} from '../data/networkProviderData'
import { RoleButton } from '@/components/grammar'
import {
  MEASURED_HANDSHAKE_FACTS,
  formatBytes,
} from '@/components/PKILearning/common/protocolHandshakes/measuredHandshakeFacts'
import { SourcedSectionBody } from '@/components/PKILearning/common/SourcedSection'
import { NETWORK_OPERATIONS_SECTION } from '../data/networkOperationsSection'
import { CONTINGENCY_RECOVERY_SECTION } from '../data/contingencyRecoverySection'
import {
  NetworkInspectionBoundaryVisual,
  NetworkServerFlightByteBar,
} from './NetworkSecurityVisuals'

interface CollapsibleSectionProps {
  /** Kept for the call sites; the closed-section row has no icon slot. */
  icon?: React.ReactNode
  title: string
  defaultOpen?: boolean
  children: React.ReactNode
}

const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({ title, children }) => (
  <div className="border-b border-border pb-6">
    <h2 className="type-section-title mb-3 text-heading">{title}</h2>
    <div className="space-y-4 text-sm text-foreground/80">{children}</div>
  </div>
)

interface NetworkSecurityIntroductionProps {
  onNavigateToWorkshop: () => void
}

export const NetworkSecurityIntroduction: React.FC<NetworkSecurityIntroductionProps> = ({
  onNavigateToWorkshop,
}) => {
  useSectionAnchors()

  return (
    <div className="space-y-8 w-full">
      {/* Section 1: How PQC Changes Network Security */}
      <div data-section-id="pqc-network-impact" className="scroll-mt-20">
        <CollapsibleSection
          icon={<Shield size={24} className="text-primary" />}
          title="How PQC Changes Network Security Operations"
          defaultOpen
        >
          <p>
            Post-quantum cryptography introduces fundamental changes to network security operations
            that go beyond algorithm upgrades. Larger{' '}
            <InlineTooltip term="ML-DSA">ML-DSA</InlineTooltip> certificates (at ML-DSA-65, FIPS 204
            lists a 1,952 B public key and a 3,309 B signature), heavier{' '}
            <InlineTooltip term="TLS">TLS</InlineTooltip> handshakes, and new key exchange patterns
            challenge every component of a modern network security stack — from perimeter firewalls
            to inline DPI appliances.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-destructive/5 rounded-lg p-4 border border-destructive/20">
              <div className="text-xs font-bold text-status-error mb-2">Certificate Size</div>
              <div className="type-stat text-status-error mb-1">5.3 KB+</div>
              <p className="text-xs text-muted-foreground">
                One ML-DSA-65 certificate holds a 1,952 B public key and a 3,309 B signature (FIPS
                204 Table 2), before any other certificate field.
              </p>
            </div>
            <div className="bg-warning/5 rounded-lg p-4 border border-warning/20">
              <div className="text-xs font-bold text-status-warning mb-2">
                Measured TLS Handshake
              </div>
              <div className="type-stat text-status-warning mb-1">
                {formatBytes(MEASURED_HANDSHAKE_FACTS.pqc.totalBytes)} B
              </div>
              <p className="text-xs text-muted-foreground">
                In the Hub&apos;s sample capture, a handshake with ML-KEM-768 and ML-DSA-65 totals{' '}
                {formatBytes(MEASURED_HANDSHAKE_FACTS.pqc.totalBytes)} B, against{' '}
                {formatBytes(MEASURED_HANDSHAKE_FACTS.classical.totalBytes)} B for X25519 with
                RSA-2048 ({formatBytes(MEASURED_HANDSHAKE_FACTS.hybrid.totalBytes)} B for
                X25519MLKEM768 with RSA-2048). Sizes only; no inspection latency was measured.
              </p>
            </div>
            <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
              <div className="text-xs font-bold text-primary mb-2">Chain size vs RSA</div>
              <div className="type-stat text-primary mb-1">4.5x</div>
              <p className="text-xs text-muted-foreground">
                An IETF draft on C509, a more compact certificate format, gives 11,869 B for a
                two-certificate ML-DSA-65 X.509 chain in TLS against 2,656 B for an RSA chain.
              </p>
            </div>
          </div>

          <NetworkServerFlightByteBar />

          <div className="border-t border-border pt-4">
            <div className="text-sm font-bold text-foreground mb-3">Key Operational Impacts</div>
            <div className="space-y-2 text-xs text-muted-foreground">
              {[
                {
                  impact: 'Hardcoded Buffer Sizes',
                  detail:
                    'Many middleboxes have hardcoded buffer sizes or parsing assumptions that break with PQC-sized handshakes and certificates, so every middlebox on a production network path should be tested (Applied Quantum PQC Migration Framework v3.0, Phase 6).',
                },
                {
                  impact: 'CPU Saturation on Software DPI',
                  detail:
                    'Software-only DPI that performs ML-KEM key derivation has a different processing cost per connection than with ECDHE. No CPU figure is given here, so measure it on your own inspection devices.',
                },
                {
                  impact: 'IDS/IPS Signature Updates',
                  detail:
                    'Existing signatures for TLS handshake anomaly detection require updates to recognize hybrid KEM codepoints.',
                },
                {
                  impact: 'Vendor Migration Gaps',
                  detail:
                    'Not all vendors support PQC TLS inspection in 2026 — planning bypass policies for compliant traffic is necessary.',
                },
              ].map((item) => (
                <div key={item.impact} className="flex items-start gap-2">
                  <Shield size={12} className="text-primary shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-foreground">{item.impact}:</strong> {item.detail}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <div className="text-sm font-bold text-foreground mb-3">
              NGFW Vendor Readiness (2026)
            </div>
            <div
              className="overflow-x-auto"
              // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- required by WCAG: a scrollable region with no focusable content is unreachable by keyboard; making a scrollable region focusable is axe's documented fix for `scrollable-region-focusable` (same pattern as VpnSimulationPanel.tsx).
              tabIndex={0}
              role="region"
              aria-label="NGFW vendor readiness"
            >
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 px-2 text-muted-foreground font-medium">
                      Vendor
                    </th>
                    <th className="text-center py-2 px-2 text-muted-foreground font-medium">
                      PQC Status
                    </th>
                    <th className="text-center py-2 px-2 text-muted-foreground font-medium">
                      ML-KEM
                    </th>
                    <th className="text-center py-2 px-2 text-muted-foreground font-medium">
                      Roadmap Year
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {VENDOR_MIGRATION_DATA.slice(0, 4).map((v) => {
                    const status = PQC_STATUS_LABELS[getVendorPqcStatus(v)]
                    const kemStatus = PQC_STATUS_LABELS[v.mlKemStatus as PQCStatusKey]
                    return (
                      <tr key={v.id} className="border-b border-border/50">
                        <td className="py-2 px-2 font-bold text-foreground">{v.vendor}</td>
                        <td className="py-2 px-2 text-center">
                          <span
                            className={`type-small px-1.5 py-0.5 rounded border font-bold ${status.className}`}
                          >
                            {status.label}
                          </span>
                        </td>
                        <td className="py-2 px-2 text-center">
                          <span
                            className={`type-small px-1.5 py-0.5 rounded border font-bold ${kemStatus.className}`}
                          >
                            {kemStatus.label}
                          </span>
                        </td>
                        <td className="py-2 px-2 text-center font-mono text-muted-foreground">
                          {v.roadmapYear ?? 'Not stated'}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </CollapsibleSection>
        <SectionQuestions section="pqc-network-impact" />
      </div>

      {/* Section 2: TLS Inspection & DPI Challenges */}
      <div data-section-id="tls-inspection-pqc" className="scroll-mt-20">
        <CollapsibleSection
          icon={<Eye size={24} className="text-primary" />}
          title="TLS Inspection & Deep Packet Inspection Challenges"
        >
          <p>
            TLS inspection (SSL interception) is central to NGFW security operations. PQC migrations
            stress every assumption in inspection pipelines: buffer sizes, certificate parsing
            logic, hardware offload capacity, and session reassembly.
          </p>

          <p>
            An inspecting proxy holds two separate TLS sessions. If it does not support
            X25519MLKEM768, a session can settle on classical key exchange without the user
            noticing, or the connection is dropped. Check the negotiated group on both sides.
          </p>

          <NetworkInspectionBoundaryVisual />

          <div className="space-y-3">
            {INSPECTION_CHALLENGES.map((challenge) => (
              <div
                key={challenge.id}
                className={`rounded-lg p-4 border ${
                  challenge.severity === 'critical'
                    ? 'bg-destructive/5 border-destructive/30'
                    : challenge.severity === 'high'
                      ? 'bg-warning/5 border-warning/30'
                      : 'bg-muted/50 border-border'
                }`}
              >
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className="text-sm font-bold text-foreground">{challenge.title}</span>
                  <span
                    className={`type-small px-1.5 py-0.5 rounded border font-bold ${
                      challenge.severity === 'critical'
                        ? 'bg-destructive/10 text-status-error border-destructive/30'
                        : challenge.severity === 'high'
                          ? 'bg-warning/10 text-status-warning border-warning/30'
                          : 'bg-muted text-muted-foreground border-border'
                    }`}
                  >
                    {challenge.severity}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mb-2">{challenge.description}</p>
                <div className="bg-background/80 rounded px-3 py-2 border border-border">
                  <div className="type-small font-bold text-primary mb-1">Mitigation</div>
                  <p className="type-small text-muted-foreground">{challenge.mitigation}</p>
                </div>
              </div>
            ))}
          </div>
        </CollapsibleSection>
        <SectionQuestions section="tls-inspection-pqc" />
      </div>

      {/* Section 3: IDS/IPS Migration */}
      <div data-section-id="ids-ips-migration" className="scroll-mt-20">
        <CollapsibleSection
          icon={<Bell size={24} className="text-primary" />}
          title="IDS/IPS: Signature Updates & Algorithm Visibility"
        >
          <p>
            Intrusion detection and prevention systems must evolve to recognize{' '}
            <InlineTooltip term="hybrid cryptography">hybrid</InlineTooltip> PQC traffic patterns,
            detect certificate size anomalies, and notice when connections stop using the
            post-quantum part of hybrid key exchange. TLS 1.3 encrypts every handshake message after
            the ServerHello, so a passive tap sees the offered and chosen groups but not the
            certificates. Certificate rules need decrypted traffic (behind a TLS-inspecting proxy)
            or server and endpoint logs. In the list below, FP means false positive risk, and the
            coverage percentages are illustrative simulator settings, not measurements.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {IDS_RULE_CATEGORIES.slice(0, 4).map((rule) => (
              <div key={rule.id} className="border-t border-border pt-4">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className="text-xs font-bold text-foreground">{rule.name}</span>
                  <span
                    className={`type-small px-1.5 py-0.5 rounded border font-bold ${
                      rule.falsePositiveRisk === 'high'
                        ? 'bg-destructive/10 text-status-error border-destructive/30'
                        : rule.falsePositiveRisk === 'medium'
                          ? 'bg-warning/10 text-status-warning border-warning/30'
                          : 'bg-success/10 text-status-success border-success/30'
                    }`}
                  >
                    FP: {rule.falsePositiveRisk}
                  </span>
                  <span className="type-small text-muted-foreground">
                    {rule.detectionCoverage}% coverage
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{rule.description}</p>
              </div>
            ))}
          </div>

          <div className="border-t border-border pt-4">
            <div className="text-sm font-bold text-foreground mb-2">IDS Deployment Strategy</div>
            <div className="space-y-2 text-xs text-muted-foreground">
              {[
                'Phase 1 (Now): Enable inventory and hybrid KEM detection rules in log-only mode',
                'Phase 2 (early 2027): Enable certificate size threshold alerts with tuned thresholds, where traffic is decrypted',
                'Phase 3 (later in 2027): Add downgrade attack detection after a 30-day baseline that records which connections normally use hybrid key exchange',
              ].map((step) => (
                <div key={step} className="flex items-start gap-2">
                  <span className="text-primary shrink-0">•</span>
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </div>
        </CollapsibleSection>
        <SectionQuestions section="ids-ips-migration" />
      </div>

      {/* Section 4: Vendor Roadmaps */}
      <div data-section-id="vendor-roadmaps" className="scroll-mt-20">
        <CollapsibleSection
          icon={<Map size={24} className="text-primary" />}
          title="Cisco, Palo Alto, Fortinet, Juniper Migration Timelines"
        >
          <p>
            The four dominant enterprise NGFW vendors are at varying stages of PQC adoption.
            Planning infrastructure upgrades requires understanding not just current capabilities
            but the firmware and hardware upgrade paths required for full PQC TLS inspection
            support.
          </p>

          <div className="space-y-3">
            {NGFW_VENDORS.slice(0, 4).map((vendor) => (
              <div key={vendor.id} className="border-t border-border pt-4">
                <div className="flex items-start justify-between gap-2 mb-2 flex-wrap">
                  <div>
                    <div className="text-sm font-bold text-foreground">{vendor.name}</div>
                    <div className="type-small text-muted-foreground">{vendor.product}</div>
                  </div>
                  <div className="flex gap-1 flex-wrap">
                    <span
                      className={`type-small px-1.5 py-0.5 rounded border font-bold ${
                        vendor.pqcReadiness === 'ga'
                          ? 'bg-success/10 text-status-success border-success/30'
                          : vendor.pqcReadiness === 'beta'
                            ? 'bg-primary/10 text-primary border-primary/30'
                            : 'bg-warning/10 text-status-warning border-warning/30'
                      }`}
                    >
                      {vendor.pqcReadiness === 'ga'
                        ? 'GA'
                        : vendor.pqcReadiness === 'beta'
                          ? 'Partial'
                          : vendor.pqcReadiness === 'not-planned'
                            ? 'None today'
                            : 'Roadmap'}
                    </span>
                    <span className="type-small px-1.5 py-0.5 rounded border font-bold bg-muted text-muted-foreground border-border">
                      {vendor.roadmapYear ?? 'Not stated'}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">{vendor.notes}</p>
              </div>
            ))}
          </div>
        </CollapsibleSection>
        <SectionQuestions section="vendor-roadmaps" />
      </div>

      {/* Section 5: Zero Trust PQC */}
      <div data-section-id="zero-trust-pqc" className="scroll-mt-20">
        <CollapsibleSection
          icon={<Network size={24} className="text-primary" />}
          title="Zero Trust Network Access with PQC"
        >
          <p>
            Zero Trust architecture assumes no implicit trust based on network location. Every
            connection is authenticated, authorized, and encrypted.{' '}
            <InlineTooltip term="ZTNA">ZTNA</InlineTooltip> components face two different quantum
            risks, and each needs its own evidence.
          </p>
          <ul className="list-disc pl-5 space-y-1 text-xs text-muted-foreground">
            <li>
              <strong className="text-foreground">Confidentiality (HNDL).</strong> Traffic protected
              by a classical key exchange can be recorded now and decrypted later, so the key
              exchange on tunnels and TLS sessions migrates first. Evidence: which sessions carry
              data that must stay secret for how long, and whether the negotiated key exchange is
              hybrid or post-quantum.
            </li>
            <li>
              <strong className="text-foreground">Authentication (forgery).</strong> NIST IR 8547
              (final) notes that signatures are not vulnerable to HNDL: an authentication system
              stays secure as long as its algorithms and keys are secure when the authentication is
              performed, and must move to quantum-resistant algorithms once quantum computers able
              to break them become available. Evidence: which signature algorithms, certificates and
              trust anchors the IdP, policy engine and gateways use, and when each must be replaced.
              The migration still needs lead time because both parties and the PKI must be upgraded.
            </li>
          </ul>

          <div className="border-t border-border pt-4">
            <div className="text-sm font-bold text-foreground mb-3">
              ZTNA PQC Migration Priority
            </div>
            <p className="text-xs text-muted-foreground mb-3">
              Key exchange comes first wherever data must stay secret. The order below covers both
              signatures and key exchange; the signature migrations start with the Identity
              Provider.
            </p>
            <div className="space-y-2">
              {[
                {
                  component: 'Identity Provider (IdP)',
                  priority: 'Highest',
                  reason:
                    'IdP certificates anchor trust for all ZTNA decisions. A compromised IdP signature key invalidates all access policies.',
                  colorClass: 'text-status-error',
                  bg: 'bg-destructive/5 border-destructive/20',
                },
                {
                  component: 'Policy Engine / Policy Enforcement Point (PEP)',
                  priority: 'High',
                  reason:
                    'Policy enforcement channels must be quantum-safe to prevent MITM attacks on access control decisions.',
                  colorClass: 'text-status-warning',
                  bg: 'bg-warning/5 border-warning/20',
                },
                {
                  component: 'Application Access Gateway',
                  priority: 'High',
                  reason:
                    'External-facing TLS endpoint. First component to benefit from hybrid TLS deployment.',
                  colorClass: 'text-status-warning',
                  bg: 'bg-warning/5 border-warning/20',
                },
                {
                  component: 'Device Posture Assessment',
                  priority: 'Medium',
                  reason:
                    'Device certificates and attestation reports show whether a device may connect. They depend on what the device’s own hardware and software can sign.',
                  colorClass: 'text-primary',
                  bg: 'bg-primary/5 border-primary/20',
                },
                {
                  component: 'Micro-Segmentation',
                  priority: 'Medium',
                  reason:
                    'East-west IPsec/WireGuard tunnels. High volume means handshake overhead matters most. Measure it on your own hardware. For IPsec, ask the vendor whether ML-KEM is accelerated. The standard WireGuard protocol has no ML-KEM key exchange, so ask which post-quantum option the product adds.',
                  colorClass: 'text-primary',
                  bg: 'bg-primary/5 border-primary/20',
                },
              ].map((item) => (
                <div key={item.component} className={`rounded-lg p-3 border ${item.bg}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-foreground">{item.component}</span>
                    <span className={`type-small font-bold ${item.colorClass}`}>
                      Priority: {item.priority}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{item.reason}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <div className="text-sm font-bold text-foreground mb-2">
              NIST SP 800-207: Zero Trust Architecture
            </div>
            <p className="text-xs text-muted-foreground">
              NIST SP 800-207 (Zero Trust Architecture, 2020) predates PQC guidance and says nothing
              about it — its full text contains no mention of quantum, key encapsulation, or{' '}
              <InlineTooltip term="NIST SP 800-227">NIST SP 800-227</InlineTooltip> (2025), which
              covers KEMs generally rather than ZTNA. Read them together, not as one citing the
              other. Organizations implementing zero trust should plan PQC adoption in their ZTNA
              architecture against the authority that actually applies. For U.S. National Security
              Systems (NSS), the FAQ version 2.2 of the Commercial National Security Algorithm Suite
              2.0 (CNSA 2.0) records 2027, 2030 and 2031 milestones; the separate 2035 date is the
              broader objective of National Security Memorandum 10 (NSM-10). CNSA 2.0 does not
              generally require hybrid constructions.
            </p>
          </div>
        </CollapsibleSection>
        <SectionQuestions section="zero-trust-pqc" />
      </div>

      {/* Section 6: Network operations during the PQC transition */}
      <div data-section-id="network-operations-pqc" className="scroll-mt-20">
        <CollapsibleSection
          icon={<Wrench size={24} className="text-primary" />}
          title={NETWORK_OPERATIONS_SECTION.title}
        >
          <SourcedSectionBody section={NETWORK_OPERATIONS_SECTION} />
        </CollapsibleSection>
        <SectionQuestions section="network-operations-pqc" />
      </div>

      <div data-section-id="network-contingency-recovery" className="scroll-mt-20">
        <CollapsibleSection
          icon={<Wrench size={24} className="text-primary" />}
          title={CONTINGENCY_RECOVERY_SECTION.title}
        >
          <SourcedSectionBody section={CONTINGENCY_RECOVERY_SECTION} />
        </CollapsibleSection>
        <SectionQuestions section="network-contingency-recovery" />
      </div>

      {/* CTA */}
      <div className="text-center">
        <RoleButton
          emphasis="primary"
          onClick={onNavigateToWorkshop}
          className="inline-flex items-center gap-2 px-6 py-3 font-bold rounded-lg transition-colors"
        >
          Start Workshop <ArrowRight size={18} />
        </RoleButton>
        <p className="text-xs text-muted-foreground mt-2">
          Analyze NGFW cipher policies, simulate TLS inspection, and design a PQC-ready zero trust
          architecture.
        </p>
      </div>
      <ReadingCompleteButton />
    </div>
  )
}
