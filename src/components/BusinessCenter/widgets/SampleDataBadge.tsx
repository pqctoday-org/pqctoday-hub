// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Tiny "sample" badge surfaced next to data points (cert numbers, firmware
 * revisions, HSM products) that come from the illustrative educational
 * snapshot in `cryptoLibraries.ts` / `hsmVendors.ts`. Prevents users from
 * quoting these as live values without verification against authoritative
 * sources.
 */
import { Chip } from '@/components/grammar'

const CMVP_URL = 'https://csrc.nist.gov/projects/cryptographic-module-validation-program'

export interface SampleDataBadgeProps {
  /** Optional href the user goes to to verify the live value. Defaults to CMVP. */
  href?: string
  /** Tooltip override. */
  tooltip?: string
  /** Names the link for assistive technology (the chip itself always reads Sample). Defaults to "sample". */
  label?: string
}

export function SampleDataBadge({
  href = CMVP_URL,
  tooltip = 'Illustrative sample for teaching. Verify against the live CMVP database before quoting.',
  label = 'sample',
}: SampleDataBadgeProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={tooltip}
      aria-label={`${label}: ${tooltip}`}
      className="inline-flex rounded-[4px] align-middle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
    >
      <Chip family="origin" word="Sample" />
    </a>
  )
}
