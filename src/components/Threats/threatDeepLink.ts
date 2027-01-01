// SPDX-License-Identifier: AGPL-3.0-only
/**
 * `?id=` deep-link helpers shared by the desktop dashboard and the mobile
 * screen (deep-link remediation PR 1, 2026-09-28).
 *
 * A linked threat can be hidden by the page's own scoping — an explicit or
 * store-derived industry pick, the persona-default industry scope, a saved
 * "show only my threats" toggle, or the criticality/class/search/tier filters
 * a link carried. The dialog opens over the list either way, so the row behind
 * it was silently missing. These helpers say WHICH filters exclude the threat,
 * so the page can widen exactly those (and offer Undo).
 */
import type { ThreatItem } from '@/data/threatsData'
import { threatMatchesClass, type ThreatClass } from './threatClassification'
import {
  criticalityMatches,
  matchesThreatChange,
  matchesThreatQuery,
  type ThreatChange,
} from './threatsUrlParams'
import { inThreatRecordView, type ThreatRecordView } from '@/data/threatRecordTypes'

export type ThreatExclusion =
  | 'industry'
  | 'persona-scope'
  | 'criticality'
  | 'class'
  | 'record-type'
  | 'q'
  | 'mine'
  | 'tier'
  | 'lens'
  | 'lens-inferred'
  | 'nice'
  | 'prof'
  | 'country'
  | 'change'

export interface ThreatScope {
  /** Explicit industries in effect (URL or picked); empty = none picked. */
  industries: readonly string[]
  /** The persona-default scope in effect (empty when inactive). */
  personaScope: readonly string[]
  criticality: string | null
  threatClass: string | null
  recordType?: ThreatRecordView | null
  query: string
  change?: ThreatChange | null
  /** "Show only my threats" is on and this is the bookmark list. */
  onlyMine?: readonly string[] | null
  /** Caller-evaluated filters that need page state (trust tier, protocol lens). */
  tierExcludes?: boolean
  lensExcludes?: boolean
  /** The protocol lens hides it only because the record does not name the protocol itself. */
  lensNeedsInferred?: boolean
  /** The NICE area / proficiency / geography lens pills, evaluated by the caller. */
  niceExcludes?: boolean
  profExcludes?: boolean
  countryExcludes?: boolean
}

/** Which active filters hide `threat`. Mirrors the dashboard's filter order. */
export function threatExclusions(threat: ThreatItem, scope: ThreatScope): ThreatExclusion[] {
  const out: ThreatExclusion[] = []
  if (scope.industries.length > 0) {
    if (!scope.industries.includes(threat.industry)) out.push('industry')
  } else if (scope.personaScope.length > 0 && !scope.personaScope.includes(threat.industry)) {
    out.push('persona-scope')
  }
  if (scope.lensExcludes) out.push('lens')
  else if (scope.lensNeedsInferred) out.push('lens-inferred')
  if (scope.criticality && !criticalityMatches(scope.criticality, threat.criticality))
    out.push('criticality')
  if (
    scope.threatClass &&
    scope.threatClass !== 'All' &&
    !threatMatchesClass(threat, scope.threatClass as ThreatClass)
  )
    out.push('class')
  if (scope.recordType && !inThreatRecordView(threat, scope.recordType)) out.push('record-type')
  if (scope.query.trim() && !matchesThreatQuery(threat, scope.query)) out.push('q')
  if (scope.onlyMine && !scope.onlyMine.includes(threat.threatId)) out.push('mine')
  if (scope.tierExcludes) out.push('tier')
  if (scope.niceExcludes) out.push('nice')
  if (scope.profExcludes) out.push('prof')
  if (scope.countryExcludes) out.push('country')
  if (!matchesThreatChange(threat, scope.change ?? null)) out.push('change')
  return out
}

const EXCLUSION_LABELS: Record<ThreatExclusion, string> = {
  industry: 'added its industry',
  'persona-scope': 'added its industry to your role’s default scope',
  criticality: 'cleared the criticality filter',
  class: 'cleared the threat-class filter',
  'record-type': 'switched to the list it belongs to',
  q: 'cleared the search',
  mine: 'turned off “My threats only” for this visit',
  tier: 'cleared the source trust filter',
  lens: 'cleared the protocol filter',
  'lens-inferred':
    'added the records that do not name the protocol but use an algorithm it also uses',
  nice: 'cleared the NICE area lens',
  prof: 'cleared the proficiency lens',
  country: 'cleared the geography lens',
  change: 'cleared the new or updated filter',
}

/** "Filters widened to show FIN-001: added its industry, cleared the search." */
export function threatWidenedMessage(threatId: string, exclusions: ThreatExclusion[]): string {
  // eslint-disable-next-line security/detect-object-injection -- closed union
  return `Filters widened to show ${threatId}: ${exclusions.map((e) => EXCLUSION_LABELS[e]).join(', ')}.`
}

/** Notice for an `?id=` that is neither published nor retired. */
export function threatNotFoundMessage(
  threatId: string,
  draftIndustries: ReadonlyMap<string, string>
): string {
  return draftIndustries.has(threatId)
    ? `Threat ${threatId} isn't published yet — it is awaiting a source document that states the quantum risk.`
    : `Threat "${threatId}" was not found. The link may be mistyped, or the entry was renamed.`
}

/**
 * Notice for a sector with no published threat yet — every one of its records
 * is drafted, awaiting a source document that states the quantum risk. A link
 * or pick naming it used to show the whole catalogue with no word of why.
 */
export function sectorAwaitingSourceMessage(sectors: readonly string[]): string {
  const its = sectors.length === 1 ? 'its' : 'their'
  return `No published threats for ${sectors.join(', ')} yet — ${its} records are awaiting a source document that states the quantum risk. Showing all industries; the Cross-Industry threats apply to every sector.`
}
