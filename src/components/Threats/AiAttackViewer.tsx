// SPDX-License-Identifier: AGPL-3.0-only
/** Opens one AI attack record in the one record viewer, with its links to the City. */
import { useMemo } from 'react'
import { Earth, Images } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { RecordViewer, goPath, type ViewerRecord } from '@/components/grammar'
import { CITY_BUILDINGS } from '@/components/World/cityBuildings'
import { storyBuilding, storyById } from '@/components/World/cityStories'
import { worldStoryHref } from '@/components/World/worldHref'
import type { AiAttackRecord } from '@/data/aiAttackRecords'
import { AI_DOCUMENTS } from '@/data/aiReferencesData'
import { useAskAssistant } from '@/hooks/useAskAssistant'
import { AI_ATTACK_BASIS_LABEL, DEVELOPING_LABEL, aiAttackSourceLabel } from './aiAttackLabels'
import { aiAttacksHref } from './threatsUrlParams'

const LINK =
  'inline-flex items-center gap-1.5 type-body font-medium text-primary hover:underline max-md:min-h-touch'

const libraryHref = (id: string) =>
  `${AI_DOCUMENTS.some((d) => d.referenceId === id) ? '/ai' : '/library'}?open=${encodeURIComponent(id)}`

function WorldLinks({ record }: { record: AiAttackRecord }) {
  const stories = record.storyIds.flatMap((id) => storyById(id) ?? [])
  const buildings = CITY_BUILDINGS.filter((b) => record.buildingIds.includes(b.id))
  if (stories.length === 0 && buildings.length === 0) return null
  return (
    <ul className="flex flex-col gap-1" aria-label="In the World">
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
    </ul>
  )
}

export function AiAttackViewer({
  record: r,
  onClose,
}: {
  record: AiAttackRecord
  onClose: () => void
}) {
  const navigate = useNavigate()
  const askAssistant = useAskAssistant()
  const record = useMemo<ViewerRecord>(
    () => ({
      tag: r.id,
      typeLabel: 'AI attack',
      status: { family: 'severity', word: r.severity },
      title: r.title,
      summary: r.attackSummary,
      facts: [
        { key: 'industry', value: r.industry },
        { key: 'date', label: 'Date', value: r.date },
        { key: 'basis', label: 'Basis', value: AI_ATTACK_BASIS_LABEL[r.basis] },
        { key: 'source-kind', label: 'Reported by', value: aiAttackSourceLabel(r) },
        ...(r.developing ? [{ key: 'developing', label: 'Note', value: DEVELOPING_LABEL }] : []),
        { key: 'impact', label: 'Impact', value: r.impact, full: true },
      ],
      detail: <WorldLinks record={r} />,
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
            Library record {r.libraryRecordId}
          </Link>
        </p>
      ),
      related: [],
      href: aiAttacksHref(r.id),
    }),
    [r]
  )
  return (
    <RecordViewer
      record={record}
      onClose={onClose}
      onAskAssistant={() => askAssistant(`Explain this AI-assisted attack: ${r.title}`)}
      onCopyLink={() => {
        void navigator.clipboard
          ?.writeText(`${window.location.origin}${aiAttacksHref(r.id)}`)
          .catch(() => {
            // The clipboard can be blocked; the address bar still holds the link.
          })
      }}
      onOpenRelated={(tag) => navigate(goPath(tag))}
      openSource={{ href: r.sourceUrl, label: 'Open cited source' }}
    />
  )
}
