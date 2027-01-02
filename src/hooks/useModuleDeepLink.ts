// SPDX-License-Identifier: AGPL-3.0-only
import { useEffect, useRef } from 'react'
import { logModuleTabSwitch } from '@/utils/analytics'
import { useEmbeddedLearn } from '@/components/PKILearning/embeddedLearnContext'
import { REORDERED_WORKSHOP_STEPS } from '@/components/PKILearning/manifest/moduleRedirects'
import { moduleTabFromParam, moduleTabSlug } from '@/components/PKILearning/manifest/moduleTabs'

/**
 * Decides the opening tab when the URL does not carry an explicit `?tab=`.
 * Shared by both reading (`getModuleDeepLink`) and writing (`useSyncDeepLink`)
 * so Back/Forward and shared links always agree:
 * - `?section=` implies Learn (existing section links omit `?tab=`)
 * - a valid `?step=` or `?flow=` implies Workshop
 * - otherwise falls back to `fallback` (`'visual'`).
 */
export function resolveDefaultModuleTab(params: URLSearchParams, fallback = 'visual'): string {
  if (params.get('section')) return 'learn'
  const stepParam = params.get('step')
  if (stepParam !== null) {
    const parsed = parseInt(stepParam, 10)
    if (!Number.isNaN(parsed) && parsed >= 0) return 'workshop'
  }
  if (params.get('flow')) return 'workshop'
  return fallback
}

/**
 * Parses ?tab= and ?step= from the current URL for module deep-linking.
 * Called inside useState initializers — runs once per mount.
 */
export function getModuleDeepLink(
  opts: {
    validTabs?: string[]
    maxStep?: number
    defaultTab?: string
  } = {}
): {
  initialTab: string
  initialStep: number
  initialFlow: string | null
  /** true when the URL names a valid step (`?step=N`), so step 0 can be told from no step */
  stepGiven: boolean
} {
  const {
    validTabs = ['visual', 'learn', 'qa', 'workshop', 'exercises', 'references', 'tools'],
    maxStep,
    defaultTab,
  } = opts
  const params = new URLSearchParams(window.location.search)

  const resolvedDefault =
    defaultTab !== undefined ? defaultTab : resolveDefaultModuleTab(params, 'visual')

  // The address names a tab by the slug of its label (`tools-products`); the older value (`tools`)
  // still works. Either way the module gets the tab's value.
  const tabParam = params.get('tab')
  const tabValue = moduleTabFromParam(tabParam) ?? tabParam
  const initialTab =
    tabValue && validTabs.includes(tabValue)
      ? tabValue
      : validTabs.includes(resolvedDefault)
        ? resolvedDefault
        : (validTabs[0] ?? 'visual')

  const stepParam = params.get('step')
  let initialStep = 0
  let stepGiven = false
  if (stepParam !== null) {
    const parsed = parseInt(stepParam, 10)
    if (!Number.isNaN(parsed) && parsed >= 0) {
      stepGiven = true
      initialStep = maxStep !== undefined ? Math.min(parsed, maxStep) : parsed
    }
  }

  const flowParam = params.get('flow')

  return { initialTab, initialStep, initialFlow: flowParam, stepGiven }
}

/**
 * Keeps URL search params (?tab=, ?step=, ?flow=) in sync with module navigation state.
 * Opening another tab adds a history entry (Back returns to the tab before); every other change
 * replaces the entry. No-op when the module is embedded in the simulation (writing to
 * window.location would corrupt the sim URL).
 */
export function useSyncDeepLink(
  tab: string,
  step: number,
  flow?: string | null,
  defaultTab = 'visual'
) {
  const isEmbed = useEmbeddedLearn()
  const isMounted = useRef(false)
  const previousTab = useRef(tab)

  useEffect(() => {
    if (isEmbed) return
    const url = new URL(window.location.href)
    const tabChanged = isMounted.current && previousTab.current !== tab
    previousTab.current = tab

    if (step > 0) {
      url.searchParams.set('step', String(step))
    } else {
      url.searchParams.delete('step')
    }

    // A module whose workshop steps were reordered marks the numbering its links use, so an
    // old link (no `sv`) can be told from a current one (see REORDERED_WORKSHOP_STEPS).
    const pathParts = window.location.pathname.split('/')
    const learnAt = pathParts.indexOf('learn')
    const reordered = REORDERED_WORKSHOP_STEPS.get(
      learnAt !== -1 ? (pathParts[learnAt + 1] ?? '') : ''
    )
    if (reordered && tab === 'workshop' && step > 0) {
      url.searchParams.set('sv', reordered.version)
    } else {
      url.searchParams.delete('sv')
    }

    if (flow) {
      url.searchParams.set('flow', flow)
    } else {
      url.searchParams.delete('flow')
    }

    const effectiveDefault = resolveDefaultModuleTab(url.searchParams, defaultTab)
    if (tab !== effectiveDefault) {
      url.searchParams.set('tab', moduleTabSlug(tab))
    } else {
      url.searchParams.delete('tab')
    }

    // A tab change adds an entry unless the address already says so (Back and Forward set the tab
    // from the address, and the address then matches). An address that already matches is left
    // alone: rewriting it while the page opens could cancel a Back pressed at that moment.
    if (url.toString() !== window.location.href) {
      if (tabChanged) window.history.pushState(window.history.state, '', url.toString())
      else window.history.replaceState(window.history.state, '', url.toString())
    }

    // Track tab switches — skip the initial mount (deep-link or default)
    if (isMounted.current) {
      const segments = window.location.pathname.split('/')
      // pathname: /learn/<moduleId>/... or /embed/learn/<moduleId>/...
      const learnIdx = segments.indexOf('learn')
      const moduleId = learnIdx !== -1 ? (segments[learnIdx + 1] ?? '') : ''
      if (moduleId) logModuleTabSwitch(moduleId, tab)
    } else {
      isMounted.current = true
    }
  }, [tab, step, flow, defaultTab, isEmbed])
}
