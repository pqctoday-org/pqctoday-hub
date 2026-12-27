// SPDX-License-Identifier: AGPL-3.0-only
/**
 * What a compliance framework shows in a shared Record row (decision 118): the two-line rich row.
 * Line 1: type chip, title, the PQC status chip and the row's own controls (bookmark, Site link).
 * Line 2: publisher, country, the stated date and the one-line summary. Behind the row's expand:
 * why the row is listed, the role note, milestones, Trust, industries, the CSWP.39 stage, the
 * extracted-practice count and the source check. One copy, for every tab that lists frameworks.
 */
import { JurisdictionList } from '@/components/common/JurisdictionFlags'
import type { ReactNode } from 'react'
import { Bookmark, ExternalLink } from 'lucide-react'
import { Chip, RoleButton, firstSentence, type RecordRowProps } from '@/components/grammar'
import {
  cswp39Note,
  PQC_REQUIREMENT_LABEL,
  type BodyType,
  type ComplianceFramework,
  type PQCRequirement,
} from '@/data/complianceData'
import { frameworkDateLine } from '@/utils/frameworkDateLine'
import type { ChipWord } from '@/components/grammar'
import { PQC_WORD_NOTE } from './landscapeModel'
import { SourceFreshnessBadge } from './SourceFreshnessBadge'
import type { ObligationRow } from './obligations/obligationsModel'

export const frameworkTag = (id: string) => `CMP:${id}`

/** The type chip of a row (Standard, Scheme or Framework, by what kind of body issues it). */
export function frameworkTypeWord(bodyType: BodyType): string {
  switch (bodyType) {
    case 'standardization_body':
    case 'technical_standard':
      return 'Standard'
    case 'certification_body':
      return 'Scheme'
    default:
      return 'Framework'
  }
}

/** The source-type words of the Sources & practices pills and rows. */
export const BODY_TYPE_LABEL: Record<BodyType, string> = {
  compliance_framework: 'Compliance framework',
  technical_standard: 'Technical standard',
  certification_body: 'Certification body',
  standardization_body: 'Standardization body',
  regulatory_body: 'Regulatory body',
  executive_order: 'Executive order',
  industry_alliance: 'Industry alliance',
}

export type PqcStatusWord = ChipWord<'pqcStatus'>

/** The PQC requirement as the registry's word: a requirement for part of the scope counts as Required. */
export function pqcStatusWord(r: PQCRequirement): PqcStatusWord {
  switch (r) {
    case 'yes':
    case 'partial':
      return 'Required'
    case 'expected':
      return 'Expected'
    case 'guidance':
      return 'Guidance'
    case 'no':
      return 'Not required'
    default:
      return 'Not recorded'
  }
}

/** The PQC requirement levels each pill, tile and facet row of the registry stands for. */
export const PQC_STATUS_ORDER: { word: PqcStatusWord; levels: PQCRequirement[] }[] = [
  { word: 'Required', levels: ['yes', 'partial'] },
  { word: 'Expected', levels: ['expected'] },
  { word: 'Guidance', levels: ['guidance'] },
  { word: 'Not required', levels: ['no'] },
  { word: 'Not recorded', levels: ['unknown'] },
]

export function PqcStatusChip({ requirement }: { requirement: PQCRequirement }) {
  const word = pqcStatusWord(requirement)
  const note = requirement === 'partial' ? PQC_WORD_NOTE['PQC partial'] : undefined
  return (
    <span title={note ?? `PQC requirement: ${PQC_REQUIREMENT_LABEL[requirement]}`}>
      <Chip family="pqcStatus" word={word} />
    </span>
  )
}

/** The Save toggle and the Site link of a row, in the row's own box. */
export function FrameworkRowActions({
  framework,
  saved,
  onToggleSaved,
}: {
  framework: ComplianceFramework
  saved: boolean
  onToggleSaved: (id: string) => void
}) {
  return (
    <>
      <RoleButton
        emphasis="quiet"
        dense
        aria-label={saved ? 'Remove from My Frameworks' : 'Add to My Frameworks'}
        aria-pressed={saved}
        onClick={() => onToggleSaved(framework.id)}
        className="px-1.5 py-1 max-md:min-h-touch max-md:min-w-touch"
      >
        <Bookmark
          size={15}
          aria-hidden="true"
          className={saved ? 'fill-primary text-primary' : 'text-muted-foreground'}
        />
      </RoleButton>
      {framework.website && (
        <a
          href={framework.website}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Site: ${framework.label}`}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs font-bold text-primary-legible hover:underline max-md:min-h-touch"
        >
          Site
          <ExternalLink size={12} aria-hidden="true" />
        </a>
      )}
    </>
  )
}

export interface FrameworkRowOptions {
  saved: boolean
  onToggleSaved: (id: string) => void
  /** The register's own reading of the row: why it is listed, the role note, the milestones. */
  row?: ObligationRow
  roleNote?: string | null
  /** The type chip's word, when it is not the Standard / Scheme / Framework one (Sources & practices). */
  typeWord?: string
  /** One more fact for line 2 (a count of extracted practices). */
  extraMeta?: string
  /** One more control of the row, after Save and Site (Read practices). */
  extraActions?: ReactNode
}

/** The rich Record-row props of one framework (without `tag`, `title`, `onOpen`, `selected`). */
export function frameworkRichRow(
  fw: ComplianceFramework,
  { saved, onToggleSaved, row, roleNote, typeWord, extraMeta, extraActions }: FrameworkRowOptions
): Omit<RecordRowProps, 'tag' | 'title' | 'onOpen' | 'selected'> {
  const date = frameworkDateLine(fw)
  const milestones = row?.milestones ?? []
  const cswpNote = cswp39Note(fw.cswp39Tags)
  const scoped = row?.reason
  return {
    before: <Chip family="category" word={typeWord ?? frameworkTypeWord(fw.bodyType)} />,
    meta: [
      fw.enforcementBody,
      fw.countries.length ? <JurisdictionList countries={fw.countries} /> : null,
      date.kind !== 'none' ? date.text : '',
      extraMeta ?? '',
    ]
      .filter(Boolean)
      .slice(0, 4),
    metaLimit: 3,
    summary: fw.description ? firstSentence(fw.description) : undefined,
    chips: <PqcStatusChip requirement={fw.pqcRequirement} />,
    details: (
      <div className="flex flex-col gap-1.5 type-small">
        {scoped && <p className="text-muted-foreground">{scoped}</p>}
        {roleNote && <p className="font-semibold text-primary-legible">{roleNote}</p>}
        {row?.sourceContext && (
          <p className="text-muted-foreground">
            Source relationship: {row.sourceContext.relationship}. Source type:{' '}
            {row.sourceContext.bodyType?.replaceAll('_', ' ') ?? 'not classified'}. Recorded scope:{' '}
            {fw.countries.length > 0 ? fw.countries.join(', ') : 'not stated'}. This explains why
            the catalog included the item; it is not an applicability or legal determination.
          </p>
        )}
        {milestones.length > 0 && (
          <p className="text-muted-foreground">
            {milestones.slice(0, 3).map((m, i) => (
              <span key={`${m.year}-${m.label}`}>
                {i > 0 && ' · '}
                <span className="font-semibold text-foreground">{m.year}</span> {m.label}
              </span>
            ))}
            {milestones.length > 3 && ` · +${milestones.length - 3} more`}
          </p>
        )}
        {fw.notes && <p className="line-clamp-2 text-muted-foreground">{fw.notes}</p>}
        <div className="flex flex-wrap items-center gap-1.5">
          {typeof fw.confidenceScore === 'number' && (
            <Chip family="source" word="Trust" value={fw.confidenceScore} />
          )}
          {fw.deadlineKind && (
            <span className="text-muted-foreground">
              {fw.deadlineKind === 'fixed'
                ? 'Fixed deadline'
                : fw.deadlineKind === 'ongoing'
                  ? 'Ongoing'
                  : fw.deadlineKind}
            </span>
          )}
          {row && (
            <span className="text-muted-foreground">
              {row.requirementCount > 0
                ? `${row.requirementCount} extracted practices`
                : 'no extracted practices'}
            </span>
          )}
          {cswpNote !== null && <span className="text-muted-foreground">{cswpNote}</span>}
          <SourceFreshnessBadge lastVerified={fw.lastVerified} />
        </div>
      </div>
    ),
    topics: [
      ...fw.industries.slice(0, 2),
      ...(fw.cswp39Tags ?? []).slice(0, 2).map((t) => t.replace('cswp39:', '')),
    ],
    actions: (
      <>
        {extraActions}
        <FrameworkRowActions framework={fw} saved={saved} onToggleSaved={onToggleSaved} />
      </>
    ),
    dataAttrs: { 'data-deeplink-id': fw.id },
  }
}
