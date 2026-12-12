// SPDX-License-Identifier: AGPL-3.0-only
import ReactGA from 'react-ga4'
import formatGaText from 'react-ga4/dist/format'
import { useHistoryStore } from '@/store/useHistoryStore'
import { usePersonaStore } from '@/store/usePersonaStore'
import { MODULE_CATALOG } from '@/components/PKILearning/moduleData'
import type { HistoryEventType } from '@/types/HistoryTypes'

// Helper to check if running on localhost
const isLocalhost = () => {
  const hostname = window.location.hostname
  return hostname === 'localhost' || hostname === '127.0.0.1'
}

// --- Page address privacy ---
//
// GA4 reads the full page address (page_location) and the referrer from the
// browser by default, including everything after a "?" or "#". Some pages put
// text a visitor typed there (the Leaders ?q=) or an encoded assessment result
// (/report?share=), and GA4's own site-search event reads ?q= as the search
// term. Only origin + path may reach GA, so both are set explicitly before any
// hit and refreshed whenever the path changes (query-only changes need no
// update, because the query is never sent).

let lastSafeLocation = ''

/** origin + path of an address; '' when it is empty or not a valid address. */
function toPathOnly(address: string): string {
  if (!address) return ''
  try {
    const url = new URL(address, window.location.origin)
    return url.origin + url.pathname
  } catch {
    return ''
  }
}

function syncSafeLocation() {
  const location = window.location.origin + window.location.pathname
  if (location === lastSafeLocation) return
  // The previous page is the referrer for a navigation inside the app; the
  // browser's own referrer (stripped the same way) only applies to the first.
  const referrer = lastSafeLocation || toPathOnly(document.referrer)
  ReactGA.set({ page_location: location, ...(referrer ? { page_referrer: referrer } : {}) })
  lastSafeLocation = location
}

// --- Cohort parameters ---
//
// persona and experience_level go on every event and page view as their own GA4 parameters,
// so GA4 can split any report by cohort (register both as event-scoped custom dimensions).
// They are read when the event is sent, so a mid-visit persona change is picked up at once,
// and they are left off until the visitor has picked a persona. They must travel with each
// event: parameters given to gtag('set') or a later gtag('config') are not attached to events.

function personaParams(): EventParams {
  try {
    const { selectedPersona, experienceLevel } = usePersonaStore.getState()
    return selectedPersona
      ? { persona: selectedPersona, experience_level: experienceLevel ?? 'unknown' }
      : {}
  } catch {
    // Store may not be initialized yet — the parameters are simply absent
    return {}
  }
}

// --- Internal traffic ---
//
// The maintainer's own visits would otherwise count as audience. Opening the site once with
// ?internal_traffic=on tags that browser traffic_type=internal until ?internal_traffic=off;
// GA4's internal-traffic data filter then keeps it out of reports. The flag is given to GA at
// start-up, as part of the tag's configuration, so it also covers the events GA4 sends by
// itself (scroll, session start). The query is only read here, never sent (page addresses are
// sent without their query).

const INTERNAL_TRAFFIC_KEY = 'pqc-internal-traffic'

function isInternalTraffic(): boolean {
  try {
    const flag = new URLSearchParams(window.location.search).get('internal_traffic')
    if (flag === 'on') window.localStorage.setItem(INTERNAL_TRAFFIC_KEY, '1')
    if (flag === 'off') window.localStorage.removeItem(INTERNAL_TRAFFIC_KEY)
    return window.localStorage.getItem(INTERNAL_TRAFFIC_KEY) === '1'
  } catch {
    // Storage blocked (private mode) — the visit is simply counted
    return false
  }
}

export const initGA = () => {
  const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID

  if (isLocalhost()) return

  if (measurementId) {
    // Disable GA4's automatic page_view on init — AnalyticsTracker fires the
    // first (and every) pageview on route change, so letting GA4 also auto-send
    // one double-counts the landing page.
    ReactGA.initialize(measurementId, {
      gtagOptions: {
        send_page_view: false,
        ...(isInternalTraffic() ? { traffic_type: 'internal' } : {}),
      },
    })
    syncSafeLocation()
  } else {
    console.warn('[Analytics] Google Analytics Measurement ID is missing.')
  }
}

export const logPageView = (path?: string) => {
  if (isLocalhost()) return

  const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID
  if (measurementId) {
    const page = path || window.location.pathname
    syncSafeLocation()
    ReactGA.send({
      hitType: 'pageview',
      page,
      ...personaParams(),
    })
  }
}

/** Extra GA4 event parameters (e.g. module_id, tool_id). Keep values low-cardinality. */
export type EventParams = Record<string, string | number | boolean | undefined>

/**
 * ReactGA.event() drops any field it does not know, so an event that carries extra
 * parameters goes through ReactGA.send(), which passes them on to GA4. send() skips the
 * title-casing and email redaction that event() applies, so format() is applied here to
 * keep the event, category and label names identical to the ones already in GA4.
 */
function sendEvent(category: string, action: string, label?: string, params?: EventParams) {
  const extra = Object.fromEntries(
    Object.entries({ ...personaParams(), ...params }).filter(([, v]) => v !== undefined)
  )
  if (Object.keys(extra).length === 0) {
    ReactGA.event({ category, action, label })
    return
  }
  if (!category || !action) return
  ReactGA.send({
    hitType: 'event',
    eventCategory: formatGaText(category),
    eventAction: formatGaText(action),
    ...(label ? { eventLabel: formatGaText(label) } : {}),
    ...extra,
  })
}

export const logEvent = (
  category: string,
  action: string,
  label?: string,
  params?: EventParams
) => {
  if (isLocalhost()) return

  const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID
  if (measurementId) {
    syncSafeLocation()
    sendEvent(category, action, label, params)
  }
}

// --- Persona dimension helper ---

/**
 * Appends persona + experience-level dimensions to a GA4 event label so every
 * event can be sliced by persona cohort in the GA4 dashboard.
 * Format: `${label}|p=<persona>|x=<experienceLevel>`
 * Reads the store non-reactively so it's safe to call outside React components.
 */
export function personaLabel(label?: string): string | undefined {
  try {
    const { selectedPersona, experienceLevel } = usePersonaStore.getState()
    if (!selectedPersona) return label
    const suffix = `p=${selectedPersona}|x=${experienceLevel ?? 'unknown'}`
    return label ? `${label}|${suffix}` : suffix
  } catch {
    return label
  }
}

// --- History event helper ---

function addHistoryEvent(
  type: HistoryEventType,
  title: string,
  opts?: { detail?: string; moduleId?: string; route?: string }
) {
  try {
    useHistoryStore.getState().addEvent({
      type,
      timestamp: Date.now(),
      title,
      ...opts,
    })
  } catch {
    // Store may not be initialized yet during SSR/test — silently skip
  }
}

function getModuleTitle(moduleId: string): string {
  return MODULE_CATALOG[moduleId]?.title ?? moduleId
}

// --- Simulation quality indicators (W7.5) ---
//
// These say what KIND of run happened, not how good the learner is. The old
// completion flag could not tell a narrated demonstration from a worked-through
// programme — both ended at "done" — which is the defect the whole evidence
// model exists to fix. Emitting them lets the same distinction be seen across
// users instead of only inside one run's debrief.
//
// Labels carry counts and coarse categories only, plus the persona dimensions
// every other event here already appends.

/** A step's evidence was recorded. `origin` distinguishes work from watching. */
export const logSimEvidenceRecorded = (phase: string, kind: string, origin: string) => {
  logEvent('Simulation', 'Evidence Recorded', personaLabel(`${phase}|${kind}|origin=${origin}`))
}

/**
 * Leaving for a resource failed to bring the learner back — a blocked in-embed
 * link, or a remembered resource this build can no longer resolve. This is a
 * product defect signal: the plan calls out "return-path failures" precisely
 * because a learner who cannot get back does not report it, they leave.
 */
export const logSimReturnPathFailure = (phase: string, reason: string) => {
  logEvent('Simulation', 'Return Path Failure', personaLabel(`${phase}|${reason}`))
}

/** End of a run: how it went, in the indicators' own compact form. */
export const logSimRunQuality = (label: string) => {
  logEvent('Simulation', 'Run Quality', personaLabel(label))
}

// Engagement event helpers for key user journeys

export const logModuleStart = (moduleId: string) => {
  logEvent('Learning', 'Module Start', personaLabel(moduleId), { module_id: moduleId })
  addHistoryEvent('module_started', `Started ${getModuleTitle(moduleId)}`, {
    moduleId,
    route: `/learn/${moduleId}`,
  })
}

export const logModuleComplete = (moduleId: string) => {
  logEvent('Learning', 'Module Complete', personaLabel(moduleId), { module_id: moduleId })
  addHistoryEvent('module_completed', `Completed ${getModuleTitle(moduleId)}`, {
    moduleId,
    route: `/learn/${moduleId}`,
  })
}

export const logStepComplete = (moduleId: string, stepIndex: number, workshopStep?: number) => {
  logEvent('Learning', 'Step Complete', personaLabel(`${moduleId}:step-${stepIndex}`), {
    module_id: moduleId,
  })
  const route =
    workshopStep !== undefined
      ? `/learn/${moduleId}?tab=workshop&step=${workshopStep}`
      : `/learn/${moduleId}`
  addHistoryEvent('step_completed', `Completed step in ${getModuleTitle(moduleId)}`, {
    detail: `Step ${stepIndex + 1}`,
    moduleId,
    route,
  })
}

export const logArtifactGenerated = (moduleId: string, artifactType: string) => {
  logEvent('Learning', 'Artifact Generated', personaLabel(`${moduleId}:${artifactType}`), {
    module_id: moduleId,
  })
  const typeMap: Record<string, HistoryEventType> = {
    key: 'artifact_key',
    certificate: 'artifact_cert',
    csr: 'artifact_csr',
    'executive-document': 'artifact_executive',
  }
  const isExecutive = artifactType === 'executive-document'
  addHistoryEvent(typeMap[artifactType] ?? 'artifact_key', `Generated ${artifactType}`, {
    moduleId,
    route: isExecutive ? `/learn/${moduleId}?tab=workshop` : '/openssl',
  })
}

export const logAlgorithmView = (algorithmName: string) => {
  logEvent('Algorithms', 'View Detail', personaLabel(algorithmName))
}

export const logComplianceSearch = (query: string) => {
  logEvent('Compliance', 'Search', personaLabel(sanitizeQuery(query)))
}

export const logComplianceFilter = (filterType: string, value: string) => {
  logEvent('Compliance', 'Filter', personaLabel(`${filterType}:${value}`))
}

export const logMigrateAction = (action: string, label?: string) => {
  logEvent('Migrate', action, personaLabel(label))
}

/** Typed text from the Migrate workbench asset search — scrubbed like every other query. */
export const logMigrateAssetSearch = (query: string) => {
  logMigrateAction('Search Assets', sanitizeQuery(query))
}

export const logLibrarySearch = (query: string) => {
  logEvent('Library', 'Search', sanitizeQuery(query))
}

export const logLeadersSearch = (query: string) => {
  logEvent('Leaders', 'Search', sanitizeQuery(query))
}

export const logTimelineFilterText = (text: string) => {
  logEvent('Timeline', 'Filter Text', sanitizeQuery(text))
}

export const logLibraryDownload = (fileName: string) => {
  logEvent('Library', 'Library Download', fileName)
}

export const logExternalLink = (category: string, url: string) => {
  logEvent(category, 'External Link', url)
}

// --- World, AI and Quantum pages ---
//
// Ids only: no titles, no addresses, nothing a visitor typed.

export const logWorldBuildingOpened = (buildingId: string) => {
  logEvent('World', 'Building Open', buildingId, { building_id: buildingId })
}

export const logWorldRoomOpened = (roomId: string) => {
  logEvent('World', 'Room Open', roomId, { room_id: roomId })
}

export const logWorldStoryOpened = (storyId: string) => {
  logEvent('World', 'Story Open', storyId, { story_id: storyId })
}

export const logWorldGlobeSiteOpened = (siteId: string, layer: string) => {
  logEvent('World', 'Globe Site Open', siteId, { site_id: siteId, site_layer: layer })
}

/** A reader follows the link to a document on the AI or Quantum page. */
export const logSourceOpened = (page: 'AI' | 'Quantum', referenceId: string, kind: string) => {
  logEvent(page, 'Source Open', referenceId, {
    reference_id: referenceId,
    reference_kind: kind,
  })
}

export const logAboutOutboundLink = (url: string) => {
  logEvent('About', 'Outbound Link', personaLabel(url))
}

export const logAboutNextStepCta = (destination: string) => {
  logEvent('About', 'Next Step CTA', personaLabel(destination))
}

// --- Patents tracking ---

export const logPatentView = (patentNumber: string) => {
  logEvent('Patents', 'View Detail', patentNumber)
}

export const logPatentSearch = (query: string) => {
  void query // Keep the caller API while deliberately excluding query content.
  // Record usage without transmitting the learner's search text.
  logEvent('Patents', 'Search')
}

export const logPatentFilter = (filterKey: string, value: string) => {
  logEvent('Patents', 'Filter', `${filterKey}:${value}`)
}

export const logPatentFilterClear = () => {
  logEvent('Patents', 'Filter Clear')
}

export const logPatentSort = (sortKey: string) => {
  logEvent('Patents', 'Sort', sortKey)
}

export const logPatentInsightsFilter = (filterType: string, value: string) => {
  logEvent('Patents', 'Insights Filter', `${filterType}:${value}`)
}

export const logPatentExport = (count: number) => {
  logEvent('Patents', 'Export CSV', String(count))
}

// --- FAQ tracking ---

export const logFaqSearch = (query: string) => {
  logEvent('FAQ', 'Search', sanitizeQuery(query))
}

export const logFaqExpand = (question: string) => {
  logEvent('FAQ', 'Expand', sanitizeQuery(question))
}

// --- Business Tools grid tracking ---

export const logBusinessToolsSearch = (query: string) => {
  logEvent('Business', 'Tools Search', sanitizeQuery(query))
}

export const logBusinessToolsFilter = (category: string | null) => {
  logEvent('Business', 'Tools Filter', category ?? 'All')
}

// --- Explore tracking ---

export const logExploreTileClick = (destination: string) => {
  logEvent('Explore', 'Tile Click', destination)
}

export const logExploreUnlock = () => {
  logEvent('Explore', 'Unlock Advanced')
}

// --- Report tracking ---

export const logReportViewed = (industry: string, riskLevel: string) => {
  logEvent('Report', 'Viewed', personaLabel(`${industry || 'unknown'}:${riskLevel}`))
}

export const logReportShareLinkOpened = () => {
  logEvent('Report', 'Share Link Opened', personaLabel())
}

export const logReportCta = (
  target:
    | 'start-assessment'
    | 'complete-assessment'
    | 'view-example'
    | 'next-simulation'
    | 'next-migrate'
    | 'next-business'
) => {
  logEvent('Report', 'CTA Click', personaLabel(target))
}

// Scrub PII (emails, URLs, IPv4 addresses, long key/hash-like tokens) before
// sending query strings to GA4. Every logger that takes text a visitor typed
// must go through this — never pass a typed string to logEvent directly.
function sanitizeQuery(q: string): string {
  return q
    .replace(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi, '[email]')
    .replace(/https?:\/\/\S+/gi, '[url]')
    .replace(/\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g, '[ip]')
    .replace(/[A-Za-z0-9+/_=-]{32,}/g, '[token]')
    .slice(0, 80)
}

// --- Chat tracking ---

export const logChatOpened = () => {
  logEvent('Chat', 'Opened')
}

/**
 * One answered Assistant question: the kind of answer shown, then the question scrubbed like every
 * other typed text. The Terms, the About page and the FAQ say this is recorded; change them together.
 */
export const logChatQuestion = (question: string, answerState: string) => {
  logEvent('Chat', 'Question', `${answerState} | ${sanitizeQuery(question)}`)
}

// --- Command Center tracking ---

export const logBusinessToolOpen = (toolId: string, toolName: string) => {
  logEvent('Business', 'Tool Open', `${toolId}:${toolName}`, { tool_id: toolId })
  addHistoryEvent('page_view', `Opened ${toolName}`, {
    route: `/business/tools/${toolId}`,
  })
}

export const logBusinessToolExport = (toolId: string, format: string) => {
  logEvent('Business', 'Tool Export', `${toolId}:${format}`, { tool_id: toolId })
}

// --- Streak tracking ---

/** Fired when a daily-visit streak lands exactly on one of the achievement
 *  catalog's thresholds (streak-3/7/14/30 in achievementCatalog.ts) — the
 *  streak only advances once per calendar day, so this fires at most once
 *  per threshold per user. */
export const logStreakMilestone = (days: number) => {
  logEvent('Consistency', 'Streak Milestone', String(days))
  addHistoryEvent('streak_milestone', `${days}-day learning streak`, {
    detail: `${days} days`,
  })
}

// --- Embed mode tracking ---

export const logEmbedSession = (
  vendorId: string,
  kid: string,
  presets: string[],
  isTest: boolean
) => {
  logEvent('Embed', 'Session Start', `${vendorId}:${presets.join('+')}|kid=${kid}|test=${isTest}`)
}

export const logEmbedError = (code: string, kid?: string) => {
  logEvent('Embed', 'Verification Error', kid ? `${code}|kid=${kid}` : code)
}

export const logEmbedRouteBlocked = (
  attempted: string,
  reason: 'route' | 'module' | 'tool' | 'difficulty'
) => {
  logEvent('Embed', 'Route Blocked', `${attempted}|reason=${reason}`)
}

export const logEmbedPolicyApplied = (
  vendorId: string,
  personas: string[],
  regions: string[],
  industries: string[]
) => {
  const parts = [`vendor=${vendorId}`]
  if (personas.length) parts.push(`personas=${personas.join(',')}`)
  if (regions.length) parts.push(`regions=${regions.join(',')}`)
  if (industries.length) parts.push(`industries=${industries.join(',')}`)
  logEvent('Embed', 'Policy Applied', parts.join('|'))
}

// --- Assessment wizard tracking ---

export const logAssessStart = () => {
  logEvent('Assessment', 'Start', personaLabel())
}

export const logAssessStep = (step: number, label: string) => {
  logEvent('Assessment', 'Step', personaLabel(`${step}:${label}`))
}

export const logAssessComplete = (personaResult: string) => {
  logEvent('Assessment', 'Complete', personaLabel(personaResult))
  // 'Complete' is a generic name other sections can share; this one is unique to the
  // assessment, so GA4 can count it as a key event.
  logEvent('Assessment', 'Assessment Complete', personaLabel(personaResult))
}

export const logAssessReset = () => {
  logEvent('Assessment', 'Reset', personaLabel())
}

// --- Persona / personalization tracking ---

export const logPersonaSelected = (
  persona: string,
  source: 'picker' | 'assessment' | 'embed' | 'switch'
) => {
  logEvent('Persona', 'Selected', `${persona}:${source}`)
}

export const logPersonaSwitchClicked = (source: 'nav' | 'landing-hero' | 'banner') => {
  logEvent('Persona', 'Switch Clicked', personaLabel(source))
}

export const logPreviewBannerShown = (route: string) => {
  logEvent('Preview Banner', 'Shown', personaLabel(route))
}

export const logPreviewBannerDismissed = (route: string) => {
  logEvent('Preview Banner', 'Dismissed', personaLabel(route))
}

// --- Role-home board tracking ---
//
// Added 2026-09-03 (home-scenarios remediation WS7.5/D10). Nothing recorded
// which of a role's six scenario chips a visitor picked, or which CTA they
// followed from a board — the only signal available for the 2026-09-03
// review was the `/?variant=` pageview itself (326 in 90 days, across all 30
// non-default boards, none over 8 users), with no way to tell which CTA a
// visitor took from which board. These two events are the minimum needed to
// answer that: whether the current 36-board shape earns its keep.

/** A visitor picked a different option from a role's chip row. */
export const logRoleBoardVariantSelected = (personaId: string, variantId: string) => {
  logEvent('Role Board', 'Variant Selected', personaLabel(`${personaId}/${variantId}`))
}

/**
 * A visitor followed a CTA or grid-card link off a role-home board.
 * `slot` is the CSV slot name (e.g. 'cta_primary_href', 'grid_card_href:2')
 * so a GA4 report can tell a primary CTA click from an argument-card click.
 */
export const logRoleBoardCtaClick = (
  personaId: string,
  variantId: string,
  slot: string,
  href: string
) => {
  logEvent('Role Board', 'CTA Click', personaLabel(`${personaId}/${variantId}/${slot} -> ${href}`))
}

export const logRegionSelected = (region: string) => {
  logEvent('Persona', 'Region', region)
}

export const logIndustrySelected = (industry: string) => {
  logEvent('Persona', 'Industry', industry)
}

// --- Learning module tab tracking ---

export const logModuleTabSwitch = (moduleId: string, tab: 'learn' | 'workshop' | string) => {
  logEvent('Learning', 'Tab Switch', personaLabel(`${moduleId}:${tab}`), { module_id: moduleId })
}

// --- Engagement event loggers (UX-GLOBAL-01) ---

export const logAchievementUnlocked = (achievementId: string, rarity?: string) => {
  logEvent(
    'Achievement',
    'Unlocked',
    personaLabel(rarity ? `${achievementId}:${rarity}` : achievementId)
  )
}

export const logBookmarkToggle = (section: string, id: string, action: 'add' | 'remove') => {
  logEvent('Bookmark', action === 'add' ? 'Added' : 'Removed', personaLabel(`${section}:${id}`))
}

export const logEndorsementGiven = (
  resourceType: string,
  resourceId: string,
  kind: 'endorse' | 'flag'
) => {
  logEvent(
    'Endorsement',
    kind === 'endorse' ? 'Endorsed' : 'Flagged',
    personaLabel(`${resourceType}:${resourceId}`)
  )
}

export const logQuizAnswer = (questionId: string, correct: boolean) => {
  logEvent('Quiz', correct ? 'Correct' : 'Incorrect', personaLabel(questionId))
}

export const logQuizSession = (correctCount: number, totalCount: number) => {
  logEvent('Quiz', 'Session Complete', personaLabel(`${correctCount}/${totalCount}`))
  addHistoryEvent('quiz_session', `Completed quiz: ${correctCount}/${totalCount} correct`, {
    detail: `${correctCount}/${totalCount} correct`,
    route: '/learn/quiz',
  })
}

/**
 * Simulation trap/warn pick (WS-16) — which Common-Failure a player fell for,
 * keyed by phase + the move's label. Where the hub's education is weakest shows
 * up as the most-frequent labels in the GA4 "Simulation / Trap Pick" report.
 */
export const logSimTrapPick = (phase: string, moveLabel: string) => {
  logEvent('Simulation', 'Trap Pick', personaLabel(`${phase}:${moveLabel}`))
}
