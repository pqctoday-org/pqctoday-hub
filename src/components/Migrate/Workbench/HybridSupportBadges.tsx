// SPDX-License-Identifier: AGPL-3.0-only
import type { SoftwareItem } from '@/types/MigrateTypes'
import { hybridSupportBadges } from '@/data/hybridSupport'
import { Chip } from '@/components/grammar'

/** Hybrid KEM and composite-signature badges. Renders nothing for a product
 *  whose hybrid support has not been assessed. */
export function HybridSupportBadges({ product }: { product: SoftwareItem }) {
  const badges = hybridSupportBadges(product)
  if (badges.length === 0) return null
  return (
    <>
      {badges.map((b) => (
        <Chip key={b.key} family="category" word={b.label} />
      ))}
    </>
  )
}
