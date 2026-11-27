// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The two levels of the Learn reader (UX grammar handoff v2.1, section 6.1, point 2).
 *
 *  - `ReaderSection`: a tracked section. It has an id (`data-section-id`), a reading tick (drawn by
 *    the lesson's `useSectionAnchors` or by `LearnStepper`, the same as for every other section) and a
 *    link (`?section=<id>`). No heading may sit outside one.
 *  - `ReaderSubsection`: a heading and its text inside a section. It has an anchor and no progress of
 *    its own.
 *
 * Decision D2: a section taller than the 1,800 px budget shows its subsections as steps inside the
 * section (`steps`). Every subsection stays in the page: the ones not shown carry
 * `hidden="until-found"`, so Find in page still finds their text and opens the step that has it.
 * The section keeps one id, and no text is shortened.
 */
import * as React from 'react'
import { cn } from '@/lib/utils'
import { RoleButton, StepStrip, verbLabel } from '@/components/grammar'
import { useDeepLinkTarget } from './useDeepLinkTarget'
import { READER_SCROLL_MARGIN_CLASS, SUBSECTION_ATTR } from './readerConfig'
import { slugify } from '@/components/grammar'
import { squash } from './readerDom'

interface StepsContextValue {
  activeId: string | null
  activate: (id: string) => void
}

const StepsContext = React.createContext<StepsContextValue | null>(null)

interface HeadingGroup {
  id: string
  title: string
  nodes: HTMLElement[]
}

/**
 * A section whose body is a flat run of paragraphs and headings (no `ReaderSubsection` wrappers) is split at
 * its headings: the first container with two or more headings among its direct children is cut into one group
 * per heading. Text before the first heading is a group named by the section's own title.
 */
function groupByHeadings(root: HTMLElement): HeadingGroup[] {
  const isHeading = (e: Element) => /^H[2-4]$/.test(e.tagName)
  const queue: Element[] = [root]
  let container: Element | null = null
  while (queue.length > 0) {
    const e = queue.shift() as Element
    const kids = [...e.children]
    if (kids.filter(isHeading).length >= 2) {
      container = e
      break
    }
    for (const k of kids) queue.push(k)
  }
  if (!container) return []
  const sectionEl = root.closest('[data-section-id]')
  const sectionId = sectionEl?.getAttribute('data-section-id') ?? 'section'
  const sectionTitle = squash(sectionEl?.querySelector('h1, h2')?.textContent) || sectionId
  const groups: HeadingGroup[] = []
  const used = new Set<string>()
  const open = (title: string) => {
    let id = `${sectionId}--${slugify(title) || 'part'}`
    for (let n = 2; used.has(id); n++) id = `${sectionId}--${slugify(title) || 'part'}-${n}`
    used.add(id)
    const g: HeadingGroup = { id, title, nodes: [] }
    groups.push(g)
    return g
  }
  let current: HeadingGroup | null = null
  for (const k of container.children) {
    if (!(k instanceof HTMLElement)) continue
    if (isHeading(k)) current = open(squash(k.textContent) || sectionTitle)
    else if (!current) current = open(sectionTitle)
    current.nodes.push(k)
    if (isHeading(k)) k.id = k.id || current.id
  }
  return groups
}

/**
 * D2: the steps of a tall section. It wraps the section's body, draws the step strip and Back / Next
 * above it, and tells each `ReaderSubsection` inside whether it is the one shown. With `steps` off
 * it is a plain wrapper: every subsection shows.
 */
export function SubsectionSteps({
  steps,
  className,
  children,
}: {
  /** `true`: the section holds `ReaderSubsection`s. `'headings'`: it holds a flat run of text, split at its headings. */
  steps: boolean | 'headings'
  /** Spacing of the body, so a section keeps the layout it had before it was wrapped. */
  className?: string
  children: React.ReactNode
}) {
  const ref = React.useRef<HTMLDivElement | null>(null)
  const [items, setItems] = React.useState<StepItem[]>([])
  const [active, setActive] = React.useState<string | null>(null)
  const target = useDeepLinkTarget()

  const groupsRef = React.useRef<HeadingGroup[]>([])

  // The subsections that belong to this body, in page order, named by their first heading.
  React.useLayoutEffect(() => {
    if (!steps) return
    const root = ref.current
    if (!root) return
    const found: StepItem[] = []
    if (steps === 'headings') {
      groupsRef.current = groupByHeadings(root)
      groupsRef.current.forEach((g) => found.push({ id: g.id, title: g.title }))
    } else {
      root.querySelectorAll<HTMLElement>(`[${SUBSECTION_ATTR}]`).forEach((el) => {
        if (el.closest('[data-steps-host]') !== root) return
        const id = el.getAttribute(SUBSECTION_ATTR) ?? ''
        const heading = el.querySelector('h1, h2, h3, h4')
        found.push({
          id,
          title: el.getAttribute('data-subsection-title') || squash(heading?.textContent) || id,
        })
      })
    }
    setItems((prev) =>
      prev.length === found.length &&
      prev.every((p, i) => p.id === found[i].id && p.title === found[i].title)
        ? prev
        : found
    )
  })

  const shownId = steps ? (active ?? items[0]?.id ?? null) : null

  // Flat text: show the group of the current step. The rest stays in the page for Find (`until-found`).
  React.useLayoutEffect(() => {
    if (steps !== 'headings' || !shownId) return
    const cleanups: (() => void)[] = []
    for (const g of groupsRef.current) {
      for (const node of g.nodes) {
        if (g.id === shownId) node.removeAttribute('hidden')
        else node.setAttribute('hidden', 'until-found')
        const open = () => setActive(g.id)
        node.addEventListener('beforematch', open)
        cleanups.push(() => node.removeEventListener('beforematch', open))
      }
    }
    return () => cleanups.forEach((c) => c())
  })

  const activeId = shownId
  const index = items.findIndex((i) => i.id === activeId)

  // A link to a subsection (`#id`) opens its step and lands on it.
  React.useEffect(() => {
    if (!steps || !target || !items.some((i) => i.id === target)) return
    setActive(target)
    const raf = requestAnimationFrame(() => {
      ref.current
        ?.querySelector(
          `[${SUBSECTION_ATTR}="${CSS.escape(target)}"], [id="${CSS.escape(target)}"]`
        )
        ?.scrollIntoView({ block: 'start' })
    })
    return () => cancelAnimationFrame(raf)
  }, [steps, target, items])

  const ctx = React.useMemo<StepsContextValue | null>(
    () => (steps ? { activeId, activate: setActive } : null),
    [steps, activeId]
  )

  const go = (to: number) => {
    const item = items[to]
    if (item) setActive(item.id)
  }

  return (
    <div
      ref={ref}
      data-steps-host=""
      data-subsection-steps={steps ? '' : undefined}
      className={className}
    >
      {steps && items.length > 1 && activeId && (
        <div className="mb-4 flex flex-col gap-2" data-testid="subsection-steps">
          <StepStrip
            label="Subsections"
            steps={items.map((i) => ({ id: i.id, label: i.title }))}
            currentId={activeId}
            onSelect={(id) => setActive(id)}
          />
          <div className="flex flex-wrap items-center gap-2">
            <span className="type-small text-muted-foreground">
              Step {index + 1} of {items.length}
            </span>
            <RoleButton emphasis="quiet" dense disabled={index <= 0} onClick={() => go(index - 1)}>
              {verbLabel('back')}
            </RoleButton>
            <RoleButton
              emphasis="quiet"
              dense
              disabled={index >= items.length - 1}
              onClick={() => go(index + 1)}
            >
              {verbLabel('next')}
            </RoleButton>
          </div>
        </div>
      )}
      <StepsContext.Provider value={ctx}>{children}</StepsContext.Provider>
    </div>
  )
}

export interface ReaderSectionProps {
  /** Must match the module manifest's `learnSections[].id` where the manifest declares one. */
  sectionId: string
  /** D2: show the subsections as steps. Set it for a section taller than the budget. `'headings'` splits a flat body at its headings. */
  steps?: boolean | 'headings'
  /**
   * What the section is for, where it is not plain reading: the module's prerequisites ("Before you
   * start") or its end-of-module card (workshop and resources). Both keep their section ids.
   */
  kind?: 'prerequisites' | 'end'
  /**
   * No panel of its own: for a section made of several cards that already have theirs. The section
   * keeps its id and its place in the map; its cards sit under it as subsections. `className` then
   * sets the spacing between them (8 by default).
   */
  bare?: boolean
  /** Classes for the body wrapper, for spacing between what the section holds (`space-y-4`). */
  bodyClassName?: string
  className?: string
  children: React.ReactNode
}

interface StepItem {
  id: string
  title: string
}

export function ReaderSection({
  sectionId,
  steps = false,
  kind,
  bare = false,
  bodyClassName,
  className,
  children,
}: ReaderSectionProps) {
  return (
    <section
      data-section-id={sectionId}
      data-reader-section=""
      data-reader-kind={kind}
      className={cn(
        bare ? undefined : 'glass-panel p-6',
        READER_SCROLL_MARGIN_CLASS,
        bare ? undefined : className
      )}
    >
      <SubsectionSteps
        steps={steps}
        className={cn(bare && 'space-y-8', bare && className, bodyClassName)}
      >
        {children}
      </SubsectionSteps>
    </section>
  )
}

export interface ReaderSubsectionProps {
  /** The anchor: `#<id>` (or `?section=<id>` on a lesson that routes it) lands on this subsection. */
  subsectionId: string
  /** The step's name where the subsection has no heading of its own; text the page already shows. */
  title?: string
  className?: string
  children: React.ReactNode
}

export function ReaderSubsection({
  subsectionId,
  title,
  className,
  children,
}: ReaderSubsectionProps) {
  const steps = React.useContext(StepsContext)
  const ref = React.useRef<HTMLDivElement | null>(null)
  const activate = steps?.activate
  const shown = !steps || steps.activeId === null || steps.activeId === subsectionId

  // A step that is not shown stays in the page: `hidden="until-found"` keeps its text findable. React's
  // types know only the boolean form of `hidden`, so the attribute is set here.
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    if (shown) el.removeAttribute('hidden')
    else el.setAttribute('hidden', 'until-found')
  }, [shown])

  // Find in page found text in a step that is not shown: open that step.
  React.useEffect(() => {
    const el = ref.current
    if (!el || !activate) return
    const open = () => activate(subsectionId)
    el.addEventListener('beforematch', open)
    return () => el.removeEventListener('beforematch', open)
  }, [activate, subsectionId])

  return (
    <div
      ref={ref}
      id={subsectionId}
      {...{ [SUBSECTION_ATTR]: subsectionId }}
      data-subsection-title={title}
      className={cn(READER_SCROLL_MARGIN_CLASS, className)}
    >
      {children}
    </div>
  )
}
