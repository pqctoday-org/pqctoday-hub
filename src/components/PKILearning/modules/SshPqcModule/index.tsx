// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { Terminal, Network, GitCompareArrows } from 'lucide-react'
import { SshIntroduction } from './components/SshIntroduction'
import { SshExercises, type SimulationConfig } from './components/SshExercises'
import { SSHConfigGenerator } from './components/SSHConfigGenerator'
import { SSHKeyExchangeSimulator } from './simulate/SSHKeyExchangeSimulator'
import { OpenSshHandshakeSimulator } from './simulate/OpenSshHandshakeSimulator'
import type { SshPreset } from '@/components/Playground/hsm/ssh/cnsaProfile'
import { ProtocolComparisonTable } from '@/components/PKILearning/common/protocolHandshakes/ProtocolComparisonTable'
import type { SSHKexAlgorithm } from '@/components/PKILearning/common/protocolHandshakes/sshConstants'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'ssh-key-exchange',
    title: 'Step 1: SSH Key Exchange',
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
    id: 'openssh-handshake',
    title: 'Step 2: OpenSSH Handshake',
    description:
      'Run a classical OpenSSH handshake, then your post-quantum choice, and compare the two.',
    icon: Network,
    frame: {
      shows:
        'The PQC SSH Simulator: a classical baseline and the key exchange and host key you pick. Supported pairs run in an OpenSSH program compiled to WebAssembly, with host and user signatures made inside the soft token; other pairs are modeled, and each result says which. A checklist compares your choices with the CNSA 2.0 profile for SSH.',
      limits:
        'Client and server run in one browser process with no network between them. The CNSA 2.0 pair is modeled, because OpenSSH does not implement it, and the checklist marks the rules this simulator cannot show.',
      withYourTools:
        'Run sshd -T on a server you manage and compare its kexalgorithms, hostkeyalgorithms and ciphers lines with the choices you made here.',
    },
  },
  {
    id: 'ssh-protocol-comparison',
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

export const SshPqcModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    title="SSH PQC"
    description="Explore post-quantum key exchange and signatures in SSH."
    learn={(api) => <SshIntroduction onNavigateToSimulate={() => api.goToWorkshop()} />}
    exercises={(api) => (
      <>
        <SshExercises
          onNavigateToSimulate={() => api.goToWorkshop()}
          onSetSimulationConfig={(config: SimulationConfig) =>
            api.openWorkshopStep(config.step, {
              sshKex: config.sshKex,
              sshPreset: config.sshPreset,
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
            <SSHKeyExchangeSimulator
              key={`ssh-${configKey}`}
              initialKex={config?.sshKex as SSHKexAlgorithm | undefined}
            />
          )
        case 1:
          return (
            <OpenSshHandshakeSimulator
              key={`openssh-${configKey}`}
              initialPreset={config?.sshPreset as SshPreset | undefined}
            />
          )
        case 2:
          return <ProtocolComparisonTable key={`compare-${configKey}`} lead="SSH" />
        default:
          return null
      }
    }}
  />
)
