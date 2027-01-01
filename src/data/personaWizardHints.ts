// SPDX-License-Identifier: AGPL-3.0-only
// Historical review: 2026-09-01 by eram2207usa covered the earlier 13-step text.
// Researcher guidance revised 2026-11-11 against the implemented scoring model;
// the earlier review does not cover these revised researcher explanations.
import type { PersonaId } from './learningPersonas'
import type { ExperienceLevel } from '../store/usePersonaStore'

export interface PersonaStepHint {
  hint: string
  /** Simpler hint for 'curious' proficiency users — reassuring, jargon-free */
  hintBeginner?: string
  /** Technical hint for 'expert' proficiency users — deep, actionable */
  hintExpert?: string
  suggestUnknown?: boolean
  recommendedOptions?: string[]
  /** Persona-tailored step title (replaces the default h3) */
  title?: string
  /** Simpler title for 'curious' proficiency */
  titleBeginner?: string
  /** Persona-tailored step description (replaces the default subtitle) */
  description?: string
  /** Simpler description for 'curious' proficiency */
  descriptionBeginner?: string
  /** Per-option description overrides: maps option value → persona-specific description */
  optionDescriptions?: Record<string, string>
}

/* ── Step-key aliasing ───────────────────────────────────────────────────── */

/**
 * Maps wizard ALL_STEPS keys to PERSONA_STEP_HINTS keys when they differ.
 * Currently only `credential-lifetime` (wizard key) → `credential` (hint key).
 */
const STEP_KEY_ALIASES: Record<string, string> = {
  'credential-lifetime': 'credential',
}

/** Resolve a wizard step key to its corresponding hint key. */
export function resolveHintKey(stepKey: string): string {
  // eslint-disable-next-line security/detect-object-injection
  return STEP_KEY_ALIASES[stepKey] ?? stepKey
}

/* ── Persona step content helpers ────────────────────────────────────────── */

/**
 * Resolve the effective hint for (persona, industry, stepKey) by layering:
 *   1. persona × industry override  (PERSONA_INDUSTRY_STEP_HINTS)
 *   2. persona default              (PERSONA_STEP_HINTS)
 * Industry is matched case-insensitively via `normalizeIndustry`. A missing
 * industry or missing override falls through to the persona default.
 */
function resolveHint(
  persona: PersonaId | null,
  stepKey: string,
  industry?: string | null
): PersonaStepHint | undefined {
  if (!persona) return undefined
  const key = resolveHintKey(stepKey)
  // eslint-disable-next-line security/detect-object-injection
  const base = PERSONA_STEP_HINTS[persona]?.[key]
  if (!industry) return base
  const norm = normalizeIndustry(industry)
  // eslint-disable-next-line security/detect-object-injection
  const industryOverride = PERSONA_INDUSTRY_STEP_HINTS[persona]?.[norm]?.[key]
  if (!industryOverride) return base
  return base ? { ...base, ...industryOverride } : (industryOverride as PersonaStepHint)
}

/**
 * Returns persona-specific title and description for a wizard step.
 * When experienceLevel is 'curious', prefers beginner variants if available.
 * When industry is provided, persona × industry overrides take precedence.
 * Falls back to empty object when no persona or no overrides exist.
 */
export function getPersonaStepContent(
  persona: PersonaId | null,
  stepKey: string,
  experienceLevel?: ExperienceLevel | null,
  industry?: string | null
): { title?: string; description?: string } {
  const hint = resolveHint(persona, stepKey, industry)
  if (!hint) return {}
  const title = experienceLevel === 'curious' ? (hint.titleBeginner ?? hint.title) : hint.title
  const description =
    experienceLevel === 'curious'
      ? (hint.descriptionBeginner ?? hint.description)
      : hint.description
  return { title, description }
}

/**
 * Returns persona-specific option description overrides for a wizard step.
 * When industry is provided, persona × industry overrides take precedence.
 * Falls back to empty object when no persona or no overrides exist.
 */
export function getPersonaOptionDescriptions(
  persona: PersonaId | null,
  stepKey: string,
  industry?: string | null
): Record<string, string> {
  return resolveHint(persona, stepKey, industry)?.optionDescriptions ?? {}
}

/**
 * Lower-case + strip non-alphanumerics so 'Finance & Banking' and
 * 'finance_banking' both resolve to the same override key.
 */
function normalizeIndustry(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z0-9]+/g, '')
}

/* ── Step context info (non-persona factors shown in the info modal) ───── */

export interface StepContextInfo {
  /** How the user's industry selection affects this step */
  industryEffect?: string
  /** How the user's country selection affects this step */
  countryEffect?: string
  /** How proficiency level affects this step. A level counts only while no role is chosen. */
  proficiencyEffect?: string
}

/**
 * Plain-English explanation of *why* each wizard step asks what it does (P13-P1-02).
 *
 * Surfaced inline for curious explorers and behind an info tooltip for every
 * other persona, so first-time users understand how their answer shapes the
 * report instead of clicking through 13 anonymous questions.
 */
export const WIZARD_STEP_RATIONALE: Record<string, string> = {
  industry:
    'Industry determines which compliance frameworks apply, which threats are most relevant, and which cryptographic use-cases dominate.',
  country:
    'Country drives the regulatory deadline clock — CNSA 2.0 for the US, BSI for Germany, ANSSI for France, ENISA / DORA for the EU bloc.',
  crypto:
    'Which algorithms you use today maps directly to which PQC replacements you need (RSA → ML-KEM / ML-DSA; ECDSA → ML-DSA; SHA-2 stays).',
  sensitivity:
    'Data sensitivity drives the "harvest now, decrypt later" risk window — the more sensitive and the longer it must stay secret, the sooner you must migrate.',
  compliance:
    'Compliance obligations set the hard deadlines and audit scope. Each framework has its own PQC mandate timeline.',
  migration:
    'Migration status sets your baseline — already started, planning, or unaware. The report tailors recommendations to where you are.',
  'use-cases':
    'Use cases tell us which protocols and surfaces will need PQC: TLS, S/MIME, signing, key escrow, HSM rotation. Each has its own migration playbook.',
  retention:
    "How long encrypted data must remain secret is the dominant HNDL-risk input. 10+ year retention means today's ciphertext is already at risk.",
  credential:
    'Credential lifetime determines how soon your existing PKI hits a forced cutover — long-lived certs delay decisions; short-lived credentials let you migrate piecewise.',
  scale:
    'Scale (system count + team size) shapes the cost + coordination dimensions of the migration roadmap, not the urgency.',
  agility:
    'Crypto agility — whether your code abstracts algorithms behind an interface — is the single biggest predictor of how fast you can migrate.',
  infra:
    'Infrastructure layers (cloud, hardware, libraries, HSMs) decide which PQC implementations you can actually pick from today.',
  timeline:
    'Timeline pressure (within 1y / 2-3y / no deadline) bands the report into "act now" vs. "plan it" vs. "monitor it" recommendations.',
}

export function getWizardStepRationale(stepKey: string): string | undefined {
  return WIZARD_STEP_RATIONALE[resolveHintKey(stepKey)]
}

export const STEP_CONTEXT_INFO: Record<string, StepContextInfo> = {
  industry: {
    industryEffect:
      'Sets the industry used to filter compliance frameworks, threat profiles, and use case options throughout the assessment.',
  },
  country: {
    countryEffect:
      'Filters compliance frameworks to your jurisdiction and drives country-specific migration deadlines.',
    industryEffect:
      'The industry you selected in Step 1 determines which country-level regulations are most relevant.',
  },
  crypto: {
    proficiencyEffect:
      'When no role is chosen, beginners and intermediate users see "I don\'t know" pre-selected. Experts see the full algorithm picker with no defaults.',
  },
  sensitivity: {
    industryEffect:
      'Industry-specific data types (e.g., PHI for Healthcare, PII for Finance) are promoted when relevant.',
    proficiencyEffect:
      'When no role is chosen, beginners see "I don\'t know" pre-selected; the assessment uses worst-case sensitivity assumptions.',
  },
  compliance: {
    industryEffect:
      'Frameworks are filtered to show only those relevant to your selected industry.',
    countryEffect:
      'Frameworks are filtered to your jurisdiction. EU member states see EU-wide frameworks automatically.',
    proficiencyEffect:
      'When no role is chosen, beginners see "None apply / I don\'t know" pre-selected.',
  },
  migration: {
    proficiencyEffect:
      'When no role is chosen, beginners see "I don\'t know" pre-selected; the assessment assumes no migration has started.',
  },
  'use-cases': {
    industryEffect: 'Industry-relevant use cases are promoted in the list.',
    proficiencyEffect: 'When no role is chosen, beginners see "I don\'t know" pre-selected.',
  },
  retention: {
    industryEffect: 'Industry-specific retention periods are promoted.',
    proficiencyEffect: 'When no role is chosen, beginners see "I don\'t know" pre-selected.',
  },
  credential: {
    proficiencyEffect:
      'When no role is chosen, beginners see "I don\'t know" pre-selected; the assessment assumes long-lived credentials.',
  },
  scale: {
    proficiencyEffect:
      'When no role is chosen, beginners and intermediate users see "I don\'t know" pre-selected.',
  },
  agility: {
    proficiencyEffect:
      'When no role is chosen, beginners and intermediate users see "I don\'t know" pre-selected.',
  },
  infra: {
    proficiencyEffect:
      'When no role is chosen, beginners and intermediate users see "I don\'t know" pre-selected.',
  },
  timeline: {
    countryEffect:
      'Country-specific regulatory deadlines from the PQC timeline are shown as options.',
    proficiencyEffect: 'When no role is chosen, beginners see "I don\'t know" pre-selected.',
  },
}

/* ── Per-persona per-step hints ──────────────────────────────────────────── */

export const PERSONA_STEP_HINTS: Record<PersonaId, Record<string, PersonaStepHint>> = {
  executive: {
    industry: {
      hint: 'Your industry determines which compliance frameworks, threat profiles, and migration timelines are most relevant to your organization.',
      hintBeginner:
        'Pick the sector closest to your organization. This shapes the entire assessment — compliance rules and risk levels differ significantly between industries.',
      title: 'What sector does your organization operate in?',
      description: 'Industry drives compliance obligations and quantum risk exposure.',
    },
    country: {
      hint: 'Your jurisdiction determines regulatory timelines and government mandates. Select where your primary operations are based.',
      hintBeginner:
        'Choose your headquarters country. Different countries have different PQC migration deadlines — some as early as 2030.',
      title: 'Where is your organization headquartered?',
      description: 'Regulatory deadlines vary significantly by country.',
    },
    crypto: {
      hint: 'If you are unsure, select "I don\'t know" — your security team can provide this detail. The assessment will use conservative defaults.',
      hintBeginner:
        "Don't worry if you're not sure — select \"I don't know\" and the assessment will use safe defaults. Your IT team can update this later.",
      hintExpert:
        'Select all algorithm families present across your enterprise, including algorithms in third-party dependencies, payment processing, and legacy systems.',
      suggestUnknown: true,
      title: 'What encryption does your organization use?',
      titleBeginner: 'Does your organization use encryption?',
      description:
        'Select what you know, or choose "I don\'t know" — your security team can fill this in later.',
      descriptionBeginner:
        "If you're not sure, that's OK — \"I don't know\" gives you a safe starting point.",
    },
    sensitivity: {
      hint: 'Think about the most sensitive data your organization handles. For board-level planning, focus on the highest classification.',
      hintBeginner:
        'Think about the most important data your company protects — customer records, financial data, trade secrets. If unsure, pick the highest level that might apply.',
      title: 'What types of sensitive data does your organization handle?',
      description: 'Focus on the highest classification your organization manages.',
    },
    compliance: {
      hint: 'Select frameworks your organization is subject to. If unsure, your compliance or legal team can confirm.',
      hintBeginner:
        'These are regulatory standards your organization must follow. If you\'re not sure which ones apply, select "I don\'t know" — your legal or compliance team can fill this in.',
    },
    migration: {
      hint: 'This refers to whether your organization has started transitioning cryptographic systems to post-quantum alternatives.',
      hintBeginner:
        'Has your organization started preparing for quantum-safe encryption? Most organizations haven\'t — "not started" or "I don\'t know" are common answers.',
      title: 'Has your organization started transitioning to quantum-safe encryption?',
      description: 'This helps us recommend the right next steps for your team.',
      optionDescriptions: {
        started:
          'Our team has started transitioning to quantum-safe encryption in production or pilot programs.',
        planning: 'We have a roadmap or budget allocated for quantum-safe migration.',
        'not-started': 'We have not started any quantum-safe migration activities yet.',
      },
    },
    'use-cases': {
      hint: 'Select the business functions that rely on cryptography. If unsure, consult your CISO or security team.',
      hintBeginner:
        'These are the ways your organization uses encryption — for example, secure emails, online payments, or digital signatures. Select what you know or choose "I don\'t know".',
    },
    retention: {
      hint: 'Consider the longest period any sensitive data must remain protected — regulatory requirements often set the floor.',
      hintBeginner:
        'How long must your data stay confidential? Think about regulations like GDPR (forever for some data) or financial records (typically 7+ years).',
    },
    credential: {
      hint: 'This covers how long your certificates, signed firmware, and digital credentials must remain trusted.',
      hintBeginner:
        'This is about how long your digital certificates and signatures need to stay valid. If unsure, select "I don\'t know".',
      suggestUnknown: true,
    },
    scale: {
      hint: 'Estimate the number of systems that use cryptography and the size of the team that would manage migration.',
      hintBeginner:
        'Give your best estimate. "Systems" includes servers, applications, and cloud services. "Team" is the people who would manage the transition.',
    },
    agility: {
      hint: 'This is a technical question about how cryptography is implemented in your codebase. If unsure, select "I don\'t know" — your engineering team can assess this.',
      hintBeginner:
        'This is a technical question your engineering team would know. Select "I don\'t know" — the assessment will assume a conservative answer.',
      hintExpert:
        'Evaluate whether your crypto layer supports algorithm negotiation. Fully abstracted = algorithm changes are config updates; hardcoded = code rewrites required.',
      suggestUnknown: true,
      title: 'How flexible is your encryption infrastructure?',
      titleBeginner: 'Can your systems easily switch encryption methods?',
      description: 'This measures how easily your systems can switch to new encryption standards.',
      descriptionBeginner:
        'Your engineering team will know this. Select "I don\'t know" to use safe defaults.',
      optionDescriptions: {
        'fully-abstracted':
          'Encryption is behind a centralized abstraction — algorithm changes are configuration updates.',
        'partially-abstracted':
          'Some encryption is abstracted, but parts are embedded in application code.',
        hardcoded:
          'Encryption algorithms are referenced directly in business logic — changes require code rewrites.',
        unknown: 'Not sure — your engineering team can assess this.',
      },
    },
    infra: {
      hint: 'Ask your infrastructure team about HSMs and legacy systems. These are the biggest cost drivers in PQC migration.',
      hintBeginner:
        'This is about specialized hardware and systems that handle encryption. If you\'re not sure what your organization uses, select "I don\'t know".',
      hintExpert:
        'Map HSMs (FIPS-validated and cloud), on-prem PKI infrastructure, legacy cryptographic appliances, and embedded devices with firmware crypto.',
      suggestUnknown: true,
      title: 'What infrastructure handles your encryption?',
      titleBeginner: 'Does your organization use specialized encryption hardware?',
      description: 'These systems represent the biggest cost drivers in a PQC migration.',
      descriptionBeginner:
        'HSMs and legacy systems are expensive to upgrade. If you\'re not sure, select "I don\'t know".',
    },
    timeline: {
      hint: 'Select the deadline that applies to your organization based on regulatory requirements or internal planning.',
      hintBeginner:
        'When does your organization need to be quantum-safe? If you don\'t have a deadline yet, select "I don\'t know" — most organizations are still figuring this out.',
    },
  },
  // GRC (2026-09-07 split): comprehensive mode by default, so these hints
  // assume a fuller pass than executive's quick path. Voice per the split
  // plan §D — name what to establish, record, source, or verify, and treat
  // an unknown as a gap to close rather than a safe default to assume.
  grc: {
    industry: {
      hint: 'Your industry determines which compliance frameworks, certification schemes, and sector-specific obligations apply to your register.',
      hintBeginner:
        'Pick the sector closest to your organization. This scopes the obligations register — the frameworks and requirements differ significantly between industries.',
      title: 'What sector does your organization operate in?',
      description: 'Industry scopes which obligations and certification schemes apply.',
    },
    country: {
      hint: 'Your jurisdiction determines which regulators and mandates bind you, and when their stated dates take effect.',
      hintBeginner:
        'Choose your headquarters country. Different countries set different PQC deadlines and different regulators enforce them.',
      title: 'Where is your organization headquartered?',
      description: 'Applicable obligations and their dates vary by country.',
    },
    crypto: {
      hint: 'If this isn\'t documented anywhere yet, select "I don\'t know" and record it as an open item — a crypto inventory (CBOM) is one of the first things an auditor will ask for.',
      hintBeginner:
        "Don't worry if you're not sure — select \"I don't know\" and treat it as a gap to close. Your security team can supply this, or the CBOM module can help you build it.",
      hintExpert:
        'Select all algorithm families present across your enterprise, including third-party dependencies and legacy systems — this becomes the scope of your crypto inventory.',
      suggestUnknown: true,
      title: 'What encryption does your organization use?',
      titleBeginner: 'Does your organization use encryption?',
      description:
        'Select what is already documented, or choose "I don\'t know" to flag it for the inventory work.',
      descriptionBeginner:
        "If you're not sure, that's a normal starting point — \"I don't know\" records it as something to find out.",
    },
    sensitivity: {
      hint: 'Think about the most sensitive data your organization is obligated to protect. For a register, focus on the highest classification you can defend.',
      hintBeginner:
        'Think about the most sensitive data your organization handles — customer records, financial data, trade secrets. If unsure, pick the highest level that might apply.',
      title: 'What types of sensitive data does your organization handle?',
      description: 'Focus on the highest classification you would need to defend to an auditor.',
    },
    compliance: {
      hint: 'Select every framework your organization answers to. This becomes the starting scope for your compliance checklist — under-selecting leaves real obligations untracked.',
      hintBeginner:
        'These are the regulatory standards your organization must follow. If you\'re not sure which apply, select "I don\'t know" and treat it as the first thing to confirm.',
    },
    migration: {
      hint: 'This is about documented status, not intent — what can you currently show evidence of, versus what is only planned or assumed?',
      hintBeginner:
        'Has your organization started preparing for quantum-safe encryption, and can you show evidence of it? "Not started" or "I don\'t know" are common, honest answers.',
      title: 'Has your organization started transitioning to quantum-safe encryption?',
      description: 'This scopes the recommended actions and the evidence you will need to gather.',
      optionDescriptions: {
        started: 'There is documented evidence of transition work in production or pilot programs.',
        planning: 'There is a roadmap or budget allocated, but no evidence of execution yet.',
        'not-started': 'No quantum-safe migration activity has started or been documented.',
      },
    },
    'use-cases': {
      hint: 'Select every business function that relies on cryptography — each one is a potential line in your obligations or risk register.',
      hintBeginner:
        'These are the ways your organization uses encryption — for example, secure emails, online payments, or digital signatures. Select what you know or choose "I don\'t know".',
    },
    retention: {
      hint: 'Consider the longest period any sensitive data must remain protected — this is usually a documented regulatory or contractual requirement, not an estimate.',
      hintBeginner:
        "How long must your data stay confidential? Check regulations like GDPR or your sector's record-retention rules rather than guessing.",
    },
    credential: {
      hint: 'This covers how long your certificates, signed firmware, and digital credentials must remain trusted — relevant to your audit trail and signing policy.',
      hintBeginner:
        'This is about how long your digital certificates and signatures need to stay valid. If unsure, select "I don\'t know" and record it as something to confirm.',
      suggestUnknown: true,
    },
    scale: {
      hint: 'Estimate the number of systems in scope for your register and the size of the team that would own remediation.',
      hintBeginner:
        'Give your best estimate. "Systems" includes servers, applications, and cloud services. "Team" is the people who would own tracking and remediation.',
    },
    agility: {
      hint: 'This is a technical question about how cryptography is implemented. If it isn\'t documented, select "I don\'t know" and log it as an evidence gap for your engineering team to close.',
      hintBeginner:
        'This is a technical question your engineering team would know. Select "I don\'t know" and treat it as something to confirm rather than assume.',
      hintExpert:
        'Evaluate whether your crypto layer supports algorithm negotiation. Fully abstracted = algorithm changes are config updates; hardcoded = code rewrites, which changes your remediation timeline.',
      suggestUnknown: true,
      title: 'How flexible is your encryption infrastructure?',
      titleBeginner: 'Can your systems easily switch encryption methods?',
      description: 'This affects how credible a remediation timeline you can commit to in writing.',
      descriptionBeginner:
        'Your engineering team will know this. Select "I don\'t know" to flag it as unverified rather than assume an answer.',
      optionDescriptions: {
        'fully-abstracted':
          'Encryption is behind a centralized abstraction — algorithm changes are configuration updates.',
        'partially-abstracted':
          'Some encryption is abstracted, but parts are embedded in application code.',
        hardcoded:
          'Encryption algorithms are referenced directly in business logic — changes require code rewrites.',
        unknown: 'Not documented yet — record this as an evidence gap for engineering to close.',
      },
    },
    infra: {
      hint: 'Ask your infrastructure team about HSMs and legacy systems, and get it in writing — these are the systems a vendor-assurance review will focus on.',
      hintBeginner:
        'This is about specialized hardware and systems that handle encryption. If you\'re not sure what your organization uses, select "I don\'t know" and flag it for follow-up.',
      hintExpert:
        'Map HSMs (FIPS-validated and cloud), on-prem PKI infrastructure, legacy cryptographic appliances, and embedded devices with firmware crypto — this becomes your vendor-assurance scope.',
      suggestUnknown: true,
      title: 'What infrastructure handles your encryption?',
      titleBeginner: 'Does your organization use specialized encryption hardware?',
      description: 'This scopes which vendors need a PQC readiness scorecard.',
      descriptionBeginner:
        'HSMs and legacy systems are the ones worth asking a vendor to prove readiness for. If you\'re not sure, select "I don\'t know".',
    },
    timeline: {
      hint: 'Select the deadline that applies based on a stated regulatory date or documented internal commitment — not an aspirational target.',
      hintBeginner:
        'When does your organization need to be quantum-safe? If there is no documented deadline yet, select "I don\'t know" — that itself is worth recording.',
    },
  },
  developer: {
    industry: {
      hint: 'Your industry determines which crypto libraries and standards are most relevant, and which compliance certifications your code must support.',
      hintBeginner:
        "Pick the industry your application serves. This determines which security standards and crypto libraries you'll need to know about.",
      title: 'What industry does your application serve?',
      description: 'Industry determines relevant crypto standards and compliance certifications.',
    },
    country: {
      hint: 'Your jurisdiction affects which cryptographic certifications (FIPS, CC, BSI) your code must target and which algorithm choices are mandated.',
      hintBeginner:
        'Where is your application deployed? Different countries require different cryptographic certifications.',
      title: 'Where is your application deployed?',
      description: 'Jurisdiction determines required certifications and allowed algorithms.',
    },
    crypto: {
      hint: 'Select all algorithms present in your codebase, including those in dependencies (check package.json, go.mod, requirements.txt for crypto libraries).',
      hintBeginner:
        'Not sure what algorithms your code uses? That\'s common — many are hidden inside libraries. Select "I don\'t know" and check your dependencies later.',
      hintExpert:
        'Audit your full dependency tree: direct crypto calls, TLS library defaults, database encryption, JWT signing algorithms, and any custom crypto in WASM modules.',
      title: 'What algorithms are in your codebase?',
      description:
        'Include algorithms in dependencies — check package.json, go.mod, or requirements.txt.',
    },
    sensitivity: {
      hint: 'Consider the data your code handles — PII, financial records, health data, and API keys all have different sensitivity levels.',
      hintBeginner:
        'Think about what data your application processes — user accounts, payment info, health records. Each type has a different sensitivity level.',
    },
    compliance: {
      hint: 'Check with your security team about which frameworks apply. Common ones: SOC 2, PCI DSS, HIPAA (healthcare), FedRAMP (government).',
      hintBeginner:
        'These are security standards your application must comply with. Common ones: SOC 2 (enterprise SaaS), PCI DSS (payments), HIPAA (health data). Ask your security team if unsure.',
    },
    migration: {
      hint: 'Have you or your team started replacing quantum-vulnerable algorithms? Even a proof-of-concept counts as "started".',
      hintBeginner:
        'Have you experimented with any quantum-safe algorithms in your code? Even trying ML-KEM or ML-DSA in a branch counts.',
      hintExpert:
        'Include PoCs, library evaluations, and any hybrid mode implementations (e.g., X25519+ML-KEM in TLS). CI/CD pipeline crypto scanning counts as "planning".',
      title: 'Have you started replacing quantum-vulnerable algorithms?',
      description: 'Even a proof-of-concept or prototype counts as started.',
    },
    'use-cases': {
      hint: 'Think about where crypto appears in your code: TLS connections, database encryption, API authentication, signed artifacts.',
      hintBeginner:
        'Where does your code use encryption? HTTPS connections, database encryption, JWT tokens, and code signing are common examples.',
    },
    retention: {
      hint: 'Consider how long the data your code processes must remain confidential — database backups and archives count.',
      hintBeginner:
        'How long does the data your app handles need to stay secret? Include database backups — they often outlive the application itself.',
    },
    credential: {
      hint: 'Check your certificate validity periods, code signing certificate lifetimes, and JWT token expiry configurations.',
      hintBeginner:
        'How long are your SSL certificates valid? How long do your JWT tokens last? Check your TLS config and auth setup.',
      hintExpert:
        'Map all credential chains: TLS leaf certs, code signing certs, CA intermediates, JWT signing keys, API key rotation policies, and mTLS client certificates.',
    },
    scale: {
      hint: 'Count services, microservices, and applications that use crypto operations — including transitive dependencies on crypto libraries.',
      hintBeginner:
        'How many services or apps does your team maintain that use encryption? Include anything with HTTPS, database encryption, or authentication.',
    },
    agility: {
      hint: 'Fully abstracted = all crypto behind a provider/factory pattern. Hardcoded = algorithms referenced directly in business logic.',
      hintBeginner:
        'Is your encryption code in one place (a library or service) or scattered throughout the codebase? Centralized = easier to migrate.',
      hintExpert:
        'Evaluate: provider/factory pattern, algorithm negotiation support, runtime algorithm selection, and whether cipher suites are configurable without code changes.',
      recommendedOptions: ['fully-abstracted', 'partially-abstracted'],
      title: 'How is crypto implemented in your codebase?',
      description: 'Fully abstracted = all crypto behind a provider/factory pattern.',
    },
    infra: {
      hint: 'Include cloud KMS, HSMs, and any certificate authorities your code interacts with programmatically.',
      hintBeginner:
        'Does your code call cloud KMS (AWS KMS, Azure Key Vault), use HSMs, or interact with a certificate authority? If not sure, select "I don\'t know".',
      hintExpert:
        'Include cloud KMS APIs, HSM PKCS#11 integrations, internal CA REST endpoints, ACME clients, and any hardware security modules accessed via SDKs.',
      title: 'What crypto infrastructure does your code interact with?',
      description:
        'Include cloud KMS, HSMs, and certificate authorities you call programmatically.',
    },
    timeline: {
      hint: 'If your organization has a PQC migration deadline, select it. Otherwise, consider the deadline of your most pressing compliance framework.',
      hintBeginner:
        'Does your organization have a deadline for upgrading encryption? If not, check if your compliance framework (PCI DSS, FedRAMP) has one.',
    },
  },
  architect: {
    industry: {
      hint: 'Industry determines compliance requirements across your architecture — different subsystems may fall under different regulatory scopes.',
      hintBeginner:
        'Your industry affects which security standards each part of your system must meet. Select the primary sector your architecture serves.',
      title: 'What industry does your architecture serve?',
      description:
        'Different subsystems may have different compliance requirements based on industry.',
    },
    country: {
      hint: "Multi-jurisdiction architectures face compound compliance. Consider where data transits, not just where it's stored.",
      hintBeginner:
        'Where does your system operate? If you serve multiple countries, pick your primary jurisdiction — the assessment will highlight cross-border considerations.',
      hintExpert:
        "Consider data sovereignty: where crypto keys are generated, where data transits, and where it's stored. Each jurisdiction may mandate different algorithms.",
      title: 'What is the primary jurisdiction for your architecture?',
      description:
        'Multi-jurisdiction systems face compound compliance. Consider data transit paths.',
    },
    crypto: {
      hint: 'Map all algorithms across your system topology — consider protocol-level (TLS, VPN), storage-level (KMS), and identity-level (PKI, CA) uses.',
      hintBeginner:
        'Think about encryption across your whole system — not just one service. TLS, VPNs, databases, and identity systems may all use different algorithms.',
      hintExpert:
        'Map the full cryptographic inventory: TLS cipher suites per endpoint, VPN IKE/ESP algorithms, KMS wrapping keys, CA signing algorithms, S/MIME, and any custom crypto in firmware.',
      title: 'Map your cryptographic footprint across all layers',
      description:
        'Consider protocol-level (TLS, VPN), storage-level (KMS), and identity-level (PKI, CA) algorithms.',
    },
    sensitivity: {
      hint: 'Assess sensitivity across data flows — data may be low-sensitivity at rest but critical in transit between systems.',
      hintBeginner:
        'Data sensitivity can change depending on where it is in your system. Consider the most sensitive point in each data flow.',
    },
    compliance: {
      hint: 'Consider frameworks that apply to each component in your architecture — different subsystems may have different compliance requirements.',
      hintBeginner:
        'Different parts of your system may need to meet different standards. Select all frameworks that apply to any component.',
    },
    migration: {
      hint: 'Has any part of your architecture been updated for PQC? Hybrid TLS, updated KMS configurations, or PKI re-keying all count.',
      hintBeginner:
        'Has any part of your system been upgraded for quantum safety? Even a single service using hybrid TLS counts as "started".',
      title: 'Has any part of your architecture been updated for PQC?',
      description: 'Hybrid TLS, updated KMS, or PKI re-keying all count.',
    },
    'use-cases': {
      hint: 'Consider the full dependency graph: service-to-service mTLS, internal CA chains, key management flows, and secure boot chains.',
      hintBeginner:
        'Where does encryption appear in your architecture? Think about connections between services, certificate chains, key storage, and device authentication.',
    },
    retention: {
      hint: 'Assess retention across the architecture — some data stores (backups, archives, compliance vaults) may have much longer lifetimes.',
      hintBeginner:
        'Consider data across your whole system — backups and archives often live much longer than active databases.',
    },
    credential: {
      hint: 'Map all credential chains: root CA certificates, intermediate CAs, leaf certificates, signed firmware images, and code signing keys.',
      hintBeginner:
        'Certificates and signing keys have different lifetimes throughout your system. Root CAs can last 20+ years; leaf certs are typically 1-2 years.',
      hintExpert:
        'Map the full chain: root CA (10-30 yr), intermediate CAs (5-10 yr), leaf TLS (90d-2 yr), code signing (3-5 yr), firmware signing (device lifetime), mTLS client certs.',
    },
    scale: {
      hint: 'Include systems that consume cryptographic services indirectly (e.g., microservices calling an internal CA or KMS).',
      hintBeginner:
        'Count all systems in your architecture that use encryption — even indirectly through shared services like a KMS or internal CA.',
    },
    agility: {
      hint: 'Evaluate whether your crypto abstraction layer supports algorithm negotiation and hybrid schemes. This determines migration architecture.',
      hintBeginner:
        'Can your system switch encryption algorithms without major redesign? This is the single biggest factor in how hard migration will be.',
      hintExpert:
        'Evaluate: AEAD/KEM abstraction depth, algorithm negotiation in protocol handshakes, hybrid combiner support, and whether algorithm selection propagates through service mesh configs.',
      title: 'Does your crypto abstraction layer support algorithm negotiation?',
      description:
        'This determines your migration architecture — from re-keying to full re-engineering.',
    },
    infra: {
      hint: 'Consider the full dependency graph: HSMs in your trust root, cloud KMS for data-at-rest, legacy systems with firmware crypto, and embedded devices.',
      hintBeginner:
        'Map the infrastructure that handles encryption in your system: HSMs, cloud key management, legacy systems, and any specialized hardware.',
      hintExpert:
        'Include: HSMs (trust root + backup), cloud KMS (per-region), on-prem PKI, legacy crypto appliances, embedded crypto in IoT/OT, and network encryption appliances.',
      title: 'Map your full crypto dependency graph',
      description: 'HSMs in your trust root, cloud KMS, legacy systems, and embedded devices.',
    },
    timeline: {
      hint: 'Align your timeline with the most constrained component in your architecture — the slowest subsystem sets the pace.',
      hintBeginner:
        "Your migration deadline is set by the slowest component in your system. If one subsystem takes 3 years to migrate, that's your real timeline.",
    },
  },
  researcher: {
    industry: {
      hint: 'Industry filters relevant frameworks and use cases. Its configured threat value contributes to regulatory pressure, and its composite weights combine the category scores.',
      title: 'Select an industry for analysis',
      description:
        'Compare the configured scoring assumptions with the industry and use cases you intend to study.',
    },
    country: {
      hint: 'Country filters relevant frameworks and adds its configured urgency points to regulatory pressure. A jurisdiction milestone is separate from the model’s quantum-computer planning year.',
      hintExpert:
        'Regulatory pressure adds framework deadline points, the industry contribution and country urgency points, then applies the selected timeline multiplier. Deadline bands are piecewise, not exponential; country is not a multiplier or an enforcement-reputation measurement.',
      title: 'Select a jurisdiction for analysis',
      description:
        'Inspect applicable framework deadlines and distinguish policy milestones from the quantum-threat planning assumption.',
    },
    crypto: {
      hint: 'Select the algorithms actually present. Quantum-vulnerable algorithms contribute weighted exposure points and produce purpose-specific migration recommendations.',
      hintExpert:
        'Distinguish RSA key establishment from RSA signatures: their migration paths serve different purposes. ML-KEM establishes shared secrets; ML-DSA signs. SHA-2 does not automatically require replacement by SHA-3. Review algorithm parameters and the selected protocol before choosing a replacement.',
    },
    sensitivity: {
      hint: 'The model uses the highest selected sensitivity level. Sensitivity contributes exposure points; the confidentiality window itself uses retention years and the quantum-threat planning year.',
      hintExpert:
        'Sensitivity contributes 0.6 times the configured value, capped at 15 exposure points: low = 0, medium = 3, high = 9, critical = 15. With identified cryptography, unknown sensitivity uses high; the unknown-cryptography branch instead reads the retained sensitivity selection. Holding an explicit retention period and other inputs fixed, changing high to critical adds six exposure points before rounding and the final score cap.',
    },
    compliance: {
      hint: 'Only supplied framework impacts marked as requiring PQC enter the deadline-point calculation. Check applicability before interpreting the resulting score.',
      hintExpert:
        'Each included framework contributes 15 points for a passed/current-year deadline, 14 within two years, 12 within five years, or 8 beyond five years; an unparsed or unknown deadline contributes 10. The sum is capped at 45 before industry/country points and the timeline multiplier. There is no automatic double weight for a named framework.',
    },
    migration: {
      hint: 'Migration status contributes to a readiness gap that is combined with capacity, agility and vendor gaps. The displayed readiness is 100 minus the capped total gap: higher means more ready.',
      hintExpert:
        'For this researcher persona, status-gap points are started = 5, planning = 20, not-started = 35 and unknown = 40. Holding the other inputs fixed, started reduces the gap by 30 points compared with not-started, subject to caps. These are authored model assumptions, not probabilities or a Bayesian prior.',
    },
    'use-cases': {
      hint: 'Use cases affect exposure and help identify confidentiality and authenticity concerns. Inspect the selected purpose rather than treating every use case as encrypted-data exposure.',
      hintExpert:
        'Exposure uses the sum of configured HNDL relevance values times 2.5, capped at 25 points; missing values use the configured fallback. TNFL relevance separately identifies signing-related use cases in the credential-window result. They are not two normalized weights summed directly into the composite score.',
    },
    retention: {
      hint: 'The confidentiality window compares the longest selected retention period with the quantum-threat planning year. A positive window is a planning scenario, not evidence that collection is occurring.',
      hintExpert:
        'Window = max(0, current year + retention years − quantum-threat planning year). Unknown retention uses the largest configured industry retention period, with a minimum of 15 years, and is marked estimated. For identified cryptography, the retention exposure contribution is separately capped at 20 points; the unknown-cryptography branch omits that term; there is no universal Finance/Healthcare/Government lifetime.',
    },
    credential: {
      hint: 'The credential window compares the longest selected trust lifetime with the quantum-threat planning year. Its at-risk flag also requires a signing algorithm, or unknown current cryptography.',
      hintExpert:
        'Credential window = max(0, current year + longest configured credential lifetime − quantum-threat planning year). Unknown lifetime uses an explicitly estimated 10 years. This is an authenticity-planning scenario, not proof that signatures or stored records have already been forged.',
    },
    scale: {
      hint: 'System-count and team-size bands map to model factors; the readiness calculation divides the system factor by the team-capacity factor, rather than dividing raw system and staff counts.',
      hintExpert:
        'Capacity gap points = min(25, round(8 × system-scale factor / team-capacity factor)). Both selectors use 1–10, 11–50, 51–200 and 200-plus bands. System scale separately contributes up to 15 migration-complexity points; team capacity affects readiness.',
    },
    agility: {
      hint: 'Agility contributes up to 40 migration-complexity points and also affects readiness. It is one authored model component, not a measured migration-time prediction.',
      hintExpert:
        'Agility factors are fully-abstracted = 0.2, partially-abstracted = 0.5, hardcoded = 0.9 and unknown = 0.75. Multiplying by 40 gives complexity contributions of 8, 20, 36 and 30 points. Readiness separately adds round(20 × the same factor) to its gap.',
    },
    infra: {
      hint: 'Selected infrastructure layers contribute complexity points, capped at 30. Broad layers are not measurements of the actual devices or suppliers in those layers.',
      hintExpert:
        'Configured layer points are Hardware = 15, Security Stack = 12, OS = 11, Network = 10, Application = 8, Cloud = 6 and Database = 6; sum capped at 30. Explicit HSM subcategory answers separately inform the migration-effort estimate and do not replace these layer weights.',
    },
    timeline: {
      hint: 'The selected timeline band multiplies the sum of framework, industry and country regulatory-pressure points. Read the chosen milestone separately to check its applicability.',
      hintExpert:
        'Timeline multipliers are within-1y = 1.3, within-2-3y = 1.15, internal-deadline = 1.05, no-deadline = 1.0 and unknown = 1.2. The result is rounded and capped at 100. These are model coefficients, not probabilities or an estimate of quantum-computer arrival.',
    },
  },
  'cert-engineer': {
    industry: {
      hint: 'Pick the sector the module or product is sold into. Buyer requirements may call for FIPS 140-3 module validation, product evaluation using Common Criteria under a named scheme (such as EUCC), or PCI approval for payments. Common Criteria is not a competing scheme to EUCC.',
      title: 'Which sector is the product sold into?',
      description:
        'Sector helps identify buyer requirements; confirm the applicable standard and scheme.',
    },
    country: {
      hint: 'Jurisdiction decides which scheme and which deadline apply — CNSA 2.0 and the CMVP in the US, national guidance such as BSI or ANSSI and the EUCC scheme in Europe. Deadlines come from the PQC timeline data.',
      title: 'Where will the product be certified and sold?',
      description: 'Jurisdiction decides the scheme and the deadline.',
    },
    crypto: {
      hint: 'Select every algorithm inside the module boundary, not only the ones the product advertises. On FIPS 140-3, an approved algorithm needs a CAVP validation before it can appear on the module certificate.',
      hintExpert:
        'Approved PQC today: ML-KEM (FIPS 203), ML-DSA (FIPS 204), SLH-DSA (FIPS 205), and LMS/XMSS (SP 800-208). CAVP validation is the prerequisite stage — it is not a module certificate.',
    },
    sensitivity: {
      hint: 'Pick the most sensitive data the module will protect in its target deployments. It sets how long classical keys in the field remain a harvest-now, decrypt-later exposure.',
    },
    compliance: {
      hint: "Select the frameworks your buyers will cite, then read each source's milestones separately: an inventory milestone, an advisory target and a validation obligation are different things. Only a source that sets a validation obligation (CAVP algorithm validation or a CMVP module certificate) makes a certificate listing a requirement, so check which one the buyer's source asks for. Certification lead times are long.",
    },
    migration: {
      hint: 'Answer for the product line rather than the whole organization: has PQC work started inside the module?',
    },
    'use-cases': {
      hint: 'Pick the use cases the module serves. Key establishment is exposed to harvest-now, decrypt-later today; signing and firmware signing are exposed once signatures can be forged.',
    },
    retention: {
      hint: "Use the longest retention period among the module's target customers — it sets how long data the module protects must stay confidential.",
    },
    credential: {
      hint: 'Include the long-lived credentials the module anchors: root and device certificates, firmware-signing keys. A device certificate issued today can outlive the move to PQC.',
    },
    scale: {
      hint: 'Answer for the fielded product (deployed units, customer systems) and the team that maintains the module.',
    },
    agility: {
      hint: 'Agility here means: can a new algorithm enter the module without a redesign — and without re-opening the certificate from scratch?',
      hintExpert:
        'Changes to a validated FIPS 140-3 module go through the CMVP change-submission process, and security-relevant changes can mean substantial re-testing; Common Criteria has assurance continuity. A hard-coded algorithm list makes both harder.',
    },
    infra: {
      hint: 'Select the infrastructure the module runs in or depends on. HSMs and embedded devices are where certification work concentrates: firmware, self-tests and entropy sources all sit inside the boundary.',
    },
    timeline: {
      hint: 'Pick the deadline your buyers work to, then plan backwards: the certificate, lab testing and CAVP algorithm validation all have to land before it.',
    },
  },
  ops: {
    industry: {
      hint: 'Your industry determines compliance requirements for your infrastructure — different sectors have different certification mandates and audit cycles.',
      hintBeginner:
        'Select the industry you support. This determines which security certifications and audit requirements apply to your infrastructure.',
      title: 'What industry does your infrastructure support?',
      description:
        'Industry drives infrastructure compliance requirements and certification mandates.',
    },
    country: {
      hint: 'Your deployment jurisdiction determines which cryptographic standards are mandated and which certifications (FIPS, CC, BSI) are required.',
      hintBeginner:
        'Where are your servers and services deployed? Different countries require different encryption certifications.',
      title: 'Where is your infrastructure deployed?',
      description:
        'Deployment jurisdiction determines mandated cryptographic standards and certifications.',
    },
    crypto: {
      hint: 'List algorithms in your production configs — TLS cipher suites, VPN settings, KMS policies, and certificate signing algorithms.',
      hintBeginner:
        'Check your server configs for encryption settings. If you manage TLS certificates or VPN tunnels, those use specific algorithms. Select "I don\'t know" if unsure.',
      hintExpert:
        'Audit: TLS cipher suite ordering, IKEv2/IPsec algorithms, KMS key policies, CA signing algorithms, SSH host key types, DNSSEC algorithms, and any FIPS-validated modules.',
      title: 'What algorithms are active in your production environment?',
      description: 'Check TLS configs, VPN settings, and KMS policies.',
    },
    sensitivity: {
      hint: 'Consider the data flowing through your systems — production databases, backup archives, inter-service traffic, and monitoring logs.',
      hintBeginner:
        'What kind of data passes through your infrastructure? Customer data, financial records, and health info each have different sensitivity levels.',
    },
    compliance: {
      hint: 'Check with your GRC or compliance team about which frameworks apply. Focus on frameworks that affect your infrastructure — FedRAMP, SOC 2, PCI DSS.',
      hintBeginner:
        'Ask your compliance or security team which standards apply. Common infrastructure ones: SOC 2, FedRAMP (government), PCI DSS (payment processing).',
    },
    migration: {
      hint: 'Have you deployed any PQC changes to production? Hybrid TLS configs, certificate re-keying, or KMS updates all count.',
      hintBeginner:
        'Have you changed any encryption settings in production for quantum safety? Even updating a cipher suite configuration counts.',
      title: 'Have you deployed any PQC changes to production?',
      description: 'Hybrid TLS, cert re-keying, or KMS updates all count.',
    },
    'use-cases': {
      hint: 'Think about where crypto runs in your infrastructure: TLS termination, database encryption at rest, backup encryption, service mesh mTLS, SSH key management.',
      hintBeginner:
        'Where does encryption run in your systems? Web servers (HTTPS), databases, backups, VPNs, and SSH are common places.',
    },
    retention: {
      hint: 'Consider the longest-lived data in your systems — backups, archives, cold storage. These drive your HNDL risk window.',
      hintBeginner:
        'How long do your backups and archives need to stay protected? Backups often last longer than people expect — check your retention policies.',
    },
    credential: {
      hint: 'Check your CA certificate validity, TLS cert rotation schedules, SSH key rotation policies, and code signing cert lifetimes.',
      hintBeginner:
        'How long are your certificates valid? Check your TLS certs, SSH keys, and any CA certificates you manage.',
      hintExpert:
        'Map all credential lifetimes: root CA (10-30 yr), intermediate CA (3-10 yr), TLS leaf (publicly trusted certificates issued from 15 March 2026 are capped at 200 days by the CA/Browser Forum Baseline Requirements; private PKI follows your own policy), SSH host keys (rotation schedule), code signing (3-5 yr).',
    },
    scale: {
      hint: 'Count production systems: servers, containers, IoT devices, network appliances, and HSMs that use crypto operations.',
      hintBeginner:
        'How many servers, containers, and devices do you manage that use encryption? Include everything — even network appliances and IoT devices.',
    },
    agility: {
      hint: 'Evaluate your infrastructure automation: can you rotate algorithms via config management (Ansible, Terraform) or does it require manual changes per system?',
      hintBeginner:
        'Can you change encryption settings across all servers from one place (like Ansible or Terraform)? Or do you need to update each system manually?',
      hintExpert:
        'Evaluate: IaC coverage for crypto configs, automated cert rotation (ACME), cipher suite propagation via service mesh, and HSM firmware update automation.',
      title: 'How automated is your crypto configuration management?',
      description: 'Can you change algorithms via config management, or is it manual?',
    },
    infra: {
      hint: 'Map your full crypto infrastructure: load balancers with TLS termination, HSMs, cloud KMS, internal CAs, config management systems, and container registries.',
      hintBeginner:
        'Select the infrastructure you manage that handles encryption — load balancers, key management services, hardware security modules, and internal certificate systems.',
      hintExpert:
        'Include: load balancers (TLS termination), HSMs (on-prem + cloud), KMS (per-cloud-region), internal CA (EJBCA, Vault PKI), network encryption appliances, and container image signing.',
      title: 'Map your crypto infrastructure footprint',
      description:
        'Load balancers, HSMs, cloud KMS, internal CAs, config management, container registries.',
    },
    timeline: {
      hint: 'If your organization has a compliance deadline, select it. Otherwise, align with industry peers — check the timeline view for your sector.',
      hintBeginner:
        'When does your infrastructure need to be quantum-safe? Check with your compliance team, or select "I don\'t know" if there\'s no clear deadline yet.',
    },
  },
  curious: {
    industry: {
      hint: "Pick the field that best describes your organization or the area you're curious about. This helps us show you the most relevant information.",
      title: 'What area are you interested in?',
      description: 'This helps us show you threats and rules that matter most to your area.',
    },
    country: {
      hint: 'Pick the country where your organization is based, or just pick where you live. Different countries have different timelines for upgrading their security.',
      title: 'Where are you based?',
      description: 'Different countries have different deadlines for updating encryption.',
    },
    crypto: {
      hint: "Most people don't know this — and that's perfectly fine! Select \"I don't know\" and we'll use safe assumptions.",
      suggestUnknown: true,
      title: 'What kind of encryption is being used?',
      titleBeginner: 'What kind of encryption is being used?',
      description: "It's OK to not know — most people don't. We'll fill in the blanks.",
      descriptionBeginner: "It's OK to not know — most people don't. We'll fill in the blanks.",
    },
    sensitivity: {
      hint: 'Think about the most important information you or your organization protects — customer data, financial records, medical records, trade secrets.',
      title: 'How sensitive is the data being protected?',
      description: 'Think about what kind of information would be most damaging if exposed.',
    },
    compliance: {
      hint: 'These are rules that organizations must follow. If you\'re not sure, select "I don\'t know" — the assessment will still give useful results.',
      suggestUnknown: true,
      title: 'Are there any security rules you need to follow?',
      description: "If you're not sure, that's fine — select \"I don't know\".",
    },
    migration: {
      hint: "Has anyone started upgrading encryption systems? Most organizations haven't yet — that's very normal.",
      suggestUnknown: true,
      title: 'Has anyone started upgrading the encryption?',
      description: "Most organizations haven't started yet — that's completely normal.",
    },
    'use-cases': {
      hint: 'Think about how encryption is used — websites, email, payments, digital signatures. Pick what applies or select "I don\'t know".',
      suggestUnknown: true,
    },
    retention: {
      hint: 'How long does your data need to stay secret? Medical records might be forever, financial records maybe 7 years. If unsure, pick "I don\'t know".',
      suggestUnknown: true,
    },
    credential: {
      hint: "This is about digital certificates and passwords. If you're not sure, select \"I don't know\" — most people aren't familiar with this.",
      suggestUnknown: true,
    },
    scale: {
      hint: 'Give your best guess. "Systems" means computers, servers, and applications. Don\'t worry about being exact.',
    },
    agility: {
      hint: 'This is a very technical question. Select "I don\'t know" — the assessment will use a safe default.',
      suggestUnknown: true,
      title: 'How easy is it to change the encryption?',
      description: 'This is technical — it\'s perfectly fine to select "I don\'t know".',
    },
    infra: {
      hint: 'This asks about specialized encryption hardware. Most people don\'t manage this directly. Select "I don\'t know" if unsure.',
      suggestUnknown: true,
      title: 'Is there special encryption hardware?',
      description: 'This is technical — select "I don\'t know" if you\'re not sure.',
    },
    timeline: {
      hint: 'When does the encryption need to be upgraded? If there\'s no deadline yet, select "I don\'t know" — most organizations are still figuring this out.',
      suggestUnknown: true,
    },
  },
}

/* ── Persona × Industry overrides ────────────────────────────────────────────
 *
 * Second-layer hint overrides keyed by (persona, normalized industry, step).
 * Fields specified here merge over the persona default. Only seed pairs
 * where the industry framing is clearly distinct from the generic persona
 * copy — otherwise let the persona default apply.
 *
 * Industry key is normalized: lower-case + non-alphanumerics stripped
 * (e.g. "Finance & Banking" → "financebanking"; "Healthcare" → "healthcare").
 */
export const PERSONA_INDUSTRY_STEP_HINTS: Record<
  PersonaId,
  Record<string, Record<string, Partial<PersonaStepHint>>>
> = {
  executive: {
    financebanking: {
      compliance: {
        hint: 'PCI-DSS, SOX, GLBA, Basel III, MiFID II, DORA (EU), FINRA, and the NIST CNSA 2.0 timeline are the most commonly cited frameworks in finance. If unsure, your compliance officer will know which apply.',
      },
      sensitivity: {
        hint: 'In finance, the highest-sensitivity data are customer PII, payment card data, and trading / settlement records. Regulators treat a breach of any as severe.',
      },
      'use-cases': {
        hint: 'In banking, cryptography typically backs SWIFT messaging, card-present / card-not-present payment authorization, trade settlement, and core banking database encryption.',
      },
      retention: {
        hint: 'Banks routinely retain transaction records 7–25 years (SOX, Basel III, FINRA). Long retention pushes HNDL risk higher.',
      },
    },
    healthcare: {
      compliance: {
        hint: 'HIPAA, HITECH, GDPR (for EU patient data), and FDA guidance for connected medical devices are the core frameworks. If unsure, your privacy or clinical-engineering team can confirm.',
      },
      sensitivity: {
        hint: 'In healthcare, the highest-sensitivity data are PHI (patient health records), clinical imaging, and genomic / research data. All are federally protected.',
      },
      'use-cases': {
        hint: 'In healthcare, cryptography typically backs EHR-system encryption, patient portal TLS, medical-device telemetry, and research-data exchange (DICOM, HL7).',
      },
      retention: {
        hint: 'HIPAA requires at least 6 years of medical-record retention; many states extend to 10+ years, and pediatric records can reach 25 years. Long retention pushes HNDL risk higher.',
      },
    },
  },
  grc: {
    financebanking: {
      compliance: {
        hint: 'PCI-DSS, SOX, GLBA, Basel III, MiFID II, DORA (EU), FINRA, and the NIST CNSA 2.0 timeline are the frameworks most commonly cited in finance — list every one your register needs to trace, not just the one your compliance officer mentions first.',
      },
      sensitivity: {
        hint: 'In finance, the highest-sensitivity data are customer PII, payment card data, and trading / settlement records — each needs its own line in the register, since a breach of any is treated as severe by regulators.',
      },
      'use-cases': {
        hint: 'In banking, cryptography typically backs SWIFT messaging, card-present / card-not-present payment authorization, trade settlement, and core banking database encryption — each is a control you may need to evidence separately.',
      },
      retention: {
        hint: 'Banks routinely retain transaction records 7–25 years (SOX, Basel III, FINRA) — record the actual cited requirement, not an estimate; long retention pushes HNDL risk (and audit scrutiny) higher.',
      },
    },
    healthcare: {
      compliance: {
        hint: 'HIPAA, HITECH, GDPR (for EU patient data), and FDA guidance for connected medical devices are the core frameworks — confirm each with your privacy or clinical-engineering team rather than assuming coverage.',
      },
      sensitivity: {
        hint: 'In healthcare, the highest-sensitivity data are PHI (patient health records), clinical imaging, and genomic / research data — all are federally protected and each merits its own evidence trail.',
      },
      'use-cases': {
        hint: 'In healthcare, cryptography typically backs EHR-system encryption, patient portal TLS, medical-device telemetry, and research-data exchange (DICOM, HL7) — each is a control an auditor may ask you to demonstrate.',
      },
      retention: {
        hint: 'HIPAA requires at least 6 years of medical-record retention; many states extend to 10+ years, and pediatric records can reach 25 years — cite the actual rule that applies rather than a rounded figure.',
      },
    },
  },
  developer: {
    financebanking: {
      compliance: {
        hint: 'PCI-DSS v4 and FedRAMP often translate to library + crypto-module obligations — pin a FIPS 140-3 validated provider and gate token-format changes behind feature flags.',
      },
      'use-cases': {
        hint: 'In finance code, cryptography typically backs TLS termination, mTLS to upstreams, JWT/JOSE token signing, and database column encryption. List the libraries each path uses today.',
      },
      retention: {
        hint: 'Long retention windows mean ciphertext minted today must still resist a quantum attacker decades out — favor crypto-agile envelopes (KEM ciphertext + AEAD payload) over fixed RSA-OAEP.',
      },
    },
    healthcare: {
      compliance: {
        hint: 'HIPAA + FDA Cybersecurity for connected devices push you toward signed firmware + verifiable key provenance. Hash-based signatures (SLH-DSA / LMS) survive the longest.',
      },
      'use-cases': {
        hint: 'In healthcare code, cryptography backs EHR APIs (FHIR over TLS), DICOM transport, medical-device firmware signing, and HL7 envelope signing. Flag the device-firmware path — it has the longest replacement cycle.',
      },
    },
  },
  architect: {
    financebanking: {
      compliance: {
        hint: 'CNSA 2.0 (2027 mandate for federal contracts), DORA (EU operational resilience), and PCI-DSS v4 shape the architecture. Plan hybrid + dual-cert PKI now; mandate-only pure-PQC later.',
      },
      sensitivity: {
        hint: 'Architect view: customer PII, payment-card vaults, and settlement-system keys are your highest-blast-radius assets. Map each to its HSM partition + rotation cadence.',
      },
      'use-cases': {
        hint: 'In finance architecture, cryptography backs SWIFT, card-network HSMs, intra-bank mTLS, and database envelope encryption. The SWIFT + card-HSM paths are the slowest to migrate — start there.',
      },
    },
    healthcare: {
      compliance: {
        hint: 'HIPAA + FDA premarket cybersecurity guidance + EU MDR drive the architecture. Cryptographic agility in implantable / wearable devices is the hardest constraint.',
      },
      'use-cases': {
        hint: 'In healthcare architecture, cryptography backs EHR ↔ HIE messaging, DICOM imaging, device-fleet PKI, and research-data exchange. Device PKI rotation is your bottleneck.',
      },
    },
  },
  researcher: {},
  'cert-engineer': {},
  ops: {
    financebanking: {
      compliance: {
        hint: 'PCI-DSS + SOX + DORA all impose audited operational controls (key rotation cadence, HSM access logs, change windows). PQC migration extends every existing rotation runbook.',
      },
      'use-cases': {
        hint: 'Ops view: certificate fleet (TLS, mTLS, card-network), HSM partition rotation, and S/MIME signing keys. Each has its own renewal window — map the soonest expiry first.',
      },
      retention: {
        hint: 'Long-retention encrypted backups are the HNDL hot spot for ops — plan a re-encrypt pass under PQC envelopes before the harvest window closes.',
      },
    },
    healthcare: {
      'use-cases': {
        hint: 'Ops view in healthcare: EHR TLS certs, device PKI fleets, VPN concentrator certs, and physical-access PKI. Device PKI is the slowest rotation cycle.',
      },
      retention: {
        hint: 'HIPAA-driven 6–25 year retention means encrypted backups linger in HNDL range for decades — schedule periodic re-encrypt passes as PQC adoption matures.',
      },
    },
  },
  curious: {},
}
