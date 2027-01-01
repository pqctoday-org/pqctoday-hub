// SPDX-License-Identifier: AGPL-3.0-only
import { useId, useState, type MouseEvent } from 'react'
import { Link } from 'react-router'
import { BookmarkPlus, Check, Copy } from 'lucide-react'
import { Chip, Eyebrow, StickerCard, StoryButton } from '@/components/storybook'
import type {
  AssistantComparison,
  AssistantDirect,
  AssistantQuestionOption,
  AssistantRow,
  AssistantSteps,
} from '@/services/assistant/contract'
import { formatCitationLabel } from '@/services/assistant/citationLabels'
import { isAnswerSaved, saveAnswer } from '@/services/assistant/drawerSaves'
import {
  choiceAsRow,
  evidenceLine,
  nameCardAsRow,
  rowTagsOf,
  shortSourceLine,
  sourceLineText,
  sourceTagOf,
  type PreparedAnswer,
  type RenderableAnswer,
} from './answerRules'
import { COPY } from './copy'

// ── Blocks ────────────────────────────────────────────────────────────────────

export function QuestionBlock({ question }: { question: string }) {
  return <p className="type-editorial text-foreground">{question}</p>
}

export function AnswerTextBlock({ text }: { text: string }) {
  return <p className="type-body leading-relaxed text-foreground">{text}</p>
}

export function PassageBlock({ heading, text }: { heading: string; text: string }) {
  return (
    <blockquote className="border-l-2 border-secondary bg-highlight/55 px-3.5 py-2.5">
      <Eyebrow as="p">{heading}</Eyebrow>
      <p className="mt-1 text-sm leading-relaxed text-foreground">{text}</p>
    </blockquote>
  )
}

export function NoteBlock({ note }: { note: string }) {
  if (!note.trim()) return null
  return (
    <div>
      <Eyebrow as="p">{COPY.fromTheHub}</Eyebrow>
      <p className="text-xs text-muted-foreground">{note}</p>
    </div>
  )
}

/** Formats a direct answer (including any comparison table or steps) as plain text / Markdown for clipboard copy. */
export function formatDirectAnswerForCopy(direct: AssistantDirect): string {
  const parts: string[] = [direct.value.trim()]
  if (
    direct.comparison &&
    direct.comparison.columns.length > 0 &&
    direct.comparison.rows.length > 0
  ) {
    const header = `| ${direct.comparison.labelHeader ?? 'Attribute'} | ${direct.comparison.columns.join(' | ')} |`
    const sep = `| --- | ${direct.comparison.columns.map(() => '---').join(' | ')} |`
    const rows = direct.comparison.rows.map(
      (r) => `| ${r.label} | ${r.cells.map((c) => c.value).join(' | ')} |`
    )
    parts.push([header, sep, ...rows].join('\n'))
  }
  if (direct.steps && direct.steps.items.length > 0) {
    const lines: string[] = []
    if (direct.steps.intro) lines.push(direct.steps.intro)
    const numbered = direct.steps.items.filter((it) => it.kind !== 'check')
    const checks = direct.steps.items.filter((it) => it.kind === 'check')
    numbered.forEach((it, idx) => {
      lines.push(`${idx + 1}. ${it.text} (${it.recordTag} — ${it.link})`)
    })
    if (checks.length > 0) {
      lines.push('Checks:')
      checks.forEach((it) => {
        lines.push(`- ${it.text} (${it.recordTag} — ${it.link})`)
      })
    }
    parts.push(lines.join('\n'))
  }
  parts.push(evidenceLine(direct))
  return parts.filter(Boolean).join('\n\n')
}

function ComparisonBlock({
  comparison,
  sheet = false,
}: {
  comparison: AssistantComparison
  sheet?: boolean
}) {
  if (!comparison.columns.length || !comparison.rows.length) return null
  return (
    <div
      data-testid="assistant-comparison"
      className="mt-2 rounded-lg border border-border bg-background text-xs text-foreground"
    >
      {/* Desktop table (hidden on narrow phone or phone sheet to avoid horizontal page scroll) */}
      {!sheet && (
        <div className="hidden overflow-x-auto sm:block">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th scope="col" className="px-2 py-1.5 font-semibold text-muted-foreground">
                  {comparison.labelHeader ?? 'Attribute'}
                </th>
                {comparison.columns.map((col) => (
                  <th key={col} scope="col" className="px-2 py-1.5 font-semibold text-heading">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {comparison.rows.map((row) => (
                <tr key={row.label} className="border-b border-border/60 last:border-b-0">
                  <th
                    scope="row"
                    className="px-2 py-1.5 align-top font-medium text-muted-foreground"
                  >
                    {row.label}
                  </th>
                  {row.cells.map((cell, idx) => (
                    <td
                      key={`${row.label}-${idx}`}
                      className="px-2 py-1.5 align-top"
                      title={cell.source ? formatCitationLabel(cell.source) : undefined}
                    >
                      <span>{cell.value}</span>
                      {cell.source && (
                        <span className="mt-0.5 block text-xs text-muted-foreground">
                          {formatCitationLabel(cell.source)}
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Stacked phone/sheet view: zero sideways scrolling */}
      <dl
        data-testid="assistant-comparison-stacked"
        className={sheet ? 'divide-y divide-border' : 'divide-y divide-border sm:hidden'}
      >
        {comparison.rows.map((row) => (
          <div key={row.label} className="space-y-1 px-2.5 py-2">
            <dt className="font-semibold text-muted-foreground">{row.label}</dt>
            <dd className="space-y-1">
              {row.cells.map((cell, idx) => (
                <div
                  key={`${row.label}-m-${idx}`}
                  className="flex flex-wrap items-baseline justify-between gap-x-2"
                >
                  <span className="font-semibold text-heading">
                    {comparison.columns[idx] ?? `Item ${idx + 1}`}:
                  </span>
                  <span className="text-foreground">{cell.value}</span>
                  {cell.source && (
                    <span className="basis-full text-xs text-muted-foreground">
                      {formatCitationLabel(cell.source)}
                    </span>
                  )}
                </div>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function StepsBlock({
  steps,
  onOpenLink,
}: {
  steps: AssistantSteps
  onOpenLink?: (link: string, title: string) => void
}) {
  if (!steps.items.length) return null
  const numbered = steps.items.filter((it) => it.kind !== 'check')
  const checks = steps.items.filter((it) => it.kind === 'check')

  const renderItemLink = (item: AssistantSteps['items'][number]) => {
    const label = formatCitationLabel(item.recordTag)
    const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
      if (!onOpenLink || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      onOpenLink(item.link, item.text)
    }
    return (
      <Link
        to={item.link}
        onClick={onClick}
        className="ml-1 inline-block text-xs font-semibold text-primary-legible underline underline-offset-2"
      >
        {label}
      </Link>
    )
  }

  return (
    <div
      data-testid="assistant-steps"
      className="mt-2 space-y-2 rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground"
    >
      {steps.intro && <p className="text-muted-foreground">{steps.intro}</p>}
      {numbered.length > 0 && (
        <ol className="list-decimal space-y-1.5 pl-4">
          {numbered.map((item, idx) => (
            <li key={`${item.recordTag}-${idx}`} className="leading-snug">
              <span>{item.text}</span>
              {item.link && renderItemLink(item)}
            </li>
          ))}
        </ol>
      )}
      {checks.length > 0 && (
        <div className="space-y-1 border-t border-border/60 pt-1.5">
          <p className="font-semibold text-muted-foreground">Checks</p>
          <ul className="list-disc space-y-1 pl-4">
            {checks.map((item, idx) => (
              <li key={`${item.recordTag}-chk-${idx}`} className="leading-snug">
                <span>{item.text}</span>
                {item.link && renderItemLink(item)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

/** The direct answer, compact: the value in a violet card, optional comparison/steps, and the evidence on one line. */
export function DirectAnswerBlock({
  direct,
  sheet = false,
  onOpenLink,
}: {
  direct: NonNullable<PreparedAnswer['direct']>
  sheet?: boolean
  onOpenLink?: (link: string, title: string) => void
}) {
  const evidence = evidenceLine(direct)
  const [copied, setCopied] = useState(false)
  const hasStructured = Boolean(
    (direct.comparison && direct.comparison.rows.length > 0) ||
    (direct.steps && direct.steps.items.length > 0)
  )
  const onCopy = () => {
    const text = formatDirectAnswerForCopy(direct)
    void navigator.clipboard?.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    })
  }
  return (
    <div className="space-y-2 pt-1" role="group" aria-label={COPY.directAnswer}>
      <div className="flex items-center justify-between gap-2">
        <Eyebrow as="p">{COPY.directAnswer}</Eyebrow>
        {hasStructured && (
          <StoryButton
            variant="quiet"
            onClick={onCopy}
            aria-label={copied ? 'Copied answer' : 'Copy answer'}
            className="min-h-[28px] gap-1 px-1.5 text-xs"
          >
            {copied ? (
              <Check size={12} aria-hidden="true" />
            ) : (
              <Copy size={12} aria-hidden="true" />
            )}
            {copied ? 'Copied' : 'Copy'}
          </StoryButton>
        )}
      </div>
      <p className="whitespace-pre-line type-body leading-relaxed text-foreground">
        {direct.value}
      </p>
      {direct.comparison && <ComparisonBlock comparison={direct.comparison} sheet={sheet} />}
      {direct.steps && <StepsBlock steps={direct.steps} onOpenLink={onOpenLink} />}
      <p className="mt-1 truncate text-xs text-muted-foreground" title={evidence}>
        {evidence}
      </p>
    </div>
  )
}

function isHttpsUrl(url: string): boolean {
  try {
    return new URL(url).protocol === 'https:'
  } catch {
    return false
  }
}

const SOURCE_LINE = 'min-w-0 flex-1 truncate text-xs font-semibold'
const SOURCE_LINK = `${SOURCE_LINE} py-1 text-primary-legible underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid`

/**
 * "From: <kind>: <title> (<tag>)" or "Closest: ..." on one line; the whole line is its title.
 * With a link it opens the source: an outside https document in a new tab, a Hub page in the app
 * (`onOpen` takes a plain click, so the page opens the way the card's other links do; a click with a
 * modifier key keeps the browser's own behaviour). Without a link it stays plain text.
 */
export function SourceLineBlock({
  source,
  link,
  onOpen,
}: {
  source: NonNullable<PreparedAnswer['source']>
  link?: string | null
  onOpen?: (link: string) => void
}) {
  const displaySource = { ...source, tag: formatCitationLabel(source.tag) }
  const text = shortSourceLine(displaySource)
  const title = sourceLineText(displaySource)
  if (link && isHttpsUrl(link)) {
    return (
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        title={title}
        data-source-tag={source.tag}
        className={SOURCE_LINK}
      >
        {text}
        <span className="sr-only">{COPY.opensInNewTab}</span>
      </a>
    )
  }
  if (link && link.startsWith('/') && !link.startsWith('//')) {
    const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
      if (!onOpen || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      onOpen(link)
    }
    return (
      <Link
        to={link}
        onClick={onClick}
        title={title}
        data-source-tag={source.tag}
        className={SOURCE_LINK}
      >
        {text}
      </Link>
    )
  }
  return (
    <p className={`${SOURCE_LINE} text-foreground`} title={title} data-source-tag={source.tag}>
      {text}
    </p>
  )
}

export function NameCardBlock({
  card,
  onAction,
}: {
  card: NonNullable<PreparedAnswer['nameCard']>
  onAction: (row: AssistantRow) => void
}) {
  const row = nameCardAsRow(card)
  return (
    <StickerCard role="group" aria-label={card.title} className="space-y-2">
      <Chip>{card.kind}</Chip>
      <p className="text-base font-bold text-heading">{card.title}</p>
      {card.extract && <p className="text-sm text-foreground/90">{card.extract}</p>}
      {(card.taughtIn.length > 0 || card.tryIn.length > 0) && (
        <p className="text-xs text-muted-foreground">
          {card.taughtIn.length > 0 && (
            <>Taught in {card.taughtIn.map((l) => l.title).join(', ')}</>
          )}
          {card.taughtIn.length > 0 && card.tryIn.length > 0 && ' · '}
          {card.tryIn.length > 0 && <>Try it in {card.tryIn.map((l) => l.title).join(', ')}</>}
        </p>
      )}
      <StoryButton
        variant="secondary"
        onClick={() => onAction(row)}
        aria-label={`${row.action}: ${card.title}`}
      >
        {row.action}
      </StoryButton>
    </StickerCard>
  )
}

export function NameChoicesBlock({
  choices,
  onAction,
}: {
  choices: PreparedAnswer['choices']
  onAction: (row: AssistantRow) => void
}) {
  return (
    <ul className="space-y-2" aria-label="Records with this name">
      {choices.map((c) => (
        <li key={c.tag}>
          <StoryButton
            variant="secondary"
            className="h-auto w-full flex-col items-start gap-0 whitespace-normal py-2 text-left"
            onClick={() => onAction(choiceAsRow(c))}
          >
            <span className="text-xs text-muted-foreground">{c.kind}</span>
            <span>{c.title}</span>
          </StoryButton>
        </li>
      ))}
    </ul>
  )
}

/** How many questions are in view before "more" is pressed: the first resource below them stays in view too. */
const QUESTIONS_IN_VIEW = 3

/** The closest questions the Hub can answer: up to five without a direct answer, three beside one. A press asks it. */
export function QuestionOptionsBlock({
  questions,
  beside,
  onAsk,
}: {
  questions: readonly AssistantQuestionOption[]
  /** True when a direct answer is shown above. */
  beside: boolean
  onAsk: (question: string) => void
}) {
  const listId = useId()
  const [all, setAll] = useState(false)
  const heading = beside ? COPY.questionsRelated : COPY.questionsAnswerable
  const offered = questions.slice(0, beside ? QUESTIONS_IN_VIEW : 5)
  const hidden = offered.length - QUESTIONS_IN_VIEW
  return (
    <div data-testid="question-options">
      <div className="flex items-center justify-between gap-2">
        <Eyebrow as="p">{heading}</Eyebrow>
        {hidden > 0 && (
          <StoryButton
            variant="quiet"
            className="h-auto min-h-[24px] shrink-0 px-1 py-0 text-xs underline underline-offset-2"
            aria-expanded={all}
            aria-controls={listId}
            aria-label={all ? COPY.questionsFewerAria : COPY.questionsMoreAria(hidden)}
            onClick={() => setAll(!all)}
          >
            {all ? COPY.questionsFewer : COPY.questionsMore(hidden)}
          </StoryButton>
        )}
      </div>
      <ul id={listId} className="divide-y divide-border" aria-label={heading}>
        {(all ? offered : offered.slice(0, QUESTIONS_IN_VIEW)).map((q) => (
          <li key={q.question}>
            <StoryButton
              variant="quiet"
              className="h-auto min-h-[32px] w-full justify-start whitespace-normal px-0 py-1 text-left text-xs leading-tight"
              onClick={() => onAsk(q.question)}
            >
              {q.question}
            </StoryButton>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Draws inside a wrapping row: the button, and a notice on its own line when the save failed. */
export function SaveAnswerBlock({ answer }: { answer: RenderableAnswer }) {
  const draft = {
    question: answer.question,
    answerText: answer.answerText,
    note: answer.note,
    sourceTag: sourceTagOf(answer),
    rowTags: rowTagsOf(answer),
    ...(answer.state === 'direct' && answer.direct.comparison
      ? { comparison: answer.direct.comparison }
      : {}),
    ...(answer.state === 'direct' && answer.direct.steps ? { steps: answer.direct.steps } : {}),
  }
  const [saved, setSaved] = useState(() => isAnswerSaved(draft))
  const [failed, setFailed] = useState(false)
  const onSave = () => {
    if (saved) return
    const result = saveAnswer(draft)
    if (result.ok) {
      setSaved(true)
      setFailed(false)
    } else {
      setFailed(true)
    }
  }
  return (
    <>
      <StoryButton
        variant="quiet"
        onClick={onSave}
        // Not `disabled`: a button that is disabled while it has focus drops keyboard focus to the page.
        aria-disabled={saved || undefined}
        aria-live="polite"
        className="min-h-[36px] shrink-0 gap-1.5"
      >
        {saved ? (
          <Check size={14} aria-hidden="true" />
        ) : (
          <BookmarkPlus size={14} aria-hidden="true" />
        )}
        {saved ? COPY.saved : COPY.saveAnswer}
      </StoryButton>
      {failed && (
        <p role="alert" className="basis-full text-xs text-status-error">
          {COPY.saveFailed}
        </p>
      )}
    </>
  )
}

export function NotHeldBlock({ text, note }: { text: string; note: string }) {
  return (
    <div role="status" className="space-y-1">
      <p className="text-sm font-semibold text-foreground">{text}</p>
      <p className="text-xs text-muted-foreground">{note}</p>
    </div>
  )
}
