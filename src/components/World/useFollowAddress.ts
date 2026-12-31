// SPDX-License-Identifier: AGPL-3.0-only
import { useState } from 'react'

/**
 * Shows what the address names when the address changes (Back, Forward, a link). When the visitor
 * has changed the same thing in that very moment, their change wins: it is on its way to the address,
 * and what the address says is already old.
 */
export function useFollowAddress(
  address: string | null,
  shown: string | null,
  follow: (id: string | null) => void
) {
  const [seen, setSeen] = useState({ address, shown })
  if (seen.address === address && seen.shown === shown) return
  setSeen({ address, shown })
  if (seen.address !== address && seen.shown === shown && shown !== address) follow(address)
}
