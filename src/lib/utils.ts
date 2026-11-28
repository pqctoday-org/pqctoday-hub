// SPDX-License-Identifier: AGPL-3.0-only
import { type ClassValue, clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'
import { sizes } from '../styles/grammarTokens.json'

// The grammar's px sizes (`--spacing-touch` and the like, grammarTokens.json) are spacing
// tokens, so `h-touch` and `h-7` must count as the same height when classes are merged.
const twMerge = extendTailwindMerge({ extend: { theme: { spacing: Object.keys(sizes) } } })

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
