// SPDX-License-Identifier: AGPL-3.0-only
//
// A check-chip group reports the whole new list; the assessment store toggles one value at a time.
// This is the one value that differs between the two lists (the chip that was just pressed).
export function toggledValue(
  before: readonly string[],
  after: readonly string[]
): string | undefined {
  const added = after.find((v) => !before.includes(v))
  return added ?? before.find((v) => !after.includes(v))
}
