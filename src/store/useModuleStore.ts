// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-object-injection */
import { executiveDocumentKey } from '@/services/storage/executiveDocumentScope'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { guardedJSONStorage } from './guardedStorage'
import type { LearningProgress, ExecutiveDocument } from '../services/storage/types'
import {
  logModuleStart,
  logModuleComplete,
  logStepComplete,
  logArtifactGenerated,
} from '../utils/analytics'
import { LEARN_SECTIONS, WORKSHOP_STEPS } from '../components/PKILearning/moduleData'
import {
  applyContentMoves,
  applyModuleRenames,
  markCompletedLessonsRead,
  reconcileMovedContentStatus,
} from '../components/PKILearning/manifest/contentVersion'
import { MANIFEST_BY_ID } from '../components/PKILearning/manifest/registry'
import {
  requiredLearnSectionIds,
  requiredWorkshopStepIds,
  type ScopeManifest,
} from '../components/PKILearning/manifest/learnPathScope'

const MODULE_STORE_VERSION = 21

/**
 * A section the page has just marked read on its own (the reader dwelt on it) can be ticked a moment
 * before the screen shows it, most of all on a slow device. A reader who clicks the still-empty box in
 * that moment means "read", so a click within this window keeps the tick instead of taking it back.
 * Kept in memory only: it is about the last second on screen, not about saved progress.
 */
export const UNTICK_GRACE_MS = 1000
const recentAutoReads = new Map<string, number>()
const readKey = (moduleId: string, sectionId: string) => `${moduleId}\u0000${sectionId}`
const KPI_HISTORY_CAP = 30

// Ephemeral session tracker — NOT in Zustand state, intentionally non-persisted.
// Set when a module mounts, cleared when it unmounts or the page unloads.
let _activeSession: { moduleId: string; startTime: number } | null = null

/**
 * The manifest slice the learn-path scope rules read. Every module with learn
 * sections or workshop steps has a manifest today; the LEARN_SECTIONS /
 * WORKSHOP_STEPS fallback only matters for ids with no manifest (tests,
 * synthetic ids), where it reproduces the pre-path behaviour exactly.
 */
const scopeFor = (moduleId: string): ScopeManifest =>
  MANIFEST_BY_ID[moduleId] ?? {
    learnSections: LEARN_SECTIONS[moduleId],
    workshopSteps: WORKSHOP_STEPS[moduleId],
  }

/**
 * Sections that must be checked for `moduleId` to count as complete.
 *
 * Default is every non-optional section, which is what every module did before
 * learn paths existed and what every module without `learnPaths` still does.
 * When the module declares paths AND the learner has picked one, only that
 * path's sections are required — a banking learner shouldn't be held to POS
 * key injection to finish the Financial Services module. Sections marked
 * `optional` (reference material) are never required.
 *
 * Falls back to all sections if the stored path id no longer exists (a path
 * renamed or removed between releases), so stale progress degrades to the
 * old, stricter behaviour rather than silently marking a module complete.
 * The rules live in manifest/learnPathScope.ts.
 */
const requiredSectionIds = (moduleId: string, activePathId?: string): string[] =>
  requiredLearnSectionIds(scopeFor(moduleId), activePathId)

/** Workshop steps that must be completed — the same path/optional rules. */
const requiredStepIds = (moduleId: string, activePathId?: string): string[] =>
  requiredWorkshopStepIds(scopeFor(moduleId), activePathId)

interface ModuleState extends LearningProgress {
  // Actions
  updateModuleProgress: (
    moduleId: string,
    updates: Partial<LearningProgress['modules'][string]>
  ) => void
  markStepComplete: (moduleId: string, stepId: string, workshopStep?: number) => void
  toggleLearnSection: (moduleId: string, sectionId: string) => void
  markLearnSectionRead: (moduleId: string, sectionId: string) => void
  markAllLearnSectionsComplete: (moduleId: string) => void
  setActiveLearnPath: (moduleId: string, pathId: string) => void
  loadProgress: (progress: LearningProgress) => void
  resetProgress: () => void
  resetModuleProgress: (moduleId: string) => void
  getFullProgress: () => LearningProgress
  addKey: (key: LearningProgress['artifacts']['keys'][0]) => void
  addCertificate: (cert: LearningProgress['artifacts']['certificates'][0]) => void
  addCSR: (csr: LearningProgress['artifacts']['csrs'][0]) => void
  addExecutiveDocument: (doc: ExecutiveDocument) => void
  updateExecutiveDocument: (id: string, updates: Partial<Omit<ExecutiveDocument, 'id'>>) => void
  deleteExecutiveDocument: (id: string) => void
  mergeCorrectQuestionIds: (ids: string[]) => void
  pushRiskScoreSnapshot: (score: number) => void
  trackDailyVisit: () => void
  dismissCheckpointScoringNotice: () => void
}

/**
 * The two Skills & Team workshop steps (Crypto Champion Roster, Team Sizing
 * Calculator) both used to save `skills-team-structure::skills-team-plan`, and
 * `addExecutiveDocument` keys on `moduleId::type` — so whichever one saved last
 * silently replaced the other's draft. They now own distinct types; this maps a
 * document a user already holds back onto the step that wrote it.
 *
 * Signals, most reliable first. Both shapes exist in the wild: drafts written
 * after the WS6 follow-up carry an `__artifactScope` stamp, earlier ones carry
 * no `inputs` at all. A document matching NO signal is deliberately left as
 * `skills-team-plan` — still a live type, still rendered — rather than dropped
 * or guessed at.
 */
function classifySkillsTeamArtifact(doc: {
  id?: unknown
  title?: unknown
  data?: unknown
  inputs?: unknown
}): 'crypto-champion-roster' | 'team-sizing-plan' | undefined {
  const inputs =
    typeof doc.inputs === 'object' && doc.inputs !== null
      ? (doc.inputs as Record<string, unknown>)
      : undefined

  // 1. The scope stamp the WS6 workaround wrote onto `inputs`.
  const scope = typeof inputs?.__artifactScope === 'string' ? inputs.__artifactScope : undefined
  if (scope === 'skills-team-crypto-champions') return 'crypto-champion-roster'
  if (scope === 'skills-team-sizing') return 'team-sizing-plan'

  // 2. The document id prefix — unchanged since either component was written.
  const id = typeof doc.id === 'string' ? doc.id : ''
  if (id.startsWith('champions-')) return 'crypto-champion-roster'
  if (id.startsWith('skills-team-')) return 'team-sizing-plan'

  // 3. The generated title (a user CAN rename a card, hence not first).
  const title = typeof doc.title === 'string' ? doc.title.trim() : ''
  if (title === 'Crypto Champion Program Roster') return 'crypto-champion-roster'
  if (title === 'PQC Team Sizing Plan') return 'team-sizing-plan'

  // 4. The saved form shape, then the exported markdown heading.
  if (inputs && typeof inputs.rows === 'object' && inputs.rows !== null) {
    return 'crypto-champion-roster'
  }
  if (inputs && (typeof inputs.instances === 'number' || typeof inputs.phase === 'string')) {
    return 'team-sizing-plan'
  }
  const data = typeof doc.data === 'string' ? doc.data.trimStart() : ''
  if (data.startsWith('# Crypto Champion Program Roster')) return 'crypto-champion-roster'
  if (data.startsWith('# PQC Team Sizing Plan')) return 'team-sizing-plan'

  return undefined
}

const INITIAL_STATE: LearningProgress = {
  version: '1.0.0',
  timestamp: Date.now(),
  modules: {
    'module-1': {
      status: 'not-started',
      lastVisited: Date.now(),
      timeSpent: 0,
      completedSteps: [],
      quizScores: {},
    },
  },
  artifacts: {
    keys: [],
    certificates: [],
    csrs: [],
  },
  ejbcaConnections: {},
  preferences: {
    theme: 'dark',
    defaultKeyType: 'RSA',
    autoSave: true,
  },
  notes: {},
  sessionTracking: undefined,
  quizMastery: { correctQuestionIds: [] },
  // New stores start under the current (score-aware) checkpoint rule — there is no
  // prior rule to notify them about, unlike stores migrated from an earlier version.
  checkpointScoringNoticeSeen: true,
}

/**
 * Major number of the persisted data-version string ("14.0.0" → 14) — the input
 * the migrate ladder expects. The data-version major tracks MODULE_STORE_VERSION
 * (each migrate step sets `state.version = '<N>.0.0'`). Absent/unparseable → 0,
 * so a very old or unversioned file runs the full ladder.
 */
function parseDataVersion(v: unknown): number {
  if (typeof v === 'number') return v
  if (typeof v === 'string') {
    const major = parseInt(v.split('.')[0], 10)
    return Number.isNaN(major) ? 0 : major
  }
  return 0
}

export const useModuleStore = create<ModuleState>()(
  persist(
    (set, get) => ({
      ...INITIAL_STATE,

      updateModuleProgress: (moduleId, updates) =>
        set((state) => {
          // Detect module mount: status='in-progress' set without a timeSpent update.
          // Every module calls updateModuleProgress(id, { status: 'in-progress', lastVisited })
          // on mount — this is the reliable signal to start a session.
          if (updates.status === 'in-progress' && updates.timeSpent === undefined) {
            _activeSession = { moduleId, startTime: Date.now() }
          }
          // Detect unmount time-save: timeSpent present means cleanup fired → session over.
          if (updates.timeSpent !== undefined) {
            _activeSession = null
          }

          const currentModule = state.modules[moduleId] || {
            status: 'in-progress',
            lastVisited: Date.now(),
            timeSpent: 0,
            completedSteps: [],
            quizScores: {},
          }

          if (!state.modules[moduleId] || currentModule.status === 'not-started') {
            logModuleStart(moduleId)
          }

          if (updates.status === 'completed' && currentModule.status !== 'completed') {
            logModuleComplete(moduleId)
          }

          // A module mount fires updateModuleProgress({ status: 'in-progress',
          // lastVisited }) with no completedSteps/timeSpent. Don't let that mount
          // signal downgrade an already-completed module on revisit (which would
          // reset the catalog badge, belt/awareness score, journey progress and the
          // completion handoff). Only an explicit Reset — which also clears
          // completedSteps — is allowed to take a completed module back to in-progress.
          const isMountSignal =
            updates.status === 'in-progress' &&
            updates.completedSteps === undefined &&
            updates.timeSpent === undefined
          const guardedUpdates =
            isMountSignal && currentModule.status === 'completed'
              ? { ...updates, status: 'completed' as const }
              : updates

          return {
            modules: {
              ...state.modules,
              [moduleId]: {
                ...currentModule,
                ...guardedUpdates,
                lastVisited: Date.now(),
              },
            },
            timestamp: Date.now(),
          }
        }),

      markStepComplete: (moduleId, stepId, workshopStep?) =>
        set((state) => {
          const module = state.modules[moduleId]
          if (module && !module.completedSteps.includes(stepId)) {
            logStepComplete(moduleId, module.completedSteps.length, workshopStep)
            const completedSteps = [...module.completedSteps, stepId]
            // Auto-flip status to 'completed' when every required workshop step
            // for this module has been marked. The set membership check guards
            // against unrelated step ids (e.g. learn-tab ids that share this action).
            // "Required" = the steps on the learner's active path, minus optional
            // reference steps; for a module with no path tags and no optional
            // steps that is every WORKSHOP_STEPS entry, as before.
            const workshopStepIds = requiredStepIds(moduleId, module.activeLearnPath)
            const allWorkshopDone =
              workshopStepIds.length > 0 &&
              workshopStepIds.every((id) => completedSteps.includes(id))
            const nextStatus =
              allWorkshopDone && module.status !== 'completed' ? 'completed' : module.status
            if (allWorkshopDone && module.status !== 'completed') {
              logModuleComplete(moduleId)
            }
            return {
              modules: {
                ...state.modules,
                [moduleId]: {
                  ...module,
                  completedSteps,
                  status: nextStatus,
                },
              },
              timestamp: Date.now(),
            }
          }
          return state
        }),

      toggleLearnSection: (moduleId, sectionId) =>
        set((state) => {
          const module = state.modules[moduleId] || {
            status: 'in-progress' as const,
            lastVisited: Date.now(),
            timeSpent: 0,
            completedSteps: [],
            quizScores: {},
            learnSectionChecks: {},
          }

          // Start module if not yet started
          if (!state.modules[moduleId] || module.status === 'not-started') {
            logModuleStart(moduleId)
          }

          const currentChecks = module.learnSectionChecks ?? {}
          const readAt = recentAutoReads.get(readKey(moduleId, sectionId))
          if (
            currentChecks[sectionId] &&
            readAt !== undefined &&
            Date.now() - readAt < UNTICK_GRACE_MS
          ) {
            return state
          }
          recentAutoReads.delete(readKey(moduleId, sectionId))
          const nowChecked = !currentChecks[sectionId]
          const updatedChecks = { ...currentChecks, [sectionId]: nowChecked }

          // Determine if all sections are now checked
          const required = requiredSectionIds(moduleId, module.activeLearnPath)
          const allChecked = required.length > 0 && required.every((id) => updatedChecks[id])

          let newStatus = module.status
          if (allChecked && module.status !== 'completed') {
            newStatus = 'completed'
            logModuleComplete(moduleId)
          } else if (!allChecked && module.status === 'completed') {
            newStatus = 'in-progress'
          } else if (module.status === 'not-started') {
            newStatus = 'in-progress'
          }

          return {
            modules: {
              ...state.modules,
              [moduleId]: {
                ...module,
                status: newStatus,
                lastVisited: Date.now(),
                learnSectionChecks: updatedChecks,
              },
            },
            timestamp: Date.now(),
          }
        }),

      markLearnSectionRead: (moduleId, sectionId) =>
        set((state) => {
          const existing = state.modules[moduleId]
          const currentChecks = existing?.learnSectionChecks ?? {}
          if (currentChecks[sectionId]) return state
          const module = existing || {
            status: 'in-progress' as const,
            lastVisited: Date.now(),
            timeSpent: 0,
            completedSteps: [],
            quizScores: {},
            learnSectionChecks: {},
          }
          if (!existing || module.status === 'not-started') {
            logModuleStart(moduleId)
          }
          const updatedChecks = { ...currentChecks, [sectionId]: true }
          recentAutoReads.set(readKey(moduleId, sectionId), Date.now())
          const required = requiredSectionIds(moduleId, module.activeLearnPath)
          const allChecked = required.length > 0 && required.every((id) => updatedChecks[id])
          let newStatus = module.status
          if (allChecked && module.status !== 'completed') {
            newStatus = 'completed'
            logModuleComplete(moduleId)
          } else if (module.status === 'not-started') {
            newStatus = 'in-progress'
          }
          return {
            modules: {
              ...state.modules,
              [moduleId]: {
                ...module,
                status: newStatus,
                lastVisited: Date.now(),
                learnSectionChecks: updatedChecks,
              },
            },
            timestamp: Date.now(),
          }
        }),

      /**
       * Record which LearnPath the learner is following. Set from the `?path=`
       * the Industry Landscape adds to its link; harmless for modules that
       * declare no paths, since requiredSectionIds() falls back to all
       * sections when the id resolves to nothing.
       */
      setActiveLearnPath: (moduleId, pathId) =>
        set((state) => {
          const existing = state.modules[moduleId]
          if (existing?.activeLearnPath === pathId) return state
          const module = existing || {
            status: 'in-progress' as const,
            lastVisited: Date.now(),
            timeSpent: 0,
            completedSteps: [],
            quizScores: {},
            learnSectionChecks: {},
          }
          return {
            modules: {
              ...state.modules,
              [moduleId]: { ...module, activeLearnPath: pathId, lastVisited: Date.now() },
            },
            timestamp: Date.now(),
          }
        }),

      markAllLearnSectionsComplete: (moduleId) =>
        set((state) => {
          const sections = LEARN_SECTIONS[moduleId] ?? []
          if (sections.length === 0) return state
          const module = state.modules[moduleId] || {
            status: 'in-progress' as const,
            lastVisited: Date.now(),
            timeSpent: 0,
            completedSteps: [],
            quizScores: {},
            learnSectionChecks: {},
          }
          if (!state.modules[moduleId] || module.status === 'not-started') {
            logModuleStart(moduleId)
          }
          if (module.status !== 'completed') {
            logModuleComplete(moduleId)
          }
          const allChecks: Record<string, boolean> = {}
          sections.forEach((s) => {
            allChecks[s.id] = true
          })
          return {
            modules: {
              ...state.modules,
              [moduleId]: {
                ...module,
                status: 'completed',
                lastVisited: Date.now(),
                learnSectionChecks: allChecks,
              },
            },
            timestamp: Date.now(),
          }
        }),

      addKey: (key) => {
        logArtifactGenerated('learning', 'key')
        set((state) => ({
          artifacts: {
            ...state.artifacts,
            keys: [...state.artifacts.keys, key],
          },
          timestamp: Date.now(),
        }))
      },

      addCertificate: (cert) => {
        logArtifactGenerated('learning', 'certificate')
        set((state) => ({
          artifacts: {
            ...state.artifacts,
            certificates: [...state.artifacts.certificates, cert],
          },
          timestamp: Date.now(),
        }))
      },

      addCSR: (csr) => {
        logArtifactGenerated('learning', 'csr')
        set((state) => ({
          artifacts: {
            ...state.artifacts,
            csrs: [...state.artifacts.csrs, csr],
          },
          timestamp: Date.now(),
        }))
      },

      addExecutiveDocument: (doc) => {
        logArtifactGenerated('learning', 'executive-document')
        set((state) => {
          const existing = state.artifacts.executiveDocuments ?? []
          // Replace only the same module, document type and worksheet scope.
          // Preserve stable identity (`id`, `createdAt`), approval metadata, and a
          // coalesced revision trail so ArtifactDrawer live views/actions stay valid
          // and rapid autosaves do not flood `revisions[]`. Editing approved content
          // resets approvalStatus to 'draft' (AGENTS.md traceable-revision rule).
          const key = executiveDocumentKey(doc)
          const idx = existing.findIndex((d) => executiveDocumentKey(d) === key)
          const now = Date.now()
          const updated =
            idx >= 0
              ? existing.map((prev, i) => {
                  if (i !== idx) return prev
                  const contentChanged = prev.data !== doc.data
                  const priorRevisions = prev.revisions ?? []
                  const lastRevAt =
                    priorRevisions.length > 0
                      ? priorRevisions[priorRevisions.length - 1].updatedAt
                      : (prev.updatedAt ?? prev.createdAt)
                  const shouldAppendRevision = contentChanged && now - lastRevAt >= 60_000
                  const nextApprovalStatus =
                    doc.approvalStatus ??
                    (contentChanged && prev.approvalStatus === 'approved'
                      ? 'draft'
                      : prev.approvalStatus)
                  return {
                    ...prev,
                    ...doc,
                    id: prev.id,
                    createdAt: prev.createdAt,
                    updatedAt: contentChanged ? now : (doc.updatedAt ?? prev.updatedAt ?? now),
                    approvalStatus: nextApprovalStatus,
                    reviewer:
                      nextApprovalStatus === 'draft' && prev.approvalStatus === 'approved'
                        ? undefined
                        : (doc.reviewer ?? prev.reviewer),
                    approvedAt:
                      nextApprovalStatus === 'draft' && prev.approvalStatus === 'approved'
                        ? undefined
                        : (doc.approvedAt ?? prev.approvedAt),
                    revisions: shouldAppendRevision
                      ? [...priorRevisions, { updatedAt: now }]
                      : (doc.revisions ?? priorRevisions),
                  }
                })
              : [...existing, doc]
          return {
            artifacts: { ...state.artifacts, executiveDocuments: updated },
            timestamp: now,
          }
        })
      },

      updateExecutiveDocument: (id, updates) => {
        set((state) => ({
          artifacts: {
            ...state.artifacts,
            executiveDocuments: (state.artifacts.executiveDocuments ?? []).map((doc) => {
              if (doc.id !== id) return doc
              const now = Date.now()
              const summary =
                typeof (updates as { revisionSummary?: string }).revisionSummary === 'string'
                  ? (updates as { revisionSummary?: string }).revisionSummary
                  : undefined
              return {
                ...doc,
                ...updates,
                id: doc.id,
                updatedAt: now,
                revisions: [...(doc.revisions ?? []), { updatedAt: now, summary }],
              }
            }),
          },
          timestamp: Date.now(),
        }))
      },

      deleteExecutiveDocument: (id) => {
        set((state) => ({
          artifacts: {
            ...state.artifacts,
            executiveDocuments: (state.artifacts.executiveDocuments ?? []).filter(
              (doc) => doc.id !== id
            ),
          },
          timestamp: Date.now(),
        }))
      },

      pushRiskScoreSnapshot: (score) =>
        set((state) => {
          const prev = state.kpiHistory?.riskScore ?? []
          const last = prev[prev.length - 1]
          // Deduplicate: don't push an identical reading taken within 10 minutes
          if (last && last.score === score && Date.now() - last.ts < 10 * 60_000) {
            return state
          }
          const next = [...prev, { ts: Date.now(), score }].slice(-KPI_HISTORY_CAP)
          return {
            kpiHistory: { riskScore: next },
            timestamp: Date.now(),
          }
        }),

      mergeCorrectQuestionIds: (ids) =>
        set((state) => {
          const existing = new Set(state.quizMastery?.correctQuestionIds ?? [])
          for (const id of ids) existing.add(id)
          return {
            quizMastery: { correctQuestionIds: [...existing] },
            timestamp: Date.now(),
          }
        }),

      loadProgress: (progress) =>
        set((state) => {
          // Route the imported file through the SAME migrate ladder that runs on
          // localStorage rehydrate (reused via persist.getOptions().migrate — one
          // source of truth, no duplicated logic). Without this, an old backup
          // imported as-is keeps stale/partial shapes — e.g. a pre-v6 file still
          // carrying the retired `key-management` id would never be split into
          // kms-pqc / hsm-pqc, silently losing that progress. Deep-copy first:
          // the migrate ladder mutates its argument.
          const fromVersion = parseDataVersion(progress.version)
          const migrate = useModuleStore.persist.getOptions().migrate
          const migrated = (
            migrate ? migrate(JSON.parse(JSON.stringify(progress)), fromVersion) : progress
          ) as LearningProgress
          return {
            ...state,
            ...migrated,
            // Preserve original import semantics: prefer the file's value, else
            // keep live — session streak (v3+) and cumulative quiz mastery (v4+).
            sessionTracking: progress.sessionTracking ?? state.sessionTracking,
            quizMastery: progress.quizMastery ?? state.quizMastery,
          }
        }),

      resetProgress: () => {
        recentAutoReads.clear()
        set(INITIAL_STATE)
      },

      resetModuleProgress: (moduleId) =>
        set((state) => {
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { [moduleId]: _removed, ...remainingModules } = state.modules
          return {
            modules: {
              ...remainingModules,
              [moduleId]: {
                status: 'not-started',
                lastVisited: Date.now(),
                timeSpent: 0,
                completedSteps: [],
                quizScores: {},
                learnSectionChecks: {},
              },
            },
            timestamp: Date.now(),
          }
        }),

      getFullProgress: () => {
        const {
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          loadProgress: _loadProgress,
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          resetProgress: _resetProgress,
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          resetModuleProgress: _resetModuleProgress,
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          getFullProgress: _getFullProgress,
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          trackDailyVisit: _trackDailyVisit,
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          toggleLearnSection: _toggleLearnSection,
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          pushRiskScoreSnapshot: _pushRiskScoreSnapshot,
          ...data
        } = get()
        return data
      },

      trackDailyVisit: () =>
        set((state) => {
          const today = new Date().toISOString().split('T')[0]
          const existing = state.sessionTracking

          // No-op if already tracked today
          if (existing?.lastVisitDate === today) return state

          // Compute gap BEFORE updating lastVisitDate (for comeback achievement)
          let lastGapDays = 0
          if (existing?.lastVisitDate) {
            const lastDate = new Date(existing.lastVisitDate)
            const todayDate = new Date(today)
            lastGapDays = Math.round((todayDate.getTime() - lastDate.getTime()) / 86400000)
          }

          const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
          const prevStreak = existing?.currentStreak ?? 0
          const newStreak = existing?.lastVisitDate === yesterday ? prevStreak + 1 : 1
          const newLongest = Math.max(existing?.longestStreak ?? 0, newStreak)

          const prevDates = existing?.visitDates ?? []
          const visitDates = [...prevDates.filter((d) => d !== today), today].slice(-30)

          return {
            sessionTracking: {
              firstVisit: existing?.firstVisit ?? Date.now(),
              lastVisitDate: today,
              totalSessions: (existing?.totalSessions ?? 0) + 1,
              currentStreak: newStreak,
              longestStreak: newLongest,
              visitDates,
              lastGapDays,
            },
          }
        }),

      dismissCheckpointScoringNotice: () => set({ checkpointScoringNoticeSeen: true }),
    }),
    {
      name: 'pki-module-storage',
      version: MODULE_STORE_VERSION,
      storage: guardedJSONStorage(),
      // Migration function for handling state version upgrades
      migrate: (persistedState: unknown, version: number) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const state = persistedState as any

        // Version 0 → Version 1: Ensure all required fields exist
        if (version === 0) {
          state.artifacts = state.artifacts || { keys: [], certificates: [], csrs: [] }
          state.preferences = state.preferences || {
            theme: 'dark',
            defaultKeyType: 'RSA',
            autoSave: true,
          }
          state.notes = state.notes || {}
          state.ejbcaConnections = state.ejbcaConnections || {}
          state.version = '1.0.0'
          state.timestamp = state.timestamp || Date.now()
        }

        // Version 1 → Version 2: Fix timeSpent bug where ms were saved instead of minutes
        if (version <= 1) {
          if (state.modules) {
            Object.keys(state.modules).forEach((moduleId) => {
              const mod = state.modules[moduleId]
              // If timeSpent > 2000, it's virtually guaranteed to be raw milliseconds
              // (2000 minutes = ~33 hours in a single module, effectively impossible)
              if (mod && typeof mod.timeSpent === 'number' && mod.timeSpent > 2000) {
                // Convert back to minutes
                mod.timeSpent = Math.max(1, Math.round(mod.timeSpent / 60000))
              }
            })
          }
          state.version = '2.0.0'
          state.timestamp = Date.now()
        }

        // Version 2 → Version 3: Add sessionTracking field
        if (version <= 2) {
          if (!state.sessionTracking) {
            const today = new Date().toISOString().split('T')[0]
            state.sessionTracking = {
              firstVisit: state.timestamp ?? Date.now(),
              lastVisitDate: today,
              totalSessions: 1,
              currentStreak: 1,
              longestStreak: 1,
              visitDates: [today],
            }
          }
          state.version = '3.0.0'
          state.timestamp = Date.now()
        }

        // Version 3 → Version 4: Add quizMastery for cumulative quiz tracking
        if (version <= 3) {
          if (!state.quizMastery || !Array.isArray(state.quizMastery?.correctQuestionIds)) {
            state.quizMastery = { correctQuestionIds: [] }
          }
          state.version = '4.0.0'
          state.timestamp = Date.now()
        }

        // Version 4 → Version 5: Add executiveDocuments to artifacts
        if (version <= 4) {
          if (state.artifacts && !Array.isArray(state.artifacts.executiveDocuments)) {
            state.artifacts.executiveDocuments = []
          }
          state.version = '5.0.0'
          state.timestamp = Date.now()
        }

        // Version 5 → Version 6: Split key-management into kms-pqc and hsm-pqc
        if (version <= 5) {
          if (state.modules && state.modules['key-management']) {
            const oldProgress = state.modules['key-management']
            if (!state.modules['kms-pqc']) {
              state.modules['kms-pqc'] = {
                status: oldProgress.status ?? 'not-started',
                lastVisited: oldProgress.lastVisited ?? Date.now(),
                timeSpent: oldProgress.timeSpent ?? 0,
                completedSteps: [],
                quizScores: oldProgress.quizScores ?? {},
              }
            }
            if (!state.modules['hsm-pqc']) {
              state.modules['hsm-pqc'] = {
                status: oldProgress.status ?? 'not-started',
                lastVisited: oldProgress.lastVisited ?? Date.now(),
                timeSpent: oldProgress.timeSpent ?? 0,
                completedSteps: [],
                quizScores: oldProgress.quizScores ?? {},
              }
            }
            delete state.modules['key-management']
          }
          state.version = '6.0.0'
          state.timestamp = Date.now()
        }

        // Version 6 → Version 7: Add learnSectionChecks to all existing modules
        if (version <= 6) {
          if (state.modules) {
            Object.keys(state.modules).forEach((moduleId) => {
              const mod = state.modules[moduleId]
              if (mod && !mod.learnSectionChecks) {
                mod.learnSectionChecks = {}
              }
            })
          }
          state.version = '7.0.0'
          state.timestamp = Date.now()
        }

        // Version 7 → Version 8: Add lastGapDays to sessionTracking
        if (version <= 7) {
          if (state.sessionTracking && typeof state.sessionTracking.lastGapDays !== 'number') {
            state.sessionTracking.lastGapDays = 0
          }
          state.version = '8.0.0'
          state.timestamp = Date.now()
        }

        // Version 8 → Version 9: Deduplicate executiveDocuments (keep latest per moduleId+type)
        if (version <= 8) {
          if (Array.isArray(state.artifacts?.executiveDocuments)) {
            const seen = new Map<string, number>()
            const deduped: typeof state.artifacts.executiveDocuments = []
            // Iterate in reverse to keep latest (highest createdAt / last appended)
            for (let i = state.artifacts.executiveDocuments.length - 1; i >= 0; i--) {
              const d = state.artifacts.executiveDocuments[i]
              const key = `${d.moduleId}::${d.type}`
              if (!seen.has(key)) {
                seen.set(key, i)
                deduped.unshift(d)
              }
            }
            state.artifacts.executiveDocuments = deduped
          }
          state.version = '9.0.0'
          state.timestamp = Date.now()
        }

        // Version 9 → Version 10: Add platform-eng-pqc module (auto-initialises via defaults)
        if (version <= 9) {
          state.version = '10.0.0'
          state.timestamp = Date.now()
        }

        // Version 10 → Version 11: Initialise kpiHistory for Command Center trending
        if (version <= 10) {
          if (!state.kpiHistory || !Array.isArray(state.kpiHistory.riskScore)) {
            state.kpiHistory = { riskScore: [] }
          }
          state.version = '11.0.0'
          state.timestamp = Date.now()
        }

        // Version 11 → Version 12:
        // - Add optional `inputs` field to executiveDocuments (Edit restores prior form state)
        // - Drop any records with the retired `roadmap` type (replaced by `migration-roadmap`
        //   in the Vendor & Migration section; no builder ever produced `roadmap` records,
        //   but filter defensively so a stray import can't reach the UI as an orphan)
        if (version <= 11) {
          if (Array.isArray(state.artifacts?.executiveDocuments)) {
            state.artifacts.executiveDocuments = state.artifacts.executiveDocuments
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              .filter((d: any) => d && d.type !== 'roadmap')
              .map(
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                (d: any) => (Object.prototype.hasOwnProperty.call(d, 'inputs') ? d : { ...d })
              )
          }
          state.version = '12.0.0'
          state.timestamp = Date.now()
        }

        // Version 12 → Version 13: ExecutiveDocument audit trail
        // - Default updatedAt = createdAt for documents that have neither
        // - Default revisions = [] when missing
        if (version <= 12) {
          if (Array.isArray(state.artifacts?.executiveDocuments)) {
            state.artifacts.executiveDocuments = state.artifacts.executiveDocuments.map(
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (d: any) => ({
                ...d,
                updatedAt: typeof d.updatedAt === 'number' ? d.updatedAt : (d.createdAt ?? 0),
                revisions: Array.isArray(d.revisions) ? d.revisions : [],
              })
            )
          }
          state.version = '13.0.0'
          state.timestamp = Date.now()
        }

        // Version 13 → Version 14: ExecutiveDocument approval workflow
        // - Default approvalStatus = 'draft' for documents that have none
        if (version <= 13) {
          if (Array.isArray(state.artifacts?.executiveDocuments)) {
            state.artifacts.executiveDocuments = state.artifacts.executiveDocuments.map(
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (d: any) => ({
                ...d,
                approvalStatus: d.approvalStatus ?? 'draft',
              })
            )
          }
          state.version = '14.0.0'
          state.timestamp = Date.now()
        }

        // Version 14 → Version 15: checkpoints now require a passing checkpoint-quiz
        // score, not just finishing the phase's modules (learn remediation item 3).
        // No module/quiz data is touched or reset — this only flags that a one-time
        // "checkpoints are now scored" notice should be shown, since a store this old
        // may have displayed checkpoints as passed under the old, completion-only rule.
        if (version <= 14) {
          state.checkpointScoringNoticeSeen = false
          state.version = '15.0.0'
          state.timestamp = Date.now()
        }

        // Version 15 → Version 16: split the shared `skills-team-plan` save slot.
        // Both Skills & Team workshop steps wrote `skills-team-structure::
        // skills-team-plan`, so the store's `moduleId::type` key let one step's
        // draft overwrite the other's. Each step now owns its own type; re-type
        // what users already hold so no saved draft is orphaned. Documents that
        // match no signal keep `skills-team-plan` (a live type) — nothing is
        // dropped, merged, or reset here.
        if (version <= 15) {
          if (Array.isArray(state.artifacts?.executiveDocuments)) {
            state.artifacts.executiveDocuments = state.artifacts.executiveDocuments.map(
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (d: any) => {
                if (!d || typeof d !== 'object') return d
                if (d.moduleId !== 'skills-team-structure' || d.type !== 'skills-team-plan') {
                  return d
                }
                const retyped = classifySkillsTeamArtifact(d)
                if (!retyped) return d
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const next: any = { ...d, type: retyped }
                // The scope marker only existed to keep the shared slot's
                // restores apart. A distinct type does that now, and an
                // unscoped reader would not match a still-stamped blob.
                if (next.inputs && typeof next.inputs === 'object') {
                  const cleaned: Record<string, unknown> = { ...next.inputs }
                  delete cleaned.__artifactScope
                  next.inputs = cleaned
                }
                return next
              }
            )
          }
          state.version = '16.0.0'
          state.timestamp = Date.now()
        }

        // Version 16 → Version 17: the first MODULE_ID_RENAMES entry
        // (fips-pci-certification → fips-140-3-certification, 2026-09-27 split
        // of the FIPS 140-3 & PCI deep dive). No data changes here; the bump
        // makes persist run migrate once, so the rename map below is applied.
        if (version <= 16) {
          state.version = '17.0.0'
          state.timestamp = Date.now()
        }

        // Version 17 → Version 18: IoT/OT split (2026-10-01) moved iot-ot-pqc →
        // iot-pqc (still in MODULE_ID_RENAMES) and the historical
        // energy-utilities-pqc (LM-042) → ot-pqc (LM-075). Because
        // energy-utilities-pqc returned as a live module (LM-082, 2026-11-18),
        // that historical carry-over runs only for persisted states with
        // version <= 17 so v18+ learners on LM-082 keep their own progress.
        if (version <= 17) {
          if (state.modules) {
            state.modules = applyModuleRenames(state.modules, {
              'energy-utilities-pqc': 'ot-pqc',
            })
          }
          state.version = '18.0.0'
          state.timestamp = Date.now()
        }

        // Version 18 → Version 19: the FHE section and "FHE + HSM Flows" step moved
        // from confidential-computing to the new homomorphic-encryption module
        // (2026-10-04, MODULE_CONTENT_MOVES). The moves themselves are applied below,
        // on every migrate; this step re-checks, once, whether the module that gave
        // content away is now complete.
        if (version <= 18) {
          state.version = '19.0.0'
          state.timestamp = Date.now()
          if (state.modules) {
            state.modules = reconcileMovedContentStatus(applyContentMoves(state.modules))
          }
        }

        // Version 19 → Version 20 (release 4.229.0, the Learn reader): every heading now sits in a
        // tracked section, so lessons gained section ids. A lesson completed before 4.229 shows all
        // its sections as read; sections new in 4.229 count only for new reads, so a partly read
        // lesson keeps exactly the sections it had. Only ticks are added; nothing is removed.
        if (version <= 19) {
          if (state.modules) {
            state.modules = markCompletedLessonsRead(state.modules)
          }
          state.version = '20.0.0'
          state.timestamp = Date.now()
        }

        // Version 20 → Version 21: VPN/IPsec & SSH PQC was split into vpn-pqc and ssh-pqc
        // (2026-12-20). The rename and the move also run below on every migrate; this step
        // re-checks, once, whether the lesson that gave content away is now complete.
        // A merge with a device that has not updated yet can bring the old id back into data that
        // is already version 21, so the old id triggers the step as well.
        if (version <= 20 || state.modules?.['vpn-ssh-pqc']) {
          if (state.modules) {
            state.modules = reconcileMovedContentStatus(
              applyContentMoves(applyModuleRenames(state.modules))
            )
          }
          state.version = '21.0.0'
          state.timestamp = Date.now()
        }

        // Saved SSH configurations follow the generator to ssh-pqc (idempotent, for the same reason).
        if (Array.isArray(state.artifacts?.executiveDocuments)) {
          state.artifacts.executiveDocuments = state.artifacts.executiveDocuments.map(
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (d: any) =>
              typeof d?.moduleId === 'string' && d.moduleId.startsWith('vpn-ssh-pqc:')
                ? { ...d, moduleId: d.moduleId.replace('vpn-ssh-pqc:', 'ssh-pqc:') }
                : d
          )
        }

        // B2: apply the DECLARATIVE id rename-map (generalises the one-off
        // key-management split above) so a renamed module's progress carries
        // over. Idempotent + runs after all version steps — a future rename is
        // a one-line MODULE_ID_RENAMES entry + a version bump, not a new step.
        if (state.modules) {
          state.modules = applyModuleRenames(state.modules)
          // Idempotent: progress for content that moved between live modules.
          state.modules = applyContentMoves(state.modules)
        }

        return state
      },
      onRehydrateStorage: () => (_state, error) => {
        if (error) {
          console.error('Module store rehydration failed:', error)
        }
      },
    }
  )
)

// Add beforeunload/pagehide handlers to ensure progress is saved before navigation
if (typeof window !== 'undefined') {
  const handleBeforeUnload = () => {
    try {
      const state = useModuleStore.getState()
      const progress = state.getFullProgress()

      // Flush in-flight session time: the module cleanup hasn't fired yet
      // (beforeunload fires before React teardown), so we compute elapsed time here.
      if (_activeSession) {
        const { moduleId, startTime } = _activeSession
        const elapsedMins = (Date.now() - startTime) / 60000
        if (elapsedMins > 0 && progress.modules[moduleId]) {
          progress.modules[moduleId] = {
            ...progress.modules[moduleId],
            timeSpent: (progress.modules[moduleId].timeSpent || 0) + elapsedMins,
          }
        }
        _activeSession = null
      }

      const persistData = { state: progress, version: MODULE_STORE_VERSION }
      localStorage.setItem('pki-module-storage', JSON.stringify(persistData))
    } catch (error) {
      // Handle QuotaExceededError and other storage errors
      if (error instanceof Error && error.name === 'QuotaExceededError') {
        console.error('Storage quota exceeded. Progress may not be saved.')
      } else {
        console.error('Failed to save progress on unload:', error)
      }
    }
  }

  window.addEventListener('beforeunload', handleBeforeUnload)
  window.addEventListener('pagehide', handleBeforeUnload) // iOS Safari support
}
