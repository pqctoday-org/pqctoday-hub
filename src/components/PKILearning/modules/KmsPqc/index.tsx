// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { KeyRound, Lock, Shuffle, CalendarClock, Globe, ArrowLeftRight } from 'lucide-react'
import { KmsPqcIntroduction } from './components/KmsPqcIntroduction'
import { KmsPqcExercises } from './components/KmsPqcExercises'
import { KeyHierarchyDesigner } from './workshop/KeyHierarchyDesigner'
import { EnvelopeEncryptionDemo } from './workshop/EnvelopeEncryptionDemo'
import { HybridKeyWrapping } from './workshop/HybridKeyWrapping'
import { KmsRotationPlanner } from './workshop/KmsRotationPlanner'
import { KmipProtocolExplorer } from './workshop/KmipProtocolExplorer'
import { KmsMigrationRunbook } from './workshop/KmsMigrationRunbook'
import { AwsKmsPolicyLab } from './workshop/AwsKmsPolicyLab'
import { CloudKmsKeyExchange } from './workshop/CloudKmsKeyExchange'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { KmipArchitectureVisual } from './components/KmipArchitectureVisual'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'key-hierarchy',
    frame: {
      shows:
        'Raw key-material byte totals for a three-level sample hierarchy (2 root KEKs, 10 zone KEKs, 500 AES data keys) under classical, hybrid and ML-KEM choices per level.',
      limits:
        'The counts and the byte sizes are fixed sample inputs, not a measurement of any product, and the zone comparison swaps RSA-3072 for P-256 plus ML-KEM, so the ratio is not purely a post-quantum effect. Encoded objects, wrapped keys and rewrap traffic are marked as not assessed, and no key is generated or wrapped here.',
      withYourTools:
        'Export the key list from your own KMS or HSM, count the keys at each level, and read the real public-key and wrapped-key sizes from the exported objects before you estimate storage.',
    },
    title: 'Step 1: Key Hierarchy',
    description: 'Design a 3-level PQC key hierarchy with Root KEK, Zone KEK, and DEK.',
    icon: KeyRound,
  },
  {
    id: 'envelope-encryption',
    frame: {
      shows:
        'A data key wrapped two ways on a software PKCS#11 token running in the browser, RSA-OAEP against ML-KEM-768 with HKDF and AES key wrap, with the byte size of every blob and a round-trip unwrap check.',
      limits:
        "The cryptography is real, but the token is a browser-local software module that is not FIPS 140-3 validated, and the data key is deliberately extractable so the demo can compare it. The HKE1 envelope is this lesson's own sample layout, not any cloud provider's wrapped-key format.",
      withYourTools:
        'With OpenSSL 3.5 or later, run openssl pkeyutl -encap on an ML-KEM-768 public key and compare the ciphertext size with an RSA-OAEP-wrapped key from your own KMS.',
    },
    title: 'Step 2: Envelope Encryption',
    description: 'Compare ML-KEM envelope encryption vs classical RSA-OAEP key wrapping.',
    icon: Lock,
  },
  {
    id: 'hybrid-wrapping',
    frame: {
      shows:
        "How classical-only direct wrapping compares with ML-KEM-only and hybrid wrapping-key derivation, with a byte-by-byte count of the lesson's own sample envelope and sample API calls for each cloud provider.",
      limits:
        'Only the classical, ML-KEM-only and X25519 plus ML-KEM-768 rows are counted on one envelope boundary; the other hybrid rows list component bytes and must not be ranked against them. Nothing is executed: no cloud call is made, and the combiner illustration does not show TLS negotiation or group interoperability.',
      withYourTools:
        'Take the wrapped-key output of your own KMS import or wrap call, measure its length in bytes, and compare it with the same key wrapped under an ML-KEM public key on the same boundary.',
    },
    title: 'Step 3: Hybrid Wrapping',
    description: 'Explore X25519+ML-KEM-768 hybrid combiners with per-provider API mapping.',
    icon: Shuffle,
  },
  {
    id: 'rotation-planner',
    frame: {
      shows:
        "A three-phase rotation plan (inventory, hybrid, full post-quantum) for a fictional financial-services estate of 500 sample key records and 10 HSMs, with before-and-after key-material totals and each cloud KMS's post-quantum status.",
      limits:
        'The estate, the counts and the key sizes are sample inputs, and the size comparison changes traditional profiles as well as adding post-quantum parts, so its ratio is not pure post-quantum overhead. Provider status labels come from the Hub product catalog at the time of the last data update, and full storage, rewrap and transfer bytes are shown as not assessed.',
      withYourTools:
        'Turn on automatic rotation for one test key with aws kms enable-key-rotation, then read aws kms get-key-rotation-status to see which key types your provider actually rotates for you.',
    },
    title: 'Step 4: Rotation Planner',
    description:
      'Plan PQC key rotation with provider-specific strategies and compliance deadlines.',
    icon: CalendarClock,
  },
  {
    id: 'kmip-explorer',
    frame: {
      shows:
        'KMIP key operations run as real requests against a PKCS#11-backed engine in the browser, set beside draft KMIP 3.0 XML and provider API examples, plus a key-type map, a cross-provider sync walk-through and a readiness checklist.',
      limits:
        'The runnable path is a browser-local analogue: it does not execute the provider examples, its wrap and rotate runs only mimic the lifecycle idea, and the KMIP 3.0 XML is draft. The sync scenario and checklist are teaching examples, not live provider status, and ticking an item runs no test.',
      withYourTools:
        'Send a KMIP Query request to your own KMIP server and read which operations and object types it reports before you plan any post-quantum key type.',
    },
    title: 'Step 5: KMIP Protocol',
    description:
      'Explore KMIP v3.0 operations, PQC key type mappings, and cross-provider key sync.',
    icon: Globe,
  },
  {
    id: 'aws-policy-lab',
    frame: {
      shows:
        'Whether an IAM policy fragment you edit allows kms:CreateKey only for ML-DSA key specs with SIGN_VERIFY usage, and whether three sample CreateKey requests match an Allow in it.',
      limits:
        'It is a small local checker for one declared subset: Allow statements, a few literal actions, Resource star and one StringEquals or StringEqualsIgnoreCase block. Anything outside the subset reads as incomplete rather than as an AWS deny, and a pass is not an account-wide permissions result.',
      withYourTools:
        'Run your real policy through the IAM policy simulator, for example aws iam simulate-custom-policy, with kms:KeySpec set to an ML-DSA value, then test one request that should be refused.',
    },
    title: 'Step 6: AWS Policy Lab',
    description:
      'Check every CreateKey Allow path within this lab’s supported IAM sample fragment, and see why post-quantum TLS is a client setting.',
    icon: Lock,
  },
  {
    id: 'cloud-kms-exchange',
    frame: {
      shows:
        'The key-import exchange of AWS KMS, Google Cloud KMS and Azure, the classical RSA flow beside the HPKE flow, run call by call on a selectable PKCS#11 engine with every key, wrapped blob and size produced and measured in the browser.',
      limits:
        "No cloud account, network call or real provider key is involved. The documented flows follow the providers' call shapes, the AWS and Azure HPKE flows are candidate designs rather than offered APIs, and which flows run depends on the mechanisms the loaded engine supports.",
      withYourTools:
        'Start a key import in your own cloud account, for example aws kms get-parameters-for-import or gcloud kms import-jobs create, and check which wrapping algorithms or import methods your account accepts against those shown here.',
    },
    title: 'Step 7: Cloud KMS Key Exchange',
    description:
      'Simulate importing a key into AWS KMS, Google Cloud KMS and Azure: the classical RSA flow next to the HPKE flow, on selectable PKCS#11 engines.',
    icon: ArrowLeftRight,
  },
]

export const KmsPqcModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    description="Master PQC key management patterns: envelope encryption with ML-KEM, hybrid key wrapping, and cross-provider KMS strategies."
    learn={(api) => <KmsPqcIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<KmipArchitectureVisual />} />}
    exercises={(api) => (
      <KmsPqcExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <KeyHierarchyDesigner key={`hierarchy-${configKey}`} />
        case 1:
          return <EnvelopeEncryptionDemo key={`envelope-${configKey}`} />
        case 2:
          return <HybridKeyWrapping key={`hybrid-${configKey}`} />
        case 3:
          return <KmsRotationPlanner key={`rotation-${configKey}`} />
        case 4:
          return (
            <>
              <KmipProtocolExplorer key={`kmip-${configKey}`} />
              <div className="mt-8">
                <KmsMigrationRunbook />
              </div>
            </>
          )
        case 5:
          return <AwsKmsPolicyLab key={`aws-${configKey}`} />
        case 6:
          return <CloudKmsKeyExchange key={`cloud-kms-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
