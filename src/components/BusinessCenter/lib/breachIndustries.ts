// SPDX-License-Identifier: AGPL-3.0-only
export const BREACH_INDUSTRIES = [
  'Finance & Banking',
  'Healthcare',
  'Government & Defense',
  'Technology',
  'Telecommunications',
  'Energy & Utilities',
  'Critical Infrastructure / Energy & OT',
  'Retail & E-Commerce',
  'Aerospace',
  'Automotive',
  'Manufacturing',
  'Education',
  'Other',
]

/**
 * Threat sectors the breach tool counts under their own name only, never through the sector groups
 * they share with other industries. Semiconductors / Secure Elements (SEMI-001, SIM and UICC cards)
 * shares the Information Technology group with Telecommunications and Technology elsewhere on the site
 * (Library, Compliance, Navigate keep that). In this tool the owner chose to keep it in its own sector
 * (11 Dec 2026), so it adds to no other industry's high or critical count.
 */
export const BREACH_OWN_SECTOR_ONLY: readonly string[] = ['Semiconductors / Secure Elements']

/** True when a Threats-page row of `threatIndustry` counts for `selected` in the breach tool. */
export function breachThreatApplies(
  threatIndustry: string,
  selected: string,
  matches: (a: string, b: string) => boolean
): boolean {
  if (BREACH_OWN_SECTOR_ONLY.includes(threatIndustry)) return threatIndustry === selected
  return matches(threatIndustry, selected)
}
