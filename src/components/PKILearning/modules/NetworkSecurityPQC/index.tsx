// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Shield, Lock, Bell, BarChart3, Network } from 'lucide-react'
import { NetworkSecurityIntroduction } from './components/NetworkSecurityIntroduction'
import { NetworkSecurityExercises } from './components/NetworkSecurityExercises'
import { NetworkInspectionBoundaryVisual } from './components/NetworkSecurityVisuals'
import { NGFWCipherAnalyzer } from './workshop/NGFWCipherAnalyzer'
import { TLSInspectionLab } from './workshop/TLSInspectionLab'
import { IDSSignatureUpdater } from './workshop/IDSSignatureUpdater'
import { VendorMigrationMatrix } from './workshop/VendorMigrationMatrix'
import { ZTNAPQCDesigner } from './workshop/ZTNAPQCDesigner'
import { NetworkTelemetryAnalyzer } from './workshop/NetworkTelemetryAnalyzer'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'ngfw-cipher-analyzer',
    title: 'Step 1: NGFW Cipher Policy',
    description:
      'Analyze NGFW cipher suites and simulate the impact of enabling PQC — cert size and hardware offload.',
    icon: Shield,
    frame: {
      shows:
        'How turning on hybrid or pure post-quantum key exchange and ML-DSA certificates changes certificate size and relative throughput on a fictional firewall tier, with and without an assumed hardware offload.',
      limits:
        'Throughput uses fixed sample factors (1.00, 0.72, 0.55 and 0.90), not measurements, and no handshake time is simulated. ML-DSA certificate sizes are minimums from FIPS 204, and a generic offload flag does not prove a real appliance accelerates these algorithms.',
      withYourTools:
        "Export your firewall's TLS policy to list the key-exchange groups it allows, then confirm what a real connection negotiates with openssl s_client -connect host:443 -brief on OpenSSL 3.5 or later.",
    },
  },
  {
    id: 'tls-inspection-lab',
    title: 'Step 2: TLS Inspection Lab',
    description:
      'Simulate TLS intercept proxy behavior with PQC cert chains. Compare pass-through vs full inspection modes.',
    icon: Lock,
    frame: {
      shows:
        'How certificate algorithm and inspection mode (pass-through or full intercept) change the certificate chain bytes an inspection proxy handles per handshake, next to measured handshake sizes from a sample capture.',
      limits:
        'Chain sizes are two-certificate examples taken from published figures, and the volumes are illustrative. The lab reports sizes only: no handshake time is simulated or measured, and it does not model any real proxy product.',
      withYourTools:
        'Run openssl s_client -connect host:443 -showcerts once directly and once through your inspection proxy, then compare the issuer and the total certificate bytes in the two chains.',
    },
  },
  {
    id: 'ids-signature-updater',
    title: 'Step 3: IDS Signature Updater',
    description:
      'Configure IDS/IPS rule categories for PQC traffic detection. Balance detection coverage vs false positive rate.',
    icon: Bell,
    frame: {
      shows:
        'How switching rule categories for post-quantum traffic on and off moves combined detection coverage against the alert noise those rules add, using a base false-positive rate you set.',
      limits:
        'Coverage and false-positive risk are authored sample values per category, and the overlap and noise arithmetic is a simple model. It does not parse packets or load a real signature set, so it cannot predict your alert volume.',
      withYourTools:
        'Add one rule for the hybrid key-exchange group in alert-only mode on mirrored traffic, and review a few weeks of its hits before you let any rule block.',
    },
  },
  {
    id: 'vendor-migration-matrix',
    title: 'Step 4: Vendor Matrix',
    description:
      'Compare Cisco, Palo Alto, Fortinet, Juniper, Check Point, and more on PQC migration readiness.',
    icon: BarChart3,
    frame: {
      shows:
        "Which post-quantum capabilities a set of named firewall products offer today, covering ML-KEM, ML-DSA, hybrid mode, inspection and hardware offload, with the readiness headline taken from the Hub's product catalog.",
      limits:
        "The per-capability columns are teaching detail written for this lesson, and a field the vendor's pages do not state shows as not stated rather than as a no. Vendor support changes by release, so treat each row as a prompt to check, not a purchase answer.",
      withYourTools:
        'For the product you run, find the release notes that name post-quantum groups, then test a lab unit with openssl s_client -groups X25519MLKEM768 -brief -connect lab-firewall:443 using OpenSSL 3.5 or later.',
    },
  },
  {
    id: 'ztna-pqc-designer',
    title: 'Step 5: ZTNA PQC Design',
    description:
      'Design a quantum-safe Zero Trust Network Access architecture across 5 ZTNA components.',
    icon: Network,
    frame: {
      shows:
        'How choosing classical, hybrid or pure post-quantum for each of five zero trust components changes an overall transition risk score and the architecture diagram.',
      limits:
        'The score is a weighted sum over authored complexity values for five generic components, a teaching model rather than a risk assessment. It does not reflect your vendors, your traffic or interoperability between components.',
      withYourTools:
        "List the identity provider, device posture agent, policy engine and connectors you actually run, note each one's current key algorithm and the vendor's stated post-quantum plan, and start with the component that has none.",
    },
  },
  {
    id: 'network-telemetry-analyzer',
    title: 'Step 6: Network Telemetry',
    description:
      'Analyze PQC payload sizes against TCP initcwnd constraints and simulate fragmentation latency.',
    icon: BarChart3,
    frame: {
      shows:
        "How many TCP segments a server's handshake flight needs for classical, hybrid and post-quantum profiles, and whether it overruns a ten-segment initial congestion window and so costs an extra round trip.",
      limits:
        "Payload sizes come from the Hub's sample capture, but the segment and round-trip counts are a simple model with a fixed 1,440 byte segment. No network was measured, so it says nothing about the time the extra round trip costs on your path.",
      withYourTools:
        "Time a real handshake on your own path with curl -o /dev/null -s -w '%{time_connect} %{time_appconnect}\\n' https://host, and compare the gap with a classical endpoint.",
    },
  },
]

export const NetworkSecurityPQCModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    visual={
      <ModuleVisualTab moduleId={manifest.id} diagram={<NetworkInspectionBoundaryVisual />} />
    }
    description="Prepare NGFWs, IDS/IPS, and network security appliances for post-quantum cryptography. Covers TLS inspection impacts, DPI with larger PQC certs, vendor migration roadmaps, and PQC-aware zero trust network architecture."
    learn={(api) => <NetworkSecurityIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    exercises={(api) => (
      <NetworkSecurityExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <NGFWCipherAnalyzer key={`ngfw-${configKey}`} />
        case 1:
          return <TLSInspectionLab key={`tls-${configKey}`} />
        case 2:
          return <IDSSignatureUpdater key={`ids-${configKey}`} />
        case 3:
          return <VendorMigrationMatrix key={`vendor-${configKey}`} />
        case 4:
          return <ZTNAPQCDesigner key={`ztna-${configKey}`} />
        case 5:
          return <NetworkTelemetryAnalyzer key={`telemetry-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
