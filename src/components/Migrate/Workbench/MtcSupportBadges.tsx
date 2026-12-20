// SPDX-License-Identifier: AGPL-3.0-only
import type { SoftwareItem } from '@/types/MigrateTypes'
import { mtcSupportBadges } from '@/data/mtcSupport'
import { Chip } from '@/components/grammar'

/** Merkle Tree Certificate badges. Renders nothing for a product whose MTC
 *  support has not been assessed. */
export function MtcSupportBadges({ product }: { product: SoftwareItem }) {
  const badges = mtcSupportBadges(product)
  if (badges.length === 0) return null
  return (
    <>
      {badges.map((b) => (
        <Chip key={b.key} family="category" word={b.label} />
      ))}
    </>
  )
}
