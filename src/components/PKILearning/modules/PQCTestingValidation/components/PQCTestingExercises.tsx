// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLearnPathFilter } from '@/components/PKILearning/common/useLearnPath'
import { CERTIFICATION_PATH, NETWORK_PATH } from '../data/learnPathTags'

export interface WorkshopConfig {
  step: number
}

interface PQCTestingExercisesProps {
  onNavigateToWorkshop: () => void
  onSetWorkshopConfig?: (config: WorkshopConfig) => void
}

interface Scenario {
  id: string
  title: string
  description: string
  badge: string
  badgeColor: string
  observe: string
  productionCheck: string
  config: WorkshopConfig
  /** Learn paths this scenario belongs to (manifest learnPaths ids). */
  paths: string[]
}

const COUNT_WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven']

export const PQCTestingExercises: React.FC<PQCTestingExercisesProps> = ({
  onNavigateToWorkshop,
  onSetWorkshopConfig,
}) => {
  const allScenarios: Scenario[] = [
    {
      id: 'ot-passive-scan',
      title: 'OT Network Passive Scan',
      description:
        'Your OT/SCADA network includes Modbus TCP, DNP3, and TLS-protected historian connections. You cannot perform active scanning — any injected packets risk disrupting safety systems. Use passive discovery to classify traffic and identify which connections are plaintext, classically encrypted, or quantum-safe. Produce a risk-ranked inventory.',
      badge: 'Passive Discovery',
      badgeColor: 'bg-status-success/20 text-status-success border-status-success/50',
      observe:
        'Modbus TCP appears as plaintext (no encryption at all) — highest risk. TLS 1.2 with CBC mode is present on the historian. DNP3 uses HMAC-SHA-256 (authentication only, no confidentiality). No hybrid TLS appears on this segment (hybrid flows show up in the datacenter and cloud segments). Critical finding: Modbus TCP carries operational data with no cryptographic protection, and DNP3 gives authentication without confidentiality.',
      productionCheck:
        'Decision & evidence: Keep OT inventory strictly passive (SPAN/TAP), classify unobserved capabilities as "unknown" rather than "unsupported", and corroborate with vendor firmware records before scheduling maintenance-window changes.',
      config: { step: 0 },
      paths: [NETWORK_PATH],
    },
    {
      id: 'vpn-gateway-scan',
      title: 'VPN Gateway Pre-Migration Scan',
      description:
        'Before upgrading your VPN headend to support IKEv2 with ML-KEM, scan all VPN-adjacent endpoints to understand the current state. Identify which branch offices use legacy IKEv2 configurations, which use modern DH groups, and which could already negotiate hybrid PQC if the headend supported it.',
      badge: 'Active Scanning',
      badgeColor: 'bg-status-info/20 text-status-info border-status-info/50',
      observe:
        'VPN gateway shows DH Group 14 (2048-bit) — quantum-vulnerable and scheduled for NIST deprecation after 2030. RSA-2048 certificate also flags for replacement. SSH bastion already uses the hybrid sntrup761x25519 key exchange (Streamlined NTRU Prime, not ML-KEM), while the devbox SSH endpoint uses curve25519 without hybrid. The cloud proxy is already using X25519+ML-KEM-768 hybrid TLS — ahead of the VPN.',
      productionCheck:
        'Decision & evidence: Obtain operations approval before active probing, capture negotiated IKEv2/SSH/TLS parameters per endpoint, and pair scan output with change-controlled firmware upgrade windows.',
      config: { step: 1 },
      paths: [NETWORK_PATH],
    },
    {
      id: 'satellite-perf',
      title: 'Satellite Link Performance Impact',
      description:
        'This illustrative scenario uses remote sites connected via VSAT satellite links with 600ms RTT and a VPN setup target below 2 seconds. Compare the sample classical, hybrid, and pure-PQC results against that same target before recommending a configuration.',
      badge: 'Benchmarking',
      badgeColor: 'bg-secondary/20 text-secondary border-secondary/50',
      observe:
        'The illustrative VPN setup times are 4.8 seconds for classical, 7.2 seconds for hybrid (+50%), and 95 seconds for pure PQC with ML-KEM-768. None meets the stated target below 2 seconds. Hybrid is faster than the pure-PQC sample but still misses this target; that comparison alone does not justify recommending it. Review the scenario assumptions, configurations and service requirements, evaluate alternatives, and retest with your own tools before deciding.',
      productionCheck:
        'Decision & evidence: Measure handshake latency, packet loss, and session-resumption rates on your actual WAN/satellite link profiles rather than relying on clean-path lab numbers.',
      config: { step: 2 },
      paths: [NETWORK_PATH],
    },
    {
      id: 'legacy-server-interop',
      title: 'Legacy Server Interop Failure Analysis',
      description:
        'After enabling hybrid PQC on supported corporate browsers (Chrome 131+ or Firefox 132+ desktop / 145+ Android, if enabled by policy), help desk tickets spike. Users report intermittent TLS connection failures to internal applications. Use the interoperability matrix to identify which configured server profiles lack a shared group, then validate the exact browser, server, and middlebox path before assigning a cause.',
      badge: 'Interop Testing',
      badgeColor: 'bg-warning/20 text-status-warning border-warning/50',
      observe:
        'Chrome sends an oversized hybrid ClientHello (it adds about 1.2 KB: a 1,216 B key share vs 32 B). Legacy TLS 1.2 servers with small receive buffers reject the connection. Servers with default TLS 1.3 settings work correctly because the client can fall back to a classical key exchange the server supports. Root cause: 3 internal applications still on TLS 1.2 with default buffer sizes. Fix: update TLS 1.2 configurations or accelerate those apps to TLS 1.3.',
      productionCheck:
        'Decision & evidence: Capture packet traces across client, middlebox, and origin server to confirm negotiated groups (RFC 10024 / RFC 9954) and verify that any fallback to classical TLS is visible and policy-approved.',
      config: { step: 3 },
      paths: [NETWORK_PATH],
    },
    {
      id: 'iot-side-channel',
      title: 'IoT Firmware TVLA Assessment',
      description:
        'Your IoT device vendor claims their ML-KEM implementation is "quantum-safe." Before deploying 50,000 field devices with this firmware, conduct a TVLA assessment. Identify whether the implementation uses masking and whether the NTT stage leaks key material under power analysis.',
      badge: 'TVLA / Side-Channel',
      badgeColor: 'bg-destructive/20 text-destructive border-destructive/50',
      observe:
        'The unmasked reference implementation leaks at the NTT stage — t-test values well above the 4.5-sigma threshold. The Key Load and Polynomial Multiplication stages also show statistically significant leakage. The vendor\'s claimed "quantum-safe" status refers only to algorithm selection, not implementation security. Require first-order masking countermeasures before production deployment.',
      productionCheck:
        'Decision & evidence: Require independent lab test reports covering specific intermediate-value tests (NTT, sampling, FO re-encryption) alongside active CMVP/CC certificate and Security Policy verification — never accept a datasheet claim or Hub sample as certification evidence.',
      config: { step: 4 },
      paths: [NETWORK_PATH, CERTIFICATION_PATH],
    },
    {
      id: 'eu-deadline-strategy',
      title: 'EU 2026 Inventory Milestone Strategy',
      description:
        // CORRECTED 2026-08-22. This said the European Commission MANDATED a complete
        // cryptographic asset inventory by end-2026. Three things wrong: the document is the
        // NIS Cooperation Group Coordinated Implementation Roadmap v1.1 (11 June 2025), not a
        // Commission mandate; it RECOMMENDS rather than requires, saying Member States
        // "should promote and support that useful cryptographic inventories are being created
        // and maintained"; and Milestone 1 binds MEMBER STATES, not the enterprises reading
        // this. The same claim was corrected in the cbom module the same day.
        'The EU NIS Cooperation Group roadmap (v1.1, 11 Jun 2025) sets an end-2026 milestone for Member States whose First Steps include mature cryptographic asset management, with CBOM named as a recommended format. It is guidance that national rules will be built from rather than a direct obligation on you — but the institutions in scope are planning against it. You are a CISO at a financial institution in the inventory phase. Build a test strategy covering your enterprise IT environment: 15,000 endpoints, 3 datacenters, 200+ SaaS integrations, and 3 legacy COBOL systems with RSA-1024.',
      badge: 'Strategy Builder',
      badgeColor: 'bg-accent/20 text-accent border-accent/50',
      observe:
        'For enterprise IT in inventory phase against the EU 2026 milestone, one workable order is passive network discovery, then active endpoint scanning, then certificate inventory via a CLM platform. The durations (about 1-2 weeks, 1 week and 2-3 days) and the example tools (CryptoNext COMPASS for passive discovery, pqcscan for active scanning, Keyfactor AgileSec for certificate inventory) are an illustration from this module, not sourced figures or recommendations. CryptoNext Security is listed as a technology collaborator in the NCCoE Migration to Post-Quantum Cryptography project, and NIST SP 1800-38B states that naming a product is not intended to imply recommendation or endorsement by NIST or NCCoE. For the COBOL systems, SP 1800-38B describes IBM Application Discovery and Delivery Intelligence (ADDI) as a static analysis tool that analyzes COBOL application source files; scope the COBOL systems as their own work item.',
      productionCheck:
        'Decision & evidence: Map your national regulator transposition of EU PQC Roadmap v1.1 (and NIST IR 8547 / EO 14412 / OMB M-26-15 where applicable), and track inventory completeness across network, endpoint, certificate, and legacy source-code scopes in a maintained CBOM.',
      config: { step: 5 },
      paths: [NETWORK_PATH],
    },
    {
      id: 'acvp-validation-tests',
      title: 'ACVP Workflow & Known-Answer Validation',
      description:
        'A vendor claims their cryptographic library has passed NIST CAVP algorithm testing for ML-KEM and ML-DSA. In the ACVP Workflow & Validation Tests lab (Step 7), watch the simulated ACVP session, then run live PKCS#11 known-answer and functional tests against the SoftHSMv3 WASM engine. Distinguish each test’s evidence class and identify what a local round-trip test does and does not prove.',
      badge: 'ACVP Validation',
      badgeColor: 'bg-primary/20 text-primary border-primary/50',
      observe:
        'The console playback illustrates the ACVP submission flow without running cryptography, while the live panel executes real PKCS#11 calls locally against SoftHSMv3 WASM. Known-answer vectors compare outputs against published expected values, whereas round-trip tests only verify self-consistency. Neither constitutes an accredited ACVTS verdict or a NIST CMVP/CAVP certificate.',
      productionCheck:
        'Decision & evidence: Verify the vendor’s exact CMVP/CAVP certificate number, validated module version, operating environment, and approved algorithm list on NIST’s database, and run published NIST ACVP-Server vector sets in your own CI harness.',
      config: { step: 6 },
      paths: [NETWORK_PATH, CERTIFICATION_PATH],
    },
  ]

  // The certification route keeps only the scenarios for its own parts of the lesson (TVLA and ACVP);
  // every other route, and the view with no route chosen, keeps all seven.
  const scenarios = useLearnPathFilter(allScenarios, 'pqc-testing-validation')

  const handleTryIt = (scenario: Scenario) => {
    if (onSetWorkshopConfig) {
      onSetWorkshopConfig(scenario.config)
    }
    onNavigateToWorkshop()
  }

  return (
    <div className="space-y-6 w-full">
      <div className="glass-panel p-6">
        <h2 className="type-section-title mb-2">Practice Scenarios</h2>
        <p className="text-sm text-muted-foreground">
          {COUNT_WORDS[scenarios.length] ?? scenarios.length} real-world PQC testing{' '}
          {scenarios.length === 1 ? 'scenario — designed' : 'scenarios — each designed'} to reveal a
          key insight about testing methodology. Click &ldquo;Try It&rdquo; to jump to the relevant
          workshop step.
        </p>
      </div>

      <div className="space-y-4">
        {scenarios.map((scenario, index) => (
          <div key={scenario.id} className="glass-panel p-6 space-y-3">
            <div className="flex items-start justify-between gap-4">
              <h3 className="type-block-title">
                {index + 1}. {scenario.title}
              </h3>
              <span
                className={`text-xs px-2 py-1 rounded-full border whitespace-nowrap ${scenario.badgeColor}`}
              >
                {scenario.badge}
              </span>
            </div>

            <p className="text-sm text-foreground/80">{scenario.description}</p>

            <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 space-y-1.5">
              <div>
                <p className="text-xs font-semibold text-primary mb-0.5">What to observe:</p>
                <p className="text-xs text-muted-foreground">{scenario.observe}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-foreground/90 mb-0.5">
                  {scenario.productionCheck.split(':')[0]}:
                </p>
                <p className="text-xs text-muted-foreground">
                  {scenario.productionCheck.slice(scenario.productionCheck.indexOf(':') + 1).trim()}
                </p>
              </div>
            </div>

            <Button
              variant="ghost"
              onClick={() => handleTryIt(scenario)}
              className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary border border-primary/30 rounded-lg hover:bg-primary/20 transition-colors text-sm font-medium max-md:min-h-touch"
            >
              <Play size={14} />
              Try It
            </Button>
          </div>
        ))}
      </div>
    </div>
  )
}
