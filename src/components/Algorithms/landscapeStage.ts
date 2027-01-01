// SPDX-License-Identifier: AGPL-3.0-only
/**
 * How far a use case has got, in the words the Industry Landscape prints. The stage is read from two
 * fields of the record: a use case at the draft stage whose claim rests on a published standard has
 * nothing unfinished about it, only no evidence of use, so it is a stage of its own.
 */
import type { IndustryUseCase } from '@/data/industryLandscapeData'

export const LANDSCAPE_STAGES = ['production', 'pilot', 'published', 'in-draft', 'none'] as const
export type LandscapeStage = (typeof LANDSCAPE_STAGES)[number]

/** What `?migration=` may hold: a stage, or `draft` from older links, which meant both middle stages. */
export type StageFilter = LandscapeStage | 'draft'

export const STAGE_LABEL: Record<StageFilter, string> = {
  production: 'PQC in production',
  pilot: 'PQC pilots',
  published: 'Standard published, no use found yet',
  'in-draft': 'PQC drafts',
  draft: 'Standard published or in draft, no use found yet',
  none: 'No reviewed PQC migration evidence',
}

/** The same stages in a phone's one-line strip. */
export const STAGE_SHORT: Record<LandscapeStage, string> = {
  production: 'live',
  pilot: 'pilots',
  published: 'published, no use found yet',
  'in-draft': 'drafts',
  none: 'no evidence',
}

export const STAGE_STYLE: Record<LandscapeStage, string> = {
  production: 'bg-status-success/15 text-status-success',
  pilot: 'bg-status-info/15 text-status-info',
  published: 'bg-primary/10 text-primary',
  'in-draft': 'bg-status-warning/15 text-status-warning',
  none: 'bg-muted text-muted-foreground',
}

export function stageOf(
  uc: Pick<IndustryUseCase, 'migrationStatus' | 'pqcClaimBasis'>
): LandscapeStage {
  if (uc.migrationStatus !== 'draft') return uc.migrationStatus
  return uc.pqcClaimBasis === 'standardised' ? 'published' : 'in-draft'
}

/** The filter an address asks for, or null when it names no stage. */
export function stageFilterFrom(param: string | null): StageFilter | null {
  return param === 'draft' ? 'draft' : (LANDSCAPE_STAGES.find((s) => s === param) ?? null)
}

export const atStage = (uc: IndustryUseCase, filter: StageFilter): boolean =>
  filter === 'draft' ? uc.migrationStatus === 'draft' : stageOf(uc) === filter
