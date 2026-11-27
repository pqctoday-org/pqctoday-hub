// SPDX-License-Identifier: AGPL-3.0-only
import { useIsMobileShell } from './useIsMobileShell'

/**
 * The phone shell gives a page no side padding of its own (each phone screen used to add it). A page
 * that composes the grammar and runs on a phone puts this on its root element: a 16 px side gutter
 * and a little room above and below. Above 1,024 px, and in an embed, it is empty and the page's own
 * layout stands. A page that can also be embedded passes `skip` for the embedded case.
 */
export const PHONE_GUTTER_CLASS = 'px-4 pt-4 pb-6'

export function usePhoneGutter(skip = false): string {
  return useIsMobileShell() && !skip ? PHONE_GUTTER_CLASS : ''
}
