import { ALGORITHM_DB, ESTIMATED_QUANTUM_THREAT_YEAR, SIGNING_ALGORITHMS } from '../assessmentData'

import type {
  AssessmentInput,
  ComplianceImpact,
  CategoryDrivers,
  HNDLRiskWindow,
  TNFLRiskWindow,
  MigrationEffortItem,
  RecommendedAction,
  AlgorithmMigration,
} from '../assessmentTypes'

import { getMaxSensitivity, getMaxRetentionYears, getIndustryRetentionDefault } from './scoring'
import type { Cswp39StepId } from '@/data/cswp39ZoneData'
import { INDUSTRY_TO_THREATS_MAP } from '@/data/personaConfig'
import { canonicalThreatIndustry, isThreatSector } from '@/data/threatRowRules'
import { formatDriver } from '@/data/driverLabels'

/** Names the CRQC planning assumption used for an exposure window. Jurisdiction
 * policy milestones are deliberately excluded: they can pace migration, but
 * cannot change the physical cryptanalytic horizon. */
function deadlinePhrase(w: {
  crqcEstimateYear?: number
  regulatoryHorizonYear?: number
  estimatedQuantumThreatYear: number
}): string {
  const crqc = w.crqcEstimateYear ?? w.estimatedQuantumThreatYear
  return `this site's ~${crqc} CRQC planning anchor`
}

/**
 * Tag a recommended action with its CSWP.39 step (Govern → Inventory →
 * Identify-gaps → Prioritise → Implement) by keyword, so the Assess output is
 * visibly CSWP.39-structured. First match wins; defaults to govern.
 */
export function classifyCswp39Step(action: RecommendedAction): Cswp39StepId {
  const t = `${action.action} ${action.relatedModule}`.toLowerCase()
  if (/invent|discover|cbom|catalog|scan|estate/.test(t)) return 'inventory'
  // prioritise before implement so "prioritise the migration roadmap" isn't caught by "migrat"
  if (/prioriti|roadmap|sequenc|backlog|wave|plan\b/.test(t)) return 'prioritise'
  if (
    /deploy|pilot|hybrid|rollout|roll out|replace|rotate|upgrade|implement|migrat|cutover/.test(t)
  )
    return 'implement'
  if (/risk|gap|score|qra|assess|threat|vulnerab|exposure|readiness/.test(t)) return 'identify-gaps'
  return 'govern'
}

import { computeTNFLRiskWindow, getEffectiveThreatYear } from './riskWindows'

export function buildAlgorithmHighlightUrl(algorithms: string[]): string {
  if (algorithms.length === 0) return '/algorithms'
  return `/algorithms?highlight=${encodeURIComponent(algorithms.join(','))}`
}

/**
 * `/threats?industry=…` for an assessment industry. Assessment industries
 * ("Healthcare", "Technology", …) are not Threats-page labels, so they are
 * mapped through INDUSTRY_TO_THREATS_MAP (the same map the Threats dashboard
 * uses for the persona store) and joined comma-separated. A value that is
 * already a Threats label (or an older one) is linked by its current name; one the
 * page does not have ("Other") links to the unfiltered page rather than an empty filter.
 */
export function buildThreatsUrl(industry?: string): string {
  if (!industry) return '/threats'
  const labels = Object.prototype.hasOwnProperty.call(INDUSTRY_TO_THREATS_MAP, industry)
    ? (INDUSTRY_TO_THREATS_MAP[industry] ?? []) // eslint-disable-line security/detect-object-injection
    : [canonicalThreatIndustry(industry)].filter(isThreatSector)
  if (labels.length === 0) return '/threats'
  return `/threats?industry=${encodeURIComponent(labels.join(','))}`
}

export function generateCategoryDrivers(
  input: AssessmentInput,
  vulnerableCount: number,
  pqcCount: number
): CategoryDrivers {
  // Quantum Exposure drivers
  const qeParts: string[] = []
  if (input.currentCryptoUnknown) {
    qeParts.push('algorithms unknown (conservative)')
  } else if (vulnerableCount > 0) {
    qeParts.push(`${vulnerableCount} vulnerable algorithm${vulnerableCount !== 1 ? 's' : ''}`)
  } else {
    qeParts.push('no vulnerable algorithms')
  }
  const maxSens = input.sensitivityUnknown
    ? 'high (assumed)'
    : getMaxSensitivity(input.dataSensitivity)
  qeParts.push(`${maxSens} sensitivity`)
  if (input.retentionUnknown) {
    qeParts.push(`${getIndustryRetentionDefault(input.industry)}y retention (assumed)`)
  } else if (input.dataRetention?.length) {
    qeParts.push(`${getMaxRetentionYears(input.dataRetention)}y retention`)
  }

  // Migration Complexity drivers
  const mcParts: string[] = []
  const agilityLabels: Record<string, string> = {
    'fully-abstracted': 'abstracted',
    'partially-abstracted': 'partial',
    hardcoded: 'hardcoded',
    unknown: 'unknown',
  }
  mcParts.push(`${agilityLabels[input.cryptoAgility ?? 'unknown'] ?? 'unknown'} crypto agility`)
  if (input.infrastructureUnknown) {
    mcParts.push('infrastructure unknown')
  } else if (input.infrastructure?.length) {
    mcParts.push(
      `${input.infrastructure.length} infra type${input.infrastructure.length !== 1 ? 's' : ''}`
    )
  }
  if (input.systemCount) mcParts.push(`${input.systemCount} systems`)

  // Regulatory Pressure drivers
  const rpParts: string[] = []
  if (pqcCount > 0) {
    rpParts.push(`${pqcCount} PQC mandate${pqcCount !== 1 ? 's' : ''}`)
  } else {
    rpParts.push('no PQC mandates')
  }
  rpParts.push(input.industry)
  if (input.country) rpParts.push(input.country)

  // Organizational Readiness drivers
  const orParts: string[] = []
  const statusLabels: Record<string, string> = {
    started: 'migration started',
    planning: 'planning phase',
    'not-started': 'not started',
    unknown: 'status unknown',
  }
  orParts.push(statusLabels[input.migrationStatus] ?? input.migrationStatus)
  if (input.systemCount && input.teamSize) {
    orParts.push(`${input.systemCount} systems / ${input.teamSize} team`)
  }
  const vendorLabel = input.vendorUnknown
    ? 'vendor unknown'
    : input.vendorDependency === 'heavy-vendor'
      ? 'heavy vendor dependency'
      : input.vendorDependency === 'in-house'
        ? 'in-house crypto'
        : (input.vendorDependency ?? '')
  if (vendorLabel) orParts.push(vendorLabel)

  return {
    quantumExposure: qeParts.join(', '),
    migrationComplexity: mcParts.join(', '),
    regulatoryPressure: rpParts.join(', '),
    organizationalReadiness: orParts.join(', '),
  }
}

export function inventoryDiscoveryAction(priority: number): RecommendedAction {
  return {
    priority,
    action:
      'Conduct a cryptographic asset inventory to identify all algorithms in use across systems, services, and dependencies.',
    category: 'immediate',
    relatedModule: '/learn/cbom?tab=workshop&step=0',
    effort: 'high',
    drivers: ['currentCrypto:unknown'],
  }
}

export function generateExtendedActions(
  input: AssessmentInput,
  vulnerableCount: number,
  pqcCompliance: ComplianceImpact[],
  migrationEffort: MigrationEffortItem[]
): RecommendedAction[] {
  const actions: RecommendedAction[] = []
  let priority = 1
  if (input.currentCryptoUnknown) {
    actions.push(inventoryDiscoveryAction(priority++))
  }

  if (input.sensitivityUnknown) {
    actions.push({
      priority: priority++,
      action:
        'Conduct a data classification exercise to identify the sensitivity levels of data protected by cryptography — this determines Harvest-Now-Decrypt-Later exposure and appropriate encryption requirements.',
      category: 'immediate',
      relatedModule: buildThreatsUrl(input.industry),
      effort: 'medium',
    })
  }

  if (input.retentionUnknown) {
    actions.push({
      priority: priority++,
      action:
        'Establish a data classification and retention policy to quantify HNDL exposure for long-lived sensitive data.',
      category: 'immediate',
      relatedModule: buildThreatsUrl(input.industry),
      effort: 'medium',
      drivers: ['dataRetention:unknown'],
    })
  }

  if (input.vendorUnknown) {
    actions.push({
      priority: priority++,
      action:
        'Engage technology vendors and suppliers to document their cryptographic implementations and PQC migration roadmaps.',
      category: 'short-term',
      relatedModule: '/migrate',
      effort: 'medium',
      drivers: ['vendorDependency:unknown'],
    })
  }

  if (input.credentialLifetimeUnknown) {
    actions.push({
      priority: priority++,
      action:
        'Audit the validity periods of all certificates, signed firmware, and digital credentials to quantify Harvest-Now-Forge-Later exposure.',
      category: 'short-term',
      relatedModule: '/migrate',
      effort: 'medium',
      drivers: ['credentialLifetime:unknown'],
    })
  }

  if (input.complianceUnknown) {
    actions.push({
      priority: priority++,
      action:
        'Identify applicable regulatory and compliance frameworks for your industry and region to understand PQC obligations.',
      category: 'short-term',
      relatedModule: '/compliance',
      effort: 'low',
    })
  }

  if (input.useCasesUnknown) {
    actions.push({
      priority: priority++,
      action:
        'Map all business processes and applications that rely on cryptography to prioritize migration efforts.',
      category: 'short-term',
      relatedModule: '/migrate',
      effort: 'medium',
    })
  }

  if (input.infrastructureUnknown) {
    actions.push({
      priority: priority++,
      action:
        'Audit infrastructure for cryptographic dependencies — HSMs, legacy systems, cloud KMS, and embedded devices affect migration complexity.',
      category: 'short-term',
      relatedModule: '/migrate',
      effort: 'medium',
    })
  }

  // eslint-disable-next-line security/detect-object-injection
  const vulnerableAlgoNames = input.currentCrypto.filter((a) => ALGORITHM_DB[a]?.quantumVulnerable)
  const quickWins = migrationEffort.filter((m) => m.estimatedScope === 'quick-win')
  if (quickWins.length > 0) {
    actions.push({
      priority: priority++,
      action: `Migrate ${quickWins.length} quick-win algorithm${quickWins.length > 1 ? 's' : ''} (${quickWins.map((q) => q.algorithm).join(', ')}) to PQC equivalents.`,
      category: 'immediate',
      relatedModule: buildAlgorithmHighlightUrl(quickWins.map((q) => q.algorithm)),
      effort: 'low',
    })
  }

  const majorMigrations = migrationEffort.filter(
    (m) => m.estimatedScope === 'major-project' || m.estimatedScope === 'multi-year'
  )
  if (majorMigrations.length > 0) {
    actions.push({
      priority: priority++,
      action: `Plan migration for ${majorMigrations.length} high-complexity algorithm${majorMigrations.length > 1 ? 's' : ''} (${majorMigrations.map((m) => m.algorithm).join(', ')}).`,
      category: 'immediate',
      relatedModule: buildAlgorithmHighlightUrl(majorMigrations.map((m) => m.algorithm)),
      effort: 'high',
    })
  }

  const moderateMigrations = migrationEffort.filter((m) => m.estimatedScope === 'moderate')
  if (moderateMigrations.length > 0 && quickWins.length === 0 && majorMigrations.length === 0) {
    actions.push({
      priority: priority++,
      action: `Migrate ${vulnerableCount} quantum-vulnerable algorithm${vulnerableCount > 1 ? 's' : ''} to PQC equivalents.`,
      category: 'immediate',
      relatedModule: buildAlgorithmHighlightUrl(vulnerableAlgoNames),
      effort: 'medium',
    })
  }

  if (
    !input.currentCryptoUnknown &&
    input.cryptoUseCases?.includes('TLS/HTTPS') &&
    vulnerableCount > 0
  ) {
    const tlsAlgos = vulnerableAlgoNames.filter((a) =>
      [
        'ECDH P-256',
        'ECDH P-384',
        'ECDH P-521',
        'X25519',
        'DH (Diffie-Hellman)',
        'RSA-2048',
        'RSA-4096',
      ].includes(a)
    )
    actions.push({
      priority: priority++,
      action: 'Migrate TLS endpoints to hybrid PQC key exchange (ML-KEM + X25519).',
      category: 'immediate',
      relatedModule: buildAlgorithmHighlightUrl(
        tlsAlgos.length > 0 ? tlsAlgos : vulnerableAlgoNames
      ),
      effort: 'medium',
    })
  }

  const hasHighSensitivity =
    input.dataSensitivity.includes('critical') || input.dataSensitivity.includes('high')
  const sensitivityDriver = input.sensitivityUnknown
    ? 'dataSensitivity:unknown'
    : `dataSensitivity:${input.dataSensitivity.includes('critical') ? 'critical' : 'high'}`
  if (
    hasHighSensitivity &&
    input.dataRetention?.length &&
    getMaxRetentionYears(input.dataRetention) > 5
  ) {
    actions.push({
      priority: priority++,
      action:
        'Evaluate post-quantum protection for data-at-rest in your highest-sensitivity stores. It cannot undo exposure of data that was already captured, so establish whether that has happened.',
      category: 'immediate',
      relatedModule: buildThreatsUrl(input.industry),
      effort: 'high',
      drivers: [sensitivityDriver, `dataRetention:${input.dataRetention.join(',')}`],
    })
  } else if (hasHighSensitivity) {
    actions.push({
      priority: priority++,
      action:
        'Evaluate post-quantum protection for data-at-rest in your highest-sensitivity stores. It cannot undo exposure of data that was already captured, so establish whether that has happened.',
      category: 'immediate',
      relatedModule: buildThreatsUrl(input.industry),
      effort: 'medium',
      drivers: [sensitivityDriver],
    })
  }

  const hnfl = computeTNFLRiskWindow(input)
  if ((input.currentCrypto ?? []).some((a) => SIGNING_ALGORITHMS.has(a)) && hnfl?.isAtRisk) {
    if (hnfl.tnflRelevantUseCases.some((uc) => uc.includes('PKI') || uc.includes('code signing'))) {
      actions.push({
        priority: priority++,
        action:
          'Audit Root CA and sub-CA certificate lifetimes — certificates issued today may be cryptographically broken before they expire. Plan CA key ceremonies using ML-DSA or SLH-DSA.',
        category: 'immediate',
        relatedModule: '/migrate',
        effort: 'high',
      })
    }
    actions.push({
      priority: priority++,
      action:
        'Migrate signature algorithms (RSA, ECDSA, Ed25519) to ML-DSA or SLH-DSA. Long-lived signed artifacts and credentials are vulnerable to Harvest-Now-Forge-Later attacks.',
      category: 'immediate',
      relatedModule: '/migrate',
      effort: 'high',
      drivers: [
        'currentCrypto:signing',
        ...(input.credentialLifetime?.length
          ? [`credentialLifetime:${input.credentialLifetime.join(',')}`]
          : []),
      ],
    })
  }

  if (input.infrastructure?.some((i) => i.includes('HSM'))) {
    actions.push({
      priority: priority++,
      action: 'Evaluate HSM vendor PQC firmware roadmap and plan hardware upgrades.',
      category: 'short-term',
      relatedModule: '/migrate',
      effort: 'high',
    })
  }

  if (input.vendorDependency === 'heavy-vendor') {
    actions.push({
      priority: priority++,
      action: 'Engage SaaS and SDK vendors for PQC migration timelines and compatibility.',
      category: 'short-term',
      relatedModule: '/migrate',
      effort: 'medium',
      drivers: ['vendorDependency:heavy-vendor'],
    })
  }

  // Crypto toolchain (Infrastructure step): libraries decide which PQC algorithms are
  // reachable without new code; automation decides whether certificates can be rotated
  // at the pace PQC and shortening certificate lifetimes require.
  const libraries = input.cryptoLibraries ?? []
  if (libraries.includes('OpenSSL')) {
    actions.push({
      priority: priority++,
      action:
        'Upgrade OpenSSL to 3.5 or newer, which ships ML-KEM, ML-DSA and SLH-DSA natively. Earlier releases have no post-quantum algorithms, and 1.1.1 has been end-of-life since September 2023.',
      category: 'short-term',
      relatedModule: '/migrate',
      effort: 'medium',
      drivers: ['cryptoLibraries:OpenSSL'],
    })
  }
  const otherLibraries = libraries.filter((l) => l !== 'OpenSSL')
  if (otherLibraries.length > 0) {
    actions.push({
      priority: priority++,
      action: `Record the versions of ${otherLibraries.join(', ')} in use and check each against its post-quantum support in the migration catalog; libraries without ML-KEM or ML-DSA need an upgrade or a replacement.`,
      category: 'short-term',
      relatedModule: '/migrate',
      effort: 'medium',
      drivers: [`cryptoLibraries:${otherLibraries.join(',')}`],
    })
  }
  const automation = input.infraAutomation ?? []
  const automationTools = automation.filter((t) => t !== 'None' && t !== 'Manual / scripted')
  if (automation.length > 0 && automationTools.length === 0) {
    actions.push({
      priority: priority++,
      action:
        'Automate certificate issuance and rotation (for example ACME-based tooling or a managed PKI) before PQC certificates arrive: larger keys and signatures and shortening certificate lifetimes make manual renewal unsustainable.',
      category: 'short-term',
      relatedModule: '/migrate',
      effort: 'medium',
      drivers: [`infraAutomation:${automation.join(',')}`],
    })
  } else if (automationTools.length > 0) {
    actions.push({
      priority: priority++,
      action: `Confirm that ${automationTools.join(', ')} can request, deploy and rotate post-quantum and hybrid keys and certificates once your CAs and key stores offer them, and plan the upgrade where they cannot.`,
      category: 'long-term',
      relatedModule: '/migrate',
      effort: 'low',
      drivers: [`infraAutomation:${automationTools.join(',')}`],
    })
  }

  if (pqcCompliance.length > 0) {
    actions.push({
      priority: priority++,
      action: `Review PQC requirements for ${pqcCompliance.map((c) => c.framework).join(', ')}.`,
      category: 'short-term',
      relatedModule: '/compliance',
      effort: 'low',
    })
  }

  // Industry-specific actions
  const INDUSTRY_ACTIONS: Record<
    string,
    {
      action: string
      category: RecommendedAction['category']
      effort: RecommendedAction['effort']
      relatedModule: string
    }[]
  > = {
    'Government & Defense': [
      {
        action:
          'Align all national security systems with CNSA 2.0 requirements and begin FIPS 203/204/205 module validation.',
        category: 'immediate',
        effort: 'high',
        relatedModule: '/compliance',
      },
    ],
    'Finance & Banking': [
      {
        action:
          'Coordinate with SWIFT, payment processors, and banking partners on PQC migration timelines for transaction integrity.',
        category: 'short-term',
        effort: 'medium',
        relatedModule: '/compliance',
      },
    ],
    Healthcare: [
      {
        action:
          'Assess HIPAA-covered systems and EHR/FHIR data exchange channels for PQC readiness — patient data has long retention and high HNDL exposure.',
        category: 'immediate',
        effort: 'medium',
        relatedModule: buildThreatsUrl('Healthcare'),
      },
    ],
    Telecommunications: [
      {
        action:
          'Plan PQC migration for SIM/eSIM provisioning and 5G network slicing security — these are high-value targets with complex upgrade paths.',
        category: 'short-term',
        effort: 'high',
        relatedModule: '/migrate',
      },
    ],
    'Energy & Utilities': [
      {
        action:
          'Assess SCADA/OT systems for PQC readiness — embedded controllers and legacy protocols require extended migration timelines.',
        category: 'immediate',
        effort: 'high',
        relatedModule: buildThreatsUrl('Energy & Utilities'),
      },
    ],
    Automotive: [
      {
        action:
          'Plan PQC migration for V2X communication and ECU secure boot — vehicle lifetime (15+ years) creates long HNFL exposure.',
        category: 'short-term',
        effort: 'high',
        relatedModule: '/migrate',
      },
    ],
    Aerospace: [
      {
        action:
          'Assess avionics communication and satellite link encryption for PQC readiness — aircraft lifetime (40+ years) creates extreme HNDL/HNFL exposure.',
        category: 'immediate',
        effort: 'high',
        relatedModule: buildThreatsUrl('Aerospace'),
      },
    ],
    Technology: [
      {
        action:
          'Evaluate PQC support in cloud KMS providers (AWS, Azure, GCP) and plan API gateway migration to hybrid key exchange.',
        category: 'short-term',
        effort: 'medium',
        relatedModule: '/migrate',
      },
    ],
    'Retail & E-Commerce': [
      {
        action:
          'Coordinate with payment gateway providers on PQC timeline for card transaction encryption and PCI DSS alignment.',
        category: 'short-term',
        effort: 'medium',
        relatedModule: '/compliance',
      },
    ],
  }
  const industryActions = INDUSTRY_ACTIONS[input.industry]
  if (industryActions) {
    for (const ia of industryActions) {
      actions.push({ priority: priority++, ...ia })
    }
  }

  if (input.migrationStatus === 'not-started' || input.migrationStatus === 'unknown') {
    actions.push({
      priority: priority++,
      action:
        'Conduct cryptographic asset inventory to identify all systems using vulnerable algorithms.',
      category: 'immediate',
      relatedModule: '/migrate',
      effort: 'medium',
    })
  }

  if (input.cryptoAgility === 'hardcoded') {
    actions.push({
      priority: priority++,
      action:
        'Refactor cryptographic implementations to use abstraction layers for algorithm agility.',
      category: 'short-term',
      relatedModule: '/migrate',
      effort: 'high',
    })
  }

  actions.push({
    priority: priority++,
    action: 'Evaluate PQC-ready libraries and tools for your technology stack.',
    category: 'short-term',
    relatedModule: '/migrate',
    effort: 'low',
  })
  actions.push({
    priority: priority++,
    action: 'Build PQC awareness across engineering and leadership teams.',
    category: 'long-term',
    relatedModule: '/learn',
    effort: 'low',
  })
  return actions
}

export function generateExecutiveSummary(
  input: AssessmentInput,
  riskScore: number,
  riskLevel: string,
  vulnerableCount: number,
  migrationEffort: MigrationEffortItem[],
  hndl: HNDLRiskWindow | undefined,
  hnfl: TNFLRiskWindow | undefined,
  pqcFrameworkCount: number
): string {
  const parts: string[] = []
  parts.push(
    `Your answers for the ${input.industry} sector produce a ${riskLevel} educational priority index (${riskScore}/100).`
  )
  if (input.currentCryptoUnknown) {
    parts.push(
      'Your cryptographic inventory is unknown. Exposure is estimated using conservative assumptions.'
    )
  } else if (vulnerableCount > 0) {
    const quickWins = migrationEffort.filter((m) => m.estimatedScope === 'quick-win').length
    const majorProjects = migrationEffort.filter(
      (m) => m.estimatedScope === 'major-project' || m.estimatedScope === 'multi-year'
    ).length

    const scopeParts: string[] = []
    if (quickWins > 0) scopeParts.push(`${quickWins} quick win${quickWins > 1 ? 's' : ''}`)
    if (majorProjects > 0)
      scopeParts.push(`${majorProjects} major project${majorProjects > 1 ? 's' : ''}`)
    const moderate = vulnerableCount - quickWins - majorProjects
    if (moderate > 0) scopeParts.push(`${moderate} moderate migration${moderate > 1 ? 's' : ''}`)

    parts.push(
      `${vulnerableCount} reported algorithm${vulnerableCount > 1 ? 's' : ''} warrant${vulnerableCount === 1 ? 's' : ''} transition review: ${scopeParts.join(', ')}.`
    )
  }

  if (hndl?.isAtRisk) {
    parts.push(
      `The reported data lifetime extends ${hndl.riskWindowYears} year${hndl.riskWindowYears !== 1 ? 's' : ''} beyond ${deadlinePhrase(hndl)}, making HNDL an important planning scenario.`
    )
  }

  if (hnfl?.isAtRisk) {
    parts.push(
      `Reported credential lifetimes extend ${hnfl.riskWindowYears} year${hnfl.riskWindowYears !== 1 ? 's' : ''} beyond ${deadlinePhrase(hnfl)} — review the Harvest-Now-Forge-Later scenario and renewal sequencing.`
    )
  }

  if (pqcFrameworkCount > 0) {
    parts.push(
      `${pqcFrameworkCount} selected requirement source${pqcFrameworkCount > 1 ? 's' : ''} state${pqcFrameworkCount === 1 ? 's' : ''} a PQC expectation; verify scope and applicability in the primary source.`
    )
  }

  // Country deadline context
  if (input.country) {
    const effectiveThreatYear = getEffectiveThreatYear(input.country)
    if (effectiveThreatYear < ESTIMATED_QUANTUM_THREAT_YEAR) {
      parts.push(
        `${input.country}'s regulatory framework targets PQC transition by ${effectiveThreatYear}, ahead of the global ${ESTIMATED_QUANTUM_THREAT_YEAR} planning horizon.`
      )
    }
  }

  const statusSummary: Record<string, string> = {
    started: 'Migration is reported as underway; verify deployed coverage and evidence.',
    planning: 'Migration planning is in progress — prioritize execution.',
    'not-started': 'Migration has not begun — immediate action is recommended.',
    unknown: 'Migration status is unclear — establishing a baseline is the first priority.',
  }
  parts.push(statusSummary[input.migrationStatus] ?? '')
  return parts.filter(Boolean).join(' ')
}

export function generateQuickSummary(
  input: AssessmentInput,
  riskScore: number,
  riskLevel: string,
  vulnerableCount: number,
  pqcFrameworkCount: number
): string {
  const parts: string[] = []
  parts.push(
    `Your quick-assessment answers for the ${input.industry} sector produce a ${riskLevel} educational priority index (${riskScore}/100).`
  )
  if (input.currentCryptoUnknown) {
    parts.push(
      'Cryptographic algorithms were not specified — conservative defaults applied. Complete a cryptographic inventory for a precise assessment.'
    )
  } else if (vulnerableCount > 0) {
    parts.push(
      `${vulnerableCount} quantum-vulnerable algorithm${vulnerableCount > 1 ? 's' : ''} identified.`
    )
  }

  if (input.sensitivityUnknown) {
    parts.push(
      'Data sensitivity is not assessed. Any high-sensitivity inputs used in this illustrative planning result are assumptions, not observed classifications.'
    )
  } else if (input.dataSensitivity.includes('critical') || input.dataSensitivity.includes('high')) {
    parts.push(
      'High data sensitivity makes Harvest-Now-Decrypt-Later an important scenario. Use the full track to model retention against the disclosed CRQC planning anchor.'
    )
  }

  if (pqcFrameworkCount > 0) {
    parts.push(
      `${pqcFrameworkCount} selected requirement source${pqcFrameworkCount > 1 ? 's' : ''} state${pqcFrameworkCount === 1 ? 's' : ''} a PQC expectation; verify scope and applicability.`
    )
  }

  const statusMsg: Record<string, string> = {
    started: 'Migration is underway.',
    planning: 'Migration planning is in progress — prioritize execution.',
    'not-started': 'Migration has not begun — immediate action recommended.',
    unknown: 'Migration status is unclear — establish a baseline first.',
  }
  parts.push(statusMsg[input.migrationStatus] ?? '')
  return parts.filter(Boolean).join(' ')
}

export function generateNarrative(
  input: AssessmentInput,
  score: number,
  level: string,
  vulnerableAlgos: number,
  pqcFrameworks: number
): string {
  const parts: string[] = []
  parts.push(
    `Your answers for the ${input.industry} sector produce an educational priority index of ${score}/100 (${level}).`
  )
  if (input.currentCryptoUnknown) {
    parts.push(
      'Your cryptographic inventory is unknown. The model uses conservative exposure assumptions until you can identify the algorithms in use.'
    )
  } else if (vulnerableAlgos > 0) {
    parts.push(
      `You reported ${vulnerableAlgos} quantum-vulnerable cryptographic algorithm${vulnerableAlgos > 1 ? 's' : ''}; verify their use and evaluate protocol-appropriate transition options.`
    )
  } else {
    parts.push(
      'Your current cryptographic algorithms do not include quantum-vulnerable public-key schemes.'
    )
  }

  if (input.sensitivityUnknown) {
    parts.push(
      'Data sensitivity is not assessed. Any high-sensitivity inputs used in this illustrative planning result are assumptions, not observed classifications.'
    )
  } else if (input.dataSensitivity.includes('critical') || input.dataSensitivity.includes('high')) {
    parts.push(
      'High data sensitivity makes Harvest Now, Decrypt Later an important scenario to investigate for long-lived encrypted data.'
    )
  }

  if (pqcFrameworks > 0) {
    parts.push(
      `${pqcFrameworks} selected requirement source${pqcFrameworks > 1 ? 's' : ''} state${pqcFrameworks === 1 ? 's' : ''} a current or upcoming PQC expectation; verify scope and applicability against the primary source.`
    )
  }

  const statusMsg: Record<string, string> = {
    started:
      'You reported that migration has begun; verify deployed coverage and evidence before treating exposure as reduced.',
    planning: 'You are in the planning phase — prioritize converting plans to implementation.',
    'not-started':
      'Migration has not yet started. We recommend beginning with a cryptographic asset inventory.',
    unknown: 'Your migration status is unclear — this should be established as a first priority.',
  }
  parts.push(statusMsg[input.migrationStatus] || '')
  if (!input.retentionUnknown && input.dataRetention?.length) {
    const years = getMaxRetentionYears(input.dataRetention)
    if (years > 10) {
      parts.push(
        `${formatDriver(`dataRetention:${input.dataRetention.join(',')}`)} (selected retention). Assess whether these lifetimes extend beyond this site's CRQC planning anchor.`
      )
    }
  }

  if (input.cryptoAgility === 'hardcoded') {
    parts.push(
      'Your cryptographic implementations are hardcoded, which will significantly increase migration effort.'
    )
  }

  return parts.filter(Boolean).join(' ')
}

export function generateKeyFindings(
  input: AssessmentInput,
  algorithmMigrations: AlgorithmMigration[],
  complianceImpacts: ComplianceImpact[],
  hndlRiskWindow?: HNDLRiskWindow,
  tnflRiskWindow?: TNFLRiskWindow
): string[] {
  const findings: string[] = []
  const p = input.persona

  // 1. Overall risk posture
  const vulnCount = algorithmMigrations.filter((a) => a.quantumVulnerable).length
  if (input.currentCryptoUnknown) {
    findings.push(
      'Inventory your cryptography to determine which algorithms require transition review.'
    )
  } else if (vulnCount > 0) {
    if (p === 'executive') {
      findings.push(
        `Your organization relies on ${vulnCount} encryption method${vulnCount > 1 ? 's' : ''} that quantum computers will break — board-level migration planning should begin.`
      )
    } else if (p === 'developer') {
      findings.push(
        `${vulnCount} algorithm${vulnCount > 1 ? 's' : ''} in your dependency chain ${vulnCount > 1 ? 'are' : 'is'} quantum-vulnerable and need${vulnCount === 1 ? 's' : ''} replacement with NIST-standardized PQC alternatives.`
      )
    } else if (p === 'architect') {
      findings.push(
        `${vulnCount} quantum-vulnerable algorithm${vulnCount > 1 ? 's' : ''} span${vulnCount === 1 ? 's' : ''} your dependency graph — migration must be sequenced from trust roots (PKI/HSM) to leaf services.`
      )
    } else if (p === 'grc') {
      findings.push(
        `${vulnCount} quantum-vulnerable algorithm${vulnCount > 1 ? 's' : ''} need${vulnCount === 1 ? 's' : ''} a documented remediation record — each is a line item for the risk register, not just a technical count.`
      )
    } else {
      findings.push(
        `Your organization uses ${vulnCount} quantum-vulnerable algorithm${vulnCount > 1 ? 's' : ''} that ${vulnCount > 1 ? 'require' : 'requires'} migration to post-quantum alternatives.`
      )
    }
  }

  // 2. HNDL risk
  if (hndlRiskWindow?.isAtRisk) {
    const suffix = hndlRiskWindow.isEstimated ? ' (conservative estimate)' : ''
    if (p === 'executive') {
      findings.push(
        `Sensitive data remains exposed for ${hndlRiskWindow.riskWindowYears} years beyond the quantum horizon — adversaries may already be harvesting encrypted data for future decryption${suffix}.`
      )
    } else if (p === 'developer') {
      findings.push(
        `Data-at-rest encryption uses quantum-vulnerable algorithms with ${hndlRiskWindow.riskWindowYears} years of exposure beyond estimated CRQC arrival${suffix}.`
      )
    } else if (p === 'grc') {
      findings.push(
        `Record this as a documented risk: data retention extends ${hndlRiskWindow.riskWindowYears} years beyond ${deadlinePhrase(hndlRiskWindow)}${suffix} — it needs a named owner and a review date, not just a flag.`
      )
    } else {
      findings.push(
        `Harvest-Now-Decrypt-Later risk detected: your data retention period extends ${hndlRiskWindow.riskWindowYears} years beyond ${deadlinePhrase(hndlRiskWindow)}${suffix}.`
      )
    }
  }

  // 3. HNFL risk
  if (tnflRiskWindow?.isAtRisk && tnflRiskWindow.hasSigningAlgorithms) {
    findings.push(
      `Harvest-Now-Forge-Later risk: signing credentials may remain trusted past ${deadlinePhrase(tnflRiskWindow)}, exposing ${tnflRiskWindow.tnflRelevantUseCases.length} use case${tnflRiskWindow.tnflRelevantUseCases.length !== 1 ? 's' : ''} to forgery attacks.`
    )
  }

  // 4. Compliance urgency
  const urgentCompliance = complianceImpacts.filter(
    (c) => c.requiresPQC && c.deadline.match(/202[5-9]|203[0-2]/)
  )
  if (urgentCompliance.length > 0) {
    const names = urgentCompliance.map((c) => c.framework).join(', ')
    if (p === 'executive') {
      findings.push(
        `${urgentCompliance.length} selected source${urgentCompliance.length > 1 ? 's' : ''} (${names}) record${urgentCompliance.length === 1 ? 's' : ''} near-term PQC targets. Confirm scope before treating them as obligations or financial exposure.`
      )
    } else if (p === 'developer') {
      findings.push(
        `${urgentCompliance.length} selected source${urgentCompliance.length > 1 ? 's' : ''} (${names}) record${urgentCompliance.length === 1 ? 's' : ''} near-term PQC targets — verify scope and application-specific algorithm requirements.`
      )
    } else if (p === 'grc') {
      findings.push(
        `${urgentCompliance.length} selected source${urgentCompliance.length > 1 ? 's' : ''} (${names}) record${urgentCompliance.length === 1 ? 's' : ''} near-term PQC targets — verify applicability and authority before adding an obligation.`
      )
    } else {
      findings.push(
        `${urgentCompliance.length} selected source${urgentCompliance.length > 1 ? 's' : ''} (${names}) record${urgentCompliance.length === 1 ? 's' : ''} near-term PQC targets; verify which apply to you.`
      )
    }
  }

  // 5. Migration status
  if (input.migrationStatus === 'not-started') {
    if (p === 'executive') {
      findings.push(
        `Migration not yet started — early movers gain compliance advantages and spread costs over more budget cycles.`
      )
    } else if (p === 'developer') {
      findings.push(
        `No PQC migration started — begin with quick-win algorithm swaps in non-critical services to build experience.`
      )
    } else if (p === 'grc') {
      findings.push(
        `Migration has not started — record that finding plainly in the register; treatment planning should begin with a documented baseline, not an assumption of readiness.`
      )
    } else {
      findings.push(
        `PQC migration has not yet started. Beginning with a cryptographic inventory and pilot project would significantly reduce your risk exposure.`
      )
    }
  } else if (input.migrationStatus === 'planning') {
    if (p === 'executive') {
      findings.push(
        `Migration planning is underway — ensure budget and staffing are allocated for the first phase of implementation.`
      )
    } else if (p === 'grc') {
      findings.push(
        `Migration planning is underway but not yet evidenced — establish the record now so progress can be verified later, not asserted.`
      )
    } else {
      findings.push(
        `Migration planning is underway. Prioritize quantum-vulnerable algorithms in your highest-sensitivity systems to maximize risk reduction.`
      )
    }
  }

  return findings.slice(0, 5)
}
