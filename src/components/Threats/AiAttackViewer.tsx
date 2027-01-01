// SPDX-License-Identifier: AGPL-3.0-only
/** Opens one AI attack record in the one record viewer, with its links to the City. */
import { useMemo } from 'react'
import { ArrowRight, BookOpen, Earth, Images, ShieldCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import {
  Chip,
  Heading,
  RecordViewer,
  goPath,
  useRelatedRecords,
  type ViewerRecord,
} from '@/components/grammar'
import { CITY_BUILDINGS } from '@/components/World/cityBuildings'
import { storyBuilding, storyById } from '@/components/World/cityStories'
import { worldStoryHref } from '@/components/World/worldHref'
import {
  AI_ATTACK_ADVICE,
  AI_ATTACK_KIND_LABEL,
  type AiAttackAdviceByKind,
} from '@/data/aiAttackKinds'
import type { AiAttackRecord } from '@/data/aiAttackRecords'
import { findStandard } from '@/data/standardsRegistry'
import { threatsData } from '@/data/threatsData'
import { useAskAssistant } from '@/hooks/useAskAssistant'
import {
  AI_ATTACK_BASIS_LABEL,
  AI_PART_LABEL,
  DEVELOPING_LABEL,
  aiAttackSourceLabel,
  caseDate,
} from './aiAttackLabels'
import { AiAttackAdviceBlock, sourceGivesAdvice } from './AiAttackAdviceBlock'
import {
  AI_ADVICE_NOTE,
  AI_DEFENCE_LABEL,
  AI_GENERAL_ADVICE_BELOW,
  aiDefences,
  aiLessons,
} from './aiDefence'
import { LandscapeLinks } from './LandscapeLinks'
import { aiCaseLinks, mergeRelated, relatedHref } from './threatRelatedItems'
import { sourceRecordLabel } from './sourceRecordLabel'
import { aiAttacksHref, threatsIndustryHref } from './threatsUrlParams'

const LINK =
  'inline-flex items-center gap-1.5 type-body font-medium text-primary hover:underline max-md:min-h-touch'

/** The document's own page: the AI library for a document kept there, else the Library. */
const libraryHref = (id: string) =>
  findStandard(id)?.deepLink ?? `/library?ref=${encodeURIComponent(id)}`

function WorldLinks({ record }: { record: AiAttackRecord }) {
  const stories = record.storyIds.flatMap((id) => storyById(id) ?? [])
  const buildings = CITY_BUILDINGS.filter((b) => record.buildingIds.includes(b.id))
  const quantumHref = threatsIndustryHref(record.industry, threatsData)
  if (stories.length === 0 && buildings.length === 0 && !quantumHref) return null
  return (
    <ul className="flex flex-col gap-1" aria-label="Elsewhere in the Hub">
      {stories.map((s) => (
        <li key={s.id}>
          <Link to={worldStoryHref(s, storyBuilding(s, CITY_BUILDINGS))} className={LINK}>
            <Images size={14} className="shrink-0" aria-hidden="true" />
            <span>See the story: {s.title}</span>
          </Link>
        </li>
      ))}
      {buildings.map((b) => (
        <li key={b.id}>
          <Link
            to={`/world?level=city&building=${encodeURIComponent(b.id)}&mode=ai`}
            className={LINK}
          >
            <Earth size={14} className="shrink-0" aria-hidden="true" />
            <span>See the building: {b.name}</span>
          </Link>
        </li>
      ))}
      {quantumHref && (
        <li>
          <Link to={quantumHref} className={LINK}>
            <ArrowRight size={14} className="shrink-0" aria-hidden="true" />
            <span>Quantum threats in this sector: {record.industry}</span>
          </Link>
        </li>
      )}
    </ul>
  )
}

/** What protects against the case, as far as the site says, and the lessons that teach it. */
function Defence({
  record,
  generalAdvice,
}: {
  record: AiAttackRecord
  /** The source gives general advice, which stands in the block below. */
  generalAdvice: boolean
}) {
  const { own, story, none } = aiDefences(record)
  const lessons = aiLessons(record)
  return (
    <section
      className="rounded-lg border border-primary/20 bg-primary/10 p-4"
      data-testid="ai-defence"
    >
      <Heading className="type-eyebrow mb-2 flex items-center gap-2 text-heading">
        <ShieldCheck size={14} aria-hidden="true" /> Defense
      </Heading>
      <div className="flex flex-col gap-3">
        {own && (
          <div data-testid="ai-defence-own" data-defence-kind={own.kind}>
            <p className="mb-1 flex flex-wrap items-center gap-2 type-small font-semibold">
              <Chip family="category" word={AI_DEFENCE_LABEL[own.kind].word} />
              {AI_DEFENCE_LABEL[own.kind].heading}
            </p>
            <p className="type-body break-words">{own.text}</p>
            {own.kind === 'advice' && (
              <p className="mt-1 type-small text-muted-foreground">{AI_ADVICE_NOTE}</p>
            )}
            <p className="mt-1 type-small">
              <a
                href={own.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline max-md:inline-flex max-md:min-h-touch max-md:items-center"
              >
                Source: {new URL(own.sourceUrl).hostname.replace(/^www\./, '')}
              </a>
            </p>
          </div>
        )}
        {story && (
          <div data-testid="ai-defence-story">
            <p className="type-body">{story.text}</p>
            <p className="mt-1 type-small text-muted-foreground">
              From our City story &ldquo;{story.storyTitle}&rdquo;, which illustrates this case.
            </p>
          </div>
        )}
        {none && (
          <p className="type-body text-muted-foreground">
            {generalAdvice ? AI_GENERAL_ADVICE_BELOW : none} These lessons teach how to protect
            against attacks like it.
          </p>
        )}
      </div>
      <ul className="mt-2 flex flex-col gap-1" aria-label="Lessons">
        {lessons.map((l) => (
          <li key={l.slug}>
            <Link to={l.href} className={LINK}>
              <BookOpen size={14} className="shrink-0" aria-hidden="true" />
              <span>
                Lesson: {l.title} <span className="text-muted-foreground">({l.why})</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function AiAttackViewer({
  record: r,
  onClose,
  advice = AI_ATTACK_ADVICE,
}: {
  record: AiAttackRecord
  onClose: () => void
  /** The general advice for each kind of attack. */
  advice?: AiAttackAdviceByKind
}) {
  const navigate = useNavigate()
  const askAssistant = useAskAssistant()
  const adapted = useRelatedRecords(r.id)
  const related = useMemo(
    () =>
      mergeRelated(
        aiCaseLinks(
          r,
          aiLessons(r).map((l) => l.slug)
        ),
        adapted.items ?? []
      ),
    [r, adapted.items]
  )
  const record = useMemo<ViewerRecord>(
    () => ({
      tag: r.id,
      typeLabel: 'AI case',
      status: { family: 'severity', word: r.severity },
      title: r.title,
      summary: r.attackSummary,
      trustNote:
        'We saved the source and wrote this record from it. We have not checked the case independently of that source.',
      facts: [
        { key: 'industry', value: r.industry },
        { key: 'date', label: 'Date', value: caseDate(r) },
        { key: 'ai-part', label: 'Part of AI', value: AI_PART_LABEL[r.aiPart] },
        ...(r.kinds?.length
          ? [
              {
                key: 'kind',
                label: 'Kind of attack',
                // eslint-disable-next-line security/detect-object-injection -- closed union
                value: r.kinds.map((k) => AI_ATTACK_KIND_LABEL[k]).join('; '),
              },
            ]
          : []),
        { key: 'basis', label: 'Basis', value: AI_ATTACK_BASIS_LABEL[r.basis] },
        { key: 'source-kind', label: 'Reported by', value: aiAttackSourceLabel(r) },
        ...(r.developing ? [{ key: 'developing', label: 'Note', value: DEVELOPING_LABEL }] : []),
        { key: 'impact', label: 'Impact', value: r.impact, full: true },
      ],
      detail: (
        <div className="flex flex-col gap-4">
          <Defence record={r} generalAdvice={sourceGivesAdvice(r, advice)} />
          <AiAttackAdviceBlock record={r} advice={advice} />
          <div className="flex flex-col gap-1">
            <LandscapeLinks industry={r.industry} />
            <WorldLinks record={r} />
          </div>
        </div>
      ),
      sourceAndTrust: (
        <p className="type-body">
          <a
            href={r.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            {r.sourceTitle}
          </a>{' '}
          ·{' '}
          <Link to={libraryHref(r.libraryRecordId)} className="text-primary hover:underline">
            {sourceRecordLabel(
              r.libraryRecordId,
              findStandard(r.libraryRecordId)?.title ?? r.sourceTitle
            )}
          </Link>
        </p>
      ),
      related,
      href: aiAttacksHref(r.id),
    }),
    [r, related, advice]
  )
  return (
    <RecordViewer
      record={record}
      relations={adapted.relations}
      onClose={onClose}
      onAskAssistant={() => askAssistant(`Explain this case about AI and security: ${r.title}`)}
      onCopyLink={() => {
        void navigator.clipboard
          ?.writeText(`${window.location.origin}${aiAttacksHref(r.id)}`)
          .catch(() => {
            // The clipboard can be blocked; the address bar still holds the link.
          })
      }}
      onOpenRelated={(tag) => navigate(relatedHref(related, tag) ?? goPath(tag))}
      openSource={{ href: r.sourceUrl, label: 'Open cited source' }}
    />
  )
}
