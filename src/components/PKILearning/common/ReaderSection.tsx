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
import { READER_SCROLL_MARGIN_CLASS, SECTION_BUDGET_PX, SUBSECTION_ATTR } from './readerConfig'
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

const isHeadingEl = (e: Element) => /^H[2-4]$/.test(e.tagName)

/** The heading a block opens with: itself, or the first element within its first two levels of first children. */
function openingHeading(e: Element): HTMLElement | null {
  let cur: Element | null = e
  for (let depth = 0; depth < 3 && cur; depth++) {
    if (isHeadingEl(cur)) return cur as HTMLElement
    cur = cur.firstElementChild
  }
  return null
}

/** The first element, searching down from `from`, that has two or more direct children opening with a heading. */
function headingContainer(from: Element): Element | null {
  const queue: Element[] = [from]
  while (queue.length > 0) {
    const e = queue.shift() as Element
    const kids = [...e.children]
    if (kids.filter((k) => openingHeading(k)).length >= 2) return e
    for (const k of kids) queue.push(k)
  }
  return null
}

/** The name of the step that holds a section's text before its first heading. */
const LEAD_STEP_LABEL = 'Introduction'

/**
 * The names the step strip shows. The section's heading is already a control (or a heading) with the
 * section's title, so a step must not carry that name again: the first step, when it is named after
 * its section (the text before the first heading), reads "Introduction" and is announced as
 * "Introduction to <section>", so it is also told apart from the Introduction of the next tall section
 * on the page. A later step named like the section, and steps that would still share a name, are
 * numbered ("Examples (2)").
 */
function stepLabels(titles: string[], sectionTitle: string): { label: string; intro?: string }[] {
  const own = squash(sectionTitle).toLowerCase()
  const seen = new Map<string, number>(own ? [[own, 1]] : [])
  return titles.map((title, i) => {
    const key = squash(title).toLowerCase()
    if (i === 0 && own && key === own)
      return { label: LEAD_STEP_LABEL, intro: squash(sectionTitle) }
    const n = (seen.get(key) ?? 0) + 1
    seen.set(key, n)
    return { label: n > 1 ? `${title} (${n})` : title }
  })
}

/**
 * A body close to the budget, or one whose whole section (its heading row and reading tick included)
 * is over it.
 */
function isTall(body: HTMLElement): boolean {
  if (body.getBoundingClientRect().height > SECTION_BUDGET_PX - 200) return true
  const section = body.closest<HTMLElement>('[data-section-id], section[id]')
  return (section?.getBoundingClientRect().height ?? 0) > SECTION_BUDGET_PX
}

const blockHeight = (nodes: HTMLElement[]) =>
  nodes.reduce((sum, n) => sum + n.getBoundingClientRect().height, 0)

/**
 * A section whose body is a flat run of paragraphs and headings (no `ReaderSubsection` wrappers) is split at
 * its headings: the first container with two or more blocks that open with a heading is cut into one group per
 * heading. Text before the first heading is a group named by `leadTitle`. A group that is still close to the
 * screen budget is cut again at the headings inside its tallest block.
 */
function buildGroups(
  container: Element,
  leadTitle: string,
  sectionId: string,
  used: Set<string>,
  depth = 0
): HeadingGroup[] {
  const open = (title: string) => {
    let id = `${sectionId}--${slugify(title) || 'part'}`
    for (let n = 2; used.has(id); n++) id = `${sectionId}--${slugify(title) || 'part'}-${n}`
    used.add(id)
    return { id, title, nodes: [] as HTMLElement[] }
  }
  const groups: HeadingGroup[] = []
  let current: HeadingGroup | null = null
  for (const k of container.children) {
    if (!(k instanceof HTMLElement)) continue
    const h = openingHeading(k)
    if (h) {
      current = open(squash(h.textContent) || leadTitle)
      groups.push(current)
      h.id = h.id || current.id
    } else if (!current) {
      current = open(leadTitle)
      groups.push(current)
    }
    current.nodes.push(k)
  }
  if (depth >= 2) return groups
  // Refine: a group nearly as tall as the budget is cut again inside its tallest block.
  const out: HeadingGroup[] = []
  for (const g of groups) {
    if (blockHeight(g.nodes) <= SECTION_BUDGET_PX - 200) {
      out.push(g)
      continue
    }
    const tallest = g.nodes.reduce((a, b) =>
      b.getBoundingClientRect().height > a.getBoundingClientRect().height ? b : a
    )
    const inner = headingContainer(tallest)
    const subs = inner ? buildGroups(inner, g.title, g.id, used, depth + 1) : []
    if (subs.length < 2) {
      out.push(g)
      continue
    }
    // The blocks around the tallest one ride with the first and last part, so nothing is left unshown.
    const at = g.nodes.indexOf(tallest)
    subs[0].nodes.unshift(...g.nodes.slice(0, at))
    subs[subs.length - 1].nodes.push(...g.nodes.slice(at + 1))
    if (at > 0) subs[0].title = g.title
    out.push(...subs)
  }
  return out
}

/**
 * The title of the section a steps body sits in: its first top-level heading that is not a
 * subsection's own, else its id.
 */
function sectionTitleOf(root: HTMLElement): string {
  const sectionEl = root.closest('[data-section-id]')
  const heading = [...(sectionEl?.querySelectorAll('h1, h2') ?? [])].find(
    (h) => !h.closest(`[${SUBSECTION_ATTR}]`)
  )
  // The heading of a section already read also carries its "(read)" mark, which is not its title.
  const title = heading?.cloneNode(true) as Element | undefined
  title?.querySelectorAll('[data-read-mark]').forEach((mark) => mark.remove())
  return squash(title?.textContent) || (sectionEl?.getAttribute('data-section-id') ?? 'section')
}

function groupByHeadings(root: HTMLElement): HeadingGroup[] {
  const container = headingContainer(root)
  if (!container) return []
  const sectionEl = root.closest('[data-section-id]')
  const sectionId = sectionEl?.getAttribute('data-section-id') ?? 'section'
  const sectionTitle = sectionTitleOf(root)
  return buildGroups(container, sectionTitle, sectionId, new Set())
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
  /**
   * `true`: the section holds `ReaderSubsection`s. `'headings'`: it holds a flat run of text, split at its
   * headings. `'auto'`: decided when the section first draws; steps only if its body is close to the screen
   * budget and has parts to show one at a time.
   */
  steps: boolean | 'headings' | 'auto'
  /** Spacing of the body, so a section keeps the layout it had before it was wrapped. */
  className?: string
  children: React.ReactNode
}) {
  const ref = React.useRef<HTMLDivElement | null>(null)
  const [items, setItems] = React.useState<StepItem[]>([])
  const [active, setActive] = React.useState<string | null>(null)
  const target = useDeepLinkTarget()

  const groupsRef = React.useRef<HeadingGroup[]>([])
  const [auto, setAuto] = React.useState<'subsections' | 'headings' | false | null>(null)
  const mode: 'subsections' | 'headings' | false =
    steps === 'auto'
      ? (auto ?? false)
      : steps === true
        ? 'subsections'
        : steps === 'headings'
          ? 'headings'
          : false

  const subsectionsIn = (root: HTMLElement) =>
    [...root.querySelectorAll<HTMLElement>(`[${SUBSECTION_ATTR}]`)].filter(
      (el) => el.closest('[data-steps-host]') === root
    )

  // 'auto': whether this body needs steps, measured while every part is on screen.
  const decide = (root: HTMLElement): 'subsections' | 'headings' | false => {
    if (!isTall(root)) return false
    if (subsectionsIn(root).length >= 2) return 'subsections'
    groupsRef.current = groupByHeadings(root)
    return groupsRef.current.length >= 2 ? 'headings' : false
  }
  React.useLayoutEffect(() => {
    if (steps !== 'auto' || auto !== null) return
    const root = ref.current
    if (!root) return
    setAuto(decide(root))
  })

  // A body that fitted when it first drew can grow afterwards: the contents rail arrives beside the
  // lesson once its sections are found, and the narrower column makes the text taller. While every
  // part still shows, look again each time the body grows past the budget.
  React.useEffect(() => {
    if (steps !== 'auto' || auto !== false) return
    const root = ref.current
    if (!root || typeof ResizeObserver === 'undefined') return
    // The observer reports the size once when it starts: a body that grew between the first look and
    // now is looked at again then.
    let wasTall = false
    const observer = new ResizeObserver(() => {
      const tall = isTall(root)
      if (tall && !wasTall) {
        const next = decide(root)
        if (next) setAuto(next)
      }
      wasTall = tall
    })
    observer.observe(root)
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- decide only reads the DOM under `ref`
  }, [steps, auto])

  // The subsections that belong to this body, in page order, named by their first heading.
  React.useLayoutEffect(() => {
    if (!mode) return
    const root = ref.current
    if (!root) return
    const found: StepItem[] = []
    if (mode === 'headings') {
      // Cut once, while every part is on screen and can be measured.
      if (groupsRef.current.length === 0) groupsRef.current = groupByHeadings(root)
      groupsRef.current.forEach((g) => found.push({ id: g.id, title: g.title }))
    } else {
      subsectionsIn(root).forEach((el) => {
        const id = el.getAttribute(SUBSECTION_ATTR) ?? ''
        const heading = el.querySelector('h1, h2, h3, h4')
        found.push({
          id,
          title: el.getAttribute('data-subsection-title') || squash(heading?.textContent) || id,
        })
      })
    }
    const labels = stepLabels(
      found.map((f) => f.title),
      sectionTitleOf(root)
    )
    found.forEach((f, i) => Object.assign(f, labels[i]))
    setItems((prev) =>
      prev.length === found.length &&
      prev.every(
        (p, i) =>
          p.id === found[i].id &&
          p.title === found[i].title &&
          p.label === found[i].label &&
          p.intro === found[i].intro
      )
        ? prev
        : found
    )
  })

  const shownId = mode ? (active ?? items[0]?.id ?? null) : null

  // Flat text: show the group of the current step. The rest stays in the page for Find (`until-found`).
  React.useLayoutEffect(() => {
    if (mode !== 'headings' || !shownId) return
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
    if (!mode || !target || !items.some((i) => i.id === target)) return
    setActive(target)
    const raf = requestAnimationFrame(() => {
      ref.current
        ?.querySelector(
          `[${SUBSECTION_ATTR}="${CSS.escape(target)}"], [id="${CSS.escape(target)}"]`
        )
        ?.scrollIntoView({ block: 'start' })
    })
    return () => cancelAnimationFrame(raf)
  }, [mode, target, items])

  const ctx = React.useMemo<StepsContextValue | null>(
    () => (mode === 'subsections' ? { activeId, activate: setActive } : null),
    [mode, activeId]
  )

  const go = (to: number) => {
    const item = items[to]
    if (item) setActive(item.id)
  }

  return (
    <div
      ref={ref}
      data-steps-host=""
      data-subsection-steps={mode ? '' : undefined}
      className={className}
    >
      {mode && items.length > 1 && activeId && (
        <div className="mb-4 flex flex-col gap-2" data-testid="subsection-steps">
          <StepStrip
            label="Subsections"
            className="pb-1 [&_li]:shrink-0 [&_li_button]:max-w-[16rem] [&_li_button>span:nth-child(2)]:truncate"
            steps={items.map((i) => ({
              id: i.id,
              label: i.label ?? i.title,
              // The space is a text node of its own: a flex row draws none, and every reader keeps it.
              extra: i.intro ? (
                <>
                  {' '}
                  <span className="sr-only">to {i.intro}</span>
                </>
              ) : undefined,
            }))}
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
  steps?: boolean | 'headings' | 'auto'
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
  /** The name the strip shows (`stepLabels`): the title, or Introduction for the section's lead text. */
  label?: string
  /** For the Introduction step: the section's title, read after it ("Introduction to <section>"). */
  intro?: string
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
