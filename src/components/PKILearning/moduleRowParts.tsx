// SPDX-License-Identifier: AGPL-3.0-only
/**
 * What a Learn module shows in a shared Record row: everything the 4.228.2 module card carried,
 * composed for the grammar's rich row (decision 49). The stage, minutes and difficulty are the
 * meta line; the summary follows; track and NICE area are the topic chips; the status is the chip;
 * the Learn and Workshop bars, the review badge, the bookmark and "Reviewed by PQC Today" are the
 * row's own controls. One helper serves All modules and Your path, so a module reads the same on
 * both.
 */
import { DESKTOP_ONLY_WORKSHOP_LABEL, workshopRunsOnPhone } from '../Mobile/desktopOnlyWorkshop'
import { Bookmark } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ReviewedBadge } from '@/components/ui/ReviewedBadge'
import { Chip, type RecordRowProps } from '@/components/grammar'
import { getNiceMapping } from '@/data/niceModuleMapping'
import { NICE_COMPETENCY_AREAS } from '@/data/niceFramework'
import { getLearnOrder } from '@/data/learnOrderData'
import { MODULE_CATALOG, MODULE_TO_TRACK, MODULE_STEP_COUNTS } from './moduleData'
import { moduleMeta } from './redesign/learnPath'
import { moduleProgress, type ModuleProgressState } from './moduleProgress'

const DIFFICULTY_WORD = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
} as const

export interface ModuleRowOptions {
  /** The reader's progress record for this module, if any. */
  state: (ModuleProgressState & { status?: string }) | undefined
  /** Whether the module is in the reader's saved list, and how to toggle it. */
  saved: boolean
  onToggleSaved: (moduleId: string) => void
  onOpenReviews: (moduleId: string) => void
  /** Roles and workshop steps lead the meta line (Your path), or stage and minutes (All modules). */
  lead?: 'stage' | 'roles'
}

/** The Learn and Workshop bars of a module, from its progress record. */
export function moduleBars(moduleId: string, state: ModuleProgressState | undefined) {
  const p = moduleProgress(moduleId, state)
  return [
    { label: 'Learn', pct: p.learnPct, done: p.learnTotal > 0 && p.learnPct === 100 },
    ...(p.hasWorkshop
      ? [{ label: 'Workshop', pct: p.workshopPct, done: p.workshopPct === 100 }]
      : []),
  ]
}

/** The status chip of a module (a module not started carries none). */
export function moduleStatusChip(status: string | undefined) {
  if (status === 'completed') return <Chip family="category" word="Completed" />
  if (status === 'in-progress') return <Chip family="category" word="In progress" />
  return undefined
}

/** The rich Record-row props of one module (without `tag`, `title`, `onOpen`, `selected`). */
export function moduleRichRow(
  moduleId: string,
  { state, saved, onToggleSaved, onOpenReviews, lead = 'stage' }: ModuleRowOptions
): Omit<RecordRowProps, 'tag' | 'title' | 'onOpen' | 'selected'> {
  const mod = MODULE_CATALOG[moduleId] // eslint-disable-line security/detect-object-injection
  const order = getLearnOrder(moduleId)
  const track = MODULE_TO_TRACK[moduleId] // eslint-disable-line security/detect-object-injection
  const nice = getNiceMapping(moduleId)
  const area = nice?.competencyAreas[0]
  const areaTitle = area ? NICE_COMPETENCY_AREAS[area]?.title : undefined
  const meta =
    lead === 'roles'
      ? [...moduleMeta(moduleId), mod?.duration ?? ''].filter(Boolean)
      : [
          order ? `Stage ${order.stage} · ${order.stageName}` : '',
          mod?.duration ?? '',
          mod?.difficulty ? DIFFICULTY_WORD[mod.difficulty] : '',
        ].filter(Boolean)
  return {
    before: <Chip family="category" word="Module" />,
    meta,
    metaLimit: 3,
    summary: mod?.description,
    details: (
      <div className="grid gap-1">
        <p>{mod?.description}</p>
        <p>{MODULE_STEP_COUNTS[moduleId] ?? 0} workshop steps</p>
        <ReviewedBadge
          domain="module"
          entityId={moduleId}
          showUnreviewed={false}
          onOpenDrilldown={() => onOpenReviews(moduleId)}
        />
        <p>
          {[
            order && `Stage ${order.stage} · ${order.stageName}`,
            mod?.duration,
            mod?.difficulty && DIFFICULTY_WORD[mod.difficulty],
          ]
            .filter(Boolean)
            .join(' · ')}
        </p>
        {!workshopRunsOnPhone(moduleId) && (
          <p className="md:hidden">{DESKTOP_ONLY_WORKSHOP_LABEL}</p>
        )}
      </div>
    ),
    topics: [track, areaTitle].filter((t): t is string => Boolean(t)),
    chips: moduleStatusChip(state?.status),
    progress: moduleBars(moduleId, state),
    actions: (
      <>
        <ReviewedBadge domain="module" entityId={moduleId} showUnreviewed={false} compact />
        <Button
          type="button"
          variant="ghost"
          aria-label={saved ? 'Remove from My Learn' : 'Add to My Learn'}
          aria-pressed={saved}
          onClick={() => onToggleSaved(moduleId)}
          className="h-auto px-1.5 py-1 max-md:min-h-[44px] max-md:min-w-[44px]"
        >
          <Bookmark
            size={15}
            aria-hidden="true"
            className={saved ? 'fill-primary text-primary' : 'text-muted-foreground'}
          />
        </Button>
      </>
    ),
  }
}
