// SPDX-License-Identifier: AGPL-3.0-only
// @reviewed 2026-09-01 by eram2207usa — full read; hand-verified every
// module id, estimatedMinutes sum (all 6 personas), and quiz-category
// against live code; fixed one stale explanatory comment (researcher path)
// (Review record kept as written: there were 6 personas on that date; GRC and
// cert-engineer were added later. The minute sums are guarded by learningPersonas.test.ts.)
import type { QuizCategory } from '@/components/PKILearning/modules/Quiz/types'
import { PERSONA_IDS, isPersonaId } from './personaIds'
import type { PersonaId } from './personaIds'

export { PERSONA_IDS, isPersonaId }
export type { PersonaId }

export type PathItem =
  | { type: 'module'; moduleId: string }
  | {
      type: 'checkpoint'
      id: string
      label: string
      categories: QuizCategory[]
    }

export interface LearningPersona {
  id: PersonaId
  label: string
  subtitle: string
  icon:
    'Briefcase' | 'Code' | 'ShieldCheck' | 'GraduationCap' | 'BadgeCheck' | 'Server' | 'Lightbulb'
  description: string
  /** Ordered module IDs — first = start here, sequence matters */
  recommendedPath: string[]
  /** Interleaved path items: module stops + quiz checkpoints */
  pathItems: PathItem[]
  estimatedMinutes: number
  /**
   * Core module IDs (a subset of `recommendedPath`, excluding the `quiz`) that make
   * up the short "Essentials" track. Completing these is what unlocks the capstone
   * (A1); the remaining recommendedPath modules stay available as optional mastery.
   */
  essentials: string[]
  /** Sum of the essentials' module durations, in minutes (guard-tested vs manifests). */
  essentialsMinutes: number
  /** Persona-specific quiz card description shown in the learning path */
  quizDescription: string
  /** Quiz categories pre-selected for this persona (matches QuizCategory type) */
  quizCategories: string[]
}

/**
 * B+ remediation WS8 (2026-08-21) — discoverability repair.
 *
 * Three modules were in ZERO persona paths and therefore reachable only by
 * Browse: `5g-security`, `trust-services-pqc` (both censused by WS8) and
 * `government-defense-pqc` (shipped 2026-07-30, after that census — found by
 * WS17's re-count and confirmed here). All three now sit in >= 2 paths.
 *
 * Position is load-bearing, not cosmetic. `CuriousModuleView.tsx` resolves
 * Previous/Next Module purely by array index (`recommendedPath.indexOf(id)` then
 * `[idx +/- 1]`), and `computeNextIncompleteModuleId` (PersonaPathView, driving
 * the "Continue where you left off" card) walks `pathItems` in order. So a module
 * appended just before `'quiz'` only ever surfaces as "next" once a learner has
 * finished the entire path. Every WS8 insertion is therefore placed
 * INSIDE an existing topical cluster of the target persona's own path, never at
 * the tail. The `pathItems` twin must move with it — the lockstep guard in
 * `learningPersonas.test.ts` enforces exact order equality.
 *
 * (`NextModuleCTA.tsx` implements the same index walk and is what WS8's brief
 * named, but it is currently rendered nowhere — ModuleShell's P2.3 completion
 * footer replaced it with a `trackOrder`-based handoff. Verified 2026-08-21:
 * `grep -rn 'NextModuleCTA' src` finds only the file itself and comments.)
 *
 * Deliberate non-additions, recorded so a future pass does not "fix" them by rote:
 * - `mls-group-messaging` stays on developer, architect and researcher only. It is protocol-implementation content for one messaging spec
 *   (RFC 9420); developer/architect/researcher IS its natural audience. Pushing
 *   it into executive/ops/curious would be the blanket rule WS8 explicitly
 *   rejects. Narrow reach here is correct scoping, not a gap.
 * - `qkd` stays on architect and researcher only, added 2026-08-29.
 *   Advanced-difficulty Hardware Infrastructure content (BB84 protocol
 *   internals, HSM key derivation) that needs dedicated QKD hardware most
 *   orgs will never deploy — architect (designs the infra) and researcher
 *   (investigates the protocol) ARE its audience. Developer has nothing to
 *   implement against it (no software integration path exists); ops has no
 *   fleet to operate; executive/curious is too deep for either's framing.
 *   Same reasoning as mls-group-messaging above, not re-litigated per pass.
 * - `pqc-candidates`, `database-encryption-pqc` and `os-pqc` are on several
 *   paths each and are NOT narrow on the persona axis at all. Their real gap is a different
 *   axis entirely — see the follow-up note below.
 *
 * FOLLOW-UP, NOT CLOSED HERE — industry-landscape cross-links. Ten modules have
 * zero `learn_module_id` rows in `industry_landscape_08182026.csv` (re-counted
 * 2026-08-21 with csv.DictReader, not a naive comma split): `crypto-registry`,
 * `sbom`, `mls-group-messaging`, `ai-security-pqc`, `confidential-computing`,
 * `platform-eng-pqc`, `vendor-risk` (all seven got persona-path fixes above) plus
 * `pqc-candidates`, `database-encryption-pqc`, `os-pqc` (deliberately untouched
 * here — see above). Persona paths cannot fix that axis; it needs an Industry
 * Landscape data pass. `digital-assets` is explicitly NOT in this set: it has 14
 * cross-links, the most of any module checked — an earlier census reported 0 for
 * it, which was a parser artifact. For reference, the three reinstated modules
 * are not at zero either (`5g-security` 6, `trust-services-pqc` 4,
 * `government-defense-pqc` 4) — their gap was persona reach, which is now closed.
 *
 * 4.233 curriculum pass (2026-12-06), lessons added since 2026-09-01. Each change
 * rests on the lesson's own data, not on taste:
 * - `ai-crypto-attacks` is on every path in the first six stops and in every
 *   persona's essentials (owner, 4.233: AI as an attacker of cryptography is
 *   critical now; "Must-do for all 8").
 * - `pqc-algorithms` is on the technical paths only (developer, architect,
 *   researcher, cert-engineer, ops), right after its `take_first` lessons and never
 *   an essential (owner, 4.233: "pqc algorithm is technical track"). cert-engineer
 *   has neither prerequisite, so it follows `ai-crypto-attacks` there.
 * - `talking-about-pqc` joins executive and GRC: it names `executive-leader` and
 *   `policy-planner`, their roles.
 * - `pqc-hw-acceleration` joins cert-engineer (prerequisite of
 *   `pqc-implementation-security`, names `validation-engineer`) and ops (names
 *   `system-administrator`).
 * - `homomorphic-encryption` joins cert-engineer: its HSM-custody learn path names
 *   certification engineers (guarded in learningPersonas.test.ts).
 * `security-architect` is named on most lessons, so it is not read as a reason to
 * add a lesson to the architect path.
 */
export const PERSONAS: Record<PersonaId, LearningPersona> = {
  executive: {
    id: 'executive',
    label: 'Executive / Business Leader',
    subtitle: 'Funding, decisions & oversight focus',
    icon: 'Briefcase',
    description:
      'Understand the quantum threat, build a business case, establish governance, track compliance deadlines, and plan a comprehensive migration strategy.',
    recommendedPath: [
      'pqc-101',
      'exec-quantum-impact',
      'quantum-threats',
      'ai-crypto-attacks',
      'talking-about-pqc',
      'pqc-risk-management',
      'ai-security-pqc',
      'homomorphic-encryption',
      'data-asset-sensitivity',
      'pqc-business-case',
      'pqc-governance',
      'vendor-risk',
      'skills-team-structure',
      'pqc-grc',
      'compliance-strategy',
      'trust-services-pqc',
      'crypto-mgmt-modernization',
      'sbom',
      'crypto-registry',
      'cbom',
      'standards-bodies',
      'government-defense-pqc',
      'crypto-agility',
      'migration-program',
      'digital-assets',
      'custody-threats-controls',
      'custody-pqc-migration',
      'custody-governance',
      'verification-closure',
      'iam-pqc',
      'quiz',
    ],
    pathItems: [
      { type: 'module', moduleId: 'pqc-101' },
      { type: 'module', moduleId: 'exec-quantum-impact' },
      { type: 'module', moduleId: 'quantum-threats' },
      { type: 'module', moduleId: 'ai-crypto-attacks' },
      { type: 'module', moduleId: 'talking-about-pqc' },
      {
        type: 'checkpoint',
        id: 'exec-cp-1',
        label: 'Threat Landscape',
        categories: [
          'pqc-fundamentals',
          'exec-quantum-impact',
          'quantum-threats',
          'ai-crypto-threats',
        ],
      },
      { type: 'module', moduleId: 'pqc-risk-management' },
      { type: 'module', moduleId: 'ai-security-pqc' },
      { type: 'module', moduleId: 'homomorphic-encryption' },
      { type: 'module', moduleId: 'data-asset-sensitivity' },
      { type: 'module', moduleId: 'pqc-business-case' },
      {
        type: 'checkpoint',
        id: 'exec-cp-2',
        label: 'Risk & Investment',
        categories: [
          'pqc-risk-management',
          'data-asset-sensitivity',
          'pqc-business-case',
          'industry-threats',
        ],
      },
      { type: 'module', moduleId: 'pqc-governance' },
      { type: 'module', moduleId: 'vendor-risk' },
      { type: 'module', moduleId: 'skills-team-structure' },
      { type: 'module', moduleId: 'pqc-grc' },
      { type: 'module', moduleId: 'compliance-strategy' },
      { type: 'module', moduleId: 'trust-services-pqc' },
      { type: 'module', moduleId: 'crypto-mgmt-modernization' },
      { type: 'module', moduleId: 'sbom' },
      { type: 'module', moduleId: 'crypto-registry' },
      { type: 'module', moduleId: 'cbom' },
      { type: 'module', moduleId: 'standards-bodies' },
      { type: 'module', moduleId: 'government-defense-pqc' },
      {
        type: 'checkpoint',
        id: 'exec-cp-3',
        label: 'Governance & Compliance',
        categories: [
          'pqc-governance',
          'vendor-risk',
          'skills-team-structure',
          'pqc-grc',
          'compliance-strategy',
          'crypto-mgmt-modernization',
          'standards-bodies',
          'compliance',
        ],
      },
      { type: 'module', moduleId: 'crypto-agility' },
      { type: 'module', moduleId: 'migration-program' },
      { type: 'module', moduleId: 'digital-assets' },
      { type: 'module', moduleId: 'custody-threats-controls' },
      { type: 'module', moduleId: 'custody-pqc-migration' },
      { type: 'module', moduleId: 'custody-governance' },
      { type: 'module', moduleId: 'verification-closure' },
      { type: 'module', moduleId: 'iam-pqc' },
      {
        type: 'checkpoint',
        id: 'exec-cp-4',
        label: 'Migration Execution',
        categories: [
          'crypto-agility',
          'migration-program',
          'iam-pqc',
          'migration-planning',
          'verification-closure',
        ],
      },
      { type: 'module', moduleId: 'quiz' },
    ],
    // Governance-first track. The industry deep-dive modules (kms / healthcare /
    // emv / aerospace) were removed from the mandatory executive path so a busy
    // exec reaches the capstone after the governance core; those modules remain
    // available via Browse for anyone who wants them.
    //
    // WS8 (2026-08-21) re-added five governance-shaped modules that had narrow or
    // zero persona reach, each next to the content it belongs with rather than at
    // the tail: `ai-security-pqc` beside `pqc-risk-management` (AI-security
    // governance is board-level risk scanning), `trust-services-pqc` after
    // `compliance-strategy` (qualified signatures / TSP conformity / 30-year
    // archival liability are compliance topics), `sbom` + `crypto-registry` after
    // `crypto-mgmt-modernization` (the same CBOM-governance cluster developer and
    // architect already walk), `government-defense-pqc` after `standards-bodies`
    // (CNSA 2.0 / OMB / statute mandate stack), and `digital-assets` beside
    // `vendor-risk` (custody risk sits on the same board risk register).
    // `ai-security-pqc` was one of the modules trimmed in the earlier pass; it is
    // back deliberately, and the length concern that motivated that trim is now
    // carried by `essentials` (`essentialsMinutes`) rather than by the full path, since the
    // capstone unlocks on essentials, not on the whole recommendedPath.
    estimatedMinutes: 1330,
    // 2026-09-07 Executive/GRC split: Essentials narrowed to the modules a busy
    // sponsor needs to fund and govern a program (§4 of the split plan);
    // 4.233 added `ai-crypto-attacks` (its takeaways end in an executive verdict).
    // `quantum-threats` and `compliance-strategy` stay in the full path as
    // optional depth; the obligations/compliance deep dive is now GRC's
    // Essentials territory (see the `grc` persona below).
    essentials: [
      'pqc-101',
      'exec-quantum-impact',
      'ai-crypto-attacks',
      'pqc-risk-management',
      'pqc-business-case',
      'pqc-governance',
      'vendor-risk',
    ],
    essentialsMinutes: 220,
    quizDescription:
      'Test your knowledge on quantum threats, AI attacks on cryptography, talking about PQC accurately, risk management, data asset classification, business cases, governance, compliance strategy, cryptographic management modernization, migration planning, vendor risk, and identity & access management.',
    quizCategories: [
      'pqc-fundamentals',
      'exec-quantum-impact',
      'quantum-threats',
      'ai-crypto-threats',
      'industry-threats',
      'data-asset-sensitivity',
      'pqc-risk-management',
      'pqc-business-case',
      'pqc-governance',
      'skills-team-structure',
      'pqc-grc',
      'compliance-strategy',
      'crypto-mgmt-modernization',
      'standards-bodies',
      'compliance',
      'migration-planning',
      'crypto-agility',
      'migration-program',
      'vendor-risk',
      'iam-pqc',
      'verification-closure',
      'talking-about-pqc',
    ],
  },
  // 2026-09-07 Executive/GRC split (executive-grc-split-plan.md §4). GRC is a
  // new, distinct persona — not an alias of executive. `estimatedMinutes` and
  // `essentialsMinutes` are the sums of each module's manifest `duration`;
  // `learningPersonas.test.ts` fails when either drifts.
  grc: {
    id: 'grc',
    label: 'GRC / Risk & Compliance',
    subtitle: 'Obligations, risk & evidence focus',
    icon: 'ShieldCheck',
    description:
      'Trace regulatory and framework obligations to their source, classify data and assign risk owners, build a scoped compliance and governance program, track cryptographic inventory evidence, review vendor assurance, and verify migration closure with an audit-ready record.',
    recommendedPath: [
      'pqc-101',
      'quantum-threats',
      'ai-crypto-attacks',
      'talking-about-pqc',
      'pqc-risk-management',
      'data-asset-sensitivity',
      'homomorphic-encryption',
      'pqc-grc',
      'compliance-strategy',
      'energy-utilities-pqc',
      'telecom-pqc',
      'government-defense-pqc',
      'standards-bodies',
      'pqc-governance',
      'trust-services-pqc',
      'skills-team-structure',
      'crypto-registry',
      'sbom',
      'cbom',
      'vendor-risk',
      'cloud-pqc',
      'crypto-product-certification',
      'fips-140-3-certification',
      'cc-eucc-certification',
      'pci-certification',
      'soc-implementation-pqc',
      'custody-governance',
      'crypto-agility',
      'migration-program',
      'custody-pqc-migration',
      'verification-closure',
      'quiz',
    ],
    pathItems: [
      { type: 'module', moduleId: 'pqc-101' },
      { type: 'module', moduleId: 'quantum-threats' },
      { type: 'module', moduleId: 'ai-crypto-attacks' },
      { type: 'module', moduleId: 'talking-about-pqc' },
      { type: 'module', moduleId: 'pqc-risk-management' },
      { type: 'module', moduleId: 'data-asset-sensitivity' },
      { type: 'module', moduleId: 'homomorphic-encryption' },
      { type: 'module', moduleId: 'pqc-grc' },
      { type: 'module', moduleId: 'compliance-strategy' },
      { type: 'module', moduleId: 'energy-utilities-pqc' },
      { type: 'module', moduleId: 'telecom-pqc' },
      { type: 'module', moduleId: 'government-defense-pqc' },
      {
        type: 'checkpoint',
        id: 'grc-risk-obligations',
        label: 'Risk & Obligations',
        categories: [
          'pqc-fundamentals',
          'quantum-threats',
          'ai-crypto-threats',
          'pqc-risk-management',
          'data-asset-sensitivity',
          'pqc-grc',
          'compliance-strategy',
          'government-defense-pqc',
          'telecom-pqc',
        ],
      },
      { type: 'module', moduleId: 'standards-bodies' },
      { type: 'module', moduleId: 'pqc-governance' },
      { type: 'module', moduleId: 'trust-services-pqc' },
      { type: 'module', moduleId: 'skills-team-structure' },
      { type: 'module', moduleId: 'crypto-registry' },
      { type: 'module', moduleId: 'sbom' },
      { type: 'module', moduleId: 'cbom' },
      {
        type: 'checkpoint',
        id: 'grc-governance-inventory',
        label: 'Governance & Inventory Evidence',
        categories: [
          'standards-bodies',
          'pqc-governance',
          'skills-team-structure',
          'crypto-registry',
          'sbom',
          'cbom',
        ],
      },
      { type: 'module', moduleId: 'vendor-risk' },
      { type: 'module', moduleId: 'cloud-pqc' },
      { type: 'module', moduleId: 'crypto-product-certification' },
      { type: 'module', moduleId: 'fips-140-3-certification' },
      { type: 'module', moduleId: 'cc-eucc-certification' },
      { type: 'module', moduleId: 'pci-certification' },
      { type: 'module', moduleId: 'soc-implementation-pqc' },
      { type: 'module', moduleId: 'custody-governance' },
      { type: 'module', moduleId: 'crypto-agility' },
      { type: 'module', moduleId: 'migration-program' },
      { type: 'module', moduleId: 'custody-pqc-migration' },
      { type: 'module', moduleId: 'verification-closure' },
      {
        type: 'checkpoint',
        id: 'grc-assurance-closure',
        label: 'Assurance & Closure',
        categories: [
          'vendor-risk',
          'crypto-product-certification',
          'fips-140-3-certification',
          'cc-eucc-certification',
          'pci-certification',
          'crypto-agility',
          'migration-program',
          'verification-closure',
        ],
      },
      { type: 'module', moduleId: 'quiz' },
    ],
    estimatedMinutes: 1506,
    essentials: [
      'pqc-101',
      'ai-crypto-attacks',
      'pqc-risk-management',
      'data-asset-sensitivity',
      'pqc-grc',
      'compliance-strategy',
      'pqc-governance',
      'cbom',
      'vendor-risk',
      'verification-closure',
    ],
    essentialsMinutes: 390,
    quizDescription:
      'Test your knowledge on quantum risk fundamentals, AI attacks on cryptography, talking about PQC accurately, risk management, data asset classification, GRC program design, compliance strategy, standards bodies, governance, team structure, cryptographic inventory (registry, SBOM, CBOM), vendor risk and assurance, cryptographic product certification, crypto agility, migration programs, and verification & closure.',
    quizCategories: [
      'pqc-fundamentals',
      'quantum-threats',
      'ai-crypto-threats',
      'pqc-risk-management',
      'data-asset-sensitivity',
      'pqc-grc',
      'compliance-strategy',
      'government-defense-pqc',
      'standards-bodies',
      'pqc-governance',
      'skills-team-structure',
      'crypto-registry',
      'sbom',
      'cbom',
      'vendor-risk',
      'crypto-product-certification',
      'fips-140-3-certification',
      'cc-eucc-certification',
      'pci-certification',
      'crypto-agility',
      'migration-program',
      'verification-closure',
      'talking-about-pqc',
    ],
  },
  developer: {
    id: 'developer',
    label: 'Developer / Engineer',
    subtitle: 'Protocol & implementation focus',
    icon: 'Code',
    description:
      'Hands-on protocol integration: TLS, VPN/SSH, PKI certificates, and hybrid cryptography.',
    recommendedPath: [
      'pqc-101',
      'dev-quantum-impact',
      'quantum-threats',
      'pqc-algorithms',
      'ai-crypto-attacks',
      'entropy-randomness',
      'pqc-candidates',
      'tls-basics',
      'vpn-pqc',
      'ssh-pqc',
      'dnssec-pqc',
      'mls-group-messaging',
      'web-gateway-pqc',
      '5g-security',
      'pqc-testing-validation',
      'acvp-lab-workflow',
      'hybrid-crypto',
      'crypto-agility',
      'pki-workshop',
      'pki-enrollment-protocols',
      'crypto-dev-apis',
      'web-crypto-pqc',
      'pqc-implementation-security',
      'code-signing',
      'crypto-mgmt-modernization',
      'sbom',
      'cbom',
      'crypto-registry',
      'merkle-tree-certs',
      'slh-dsa',
      'stateful-signatures',
      'email-signing',
      'trust-services-pqc',
      'api-security-jwt',
      'iam-pqc',
      'database-encryption-pqc',
      'platform-eng-pqc',
      'cloud-pqc',
      'software-supply-chain-pqc',
      'secrets-management-pqc',
      'os-pqc',
      'iot-pqc',
      'confidential-computing',
      'homomorphic-encryption',
      'ai-security-pqc',
      'media-drm-pqc',
      'quiz',
    ],
    pathItems: [
      { type: 'module', moduleId: 'pqc-101' },
      { type: 'module', moduleId: 'dev-quantum-impact' },
      { type: 'module', moduleId: 'quantum-threats' },
      { type: 'module', moduleId: 'pqc-algorithms' },
      { type: 'module', moduleId: 'ai-crypto-attacks' },
      { type: 'module', moduleId: 'entropy-randomness' },
      { type: 'module', moduleId: 'pqc-candidates' },
      {
        type: 'checkpoint',
        id: 'dev-cp-1',
        label: 'Foundations & Threats',
        categories: [
          'pqc-fundamentals',
          'dev-quantum-impact',
          'quantum-threats',
          'ai-crypto-threats',
          'entropy-randomness',
        ],
      },
      { type: 'module', moduleId: 'tls-basics' },
      { type: 'module', moduleId: 'vpn-pqc' },
      { type: 'module', moduleId: 'ssh-pqc' },
      { type: 'module', moduleId: 'dnssec-pqc' },
      { type: 'module', moduleId: 'mls-group-messaging' },
      { type: 'module', moduleId: 'web-gateway-pqc' },
      { type: 'module', moduleId: '5g-security' },
      { type: 'module', moduleId: 'pqc-testing-validation' },
      { type: 'module', moduleId: 'acvp-lab-workflow' },
      {
        type: 'checkpoint',
        id: 'dev-cp-2',
        label: 'Protocol Integration',
        categories: [
          'tls-basics',
          'protocol-integration',
          'vpn-pqc',
          'ssh-pqc',
          'dnssec-pqc',
          'mls-group-messaging',
          'web-gateway-pqc',
          'pqc-testing-validation',
        ],
      },
      { type: 'module', moduleId: 'hybrid-crypto' },
      { type: 'module', moduleId: 'crypto-agility' },
      {
        type: 'checkpoint',
        id: 'dev-cp-3',
        label: 'Hybrid & Agility',
        categories: ['hybrid-crypto', 'crypto-agility'],
      },
      { type: 'module', moduleId: 'pki-workshop' },
      { type: 'module', moduleId: 'pki-enrollment-protocols' },
      { type: 'module', moduleId: 'crypto-dev-apis' },
      { type: 'module', moduleId: 'web-crypto-pqc' },
      { type: 'module', moduleId: 'pqc-implementation-security' },
      { type: 'module', moduleId: 'code-signing' },
      { type: 'module', moduleId: 'crypto-mgmt-modernization' },
      { type: 'module', moduleId: 'sbom' },
      { type: 'module', moduleId: 'cbom' },
      { type: 'module', moduleId: 'crypto-registry' },
      { type: 'module', moduleId: 'merkle-tree-certs' },
      { type: 'module', moduleId: 'slh-dsa' },
      { type: 'module', moduleId: 'stateful-signatures' },
      { type: 'module', moduleId: 'email-signing' },
      { type: 'module', moduleId: 'trust-services-pqc' },
      {
        type: 'checkpoint',
        id: 'dev-cp-4',
        label: 'PKI & Signing',
        categories: [
          'pki-infrastructure',
          'crypto-dev-apis',
          'code-signing',
          'crypto-mgmt-modernization',
          'sbom',
          'cbom',
          'crypto-registry',
          'merkle-tree-certs',
          'slh-dsa',
          'stateful-signatures',
          'email-signing',
          'crypto-operations',
        ],
      },
      { type: 'module', moduleId: 'api-security-jwt' },
      { type: 'module', moduleId: 'iam-pqc' },
      { type: 'module', moduleId: 'database-encryption-pqc' },
      {
        type: 'checkpoint',
        id: 'dev-cp-5',
        label: 'Identity & Data',
        categories: ['api-security-jwt', 'iam-pqc', 'database-encryption-pqc'],
      },
      { type: 'module', moduleId: 'platform-eng-pqc' },
      { type: 'module', moduleId: 'cloud-pqc' },
      { type: 'module', moduleId: 'software-supply-chain-pqc' },
      { type: 'module', moduleId: 'secrets-management-pqc' },
      { type: 'module', moduleId: 'os-pqc' },
      { type: 'module', moduleId: 'iot-pqc' },
      { type: 'module', moduleId: 'confidential-computing' },
      { type: 'module', moduleId: 'homomorphic-encryption' },
      { type: 'module', moduleId: 'ai-security-pqc' },
      { type: 'module', moduleId: 'media-drm-pqc' },
      {
        type: 'checkpoint',
        id: 'dev-cp-6',
        label: 'Platform & Infrastructure',
        categories: [
          'platform-eng-pqc',
          'software-supply-chain-pqc',
          'secrets-management-pqc',
          'os-pqc',
          'iot-pqc',
          'confidential-computing',
          'homomorphic-encryption',
          'ai-security-pqc',
          'media-drm-pqc',
        ],
      },
      { type: 'module', moduleId: 'quiz' },
    ],
    estimatedMinutes: 2616,
    essentials: [
      'pqc-101',
      'dev-quantum-impact',
      'ai-crypto-attacks',
      'tls-basics',
      'hybrid-crypto',
      'crypto-agility',
      'pki-workshop',
      'crypto-dev-apis',
      'code-signing',
    ],
    essentialsMinutes: 419,
    quizDescription:
      'Test your knowledge on quantum threats, TLS, VPN/SSH, DNSSEC, MLS group messaging, PKI enrollment, cryptographic APIs, hybrid cryptography, crypto agility, PQC testing & validation, protocol integration, cryptographic management modernization, SLH-DSA, and stateful hash signatures.',
    quizCategories: [
      'pqc-fundamentals',
      'dev-quantum-impact',
      'quantum-threats',
      'ai-crypto-threats',
      'entropy-randomness',
      'tls-basics',
      'protocol-integration',
      'vpn-pqc',
      'ssh-pqc',
      'dnssec-pqc',
      'mls-group-messaging',
      'web-gateway-pqc',
      'pqc-testing-validation',
      'hybrid-crypto',
      'crypto-agility',
      'pki-infrastructure',
      'crypto-dev-apis',
      'crypto-mgmt-modernization',
      'sbom',
      'cbom',
      'crypto-registry',
      'merkle-tree-certs',
      'slh-dsa',
      'stateful-signatures',
      'crypto-operations',
      'email-signing',
      'code-signing',
      'api-security-jwt',
      'iam-pqc',
      'database-encryption-pqc',
      'secrets-management-pqc',
      'os-pqc',
      'iot-pqc',
      'confidential-computing',
      'homomorphic-encryption',
      'ai-security-pqc',
      'platform-eng-pqc',
    ],
  },
  architect: {
    id: 'architect',
    label: 'Security Architect',
    subtitle: 'Architecture & infrastructure focus',
    icon: 'ShieldCheck',
    description:
      'Design crypto-agile architectures, plan key management, and evaluate algorithm trade-offs.',
    recommendedPath: [
      'pqc-101',
      'arch-quantum-impact',
      'quantum-threats',
      'pqc-algorithms',
      'ai-crypto-attacks',
      'entropy-randomness',
      'pqc-candidates',
      'crypto-agility',
      'crypto-mgmt-modernization',
      'compliance-strategy',
      'sbom',
      'cbom',
      'crypto-registry',
      'hybrid-crypto',
      'qkd',
      'tls-basics',
      'network-security-pqc',
      'soc-implementation-pqc',
      'dnssec-pqc',
      'mls-group-messaging',
      '5g-security',
      'pqc-testing-validation',
      'kms-pqc',
      'cloud-pqc',
      'hsm-pqc',
      'custody-lifecycle-ops',
      'pki-workshop',
      'secrets-management-pqc',
      'database-encryption-pqc',
      'os-pqc',
      'secure-boot-pqc',
      'confidential-computing',
      'homomorphic-encryption',
      'platform-eng-pqc',
      'stateful-signatures',
      'slh-dsa',
      'pqc-hw-acceleration',
      'pki-enrollment-protocols',
      'merkle-tree-certs',
      'email-signing',
      'digital-id',
      'trust-services-pqc',
      'iam-pqc',
      'api-security-jwt',
      'web-crypto-pqc',
      'code-signing',
      'software-supply-chain-pqc',
      'custody-threats-controls',
      'custody-pqc-migration',
      'iot-pqc',
      'ot-pqc',
      'energy-utilities-pqc',
      'telecom-pqc',
      'automotive-pqc',
      'media-drm-pqc',
      'emv-payment-pqc',
      'healthcare-pqc',
      'quiz',
    ],
    pathItems: [
      { type: 'module', moduleId: 'pqc-101' },
      { type: 'module', moduleId: 'arch-quantum-impact' },
      { type: 'module', moduleId: 'quantum-threats' },
      { type: 'module', moduleId: 'pqc-algorithms' },
      { type: 'module', moduleId: 'ai-crypto-attacks' },
      { type: 'module', moduleId: 'entropy-randomness' },
      { type: 'module', moduleId: 'pqc-candidates' },
      {
        type: 'checkpoint',
        id: 'arch-cp-1',
        label: 'Foundations',
        categories: [
          'pqc-fundamentals',
          'arch-quantum-impact',
          'quantum-threats',
          'ai-crypto-threats',
          'algorithm-families',
          'entropy-randomness',
        ],
      },
      { type: 'module', moduleId: 'crypto-agility' },
      { type: 'module', moduleId: 'crypto-mgmt-modernization' },
      { type: 'module', moduleId: 'compliance-strategy' },
      { type: 'module', moduleId: 'sbom' },
      { type: 'module', moduleId: 'cbom' },
      { type: 'module', moduleId: 'crypto-registry' },
      { type: 'module', moduleId: 'hybrid-crypto' },
      { type: 'module', moduleId: 'qkd' },
      {
        type: 'checkpoint',
        id: 'arch-cp-2',
        label: 'Architecture Strategy',
        categories: [
          'crypto-agility',
          'crypto-mgmt-modernization',
          'compliance-strategy',
          'sbom',
          'cbom',
          'crypto-registry',
          'hybrid-crypto',
          'qkd',
          'nist-standards',
        ],
      },
      { type: 'module', moduleId: 'tls-basics' },
      { type: 'module', moduleId: 'network-security-pqc' },
      { type: 'module', moduleId: 'soc-implementation-pqc' },
      { type: 'module', moduleId: 'dnssec-pqc' },
      { type: 'module', moduleId: 'mls-group-messaging' },
      { type: 'module', moduleId: '5g-security' },
      { type: 'module', moduleId: 'pqc-testing-validation' },
      { type: 'module', moduleId: 'kms-pqc' },
      { type: 'module', moduleId: 'cloud-pqc' },
      { type: 'module', moduleId: 'hsm-pqc' },
      { type: 'module', moduleId: 'custody-lifecycle-ops' },
      { type: 'module', moduleId: 'pki-workshop' },
      { type: 'module', moduleId: 'secrets-management-pqc' },
      {
        type: 'checkpoint',
        id: 'arch-cp-3a',
        label: 'Network & Key Infrastructure',
        categories: [
          'tls-basics',
          'network-security-pqc',
          'soc-implementation-pqc',
          'dnssec-pqc',
          'mls-group-messaging',
          'pqc-testing-validation',
          'kms-pqc',
          'hsm-pqc',
          'pki-infrastructure',
          'secrets-management-pqc',
        ],
      },
      { type: 'module', moduleId: 'database-encryption-pqc' },
      { type: 'module', moduleId: 'os-pqc' },
      { type: 'module', moduleId: 'secure-boot-pqc' },
      { type: 'module', moduleId: 'confidential-computing' },
      { type: 'module', moduleId: 'homomorphic-encryption' },
      { type: 'module', moduleId: 'platform-eng-pqc' },
      { type: 'module', moduleId: 'stateful-signatures' },
      { type: 'module', moduleId: 'slh-dsa' },
      { type: 'module', moduleId: 'pqc-hw-acceleration' },
      { type: 'module', moduleId: 'pki-enrollment-protocols' },
      { type: 'module', moduleId: 'merkle-tree-certs' },
      {
        type: 'checkpoint',
        id: 'arch-cp-3b',
        label: 'Systems & PKI',
        categories: [
          'database-encryption-pqc',
          'os-pqc',
          'secure-boot-pqc',
          'confidential-computing',
          'homomorphic-encryption',
          'stateful-signatures',
          'slh-dsa',
          'pqc-hw-acceleration',
          'merkle-tree-certs',
        ],
      },
      { type: 'module', moduleId: 'email-signing' },
      { type: 'module', moduleId: 'digital-id' },
      { type: 'module', moduleId: 'trust-services-pqc' },
      { type: 'module', moduleId: 'iam-pqc' },
      {
        type: 'checkpoint',
        id: 'arch-cp-4',
        label: 'Identity & Credentials',
        categories: ['email-signing', 'digital-id', 'iam-pqc'],
      },
      { type: 'module', moduleId: 'api-security-jwt' },
      { type: 'module', moduleId: 'web-crypto-pqc' },
      { type: 'module', moduleId: 'code-signing' },
      { type: 'module', moduleId: 'software-supply-chain-pqc' },
      { type: 'module', moduleId: 'custody-threats-controls' },
      { type: 'module', moduleId: 'custody-pqc-migration' },
      { type: 'module', moduleId: 'iot-pqc' },
      { type: 'module', moduleId: 'ot-pqc' },
      { type: 'module', moduleId: 'energy-utilities-pqc' },
      { type: 'module', moduleId: 'telecom-pqc' },
      { type: 'module', moduleId: 'automotive-pqc' },
      { type: 'module', moduleId: 'media-drm-pqc' },
      { type: 'module', moduleId: 'emv-payment-pqc' },
      { type: 'module', moduleId: 'healthcare-pqc' },
      {
        type: 'checkpoint',
        id: 'arch-cp-5',
        label: 'API, Supply Chain & IoT',
        categories: [
          'api-security-jwt',
          'code-signing',
          'iot-pqc',
          'automotive-pqc',
          'media-drm-pqc',
          'emv-payment-pqc',
          'healthcare-pqc',
          'telecom-pqc',
        ],
      },
      { type: 'module', moduleId: 'quiz' },
    ],
    estimatedMinutes: 3356,
    essentials: [
      'pqc-101',
      'arch-quantum-impact',
      'ai-crypto-attacks',
      'pqc-candidates',
      'crypto-agility',
      'crypto-mgmt-modernization',
      'hybrid-crypto',
      'kms-pqc',
      'hsm-pqc',
      'pki-workshop',
    ],
    essentialsMinutes: 481,
    quizDescription:
      'Test your knowledge on cryptographic foundations, architecture strategy (crypto agility, crypto management modernization, hybrid crypto, QKD), infrastructure protocols (TLS, network security, DNSSEC, MLS group messaging, KMS, HSMs, stateful signatures, SLH-DSA, PKI, Merkle tree certs), PQC testing & validation, identity and credentials, API security, code signing, and IoT/OT security.',
    quizCategories: [
      'pqc-fundamentals',
      'arch-quantum-impact',
      'quantum-threats',
      'ai-crypto-threats',
      'entropy-randomness',
      'crypto-agility',
      'crypto-mgmt-modernization',
      'compliance-strategy',
      'sbom',
      'cbom',
      'crypto-registry',
      'hybrid-crypto',
      'qkd',
      'algorithm-families',
      'nist-standards',
      'tls-basics',
      'network-security-pqc',
      'dnssec-pqc',
      'mls-group-messaging',
      'pqc-testing-validation',
      'kms-pqc',
      'hsm-pqc',
      'secrets-management-pqc',
      'database-encryption-pqc',
      'os-pqc',
      'secure-boot-pqc',
      'confidential-computing',
      'homomorphic-encryption',
      'stateful-signatures',
      'slh-dsa',
      'pqc-hw-acceleration',
      'pki-infrastructure',
      'merkle-tree-certs',
      'email-signing',
      'digital-id',
      'iam-pqc',
      'migration-planning',
      'api-security-jwt',
      'code-signing',
      'iot-pqc',
      'ot-pqc',
      'emv-payment-pqc',
      'healthcare-pqc',
    ],
  },
  researcher: {
    id: 'researcher',
    label: 'Researcher / Academic',
    subtitle: 'Comprehensive deep dive',
    icon: 'GraduationCap',
    description:
      'Explore every module in depth — algorithms, protocols, infrastructure, and real-world applications.',
    recommendedPath: [
      'pqc-101',
      'research-quantum-impact',
      'quantum-threats',
      'pqc-algorithms',
      'ai-crypto-attacks',
      'entropy-randomness',
      'pqc-candidates',
      'pqc-implementation-security',
      'slh-dsa',
      'hybrid-crypto',
      'crypto-agility',
      'standards-bodies',
      'crypto-mgmt-modernization',
      'cbom',
      'sbom',
      'data-asset-sensitivity',
      'qkd',
      'tls-basics',
      'vpn-pqc',
      'ssh-pqc',
      'mls-group-messaging',
      'email-signing',
      'api-security-jwt',
      'web-gateway-pqc',
      'network-security-pqc',
      'pqc-testing-validation',
      'acvp-lab-workflow',
      'pki-workshop',
      'pki-enrollment-protocols',
      'kms-pqc',
      'hsm-pqc',
      'secrets-management-pqc',
      'database-encryption-pqc',
      'os-pqc',
      'secure-boot-pqc',
      'stateful-signatures',
      'pqc-hw-acceleration',
      'merkle-tree-certs',
      'confidential-computing',
      'homomorphic-encryption',
      'crypto-dev-apis',
      'digital-id',
      'iam-pqc',
      'code-signing',
      'platform-eng-pqc',
      'software-supply-chain-pqc',
      'iot-pqc',
      'ai-security-pqc',
      'digital-assets',
      'custody-pqc-migration',
      'emv-payment-pqc',
      'ot-pqc',
      'energy-utilities-pqc',
      'telecom-pqc',
      'healthcare-pqc',
      'automotive-pqc',
      'aerospace-pqc',
      'government-defense-pqc',
      'media-drm-pqc',
      'pqc-risk-management',
      'pqc-business-case',
      'pqc-governance',
      'vendor-risk',
      'migration-program',
      'compliance-strategy',
      'quiz',
    ],
    pathItems: [
      { type: 'module', moduleId: 'pqc-101' },
      { type: 'module', moduleId: 'research-quantum-impact' },
      { type: 'module', moduleId: 'quantum-threats' },
      { type: 'module', moduleId: 'pqc-algorithms' },
      { type: 'module', moduleId: 'ai-crypto-attacks' },
      { type: 'module', moduleId: 'entropy-randomness' },
      { type: 'module', moduleId: 'pqc-candidates' },
      { type: 'module', moduleId: 'pqc-implementation-security' },
      { type: 'module', moduleId: 'slh-dsa' },
      {
        type: 'checkpoint',
        id: 'res-cp-1',
        label: 'Foundations',
        categories: [
          'pqc-fundamentals',
          'research-quantum-impact',
          'quantum-threats',
          'ai-crypto-threats',
          'entropy-randomness',
          'slh-dsa',
        ],
      },
      { type: 'module', moduleId: 'hybrid-crypto' },
      { type: 'module', moduleId: 'crypto-agility' },
      { type: 'module', moduleId: 'standards-bodies' },
      { type: 'module', moduleId: 'crypto-mgmt-modernization' },
      { type: 'module', moduleId: 'cbom' },
      { type: 'module', moduleId: 'sbom' },
      { type: 'module', moduleId: 'data-asset-sensitivity' },
      { type: 'module', moduleId: 'qkd' },
      {
        type: 'checkpoint',
        id: 'res-cp-2',
        label: 'Strategy',
        categories: [
          'hybrid-crypto',
          'crypto-agility',
          'standards-bodies',
          'crypto-mgmt-modernization',
          'cbom',
          'sbom',
          'data-asset-sensitivity',
          'qkd',
          'algorithm-families',
          'nist-standards',
          'compliance',
        ],
      },
      { type: 'module', moduleId: 'tls-basics' },
      { type: 'module', moduleId: 'vpn-pqc' },
      { type: 'module', moduleId: 'ssh-pqc' },
      { type: 'module', moduleId: 'mls-group-messaging' },
      { type: 'module', moduleId: 'email-signing' },
      { type: 'module', moduleId: 'api-security-jwt' },
      { type: 'module', moduleId: 'web-gateway-pqc' },
      { type: 'module', moduleId: 'network-security-pqc' },
      { type: 'module', moduleId: 'pqc-testing-validation' },
      { type: 'module', moduleId: 'acvp-lab-workflow' },
      {
        type: 'checkpoint',
        id: 'res-cp-3',
        label: 'Protocols',
        categories: [
          'tls-basics',
          'protocol-integration',
          'vpn-pqc',
          'ssh-pqc',
          'mls-group-messaging',
          'email-signing',
          'api-security-jwt',
          'web-gateway-pqc',
          'network-security-pqc',
          'pqc-testing-validation',
        ],
      },
      { type: 'module', moduleId: 'pki-workshop' },
      { type: 'module', moduleId: 'pki-enrollment-protocols' },
      { type: 'module', moduleId: 'kms-pqc' },
      { type: 'module', moduleId: 'hsm-pqc' },
      { type: 'module', moduleId: 'secrets-management-pqc' },
      { type: 'module', moduleId: 'database-encryption-pqc' },
      { type: 'module', moduleId: 'os-pqc' },
      { type: 'module', moduleId: 'secure-boot-pqc' },
      { type: 'module', moduleId: 'stateful-signatures' },
      { type: 'module', moduleId: 'pqc-hw-acceleration' },
      { type: 'module', moduleId: 'merkle-tree-certs' },
      { type: 'module', moduleId: 'confidential-computing' },
      { type: 'module', moduleId: 'homomorphic-encryption' },
      { type: 'module', moduleId: 'crypto-dev-apis' },
      {
        type: 'checkpoint',
        id: 'res-cp-4',
        label: 'Infrastructure',
        categories: [
          'pki-infrastructure',
          'kms-pqc',
          'hsm-pqc',
          'secrets-management-pqc',
          'database-encryption-pqc',
          'os-pqc',
          'secure-boot-pqc',
          'stateful-signatures',
          'pqc-hw-acceleration',
          'merkle-tree-certs',
          'confidential-computing',
          'homomorphic-encryption',
          'crypto-dev-apis',
        ],
      },
      { type: 'module', moduleId: 'digital-id' },
      { type: 'module', moduleId: 'iam-pqc' },
      { type: 'module', moduleId: 'code-signing' },
      { type: 'module', moduleId: 'platform-eng-pqc' },
      { type: 'module', moduleId: 'software-supply-chain-pqc' },
      { type: 'module', moduleId: 'iot-pqc' },
      { type: 'module', moduleId: 'ai-security-pqc' },
      {
        type: 'checkpoint',
        id: 'res-cp-5',
        label: 'Applications',
        categories: [
          'digital-id',
          'iam-pqc',
          'code-signing',
          'platform-eng-pqc',
          'software-supply-chain-pqc',
          'iot-pqc',
          'ai-security-pqc',
        ],
      },
      { type: 'module', moduleId: 'digital-assets' },
      { type: 'module', moduleId: 'custody-pqc-migration' },
      { type: 'module', moduleId: 'emv-payment-pqc' },
      { type: 'module', moduleId: 'ot-pqc' },
      { type: 'module', moduleId: 'energy-utilities-pqc' },
      { type: 'module', moduleId: 'telecom-pqc' },
      { type: 'module', moduleId: 'healthcare-pqc' },
      { type: 'module', moduleId: 'automotive-pqc' },
      { type: 'module', moduleId: 'aerospace-pqc' },
      { type: 'module', moduleId: 'government-defense-pqc' },
      { type: 'module', moduleId: 'media-drm-pqc' },
      {
        type: 'checkpoint',
        id: 'res-cp-6',
        label: 'Industries',
        categories: [
          'digital-assets',
          'emv-payment-pqc',
          'ot-pqc',
          'healthcare-pqc',
          'automotive-pqc',
          'aerospace-pqc',
          'media-drm-pqc',
          'industry-threats',
          'telecom-pqc',
        ],
      },
      { type: 'module', moduleId: 'pqc-risk-management' },
      { type: 'module', moduleId: 'pqc-business-case' },
      { type: 'module', moduleId: 'pqc-governance' },
      { type: 'module', moduleId: 'vendor-risk' },
      { type: 'module', moduleId: 'migration-program' },
      { type: 'module', moduleId: 'compliance-strategy' },
      {
        type: 'checkpoint',
        id: 'res-cp-7',
        label: 'Executive Strategy',
        categories: [
          'pqc-risk-management',
          'pqc-business-case',
          'pqc-governance',
          'vendor-risk',
          'migration-program',
          'compliance-strategy',
        ],
      },
      { type: 'module', moduleId: 'quiz' },
    ],
    // The sum of researcher's OWN recommendedPath (guarded by
    // learningPersonas.test.ts), not a whole-catalogue sum: researcher's path
    // leaves out some modules that are not part of its curriculum.
    estimatedMinutes: 3879,
    essentials: [
      'pqc-101',
      'research-quantum-impact',
      'quantum-threats',
      'ai-crypto-attacks',
      'pqc-candidates',
      'entropy-randomness',
      'slh-dsa',
      'hybrid-crypto',
      'crypto-agility',
      'standards-bodies',
    ],
    essentialsMinutes: 488,
    quizDescription:
      'Full assessment across all PQC categories — algorithms, protocols, standards, compliance, industries, and applications.',
    quizCategories: [], // empty = all categories shown (full coverage for researcher)
  },
  'cert-engineer': {
    id: 'cert-engineer',
    label: 'Certification & Validation Engineer',
    subtitle: 'From test vectors to certificate',
    icon: 'BadgeCheck',
    description:
      'Prove a module is right, not just that it runs — algorithm testing, entropy, self-tests, and the path from ACVP to a FIPS 140-3 or Common Criteria certificate.',
    // Added 2026-09-29 (certification-engineer-persona-plan r2, pqctoday-priv
    // nextfeature/). Starts at the certificate, not at pqc-101: the audience is
    // validation-lab testers, module vendor engineers and scheme reviewers.
    // Governance/business-case/risk modules are deliberately left to GRC and
    // Executive — that absence is what keeps this path distinct (max Jaccard
    // 0.21 vs any other persona at the time of adding).
    // standards-bodies leads the path as optional orientation (decided 23 Oct 2026): it names who
    // writes, certifies and mandates before the scheme modules go deep. It is not an essential and
    // no checkpoint covers it; the final quiz still includes its category.
    recommendedPath: [
      'standards-bodies',
      'cert-quantum-impact',
      'ai-crypto-attacks',
      'pqc-algorithms',
      'crypto-product-certification',
      'fips-140-3-certification',
      'acvp-lab-workflow',
      'entropy-randomness',
      'cbom',
      'hsm-pqc',
      'pqc-testing-validation',
      'cc-eucc-certification',
      'pqc-hw-acceleration',
      'pqc-implementation-security',
      'stateful-signatures',
      'slh-dsa',
      'hybrid-crypto',
      'secure-boot-pqc',
      'custody-governance',
      'homomorphic-encryption',
      'pci-certification',
      'quiz',
    ],
    pathItems: [
      { type: 'module', moduleId: 'standards-bodies' },
      { type: 'module', moduleId: 'cert-quantum-impact' },
      { type: 'module', moduleId: 'ai-crypto-attacks' },
      { type: 'module', moduleId: 'pqc-algorithms' },
      { type: 'module', moduleId: 'crypto-product-certification' },
      { type: 'module', moduleId: 'fips-140-3-certification' },
      { type: 'module', moduleId: 'acvp-lab-workflow' },
      { type: 'module', moduleId: 'entropy-randomness' },
      { type: 'module', moduleId: 'cbom' },
      {
        type: 'checkpoint',
        id: 'cert-algorithms-entropy',
        label: 'Certificates, FIPS 140-3, ACVP & Entropy',
        categories: [
          'crypto-product-certification',
          'fips-140-3-certification',
          'acvp-lab-workflow',
          'entropy-randomness',
        ],
      },
      { type: 'module', moduleId: 'hsm-pqc' },
      { type: 'module', moduleId: 'pqc-testing-validation' },
      { type: 'module', moduleId: 'cc-eucc-certification' },
      { type: 'module', moduleId: 'pqc-hw-acceleration' },
      { type: 'module', moduleId: 'pqc-implementation-security' },
      {
        type: 'checkpoint',
        id: 'cert-module-scheme',
        label: 'Module & Scheme',
        categories: ['hsm-pqc', 'pqc-testing-validation', 'cc-eucc-certification'],
      },
      { type: 'module', moduleId: 'stateful-signatures' },
      { type: 'module', moduleId: 'slh-dsa' },
      { type: 'module', moduleId: 'hybrid-crypto' },
      { type: 'module', moduleId: 'secure-boot-pqc' },
      { type: 'module', moduleId: 'custody-governance' },
      { type: 'module', moduleId: 'homomorphic-encryption' },
      { type: 'module', moduleId: 'pci-certification' },
      {
        type: 'checkpoint',
        id: 'cert-mastery',
        label: 'Algorithms in Depth & Schemes',
        categories: [
          'stateful-signatures',
          'slh-dsa',
          'hybrid-crypto',
          'secure-boot-pqc',
          'pci-certification',
        ],
      },
      { type: 'module', moduleId: 'quiz' },
    ],
    estimatedMinutes: 1389,
    // pqc-testing-validation is on the full path but not an essential: it is network and
    // operations testing, and only its TVLA and FIPS 140-3 / ACVP parts serve this role
    // (its own certification-engineer learn path carries just those).
    essentials: [
      'cert-quantum-impact',
      'ai-crypto-attacks',
      'crypto-product-certification',
      'fips-140-3-certification',
      'acvp-lab-workflow',
      'entropy-randomness',
      'cc-eucc-certification',
    ],
    essentialsMinutes: 536,
    quizDescription:
      'Test your knowledge on AI attacks on cryptography, product certification, FIPS 140-3, ACVP lab workflow, entropy sources, HSMs, PQC testing and validation, Common Criteria/EUCC, stateful and hash-based signatures, hybrid cryptography, secure boot, PCI certification, and standards bodies.',
    quizCategories: [
      'crypto-product-certification',
      'fips-140-3-certification',
      'acvp-lab-workflow',
      'entropy-randomness',
      'hsm-pqc',
      'pqc-testing-validation',
      'cc-eucc-certification',
      'stateful-signatures',
      'slh-dsa',
      'hybrid-crypto',
      'secure-boot-pqc',
      'pci-certification',
      'standards-bodies',
      'ai-crypto-threats',
    ],
  },
  ops: {
    id: 'ops',
    label: 'IT Ops / DevOps',
    subtitle: 'Deploy & operate focus',
    icon: 'Server',
    description:
      'Deploy PQC across production infrastructure — certificate rollouts, key lifecycle management, TLS configurations, and system-wide crypto inventory.',
    recommendedPath: [
      'pqc-101',
      'ops-quantum-impact',
      'quantum-threats',
      'pqc-algorithms',
      'ai-crypto-attacks',
      'tls-basics',
      'vpn-pqc',
      'ssh-pqc',
      'dnssec-pqc',
      'hybrid-crypto',
      'web-gateway-pqc',
      'network-security-pqc',
      'pqc-testing-validation',
      'pki-workshop',
      'pki-enrollment-protocols',
      'iam-pqc',
      'trust-services-pqc',
      'kms-pqc',
      'cloud-pqc',
      'hsm-pqc',
      'pqc-hw-acceleration',
      'custody-lifecycle-ops',
      'os-pqc',
      'crypto-agility',
      'migration-program',
      'stateful-signatures',
      'secrets-management-pqc',
      'database-encryption-pqc',
      'secure-boot-pqc',
      'confidential-computing',
      'homomorphic-encryption',
      'standards-bodies',
      'crypto-mgmt-modernization',
      'sbom',
      'cbom',
      'crypto-registry',
      'vendor-risk',
      'verification-closure',
      'soc-implementation-pqc',
      'platform-eng-pqc',
      'software-supply-chain-pqc',
      'code-signing',
      'iot-pqc',
      'ot-pqc',
      'energy-utilities-pqc',
      'telecom-pqc',
      'ai-security-pqc',
      'custody-threats-controls',
      'custody-pqc-migration',
      'aerospace-pqc',
      'automotive-pqc',
      'quiz',
    ],
    pathItems: [
      { type: 'module', moduleId: 'pqc-101' },
      { type: 'module', moduleId: 'ops-quantum-impact' },
      { type: 'module', moduleId: 'quantum-threats' },
      { type: 'module', moduleId: 'pqc-algorithms' },
      { type: 'module', moduleId: 'ai-crypto-attacks' },
      {
        type: 'checkpoint',
        id: 'ops-cp-1',
        label: 'Foundations',
        categories: [
          'pqc-fundamentals',
          'ops-quantum-impact',
          'quantum-threats',
          'ai-crypto-threats',
        ],
      },
      { type: 'module', moduleId: 'tls-basics' },
      { type: 'module', moduleId: 'vpn-pqc' },
      { type: 'module', moduleId: 'ssh-pqc' },
      { type: 'module', moduleId: 'dnssec-pqc' },
      { type: 'module', moduleId: 'hybrid-crypto' },
      { type: 'module', moduleId: 'web-gateway-pqc' },
      { type: 'module', moduleId: 'network-security-pqc' },
      { type: 'module', moduleId: 'pqc-testing-validation' },
      { type: 'module', moduleId: 'pki-workshop' },
      { type: 'module', moduleId: 'pki-enrollment-protocols' },
      { type: 'module', moduleId: 'iam-pqc' },
      { type: 'module', moduleId: 'trust-services-pqc' },
      {
        type: 'checkpoint',
        id: 'ops-cp-2',
        label: 'Protocol & Identity Operations',
        categories: [
          'tls-basics',
          'vpn-pqc',
          'ssh-pqc',
          'dnssec-pqc',
          'hybrid-crypto',
          'web-gateway-pqc',
          'network-security-pqc',
          'pqc-testing-validation',
          'pki-infrastructure',
          'iam-pqc',
          'protocol-integration',
        ],
      },
      { type: 'module', moduleId: 'kms-pqc' },
      { type: 'module', moduleId: 'cloud-pqc' },
      { type: 'module', moduleId: 'hsm-pqc' },
      { type: 'module', moduleId: 'pqc-hw-acceleration' },
      { type: 'module', moduleId: 'custody-lifecycle-ops' },
      { type: 'module', moduleId: 'os-pqc' },
      { type: 'module', moduleId: 'crypto-agility' },
      { type: 'module', moduleId: 'migration-program' },
      { type: 'module', moduleId: 'stateful-signatures' },
      { type: 'module', moduleId: 'secrets-management-pqc' },
      { type: 'module', moduleId: 'database-encryption-pqc' },
      { type: 'module', moduleId: 'secure-boot-pqc' },
      { type: 'module', moduleId: 'confidential-computing' },
      { type: 'module', moduleId: 'homomorphic-encryption' },
      {
        type: 'checkpoint',
        id: 'ops-cp-3',
        label: 'System Infrastructure',
        categories: [
          'kms-pqc',
          'hsm-pqc',
          'os-pqc',
          'crypto-agility',
          'migration-program',
          'stateful-signatures',
          'secrets-management-pqc',
          'database-encryption-pqc',
          'secure-boot-pqc',
        ],
      },
      { type: 'module', moduleId: 'standards-bodies' },
      { type: 'module', moduleId: 'crypto-mgmt-modernization' },
      { type: 'module', moduleId: 'sbom' },
      { type: 'module', moduleId: 'cbom' },
      { type: 'module', moduleId: 'crypto-registry' },
      { type: 'module', moduleId: 'vendor-risk' },
      { type: 'module', moduleId: 'verification-closure' },
      { type: 'module', moduleId: 'soc-implementation-pqc' },
      { type: 'module', moduleId: 'platform-eng-pqc' },
      { type: 'module', moduleId: 'software-supply-chain-pqc' },
      { type: 'module', moduleId: 'code-signing' },
      {
        type: 'checkpoint',
        id: 'ops-cp-4a',
        label: 'Migration Strategy',
        categories: [
          'standards-bodies',
          'crypto-mgmt-modernization',
          'migration-planning',
          'sbom',
          'cbom',
          'crypto-registry',
          'verification-closure',
          'soc-implementation-pqc',
          'platform-eng-pqc',
          'software-supply-chain-pqc',
          'code-signing',
        ],
      },
      { type: 'module', moduleId: 'iot-pqc' },
      { type: 'module', moduleId: 'ot-pqc' },
      { type: 'module', moduleId: 'energy-utilities-pqc' },
      { type: 'module', moduleId: 'telecom-pqc' },
      { type: 'module', moduleId: 'ai-security-pqc' },
      { type: 'module', moduleId: 'custody-threats-controls' },
      { type: 'module', moduleId: 'custody-pqc-migration' },
      { type: 'module', moduleId: 'aerospace-pqc' },
      { type: 'module', moduleId: 'automotive-pqc' },
      {
        type: 'checkpoint',
        id: 'ops-cp-4b',
        label: 'Fleet & Industry',
        categories: [
          'iot-pqc',
          'ot-pqc',
          'ai-security-pqc',
          'aerospace-pqc',
          'automotive-pqc',
          'telecom-pqc',
        ],
      },
      { type: 'module', moduleId: 'quiz' },
    ],
    estimatedMinutes: 2831,
    essentials: [
      'pqc-101',
      'ops-quantum-impact',
      'ai-crypto-attacks',
      'tls-basics',
      'vpn-pqc',
      'ssh-pqc',
      'os-pqc',
      'crypto-agility',
      'migration-program',
      'kms-pqc',
      'hsm-pqc',
    ],
    essentialsMinutes: 473,
    quizDescription:
      'Test your knowledge on TLS operations, VPN/SSH, hybrid cryptography, web gateways, PQC testing & validation, PKI certificate management, KMS and HSM operations, stateful hash signatures, crypto management modernization, standards bodies, DNSSEC, code signing, and infrastructure migration planning.',
    quizCategories: [
      'pqc-fundamentals',
      'ops-quantum-impact',
      'quantum-threats',
      'ai-crypto-threats',
      'tls-basics',
      'vpn-pqc',
      'ssh-pqc',
      'dnssec-pqc',
      'hybrid-crypto',
      'web-gateway-pqc',
      'pqc-testing-validation',
      'pki-infrastructure',
      'protocol-integration',
      'kms-pqc',
      'hsm-pqc',
      'stateful-signatures',
      'secrets-management-pqc',
      'database-encryption-pqc',
      'os-pqc',
      'secure-boot-pqc',
      'network-security-pqc',
      'iam-pqc',
      'standards-bodies',
      'crypto-agility',
      'migration-program',
      'crypto-mgmt-modernization',
      'migration-planning',
      'sbom',
      'cbom',
      'crypto-registry',
      'verification-closure',
      'soc-implementation-pqc',
      'code-signing',
      'iot-pqc',
      'ot-pqc',
      'aerospace-pqc',
      'ai-security-pqc',
      'platform-eng-pqc',
    ],
  },
  curious: {
    id: 'curious',
    label: 'Curious Explorer',
    subtitle: 'No technical background, for yourself or for your job',
    icon: 'Lightbulb',
    description:
      'Start from zero — understand what quantum computing means for everyday security, why it matters, and what the world is doing about it. Sample every area from protocols to industries. No technical background required. Whether you sell, write about, buy or approve technology, learn what is true today and how to say it accurately.',
    recommendedPath: [
      'pqc-101',
      'pqc-candidates',
      'quantum-threats',
      'ai-crypto-attacks',
      'talking-about-pqc',
      'entropy-randomness',
      'pqc-risk-management',
      'data-asset-sensitivity',
      'kms-pqc',
      'healthcare-pqc',
      'compliance-strategy',
      'standards-bodies',
      'crypto-agility',
      'migration-program',
      'tls-basics',
      'email-signing',
      'database-encryption-pqc',
      'homomorphic-encryption',
      'iam-pqc',
      'digital-assets',
      'digital-id',
      'quiz',
    ],
    pathItems: [
      // Phase 1: Understanding the Threat (Foundations)
      { type: 'module', moduleId: 'pqc-101' },
      { type: 'module', moduleId: 'pqc-candidates' },
      { type: 'module', moduleId: 'quantum-threats' },
      { type: 'module', moduleId: 'ai-crypto-attacks' },
      { type: 'module', moduleId: 'talking-about-pqc' },
      { type: 'module', moduleId: 'entropy-randomness' },
      {
        type: 'checkpoint',
        id: 'curious-cp-1',
        label: 'Understanding the Threat',
        categories: [
          'pqc-fundamentals',
          'pqc-candidates',
          'quantum-threats',
          'ai-crypto-threats',
          'talking-about-pqc',
          'entropy-randomness',
        ],
      },
      // Phase 2: Why It Matters (Risk + Industry exposure)
      { type: 'module', moduleId: 'pqc-risk-management' },
      { type: 'module', moduleId: 'data-asset-sensitivity' },
      { type: 'module', moduleId: 'kms-pqc' },
      { type: 'module', moduleId: 'healthcare-pqc' },
      {
        type: 'checkpoint',
        id: 'curious-cp-2',
        label: 'Why It Matters',
        categories: [
          'pqc-risk-management',
          'data-asset-sensitivity',
          'kms-pqc',
          'healthcare-pqc',
          'industry-threats',
        ],
      },
      // Phase 3: What the World Is Doing (Strategy + Compliance)
      { type: 'module', moduleId: 'compliance-strategy' },
      { type: 'module', moduleId: 'standards-bodies' },
      { type: 'module', moduleId: 'crypto-agility' },
      { type: 'module', moduleId: 'migration-program' },
      {
        type: 'checkpoint',
        id: 'curious-cp-3',
        label: 'What the World Is Doing',
        categories: [
          'compliance-strategy',
          'standards-bodies',
          'crypto-agility',
          'migration-program',
        ],
      },
      // Phase 4: Practical Foundations (Protocols + Applications + Industries)
      { type: 'module', moduleId: 'tls-basics' },
      { type: 'module', moduleId: 'email-signing' },
      { type: 'module', moduleId: 'database-encryption-pqc' },
      { type: 'module', moduleId: 'homomorphic-encryption' },
      { type: 'module', moduleId: 'iam-pqc' },
      { type: 'module', moduleId: 'digital-assets' },
      { type: 'module', moduleId: 'digital-id' },
      {
        type: 'checkpoint',
        id: 'curious-cp-4',
        label: 'Practical Foundations',
        categories: [
          'tls-basics',
          'email-signing',
          'database-encryption-pqc',
          'iam-pqc',
          'digital-assets',
          'digital-id',
        ],
      },
      { type: 'module', moduleId: 'quiz' },
    ],
    estimatedMinutes: 1143,
    // Curious journey review (owner decision C2, 16 Oct 2026): a beginner's
    // must-do set is the idea and the threat. Since 4.233 it also holds AI
    // attacks on crypto (owner: must-do for all personas) and how to talk
    // about PQC. Candidates, risk and compliance stay on the full path as the
    // optional "at work" modules.
    essentials: ['pqc-101', 'quantum-threats', 'ai-crypto-attacks', 'talking-about-pqc'],
    essentialsMinutes: 135,
    quizDescription:
      'Test your understanding of quantum threats, PQC algorithm families, risk basics, compliance timelines, migration concepts, practical security foundations, and real-world digital identity applications.',
    quizCategories: [
      'pqc-fundamentals',
      'pqc-candidates',
      'quantum-threats',
      'ai-crypto-threats',
      'entropy-randomness',
      'pqc-risk-management',
      'data-asset-sensitivity',
      'kms-pqc',
      'healthcare-pqc',
      'compliance-strategy',
      'standards-bodies',
      'crypto-agility',
      'migration-program',
      'talking-about-pqc',
      'tls-basics',
      'email-signing',
      'database-encryption-pqc',
      'iam-pqc',
      'digital-assets',
      'digital-id',
    ],
  },
}

/**
 * Infer a persona suggestion from a completed assessment.
 * Returns null if the assessment isn't complete or there's not enough signal.
 */
export function inferPersonaFromAssessment(assessment: {
  assessmentStatus: 'not-started' | 'in-progress' | 'complete'
  teamSize: string
  migrationStatus: string
  cryptoAgility: string
  currentCrypto?: string[]
  complianceRequirements?: string[]
  cryptoUseCases?: string[]
  infrastructure?: string[]
}): PersonaId | null {
  if (assessment.assessmentStatus !== 'complete') return null

  const cryptoCount = assessment.currentCrypto?.length ?? 0
  const complianceCount = assessment.complianceRequirements?.length ?? 0
  const useCaseCount = assessment.cryptoUseCases?.length ?? 0
  const infraCount = assessment.infrastructure?.length ?? 0

  // Researcher: comprehensive breadth across many assessment dimensions
  // (selected many algorithms, many compliance frameworks, many use cases)
  if (cryptoCount >= 5 && complianceCount >= 4 && useCaseCount >= 4) {
    return 'researcher'
  }

  // Executive/GRC split (2026-09-07): this branch used to infer 'executive' from
  // early-stage migration + low infra involvement. That signal is genuinely
  // ambiguous between Executive and GRC — both personas can look identical on
  // migrationStatus/cryptoAgility/infraCount alone — so it was removed rather
  // than arbitrarily routed to one of the two. Both are now self-selected only;
  // an early-stage, low-infra user falls through to the `return null` below.

  // Developer: hands-on implementer actively doing the migration. Checked BEFORE the
  // infra-count-driven ops/architect branches so a small, hands-on team on an
  // infra-heavy stack (infraCount >= 3) — or with a partially-abstracted crypto layer —
  // is not misrouted to ops/architect. `teamSize` is the IC-vs-org-scale discriminator
  // (previously part of the signature but never read); '1-10' skews to hands-on ICs who
  // write and deploy the code themselves. Larger teams keep their ops/architect routing
  // below. `fully-abstracted` is excluded here because it is the strongest architect
  // (design-first) signal.
  if (
    (assessment.migrationStatus === 'started' || assessment.migrationStatus === 'planning') &&
    assessment.teamSize === '1-10' &&
    assessment.cryptoAgility !== 'fully-abstracted'
  ) {
    return 'developer'
  }

  // Ops: deep infrastructure involvement + actively migrating + hands-on (not fully abstracted)
  if (
    infraCount >= 3 &&
    (assessment.migrationStatus === 'started' || assessment.migrationStatus === 'planning') &&
    assessment.cryptoAgility !== 'fully-abstracted'
  ) {
    return 'ops'
  }

  // Architect: deep infrastructure involvement or crypto-agile design focus
  if (
    assessment.cryptoAgility === 'fully-abstracted' ||
    assessment.cryptoAgility === 'partially-abstracted' ||
    infraCount >= 3
  ) {
    return 'architect'
  }

  // Developer: actively migrating or planning, implementation-focused
  if (assessment.migrationStatus === 'started' || assessment.migrationStatus === 'planning') {
    return 'developer'
  }

  // 'curious' is intentionally never inferred — it is a self-selected entry point for
  // users who want to explore without a declared role. Any user who completed the
  // assessment has expressed enough intent to map to a functional persona instead.
  // 'executive' and 'grc' are also never inferred (2026-09-07 split, see above) —
  // both require explicit self-selection since the assessment signal alone cannot
  // reliably distinguish a funding/oversight focus from a risk/compliance one.
  return null
}

/**
 * Maps the modules that appear in any persona's `essentials` to their quiz category.
 * Most module IDs are their own category, but a few differ (e.g. pki-workshop →
 * pki-infrastructure). Only the essentials union needs coverage here.
 */
const ESSENTIALS_MODULE_QUIZ_CATEGORY: Record<string, string> = {
  'pqc-101': 'pqc-fundamentals',
  'pqc-candidates': 'pqc-fundamentals',
  'quantum-threats': 'quantum-threats',
  'entropy-randomness': 'entropy-randomness',
  'crypto-product-certification': 'crypto-product-certification',
  'fips-140-3-certification': 'fips-140-3-certification',
  'acvp-lab-workflow': 'acvp-lab-workflow',
  'cc-eucc-certification': 'cc-eucc-certification',
  'pci-certification': 'pci-certification',
  'dev-quantum-impact': 'dev-quantum-impact',
  'arch-quantum-impact': 'arch-quantum-impact',
  'ops-quantum-impact': 'ops-quantum-impact',
  'research-quantum-impact': 'research-quantum-impact',
  'exec-quantum-impact': 'exec-quantum-impact',
  'tls-basics': 'tls-basics',
  'vpn-pqc': 'vpn-pqc',
  'ssh-pqc': 'ssh-pqc',
  'hybrid-crypto': 'hybrid-crypto',
  'crypto-agility': 'crypto-agility',
  'crypto-mgmt-modernization': 'crypto-mgmt-modernization',
  'standards-bodies': 'standards-bodies',
  'pki-workshop': 'pki-infrastructure',
  'kms-pqc': 'kms-pqc',
  'hsm-pqc': 'hsm-pqc',
  'migration-program': 'migration-program',
  'crypto-dev-apis': 'crypto-dev-apis',
  'pqc-risk-management': 'pqc-risk-management',
  'pqc-business-case': 'pqc-business-case',
  'pqc-governance': 'pqc-governance',
  'compliance-strategy': 'compliance-strategy',
  'pqc-grc': 'pqc-grc',
  'data-asset-sensitivity': 'data-asset-sensitivity',
  'vendor-risk': 'vendor-risk',
  'verification-closure': 'verification-closure',
  cbom: 'cbom',
  'code-signing': 'code-signing',
  'slh-dsa': 'slh-dsa',
  'os-pqc': 'os-pqc',
  'talking-about-pqc': 'talking-about-pqc',
  'ai-crypto-attacks': 'ai-crypto-threats',
}

/**
 * Quiz categories that cover a persona's Essentials — used to scope the capstone quiz
 * so an Essentials-only learner is tested only on what they studied. Intentionally
 * under-inclusive: a category is included only if it maps from an essential AND is in
 * the persona's own `quizCategories` (an empty `quizCategories`, as researcher uses,
 * means "all categories", so no filter is applied). Every essential needs its category
 * mapping: a missing mapping silently omits a studied topic from the capstone.
 */
export function essentialsQuizCategories(personaId: PersonaId): string[] {
  const persona = PERSONAS[personaId]
  const allowAll = persona.quizCategories.length === 0
  const allowed = new Set(persona.quizCategories)
  const cats = new Set<string>()
  for (const moduleId of persona.essentials) {
    const cat = ESSENTIALS_MODULE_QUIZ_CATEGORY[moduleId]
    if (cat && (allowAll || allowed.has(cat))) cats.add(cat)
  }
  return [...cats]
}

/** The path item every persona's path ends on — the quiz, not a learning module. */
export const PATH_QUIZ_ID = 'quiz'

/**
 * How many learning modules a persona's path holds — the one number Home
 * (ScoreCard), Learn (My Path) and the Report all show. The trailing quiz is a
 * path stop but not a module, so it is never counted.
 */
export function pathModuleCount(personaId: PersonaId): number {
  // eslint-disable-next-line security/detect-object-injection -- personaId is the typed PersonaId union
  return PERSONAS[personaId].pathItems.filter(
    (p) => p.type === 'module' && p.moduleId !== PATH_QUIZ_ID
  ).length
}

/**
 * The open quiz at /learn/quiz is a practice quiz: anyone can take it at any
 * time. Only the Essentials-gated quiz is the capstone, and it is called the
 * Capstone Quiz only once it is unlocked, so Home and Learn never name a quiz
 * the visitor cannot take.
 */
export const PRACTICE_QUIZ_LABEL = 'Practice quiz'

export function capstoneTitle(personaLabel: string, unlocked: boolean): string {
  return unlocked ? `Capstone Quiz — ${personaLabel}` : `Capstone (locked) — ${personaLabel}`
}
