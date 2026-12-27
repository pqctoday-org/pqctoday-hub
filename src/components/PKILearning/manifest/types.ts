// SPDX-License-Identifier: AGPL-3.0-only
/**
 * ModuleManifest — the single source of truth for one learn module (A1).
 *
 * Supersets the ~6 parallel maps in moduleData.ts (MODULE_CATALOG,
 * MODULE_STEP_COUNTS, LEARN_SECTIONS, WORKSHOP_STEPS, MODULE_TRACKS,
 * MODULE_PLAYGROUND_TOOL/MODULE_TAXONOMY) plus the lazy route component and the
 * sim-embeddable flag. During the migration those maps become *derived views*
 * over the manifest collection (see ./derive) and a conformance test asserts the
 * derivation reproduces today's hand-written maps byte-for-byte.
 *
 * Manifests are co-located per module (modules/<X>/manifest.ts) and assembled by
 * ./registry via import.meta.glob — mirroring how src/simulation/index.ts
 * assembles the phase trees.
 */
import type { ComponentType } from 'react'
import type { PersonaId } from '@/data/personaIds'
import type { LearnModuleRecord } from '@/data/generated/learnModules.generated'

export interface TabItem {
  value: string
  label: string
}

/**
 * A named route through a module's sections (2026-07-30).
 *
 * Added for modules that legitimately serve more than one audience, where
 * demanding the whole runtime from everyone would be wrong. The Financial
 * Services & Payments module is the first: it merges cards, banking, and
 * retail, three industries deep-link into it, and a banking learner has no
 * reason to study POS key injection.
 *
 * When a module declares `learnPaths`, completion is evaluated against the
 * learner's active path rather than every section (see useModuleStore and
 * ./learnPathScope). The learner picks a path with the in-module
 * `LearnPathPicker` (WS-0, 2026-09-24), which shows each path's `duration`,
 * or arrives with `?path=<id>`; the two stay in sync. Modules without
 * `learnPaths` behave exactly as before.
 *
 * What a path scopes (see ./learnPathScope for the exact rules):
 *  - Learn sections: `sections` lists the sections on this path. Sections on
 *    the path that are also marked `optional` render but are never required.
 *    A section listed in NO path's `sections` and marked `optional` is a
 *    module-wide reference, visible on every path.
 *  - Workshop steps: tag the step in `workshopSteps` with `paths`. Untagged
 *    steps are shared by every path.
 *  - Exercises and any other content: tag items with {@link PathScoped} and
 *    filter with `useLearnPathFilter` / `<PathScopedContent>`.
 */
export interface LearnPath {
  /** slug used in `?path=` */
  id: string
  label: string
  /** section the learner lands on when arriving via this path */
  entrySection: string
  /**
   * sections on this path. Non-optional ones are required to complete the
   * module via this path; `optional` ones render as "Optional reference" and
   * are never required.
   */
  sections: string[]
  /**
   * human duration for this path alone, e.g. '45 min'. Timed content only:
   * optional reference sections/steps are NOT included in this figure.
   */
  duration: string
  /** one line on who this path is for; shown in the path picker */
  audience?: string
  /**
   * Personas allowed to select this path. Omit for a path that is available
   * to everyone. When no persona has been selected, restricted paths remain
   * hidden until the learner chooses an eligible role.
   */
  personas?: PersonaId[]
}

/**
 * Content that can be scoped to one or more learn paths (WS-0, 2026-09-24).
 * Used for workshop steps (on the manifest) and for module-authored lists such
 * as exercises (in the module's own content).
 */
export interface PathScoped {
  /**
   * `LearnPath.id`s this item belongs to. Omitted or empty ⇒ shared: shown on
   * every path and when no path is active. When a path is active, items tagged
   * with other paths are hidden and do not count toward completion.
   */
  paths?: string[]
  /**
   * Optional reference material: rendered with an "Optional reference" label,
   * never required for completion, and not included in `duration`.
   */
  optional?: boolean
}

/** One Learn-tab section. Path membership lives on {@link LearnPath.sections}. */
export interface LearnSectionDef {
  id: string
  label: string
  /**
   * Optional reference section: rendered (labeled "Optional reference") but
   * excluded from completion and from the module's and every path's
   * `duration`.
   */
  optional?: boolean
}

/** One Workshop step. `paths` tags scope it; untagged steps are shared. */
export interface WorkshopStepDef extends PathScoped {
  id: string
  label: string
}

export interface ModuleManifest {
  /** slug — equals the route path and the MODULE_CATALOG key */
  id: string
  /** ordered Learn-tab sections (absent for custom/special modules) */
  learnSections?: LearnSectionDef[]
  /**
   * Named routes through `learnSections` for multi-audience modules. When
   * present, `duration` remains the whole-module total and each path
   * advertises its own. See {@link LearnPath}.
   */
  learnPaths?: LearnPath[]
  /**
   * How a Learn section that is NOT on the active path renders (only when
   * `learnPaths` is declared and a path is active):
   *  - 'mark' (default): still rendered, with an "Outside the <path> path"
   *    label. What the EMV module does, so its numbered sections keep reading
   *    in order.
   *  - 'hide': not rendered at all (unless the URL deep-links to it). For
   *    modules whose paths are alternative curricula, where showing the other
   *    paths' lessons is noise.
   * Requires the sections to be rendered with the shared `LearnSection`.
   */
  offPathSections?: 'mark' | 'hide'
  /**
   * ordered Workshop steps; their length is the canonical step count. A step
   * may carry `paths` (scoped to those learn paths) and `optional` (reference
   * step, excluded from completion) — see {@link WorkshopStepDef}.
   */
  workshopSteps?: WorkshopStepDef[]
  /**
   * Which learn paths each reference belongs to, keyed by library
   * `reference_id` (equivalently a cited standard's id). Lets the References
   * tab show a learner only the documents their path actually cites, instead
   * of all four schemes' sources at once.
   *
   * Follows the same rule as {@link PathScoped}: a reference that is absent
   * here, or maps to an empty list, is shared and shows on every path. So
   * only the path-specific ones need listing, and a module that omits the
   * field entirely keeps today's unfiltered behavior.
   */
  referencePaths?: Record<string, string[]>
  /** step count for modules with no workshopSteps (quiz/assess only) */
  stepCountOverride?: number

  /** tab set; defaults to the standard 6 (see STANDARD_TABS) when omitted */
  tabs?: TabItem[]
  /** custom modules (Quiz) own their whole body — no ModuleTabBar */
  custom?: boolean

  /** lazy route component (absent for the synthetic 'assess' entry) */
  load?: () => Promise<{ default: ComponentType }>
  /** mountable in-place inside /simulation */
  embeddable?: boolean

  /**
   * Hand-authored module graph (WS2-module-graph.md — unbuilt as of
   * 2026-08-21, so both arrays are empty on all 65 manifests today).
   *
   * These exist as the OVERRIDE SEAM for `src/data/moduleRelations.ts`: the
   * "Related modules" panel computes its list from `track`/`frameworkPhase`/
   * `taxonomy`, and the moment a manifest populates either array here the
   * authored set is rendered INSTEAD of the computed one — never appended to
   * it. Two related-modules sources stacking is the failure mode this seam
   * exists to prevent; see the header of moduleRelations.ts.
   */
  prerequisiteIds?: string[]
  followOnIds?: string[]

  /**
   * One-line "why this matters" framing rendered as a callout under the module
   * header (P2.1). Optional and rendered only when present, so it can be filled
   * in progressively starting with the highest-traffic modules.
   */
  whyThisMatters?: string
  /**
   * B+ round 8, Wave C (2026-09-18). "Start here" — one sentence naming a real
   * workshop step and what a first run of it gives you, plus a button that opens
   * that step. `step` must be an id in `workshopSteps` (guarded by
   * moduleStartHere.test.ts); the text is written from the step's own
   * WorkshopPart description, not from the module summary.
   */
  startHere?: { step: string; text: string }
}

/** The default tab set used by a standard module when `tabs` is omitted. */
/** The standard set and Q&A, for a lesson with rows in the questions file (`src/data/lesson_qa_*.csv`). */
export const withQaTab = (): TabItem[] => [...STANDARD_TABS, { value: 'qa', label: 'Q&A' }]

export const STANDARD_TABS: TabItem[] = [
  { value: 'visual', label: 'Visual' },
  { value: 'learn', label: 'Learn' },
  { value: 'workshop', label: 'Workshop' },
  { value: 'exercises', label: 'Exercises' },
  { value: 'references', label: 'References' },
  { value: 'tools', label: 'Tools & Products' },
]

/**
 * A manifest joined with its row in the lessons data file
 * (`src/data/learn_modules_*.csv`, via `learnModules.generated.ts`). The
 * organizing fields (title, minutes, level, track, phase, taxonomy, ...) are
 * stored once in that file, never in the manifest; the registry adds them here
 * so every consumer reads one resolved shape.
 */
export type ResolvedModuleManifest = ModuleManifest & {
  /** 'LM-NNN' tracking id (absent on quiz/assess) */
  lm_id?: string
  title: string
  description: string
  /** human duration, e.g. '60 min' */
  duration: string
  difficulty?: LearnModuleRecord['difficulty']
  workInProgress?: boolean
  /** single phase, or an array for spanning modules */
  frameworkPhase:
    LearnModuleRecord['frameworkPhase'][number] | LearnModuleRecord['frameworkPhase'][number][]
  /** canonical track name; absent for quiz/assess (not in any track) */
  track?: string
  /** position within its track */
  trackOrder?: number
  playgroundTool?: string
  taxonomy?: { algorithms?: string[]; standards?: string[] }
  /** per-module learn-content version; absent => 1 */
  contentVersion?: number
}
