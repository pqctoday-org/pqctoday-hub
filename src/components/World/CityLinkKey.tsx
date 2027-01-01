// SPDX-License-Identifier: AGPL-3.0-only
// What the coloured lines between the places mean, wherever they are drawn. The colours are the ones
// the 3D City and the flat map use.
import { ALL_BUILDINGS } from './cityBuildings'
import { LINK_RULES } from './cityLinks'
import { PALETTE } from './cityPalette'
import { mapName } from './cityPicture'
import type { BreakMode } from './worldCrypto'

export function CityLinkKey({ mode, className = '' }: { mode: BreakMode; className?: string }) {
  const line = (color: string) => (
    <span
      className="mt-[0.45em] inline-block h-1 w-5 shrink-0 rounded-full"
      style={{ backgroundColor: color }}
      aria-hidden
    />
  )
  return (
    <ul className={`grid gap-0.5 text-xs text-fg2 ${className}`} data-link-key aria-label="Lines">
      {LINK_RULES.map((r) => {
        const hub = ALL_BUILDINGS.find((b) => b.id === r.hubId)
        return (
          <li key={r.hubId} className="flex items-start gap-2">
            {line(PALETTE.link[r.hubId] ?? PALETTE.linkDefault)}
            <span>
              <span className="font-semibold text-foreground">To {hub && mapName(hub.name)}:</span>{' '}
              {r.label}
            </span>
          </li>
        )
      })}
      {mode === 'quantum' && (
        <li className="flex items-start gap-2">
          {line(PALETTE.quantum)}
          <span>
            <span className="font-semibold text-foreground">Red:</span> the open place serves these
            others, so a break there reaches them
          </span>
        </li>
      )}
    </ul>
  )
}
