// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Search, Waypoints } from 'lucide-react'
import { CryptoRegistryIntroduction } from './components/CryptoRegistryIntroduction'
import { CryptoRegistryExercises } from './components/CryptoRegistryExercises'
import { AlgorithmNormalizer } from './workshop/AlgorithmNormalizer'
import { CurveLookup } from './workshop/CurveLookup'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'algorithm-normalizer',
    title: 'Step 1: Algorithm Name Normalizer',
    description: 'Resolve an HSM, JWT, or scanner identifier to its canonical family.',
    icon: Search,
    frame: {
      shows:
        'How names from different tools, such as CKM_ECDSA_SHA256 from PKCS#11, ES256 from JOSE or id-ml-dsa-65 from a certificate, resolve to a family in the bundled CycloneDX v1.7 cryptography registry with its standards references.',
      limits:
        'It is a name and alias lookup over a bundled copy of the registry, not a parser of real tool output, so unusual spellings can miss. A bare RSA2048, a scheme the registry does not list, or a name that combines separate algorithms returns no match. The deployment policy is fictional, and a family match is not deployment approval.',
      withYourTools:
        'List the mechanisms of an HSM with pkcs11-tool --module <your PKCS#11 library> --list-mechanisms, then enter a few of the names here and see which resolve.',
    },
  },
  {
    id: 'curve-lookup',
    title: 'Step 2: Curve Identifier Lookup',
    description: 'Resolve a curve name, alias, or OID to its registry entry.',
    icon: Waypoints,
    frame: {
      shows:
        'How a curve name, alias or OID, such as P-256, secp256r1, prime256v1 or 1.2.840.10045.3.1.7, resolves to the same curve: a registry entry with its OID, other names, standards category and algebraic form.',
      limits:
        'It searches only the bundled registry copy, so a curve missing from it or a misspelled name returns no match, and the OID is the safest input because NIST, SECG and X9.62 name curves differently. It identifies a curve and says nothing about whether the curve suits your deployment.',
      withYourTools:
        "Run openssl ecparam -list_curves, or read a certificate's curve with openssl x509 -in cert.pem -noout -text, then look up the name or OID it reports.",
    },
  },
]

export const CryptoRegistryModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    title="CycloneDX Cryptography Registry"
    description="Canonical names for algorithm families and elliptic curves — the shared names to map HSM, certificate, protocol and library notations onto."
    learn={(api) => <CryptoRegistryIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    exercises={(api) => <CryptoRegistryExercises onNavigateToWorkshop={api.goToWorkshop} />}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <AlgorithmNormalizer key={`normalizer-${configKey}`} />
        case 1:
          return <CurveLookup key={`curve-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
