// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Learn reader (UX grammar handoff v2.1, section 6.1; owner decisions D2 and D4).
 *
 * One continuous page: every section stays in the DOM (Find in page, `#section` links, workshop
 * cues and screen readers depend on it). This wrapper adds, around any lesson's Learn tab:
 *  - a sticky module map that says "Section n of N" from the scroll position, with Back and Next
 *    jumping between sections and a step strip of the section names (block 12);
 *  - the takeaway and check slots at the end of a section, hidden until text is written for it;
 *  - the "One section at a time" fold view, built and tested behind `FOLD_VIEW_ENABLED` (off).
 *
 * It finds the sections in the page (`[data-section-id]` or `section[id]`, outermost only), so it
 * works the same for `LearnStepper`, `LearnSection` and the plain anchored sections, and a lesson
 * needs no change to get the map. A heading inside it belongs to a section; see `ReaderSection`.
 */
import * as React from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/utils'
import { useModuleStore } from '@/store/useModuleStore'
import {
  CheckYourself,
  ProvenanceLine,
  RoleButton,
  StepStrip,
  verbLabel,
} from '@/components/grammar'
import { FOLD_VIEW_ENABLED, READER_ATTR, READER_MAP_TOP_CLASS } from './readerConfig'
import { idOf, readSections, sectionElement, type MapSection } from './readerDom'
import { useDeepLinkTarget } from './useDeepLinkTarget'
import { SECTION_SLOTS, sectionSlotsFor, type SectionSlotTable } from './sectionSlots'

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export interface LearnReaderProps {
  moduleId: string
  children: React.ReactNode
  /** Show the sticky module map. Off in the Simulation's embed and the phone shell, which have their own chrome. */
  showMap?: boolean
  /** D4: offer "One section at a time". Defaults to the shipped switch, which is off. */
  foldView?: boolean
  /** The takeaways and checks. Defaults to the approved takeaways (`src/data/learnTakeaways.ts`) and the written slots (`src/data/learnSectionSlots.json`, which can be empty). */
  slots?: SectionSlotTable
}

export function LearnReader({
  moduleId,
  children,
  showMap = true,
  foldView = FOLD_VIEW_ENABLED,
  slots = SECTION_SLOTS,
}: LearnReaderProps) {
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const mapRef = React.useRef<HTMLElement | null>(null)
  const listId = React.useId()
  const [sections, setSections] = React.useState<MapSection[]>([])
  const [activeIndex, setActiveIndex] = React.useState(0)
  const [above, setAbove] = React.useState(false)
  const [fold, setFold] = React.useState(false)
  const [listOpen, setListOpen] = React.useState(false)
  const [hosts, setHosts] = React.useState<{ id: string; host: HTMLElement }[]>([])
  const checks = useModuleStore((s) => s.modules[moduleId]?.learnSectionChecks) // eslint-disable-line security/detect-object-injection

  // Find the sections, and find them again when the lesson changes what it shows.
  React.useEffect(() => {
    const root = rootRef.current
    if (!root) return
    let raf = 0
    const refresh = () => {
      const next = readSections(root, moduleId)
      setSections((prev) =>
        prev.length === next.length &&
        prev.every((p, i) => p.id === next[i].id && p.title === next[i].title)
          ? prev
          : next
      )
    }
    refresh()
    const observer = new MutationObserver(() => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(refresh)
    })
    observer.observe(root, { childList: true, subtree: true })
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [moduleId])

  // Which section the reader is in: the last one whose top has crossed the line under the map.
  React.useEffect(() => {
    const root = rootRef.current
    if (!root || sections.length === 0) return
    let raf = 0
    const measure = () => {
      raf = 0
      const line = (mapRef.current?.getBoundingClientRect().bottom ?? 160) + 48
      let current = -1
      sections.forEach((s, i) => {
        const el = sectionElement(root, s.id)
        if (el && el.getBoundingClientRect().top <= line) current = i
      })
      setAbove(current < 0)
      setActiveIndex(Math.max(current, 0))
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(measure)
    }
    measure()
    // The page scrolls inside its own container, and scroll events do not bubble: listen while they go down.
    window.addEventListener('scroll', schedule, { passive: true, capture: true })
    window.addEventListener('resize', schedule)
    return () => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener('scroll', schedule, { capture: true })
      window.removeEventListener('resize', schedule)
    }
  }, [sections])

  const jump = React.useCallback((id: string) => {
    const root = rootRef.current
    const el = root ? sectionElement(root, id) : null
    el?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
  }, [])

  const goTo = (index: number) => {
    const s = sections[index]
    if (!s) return
    setActiveIndex(index)
    setAbove(false)
    jump(s.id)
  }

  // D4: fold every section except the current one to its title. Nothing leaves the page.
  React.useEffect(() => {
    const root = rootRef.current
    if (!root || !foldView) return
    sections.forEach((s, i) => {
      const el = sectionElement(root, s.id)
      if (!el) return
      if (fold && i !== activeIndex) el.setAttribute('data-folded', 'true')
      else el.removeAttribute('data-folded')
    })
    return () => {
      sections.forEach((s) => sectionElement(root, s.id)?.removeAttribute('data-folded'))
    }
  }, [fold, foldView, sections, activeIndex])

  // Escape closes the list of sections.
  React.useEffect(() => {
    if (!listOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setListOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [listOpen])

  // A link to a section (`?section=` or `#id`, from the Assistant, a shared address or `/go/`) must land on it.
  // The page can still grow above the section while it loads (images, lazy parts, glossary markup), so the
  // landing is corrected a few times, until the reader scrolls or presses a key.
  const target = useDeepLinkTarget()
  const haveSections = sections.length > 0
  React.useEffect(() => {
    const root = rootRef.current
    if (!root || !target || !haveSections) return
    let stopped = false
    const stop = () => {
      stopped = true
    }
    const gestures = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
    for (const g of gestures) window.addEventListener(g, stop, { passive: true, once: true })
    const land = () => {
      if (stopped) return
      sectionElement(root, target)?.scrollIntoView({ block: 'start', behavior: 'auto' })
    }
    const timers = [350, 900, 1800, 3500].map((ms) => window.setTimeout(land, ms))
    return () => {
      timers.forEach((id) => window.clearTimeout(id))
      for (const g of gestures) window.removeEventListener(g, stop)
    }
  }, [target, haveSections])

  // A click on a folded section opens it.
  React.useEffect(() => {
    const root = rootRef.current
    if (!root || !foldView || !fold) return
    const onClick = (e: MouseEvent) => {
      const folded = (e.target as HTMLElement).closest<HTMLElement>('[data-folded="true"]')
      if (!folded) return
      const i = sections.findIndex((s) => s.id === idOf(folded))
      if (i >= 0) goTo(i)
    }
    root.addEventListener('click', onClick, true)
    return () => root.removeEventListener('click', onClick, true)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- goTo only reads `sections`, which is listed
  }, [foldView, fold, sections])

  // Takeaway and check slots: a host at the end of each section that has written text, before its tick.
  const slotIds = React.useMemo(
    () => sections.filter((s) => sectionSlotsFor(moduleId, s.id, slots)).map((s) => s.id),
    [sections, moduleId, slots]
  )
  React.useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || slotIds.length === 0) {
      setHosts((h) => (h.length === 0 ? h : []))
      return
    }
    const made: { id: string; host: HTMLElement }[] = []
    for (const id of slotIds) {
      const el = sectionElement(root, id)
      if (!el) continue
      const host = document.createElement('div')
      host.setAttribute('data-section-slots', id)
      const tick = el.querySelector('[data-section-control]')
      const parent = tick?.parentElement ?? el
      parent.insertBefore(host, tick ?? null)
      made.push({ id, host })
    }
    setHosts(made)
    return () => {
      made.forEach((m) => m.host.remove())
    }
  }, [slotIds])

  const total = sections.length
  const doneIds = sections.filter((s) => checks?.[s.id]).map((s) => s.id)
  const current = sections[activeIndex]
  const nextIndex = above ? 0 : activeIndex + 1

  return (
    <div
      ref={rootRef}
      {...{ [READER_ATTR]: '' }}
      data-module-id={moduleId}
      data-fold={foldView && fold ? 'on' : undefined}
      className={cn(
        'w-full',
        // every tracked section lands below the map, whatever margin the lesson gave it
        '[&_[data-section-id]]:scroll-mt-24 [&_section[id]]:scroll-mt-24',
        foldView &&
          fold &&
          "[&_[data-folded='true']]:max-h-24 [&_[data-folded='true']]:cursor-pointer [&_[data-folded='true']]:overflow-hidden"
      )}
    >
      {showMap && total > 1 && current && (
        <nav
          ref={mapRef}
          aria-label="Module map"
          data-testid="module-map"
          className={cn(
            'sticky z-30 mb-4 rounded-2xl border border-border bg-card p-2',
            READER_MAP_TOP_CLASS
          )}
        >
          <div className="flex flex-wrap items-center gap-2">
            <p
              className="type-small min-w-0 flex-1 font-semibold"
              data-testid="module-map-position"
            >
              <span aria-live="polite">
                Section {activeIndex + 1} of {total}
              </span>
              <span className="text-muted-foreground max-sm:hidden"> · {current.title}</span>
            </p>
            <RoleButton
              emphasis="secondary"
              dense
              aria-expanded={listOpen}
              aria-controls={listOpen ? listId : undefined}
              onClick={() => setListOpen((o) => !o)}
            >
              Sections
            </RoleButton>
            <RoleButton
              emphasis="quiet"
              dense
              disabled={activeIndex <= 0}
              onClick={() => goTo(activeIndex - 1)}
            >
              {verbLabel('back')}
            </RoleButton>
            <RoleButton
              emphasis="quiet"
              dense
              disabled={nextIndex >= total}
              onClick={() => goTo(nextIndex)}
            >
              {verbLabel('next')}
            </RoleButton>
            {foldView && (
              <RoleButton
                emphasis="secondary"
                dense
                aria-pressed={fold}
                onClick={() => setFold((f) => !f)}
              >
                {fold ? 'Show all sections on one page' : 'One section at a time'}
              </RoleButton>
            )}
          </div>
          {listOpen && (
            <div
              id={listId}
              data-testid="module-map-list"
              className="mt-2 max-h-[60vh] overflow-y-auto"
            >
              <StepStrip
                label="Sections"
                className="flex-col overflow-visible [&>li]:w-full [&_button]:w-full [&_button]:justify-start [&_button]:text-left"
                steps={sections.map((s) => ({ id: s.id, label: s.title }))}
                currentId={current.id}
                doneIds={doneIds}
                onSelect={(id) => {
                  const i = sections.findIndex((s) => s.id === id)
                  setListOpen(false)
                  if (i >= 0) goTo(i)
                }}
              />
            </div>
          )}
        </nav>
      )}
      {children}
      {hosts.map(({ id, host }) =>
        createPortal(<SectionSlots moduleId={moduleId} sectionId={id} slots={slots} />, host, id)
      )}
    </div>
  )
}

/** The takeaway (with its provenance line) and the check of one section. Each shows only when its text exists. */
function SectionSlots({
  moduleId,
  sectionId,
  slots,
}: {
  moduleId: string
  sectionId: string
  slots: SectionSlotTable
}) {
  const written = sectionSlotsFor(moduleId, sectionId, slots)
  if (!written) return null
  return (
    <div className="mt-6 flex flex-col gap-3">
      {written.takeaway && (
        <div
          data-slot="takeaway"
          className="rounded-2xl border-2 border-highlight-border bg-highlight p-4"
        >
          <p className="type-eyebrow">The key takeaway</p>
          <p className="type-body mt-1">{written.takeaway}</p>
          {/* Every takeaway was reviewed before it was published; the line says so in the grammar's words. */}
          <ProvenanceLine reviewed draftedByAi dateless className="mt-2" />
        </div>
      )}
      {written.check && <CheckYourself questions={written.check} />}
    </div>
  )
}
