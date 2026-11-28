// SPDX-License-Identifier: AGPL-3.0-only
import { useId, useRef, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Wrench } from 'lucide-react'
import { Chip, PageTabBar, RoleButton, roleButtonClass } from '@/components/grammar'
import { StoryRow } from '@/components/storybook'
import type { ResolvedModuleManifest } from '@/components/PKILearning/manifest/types'
import { MODULE_TO_TRACK } from '@/components/PKILearning/moduleData'
import { ModuleFitStrip } from '@/components/Journey/ModuleFitStrip'
import { ModuleJourneyHeader } from '@/components/Journey/ModuleJourneyHeader'
import { ModuleCommentsMount } from '@/components/Journey/mountPoints'
import { LessonResourcesBox } from '@/components/PKILearning/common/LessonResourcesBox'
import { RelatedModulesPanel } from '@/components/PKILearning/common/RelatedModulesPanel'
import { TOOL_TITLE_BY_ID } from '@/data/moduleToolLinks'
import { MobileUnderstandingCheckCard } from '../MobileUnderstandingCheckCard'
import { MobilePersonaBlock } from '../MobilePersonaBlock'
import { DESKTOP_ONLY_WORKSHOP_LABEL, useDesktopOnlyWorkshopEntries } from '../desktopOnlyWorkshop'

export interface MobileModuleShellProps {
  manifest: ResolvedModuleManifest
  title?: ReactNode
  description?: ReactNode
  /** Already-resolved Learn tab body — same real content desktop's Learn tab
   *  renders (glossary-wrapped the same way), computed once by the caller so
   *  this component doesn't need its own copy of ModuleShell's slot-resolution
   *  logic. */
  learnContent: ReactNode
  /** Wave B2 (2026-08-29) — the id of this module's phone-capable playground
   *  twin (`mobilePracticeTool` in moduleToolLinks.ts), or undefined when
   *  none exists / it's off the signed-off mobile shortlist. Resolved by the
   *  caller (ModuleShell) so this component stays free of the bundle-size
   *  concern that keeps that resolution a plain literal, not a live import. */
  practiceTool?: string
  /**
   * Wave D (2026-09-18): the module's real Workshop tab body, passed only for
   * modules on MOBILE_WORKSHOP_READY (src/data/mobileWorkshops.ts). When
   * present the screen gains a Learn / Workshop switch and the "switch to a
   * laptop" banner is not shown.
   */
  workshopContent?: ReactNode
  /** ModuleShell's active tab ('learn' | 'workshop' | …); drives the switch. */
  activeTab?: string
  onTabChange?: (tab: string) => void
  /** Wave C: opens the manifest's "Start here" workshop step (via ModuleShell's goToWorkshop). */
  onStartHere?: () => void
  /** The header duration as the desktop header shows it: the active learning path's own
   *  minutes, else the module's label. Falls back to the manifest's duration when absent. */
  durationLabel?: string
  /** False when the "Start here" step is not on the learner's active path (the desktop header
   *  hides it then too). Defaults to showing it. */
  showStartHere?: boolean
  /** WS-0 (2026-09-24): ModuleShell's LearnPathPicker, for manifests that
   *  declare learnPaths. Passed in as a node — this directory may not import
   *  desktop view components (eslint no-restricted-imports). */
  pathPicker?: ReactNode
  workshopSearchHref?: string
}

/**
 * Handoff screen 3 — Module detail (mobile chrome; the module's own Learn-tab
 * content renders as-is inside it). Confirmed decision, 2026-08-23: module
 * content has no structured per-section body text anywhere in this codebase
 * — every one of the ~59 modules hand-rolls its own React component for its
 * prose (confirmed by tracing HsmPqcIntroduction.tsx). A true "one section,
 * one screen" reader (the handoff's own screen 4) isn't buildable from real
 * data the way My Path was, so this reuses the SAME real learn-tab JSX each
 * module's index.tsx already supplies, in mobile-styled chrome around it —
 * real content, not mobile-optimized prose typography, stated rather than
 * silently claimed as a full mobile redesign.
 *
 * Deliberately narrower than the handoff spec in one more way, stated:
 * - No Learn/Workshop/Exercises/Tools tab strip yet — a single Learn view.
 *   Workshop/Exercises/Tools are interactive desktop-shaped components, a
 *   materially larger scope than the Learn tab's static prose; deferred, not
 *   dropped silently.
 *
 * Wave B1/B2 (2026-08-29): the in-prose "Start Workshop" button every
 * module's Learn content still renders (via ModuleShell's `api.goToWorkshop`)
 * used to be a dead click here — it targeted the desktop tab strip this
 * screen never mounts. `ModuleShell` now routes that same click to whichever
 * of the two real destinations below actually exists for THIS module, so it
 * is never a no-op:
 * - a phone-capable playground twin exists (`practiceTool` prop, B2's
 *   signed-off shortlist) → the click navigates there directly, and this
 *   screen also surfaces it as its own standing "Practice on your phone" card
 *   (not just a reaction to the in-prose click);
 * - no twin exists (most modules) → the click scrolls to and briefly
 *   highlights the honest banner below, instead of doing nothing.
 *
 * 2026-10-23 (owner decision D6, workshops are desktop-only on phones): where neither
 * destination exists (no ready workshop, no twin) every workshop entry point — the
 * "Open this step" button below, and the Learn content's own "Start Workshop" buttons and
 * `?tab=workshop` links (see ../desktopOnlyWorkshop.ts) — reads "Workshop: on a computer"
 * instead of being a button that does nothing. The reading content is untouched.
 *
 * There is no progress box on this screen. Reading progress lives on each section (the "Mark section as
 * read" control, SectionReadControl), the same as on a wide screen.
 */
export function MobileModuleShell({
  manifest,
  title,
  description,
  learnContent,
  practiceTool,
  workshopContent,
  activeTab,
  onTabChange,
  onStartHere,
  durationLabel,
  showStartHere = true,
  pathPicker,
  workshopSearchHref,
}: MobileModuleShellProps) {
  const showWorkshop = Boolean(workshopContent) && activeTab === 'workshop'
  const mobileViewId = useId()
  const learnPanelId = `${mobileViewId}-learn-panel`
  // A phone can open this module's workshop when it mounts here (workshopContent) or has a
  // phone-capable twin tool. Otherwise every workshop entry point says "on a computer".
  const workshopOnPhone = Boolean(workshopContent) || Boolean(practiceTool)
  const learnRef = useRef<HTMLDivElement>(null)
  useDesktopOnlyWorkshopEntries(learnRef, !workshopOnPhone, manifest.id)

  const track = MODULE_TO_TRACK[manifest.id]

  return (
    <div className="flex flex-col gap-4 px-4 pb-4 pt-4">
      {workshopSearchHref && (
        <Link
          to={workshopSearchHref}
          className="inline-flex min-h-touch items-center text-sm text-primary underline"
        >
          Back to workshop search
        </Link>
      )}
      <div>
        <div className="mb-2 flex flex-wrap items-center gap-1.5">
          {track && <Chip family="category" word={track} />}
          {manifest.difficulty && (
            <Chip
              family="category"
              word={manifest.difficulty.charAt(0).toUpperCase() + manifest.difficulty.slice(1)}
            />
          )}
          {manifest.duration && (
            <Chip family="category" word={durationLabel ?? manifest.duration} />
          )}
        </div>
        <h1 className="page-title">{title ?? manifest.title}</h1>
        <ModuleFitStrip moduleId={manifest.id} />
        <div className="mt-3">
          <ModuleJourneyHeader moduleId={manifest.id} compact />
        </div>
        {(description ?? manifest.description) && (
          <p className="type-body mt-1.5 text-muted-foreground">
            {description ?? manifest.description}
          </p>
        )}
        {manifest.whyThisMatters && (
          <StoryRow className="mt-3 flex flex-col gap-1">
            <p className="type-eyebrow">Why this matters</p>
            <p className="type-body">{manifest.whyThisMatters}</p>
          </StoryRow>
        )}
        {/* Wave C (2026-09-18): "Start here" — same text as the desktop shell; the
            button goes through ModuleShell's goToWorkshop, which on a phone opens
            the real workshop when the module is on MOBILE_WORKSHOP_READY and the
            honest "not built for mobile yet" banner otherwise. */}
        {manifest.startHere && showStartHere && (
          <StoryRow className="mt-2 flex flex-col items-start gap-1">
            <p className="type-eyebrow">Start here</p>
            <p className="type-body">{manifest.startHere.text}</p>
            {onStartHere &&
              (workshopOnPhone ? (
                <RoleButton emphasis="secondary" dense onClick={onStartHere}>
                  Open this step
                </RoleButton>
              ) : (
                <p className="type-small font-semibold text-muted-foreground">
                  {DESKTOP_ONLY_WORKSHOP_LABEL}
                </p>
              ))}
          </StoryRow>
        )}
        {/* Round 9, wave 2 — "For your role" (src/data/personaBlocks.ts), phone twin. */}
        <MobilePersonaBlock route={`/learn/${manifest.id}`} className="mt-2" />
      </div>

      {pathPicker}

      {workshopContent ? (
        <PageTabBar
          label="Module view"
          tabs={[
            { slug: 'learn', label: 'Learn' },
            { slug: 'workshop', label: 'Workshop' },
          ]}
          value={showWorkshop ? 'workshop' : 'learn'}
          onChange={(slug) => {
            if ((slug === 'workshop') !== showWorkshop) onTabChange?.(slug)
          }}
          tabId={(slug) => `${mobileViewId}-${slug}-tab`}
          panelId={(slug) => (slug === 'learn' ? learnPanelId : 'mobile-workshop')}
        />
      ) : null}

      {showWorkshop ? (
        <div
          id="mobile-workshop"
          role="tabpanel"
          aria-labelledby={`${mobileViewId}-workshop-tab`}
          className="min-w-0"
        >
          {workshopContent}
        </div>
      ) : null}

      {practiceTool ? (
        <StoryRow as="div" className="flex items-center gap-2.5">
          <Wrench size={18} className="shrink-0 text-primary" aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className="type-eyebrow block">Practice on your phone</span>
            <span className="type-body block font-semibold">
              {TOOL_TITLE_BY_ID.get(practiceTool) ?? practiceTool}
            </span>
          </span>
          <Link
            to={`/playground/${practiceTool}`}
            aria-label={`Try it: ${TOOL_TITLE_BY_ID.get(practiceTool) ?? practiceTool}`}
            className={roleButtonClass('secondary', true)}
          >
            Try it
          </Link>
        </StoryRow>
      ) : (
        !workshopContent &&
        manifest.workshopSteps &&
        manifest.workshopSteps.length > 0 && (
          <p
            id="mobile-workshop-banner"
            className="type-small rounded-lg text-center text-muted-foreground transition-shadow"
          >
            This module&apos;s guided workshop isn&apos;t built for mobile yet — switch to a laptop
            to run it.
          </p>
        )
      )}

      {!showWorkshop && (
        <div
          ref={learnRef}
          id={workshopContent ? learnPanelId : undefined}
          role={workshopContent ? 'tabpanel' : undefined}
          aria-labelledby={workshopContent ? `${mobileViewId}-learn-tab` : undefined}
          className="type-body"
        >
          {learnContent}
        </div>
      )}
      <ModuleCommentsMount moduleId={manifest.id} />

      {/* The same "Related modules" list the lesson page shows on a laptop. */}
      <RelatedModulesPanel moduleId={manifest.id} />
      {/* Related resources: the same box the desktop lesson shows, directly after Related modules. */}
      <LessonResourcesBox moduleId={manifest.id} />
      <MobileUnderstandingCheckCard moduleId={manifest.id} moduleTitle={manifest.title} />
    </div>
  )
}
