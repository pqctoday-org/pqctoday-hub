// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Shield, FileCode, Key, BarChart3, CheckCircle, ExternalLink, Timer } from 'lucide-react'
import { Link } from 'react-router'
import { SecureBootIntroduction } from './components/SecureBootIntroduction'
import { SecureBootTrustBoundaryVisual } from './components/SecureBootVisuals'
import { SecureBootExercises } from './components/SecureBootExercises'
import { SecureBootChainAnalyzer } from './workshop/SecureBootChainAnalyzer'
import { FirmwareSigningMigrator } from './workshop/FirmwareSigningMigrator'
import { TPMKeyHierarchyExplorer } from './workshop/TPMKeyHierarchyExplorer'
import { FirmwareVendorMatrix } from './workshop/FirmwareVendorMatrix'
import { AttestationFlowDesigner } from './workshop/AttestationFlowDesigner'
import { BootVerifyLatencySimulator } from './workshop/BootVerifyLatencySimulator'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'boot-chain-analyzer',
    title: 'Step 1: Boot Chain',
    description:
      'Analyze the UEFI Secure Boot key hierarchy (PK/KEK/db) and identify quantum-vulnerable signing surfaces.',
    icon: Shield,
    frame: {
      shows:
        'The written analysis of the five UEFI Secure Boot key types (PK, KEK, db, dbx and MOK): the algorithm each uses, its quantum risk rating and the migration effort each one needs.',
      limits:
        'The findings and effort ratings are fixed text written for each key type, so the step reads none of your firmware variables and computes nothing from them. The certificate sizes come from minimal self-signed certificates measured with OpenSSL 3.6.3, and real certificates are larger, so a full PQC migration may require BIOS NVRAM reallocation; check your platform’s variable storage before deployment.',
      withYourTools:
        'On a Linux machine with Secure Boot enabled, run efi-readvar (from the efitools package) to list your PK, KEK, db and dbx entries, and note which owner signed each one.',
    },
  },
  {
    id: 'firmware-signing',
    title: 'Step 2: Firmware Signing',
    description:
      'Walk through the 4-step ML-DSA-65 firmware signing migration: inventory, keygen, sign, verify.',
    icon: FileCode,
    frame: {
      shows:
        'One firmware image signed with a classical algorithm and with ML-DSA-65 side by side, with the keys, signatures and CMS SignedData that each produces. Live signing runs in browser WASM (SoftHSM3, PKCS#11 v3.2), with key and signature sizes that match FIPS 204 or FIPS 205 and CMS SignedData in pure mode (RFC 9882, RFC 9814).',
      limits:
        'Signing runs in a browser WASM sandbox, which is not a FIPS 140-3 validated module, and the CMS blob has a placeholder signer with no certificate chain, so passing this step does not verify a deployed firmware verifier or production signing pipeline, and validating HSM firmware, certificate chains and target boot-verifier acceptance needs your own hardware. If WASM is not ready, the step falls back to a simulation with no live signatures. The rollback check uses a fictional device’s stored minimum sequence, and the efitools steps are not executed by the Hub and do not establish PQC support in any firmware or tool build.',
      withYourTools:
        'Sign the same firmware file with ML-DSA-65 in OpenSSL 3.5 or later, then check that the public key is 1,952 B and the signature 3,309 B, the FIPS 204 sizes.',
    },
  },
  {
    id: 'tpm-hierarchy',
    title: 'Step 3: TPM Hierarchy',
    description:
      'Explore TPM 2.0 key hierarchies and the hybrid RSA TPM + ML-DSA software key approach for attestation.',
    icon: Key,
    frame: {
      shows:
        'How each TPM 2.0 key type in the hierarchy is affected by the TCG library version that adds ML-DSA and ML-KEM, and the hybrid option for TPMs that predate it.',
      limits:
        'The key table, the hybrid option and the timeline are written from the TCG and PTP documents named with their dates. Nothing on this page queries a TPM; the live TPM run is a separate scenario linked above.',
      withYourTools:
        'On a host with a TPM, run tpm2_getcap properties-fixed to read the revision the TPM reports and tpm2_getcap algorithms to list its supported algorithms, then compare both with the library version in the table.',
    },
  },
  {
    id: 'vendor-matrix',
    title: 'Step 4: Vendor Matrix',
    description: 'Compare BIOS/firmware vendor PQC readiness: AMI, Insyde, EDK2, Dell, HPE, Intel.',
    icon: BarChart3,
    frame: {
      shows:
        'What each firmware vendor on the list says in its own pages about post-quantum algorithms in its BIOS and firmware, with the date of each source.',
      limits:
        'Each row repeats only what its linked pages stated when they were read. The pages were read between 24 and 31 October 2026. The step does not re-read any page, so a vendor may have changed its position since, and vendors not in the table are not assessed.',
      withYourTools:
        'Open your firmware vendor’s security advisory page for your platform, search it for ML-DSA, LMS or post-quantum, and ask the vendor in writing which BIOS version first ships that support.',
    },
  },
  {
    id: 'attestation-designer',
    title: 'Step 5: Attestation',
    description:
      'Design PQC attestation flows for Measured Boot, TPM Quote, DICE, FIDO Device Onboard, and RA-TLS.',
    icon: CheckCircle,
    frame: {
      shows:
        'Which step in each attestation flow (Measured Boot, TPM Quote, DICE, FIDO Device Onboard and RA-TLS) relies on a quantum-vulnerable operation, and the migration path each flow has.',
      limits:
        'The flows and the in-service years shown are the module’s own estimates, not measured or sourced device lifetimes. The interim TPM design is illustrative, and by itself it does not make attestation quantum-safe, because the software key has no hardware root of trust.',
      withYourTools:
        'On a device you manage, take a TPM quote with tpm2-tools and run tpm2_readpublic on the attestation key to read its key type; that is the signature your verifier has to support after migration.',
    },
  },
  {
    id: 'boot-verify-latency',
    title: 'Step 6: Boot Verify Latency',
    description:
      'Estimate signature load + verify time on a Cortex-M4-class root of trust for ECDSA, RSA-3072, ML-DSA-44 and LMS.',
    icon: Timer,
    frame: {
      shows:
        'The load-plus-verify delay that ECDSA, RSA-3072, ML-DSA-44 and LMS add to a Cortex-M4-class boot, for the flash speed and clock you set.',
      limits:
        'This is a planning model: it leaves out the firmware hash, flash wait states, caches and crypto accelerators, and scaling its cycle counts by clock ignores those too. Hashing the firmware image is the same for every algorithm and is left out. Its cycle counts are Cortex-M4 software figures. The 100 ms budget is an illustrative teaching value, not a standard, and real boot budgets are product-specific.',
      withYourTools:
        'On your own microcontroller, time your signature verify call with the DWT cycle counter and compare the cycle count with the model’s figure for the same algorithm.',
    },
  },
]

export const SecureBootPQCModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    description="Migrate UEFI Secure Boot, firmware signing, and hardware root of trust to post-quantum cryptography. Covers ML-DSA-65 firmware signatures, TPM 2.0 key hierarchies, UEFI db/KEK/PK migration, and BIOS vendor roadmaps."
    learn={(api) => <SecureBootIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    visual={(api) => (
      <ModuleVisualTab
        moduleId={manifest.id}
        diagram={<SecureBootTrustBoundaryVisual />}
        onOpenWorkshop={() => api.goToWorkshop()}
      />
    )}
    exercises={(api) => (
      <SecureBootExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <SecureBootChainAnalyzer key={`chain-${configKey}`} />
        case 1:
          return <FirmwareSigningMigrator key={`signing-${configKey}`} />
        case 2:
          return (
            <>
              <div className="mb-4 p-4 rounded-lg border border-primary/30 bg-primary/5 flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex-1">
                  <div className="text-sm font-bold text-foreground mb-1">
                    Try it live — real TPM 2.0 v185 keygen in the sandbox
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Run the <strong>pqctoday-tpm</strong> fork (Stefan Berger's libtpms + swtpm)
                    against the <strong>pqctoday-hsm</strong> softhsmv3 backend. See real
                    TPM2_CreatePrimary outputs for EK / SRK / AIK / IDevID across classical and PQC
                    (ML-KEM-768, ML-DSA-65) with cross-verification.
                  </p>
                </div>
                <Link
                  to="/playground/sbx-tpm-pqc-migration"
                  className="max-md:min-h-touch inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors shrink-0"
                >
                  Open scenario <ExternalLink size={14} />
                </Link>
              </div>
              <TPMKeyHierarchyExplorer key={`tpm-${configKey}`} />
            </>
          )
        case 3:
          return <FirmwareVendorMatrix key={`vendors-${configKey}`} />
        case 4:
          return <AttestationFlowDesigner key={`attestation-${configKey}`} />
        case 5:
          return <BootVerifyLatencySimulator key={`boot-latency-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
