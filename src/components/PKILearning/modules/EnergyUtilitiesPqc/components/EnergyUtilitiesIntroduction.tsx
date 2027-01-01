// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import React from 'react'
import {
  Zap,
  ShieldAlert,
  Radio,
  Clock,
  Scale,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react'
import { useSectionAnchors } from '@/components/PKILearning/common/LearnSection'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { RoleButton } from '@/components/grammar'
import {
  EnergyGridTrustBoundaryVisual,
  GridFramePayloadByteBarVisual,
} from './EnergyUtilitiesVisuals'

interface EnergyUtilitiesIntroductionProps {
  onNavigateToWorkshop: (step?: number) => void
}

export const EnergyUtilitiesIntroduction: React.FC<EnergyUtilitiesIntroductionProps> = ({
  onNavigateToWorkshop,
}) => {
  useSectionAnchors()

  return (
    <div className="space-y-8">
      {/* Educational Scope Banner */}
      <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm text-foreground/85">
        <div className="flex items-start gap-3">
          <Zap size={18} className="mt-0.5 shrink-0 text-primary" />
          <div className="space-y-1">
            <p className="font-semibold text-foreground">
              Educational Scope &amp; Production Verification
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              This module uses fictional utility architectures, sample link budgets, and simulated
              asset lifecycles to teach how to plan post-quantum migration in energy and power-grid
              environments. Completing exercises here does not verify your deployed substations,
              SCADA gateways, or AMI fleets — apply the lab validation methods and vendor evidence
              checks below using your own OT/IT testbeds and production tools.
            </p>
          </div>
        </div>
      </div>

      {/* Section 1: Grid Threat Model & Protected Assets */}
      <section
        data-section-id="grid-threat-model"
        className="glass-panel p-6 space-y-4 scroll-mt-24"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 shrink-0">
            <ShieldAlert size={20} className="text-primary" />
          </div>
          <h2 className="type-section-title">
            1. Grid Threat Model: Services vs. Protected Assets
          </h2>
        </div>

        <p className="text-sm leading-relaxed text-foreground/85">
          Power grids face two distinct quantum risks. First,{' '}
          <InlineTooltip term="HNDL">harvest-now-decrypt-later (HNDL)</InlineTooltip> adversaries
          can record encrypted inter-control-center telemetry, grid topology transfers, and
          smart-meter backhaul today to decrypt later. Second, once a cryptographically relevant
          quantum computer (CRQC) arrives, forged classical signatures could authorize malicious
          breaker trips or counterfeit firmware updates on field devices that cannot be physically
          replaced overnight.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 divide-y md:divide-y-0 md:divide-x divide-border">
          <div className="pt-4 first:pt-0 md:pt-0 md:pl-4 md:first:pl-0 space-y-2">
            <h3 className="type-block-title">
              Distinguish Operational Services from Protected Assets
            </h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Always separate the <strong>operational grid service</strong> from the{' '}
              <strong>protected asset</strong>. The SCADA telemetry/control service, AMI head-end
              collection service, and substation firmware-update service are business and
              operational services. Long-lived grid topology records, customer metering histories,
              and field IED root-of-trust keys are the protected assets those services guard.
              Prioritization depends on both the asset’s confidentiality/trust lifetime and the
              service’s physical safety impact.
            </p>
          </div>
          <div className="pt-4 first:pt-0 md:pt-0 md:pl-4 md:first:pl-0 space-y-2">
            <h3 className="type-block-title">What to Evaluate in Production OT/IT Tooling</h3>
            <ul className="text-xs text-muted-foreground space-y-1.5 list-disc pl-4">
              <li>
                <strong>Passive OT network discovery:</strong> Can your sensor inspect TLS, IKEv2,
                DNP3-SA, and IEC 62351 handshakes without injecting active probes into deterministic
                substation LANs?
              </li>
              <li>
                <strong>Hardware-in-the-loop (HIL) relay &amp; gateway testbeds:</strong> Can you
                benchmark handshake fragmentation and trip latency before touching energized Bulk
                Electric System (BES) assets?
              </li>
              <li>
                <strong>Limitation:</strong> A paper architecture diagram or vendor brochure never
                proves live cipher negotiation — packet captures and HIL timing logs are required.
              </li>
            </ul>
          </div>
        </div>
        <EnergyGridTrustBoundaryVisual />
        <SectionQuestions section="grid-threat-model" />
      </section>

      {/* Section 2: Substation & SCADA Protocols */}
      <section
        data-section-id="substation-and-scada"
        className="glass-panel p-6 space-y-4 scroll-mt-24"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 shrink-0">
            <Radio size={20} className="text-primary" />
          </div>
          <h2 className="type-section-title">
            2. Substation &amp; SCADA Protocols: Real-Time Loops vs. Control Planes
          </h2>
        </div>

        <p className="text-sm leading-relaxed text-foreground/85">
          Grid protocols cannot adopt post-quantum algorithms uniformly. In an IEC 61850 digital
          substation secured by IEC 62351, Generic Object Oriented Substation Events (GOOSE) carry
          protection trip messages and Sampled Values (SV) carry voltage and current measurements,
          both in single Layer 2 Ethernet frames that carry at most 1,500 B. A GOOSE trip message
          has a transfer-time limit of <strong>3 ms</strong> (IEC 61850-5 class TT6). An{' '}
          <InlineTooltip term="ML-DSA">ML-DSA-44</InlineTooltip> signature is 2,420 B (and ML-DSA-65
          is 3,309 B) — exceeding a single Ethernet MTU and making per-frame asymmetric PQC
          signatures unusable inside the protection loop.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 divide-y md:divide-y-0 md:divide-x divide-border">
          <div className="pt-4 first:pt-0 md:pt-0 md:pl-4 md:first:pl-0 space-y-1.5">
            <h3 className="type-block-title">IEC 62351-6 &amp; GDOI (RFC 8052)</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Keep a symmetric MAC (<strong>AES-GMAC</strong> or <strong>HMAC-SHA-256</strong>) on
              the GOOSE/SV data plane. Move MMS supervisory TLS sessions to hybrid{' '}
              <InlineTooltip term="ML-KEM">ML-KEM-768</InlineTooltip> where products support it. The
              symmetric MACs are not the quantum weak point; the exchange that hands out their group
              keys is. That protocol, the Group Domain of Interpretation (GDOI), has no standard
              post-quantum option yet: it runs over an IKEv1-style exchange, not TLS, and IEC 62351
              has no post-quantum profile yet. Ask vendors and IEC TC57 for the path (the IETF’s
              successor is the IKEv2-based G-IKEv2, RFC 9838).
            </p>
          </div>
          <div className="pt-4 first:pt-0 md:pt-0 md:pl-4 md:first:pl-0 space-y-1.5">
            <h3 className="type-block-title">DNP3-SA (IEEE 1815)</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              DNP3 Secure Authentication authenticates critical telecontrol operations with HMAC and
              symmetric session keys. Protect update-key distribution and wrap WAN transport in
              hybrid <InlineTooltip term="TLS 1.3">TLS 1.3</InlineTooltip> (RFC 9846 / RFC 10024) or
              IKEv2 (RFC 9370).
            </p>
          </div>
          <div className="pt-4 first:pt-0 md:pt-0 md:pl-4 md:first:pl-0 space-y-1.5">
            <h3 className="type-block-title">SCADA WAN &amp; Failover Links</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Inter-control-center (ICCP/TASE.2) and substation WAN gateways should deploy hybrid
              ML-KEM-768 via RFC 10024 (<code className="text-xs">X25519MLKEM768</code>) and IKEv2
              RFC 9370 across both primary fiber and backup cellular/microwave paths. RFC 9370 only
              allows extra key exchanges; ML-KEM in IKEv2 is specified in
              draft-ietf-ipsecme-ikev2-mlkem (approved, awaiting RFC publication).
            </p>
          </div>
        </div>
        <GridFramePayloadByteBarVisual />
        <SectionQuestions section="substation-and-scada" />
      </section>

      {/* Section 3: AMI & Field Lifecycles */}
      <section
        data-section-id="ami-and-field-lifecycles"
        className="glass-panel p-6 space-y-4 scroll-mt-24"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 shrink-0">
            <Clock size={20} className="text-primary" />
          </div>
          <h2 className="type-section-title">
            3. AMI Smart Meters, DER Edge &amp; 15–25 Year Field Lifecycles
          </h2>
        </div>

        <p className="text-sm leading-relaxed text-foreground/85">
          Protection relays, remote terminal units (RTUs), smart meters (which use the DLMS/COSEM
          metering standard over IEEE 802.15.4g RF-mesh or NB-IoT radio), and utility-scale
          distributed energy resource (DER) inverters routinely remain energized for{' '}
          <strong>15 to 25 years</strong>. An asset installed today will still operate well past
          2040, so compare three numbers (Mosca’s rule). If the years you must protect an asset plus
          the years it takes to replace the fleet are more than the years until a quantum computer
          could break its cryptography, you need interim protection now, long before every site has
          been visited.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 divide-y md:divide-y-0 md:divide-x divide-border">
          <div className="pt-4 first:pt-0 md:pt-0 md:pl-4 md:first:pl-0 space-y-2">
            <h3 className="type-block-title">Interim Compensating Controls (Today–2030)</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Terminate hybrid ML-KEM-768 VPN/TLS tunnels at ruggedized substation routers, AMI
              collectors, and DER site gateways. On constrained RF-mesh meters, use the meter’s
              symmetric DLMS/COSEM protection (AES-GCM/GMAC; AES-256 needs Security Suite 2), which
              quantum computers do not significantly weaken, with diversified keys (a different key
              for each meter) instead of pushing multi-kilobyte PQC certificate chains over
              narrowband radio. Classic IEEE 802.15.4 frames hold 127 B; 802.15.4g / Wi-SUN frames
              can reach 2,047 B, but the data rate stays low.
            </p>
          </div>
          <div className="pt-4 first:pt-0 md:pt-0 md:pl-4 md:first:pl-0 space-y-2">
            <h3 className="type-block-title">Next-Generation Procurement &amp; Firmware Roots</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Every new intelligent electronic device (IED), RTU, smart-meter, and inverter RFP
              issued now should require crypto-agile bootloaders supporting hash-based firmware
              verification (<InlineTooltip term="LMS">LMS-SHA256</InlineTooltip> under NIST SP
              800-208, where the signer must never reuse a one-time key, or{' '}
              <InlineTooltip term="SLH-DSA">SLH-DSA</InlineTooltip>) or ML-DSA-44/65 where flash and
              RAM allow, alongside active FIPS 140-3 validated cryptographic modules.
            </p>
          </div>
        </div>
        <SectionQuestions section="ami-and-field-lifecycles" />
      </section>

      {/* Section 4: Regulatory Scope & Verifiable Evidence */}
      <section
        data-section-id="regulatory-and-migration"
        className="glass-panel p-6 space-y-4 scroll-mt-24"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 shrink-0">
            <Scale size={20} className="text-primary" />
          </div>
          <h2 className="type-section-title">
            4. Regulatory Scope &amp; Verifiable Vendor Evidence
          </h2>
        </div>

        <p className="text-sm leading-relaxed text-foreground/85">
          Energy compliance frameworks rarely share a single algorithm clock. Misstating a
          regulation to a utility board or regulator undermines credibility and funding:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 divide-y md:divide-y-0 md:divide-x divide-border">
          <div className="pt-4 first:pt-0 md:pt-0 md:pl-4 md:first:pl-0 space-y-1.5">
            <h3 className="type-block-title">NERC CIP (North America)</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              NERC CIP (CIP-005, CIP-007, CIP-010, CIP-011, CIP-012, CIP-013) mandates Bulk Electric
              System (BES) cyber security, control-center link protection, and supply-chain risk
              management. It does <strong>not</strong> establish a standalone PQC algorithm
              deadline.
            </p>
          </div>
          <div className="pt-4 first:pt-0 md:pt-0 md:pl-4 md:first:pl-0 space-y-1.5">
            <h3 className="type-block-title">NIS2 &amp; EU PQC Roadmap v1.1</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              The EU NIS2 Directive establishes cybersecurity risk-management duties for critical
              energy entities and does <strong>not</strong> set a fixed PQC deadline. The targets
              (high-risk use cases by the end of 2030; as many systems as practically feasible by
              2035) come from the non-binding EU NIS Cooperation Group PQC Roadmap v1.1.
            </p>
          </div>
          <div className="pt-4 first:pt-0 md:pt-0 md:pl-4 md:first:pl-0 space-y-1.5">
            <h3 className="type-block-title">NIST IR 8547 &amp; EO 14412</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              <InlineTooltip term="NIST IR 8547">NIST IR 8547</InlineTooltip> (final October 2026)
              deprecates quantum-vulnerable public-key cryptography after 2030 and disallows it
              after 2035. NIST said on 3 December 2026 that it will soon release a revised, more
              aggressive deprecation timeline. EO 14412 and OMB M-26-15 apply to the high-value
              assets and high-impact systems of US federal civilian agencies (such as federal power
              marketing administrations), targeting 2030 key establishment and 2031 signatures.
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-status-warning/40 bg-status-warning/10 p-4 space-y-2">
          <div className="flex items-center gap-2 type-block-title text-foreground">
            <AlertTriangle size={16} className="text-status-warning shrink-0" />
            <span>Core Governance Rule: Unknown Never Means Low Exposure</span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            When an IED, RTU, AMI, or DER vendor leaves a PQC supply-chain question blank, replies
            “on roadmap”, or cites a Historical FIPS 140-2 certificate (retired September 2026),
            classify that control as <strong>Unverified / Evidence Gap</strong> — never as low
            exposure. Demand a verifiable Cryptographic Bill of Materials (
            <InlineTooltip term="CBOM">CBOM</InlineTooltip>), active FIPS 140-3 certificate numbers
            from NIST&apos;s Cryptographic Module Validation Program (CMVP), and lab test outputs.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <CheckCircle2 size={14} className="text-status-success shrink-0" />
            <span>
              Ready to map grid protocols, check substation MTU/latency budgets, and plan 20-year
              field lifecycles?
            </span>
          </div>
          <RoleButton emphasis="primary" dense onClick={() => onNavigateToWorkshop(0)}>
            Launch Workshop
            <ArrowRight size={14} className="ml-1.5" />
          </RoleButton>
        </div>
        <SectionQuestions section="regulatory-and-migration" />
      </section>

      <ReadingCompleteButton />
    </div>
  )
}
