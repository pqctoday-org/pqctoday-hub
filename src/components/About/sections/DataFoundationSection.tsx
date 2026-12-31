// SPDX-License-Identifier: AGPL-3.0-only
import { useEffect, useState } from 'react'
import { Database } from 'lucide-react'
import { buildDataFoundation, totalModuleMinutes } from '../aboutData'
import { timelineData, timelineMetadata } from '@/data/timelineData'
import { countSovereignCountries } from '@/data/timelineCountries'
import { libraryData, libraryMetadata } from '@/data/libraryData'
import { complianceFrameworks, complianceMetadata } from '@/data/complianceData'
import { softwareData, softwareMetadata } from '@/data/migrateData'
import { isThreatScenario } from '@/data/threatRecordTypes'
import { threatsData, threatsMetadata } from '@/data/threatsData'
import { leadersData, leadersMetadata } from '@/data/leadersData'
import { quizQuestions } from '@/data/quizDataLoader'
import { trustedSources, sourcesMetadata } from '@/data/trustedSourcesData'
import { patentsData, patentsMetadata } from '@/data/patentsData'
import { loadPQCAlgorithmsData } from '@/data/pqcAlgorithmsData'
import { MODULE_CATALOG } from '@/components/PKILearning/moduleData'
import { BUSINESS_TOOLS } from '@/components/BusinessCenter/businessToolsRegistry'
import { vendors, vendorMetadata } from '@/data/vendorData'
import { vendorRoadmaps, vendorRoadmapMetadata } from '@/data/vendorRoadmapData'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { PROTOCOL_MATRIX } from '@/data/pqcProtocolMatrix'
import { glossaryTerms } from '@/data/glossaryData'
import { shownWorldSites, shownWorldRoutes, worldSources } from '@/data/worldSourcesData'
import { AI_DOCUMENTS } from '@/data/aiReferencesData'
import { QUANTUM_DOCUMENTS } from '@/data/quantumReferencesData'
import { formatDateStamp } from '@/lib/format'

// Excludes the synthetic 'quiz' entry — matches the count Landing already shows.
const MODULE_COUNT = Object.keys(MODULE_CATALOG).filter((k) => k !== 'quiz').length
const TIMELINE_EVENT_COUNT = timelineData.flatMap((c) => c.bodies.flatMap((b) => b.events)).length
// Sovereign countries only: blocs, bodies and territories are left out (see timelineCountries.ts).
const TIMELINE_COUNTRY_COUNT = countSovereignCountries(timelineData)
const TIMELINE_ORG_COUNT = new Set(
  timelineData.flatMap((c) => c.bodies.flatMap((b) => b.events.map((e) => e.orgName)))
).size
// Attack scenarios only, the records the Threats page lists and counts.
const ATTACK_SCENARIOS = threatsData.filter(isThreatScenario)
const THREAT_SECTOR_COUNT = new Set(ATTACK_SCENARIOS.map((t) => t.industry)).size
// A product can sit on several layers ("Hardware,Security Stack"); count each layer once.
const MIGRATE_LAYER_COUNT = new Set(
  softwareData.flatMap((p) =>
    p.infrastructureLayer
      .split(',')
      .map((l) => l.trim())
      .filter(Boolean)
  )
).size
const MODULE_MINUTES = totalModuleMinutes(
  Object.entries(MODULE_CATALOG)
    .filter(([k]) => k !== 'quiz')
    .map(([, m]) => m.duration)
)
const LANDSCAPE_USE_CASE_COUNT = loadIndustryLandscape().useCases.length
const LIBRARY_ORG_COUNT = new Set(
  libraryData.map((r) => r.authorsOrOrganization?.trim()).filter(Boolean)
).size

function latestCatalogueDate(): Date | null {
  const candidates = [
    timelineMetadata?.lastUpdate,
    libraryMetadata?.lastUpdate,
    complianceMetadata?.lastUpdate,
    softwareMetadata?.lastUpdate,
    threatsMetadata?.lastUpdate,
    leadersMetadata?.lastUpdate,
    sourcesMetadata?.lastUpdate,
    patentsMetadata?.lastUpdate,
    vendorMetadata?.lastUpdate,
    vendorRoadmapMetadata?.lastUpdate,
  ].filter((d): d is Date => d instanceof Date && !Number.isNaN(d.getTime()))
  if (candidates.length === 0) return null
  return candidates.reduce((latest, d) => (d > latest ? d : latest))
}

function formatLastUpdate(date: Date | null | undefined): string | null {
  if (!date) return null
  return formatDateStamp(date)
}

export function DataFoundationSection() {
  // Algorithm reference data loads async (CSV fetched at runtime); every
  // other dataset below is a synchronous top-level export already resolved
  // at module load, same as the rest of this app's data layer.
  const [algorithmCount, setAlgorithmCount] = useState<number | null>(null)

  useEffect(() => {
    loadPQCAlgorithmsData().then((data) => setAlgorithmCount(data.length))
  }, [])

  const dataFoundation = buildDataFoundation(
    {
      timeline: TIMELINE_EVENT_COUNT,
      library: libraryData.length,
      algorithms: algorithmCount !== null ? algorithmCount : '…',
      compliance: complianceFrameworks.length,
      migrate: softwareData.length,
      threats: ATTACK_SCENARIOS.length,
      leaders: leadersData.length,
      quiz: quizQuestions.length,
      sources: trustedSources.length,
      modules: MODULE_COUNT,
      patents: patentsData.length,
      vendors: vendors.length,
      roadmaps: vendorRoadmaps.length,
      landscape: LANDSCAPE_USE_CASE_COUNT,
      protocols: PROTOCOL_MATRIX.length,
      glossary: glossaryTerms.length,
      world: shownWorldSites.length,
      ai: AI_DOCUMENTS.length,
      quantum: QUANTUM_DOCUMENTS.length,
      tools: BUSINESS_TOOLS.length,
    },
    {
      timeline: `${TIMELINE_ORG_COUNT} orgs, ${TIMELINE_COUNTRY_COUNT} countries`,
      ...(LIBRARY_ORG_COUNT > 0
        ? { library: `${LIBRARY_ORG_COUNT.toLocaleString()} publishers & bodies` }
        : {}),
      threats: `${THREAT_SECTOR_COUNT} industry sectors`,
      migrate: `${MIGRATE_LAYER_COUNT} infrastructure layers`,
      world: `${shownWorldRoutes.length} routes, ${worldSources.length.toLocaleString()} sources`,
      ...(MODULE_MINUTES > 0
        ? { modules: `${MODULE_MINUTES.toLocaleString()}+ min of content` }
        : {}),
    }
  )

  const totalRecords = dataFoundation.reduce(
    (sum, row) => sum + (typeof row.records === 'number' ? row.records : 0),
    0
  )

  const latestUpdate = formatLastUpdate(latestCatalogueDate())

  return (
    <div className="glass-panel p-4 md:p-6">
      <div className="flex items-center gap-3 mb-2">
        <Database className="text-primary shrink-0" size={24} />
        <div>
          <h2 className="type-section-title text-heading">Platform Data</h2>
          <p className="text-xs text-muted-foreground">Curated datasets powering every page</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mt-4">
        {dataFoundation.map(({ dataset, records, sources }) => (
          <div
            key={dataset}
            className="p-3 rounded-2xl border border-border bg-muted/30 text-center"
          >
            <div className="type-stat text-heading">{records}</div>
            <div className="text-xs font-medium text-foreground mt-1">{dataset}</div>
            <div className="type-small sm:text-xs text-muted-foreground mt-0.5">{sources}</div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-baseline gap-2">
          <span className="type-stat text-heading">
            {totalRecords > 0 ? `${totalRecords.toLocaleString()}+` : '5,000+'}
          </span>
          <span className="text-sm text-muted-foreground">total curated records</span>
        </div>
        <span className="text-xs text-muted-foreground">
          {latestUpdate
            ? `Catalog data last updated ${latestUpdate}`
            : 'Catalog data freshness unavailable'}
        </span>
      </div>
    </div>
  )
}
