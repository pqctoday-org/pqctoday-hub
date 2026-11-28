// SPDX-License-Identifier: AGPL-3.0-only
import type { ActiveFiltersProps } from './shapes'

/**
 * The reader's role narrowing while it is in force (owner decisions 46 and 47): what the page's
 * Role pill shows on a desktop. Pass it to `ListPage` as `roleNarrowing` (null when the Role pill
 * reads "All roles").
 */
export interface RoleNarrowing {
  /** The role's name, as the Role pill shows it ("Curious Explorer"). */
  role: string
  /** Clears the narrowing, as the Role pill's "All roles" does. */
  onClear: () => void
  /**
   * Clear filters while the role shows among them: the page's filters and the role, in one change.
   * Needed when both clears write the address (two writes in one event keep only the last).
   * Default: the page's `onClearAll`, then `onClear`.
   */
  onClearAll?: () => void
}

/**
 * The filters in force with the role narrowing first, as "Role: <role>" (a pressed pill; a tap
 * clears the narrowing), and a Clear filters that clears the role too. On a phone the lens and its
 * Role pill sit in the Filters sheet, so this keeps the narrowing visible and clearable in one tap
 * on the first screen (decision 47). `ListPage` applies it on a phone; it is exported for tests and
 * for a page that draws its filters in force itself.
 */
export function withRoleNarrowing(
  active: ActiveFiltersProps | undefined,
  role: RoleNarrowing | null | undefined
): ActiveFiltersProps | undefined {
  if (!role) return active
  const pageClear = active?.onClearAll
  return {
    filters: [
      { id: 'role', label: `Role: ${role.role}`, onClear: role.onClear },
      ...(active?.filters ?? []),
    ],
    onClearAll:
      role.onClearAll ??
      (() => {
        pageClear?.()
        role.onClear()
      }),
  }
}
