// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Monitor, Settings, Key, Package, CheckCircle } from 'lucide-react'
import { OSPQCIntroduction } from './components/OSPQCIntroduction'
import { OSPQCExercises } from './components/OSPQCExercises'
import { OSCryptoInventory } from './workshop/OSCryptoInventory'
import { SystemTLSConfigurator } from './workshop/SystemTLSConfigurator'
import { SSHHostKeyMigrator } from './workshop/SSHHostKeyMigrator'
import { PackageSigningMigrator } from './workshop/PackageSigningMigrator'
import { FIPSCompatibilityChecker } from './workshop/FIPSCompatibilityChecker'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { OsFipsPqcGateVisual } from './components/OsFipsPqcGateVisual'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'crypto-inventory',
    title: 'Step 1: Crypto Inventory',
    description:
      'Audit all OS-level crypto components: system TLS, SSH daemon, package manager, kernel crypto, and container runtime.',
    icon: Monitor,
    frame: {
      shows:
        'Which operating-system components rely on public-key cryptography, with a sample risk and migration-effort rating for each, filterable and exportable as a JSON summary.',
      limits:
        'It is a static sample table, followed by a replay of two clients that follow the host TLS policy or ignore it, recorded against a local test peer and not your servers. Nothing on your machine is scanned, certificate authentication stays RSA throughout, version strings are example text, and the risk and effort ratings are teaching categories. The export does not prove any installed version or product support.',
      withYourTools:
        'On one real host, record openssl version, ssh -V and uname -r, and add the TLS libraries your package manager says are installed, so your own inventory has versions rather than sample text.',
    },
  },
  {
    id: 'system-tls',
    title: 'Step 2: System TLS Policy',
    description:
      'Configure system-wide TLS PQC policy on RHEL (crypto-policies), Ubuntu (openssl.cnf), and Windows (Schannel).',
    icon: Settings,
    frame: {
      shows:
        'What a system-wide TLS policy change looks like on RHEL, Ubuntu and Windows, with before and after configuration, and which cipher entries are quantum-safe.',
      limits:
        'The commands are examples to adapt, not output from your machine. A host policy does not reach an application that sets its own groups.',
      withYourTools:
        'Read the active policy with update-crypto-policies --show on RHEL, then open a new connection from each application and check the negotiated group in the output rather than assuming the host setting applied.',
    },
  },
  {
    id: 'ssh-keys',
    title: 'Step 3: SSH Host Keys',
    description:
      'Plan the move to post-quantum SSH host keys: the OpenSSH 10.6 composite type, ML-DSA drafts, sshd_config, and known_hosts across your fleet.',
    icon: Key,
    frame: {
      shows:
        'The steps to add an ML-DSA host key beside existing ones on an SSH server, the size of each host key type, and which common clients support post-quantum host keys or key exchange.',
      limits:
        'The ML-DSA host key type comes from an Internet-Draft and its commands are illustrative, so do not expect them to work on a stock release. The client support table is a dated snapshot that changes with every client release.',
      withYourTools:
        'List what your own OpenSSH build supports with ssh -Q kex and ssh -Q key, and look for an mlkem entry before you plan any host key change.',
    },
  },
  {
    id: 'package-signing',
    title: 'Step 4: Package Signing',
    description:
      'Compare RPM and DEB signing: RPM can add a hybrid ML-DSA signature today, while the DEB path is a lab sketch. Includes trust chain analysis.',
    icon: Package,
    frame: {
      shows:
        'How package signing works for Debian-style and RPM repositories, how a classical signing chain would change to a post-quantum one, and the signature size each choice adds.',
      limits:
        'Package manager signing is mostly OpenPGP with RSA today, and RPM 6 and RHEL 10.1 already verify post-quantum signatures, with signing your own packages in technology preview, while the Debian path and the detached OpenSSL example are lab-only. Sizes are published parameter values, and the sample key IDs and commands are placeholders.',
      withYourTools:
        "List the keys your package manager trusts, for example with gpg --show-keys on the repository key file or rpm -qa 'gpg-pubkey*', and write down each key's algorithm and expiry.",
    },
  },
  {
    id: 'fips-compat',
    title: 'Step 5: FIPS Compatibility',
    description:
      'Analyze FIPS 140-3 module PQC inclusion status and design hybrid FIPS + PQC strategies for regulated environments.',
    icon: CheckCircle,
    frame: {
      shows:
        'For each platform, whether its FIPS 140 module covers ML-KEM and ML-DSA yet, what hybrid strategy fits where it does not, and the commands to check FIPS mode.',
      limits:
        'Validation status is a snapshot of the CMVP list as this lesson cites it and moves as certificates are issued. A platform shipping ML-KEM code is not the same as that code sitting inside a validated module, and a module with no cited certificate stays unresolved.',
      withYourTools:
        "Run openssl list -providers and openssl list -kem-algorithms with FIPS mode on, then look up your module's certificate on the NIST CMVP site to read its approved algorithm list.",
    },
  },
]

export const OSPQCModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    title="OS & Platform Crypto PQC"
    description="Migrate OS-level cryptography to post-quantum algorithms: system TLS policies, SSH host keys, package signing, and FIPS mode compatibility."
    learn={(api) => <OSPQCIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<OsFipsPqcGateVisual />} />}
    exercises={(api) => (
      <OSPQCExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <OSCryptoInventory key={`inventory-${configKey}`} />
        case 1:
          return <SystemTLSConfigurator key={`tls-${configKey}`} />
        case 2:
          return <SSHHostKeyMigrator key={`ssh-${configKey}`} />
        case 3:
          return <PackageSigningMigrator key={`packages-${configKey}`} />
        case 4:
          return <FIPSCompatibilityChecker key={`fips-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
