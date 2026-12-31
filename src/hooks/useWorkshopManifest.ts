// SPDX-License-Identifier: AGPL-3.0-only
import { useCallback, useEffect, useState } from 'react'
import {
  loadManifest,
  loadFlow,
  resolveFromManifest,
  findEntry,
  findAllCompatible,
  type WorkshopFlowManifest,
  type WorkshopFlowManifestEntry,
} from '@/services/workshopFlowLoader'
import { usePersonaStore, type ExperienceLevel } from '@/store/usePersonaStore'
import { useWorkshopStore } from '@/store/useWorkshopStore'
import type { ResolvedFlowContext, WorkshopFlow, WorkshopRegion } from '@/types/Workshop'
import type { PersonaId } from '@/data/learningPersonas'

interface UseWorkshopManifestResult {
  manifest: WorkshopFlowManifest | null
  isLoading: boolean
  error: Error | null
  /** The flow the user has chosen via Browse-all, or the auto-matched flow when no override. */
  activeEntry: WorkshopFlowManifestEntry | null
  /** Always the auto-matched entry — independent of any override. */
  matchedEntry: WorkshopFlowManifestEntry | null
  /**
   * Every manifest entry compatible with the persona context, sorted
   * most-specific first with the generic fallback last. Powers the
   * Recommended tab's inner per-flow tab bar.
   */
  compatibleEntries: WorkshopFlowManifestEntry[]
  /** Hydrated full flow JSON for the active entry. Null while loading. */
  activeFlow: WorkshopFlow | null
  flowLoading: boolean
  flowError: Error | null
  retryFlow: () => void
  /** Force-refetch the manifest (bypasses the session cache). */
  retry: () => void
}

/**
 * Loads the workshop manifest, resolves the matching flow for the active
 * persona context, and hydrates the chosen flow JSON. Honors a manual
 * override stored in `useWorkshopStore.flowOverrideId`.
 *
 * @param region Currently-picked region (from the prereq region picker).
 *               When null, no specific match runs and the generic fallback
 *               surfaces.
 */
export function useWorkshopManifest(region: WorkshopRegion | null): UseWorkshopManifestResult {
  const [manifest, setManifest] = useState<WorkshopFlowManifest | null>(null)
  const [hydrated, setHydrated] = useState<{
    file: string | null
    entryId: string | null
    status: 'idle' | 'ready' | 'error'
    requestKey: string | null
    flow: WorkshopFlow | null
    error: Error | null
  }>({ file: null, entryId: null, status: 'idle', requestKey: null, flow: null, error: null })
  const [flowRetryToken, setFlowRetryToken] = useState(0)
  const retryFlow = useCallback(() => setFlowRetryToken((token) => token + 1), [])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const role = usePersonaStore((s) => s.selectedPersona) as PersonaId | null
  const proficiency = usePersonaStore((s) => s.experienceLevel) as ExperienceLevel | null
  const industry = usePersonaStore((s) => s.selectedIndustry)
  const flowOverrideId = useWorkshopStore((s) => s.flowOverrideId)
  const mode = useWorkshopStore((s) => s.mode)
  const currentFlowId = useWorkshopStore((s) => s.currentFlowId)

  // Load the manifest on mount; `retryToken` re-runs with a forced refetch.
  const [retryToken, setRetryToken] = useState(0)
  useEffect(() => {
    let cancelled = false
    loadManifest(retryToken > 0)
      .then((m) => {
        if (cancelled) return
        setManifest(m)
        setError(null)
      })
      .catch((err: Error) => {
        if (cancelled) return
        setError(err)
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [retryToken])
  const retry = useCallback(() => {
    setIsLoading(true)
    setRetryToken((t) => t + 1)
  }, [])

  // Compute matched + active entries.
  const matchedEntry: WorkshopFlowManifestEntry | null =
    manifest && role && industry && region
      ? proficiency
        ? resolveFromManifest(manifest, {
            role,
            proficiency,
            industry,
            region,
          } as ResolvedFlowContext)
        : // A chosen role has no level beside it: its own workshop matches at any level.
          (findAllCompatible(manifest, { role, industry, region })[0] ?? null)
      : (manifest?.flows.find((f) => f.isGenericFallback) ?? null)

  const overrideEntry: WorkshopFlowManifestEntry | null =
    manifest && flowOverrideId ? findEntry(manifest, flowOverrideId) : null

  // While a workshop is running / paused / recording, pin the active entry to
  // the flow that was actually started. `flowOverrideId` is session-scoped
  // (not persisted), so after a reload the persona-matched flow could differ
  // from the running one — without this pin the player would silently swap
  // workshops and restart at step 1 with foreign completedStepIds.
  const runningEntry: WorkshopFlowManifestEntry | null =
    manifest && mode !== 'idle' && currentFlowId ? findEntry(manifest, currentFlowId) : null

  const activeEntry = runningEntry ?? overrideEntry ?? matchedEntry

  // Every flow whose `match` accepts the active persona context (loose match —
  // null persona facets are treated as wildcards). Most-specific first.
  const compatibleEntries: WorkshopFlowManifestEntry[] = manifest
    ? findAllCompatible(manifest, {
        role: role ?? undefined,
        proficiency: proficiency ?? undefined,
        industry: industry ?? undefined,
        region: region ?? undefined,
      })
    : []

  // Bind the result to the exact selection, not just the most recent response.
  // The derived view below suppresses the previous flow in the selection render,
  // before this effect runs; cancelled requests cannot replace a newer choice.
  const activeFile = activeEntry?.file ?? null
  const activeId = activeEntry?.id ?? null
  const requestKey = `${retryToken}:${flowRetryToken}`
  useEffect(() => {
    if (!activeFile || !activeId) return
    let cancelled = false
    loadFlow(activeFile, flowRetryToken > 0 || retryToken > 0)
      .then((flow) => {
        if (!flow || flow.id !== activeId)
          throw new Error('Selected workshop content does not match its catalog entry.')
        if (!cancelled)
          setHydrated({
            file: activeFile,
            entryId: activeId,
            status: 'ready',
            requestKey,
            flow,
            error: null,
          })
      })
      .catch((reason: unknown) => {
        if (!cancelled)
          setHydrated({
            file: activeFile,
            entryId: activeId,
            status: 'error',
            requestKey,
            flow: null,
            error:
              reason instanceof Error ? reason : new Error('Could not load the selected workshop.'),
          })
      })
    return () => {
      cancelled = true
    }
  }, [activeFile, activeId, flowRetryToken, retryToken, requestKey])
  const currentHydration =
    !isLoading &&
    hydrated.file === activeFile &&
    hydrated.entryId === activeId &&
    hydrated.requestKey === requestKey
      ? hydrated
      : null
  const activeFlow = currentHydration?.status === 'ready' ? currentHydration.flow : null
  const flowLoading = Boolean(activeFile && !currentHydration)
  const flowError = currentHydration?.error ?? null

  return {
    manifest,
    isLoading,
    error,
    activeEntry,
    matchedEntry,
    compatibleEntries,
    activeFlow,
    flowLoading,
    flowError,
    retryFlow,
    retry,
  }
}
