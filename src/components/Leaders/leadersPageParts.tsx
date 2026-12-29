// SPDX-License-Identifier: AGPL-3.0-only
/**
 * What a Community person shows in the shared grammar parts: the rich row (one line of title,
 * the role, organisation and country, a summary, the sector and category chips, the profile
 * status and the date it was checked), the card, the table cell and the viewer's extras (the
 * related links the 4.228.2 detail carried: events from the country, compliance sources, patents,
 * catalogue products, website and LinkedIn).
 */
import { Fragment } from 'react'
import { Link } from 'react-router'
import type { ViewerExtra } from '@/components/grammar/KnowledgeRecordViewer'
import { Chip, roleButtonClass, type DataColumn, type GridCard } from '@/components/grammar'
import type { RecordRowProps } from '@/components/grammar'
import { firstSentence } from '@/components/grammar/RecordViewer'
import { formatDate } from '@/lib/format'
import type { Leader } from '@/data/leadersData'
import { JurisdictionLabel } from '@/components/common/JurisdictionFlags'
import { LeaderKeyResources } from '@/components/common/LeaderKeyResources'
import {
  catalogProductsHeading,
  leaderAssistantQuestion,
  leaderTimelineCountry,
  productLabelFromId,
} from './leadersConstants'
import { leaderPatentsHref } from './leaderDeepLink'
import { globeCountryName } from '@/components/World/worldCoverage'
import { worldGlobeCountryHref } from '@/components/World/worldHref'

export const leaderTag = (l: Leader) => `LDR:${l.leaderId}`

/** The three sectors, in the order the directory lists them. */
export const LEADER_SECTORS: Leader['type'][] = ['Private', 'Academic', 'Public']

export const sectorWord = (l: Leader) => `${l.type} sector`

/** Curated profiles are hand-written; the rest are document contributors (single-sentence stubs). */
export const isCuratedLeader = (l: Leader) => l.sourceKind === 'curated'
export const statusWord = (l: Leader) =>
  isCuratedLeader(l) ? 'Curated profile' : 'Document contributor'

/** "Profile checked 18 Nov 2026", or null when no check date is recorded. */
export function profileCheckedText(l: Leader): string | null {
  if (!l.verifiedDate) return null
  return `Profile checked ${formatDate(l.verifiedDate)}`
}

/** The place line: country (with flag), organization and title, each only when recorded. */
function placeParts(l: Leader) {
  return [
    l.country ? <JurisdictionLabel key="country" label={l.country} /> : null,
    l.organizations[0],
    l.title,
  ].filter(Boolean)
}

/** A row's status and sector chips, shared by the rich row and the card. */
function leaderChips(l: Leader) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Chip family="category" word={statusWord(l)} />
      <Chip family="category" word={sectorWord(l)} />
      <Chip family="category" word={l.category} />
    </div>
  )
}

/** The Community row: the grammar's rich row, mapped from a person. */
export function leaderRichRow(l: Leader): Omit<RecordRowProps, 'onOpen' | 'selected'> {
  const checked = profileCheckedText(l)
  return {
    tag: leaderTag(l),
    title: l.name,
    before: <Chip family="category" word="Person" />,
    meta: placeParts(l),
    metaLimit: 3,
    summary: l.bio ? firstSentence(l.bio) : undefined,
    details: (
      <span className="type-small text-muted-foreground">
        <span className="max-md:hidden">{sectorWord(l)} · </span>
        {l.category}
        {checked && <span className="max-md:hidden"> · {checked}</span>}
      </span>
    ),
    chips: <Chip family="category" word={statusWord(l)} />,
    hint: 'Listed in the Community directory',
  }
}

/** The Community card (the Cards view): the same facts as the row, in a card. */
export function leaderCard(l: Leader, onOpen: (tag: string) => void, selected: boolean): GridCard {
  const checked = profileCheckedText(l)
  return {
    id: l.leaderId,
    tag: leaderTag(l),
    title: l.name,
    selected,
    chips: leaderChips(l),
    body: (
      <div className="flex flex-col gap-1">
        <p className="type-small text-muted-foreground">
          {placeParts(l).map((part, i) => (
            <Fragment key={i}>
              {i > 0 && ' · '}
              {part}
            </Fragment>
          ))}
        </p>
        {l.bio && <p className="type-small line-clamp-3">{firstSentence(l.bio)}</p>}
        {checked && <p className="type-small text-muted-foreground">{checked}</p>}
      </div>
    ),
    action: {
      label: 'Open',
      onClick: () => onOpen(leaderTag(l)),
      ariaLabel: `Open ${l.name}`,
    },
  }
}

/** The Table view's columns. */
export const LEADER_COLUMNS: DataColumn<Leader>[] = [
  { key: 'name', header: 'Name', phone: 'title', render: (l) => l.name },
  {
    key: 'organizations',
    header: 'Organization',
    phone: 'meta',
    render: (l) => l.organizations.join(', '),
  },
  {
    key: 'country',
    header: 'Country',
    phone: 'meta',
    render: (l) => <JurisdictionLabel label={l.country} />,
    phoneMeta: (l) => <JurisdictionLabel label={l.country} />,
  },
  {
    key: 'sector',
    header: 'Sector',
    render: (l) => <Chip family="category" word={sectorWord(l)} />,
  },
  {
    key: 'category',
    header: 'Category',
    phone: 'status',
    render: (l) => <Chip family="category" word={l.category} />,
  },
  {
    key: 'status',
    header: 'Profile',
    render: (l) => (
      <span className="type-small">
        {statusWord(l)}
        {profileCheckedText(l)
          ? ` · ${profileCheckedText(l)?.replace('Profile checked ', '')}`
          : ''}
      </span>
    ),
  },
]

/** The related links the 4.228.2 detail carried, as one part of the viewer. */
export function LeaderRelatedLinks({ leader }: { leader: Leader }) {
  const timelineCountry = leader.country ? leaderTimelineCountry(leader.country) : null
  const globeCountry = globeCountryName(leader.country)
  const linkCls = roleButtonClass('secondary', true)
  const hasMigrate = !!leader.migrateCatalogRefs && leader.migrateCatalogRefs.length > 0
  const showCompliance =
    leader.category === 'Government' || leader.category === 'Standards' || leader.type === 'Public'
  return (
    <div className="flex flex-col gap-3" data-testid="leader-related">
      <p className="type-eyebrow">Related</p>
      <div className="flex flex-wrap gap-2">
        {timelineCountry && (
          <Link to={`/timeline?country=${encodeURIComponent(timelineCountry)}`} className={linkCls}>
            Events from {timelineCountry}
          </Link>
        )}
        {globeCountry && (
          <Link
            to={worldGlobeCountryHref(globeCountry)}
            className={linkCls}
            data-testid="leader-world-link"
          >
            See {globeCountry} in the World
          </Link>
        )}
        {showCompliance && (
          <Link to="/compliance" className={linkCls}>
            Explore compliance sources
          </Link>
        )}
        {leader.patentRefs && leader.patentRefs.length > 0 && (
          <Link to={leaderPatentsHref(leader.patentRefs)} className={linkCls}>
            View {leader.patentRefs.length} patent{leader.patentRefs.length === 1 ? '' : 's'}
          </Link>
        )}
        {leader.websiteUrl && (
          <a
            href={leader.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={linkCls}
            aria-label={`Visit ${leader.name}'s website (opens in new window)`}
          >
            Website
          </a>
        )}
        {leader.linkedinUrl && (
          <a
            href={leader.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={linkCls}
            aria-label={`Visit ${leader.name}'s LinkedIn profile (opens in new window)`}
          >
            LinkedIn
          </a>
        )}
      </div>
      {hasMigrate && (
        <div className="flex flex-col gap-1">
          <p className="type-small font-semibold">
            {catalogProductsHeading(leader.migrateCatalogRefs ?? [])}
          </p>
          <div className="flex flex-wrap gap-2">
            {(leader.migrateCatalogRefs ?? []).map((productId) => (
              <Link
                key={productId}
                to={`/migrate?product=${encodeURIComponent(productId)}&tab=replace`}
                className={linkCls}
              >
                {productLabelFromId(productId)}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

/** The viewer's extras for one person: chips, facts, the related part and the source limits. */
export function leaderViewerExtra(leader: Leader): ViewerExtra {
  const checked = profileCheckedText(leader)
  return {
    sourceHref: leader.roleSource?.url,
    chips: [
      { family: 'category', word: statusWord(leader) },
      { family: 'category', word: sectorWord(leader) },
      { family: 'category', word: leader.category },
    ],
    assistantQuestion: leaderAssistantQuestion(leader),
    facts: [
      ...(checked
        ? [{ key: 'Profile checked', value: checked.replace('Profile checked ', '') }]
        : []),
      ...(leader.peerReviewed === 'yes'
        ? [
            {
              key: 'Review',
              label: 'Review',
              value:
                'Review flag recorded in the source data; this does not establish endorsement.',
            },
          ]
        : []),
    ],
    detail: (
      <div className="flex flex-col gap-4">
        <LeaderRelatedLinks leader={leader} />
        <LeaderKeyResources leader={leader} />
      </div>
    ),
    sourceAndTrust: (
      <div className="flex flex-col gap-1">
        {checked && (
          <p className="type-small">
            Profile sources checked {checked.replace('Profile checked ', '')}
          </p>
        )}
        {leader.vettingBody && leader.vettingBody.length > 0 && (
          <div className="flex flex-col gap-1" data-testid="leader-source-limits">
            <p className="type-eyebrow">Institutions in source metadata</p>
            <p className="type-small">{leader.vettingBody.join(', ')}</p>
            <p className="type-small text-muted-foreground">
              These recorded names do not establish institutional review or endorsement of this
              profile.
            </p>
          </div>
        )}
      </div>
    ),
  }
}
