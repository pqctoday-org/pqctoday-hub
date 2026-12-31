// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import {
  Network,
  Languages,
  Code2,
  ShoppingCart,
  Package,
  Grid3X3,
  Shuffle,
  GitBranch,
} from 'lucide-react'
import { CryptoDevAPIsIntroduction } from './components/CryptoDevAPIsIntroduction'
import { CryptoApiDispatchMap } from './components/CryptoApiDispatchMap'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { CryptoDevAPIsExercises } from './components/CryptoDevAPIsExercises'
import { APIArchitectureExplorer } from './workshop/APIArchitectureExplorer'
import { LanguageEcosystemComparator } from './workshop/LanguageEcosystemComparator'
import { ProviderPatternWorkshop } from './workshop/ProviderPatternWorkshop'
import { BuildBuyAnalyzer } from './workshop/BuildBuyAnalyzer'
import { PQCLibraryExplorer } from './workshop/PQCLibraryExplorer'
import { PQCSupportMatrix } from './workshop/PQCSupportMatrix'
import { CryptoAgilityPatterns } from './workshop/CryptoAgilityPatterns'
import { MigrationDecisionLab } from './workshop/MigrationDecisionLab'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'api-architecture-explorer',
    title: 'Step 1: API Architecture Explorer',
    description:
      'Compare JCA/JCE, OpenSSL, PKCS#11, CNG, Bouncy Castle, and JCProv — architecture diagrams, key objects, session models, and PQC status.',
    icon: Network,
    frame: {
      shows:
        'Six crypto APIs (JCA/JCE, JCProv, OpenSSL, PKCS#11, CNG and Bouncy Castle) compared by architecture, key objects, session model, provider pattern and PQC status.',
      limits:
        "The descriptions are fixed text written from each API's documentation, and the PQC status is a snapshot that changes with every release. Nothing is run against the real libraries.",
      withYourTools:
        "Check the version of the API your project actually links against, and read that release's notes for the PQC algorithms it exposes.",
    },
  },
  {
    id: 'language-ecosystem',
    title: 'Step 2: Language Ecosystem Comparator',
    description:
      'Evaluate 7 languages (C++, Rust, Zig, Java, Python, Go, .NET) across memory safety, crypto ecosystem, FFI capability, and PQC binding availability.',
    icon: Languages,
    frame: {
      shows:
        'Seven languages (C++, Rust, Zig, Java, Python, Go, .NET) compared by memory-safety model, crypto libraries, foreign-function access and PQC bindings.',
      limits:
        'The entries are fixed catalogue text with no scores and no benchmarks. A memory-safe language does not make the library it calls memory-safe or correct.',
      withYourTools:
        'List the crypto libraries and bindings your own services use in each language, and check which of them has a PQC release you could adopt.',
    },
  },
  {
    id: 'provider-patterns',
    title: 'Step 3: Provider Pattern Workshop',
    description:
      'Side-by-side code examples for KeyGen, Sign, Verify, Encrypt, and KEM Encapsulate across all APIs — highlighting the provider registration pattern.',
    icon: Code2,
    frame: {
      shows:
        'The same operations (key generation, sign, verify, encrypt, KEM encapsulate) written for each API side by side, and how each one selects its provider or algorithm.',
      limits:
        'The code examples are static text and are not compiled or executed here. When you switch the live engine on, the PKCS#11 lifecycle button really runs in SoftHSM3 in your browser, and generates an ML-DSA-65 key pair, but that single run does not stand for the other APIs. Moving from RSA to ML-DSA also changes parameters, key storage, signature size, wire formats and peer support, so these examples are not a drop-in migration.',
      withYourTools:
        'Take one signing call in your code and find the line that names the algorithm, the line that picks the provider, and what a key-type change would touch around them.',
    },
  },
  {
    id: 'build-buy-oss',
    title: 'Step 4: Build vs Buy vs Open Source',
    description:
      'Compare sourcing options using Hub-authored teaching weights, named reference examples and fictional planning scenarios. The comparison does not validate suitability or costs.',
    icon: ShoppingCart,
    frame: {
      shows:
        'How a build, open-source or commercial sourcing choice scores against your answers on eight planning questions, using editable fictional candidates and a worked cost example.',
      limits:
        'The weights are authored by the Hub for teaching, the candidates and the two organization scenarios are fictional, and the named company examples are supplied references. None of it checks suitability, validation status or real cost.',
      withYourTools:
        "Replace the fictional candidates with your own shortlist, record the validation boundary, portability and source-access terms from each supplier's documents, and cost the work from your own quantities and rates.",
    },
  },
  {
    id: 'pqc-library-explorer',
    title: 'Step 5: PQC Library Explorer',
    description:
      'Deep dive into 8 open-source PQC libraries (liboqs, AWS-LC, Bouncy Castle, pqcrypto, PQClean, BoringSSL, wolfSSL, Botan) with algorithm coverage, FIPS status, and dependency graph.',
    icon: Package,
    frame: {
      shows:
        'Eight open-source PQC libraries (liboqs, AWS-LC, Bouncy Castle, pqcrypto, PQClean, BoringSSL, wolfSSL, Botan) compared by algorithm coverage, FIPS status, performance notes and dependencies, plus five known-answer checks run on the SoftHSM3 engine.',
      limits:
        'The library entries are fixed catalogue data, so FIPS status and performance notes may be out of date. The known-answer checks run real cryptography in your browser, but they test the engine here, not the libraries listed.',
      withYourTools:
        'Before adopting a library, check its current release notes and its CMVP certificate for the exact module and version you would deploy.',
    },
  },
  {
    id: 'pqc-support-matrix',
    title: 'Step 6: PQC Support Matrix',
    description:
      'Interactive API × Algorithm support matrix with status badges, version requirements, code snippets per cell, and a roadmap timeline of PQC additions.',
    icon: Grid3X3,
    frame: {
      shows:
        'Which standardized and candidate PQC algorithms, from ML-KEM, ML-DSA and SLH-DSA to FN-DSA, HQC and Classic McEliece, each crypto API and language runtime supports, with status, minimum version, example snippets where available and a roadmap of additions.',
      limits:
        'The matrix is a reviewed table (last review 2026-11-18) with a source link per row, not a live query. It separates primitive availability from protocol support such as TLS, and a snippet is an example, not a tested build.',
      withYourTools:
        'Run the version command for the library you ship, compare it with the minimum version in the matching cell, and test that algorithm in your own build.',
    },
  },
  {
    id: 'crypto-agility-patterns',
    title: 'Step 7: Crypto Agility Patterns',
    description:
      'Five design patterns for algorithm-agile code: provider abstraction, config-driven selection, hybrid/composite operations, algorithm negotiation, and feature flags.',
    icon: Shuffle,
    frame: {
      shows:
        'How each agility pattern moves the algorithm choice out of the calling code, shown as short code and configuration examples that you can filter by language.',
      limits:
        'The examples are illustrative snippets that are not executed here. These patterns shrink a PQC migration but do not remove it: identifiers, key and signature sizes, encodings, storage, negotiation and error paths still change.',
      withYourTools:
        'Pick one pattern and apply it to a single algorithm choice in your code, then change the algorithm and list every other place that broke.',
    },
  },
  {
    id: 'migration-decision-lab',
    title: 'Step 8: Migration Decision Lab',
    description:
      'Decision tree wizard from your current stack to recommended PQC migration path, with before/after code refactoring examples and cross-API interop patterns.',
    icon: GitBranch,
    frame: {
      shows:
        'A questionnaire that leads from your current language and stack to a PQC migration route, with a reference before-and-after code example and cross-API interoperability patterns.',
      limits:
        'The routes and effort levels are fixed reference content, not an estimate for your code, and the before-and-after example is a library reference, not a rewrite of your source. Whether a route works depends on your language, library version and peers.',
      withYourTools:
        'Test the suggested route on sample keys: a valid operation, a changed message or signature, a wrong key and an error path, before you touch production data.',
    },
  },
]

export const CryptoDevAPIsModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    description="Compare JCA/JCE, OpenSSL, PKCS#11, CNG, and Bouncy Castle across 7 languages — with PQC readiness, provider patterns, library selection, and migration guidance."
    learn={<CryptoDevAPIsIntroduction />}
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<CryptoApiDispatchMap />} />}
    exercises={(api) => (
      <CryptoDevAPIsExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step)}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <APIArchitectureExplorer key={`api-arch-${configKey}`} />
        case 1:
          return <LanguageEcosystemComparator key={`lang-eco-${configKey}`} />
        case 2:
          return <ProviderPatternWorkshop key={`provider-${configKey}`} />
        case 3:
          return <BuildBuyAnalyzer key={`build-buy-${configKey}`} />
        case 4:
          return <PQCLibraryExplorer key={`pqc-lib-${configKey}`} />
        case 5:
          return <PQCSupportMatrix key={`pqc-matrix-${configKey}`} />
        case 6:
          return <CryptoAgilityPatterns key={`agility-${configKey}`} />
        case 7:
          return <MigrationDecisionLab key={`migration-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
