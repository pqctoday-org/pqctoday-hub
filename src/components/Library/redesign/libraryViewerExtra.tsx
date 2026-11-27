// SPDX-License-Identifier: AGPL-3.0-only
/**
 * What the Library adds to the one record viewer for a document: the source link, the
 * successor and predecessor documents, and the previous revisions. Shared by the Library page and
 * by every other page that opens a library document in the viewer (Compliance › For You).
 */
import { libraryData } from '@/data/libraryData'
import type { ViewerExtra } from '@/components/grammar'
import type { KnowledgeRecord } from '@/services/knowledge/knowledgeTypes'
import { SuccessionLinks } from '@/components/common/SuccessionLinks'

/** The knowledge tag of a library document. */
export const libraryTag = (referenceId: string) => `LIB:${referenceId}`

/** The extras for one library record, or undefined when the record is not a library document the Hub holds. */
export function libraryViewerExtra(
  rec: KnowledgeRecord,
  openRef: (referenceId: string) => void
): ViewerExtra | undefined {
  const item = libraryData.find((i) => libraryTag(i.referenceId) === rec.id)
  if (!item) return undefined
  return {
    sourceHref: item.downloadUrl || undefined,
    detail: (
      <>
        <SuccessionLinks item={item} onOpenRef={openRef} />
        {item.priorRevisions && item.priorRevisions.length > 0 ? (
          <section aria-label="Previous revisions" className="flex flex-col gap-2">
            <h3 className="type-block-title">Previous revisions ({item.priorRevisions.length})</h3>
            <ul className="flex flex-col gap-1">
              {item.priorRevisions.map((rev) => (
                <li key={rev.referenceId} className="type-small">
                  <a
                    href={rev.downloadUrl}
                    className="underline underline-offset-2 text-primary-legible"
                  >
                    {rev.documentTitle}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </>
    ),
  }
}
