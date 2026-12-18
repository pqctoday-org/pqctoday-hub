// SPDX-License-Identifier: AGPL-3.0-only
import { useEffect, useState } from 'react'

/**
 * The one rule for "show the phone screens, not the board".
 *
 * Width alone is not enough: a large phone held sideways is wider than 767 px
 * but only about 360 px tall, and the board's header alone fills half of that.
 * A short, touch-first screen therefore also counts as a phone. All three
 * conditions are needed, so tablets (taller) and short desktop windows (mouse)
 * keep the board.
 */
export const PHONE_SIM_QUERIES = [
  '(max-width: 767px)',
  '(max-width: 1023px) and (max-height: 599px) and (pointer: coarse)',
] as const

const canMatch = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function'
const matchesPhone = () => canMatch() && PHONE_SIM_QUERIES.some((q) => window.matchMedia(q).matches)

export function usePhoneSimLayout(): boolean {
  const [isPhone, setIsPhone] = useState(matchesPhone)

  useEffect(() => {
    if (!canMatch()) return
    const lists = PHONE_SIM_QUERIES.map((q) => window.matchMedia(q))
    const update = () => setIsPhone(matchesPhone())
    lists.forEach((mq) => mq.addEventListener('change', update))
    return () => lists.forEach((mq) => mq.removeEventListener('change', update))
  }, [])

  return isPhone
}
