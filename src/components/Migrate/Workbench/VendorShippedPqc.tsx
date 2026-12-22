// SPDX-License-Identifier: AGPL-3.0-only
//
// A vendor with no published PQC roadmap whose products already ship post-quantum algorithms
// (Botan, OpenSSL and most open-source projects publish release notes, not roadmaps). The vendor
// record shows what ships today, from the catalogue rows and their proof, instead of reading as
// if nothing were known about the vendor's PQC.

import type { SoftwareItem } from '@/types/MigrateTypes'
import { productPqcStatus } from './productStatus'
import { shippedAlgorithms } from './workbenchCatalog'

const clean = (v: string | undefined) => (v ?? '').trim() || undefined

export function VendorShippedPqc({ products }: { products: SoftwareItem[] }) {
  if (products.length === 0) return null
  return (
    <section data-testid="migrate-vendor-shipped-pqc">
      <p className="type-eyebrow text-muted-foreground">Ships PQC today</p>
      <p className="type-small text-muted-foreground mt-1">
        No published PQC roadmap is recorded for this vendor. Its products already ship post-quantum
        algorithms, shown with the proof each catalogue entry rests on.
      </p>
      <ul className="mt-2 space-y-2">
        {products.map((p) => {
          const algorithms = shippedAlgorithms(p.pqcSupport)
          const proof = clean(p.proofUrl)
          const partial = productPqcStatus(p).status === 'partial'
          // A name that already carries a release ("OpenSSL 3.5.0") is not given a second one.
          const version = /\d/.test(p.softwareName) ? undefined : clean(p.latestVersion)
          const proofDate = clean(p.proofPublicationDate)
          return (
            <li key={p.productId} className="type-small">
              <span className="font-medium text-foreground">
                {p.softwareName}
                {version ? ` ${version}` : ''}
              </span>
              {partial && <span className="text-muted-foreground"> (partial)</span>}
              {algorithms && <span className="text-foreground">: {algorithms}</span>}
              {proof && (
                <span className="text-muted-foreground">
                  {' · '}
                  <a
                    href={proof}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-legible underline underline-offset-2"
                  >
                    Proof
                  </a>
                  {proofDate ? `, ${proofDate}` : ''}
                </span>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
