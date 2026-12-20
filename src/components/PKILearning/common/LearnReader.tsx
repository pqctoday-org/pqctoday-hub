// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Learn reader:
 *  - a contents rail ("Contents") that lists the sections, marks the one the reader is in from the
 *    scroll position and jumps to one on a click; it sits beside the lesson from 1,024 px and above
 *    it on a phone;
 *  - uniform section folding: every Learn section folds under its heading and a one-line summary
 *    drawn from its own text; only the first starts open (or the deep-linked section when `?section=`
 *    or `#id` is present), with an "Open all" button. Closed sections stay in the DOM with
 *    `hidden="until-found"` so Find in page reaches them where supported (Chromium/Firefox; Safari
 *    users can click Open all), and printing expands every section;
 *  - the takeaway and check slots at the end of a section, hidden until text is written for it.
 *
 * It finds the sections in the page (`[data-section-id]` or `section[id]`, outermost only), so it
 * works the same for `LearnStepper`, `LearnSection` and plain anchored sections.
 */
import * as React from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/utils'
import { useModuleStore } from '@/store/useModuleStore'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import {
  CheckYourself,
  ContentsRail,
  Expander,
  ProvenanceLine,
  RoleButton,
} from '@/components/grammar'
import {
  FOLD_VIEW_ENABLED,
  READER_ATTR,
  READER_MAP_TOP_CLASS,
  READER_SCROLL_MARGIN_PX,
  SECTION_SELECTOR,
} from './readerConfig'
import { idOf, readSections, sectionElement, type MapSection } from './readerDom'
import { useDeepLinkTarget } from './useDeepLinkTarget'
import { SECTION_SLOTS, sectionSlotsFor, type SectionSlotTable } from './sectionSlots'

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Finds the original top heading element inside a section so the fold header does not duplicate it. */
function findOriginalHeading(el: HTMLElement): HTMLElement | null {
  const marked = el.querySelector<HTMLElement>('[data-learn-section-heading] > h2')
  if (marked) return marked
  const inspectContainer = (container: HTMLElement): HTMLElement | null => {
    for (const child of Array.from(container.children) as HTMLElement[]) {
      if (child.hasAttribute('data-section-fold-header')) continue
      if (child.hasAttribute('data-steps-host')) return inspectContainer(child)
      if (/^H[1-4]$/.test(child.tagName)) return child
      // Common pattern: a flex header row containing an icon + h2/h3 (no body content)
      const heading = child.querySelector<HTMLElement>(':scope > h2, :scope > h3')
      if (
        heading &&
        child.children.length <= 3 &&
        !child.querySelector(
          'p, ul, ol, table, button, [data-section-control], [data-section-slots]'
        )
      ) {
        return child
      }
      break
    }
    return null
  }
  return inspectContainer(el)
}

export interface LearnReaderProps {
  moduleId: string
  children: React.ReactNode
  /** Show the sticky module map. Off in the Simulation's embed and the phone shell, which have their own chrome. */
  showMap?: boolean
  /** Fold sections under heading + one-line summary, first open. Defaults to `FOLD_VIEW_ENABLED`. */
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
  const [sections, setSections] = React.useState<MapSection[]>([])
  const [activeIndex, setActiveIndex] = React.useState(0)
  const [openIds, setOpenIds] = React.useState<Set<string>>(() => new Set())
  const initializedForModuleRef = React.useRef<string>('')
  const [foldHosts, setFoldHosts] = React.useState<{ id: string; host: HTMLElement }[]>([])
  const [hosts, setHosts] = React.useState<{ id: string; host: HTMLElement }[]>([])
  const [containerWidth, setContainerWidth] = React.useState(0)
  const checks = useModuleStore((s) => s.modules[moduleId]?.learnSectionChecks) // eslint-disable-line security/detect-object-injection
  const target = useDeepLinkTarget()

  // Measure available content width after docking (not a page-wide breakpoint) so
  // the 260 px contents column yields to a compact section selector before article
  // text cramps when Assistant is open.
  React.useEffect(() => {
    const root = rootRef.current
    if (!root || typeof ResizeObserver === 'undefined') return
    const update = () => setContainerWidth(Math.round(root.getBoundingClientRect().width))
    update()
    const ro = new ResizeObserver(update)
    ro.observe(root)
    return () => ro.disconnect()
  }, [])

  // Find the sections, and find them again when the lesson changes what it shows.
  React.useEffect(() => {
    const root = rootRef.current
    if (!root) return
    let raf = 0
    const refresh = () => {
      const next = readSections(root, moduleId)
      setSections((prev) =>
        prev.length === next.length &&
        prev.every(
          (p, i) =>
            p.id === next[i].id && p.title === next[i].title && p.summary === next[i].summary
        )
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

  // Seed which section starts open: only the first section (or the deep-linked target if present).
  React.useEffect(() => {
    if (sections.length === 0) return
    if (initializedForModuleRef.current !== moduleId) {
      initializedForModuleRef.current = moduleId
      const targetMatch = target && sections.some((s) => s.id === target) ? target : null
      setOpenIds(new Set([targetMatch ?? sections[0].id]))
      return
    }
    if (target && sections.some((s) => s.id === target)) {
      setOpenIds((prev) => {
        if (prev.has(target)) return prev
        const next = new Set(prev)
        next.add(target)
        return next
      })
    }
  }, [moduleId, sections, target])

  // Which section the reader is in: the last one whose top has crossed the line under the map.
  React.useEffect(() => {
    const root = rootRef.current
    if (!root || sections.length === 0) return
    let raf = 0
    const measure = () => {
      raf = 0
      let area: HTMLElement | null = root.parentElement
      while (area && !/(auto|scroll)/.test(getComputedStyle(area).overflowY)) {
        area = area.parentElement
      }
      const areaTop = area ? Math.max(area.getBoundingClientRect().top, 0) : 0
      const line = areaTop + READER_SCROLL_MARGIN_PX + 64
      let current = -1
      sections.forEach((s, i) => {
        const el = sectionElement(root, s.id)
        if (el && el.getBoundingClientRect().top <= line) current = i
      })
      setActiveIndex(Math.max(current, 0))
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener('scroll', schedule, { passive: true, capture: true })
    window.addEventListener('resize', schedule)
    return () => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener('scroll', schedule, { capture: true })
      window.removeEventListener('resize', schedule)
    }
  }, [sections])

  const openSection = React.useCallback((id: string) => {
    setOpenIds((prev) => {
      if (prev.has(id)) return prev
      const next = new Set(prev)
      next.add(id)
      return next
    })
  }, [])

  const toggleSection = React.useCallback((id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const jump = React.useCallback(
    (id: string) => {
      openSection(id)
      const root = rootRef.current
      const el = root ? sectionElement(root, id) : null
      el?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
    },
    [openSection]
  )

  const goTo = (index: number) => {
    const s = sections[index]
    if (!s) return
    setActiveIndex(index)
    jump(s.id)
  }

  const foldingActive = foldView && sections.length >= 2
  const sectionIdsKey = sections.map((s) => s.id).join('\u0000')

  // Inject one fold-header portal host at the top of each section without reparenting React children.
  React.useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || !foldingActive) {
      setFoldHosts((prev) => (prev.length === 0 ? prev : []))
      return
    }
    const made: {
      id: string
      host: HTMLElement
      el: HTMLElement
      origHeading: HTMLElement | null
    }[] = []
    for (const s of sections) {
      const el = sectionElement(root, s.id)
      if (!el) continue
      const origHeading = findOriginalHeading(el)
      if (origHeading) {
        origHeading.setAttribute('data-fold-orig-heading', 'true')
        origHeading.setAttribute('hidden', '')
      }
      el.setAttribute('data-section-fold-managed', 'true')
      const host = document.createElement('div')
      host.setAttribute('data-section-fold-header', s.id)
      el.insertBefore(host, el.firstChild)
      made.push({ id: s.id, host, el, origHeading })
    }
    setFoldHosts(made.map(({ id, host }) => ({ id, host })))
    return () => {
      for (const m of made) {
        m.host.remove()
        m.el.removeAttribute('data-section-fold-managed')
        m.el.removeAttribute('data-section-open')
        m.origHeading?.removeAttribute('data-fold-orig-heading')
        m.origHeading?.removeAttribute('hidden')
        for (const child of Array.from(m.el.children)) {
          if (child.getAttribute('hidden') === 'until-found') {
            child.removeAttribute('hidden')
          }
        }
        m.el.querySelectorAll('[data-section-slots]').forEach((h) => {
          if (h.getAttribute('hidden') === 'until-found') h.removeAttribute('hidden')
        })
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed by sectionIdsKey so summary/title updates don't tear down hosts
  }, [foldingActive, sectionIdsKey])

  // Apply `hidden="until-found"` to closed sections' body children so Find in page can still match them.
  React.useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || !foldingActive) return
    for (const s of sections) {
      const el = sectionElement(root, s.id)
      if (!el) continue
      const isOpen = openIds.has(s.id)
      el.setAttribute('data-section-open', isOpen ? 'true' : 'false')
      for (const child of Array.from(el.children)) {
        if (child.hasAttribute('data-section-fold-header')) continue
        if (child.hasAttribute('data-fold-orig-heading')) continue
        if (isOpen) {
          if (child.getAttribute('hidden') === 'until-found') {
            child.removeAttribute('hidden')
          }
        } else {
          child.setAttribute('hidden', 'until-found')
        }
      }
      el.querySelectorAll('[data-section-slots]').forEach((h) => {
        if (isOpen) {
          if (h.getAttribute('hidden') === 'until-found') h.removeAttribute('hidden')
        } else {
          h.setAttribute('hidden', 'until-found')
        }
      })
    }
  }, [foldingActive, sections, openIds, foldHosts])

  // Reveal a closed section automatically when browser Find in page matches text inside it.
  React.useEffect(() => {
    const root = rootRef.current
    if (!root || !foldingActive) return
    const onBeforeMatch = (e: Event) => {
      const targetEl = e.target as HTMLElement | null
      const sec = targetEl?.closest<HTMLElement>(SECTION_SELECTOR)
      const id = sec ? idOf(sec) : ''
      if (id) openSection(id)
    }
    root.addEventListener('beforematch', onBeforeMatch, true)
    return () => root.removeEventListener('beforematch', onBeforeMatch, true)
  }, [foldingActive, openSection])

  // A link to a section (`?section=` or `#id`, from the Assistant, a shared address or `/go/`) must land on it.
  const haveSections = sections.length > 0
  React.useEffect(() => {
    const root = rootRef.current
    if (!root || !target || !haveSections) return
    openSection(target)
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
  }, [target, haveSections, openSection])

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
      if (foldingActive && !openIds.has(id)) {
        host.setAttribute('hidden', 'until-found')
      }
      const tick = el.querySelector('[data-section-read="injected"], [data-section-control]')
      const parent = tick?.parentElement ?? el
      parent.insertBefore(host, tick ?? null)
      made.push({ id, host })
    }
    setHosts(made)
    return () => {
      made.forEach((m) => m.host.remove())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- openIds is synced by the folding effect
  }, [slotIds, foldingActive])

  const total = sections.length
  const doneIds = sections.filter((s) => checks?.[s.id]).map((s) => s.id)
  const current = sections[activeIndex]
  const rail = showMap && total > 1 && current
  const allOpen = foldingActive && sections.every((s) => openIds.has(s.id))
  const sectionById = React.useMemo(() => new Map(sections.map((s) => [s.id, s])), [sections])

  const handleToggleAll = () => {
    if (allOpen) {
      setOpenIds(new Set(sections[0] ? [sections[0].id] : []))
    } else {
      setOpenIds(new Set(sections.map((s) => s.id)))
    }
  }

  const compactNav = rail && containerWidth > 0 && containerWidth < 860
  const foldControls = foldingActive ? (
    <>
      <p className="type-small text-muted-foreground">
        {sections.length} sections · {openIds.size} open
      </p>
      <RoleButton emphasis="secondary" dense onClick={handleToggleAll}>
        {allOpen ? 'Close all' : 'Open all'}
      </RoleButton>
    </>
  ) : null

  return (
    <div
      ref={rootRef}
      {...{ [READER_ATTR]: '' }}
      data-module-id={moduleId}
      data-fold={foldingActive ? 'on' : undefined}
      data-nav-mode={compactNav ? 'compact' : rail ? 'rail' : 'none'}
      className={cn(
        'w-full',
        // every tracked section lands below the top of the page, whatever margin the lesson gave it
        '[&_[data-section-id]]:scroll-mt-24 [&_section[id]]:scroll-mt-24',
        rail && !compactNav && 'grid items-start gap-5 lg:grid-cols-[260px_minmax(0,1fr)]',
        compactNav && 'flex flex-col gap-3'
      )}
    >
      {rail && compactNav ? (
        <aside
          data-testid="module-map"
          aria-label="Current section"
          className="flex flex-wrap items-center gap-2 border-b border-border pb-2"
        >
          <FilterDropdown
            label="Section"
            selectedId={current.id}
            items={sections.map((s, idx) => ({
              id: s.id,
              label: `${String(idx + 1).padStart(2, '0')} · ${s.title}`,
            }))}
            onSelect={(id) => {
              const i = sections.findIndex((s) => s.id === id)
              if (i >= 0) goTo(i)
            }}
            size="sm"
            noContainer
            hideDefaultOption
          />
          {/* One row of controls, so the lesson's own text starts higher. */}
          <div className="ml-auto flex items-center gap-3">{foldControls}</div>
        </aside>
      ) : rail ? (
        <aside
          data-testid="module-map"
          className={cn('flex flex-col gap-2 lg:sticky', READER_MAP_TOP_CLASS)}
        >
          <ContentsRail
            items={sections.map((s) => ({ id: s.id, label: s.title }))}
            currentId={current.id}
            doneIds={doneIds}
            onSelect={(id) => {
              const i = sections.findIndex((s) => s.id === id)
              if (i >= 0) goTo(i)
            }}
            className="max-lg:max-h-[60vh] max-lg:overflow-y-auto lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto"
          />
        </aside>
      ) : null}
      <div className="min-w-0">
        {!compactNav && foldControls && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
            {foldControls}
          </div>
        )}
        {children}
      </div>
      {foldHosts.map(({ id, host }, idx) => {
        const s = sectionById.get(id)
        if (!s) return null
        return createPortal(
          <SectionFoldHeader
            index={idx + 1}
            title={s.title}
            summary={s.summary}
            isOpen={openIds.has(id)}
            isRead={Boolean(checks?.[id])}
            onToggle={() => toggleSection(id)}
          />,
          host,
          id
        )
      })}
      {hosts.map(({ id, host }) =>
        createPortal(<SectionSlots moduleId={moduleId} sectionId={id} slots={slots} />, host, id)
      )}
    </div>
  )
}

/** Fold header injected at the top of each tracked section in LearnReader. */
function SectionFoldHeader({
  index,
  title,
  summary,
  isOpen,
  isRead,
  onToggle,
}: {
  index: number
  title: string
  summary: string
  isOpen: boolean
  isRead: boolean
  onToggle: () => void
}) {
  const num = String(index).padStart(2, '0')
  return (
    <div className="border-t border-border pt-3 first:border-t-0 first:pt-0">
      <Expander
        open={isOpen}
        onOpenChange={() => onToggle()}
        className="border-b-0 bg-transparent"
        title={
          <span className="min-w-0 flex-1">
            <span className="type-eyebrow mb-1 block">Section {num}</span>
            <h2 className="type-section-title m-0 min-w-0 whitespace-normal text-heading">
              {title}
              {isRead && (
                <span data-read-mark className="type-small ml-2 font-normal text-status-success">
                  (read)
                </span>
              )}
            </h2>
            {!isOpen && summary && (
              <span className="type-small mt-1 block line-clamp-1 font-normal text-muted-foreground">
                {summary}
              </span>
            )}
          </span>
        }
      >
        {null}
      </Expander>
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
          className="border-l-[3px] border-l-highlight-border bg-highlight px-5 py-4"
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
