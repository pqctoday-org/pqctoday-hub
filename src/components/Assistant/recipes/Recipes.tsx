// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The 18 recipe headers (UX handoff 8.1, designs in `hub-assistant-recipe-headers`). Each takes the prepared answer and draws
 * the header of one intent from what the answer's rows carry. A header that cannot be filled from the answer returns `null`,
 * and the card keeps its 4.228.0 header; nothing is guessed to fill a gap. Each fits the measured budget
 * (`--assistant-header-max`: 120 px desktop, 106 px phone): text is limited to a few lines, chips to three, and a header that
 * would not fit becomes a one-line summary with "Open ›".
 */
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import type { AssistantRow } from '@/services/assistant/contract'
import {
  evidenceLine,
  nameCardAsRow,
  resourceCount,
  type PreparedAnswer,
  type RenderableAnswer,
} from '../answerRules'
import { buildResourceTabs, tabOf } from '../resourceTabs'
import {
  dateWords,
  initialsOf,
  leadOnTabs,
  leadRowOf,
  rowsOf,
  rowsOnTab,
  textOf,
  verifiedDate,
  yearsIn,
} from './recipeData'
import { HeadLine, NameChip, OpenLink, RecipeShell, Words, type RecipeProps } from './RecipeBlocks'
import { Chip } from '@/components/storybook'

export interface RecipeArgs extends RecipeProps {
  p: PreparedAnswer
  answer: RenderableAnswer
}
type Recipe = (a: RecipeArgs) => ReactNode

const statusChip = (row: AssistantRow | null) =>
  row?.status ? <Chip className="text-xs">{row.status}</Chip> : null

/** 1. name: the kind, the tag, the title and the record's own first words. */
export const NameCard: Recipe = ({ p, phone, onOpen }) => {
  const card = p.nameCard
  if (!card) return null
  return (
    <RecipeShell recipe="name" label={card.title}>
      <HeadLine action={<OpenLink row={nameCardAsRow(card)} onOpen={onOpen} />}>
        <span className="truncate">{card.kind}</span>
        <span className="truncate font-mono text-xs font-normal normal-case tracking-normal text-muted-foreground">
          {card.tag}
        </span>
      </HeadLine>
      <p className="truncate text-[15px] font-bold leading-snug text-heading">{card.title}</p>
      {card.extract.trim() && <Words lines={phone ? 1 : 2}>{card.extract}</Words>}
    </RecipeShell>
  )
}

/** 2. broad: how much the Hub holds, and how many records are on each of the biggest tabs. */
export const OverviewBanner: Recipe = ({ p, answer, phone }) => {
  const tabs = buildResourceTabs(answer).tabs.filter((t) => t.key !== 'top')
  const total = resourceCount(answer)
  if (!total || !tabs.length || p.state === 'not-held') return null
  const biggest = [...tabs].sort((a, b) => b.rows.length - a.rows.length).slice(0, 3)
  return (
    <RecipeShell recipe="broad" label="Broad topic">
      <HeadLine>Broad topic</HeadLine>
      <Words lines={phone ? 2 : 2}>
        The Hub holds {total} {total === 1 ? 'resource' : 'resources'} on this across {tabs.length}{' '}
        {tabs.length === 1 ? 'type' : 'types'}. Narrow it with a role or a type below.
      </Words>
      <div className="mt-1 flex gap-1.5 overflow-hidden whitespace-nowrap">
        {biggest.map((t) => (
          <NameChip key={t.key}>
            {t.label} {t.rows.length}
          </NameChip>
        ))}
      </div>
    </RecipeShell>
  )
}

/** 3. concept: the definition in the record's own words, and where it comes from. */
export const GlossaryBlock: Recipe = ({ p, phone, onOpen }) => {
  const lead = leadOnTabs(p, ['glossary']) ?? leadRowOf(p)
  const text = textOf(lead)
  if (!lead || !text) return null
  return (
    <RecipeShell recipe="concept" label="Definition">
      <HeadLine action={<OpenLink row={lead} onOpen={onOpen} label="Source" />}>
        Definition
      </HeadLine>
      <Words lines={phone ? 2 : 3}>{text}</Words>
      <p className="truncate text-xs font-bold text-primary">
        {lead.source ?? lead.kind} · {lead.title}
      </p>
    </RecipeShell>
  )
}

/** 4. fact: the value as the record holds it, with its evidence on one line. */
export const DirectAnswerRecipe: Recipe = ({ p, onOpen }) => {
  const d = p.direct
  if (!d) return null
  const lead = rowsOf(p).find((r) => r.tag === d.tag) ?? leadRowOf(p)
  const evidence = evidenceLine(d)
  return (
    <RecipeShell recipe="fact" label="Direct answer">
      <HeadLine action={lead ? <OpenLink row={lead} onOpen={onOpen} /> : null}>
        Direct answer
      </HeadLine>
      <p className="line-clamp-2 text-[15px] font-bold leading-snug text-heading">{d.value}</p>
      <p className="truncate text-xs text-foreground/80" title={evidence}>
        {evidence}
      </p>
    </RecipeShell>
  )
}

/** 5. list: how many records, and the first three by name. */
export const CompactCountHeader: Recipe = ({ p }) => {
  const rows = rowsOf(p)
  if (!rows.length) return null
  const shown = rows.slice(0, 3)
  return (
    <RecipeShell recipe="list" label="List">
      <HeadLine>
        {rows.length} {rows.length === 1 ? 'record' : 'records'}
      </HeadLine>
      <div className="flex gap-1.5 overflow-hidden whitespace-nowrap">
        {shown.map((r) => (
          <NameChip key={r.tag}>{r.title}</NameChip>
        ))}
        {rows.length > shown.length && (
          <span className="shrink-0 self-center text-xs text-muted-foreground">
            +{rows.length - shown.length}
          </span>
        )}
      </div>
    </RecipeShell>
  )
}

/** 6. compare: up to three records side by side on a wide drawer; a one-line summary with "Open ›" on the phone. */
export const CompareTable: Recipe = ({ p, phone, onOpen }) => {
  const rows = rowsOf(p).slice(0, 3)
  if (rows.length < 2) return null
  const attr = rows.some((r) => r.status) ? 'Status' : rows.some((r) => r.source) ? 'Source' : null
  const cell = (r: AssistantRow) => (attr === 'Status' ? r.status : r.source) ?? 'Not recorded'
  if (phone) {
    return (
      <RecipeShell recipe="compare" label="Compare">
        <HeadLine action={<OpenLink row={rows[0]} onOpen={onOpen} />}>
          Compare · {rows.length} records
        </HeadLine>
        <Words lines={2}>{rows.map((r) => r.title).join(' · ')}</Words>
      </RecipeShell>
    )
  }
  return (
    <RecipeShell recipe="compare" label="Compare">
      <table className="w-full table-fixed border-collapse text-[12.5px]">
        <thead>
          <tr>
            <th scope="col" className="w-[22%]" />
            {rows.map((r) => (
              <th
                key={r.tag}
                scope="col"
                className="truncate px-1.5 py-0.5 text-left text-xs font-extrabold text-heading"
              >
                {r.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th
              scope="row"
              className="truncate px-1.5 py-0.5 text-left text-xs font-extrabold text-heading"
            >
              Type
            </th>
            {rows.map((r) => (
              <td key={r.tag} className="truncate px-1.5 py-0.5">
                {r.kind}
              </td>
            ))}
          </tr>
          {attr && (
            <tr>
              <th
                scope="row"
                className="truncate px-1.5 py-0.5 text-left text-xs font-extrabold text-heading"
              >
                {attr}
              </th>
              {rows.map((r) => (
                <td key={r.tag} className="truncate px-1.5 py-0.5">
                  {cell(r)}
                </td>
              ))}
            </tr>
          )}
        </tbody>
      </table>
      <OpenLink row={rows[0]} onOpen={onOpen} label="Open compare" />
    </RecipeShell>
  )
}

/** 7. currency: the record's status and the date it was checked, then what the Hub says. */
export const StatusBanner: Recipe = ({ p, onOpen }) => {
  const lead = leadRowOf(p)
  const checked = verifiedDate(p)
  if (!lead || (!lead.status && !p.direct)) return null
  const words = p.direct ? p.direct.value : (textOf(lead) ?? lead.title)
  return (
    <RecipeShell recipe="currency" label="Status">
      <HeadLine eyebrow={false} action={<OpenLink row={lead} onOpen={onOpen} />}>
        {statusChip(lead)}
        {checked && <Chip className="text-xs">Verified {dateWords(checked)}</Chip>}
        {!lead.status && !checked && (
          <span className="truncate text-xs font-bold">{lead.title}</span>
        )}
      </HeadLine>
      <Words lines={2}>{words}</Words>
    </RecipeShell>
  )
}

/** 8. dates: the years the answer names on a lane (wide drawer only), and the value. */
export const LaneTimeline: Recipe = ({ p, phone, onOpen }) => {
  const d = p.direct
  if (!d) return null
  const years = yearsIn(d.value)
  const lead = rowsOf(p).find((r) => r.tag === d.tag) ?? leadRowOf(p)
  const lane = !phone && years.length >= 2
  const span = years.length ? years[years.length - 1] - years[0] : 0
  return (
    <RecipeShell recipe="dates" label="Dates">
      <HeadLine action={lead ? <OpenLink row={lead} onOpen={onOpen} /> : null}>Dates</HeadLine>
      {lane && (
        <div className="relative my-1 h-[34px]" aria-hidden="true">
          <div className="absolute inset-x-0 top-[9px] border-t-2 border-primary" />
          {years.map((y) => (
            <span
              key={y}
              className="absolute -translate-x-1/2 text-center text-[11px] font-extrabold text-heading"
              style={{ left: `${8 + (span ? ((y - years[0]) / span) * 84 : 0)}%` }}
            >
              <span className="mx-auto mb-0.5 block size-2.5 rounded-full border-2 border-primary bg-card" />
              {y}
            </span>
          ))}
        </div>
      )}
      <p
        className={cn(
          'text-[13px] font-bold leading-snug text-heading',
          lane ? 'line-clamp-1' : 'line-clamp-2'
        )}
      >
        {d.value}
      </p>
    </RecipeShell>
  )
}

/** 9. rules: the rule's status, who it applies to, and its own first words. */
export const MandateSummary: Recipe = ({ p, phone, onOpen }) => {
  const lead = leadOnTabs(p, ['compliance'])
  const text = textOf(lead)
  if (!lead || !text) return null
  return (
    <RecipeShell recipe="rules" label="Rule">
      <HeadLine action={<OpenLink row={lead} onOpen={onOpen} />}>
        <span>Rule</span>
        {statusChip(lead)}
      </HeadLine>
      <Words lines={2}>{text}</Words>
      {lead.dims && !phone && <p className="truncate text-xs text-muted-foreground">{lead.dims}</p>}
    </RecipeShell>
  )
}

/** 10. risk: the threat, its status when the record has one, and what it says. */
export const RiskFactRow: Recipe = ({ p, phone, onOpen }) => {
  const lead = leadOnTabs(p, ['threats'])
  if (!lead) return null
  const text = textOf(lead)
  return (
    <RecipeShell recipe="risk" label="Threat">
      <HeadLine eyebrow={false} action={<OpenLink row={lead} onOpen={onOpen} />}>
        <Chip className="text-xs">{lead.kind}</Chip>
        {statusChip(lead)}
      </HeadLine>
      <p className="truncate text-[15px] font-bold leading-snug text-heading">{lead.title}</p>
      {text && <Words lines={phone ? 1 : 2}>{text}</Words>}
    </RecipeShell>
  )
}

/** 11 and 13. A strip of the first lessons the answer offers (learning, planning): the first is where to start. */
const lessonStrip =
  (recipe: 'learning' | 'planning', eyebrow: string): Recipe =>
  ({ p, onOpen }) => {
    const lessons = rowsOnTab(p, 'learn')
    if (!lessons.length) return null
    const first = lessons[0]
    const strip = lessons.slice(0, 3)
    const stage = first.dims?.startsWith('Stage:') ? first.dims : null
    return (
      <RecipeShell recipe={recipe} label={eyebrow}>
        <HeadLine action={<OpenLink row={first} onOpen={onOpen} />}>{eyebrow}</HeadLine>
        <div className="flex gap-1.5 overflow-hidden whitespace-nowrap">
          {strip.map((r, i) => (
            <NameChip
              key={r.tag}
              className={cn(i === 0 && 'border-2 border-primary font-extrabold')}
            >
              {r.title}
            </NameChip>
          ))}
        </div>
        <p className="truncate text-xs text-muted-foreground">
          {lessons.length} {lessons.length === 1 ? 'lesson' : 'lessons'}
          {stage ? ` · ${stage}` : ''} · Start with {first.title}
        </p>
      </RecipeShell>
    )
  }
export const LearningPathStrip = lessonStrip('learning', 'Where to start')
export const PhaseStrip = lessonStrip('planning', 'Plan')

/** 12. business_tool and technical_tool: the tool, what it does, and the way to try it. */
export const ToolCallout: Recipe = ({ p, phone, onOpen }) => {
  const lead = leadOnTabs(p, ['tools'])
  if (!lead) return null
  const text = textOf(lead)
  return (
    <RecipeShell recipe="tool" label="Tool">
      <HeadLine eyebrow={false} action={<OpenLink row={lead} onOpen={onOpen} />}>
        <Chip className="text-xs">{lead.kind}</Chip>
        <b className="truncate text-sm text-heading">{lead.title}</b>
      </HeadLine>
      {text && <Words lines={phone ? 1 : 2}>{text}</Words>}
    </RecipeShell>
  )
}

/** 14. products: how many, and how many by support level when the records state one. */
export const ProductSummaryRow: Recipe = ({ p }) => {
  const products = rowsOnTab(p, 'products')
  if (!products.length) return null
  const levels = new Map<string, number>()
  for (const r of products) if (r.status) levels.set(r.status, (levels.get(r.status) ?? 0) + 1)
  const chips = levels.size
    ? [...levels]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([k, n]) => `${k} ${n}`)
    : products.slice(0, 3).map((r) => r.title)
  return (
    <RecipeShell recipe="products" label="Products">
      <HeadLine>
        Products · {products.length} {products.length === 1 ? 'match' : 'matches'}
      </HeadLine>
      <div className="flex gap-1.5 overflow-hidden whitespace-nowrap">
        {chips.map((c) => (
          <NameChip key={c}>{c}</NameChip>
        ))}
      </div>
    </RecipeShell>
  )
}

/** 15. source_document: the document, who published it and its status, and its source. */
export const DocumentCitationBlock: Recipe = ({ p, phone, onOpen }) => {
  const lead = leadOnTabs(p, ['library'])
  if (!lead) return null
  const checked = verifiedDate(p)
  return (
    <RecipeShell recipe="source_document" label="Document">
      <HeadLine action={<OpenLink row={lead} onOpen={onOpen} label="Source" />}>
        <span className="truncate">{[lead.kind, lead.source].filter(Boolean).join(' · ')}</span>
        {statusChip(lead)}
      </HeadLine>
      <p
        className={cn(
          'text-[13px] font-bold leading-snug text-heading',
          phone ? 'line-clamp-1' : 'line-clamp-2'
        )}
      >
        {lead.title}
      </p>
      {checked && (
        <p className="truncate text-xs text-muted-foreground">Verified {dateWords(checked)}</p>
      )}
    </RecipeShell>
  )
}

/** 16. people: the person, as the community record states them. */
export const PersonCard: Recipe = ({ p, phone, onOpen }) => {
  const lead = leadOnTabs(p, ['leaders'])
  if (!lead) return null
  const text = textOf(lead)
  return (
    <RecipeShell recipe="people" label="Person">
      <div className="flex items-start gap-2">
        <span
          aria-hidden="true"
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-chip text-sm font-extrabold text-chip-foreground"
        >
          {initialsOf(lead.title)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-heading">{lead.title}</p>
          {text && <Words lines={phone ? 1 : 2}>{text}</Words>}
        </div>
        <OpenLink row={lead} onOpen={onOpen} />
      </div>
    </RecipeShell>
  )
}

/** 17. site: a page of the Hub or a release note, with its first words. */
export const PageOrReleaseBlock: Recipe = ({ p, phone, onOpen }) => {
  const lead = leadOnTabs(p, ['releases', 'pages'])
  if (!lead) return null
  const release = tabOf(lead) === 'releases'
  const text = textOf(lead)
  return (
    <RecipeShell recipe="site" label={release ? 'Release note' : 'Page'}>
      <HeadLine
        action={
          <OpenLink
            row={lead}
            onOpen={onOpen}
            label={release ? 'Open the changelog' : 'Open page'}
          />
        }
      >
        <span className="truncate">
          {release ? 'Release note' : 'Page'} · {lead.title}
        </span>
      </HeadLine>
      {text && <Words lines={phone ? 2 : 3}>{text}</Words>}
    </RecipeShell>
  )
}

/** 18. not_fact: the note is the answer line. */
export const NotAFactNoteBlock: Recipe = ({ p }) => {
  const note = p.note.trim()
  if (!note) return null
  return (
    <RecipeShell recipe="not_fact" label="Note">
      <Words lines={3} className="text-[13px] font-semibold text-foreground">
        {note}
      </Words>
    </RecipeShell>
  )
}
