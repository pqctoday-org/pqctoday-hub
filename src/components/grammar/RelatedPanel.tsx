// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Part I: the related panel (UX grammar v2.1, section 3.4, I6). Inside a page tab it is a list with
 * type chips grouped in TAB_ORDER, never a nested tab bar (X10). In the record viewer (`paged`) it
 * is the board's panel: an eyebrow, one count pill per group (a filter, not a tab bar), the chosen
 * group's records as cards, and a Prev / dots / Next stepper when a group holds more than a page.
 * The Assistant keeps its own ResourceTabBar + ResourceStepper over the same grouping.
 */
import * as React from 'react'
import { ExternalLink } from 'lucide-react'
import { cn } from '@/lib/utils'
import { buttonVariants } from '@/components/ui/button-variants'
import { TAB_ORDER, recordTypeInfo, type ResourceTabKey } from '@/data/recordTypes'
import { TAB_DEFINITIONS } from '@/components/Assistant/resourceTabs'
import { BlockSkeleton } from './BlockFrame'
import { Chip } from './Chip'
import { EmptyState } from './FixedLines'
import { Heading } from './headingLevel'
import { relationApproved, type RelationTable } from './relationPhrase'
import { RoleButton } from './RoleButton'
import { verbLabel } from './verbs'

export interface RelatedItem {
  tag: string
  title: string
  /** The record's `type`: it decides the group (recordTypes[type].tab) and the type chip. */
  type: string
  /** The relation phrase, already filled in. It shows only when `relation` names a pair the owner approved (D12); otherwise the chip shows and no sentence. */
  phrase?: string
  /** The relation's name in the knowledge file (`replaced_by`), so the panel can check that its wording pair is approved. */
  relation?: string
  /** Where the title goes. An address inside the Hub calls `onOpen` (the page routes it); an outside one (`external`) opens in a new tab. */
  href?: string
  external?: boolean
  /** More chips and facts after the title: a status chip, the issuer. */
  extra?: React.ReactNode
  /** A line under the row, for what the reader needs before following the link. */
  note?: React.ReactNode
  /** The record names nothing the Hub holds: the title shows as plain text (no button), and `note` says why. */
  inert?: boolean
}

export interface RelatedPanelProps {
  items: RelatedItem[]
  /** The knowledge file's `relations` section. A phrase shows only for a relation with `approved: true` in it; without this prop no phrase shows. */
  relations?: RelationTable
  onOpen: (tag: string) => void
  /** Shown as the section heading; defaults to "Related". */
  title?: string
  /** The links are still loading: the heading stays and a skeleton shows instead of the empty line. */
  loading?: boolean
  /**
   * The record viewer's form: count pills choose the group (the first is chosen on arrival), the
   * group's records are cards, and a group over a page has a stepper. Left out, every group is
   * listed in full (a References tab holds every row on the page).
   */
  paged?: boolean
  className?: string
}

/** Records on one step of the stepper. */
export const RELATED_PAGE_SIZE = 4

/** Groups items by tab in TAB_ORDER; an item whose type is not in the table goes to "more". */
export function groupRelated(
  items: RelatedItem[]
): { tab: ResourceTabKey; items: RelatedItem[] }[] {
  const byTab = new Map<ResourceTabKey, RelatedItem[]>()
  for (const it of items) {
    const tab = recordTypeInfo(it.type)?.tab ?? 'more'
    byTab.set(tab, [...(byTab.get(tab) ?? []), it])
  }
  return TAB_ORDER.filter((t) => byTab.has(t)).map((tab) => ({ tab, items: byTab.get(tab)! }))
}

function RelatedRow({
  it,
  relations,
  onOpen,
  card,
}: {
  it: RelatedItem
  relations?: RelationTable
  onOpen: (tag: string) => void
  card?: boolean
}) {
  return (
    <li
      className={cn(
        'flex flex-wrap items-center gap-2',
        card && 'rounded-2xl border border-border bg-card px-3 py-2'
      )}
    >
      <Chip family="category" word={recordTypeInfo(it.type)?.type ?? it.type} />
      {it.inert ? (
        <span className="type-small font-semibold">{it.title}</span>
      ) : it.href ? (
        <a
          href={it.href}
          {...(it.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          onClick={(e) => {
            const plain = e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey
            if (!it.external && plain) {
              e.preventDefault()
              onOpen(it.tag)
            }
          }}
          className={cn(
            buttonVariants({ variant: 'quiet', size: 'dense' }),
            'whitespace-normal h-auto text-left'
          )}
        >
          {it.title}
          {it.external && <ExternalLink size={12} aria-hidden="true" />}
        </a>
      ) : (
        <RoleButton emphasis="quiet" dense onClick={() => onOpen(it.tag)}>
          {it.title}
        </RoleButton>
      )}
      {it.phrase && relationApproved(relations, it.relation) && (
        <span className="type-small text-muted-foreground">{it.phrase}</span>
      )}
      {it.extra}
      {!it.inert && <span className="sr-only">{verbLabel('open')}</span>}
      {it.note && <p className="basis-full type-small text-muted-foreground">{it.note}</p>}
    </li>
  )
}

/** The dots of a group's steps: the current one is the long violet dot. */
function StepDots({ count, current }: { count: number; current: number }) {
  const WINDOW = 7
  const start =
    count <= WINDOW ? 0 : Math.min(Math.max(current - Math.floor(WINDOW / 2), 0), count - WINDOW)
  return (
    <span aria-hidden="true" className="flex items-center gap-1">
      {Array.from({ length: Math.min(count, WINDOW) }, (_, i) => (
        <span
          key={start + i}
          className={cn(
            'h-1.5 rounded-full',
            start + i === current ? 'w-3 bg-highlight-border' : 'w-1.5 bg-border'
          )}
        />
      ))}
    </span>
  )
}

export function RelatedPanel({
  items,
  relations,
  onOpen,
  title = 'Related',
  loading,
  paged,
  className,
}: RelatedPanelProps) {
  const groups = groupRelated(items)
  const [chosen, setChosen] = React.useState<ResourceTabKey | null>(null)
  const [pages, setPages] = React.useState<Partial<Record<ResourceTabKey, number>>>({})
  const active = groups.find((g) => g.tab === chosen)?.tab ?? groups[0]?.tab
  return (
    <section data-page-part="I" aria-label={title} className={cn('flex flex-col gap-3', className)}>
      <Heading className={paged ? 'type-eyebrow' : 'type-block-title'}>{title}</Heading>
      {loading ? (
        <div role="status" aria-label={`Loading ${title}`}>
          <BlockSkeleton rows={2} />
        </div>
      ) : groups.length === 0 ? (
        <EmptyState thing="linked records" reason="not-recorded" />
      ) : paged ? (
        <>
          <div
            role="group"
            aria-label={`${title}: record types`}
            className="flex flex-wrap gap-1.5"
          >
            {groups.map((g) => {
              const on = g.tab === active
              return (
                // eslint-disable-next-line no-restricted-syntax -- a count pill of the board's size (28 px), smaller than a role button
                <button
                  key={g.tab}
                  type="button"
                  aria-pressed={on}
                  data-related-pill={g.tab}
                  onClick={() => setChosen(g.tab)}
                  className={cn(
                    'inline-flex min-h-[28px] items-center gap-1 rounded-full px-2.5 py-[3px] text-[11.5px] font-extrabold max-md:min-h-[44px] max-md:px-3.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
                    on
                      ? 'border-2 border-highlight-border bg-highlight text-foreground'
                      : 'border-[1.5px] border-ink bg-card text-fg2 hover:bg-muted-strong'
                  )}
                >
                  {TAB_DEFINITIONS[g.tab].label}
                  <span className="font-semibold text-muted-foreground">{g.items.length}</span>
                </button>
              )
            })}
          </div>
          {groups.map((g) => {
            const pageCount = Math.ceil(g.items.length / RELATED_PAGE_SIZE)
            const page = Math.min(pages[g.tab] ?? 0, pageCount - 1)
            const from = page * RELATED_PAGE_SIZE
            const go = (to: number) => setPages((p) => ({ ...p, [g.tab]: to }))
            return (
              <div key={g.tab} hidden={g.tab !== active} className="flex flex-col gap-2">
                <ul data-related-tab={g.tab} className="flex flex-col gap-2">
                  {g.items.slice(from, from + RELATED_PAGE_SIZE).map((it) => (
                    <RelatedRow key={it.tag} it={it} relations={relations} onOpen={onOpen} card />
                  ))}
                </ul>
                {pageCount > 1 && (
                  <div
                    data-related-stepper
                    className="flex items-center justify-between gap-2 type-small"
                  >
                    <RoleButton
                      emphasis="quiet"
                      dense
                      disabled={page === 0}
                      onClick={() => go(page - 1)}
                    >
                      ‹ Prev
                    </RoleButton>
                    <StepDots count={pageCount} current={page} />
                    <span className="text-muted-foreground">
                      {from + 1}–{Math.min(from + RELATED_PAGE_SIZE, g.items.length)} of{' '}
                      {g.items.length}
                    </span>
                    <RoleButton
                      emphasis="secondary"
                      dense
                      disabled={page === pageCount - 1}
                      onClick={() => go(page + 1)}
                    >
                      Next ›
                    </RoleButton>
                  </div>
                )}
              </div>
            )
          })}
        </>
      ) : (
        groups.map((g) => (
          <ul key={g.tab} data-related-tab={g.tab} className="flex flex-col gap-1">
            {g.items.map((it) => (
              <RelatedRow key={it.tag} it={it} relations={relations} onOpen={onOpen} />
            ))}
          </ul>
        ))
      )}
    </section>
  )
}
