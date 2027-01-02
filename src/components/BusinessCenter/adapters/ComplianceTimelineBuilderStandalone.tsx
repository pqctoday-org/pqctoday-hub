// SPDX-License-Identifier: AGPL-3.0-only
import { useState, useMemo } from 'react'
import { Globe, Check, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  ComplianceTimelineBuilder,
  type ComplianceTimelineSavedInputs,
} from '@/components/PKILearning/modules/ComplianceStrategy/components/ComplianceTimelineBuilder'
import { restoreStringList } from '@/components/PKILearning/modules/ComplianceStrategy/components/compliancePlanAlignment'
import { JURISDICTIONS_LEGACY as JURISDICTIONS } from '@/data/jurisdictionsData'
import { useAssessmentSnapshot } from '@/hooks/assessment/useAssessmentSnapshot'
import { PreFilledBanner } from '@/components/BusinessCenter/widgets/PreFilledBanner'
import { ToolStartBar } from '@/components/BusinessCenter/widgets/ToolStartBar'
import { FacetPill, useToolUrlParamOrLocal, Expander } from '@/components/grammar'
import { useToolStartFrame } from '@/components/BusinessCenter/lib/toolSeedContext'
import { useComplianceSelectionStore } from '@/store/useComplianceSelectionStore'
import { complianceFrameworks } from '@/data/complianceData'
import { useBookmarkStore } from '@/store/useBookmarkStore'
import { useSavedArtifactInputs } from '@/hooks/useSavedArtifactInputs'

/**
 * Zero-prop wrapper around {@link ComplianceTimelineBuilder} for the Command
 * Center artifact drawer and /business/tools/:id route. Provides a compact
 * jurisdiction picker because the full {@link ComplianceTimelineBuilder}
 * requires a `selectedJurisdictions` prop that the workshop normally supplies
 * from its Step 1 JurisdictionMapper.
 */
function deriveJurisdictionIdsFromCountry(country: string | undefined): string[] {
  if (!country) return []
  const lc = country.toLowerCase()
  return JURISDICTIONS.filter((j) => j.countryNames.some((n) => n.toLowerCase() === lc)).map(
    (j) => j.id
  )
}

/** Cross-walk myFrameworks (compliance framework IDs the user starred on
 *  /compliance) to jurisdiction IDs by joining `framework.countries[]` against
 *  `JURISDICTION.countryNames[]`. Returns dedup'd jurisdiction ids. */
function deriveJurisdictionIdsFromFrameworks(myFrameworks: string[]): string[] {
  if (myFrameworks.length === 0) return []
  const frameworkSet = new Set(myFrameworks)
  const countries = new Set<string>()
  for (const fw of complianceFrameworks) {
    if (!frameworkSet.has(fw.id)) continue
    for (const c of fw.countries) countries.add(c.toLowerCase())
  }
  return JURISDICTIONS.filter((j) =>
    j.countryNames.some((n) => countries.has(n.toLowerCase()))
  ).map((j) => j.id)
}

/** Cross-walk myTimelineCountries (country names bookmarked on /timeline) to
 *  jurisdiction IDs by matching against `JURISDICTION.countryNames[]`. */
function deriveJurisdictionIdsFromTimelineCountries(countryNames: string[]): string[] {
  if (countryNames.length === 0) return []
  const countrySet = new Set(countryNames.map((n) => n.toLowerCase()))
  return JURISDICTIONS.filter((j) =>
    j.countryNames.some((n) => countrySet.has(n.toLowerCase()))
  ).map((j) => j.id)
}

function dedupe(...lists: string[][]): string[] {
  return Array.from(new Set(lists.flat()))
}

export function ComplianceTimelineBuilderStandalone() {
  const { input, result } = useAssessmentSnapshot()
  const myFrameworks = useComplianceSelectionStore((s) => s.myFrameworks)
  const toggleMyFramework = useComplianceSelectionStore((s) => s.toggleMyFramework)
  const myTimelineCountries = useBookmarkStore((s) => s.myTimelineCountries)
  // Restore the user's own last-saved jurisdiction picks (highest priority) so
  // this picker round-trips like the rest of the timeline's saved state.
  const savedTimelineInputs =
    useSavedArtifactInputs<ComplianceTimelineSavedInputs>('compliance-timeline')
  // `selectedJurisdictions` is present (even as `[]`) once anything has ever
  // been saved — check for that, not `.length > 0`, so a deliberately-cleared
  // selection is respected instead of being re-seeded from assessment data.
  const restoredJurisdictions = restoreStringList(savedTimelineInputs?.selectedJurisdictions)
  const hasSavedJurisdictions = restoredJurisdictions !== undefined
  const savedJurisdictionIds = (restoredJurisdictions ?? []).map((id) => (id === 'uk' ? 'gb' : id))
  const assessmentJurisdictionIds = deriveJurisdictionIdsFromCountry(input?.country)
  const myFrameworkJurisdictionIds = deriveJurisdictionIdsFromFrameworks(myFrameworks)
  const myTimelineJurisdictionIds = deriveJurisdictionIdsFromTimelineCountries(myTimelineCountries)
  const seedJurisdictionIds = hasSavedJurisdictions
    ? savedJurisdictionIds
    : dedupe(assessmentJurisdictionIds, myFrameworkJurisdictionIds, myTimelineJurisdictionIds)

  // The country filter is ?lens=<jurisdiction>,<jurisdiction> inside the Business tool frame; elsewhere the part keeps it.
  const routed = useToolStartFrame()
  const [lensParam, setLensParam] = useToolUrlParamOrLocal('lens', undefined, routed)
  const [ownJurisdictions, setOwnJurisdictions] = useState<string[]>(seedJurisdictionIds)
  const selectedJurisdictions =
    lensParam === null
      ? ownJurisdictions
      : lensParam.split(',').filter((id) => JURISDICTIONS.some((j) => j.id === id))
  const setSelectedJurisdictions = (ids: string[]) => {
    setOwnJurisdictions(ids)
    setLensParam(ids.length > 0 ? ids.join(',') : null)
  }
  const [seededFromAssessment, setSeededFromAssessment] = useState(
    !hasSavedJurisdictions && seedJurisdictionIds.length > 0
  )
  const [sampleSeedNonce, setSampleSeedNonce] = useState(0)

  // PQC-required frameworks the user selected, with deadlines, surfaced as a
  // hint above the jurisdiction picker — not auto-applied because frameworks
  // are not 1:1 with jurisdictions.
  const pqcImpacts = (result?.complianceImpacts ?? []).filter((c) => c.requiresPQC === true)

  /** Build a sources blurb describing what fed the pre-fill (country, my-frameworks, or both). */
  const seedSources: string[] = []
  if (assessmentJurisdictionIds.length > 0 && input?.country) {
    seedSources.push(`country (${input.country})`)
  }
  if (myFrameworkJurisdictionIds.length > 0) {
    seedSources.push(
      `${myFrameworks.length} framework${myFrameworks.length !== 1 ? 's' : ''} from /compliance`
    )
  }
  if (myTimelineJurisdictionIds.length > 0) {
    seedSources.push(
      `${myTimelineCountries.length} countr${myTimelineCountries.length !== 1 ? 'ies' : 'y'} from /timeline`
    )
  }

  const byRegion = useMemo(() => {
    const map = new Map<string, typeof JURISDICTIONS>()
    for (const j of JURISDICTIONS) {
      const list = map.get(j.region) ?? []
      list.push(j)
      map.set(j.region, list)
    }
    return Array.from(map.entries())
  }, [])

  const toggle = (id: string) =>
    setSelectedJurisdictions(
      selectedJurisdictions.includes(id)
        ? selectedJurisdictions.filter((x) => x !== id)
        : [...selectedJurisdictions, id]
    )

  return (
    <div className="space-y-6">
      <ToolStartBar
        loadSample={() => {
          setSelectedJurisdictions(['us', 'eu'])
          setSampleSeedNonce((n) => n + 1)
        }}
        seedFromAssessment={() => {
          setSelectedJurisdictions(
            dedupe(assessmentJurisdictionIds, myFrameworkJurisdictionIds, myTimelineJurisdictionIds)
          )
          setSeededFromAssessment(true)
        }}
      />
      {savedJurisdictionIds.length > 0 && (
        <PreFilledBanner
          sources={['your last saved timeline']}
          summary="Restored your jurisdiction picks from your last saved timeline."
        />
      )}

      {seededFromAssessment && (
        <PreFilledBanner
          sources={seedSources}
          summary={`${seedJurisdictionIds.length} jurisdiction${seedJurisdictionIds.length !== 1 ? 's' : ''} pre-selected from ${seedSources.join(' + ')}.${pqcImpacts.length > 0 ? ` ${pqcImpacts.length} PQC-required framework${pqcImpacts.length !== 1 ? 's' : ''} also identified.` : ''}`}
          onClear={() => {
            setSelectedJurisdictions([])
            setSeededFromAssessment(false)
          }}
        />
      )}

      {pqcImpacts.length > 0 && (
        <div className="rounded-2xl border border-border bg-card rounded-2xl p-3 border-l-4">
          <div className="text-xs font-semibold text-foreground mb-1.5">
            Frameworks requiring PQC (from your assessment)
          </div>
          <ul className="text-xs text-muted-foreground space-y-1">
            {pqcImpacts.map((c) => {
              const fwId = complianceFrameworks.find(
                (fw) => fw.label === c.framework || fw.id === c.framework
              )?.id
              const isMine = fwId ? myFrameworks.includes(fwId) : false
              return (
                <li key={c.framework} className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-foreground">{c.framework}</span>
                  {c.deadline && <span>— deadline: {c.deadline}</span>}
                  {/* A date alone does not say whether it BINDS. The catalog
                      already records deadline_kind; showing it stops a phased
                      or ongoing obligation reading like a hard cut-off.
                      (Audit 2026-08-10, W5.) */}
                  {(() => {
                    const kind = complianceFrameworks.find(
                      (fw) => fw.label === c.framework || fw.id === c.framework
                    )?.deadlineKind
                    if (!kind || kind === 'unknown') return null
                    const label: Record<string, string> = {
                      fixed: 'fixed date',
                      phased: 'phased',
                      ongoing: 'ongoing obligation',
                      none: 'no set date',
                    }
                    return (
                      <>
                        <span className="type-small px-1.5 py-0.5 rounded border border-border text-muted-foreground">
                          {label[kind] ?? kind}
                        </span>
                        <Expander compact title="What this means">
                          How this obligation's date behaves, per the compliance catalog
                        </Expander>
                      </>
                    )
                  })()}
                  {c.notes && <span className="text-muted-foreground/80">· {c.notes}</span>}
                  {fwId && (
                    <Button
                      variant={isMine ? 'secondary' : 'outline'}
                      size="sm"
                      className="h-6 px-2 type-small ml-auto"
                      aria-pressed={isMine}
                      onClick={() => toggleMyFramework(fwId)}
                      title={
                        isMine
                          ? `Remove ${c.framework} from My Frameworks`
                          : `Add ${c.framework} to My Frameworks (saves on /compliance)`
                      }
                    >
                      {isMine ? (
                        <Check size={11} className="mr-1" />
                      ) : (
                        <Plus size={11} className="mr-1" />
                      )}
                      {isMine ? 'Mine' : 'My Frameworks'}
                    </Button>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      )}

      <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Globe size={16} className="text-primary" />
          <h2 className="type-section-title">Select jurisdictions</h2>
          <span className="text-xs text-muted-foreground">
            ({selectedJurisdictions.length} selected)
          </span>
          {selectedJurisdictions.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="ml-auto"
              onClick={() => setSelectedJurisdictions([])}
            >
              Clear
            </Button>
          )}
        </div>
        <div className="space-y-3">
          {byRegion.map(([region, list]) => (
            <div key={region}>
              <div className="text-xs font-medium text-muted-foreground mb-1.5">{region}</div>
              <div className="flex flex-wrap gap-1.5">
                {list.map((j) => {
                  const active = selectedJurisdictions.includes(j.id)
                  return (
                    <FacetPill
                      key={j.id}
                      label={j.label}
                      pressed={active}
                      onToggle={() => toggle(j.id)}
                    />
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <ComplianceTimelineBuilder
        selectedJurisdictions={selectedJurisdictions}
        sampleSeedNonce={sampleSeedNonce}
      />
    </div>
  )
}

export default ComplianceTimelineBuilderStandalone
