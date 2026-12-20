// SPDX-License-Identifier: AGPL-3.0-only
import { useEmbedState } from '../../embed/EmbedProvider'

export function PoweredByBadge() {
  const embedState = useEmbedState()
  const isEmbedded = embedState.isEmbedded

  // Embed-only: vendor can suppress attribution via hidePoweredBy cert flag.
  // Standard mode is never affected — the guard is behind isEmbedded.
  if (embedState.isEmbedded && embedState.policy.features.hidePoweredBy) {
    return null
  }

  return (
    <a
      href="https://pqctoday.com"
      target="_blank"
      rel="noopener noreferrer"
      className={
        isEmbedded
          ? // In embed: anchor to bottom of the flex column, not the browser viewport
            'self-end m-4 bg-chip text-chip-foreground px-3 py-1.5 rounded-[6px] text-xs font-semibold border border-border hover:bg-highlight hover:text-heading transition-colors flex items-center gap-1.5 print:hidden'
          : // Standard: fixed to viewport corner
            'fixed bottom-4 right-4 z-40 bg-chip text-chip-foreground px-3 py-1.5 rounded-[6px] text-xs font-semibold border border-border hover:bg-highlight hover:text-heading transition-colors flex items-center gap-1.5 print:hidden'
      }
      title="Open PQC Today in a new tab"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-3.5 h-3.5"
      >
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
      </svg>
      Powered by PQC Today
    </a>
  )
}
