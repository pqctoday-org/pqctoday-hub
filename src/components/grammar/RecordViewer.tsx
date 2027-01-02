// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Part H: the one record viewer (UX grammar v2.1, section 3.1, V1 to V9). One right-hand drawer
 * for every record type; on a phone a bottom sheet of min(78dvh, 680px) with the title row and
 * the actions pinned. It replaces the nine viewer patterns; the page lanes switch to it one by one.
 *
 * Enter on a focused row opens it (RecordRow, DataTable). Esc closes it and returns focus to the
 * row that opened it. Ask Assistant replaces the viewer with the Assistant (one right panel), which
 * shows "Back to record" (`recordReturn.ts`, `RecordReturnBar.tsx`).
 *
 * The viewer sits at the panel layer (`z-panel`) by default, above the top bar: a page passes no
 * `className` for that. Its V8 slot is filled from the knowledge file's links through the shared
 * adapter (`relatedAdapter.tsx`) when the record brings no `related` list of its own.
 */
import * as React from 'react'
import { ChevronLeft, ChevronRight, ExternalLink, MoreHorizontal, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useOverlayEscape } from '@/hooks/useOverlayEscape'
import { StoryRow } from '@/components/storybook'
import { labelFor } from '@/data/recordTypes'
import { Chip, type ChipProps } from './Chip'
import { ClosedSection } from './ClosedSection'
import { ProvenanceLine, type ProvenanceLineProps } from './FixedLines'
import { NextAction, type NextActionProps } from './LearningFrame'
import type { RelationTable } from './relationPhrase'
import { HeadingLevelProvider, Heading } from './headingLevel'
import { RelatedPanel, type RelatedItem } from './RelatedPanel'
import { useRelatedRecords } from './relatedAdapter'
import { useRecordReturnStore, useViewerReplaced } from './recordReturn'
import { RoleButton, roleButtonClass } from './RoleButton'
import { verbIcon, verbLabel } from './verbs'

export interface ViewerFact {
  /** A field key: it is shown through the label dictionary (D6), so `OrgName` reads "Issued by". */
  key: string
  value: string
  /** Show the whole value, not one sentence (a "via module" note names its module and certificate number). */
  full?: boolean
  /** The label to show, when the key is not a field name (a fact the page works out itself). Without it the key goes through the label dictionary. */
  label?: string
}

export interface ViewerRecord {
  /** The tag: the single ID (V1, mono). */
  tag: string
  /** The record's type chip text, e.g. "Threat". */
  typeLabel: string
  /** V3: leave the raw ID out of the metadata block (a record nobody looks up by its ID). */
  hideTag?: boolean
  /** V1: the status chip, if the type has one. */
  status?: ChipProps
  /** V1: more chips after the status chip (a freshness chip). */
  chips?: ChipProps[]
  /** V2: the title. Null shows the tag and, with `titleFromSummary`, the note. */
  title: string | null
  titleFromSummary?: boolean
  /** V3: identity line. Fields use dictionary labels. */
  issuedBy?: string
  date?: string
  /** V3: one more line under the identity line (the document's own dates, kept apart from the date the record was checked). */
  identityNote?: string
  /** V9: the page keeps this record (Save is a toggle: `aria-pressed`). */
  saved?: boolean
  /** V4: summary + the provenance line. A record that is not a reviewed record (a revision log entry) leaves the line out. */
  summary?: string
  provenance?: ProvenanceLineProps
  /** V4: the page's own one line on what was checked and what was not, in place of the provenance line. */
  trustNote?: string
  /** Ladder level 3: one Hub step + one "with your own tools" step, shown directly after the summary. */
  nextAction?: NextActionProps
  /** V5: key facts. Long free text shows one sentence and "…". */
  facts?: ViewerFact[]
  /** V6: the type's own detail panel. */
  detail?: React.ReactNode
  /** V7: "Source & trust". */
  sourceAndTrust?: React.ReactNode
  /** V8: related records. Left out, the viewer reads them from the knowledge file's links by tag (the shared adapter); a page gives a list only for a record the file does not hold. */
  related?: RelatedItem[]
  /** V9: the page of the record, for Open. */
  href?: string
}

export interface ViewerNavigation {
  noun: string
  position: number
  total: number
  onPrevious?: () => void
  onNext?: () => void
}

export interface RecordViewerProps {
  /** The open record, or null for closed. */
  record: ViewerRecord | null
  onClose: () => void
  onAskAssistant: (tag: string) => void
  onSave?: (tag: string) => void
  /** The record is already saved: the Save action carries `aria-pressed`. */
  saved?: boolean
  onCopyLink: (tag: string) => void
  onOpenRelated: (tag: string) => void
  /** The knowledge file's `relations` section: a related record's phrase shows only for a pair with `approved: true` (D12). */
  relations?: RelationTable
  /** The ⋯ menu: Endorse and Flag. */
  onEndorse?: (tag: string) => void
  onFlag?: (tag: string) => void
  navigation?: ViewerNavigation
  /**
   * The document itself, when the page has a public link to it (the Library). Given, it is the
   * first and primary action, opening in a new tab, and Copy link steps down to secondary.
   */
  openSource?: { href: string; label: string }
  className?: string
}

const CAP = 'min(78dvh,680px)'

function isPhoneViewport(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(max-width: 767px)').matches
    : false
}

/** One sentence and "…" for long free text. */
export function firstSentence(text: string): string {
  const m = /^(.+?[.!?])(\s|$)/.exec(text.trim())
  if (m && m[1].length < text.trim().length) return `${m[1]} …`
  return text.trim().length > 160 ? `${text.trim().slice(0, 157).trimEnd()} …` : text.trim()
}

export function RecordViewer({
  record,
  onClose,
  onAskAssistant,
  onSave,
  saved,
  onCopyLink,
  onOpenRelated,
  relations,
  onEndorse,
  onFlag,
  navigation,
  openSource,
  className,
}: RecordViewerProps) {
  const opener = React.useRef<HTMLElement | null>(null)
  const panel = React.useRef<HTMLElement | null>(null)
  const [expanded, setExpanded] = React.useState(false)
  const [menu, setMenu] = React.useState(false)
  const tag = record?.tag ?? null
  // Ask Assistant replaced the viewer: it steps aside while the Assistant shows, and comes back with "Back to record".
  const replaced = useViewerReplaced(tag)
  const own = record?.related
  const adapted = useRelatedRecords(tag, own === undefined)

  // Remember what had focus (the row) when the record opens; hand focus back on close.
  React.useEffect(() => {
    if (!tag) return
    opener.current =
      (document.querySelector(`[data-record-tag="${CSS.escape(tag)}"]`) as HTMLElement | null) ??
      (document.activeElement as HTMLElement | null)
    const rowToRestore = opener.current
    return () => rowToRestore?.focus?.()
  }, [tag])

  // Focus goes into the viewer when it shows (opening, and coming back from the Assistant).
  React.useEffect(() => {
    if (tag && !replaced) panel.current?.focus()
  }, [tag, replaced])

  // Esc closes the viewer, and focus returns to the row. The viewer joins the app's Escape stack, so
  // one press closes only the topmost overlay. While the Assistant replaces it, Esc belongs to the Assistant.
  useOverlayEscape(Boolean(tag) && !replaced, onClose, { rootRef: panel })

  if (!record || replaced) return null
  const R = record
  const icon = (k: 'open' | 'ask' | 'close' | 'copyLink' | 'save') => {
    const I = verbIcon(k)
    return I ? <I size={14} aria-hidden="true" /> : null
  }

  const actions = (
    <div
      className="flex shrink-0 flex-wrap items-center gap-2 border-t border-border px-4 py-3 max-md:gap-1.5 max-md:py-2 max-md:pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      data-slot="V9"
    >
      {openSource && (
        <a
          href={openSource.href}
          target="_blank"
          rel="noopener noreferrer"
          className={roleButtonClass('primary', true, 'max-md:min-h-touch')}
          data-slot="open-source"
        >
          <ExternalLink size={14} aria-hidden="true" />
          {openSource.label}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
      <RoleButton
        dense
        className="max-md:min-h-touch"
        emphasis={openSource ? 'secondary' : 'primary'}
        onClick={() => onCopyLink(R.tag)}
      >
        {icon('copyLink')}
        {verbLabel('copyLink')}
      </RoleButton>
      {onSave && (
        <RoleButton
          dense
          className="max-md:min-h-touch"
          aria-pressed={saved ?? R.saved}
          onClick={() => onSave(R.tag)}
        >
          {icon('save')}
          {verbLabel('save')}
        </RoleButton>
      )}
      <RoleButton
        dense
        className="max-md:min-h-touch"
        onClick={() => {
          onAskAssistant(R.tag)
          // One right panel: the Assistant takes the viewer's place and offers the way back.
          useRecordReturnStore.getState().begin({
            tag: R.tag,
            title: R.title ?? R.tag,
            path: `${window.location.pathname}${window.location.search}`,
          })
        }}
      >
        {icon('ask')}
        {verbLabel('ask')}
      </RoleButton>
      {(onEndorse || onFlag) && (
        <div className="relative">
          <RoleButton
            dense
            className="max-md:min-h-touch"
            aria-haspopup="menu"
            aria-expanded={menu}
            aria-label="More actions"
            onClick={() => setMenu((v) => !v)}
          >
            <MoreHorizontal size={16} aria-hidden="true" />
          </RoleButton>
          {menu && (
            <div
              role="menu"
              className="absolute bottom-full left-0 z-10 mb-1 flex flex-col rounded-[6px] border border-border bg-popover p-1"
            >
              {onEndorse && (
                <RoleButton emphasis="quiet" dense role="menuitem" onClick={() => onEndorse(R.tag)}>
                  {verbLabel('endorse')}
                </RoleButton>
              )}
              {onFlag && (
                <RoleButton emphasis="quiet" dense role="menuitem" onClick={() => onFlag(R.tag)}>
                  {verbLabel('flag')}
                </RoleButton>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )

  return (
    <aside
      ref={panel}
      tabIndex={-1}
      aria-label={`Record: ${R.title ?? R.tag}`}
      data-record-viewer
      data-expanded={expanded || undefined}
      style={{ ['--viewer-cap' as string]: CAP }}
      className={cn(
        // Swiss-ruled record panel: 1 px border, 6 px corners, no offset cartoon shadow.
        // Clip, not hidden: the panel itself must never scroll, or the title row and Close leave the screen.
        'flex flex-col overflow-clip bg-card text-card-foreground border border-border shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
        // Desktop Layout A: clean 1 px border-left slide-in panel at the right edge (460 px wide).
        // A host with its own bars above the page (the Simulation's embed) sets --viewer-top so the
        // panel starts below them instead of covering their buttons.
        'md:fixed md:top-[var(--viewer-top,3.5rem)] md:bottom-0 md:right-0 md:z-panel md:w-[min(460px,calc(100vw-1rem))] md:rounded-l-[6px] md:rounded-r-none md:border-y-0 md:border-r-0',
        // Phone: a bottom sheet, capped, or the whole screen once expanded.
        'max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-panel max-md:rounded-t-[6px] max-md:border-b-0 max-md:shadow-none',
        expanded ? 'max-md:top-0 max-md:rounded-none' : 'max-md:max-h-[var(--viewer-cap)]',
        className
      )}
    >
      {/* Title row never scrolls away; the actions are pinned at the bottom.
          R-Order / V6-4 ladder: ① Title + status chip first; metadata (type, ID, issuer, dates) moves last. */}
      <div className="shrink-0 px-4 pb-1 pt-3.5 max-md:pt-2" data-slot="title-row">
        <div
          className="mx-auto mb-2 h-1 w-10 rounded-full bg-border md:hidden"
          aria-hidden="true"
        />
        <div className="flex items-start gap-2">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2" data-slot="V1">
            <Heading level={2} className="type-section-title" data-slot="V2">
              {R.title ?? R.tag}
            </Heading>
            {R.status && <Chip {...R.status} />}
            {R.chips?.map((c) => (
              <Chip key={`${c.family}-${c.word}`} {...c} />
            ))}
          </div>
          <RoleButton
            emphasis="quiet"
            dense
            className="-mt-1.5 shrink-0 px-2 max-md:min-h-touch md:hidden"
            onClick={() => setExpanded((v) => !v)}
            aria-pressed={expanded}
          >
            {verbLabel('expand')}
          </RoleButton>
          <RoleButton
            emphasis="quiet"
            dense
            className="-mr-2 -mt-1.5 shrink-0 px-2 max-md:min-h-touch"
            onClick={onClose}
          >
            <X size={16} aria-hidden="true" />
            {verbLabel('close')}
          </RoleButton>
        </div>
        {navigation && (
          <nav className="mt-1 flex items-center gap-1" aria-label="Result navigation">
            <RoleButton
              emphasis="quiet"
              dense
              aria-label={`Previous ${navigation.noun}`}
              disabled={!navigation.onPrevious}
              onClick={navigation.onPrevious}
              className="max-md:min-h-touch max-md:min-w-touch"
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </RoleButton>
            <span className="type-small tabular-nums text-muted-foreground">
              {navigation.position} / {navigation.total}
            </span>
            <RoleButton
              emphasis="quiet"
              dense
              aria-label={`Next ${navigation.noun}`}
              disabled={!navigation.onNext}
              onClick={navigation.onNext}
              className="max-md:min-h-touch max-md:min-w-touch"
            >
              <ChevronRight size={16} aria-hidden="true" />
            </RoleButton>
          </nav>
        )}
        {R.titleFromSummary && (
          <p className="type-small text-muted-foreground">Title taken from the summary.</p>
        )}
      </div>

      <HeadingLevelProvider level={3}>
        <div className="relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-4 pt-2">
          {/* ② Summary + provenance */}
          <div data-slot="V4" className="flex flex-col gap-1.5">
            {R.summary ? <p className="type-body">{R.summary}</p> : null}
            {R.trustNote ? (
              <p data-fixed-line="trust-note" className="type-small text-muted-foreground">
                {R.trustNote}
              </p>
            ) : (
              R.provenance && <ProvenanceLine {...R.provenance} />
            )}
          </div>
          {/* ③ Next action (Hub step + own-tools step) */}
          {R.nextAction && (
            <div data-slot="V-next">
              <NextAction {...R.nextAction} />
            </div>
          )}
          {/* ④ Evidence: key facts & detail */}
          {R.facts && R.facts.length > 0 && (
            <ClosedSection
              id="viewer-facts"
              title="Key facts"
              level="evidence"
              count={R.facts.length}
              defaultOpen={!(isPhoneViewport() && Boolean(R.detail))}
            >
              <dl
                data-slot="V5"
                className="type-small grid grid-cols-[minmax(0,120px)_1fr] gap-x-3 gap-y-1"
              >
                {R.facts.map((f) => (
                  <React.Fragment key={f.key}>
                    <dt className="font-bold text-muted-foreground">
                      {f.label ?? labelFor(f.key)}
                    </dt>
                    <dd>{f.full ? f.value : firstSentence(f.value)}</dd>
                  </React.Fragment>
                ))}
              </dl>
            </ClosedSection>
          )}
          {R.detail && <div data-slot="V6">{R.detail}</div>}
          {/* ⑤ Limits: Source & trust */}
          {R.sourceAndTrust && (
            <StoryRow as="div" padding="none" className="p-3" data-slot="V7">
              <Heading className="type-block-title">Source &amp; trust</Heading>
              {R.sourceAndTrust}
            </StoryRow>
          )}
          {/* ⑥ Related records */}
          <div data-slot="V8">
            <RelatedPanel
              paged
              items={own ?? adapted.items ?? []}
              loading={own === undefined && adapted.items === null}
              relations={relations ?? adapted.relations}
              onOpen={onOpenRelated}
            />
          </div>
          {/* ⑦ Metadata block (type, ID, issuer, dates) LAST per R-Order */}
          <div
            data-slot="V3"
            className="border-t border-border pt-3 flex flex-col gap-1 type-small text-muted-foreground"
          >
            <div className="flex flex-wrap items-center gap-2">
              <Chip family="category" word={R.typeLabel} />
              {!R.hideTag && <code className="type-code text-muted-foreground">{R.tag}</code>}
            </div>
            {(R.issuedBy || R.date) && (
              <p>
                {R.issuedBy && (
                  <>
                    {labelFor('OrgName')} {R.issuedBy}
                  </>
                )}
                {R.issuedBy && R.date && ' · '}
                {R.date && (
                  <>
                    {labelFor('issue_date')} {R.date}
                  </>
                )}
              </p>
            )}
            {R.identityNote && <p data-slot="V3-note">{R.identityNote}</p>}
          </div>
        </div>
      </HeadingLevelProvider>
      {actions}
    </aside>
  )
}
