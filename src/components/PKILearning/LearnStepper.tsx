// SPDX-License-Identifier: AGPL-3.0-only
import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import { CheckCircle } from 'lucide-react'
import { useModuleStore } from '@/store/useModuleStore'
import { LEARN_SECTIONS } from './moduleData'
import { Button } from '@/components/ui/button'
import { SectionReadControl } from './common/SectionReadControl'
import { SectionQuestions } from './common/SectionQuestions'
import { NO_SECTION_QUESTIONS, SectionQuestionsContext } from './common/sectionQuestionsContext'
import { SubsectionSteps } from './common/ReaderSection'
import { READER_SCROLL_MARGIN_CLASS } from './common/readerConfig'

export interface LearnStep {
  /** Section id matching `LEARN_SECTIONS[moduleId][i].id`. Used as the
   *  `data-section-id` anchor for workshop scroll-to cues and as the
   *  IntersectionObserver tracking key for completion. */
  id: string
  label: string
  content: React.ReactNode
  /** D2: show the section's subsections (`ReaderSubsection`) as steps. Set for a section taller than
   *  the 1,800 px budget; the section keeps its one id. */
  steps?: boolean | 'headings' | 'auto'
}

interface LearnStepperProps {
  steps: LearnStep[]
}

/**
 * All-DOM section renderer.
 *
 * Replaces the prior step-at-a-time stepper. Every section now mounts
 * simultaneously inside a `<section data-section-id="...">` block so:
 *  - Workshop `scroll-to [data-section-id="X"]` cues land deterministically
 *  - Browser Cmd-F searches the whole module
 *  - URL anchors (`/learn/x#section-id` or `?section=section-id`) deep-link
 *    to the section — see `useSectionDeepLink` below
 *  - Screen readers can navigate continuously
 *
 * NOTE (2026-07-30): the deep-link bullet above was documented here from the
 * beginning but was never implemented — no code in the repo read
 * `location.hash`, so `/learn/x#section-id` silently landed at the module
 * top. Implemented now, because the combined Financial Services & Payments
 * module needs three industries to land in three different places.
 *
 * Section completion is tracked via IntersectionObserver — when 50% of a
 * section is visible, it gets marked read (idempotent set; never unsets).
 * Each required section ends with a "Mark section as read" tick (SectionReadControl).
 * There is deliberately no floating step bar over the text; the sections are
 * read by scrolling, and deep links still land on the right section.
 */
export const LearnStepper = ({ steps }: LearnStepperProps) => {
  const location = useLocation()
  const moduleId = location.pathname.replace(/^\/learn\/?/, '') || undefined
  const modules = useModuleStore((s) => s.modules)
  const markLearnSectionRead = useModuleStore((s) => s.markLearnSectionRead)
  const markAllLearnSectionsComplete = useModuleStore((s) => s.markAllLearnSectionsComplete)

  const sections = moduleId ? (LEARN_SECTIONS[moduleId] ?? []) : []
  const checks = modules[moduleId ?? '']?.learnSectionChecks ?? {}
  const allDone = sections.length > 0 && sections.every((s) => checks[s.id])

  // IntersectionObserver: mark a section read once it crosses 50% viewport.
  const sectionRefs = useRef<Map<string, HTMLElement>>(new Map())
  useEffect(() => {
    if (!moduleId) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (
            entry.isIntersecting &&
            entry.intersectionRatio >= 0.5 &&
            (entry.target as HTMLElement).getAttribute('data-section-open') !== 'false'
          ) {
            const id = (entry.target as HTMLElement).dataset.sectionId
            if (id) markLearnSectionRead(moduleId, id)
          }
        }
      },
      { threshold: [0.5] }
    )
    for (const el of sectionRefs.current.values()) observer.observe(el)
    return () => observer.disconnect()
  }, [moduleId, markLearnSectionRead, steps.length])

  // Deep link: `#section-id` or `?section=section-id`. Runs once per target,
  // after the sections have mounted. `?section=` exists alongside the hash
  // because the Industry Landscape builds its links with react-router `<Link
  // to>` + query params, and a hash there would collide with the tab state
  // those pages already keep in the query string.
  const deepLinkTarget = (() => {
    const fromHash = location.hash.replace(/^#/, '')
    if (fromHash) return decodeURIComponent(fromHash)
    return new URLSearchParams(location.search).get('section') ?? ''
  })()

  useEffect(() => {
    if (!deepLinkTarget) return
    if (!steps.some((s) => s.id === deepLinkTarget)) return
    // Defer past paint so the section elements exist and layout has settled;
    // `scrollIntoView` on an unmounted/zero-height node is a no-op.
    const raf = requestAnimationFrame(() => {
      document
        .querySelector(`[data-section-id="${deepLinkTarget}"]`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
    return () => cancelAnimationFrame(raf)
  }, [deepLinkTarget, steps])

  return (
    <div className="w-full">
      {/* All sections rendered vertically; each is a workshop scroll-to target */}
      <div className="space-y-6">
        {steps.map((step) => (
          <section
            key={step.id}
            data-section-id={step.id}
            data-section-read="own"
            ref={(el) => {
              if (el) sectionRefs.current.set(step.id, el)
              else sectionRefs.current.delete(step.id)
            }}
            className={`glass-panel p-6 md:p-8 ${READER_SCROLL_MARGIN_CLASS}`}
          >
            {/* The step shows the questions itself, so a section renderer inside it must not repeat them. */}
            <SectionQuestionsContext.Provider value={NO_SECTION_QUESTIONS}>
              {step.steps ? (
                <SubsectionSteps steps={step.steps}>{step.content}</SubsectionSteps>
              ) : (
                step.content
              )}
            </SectionQuestionsContext.Provider>
            <SectionQuestions section={step.id} />
            {moduleId ? <SectionReadControl moduleId={moduleId} sectionId={step.id} /> : null}
          </section>
        ))}
      </div>

      {/* Mark as Read — manual override for users who skim or use screen readers */}
      <div className="flex justify-end mt-6">
        {allDone ? (
          <div className="flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-lg bg-status-success/15 border border-status-success/30 text-status-success text-sm font-semibold">
            <CheckCircle size={16} />
            Reading Complete!
          </div>
        ) : (
          <Button
            variant="ghost"
            type="button"
            data-workshop-target="learn-stepper-complete"
            onClick={() => moduleId && markAllLearnSectionsComplete(moduleId)}
            className="px-6 py-3 min-h-touch bg-status-success text-foreground font-bold rounded-lg hover:bg-status-success/90 transition-colors"
          >
            ✓ Mark as Read
          </Button>
        )}
      </div>
    </div>
  )
}
