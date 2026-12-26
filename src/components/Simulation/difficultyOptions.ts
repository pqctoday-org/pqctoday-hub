// SPDX-License-Identifier: AGPL-3.0-only
import type { DifficultyId } from '@/data/simBalance'

export const DIFF_ORDER: DifficultyId[] = ['easy', 'realistic', 'hard']

/** What each mode changes, in one line. Shared by the board's Mode menu and the phone's picker. */
export const DIFF_NOTES: Record<DifficultyId, string> = {
  easy: 'Free trap retry · +30% funds · 0.5× delegation',
  realistic: 'Recommended · 1q trap rework · 1× delegation',
  hard: 'Tight funds · 2q shocks · 2× delegation',
}
