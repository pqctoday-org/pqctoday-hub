// SPDX-License-Identifier: AGPL-3.0-only
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Archive, Trash2 } from 'lucide-react'
import { Eyebrow, StoryButton } from '@/components/storybook'
import { Expander } from '@/components/grammar'
import { useFocusedObjective } from '@/hooks/useJourney'
import { cn } from '@/lib/utils'
import type { AssistantRow } from '@/services/assistant/contract'
import { getEntityProfile, type EntityProfile } from '@/services/knowledge/knowledgeProfiles'
import type { AssistantTurn } from '@/store/useAssistantSessionStore'
import { useExerciseProgressStore } from '@/store/useExerciseProgressStore'
import { useModuleStore } from '@/store/useModuleStore'
import { CopyLinkButton, RowProgressChip } from './AnswerRowItem'
import {
  AnswerTextBlock,
  DirectAnswerBlock,
  NameCardBlock,
  NameChoicesBlock,
  NoteBlock,
  NotHeldBlock,
  PassageBlock,
  QuestionBlock,
  QuestionOptionsBlock,
  SaveAnswerBlock,
  SourceLineBlock,
} from './AssistantAnswerView'
import {
  isRevisionTag,
  prepareAnswer,
  profileCandidateTags,
  type RenderableAnswer,
} from './answerRules'
import { COPY } from './copy'
import { EntityProfileCard } from './EntityProfileCard'
import { buildFollowUpChips } from './followUpChips'
import { extractLearnAccess } from './learnAccess'
import { OverviewCard } from './OverviewCard'
import { ResourceStepper } from './ResourceStepper'
import { ResourceTabBar } from './ResourceTabBar'
import { recipeHeaderFor } from './recipes/RecipeHeader'
import { ASSISTANT_HEADER_MAX, assistantRecipesOn } from './recipes/recipeFlag'
import { buildResourceTabs, settleNav, type CardNav } from './resourceTabs'
import { useFitResourceHeight } from './useFitResourceHeight'

export interface ResponseCardProps {
  turn: AssistantTurn
  /** True for the one open card; the others fold to one line. */
  open: boolean
  onOpen: () => void
  /** The card's own tab and position; unset opens on the first tab (Learn when the answer has lessons), first resource. */
  nav: CardNav | undefined
  onNav: (nav: CardNav) => void
  /** The phone sheet: smaller tabs and a slightly shorter stepper. */
  sheet?: boolean
  onAction: (row: AssistantRow) => void
  /** Remove this response from the conversation. */
  onRemove?: () => void
  /** Save this response to My work and remove it from the conversation; returns false when storage fails. */
  onArchive?: () => boolean
  /** Re-ask this turn's question as a standalone query without prior-turn carryover. */
  onAskStandalone?: () => void
  /** Send a grounded 1-click follow-up question from the answer card's follow-up chips. */
  onAskFollowUp?: (question: string) => void
  /** Ask one of the offered questions, by itself: it was written to stand alone. */
  onAskOption?: (question: string) => void
  /** Open a Hub page the card links to by address (the source line), the way `onAction` opens a row's page. */
  onOpenLink?: (link: string, title: string) => void
}

function findTargetOnCurrentPage(link: { link: string; title: string } | null): HTMLElement | null {
  if (!link || typeof document === 'undefined' || typeof window === 'undefined') return null
  const main = document.getElementById('main-content')
  if (!main) return null
  try {
    const parsed = new URL(link.link, window.location.origin)
    if (parsed.pathname === window.location.pathname) {
      const sectionId = parsed.searchParams.get('section') || parsed.hash.replace(/^#/, '')
      if (sectionId) {
        const byData = main.querySelector<HTMLElement>(
          `[data-section-id="${CSS.escape(sectionId)}"], #${CSS.escape(sectionId)}`
        )
        if (byData) return byData
      }
    }
  } catch {
    // ignore malformed relative link
  }
  const needle = link.title.trim().toLowerCase()
  if (needle.length >= 4) {
    const headings = Array.from(main.querySelectorAll<HTMLElement>('h1, h2, h3'))
    const matched = headings.find((h) => (h.textContent ?? '').trim().toLowerCase() === needle)
    if (matched) return matched
  }
  return null
}

/** The short link of the record the answer was drawn from, when the answer has one. */
function sourceLinkOf(answer: RenderableAnswer): { link: string; title: string } | null {
  if (answer.state === 'name' && answer.nameCard) {
    if (isRevisionTag(answer.nameCard.tag)) return null
    return { link: answer.nameCard.goLink, title: answer.nameCard.title }
  }
  if (
    (answer.state === 'direct' || answer.state === 'resources') &&
    answer.source &&
    !isRevisionTag(answer.source.tag)
  ) {
    return { link: answer.source.goLink, title: answer.source.title }
  }
  return null
}

/**
 * One answer as one card: the question, a compact header, a bar of resource types, and a stepper
 * that shows one resource at a time. An earlier answer folds to one line.
 */
export function ResponseCard({
  turn,
  open,
  onOpen,
  nav,
  onNav,
  sheet = false,
  onAction,
  onRemove,
  onArchive,
  onAskStandalone,
  onAskFollowUp,
  onAskOption,
  onOpenLink,
}: ResponseCardProps) {
  const id = useId()
  const cardId = `${id}-card`
  const panelId = `${id}-panel`
  const tabId = (key: string) => `${id}-tab-${key}`
  const [archiveFailed, setArchiveFailed] = useState(false)
  const [highlightState, setHighlightState] = useState<{
    el: HTMLElement
    priorScrollTop: number
    scrollHost: Element | null
  } | null>(null)

  useEffect(
    () => () => {
      if (highlightState?.el) {
        highlightState.el.classList.remove(
          'ring-2',
          'ring-primary',
          'ring-offset-2',
          'rounded-[6px]'
        )
      }
    },
    [highlightState]
  )
  const focusedObjective = useFocusedObjective()
  const modules = useModuleStore((s) => s.modules)
  const practicedAt = useExerciseProgressStore((s) => s.practicedAt)
  const completedModules = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(modules)
          .filter(([, progress]) => progress?.status === 'completed')
          .map(([slug]) => [slug, true])
      ),
    [modules]
  )

  const answer = turn.status === 'done' ? turn.answer : null
  const prepared = useMemo(() => (answer ? prepareAnswer(answer) : null), [answer])
  const canArchive = Boolean(
    prepared && prepared.state !== 'not-held' && !prepared.held && onArchive
  )
  const resources = useMemo(
    () => (answer ? buildResourceTabs(answer) : { tabs: [], total: 0, rankOf: {} }),
    [answer]
  )
  const profileCandidates = useMemo(() => {
    if (!open || !answer || !prepared || prepared.state === 'not-held' || prepared.held) {
      return []
    }
    return profileCandidateTags(answer, prepared)
  }, [open, answer, prepared])
  const profileKey = profileCandidates.join('|')
  const [resolvedProfile, setResolvedProfile] = useState<{
    key: string
    profile: EntityProfile
  } | null>(null)

  useEffect(() => {
    if (profileCandidates.length === 0) return
    let cancelled = false
    void (async () => {
      for (const tag of profileCandidates) {
        const found = await getEntityProfile(tag)
        if (cancelled) return
        if (found) {
          setResolvedProfile({ key: profileKey, profile: found })
          return
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [profileKey, profileCandidates])

  const entityProfile =
    resolvedProfile && resolvedProfile.key === profileKey ? resolvedProfile.profile : null

  const handleArchive = () => {
    if (!onArchive) return
    if (!onArchive()) setArchiveFailed(true)
  }

  const cardRef = useRef<HTMLElement>(null)
  const offersQuestions = Boolean(
    onAskOption && answer && answer.state !== 'not-held' && answer.questions?.length
  )
  useFitResourceHeight(cardRef, open && offersQuestions, answer)

  if (!open) {
    const names = resources.tabs.map((t) => t.label)
    const summary = !answer
      ? COPY.loading
      : resources.total === 0
        ? COPY.noResourcesSummary
        : COPY.earlierAnswerSummary(resources.total, names)
    const openButton = (
      <StoryButton
        variant="quiet"
        aria-expanded="false"
        aria-controls={cardId}
        onClick={onOpen}
        className={cn(
          'h-auto min-w-0 flex-1 flex-col items-start gap-0.5 whitespace-normal rounded-none border-b border-border px-1 py-2.5 text-left',
          !onRemove && !canArchive && 'w-full',
          sheet ? 'min-h-[48px]' : 'min-h-[52px]'
        )}
      >
        <Eyebrow as="span">{COPY.earlierAnswer}</Eyebrow>
        <span className="w-full truncate font-serif italic text-base text-foreground">
          {turn.question}
        </span>
        <span className="w-full truncate text-xs font-normal text-muted-foreground">{summary}</span>
      </StoryButton>
    )
    return (
      <article aria-label={turn.question} className="space-y-1">
        {onRemove || canArchive ? (
          <div className="flex items-center gap-1.5">
            {openButton}
            {canArchive && (
              <StoryButton
                variant="quiet"
                onClick={handleArchive}
                aria-label={COPY.archiveAnswerAria(turn.question)}
                className="min-h-[36px] min-w-[36px] shrink-0 px-2"
              >
                <Archive size={15} aria-hidden="true" />
              </StoryButton>
            )}
            {onRemove && (
              <StoryButton
                variant="quiet"
                onClick={onRemove}
                aria-label={COPY.deleteAnswerAria(turn.question)}
                className="min-h-[36px] min-w-[36px] shrink-0 px-2"
              >
                <Trash2 size={15} aria-hidden="true" />
              </StoryButton>
            )}
          </div>
        ) : (
          openButton
        )}
        {archiveFailed && (
          <p role="alert" className="text-xs text-status-error">
            {COPY.saveFailed}
          </p>
        )}
      </article>
    )
  }

  const topRow = (
    <div className="space-y-1.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <QuestionBlock question={turn.question} />
        </div>
        {(canArchive || onRemove) && (
          <div className="flex shrink-0 items-center gap-1">
            {canArchive && (
              <StoryButton
                variant="quiet"
                onClick={handleArchive}
                aria-label={COPY.archiveAnswerAria(turn.question)}
                className="min-h-[32px] gap-1 px-1.5 text-xs"
              >
                <Archive size={13} aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">{COPY.archiveAnswer}</span>
              </StoryButton>
            )}
            {onRemove && (
              <StoryButton
                variant="quiet"
                onClick={onRemove}
                aria-label={COPY.deleteAnswerAria(turn.question)}
                className="min-h-[32px] gap-1 px-1.5 text-xs"
              >
                <Trash2 size={13} aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">{COPY.deleteAnswer}</span>
              </StoryButton>
            )}
          </div>
        )}
      </div>
      {turn.carriedSubject && (
        <div
          data-testid="followup-context-row"
          className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
        >
          <span className="inline-flex items-center rounded-[4px] bg-muted px-2 py-0.5 font-medium text-foreground">
            {COPY.followingUpOn(turn.carriedSubject)}
          </span>
          {onAskStandalone && (
            <StoryButton
              variant="quiet"
              onClick={onAskStandalone}
              aria-label={COPY.askStandaloneAria(turn.question)}
              className="min-h-[32px] px-2 text-xs"
            >
              {COPY.askStandalone}
            </StoryButton>
          )}
        </div>
      )}
    </div>
  )

  if (!answer || !prepared) {
    return (
      <article id={cardId} aria-label={turn.question} className="space-y-3">
        {topRow}
        <p role="status" className="text-sm text-muted-foreground">
          {COPY.loading}
        </p>
      </article>
    )
  }

  const p = prepared
  const settled = settleNav(resources.tabs, nav)
  const link = sourceLinkOf(answer)
  const shown = p.state !== 'not-held' && !p.held
  const offered = answer.state === 'not-held' ? [] : (answer.questions ?? [])
  const hasOptions = shown && Boolean(onAskOption) && offered.length > 0
  const style = {
    // Full height where the drawer has room for it, less on a short screen or beside an objective, so the whole card still fits.
    // With questions offered above it, the resource is shorter (its text scrolls, its buttons stay in view), then fitted to the room left.
    '--assistant-step-h': hasOptions
      ? sheet
        ? '178px'
        : focusedObjective
          ? '176px'
          : '190px'
      : sheet
        ? 'clamp(248px, calc(100dvh - 520px), 278px)'
        : focusedObjective
          ? 'clamp(252px, calc(100dvh - 646px), 288px)'
          : 'clamp(256px, calc(100dvh - 632px), 288px)',
    '--assistant-header-max': `${sheet ? ASSISTANT_HEADER_MAX.phone : ASSISTANT_HEADER_MAX.desktop}px`,
  } as CSSProperties
  // The recipe header of the answer's intent, behind a switch that is off by default; an answer it cannot fill keeps the header below.
  const recipe = shown && assistantRecipesOn() ? recipeHeaderFor(answer, p, sheet, onAction) : null

  const overviewCard = !entityProfile && answer.overview?.items.length ? answer.overview : null
  const hasSummaryCard = Boolean(entityProfile || overviewCard)

  // The answer line: the direct answer, else the engine's own note (fixes a note that contradicts the fixed "Here is what ..." line).
  const header = recipe ? (
    recipe
  ) : !shown ? (
    p.state === 'not-held' ? (
      <NotHeldBlock text={p.answerText} note={p.note} />
    ) : (
      <NotHeldBlock text={COPY.notHeld} note={COPY.notHeldHint} />
    )
  ) : (
    <>
      {p.direct ? (
        <DirectAnswerBlock direct={p.direct} sheet={sheet} onOpenLink={onOpenLink} />
      ) : p.state === 'name' || p.state === 'choices' ? (
        <>
          <AnswerTextBlock text={p.answerText} />
          <NoteBlock note={p.note} />
        </>
      ) : (
        <AnswerTextBlock
          text={
            p.note.trim()
              ? hasSummaryCard
                ? p.note.replace(COPY.noDirect, COPY.atAGlanceIntro)
                : p.note
              : hasSummaryCard
                ? COPY.atAGlanceIntro
                : COPY.noDirect
          }
        />
      )}
      {p.passage && <PassageBlock {...p.passage} />}
      {p.nameCard && <NameCardBlock card={p.nameCard} onAction={onAction} />}
      {p.choices.length > 0 && <NameChoicesBlock choices={p.choices} onAction={onAction} />}
    </>
  )

  return (
    <>
      <article ref={cardRef} id={cardId} aria-label={turn.question} style={style}>
        <div className={cn('space-y-2 border-b border-border', sheet ? 'py-2' : 'py-3')}>
          {topRow}
          {archiveFailed && (
            <p role="alert" className="text-xs text-status-error">
              {COPY.saveFailed}
            </p>
          )}
          {header}
          {hasOptions && onAskOption && (
            <QuestionOptionsBlock
              questions={offered}
              beside={Boolean(p.direct)}
              onAsk={onAskOption}
            />
          )}
          {shown && (
            <div className="space-y-1.5 border-t border-border pt-2">
              {p.source && <Eyebrow as="p">{COPY.fromTheHub}</Eyebrow>}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0">
                {p.source && (
                  <SourceLineBlock
                    source={p.source}
                    link={link?.link}
                    onOpen={link && onOpenLink ? (to) => onOpenLink(to, link.title) : undefined}
                  />
                )}
                <SaveAnswerBlock answer={answer} />
                {link && (
                  <CopyLinkButton
                    link={link.link}
                    title={link.title}
                    label={`${COPY.copyLinkToSource}: ${link.title}`}
                    className="min-h-[36px] shrink-0 px-1.5 text-xs"
                  />
                )}
                {(() => {
                  const pageTarget = highlightState?.el ?? findTargetOnCurrentPage(link)
                  if (!pageTarget) return null
                  return highlightState ? (
                    <StoryButton
                      variant="quiet"
                      onClick={() => {
                        highlightState.el.classList.remove(
                          'ring-2',
                          'ring-primary',
                          'ring-offset-2',
                          'rounded-[6px]'
                        )
                        if (highlightState.scrollHost) {
                          highlightState.scrollHost.scrollTop = highlightState.priorScrollTop
                        }
                        setHighlightState(null)
                      }}
                      className="min-h-[36px] shrink-0 px-1.5 text-xs font-semibold text-primary-legible"
                    >
                      Exit highlight
                    </StoryButton>
                  ) : (
                    <StoryButton
                      variant="quiet"
                      onClick={() => {
                        const scrollHost =
                          document.getElementById('main-content')?.parentElement ?? null
                        const priorScrollTop = scrollHost?.scrollTop ?? window.scrollY
                        pageTarget.classList.add(
                          'ring-2',
                          'ring-primary',
                          'ring-offset-2',
                          'rounded-[6px]'
                        )
                        pageTarget.scrollIntoView({ behavior: 'auto', block: 'center' })
                        setHighlightState({ el: pageTarget, priorScrollTop, scrollHost })
                      }}
                      className="min-h-[36px] shrink-0 px-1.5 text-xs text-primary-legible"
                    >
                      Highlight on page
                    </StoryButton>
                  )
                })()}
              </div>
            </div>
          )}
          {shown &&
            entityProfile &&
            (/\b(?:why|cannot|can't|vs\.?|versus|composite|intuition|difference|compare)\b/i.test(
              turn.question
            ) ? (
              <Expander compact defaultOpen={false} title={`Key facts · ${entityProfile.label}`}>
                <EntityProfileCard profile={entityProfile} />
              </Expander>
            ) : (
              <EntityProfileCard profile={entityProfile} />
            ))}
          {shown && !entityProfile && overviewCard && <OverviewCard overview={overviewCard} />}
          {shown && resources.tabs.length > 0 && (
            <>
              <ResourceTabBar
                tabs={resources.tabs}
                selected={settled.tab}
                onSelect={(key) => onNav({ tab: key, index: 0 })}
                panelId={panelId}
                tabId={tabId}
                compact={sheet}
              />
              <ResourceStepper
                tabs={resources.tabs}
                rankOf={resources.rankOf}
                nav={settled}
                onNav={onNav}
                panelId={panelId}
                tabId={tabId}
                question={turn.question}
                onAction={onAction}
              />
            </>
          )}
        </div>
      </article>
      {/* Below the card, not in it: the open card has to fit the drawer without scrolling. */}
      {shown &&
        (() => {
          const learnLinks = extractLearnAccess(answer, {
            completedModules,
            practicedExercises: practicedAt,
          })
          if (learnLinks.length === 0) return null
          return (
            <div
              data-testid="learn-practice-strip"
              className="flex flex-wrap items-center gap-1.5 border-b border-border py-2.5"
            >
              <Eyebrow as="span" className="mr-1">
                Learn &amp; Practice
              </Eyebrow>
              {learnLinks.map((item) => (
                <StoryButton
                  key={`${item.slot}-${item.tag}`}
                  variant="secondary"
                  onClick={() => onAction(item.row)}
                  className="h-auto min-h-[34px] max-w-full gap-1.5 px-2.5 py-1 type-small"
                >
                  <span className="font-semibold text-primary-legible">{item.badge}:</span>
                  <span className="truncate">{item.title}</span>
                  <RowProgressChip row={item.row} />
                </StoryButton>
              ))}
            </div>
          )
        })()}
      {shown &&
        onAskFollowUp &&
        (() => {
          const entityLabel =
            entityProfile?.label ??
            (answer.state === 'name'
              ? answer.nameCard.title
              : answer.state === 'direct' && answer.direct.tag !== 'PAGE:faq'
                ? answer.direct.evidence.title
                : p.source && !p.source.tag.startsWith('PAGE:')
                  ? p.source.title
                  : null)
          const chips = buildFollowUpChips(answer, entityLabel)
          if (chips.length === 0) return null
          return (
            <div
              data-testid="grounded-followup-chips"
              className="flex flex-col divide-y divide-border"
            >
              {chips.map((chip) => (
                // eslint-disable-next-line no-restricted-syntax -- full-width 1px-ruled editorial follow-up row
                <button
                  key={chip.question}
                  type="button"
                  onClick={() => onAskFollowUp(chip.question)}
                  className="flex min-h-[38px] w-full items-center justify-between gap-2 py-2 text-left text-sm font-semibold text-primary-legible transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                >
                  <span>{chip.label}</span>
                  <span aria-hidden="true">→</span>
                </button>
              ))}
            </div>
          )
        })()}
    </>
  )
}
