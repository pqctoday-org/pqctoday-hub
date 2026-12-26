// SPDX-License-Identifier: AGPL-3.0-only
import { Link, useNavigate } from 'react-router'
import { ExternalLink } from 'lucide-react'
import {
  findLibraryItemByRef,
  getLibraryItemsForModule,
  type LibraryItem,
} from '@/data/libraryData'
import {
  COLLECTION_LABEL,
  collectionReferencesForModule,
  findCollectionReference,
} from '@/data/referenceCollections'
import {
  resolveLibrarySourceAction,
  type LibrarySourceAction,
} from '@/components/Library/librarySourceAction'
import { LIFECYCLE_CHIP_WORD } from '@/utils/libraryLifecycle'
import {
  MODULE_LAST_REVIEWED,
  MODULE_LAST_EDITED,
  MODULE_CITED_STANDARDS,
} from '@/data/moduleContentRegistry'
import {
  Chip,
  EmptyState,
  ProvenanceLine,
  RelatedPanel,
  roleButtonClass,
  type RelatedItem,
} from '@/components/grammar'
import { formatDate } from '@/lib/format'
import type { KnowledgeReader } from '@/services/knowledge/knowledgeReader'
import { MANIFEST_BY_ID } from '../manifest/registry'
import { isInLearnPath } from '../manifest/learnPathScope'
import { useActiveLearnPathId } from './useLearnPath'
import { useLoadedKnowledgeReader } from './useLoadedKnowledgeReader'

interface ModuleReferencesTabProps {
  moduleId: string
}

/**
 * Two dates, never conflated. "Reviewed" means a human checked the claims against
 * evidence and left a signed revisions.jsonl record; "updated" means the files
 * changed. Until 2026-08-23 one field carried both meanings, so this line reported
 * edits as reviews — 55 of 64 modules overstated their review date here, by a median
 * of 13 days and up to 148.
 *
 * The review is the shared provenance line ("Not yet reviewed" when there is no review date);
 * a module that was edited after its review says so on a second line. Showing nothing where
 * nothing is known is the point of the split.
 */
function ReviewedNote({ moduleId }: { moduleId: string }) {
  const lastReviewed = MODULE_LAST_REVIEWED[moduleId] // eslint-disable-line security/detect-object-injection
  const lastEdited = MODULE_LAST_EDITED[moduleId] // eslint-disable-line security/detect-object-injection
  if (!lastReviewed && !lastEdited) return null
  return (
    <div className="mb-3 flex flex-col gap-0.5">
      <ProvenanceLine reviewed={Boolean(lastReviewed)} verified={lastReviewed} />
      {lastEdited && lastEdited !== lastReviewed ? (
        <p className="type-small text-muted-foreground">
          Last updated {formatDate(lastEdited, 'day')}
        </p>
      ) : null}
    </div>
  )
}

/**
 * The record type of a library reference, as the knowledge file holds it (document, standard,
 * guidance, framework, algorithm). Until the file loads, or for a reference it does not hold, the
 * type is "document": the type chip then says the plainest true thing.
 */
function libraryType(reader: KnowledgeReader | null, referenceId: string): string {
  const hit = reader?.lookup(`/library?ref=${referenceId}`)
  return hit?.found ? hit.record.type : 'document'
}

/** Direct link to the official document using the Library's shared source-action wording. */
function OpenSourceLink({ source }: { source: LibrarySourceAction }) {
  if (!source.href) return null
  return (
    <a
      href={source.href}
      target="_blank"
      rel="noopener noreferrer"
      data-slot="open-source"
      className={roleButtonClass('secondary', true, 'max-md:min-h-touch')}
    >
      <ExternalLink size={14} aria-hidden="true" />
      {source.label}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}

/** What follows a library reference's title: who issued it, what it is, where it stands. */
function ReferenceFacts({ item }: { item: LibraryItem }) {
  const word = LIFECYCLE_CHIP_WORD[item.lifecycleLabel]
  return (
    <>
      {item.authorsOrOrganization && (
        <span className="type-small font-semibold text-muted-foreground">
          {item.authorsOrOrganization}
        </span>
      )}
      <Chip family="category" word={item.documentType} />
      {/* The Library's lifecycle label, so a draft is never read as a final document; the raw
          status stays as a tooltip. */}
      <span title={item.documentStatus || undefined}>
        {word ? (
          <Chip family="lifecycle" word={word} />
        ) : (
          <Chip family="category" word={item.lifecycleLabel} />
        )}
      </span>
      {item.pqcRound && <Chip family="category" word={item.pqcRound} />}
      {item.mathFamily?.map((fam) => (
        <Chip key={fam} family="category" word={fam} />
      ))}
      {/* A paid standard is still worth naming — ISO/IEC 18013-5 defines the mdoc format whether
          or not a reader can download it — but the link goes to a shop, not a document. Say so on
          the link itself rather than letting it read as a download. */}
      {item.accessType === 'paid' && <Chip family="category" word="Purchase required" />}
    </>
  )
}

/** The line under a library reference: what it is, and for a paid one that the link is a shop. */
function ReferenceNote({ item }: { item: LibraryItem }) {
  return (
    <>
      {item.accessType === 'paid' && (
        <span className="block">
          {item.authorsOrOrganization || 'The publisher'} sells this standard — the link above is a
          purchase page, not a free download.
          {item.freeSummaryUrl && (
            <>
              {' '}
              <a
                href={item.freeSummaryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-legible underline"
              >
                Read a free summary
              </a>{' '}
              (an abstract describing the standard — not the standard itself).
            </>
          )}
        </span>
      )}
      <span className="block">{item.shortDescription}</span>
    </>
  )
}

/** Whether the module has any reference to list on the active path. A module without one has no References tab. */
export function moduleHasReferences(moduleId: string, activePathId: string | undefined): boolean {
  const manifest = MANIFEST_BY_ID[moduleId] // eslint-disable-line security/detect-object-injection
  const refPaths = manifest?.referencePaths
  const onPath = (refId: string) =>
    isInLearnPath(refPaths ? { paths: refPaths[refId] } : undefined, activePathId) // eslint-disable-line security/detect-object-injection
  const cited = (MODULE_CITED_STANDARDS[moduleId] ?? []).some((s) => onPath(s.id)) // eslint-disable-line security/detect-object-injection
  return (
    cited ||
    getLibraryItemsForModule(moduleId).some((i) => onPath(i.referenceId)) ||
    collectionReferencesForModule(moduleId).some((d) => onPath(d.id))
  )
}

export function ModuleReferencesTab({ moduleId }: ModuleReferencesTabProps) {
  // Path scoping is opt-in per module: without `referencePaths`, or with no
  // path chosen, `isInLearnPath` says yes to everything and this is the same
  // unfiltered tab it has always been. Only a module that maps a reference to
  // specific paths ever hides anything, and an unmapped reference stays
  // shared — the PathScoped rule the sections and workshop steps already use.
  const manifest = MANIFEST_BY_ID[moduleId] // eslint-disable-line security/detect-object-injection
  const activePathId = useActiveLearnPathId(moduleId, manifest)
  const refPaths = manifest?.referencePaths
  const onPath = (refId: string) =>
    isInLearnPath(refPaths ? { paths: refPaths[refId] } : undefined, activePathId) // eslint-disable-line security/detect-object-injection
  const navigate = useNavigate()
  const reader = useLoadedKnowledgeReader()

  const citedAll = MODULE_CITED_STANDARDS[moduleId] ?? [] // eslint-disable-line security/detect-object-injection
  // A module's content.ts can call getStandard() more than once for the same id
  // (soc-implementation-pqc cited RFC 9846 and NIST IR 8547 twice each) — de-dup by id so a
  // duplicate source call never renders a visible duplicate.
  const seen = new Set<string>()
  const cited = citedAll.filter((std) => {
    if (seen.has(std.id) || !onPath(std.id)) return false
    seen.add(std.id)
    return true
  })
  // Anything already named above is not repeated here — matched against every
  // cited id, not just the visible ones, so scoping can never resurrect a
  // document in the lower list that the upper list has hidden.
  const citedIds = new Set(citedAll.map((s) => s.id))
  const items = getLibraryItemsForModule(moduleId).filter(
    (i) => !citedIds.has(i.referenceId) && onPath(i.referenceId)
  )
  // Documents that moved to the AI or Quantum list (or were added there) are references too.
  const collectionItems = collectionReferencesForModule(moduleId).filter(
    (d) => !citedIds.has(d.id) && onPath(d.id)
  )

  // Opening a reference goes where it says: a Hub address through the router, a document outside
  // the Hub in its own tab (the panel does that itself).
  const hrefOf = new Map<string, string>()
  const citedRows: RelatedItem[] = cited.map((std) => {
    hrefOf.set(std.id, std.deepLink)
    const libItem = findLibraryItemByRef(std.id)
    const colRef = libItem ? undefined : findCollectionReference(std.id)
    const source = libItem
      ? resolveLibrarySourceAction(libItem)
      : colRef
        ? resolveLibrarySourceAction({ downloadUrl: colRef.url })
        : undefined
    return {
      tag: std.id,
      title: std.title || std.id,
      type: libraryType(reader, std.id),
      href: std.deepLink,
      extra: (
        <>
          <span className="type-code text-muted-foreground">{std.id}</span>
          {std.organization && (
            <span className="type-small text-muted-foreground">{std.organization}</span>
          )}
          {std.type && <Chip family="category" word={std.type} />}
          {/* Status is shown deliberately: a learner should see "Planned Standard (not yet
              published)" next to FIPS 206 rather than infer from its absence. */}
          {std.status && <Chip family="category" word={std.status} />}
          {source && <OpenSourceLink source={source} />}
        </>
      ),
    }
  })
  const furtherRows: RelatedItem[] = items.map((item) => {
    const libraryHref = `/library?ref=${encodeURIComponent(item.referenceId)}`
    hrefOf.set(item.referenceId, libraryHref)
    const source = resolveLibrarySourceAction(item)
    return {
      tag: item.referenceId,
      title: item.documentTitle,
      type: libraryType(reader, item.referenceId),
      href: libraryHref,
      extra: (
        <>
          <ReferenceFacts item={item} />
          <OpenSourceLink source={source} />
        </>
      ),
      note: <ReferenceNote item={item} />,
    }
  })
  for (const d of collectionItems) {
    hrefOf.set(d.id, d.pageLink)
    const source = resolveLibrarySourceAction({ downloadUrl: d.url })
    furtherRows.push({
      tag: d.id,
      title: d.title,
      type: d.kind,
      href: d.pageLink,
      extra: (
        <>
          <span className="type-code text-muted-foreground">{d.id}</span>
          {d.publisher && <span className="type-small text-muted-foreground">{d.publisher}</span>}
          <Chip family="category" word={COLLECTION_LABEL[d.collection]} />
          <OpenSourceLink source={source} />
        </>
      ),
      note: d.summary ? <span className="block">{d.summary}</span> : undefined,
    })
  }
  const open = (tag: string) => {
    const to = hrefOf.get(tag)
    if (to) navigate(to)
  }

  if (furtherRows.length === 0 && citedRows.length === 0) {
    return (
      <div>
        <ReviewedNote moduleId={moduleId} />
        <EmptyState thing="references" reason="not-recorded" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <ReviewedNote moduleId={moduleId} />
      {citedRows.length > 0 && (
        <section>
          <RelatedPanel title="Cited in this module" items={citedRows} onOpen={open} />
          <p className="mt-2 type-small text-muted-foreground">
            The documents this module&apos;s claims are drawn from. Each opens its entry in the
            Library, the AI references, the Quantum references or Migrate.
          </p>
        </section>
      )}
      {furtherRows.length > 0 && (
        <section>
          <p className="mb-3 type-body text-muted-foreground">
            {citedRows.length > 0 ? 'Further s' : 'S'}tandards, RFCs, and guidance documents
            relevant to this module, from the{' '}
            <Link to="/library" className="text-primary-legible underline">
              Standards Library
            </Link>
            , the AI references and the Quantum references.
          </p>
          <RelatedPanel title="Further reading" items={furtherRows} onOpen={open} />
        </section>
      )}
    </div>
  )
}
