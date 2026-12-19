// SPDX-License-Identifier: AGPL-3.0-only
//
// The product or vendor pages that Learn modules cite, shown with the Migrate record they are about.

import type { ProductDocument } from '@/data/productDocumentsData'

export function ProductDocumentsList({ documents }: { documents: ProductDocument[] }) {
  if (documents.length === 0) return null
  return (
    <section data-testid="migrate-product-documents">
      <p className="type-eyebrow text-muted-foreground">Pages cited in Learn</p>
      <ul className="mt-1 space-y-1">
        {documents.map((d) => (
          <li key={d.referenceId} className="type-small">
            <a
              href={d.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-legible underline underline-offset-2"
            >
              {d.title}
            </a>
            <span className="text-muted-foreground">
              {' '}
              {d.kind}
              {d.date ? `, ${d.date}` : ''}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
