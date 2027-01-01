// SPDX-License-Identifier: AGPL-3.0-only
/**
 * "See the story" and "See the building" on an open threat. Each link shows only when a City story
 * or building really carries this record. The City's data loads after the record is on screen.
 */
import { useEffect, useState } from 'react'
import { Earth, Images } from 'lucide-react'
import { Link } from 'react-router'
import type { ThreatItem } from '@/data/threatsData'
import type { ThreatWorldTargets } from '@/components/World/threatWorldTargets'

const LINK =
  'inline-flex items-center gap-1.5 type-body font-medium text-primary hover:underline max-md:min-h-touch'

export function ThreatWorldLinks({ threat }: { threat: ThreatItem }) {
  const [found, setFound] = useState<{ id: string; targets: ThreatWorldTargets } | null>(null)
  useEffect(() => {
    let live = true
    import('@/components/World/threatWorldTargets')
      .then((m) => {
        if (live) setFound({ id: threat.threatId, targets: m.worldTargetsForThreat(threat) })
      })
      .catch(() => {
        // The links are an extra: when the City's data cannot load, the record stands without them.
      })
    return () => {
      live = false
    }
  }, [threat])

  const targets = found?.id === threat.threatId ? found.targets : null
  if (!targets || (targets.stories.length === 0 && !targets.building)) return null
  return (
    <ul className="flex flex-col gap-1" aria-label="In the World" data-testid="threat-world-links">
      {targets.stories.map((s) => (
        <li key={s.id}>
          <Link to={s.href} className={LINK} data-testid="threat-story-link">
            <Images size={14} className="shrink-0" aria-hidden="true" />
            <span>See the story: {s.title}</span>
          </Link>
        </li>
      ))}
      {targets.building && (
        <li>
          <Link to={targets.building.href} className={LINK} data-testid="threat-world-link">
            <Earth size={14} className="shrink-0" aria-hidden="true" />
            <span>See the building: {targets.building.name}</span>
          </Link>
        </li>
      )}
    </ul>
  )
}
