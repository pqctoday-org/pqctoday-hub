// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { Shield, Terminal, GitCompareArrows } from 'lucide-react'
import { VPNSSHIntroduction } from './components/VPNSSHIntroduction'
import { VPNSSHExercises, type SimulationConfig } from './components/VPNSSHExercises'
import { SSHConfigGenerator } from './components/SSHConfigGenerator'
import { IKEv2HandshakeSimulator } from './simulate/IKEv2HandshakeSimulator'
import { SSHKeyExchangeSimulator } from './simulate/SSHKeyExchangeSimulator'
import { ProtocolComparisonTable } from './simulate/ProtocolComparisonTable'
import type { IKEv2Mode } from './data/ikev2Constants'
import type { VpnPreset } from '@/components/Playground/hsm/vpn/presets'
import type { SSHKexAlgorithm } from './data/sshConstants'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'ikev2-handshake',
    title: 'Step 1: IKEv2 Handshake',
    description: 'Step through IKEv2 handshake in Classical, Hybrid, and Pure PQC modes.',
    icon: Shield,
    frame: {
      shows:
        'An IKEv2 exchange between two strongSwan peers running as WebAssembly in the browser, in the classical, hybrid or pure ML-KEM mode you select, with each message available to inspect as the peers exchanged it. Optional runs add ML-DSA, SLH-DSA or composite certificates, a post-quantum pre-shared key, a rekey and the CNSA 2.0 algorithms.',
      limits:
        'No ESP traffic crosses the tunnel. The payload sizes in the step diagram come from a teaching model, and only certificate authentication makes a signature. Composite keys are held in the VPN daemon, not the soft token. Certificates are self-signed, so no certificate chain is checked.',
      withYourTools:
        'On a strongSwan gateway you run, list the negotiated IKE proposal with swanctl --list-sas and compare its key exchange with the mode you chose here.',
    },
  },
  {
    id: 'ssh-key-exchange',
    title: 'Step 2: SSH Key Exchange',
    description:
      'Compare SSH KEX algorithms: classical, the NTRU Prime and ML-KEM hybrids, and ML-KEM alone.',
    icon: Terminal,
    frame: {
      shows:
        'The key exchange you pick run as a sample of PKCS#11 token operations in the browser HSM, with its client and server key-share byte counts set beside the specification values for that method.',
      limits:
        'sntrup761 is not run in this step, so its figures here are specification values only; the PQC SSH Simulator in the Playground runs it in a real OpenSSH program. For the other methods the run uses HSM token operations with a modeled transcript, so it does not establish a network connection, the complete SSH exchange or user authentication.',
      withYourTools:
        'Run ssh -Q kex to list the key exchange methods your OpenSSH client supports, then ssh -vv followed by the host name, and find the kex algorithm line to see what your own connection negotiated.',
    },
  },
  {
    id: 'protocol-comparison',
    title: 'Step 3: Protocol Comparison',
    description: 'IKEv2 vs SSH vs WireGuard vs TLS 1.3 — sizes, RTTs, and features.',
    icon: GitCompareArrows,
    frame: {
      shows:
        'Handshake bytes, round trips and client key or share sizes for IKEv2, SSH, WireGuard and TLS 1.3 in each mode, sortable and filterable from one data table.',
      limits:
        'The TLS and SSH rows come from fixed captures with different framing boundaries, IKEv2 from the module teaching model, and WireGuard from field widths plus a hypothetical pure PQC estimate. The table compares sizes and round trips, not measured latency or throughput.',
      withYourTools:
        'Capture one TLS 1.3 handshake to a service you run with Wireshark, decrypt it with an SSLKEYLOGFILE from the client, total the handshake messages in both directions without TCP/IP and record framing, and compare with the TLS 1.3 row for the same mode.',
    },
  },
]

export const VPNSSHModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    title="VPN/IPsec & SSH PQC"
    description="Explore post-quantum key exchange in IKEv2, SSH, and WireGuard protocols."
    learn={(api) => <VPNSSHIntroduction onNavigateToSimulate={() => api.goToWorkshop()} />}
    exercises={(api) => (
      <>
        <VPNSSHExercises
          onNavigateToSimulate={() => api.goToWorkshop()}
          onSetSimulationConfig={(config: SimulationConfig) =>
            api.openWorkshopStep(config.step, {
              ikev2Mode: config.ikev2Mode,
              vpnPreset: config.vpnPreset,
              sshKex: config.sshKex,
            })
          }
        />
        <div className="mt-6">
          <SSHConfigGenerator />
        </div>
      </>
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey, config) => {
      switch (index) {
        case 0:
          return (
            <IKEv2HandshakeSimulator
              key={`ikev2-${configKey}`}
              initialMode={config?.ikev2Mode as IKEv2Mode | undefined}
              initialPreset={config?.vpnPreset as VpnPreset | undefined}
            />
          )
        case 1:
          return (
            <SSHKeyExchangeSimulator
              key={`ssh-${configKey}`}
              initialKex={config?.sshKex as SSHKexAlgorithm | undefined}
            />
          )
        case 2:
          return <ProtocolComparisonTable key={`compare-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
