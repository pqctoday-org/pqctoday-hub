// SPDX-License-Identifier: AGPL-3.0-only
/** "Where this cryptography is used": from an open record to its sector's Industry Landscape use cases. */
import { useMemo } from 'react'
import { Factory } from 'lucide-react'
import { Link } from 'react-router'
import { Expander } from '@/components/grammar'
import { landscapeUseCases } from './threatLandscape'
import { landscapeHref } from './threatsUrlParams'

const LINK =
  'inline-flex items-center gap-1.5 type-body font-medium text-primary hover:underline max-md:min-h-touch'

export function LandscapeLinks({ industry }: { industry: string }) {
  const useCases = useMemo(() => landscapeUseCases(industry), [industry])
  const count = useCases.length
  return (
    <div className="flex flex-col gap-1" data-testid="record-landscape-links">
      <Link to={landscapeHref(count > 0 ? industry : undefined)} className={LINK}>
        <Factory size={14} className="shrink-0" aria-hidden="true" />
        <span>
          Industry Landscape
          {count > 0 && `: ${count} use case${count === 1 ? '' : 's'} in ${industry}`}
        </span>
      </Link>
      {count > 0 && (
        <Expander title="Choose a use case" compact className="max-md:[&>button]:min-h-touch">
          <ul className="flex flex-col gap-1 pl-4">
            {useCases.map((u) => (
              <li key={u.id}>
                <Link
                  to={u.href}
                  className="inline-flex items-center text-primary hover:underline max-md:min-h-touch"
                >
                  {u.label}
                </Link>
              </li>
            ))}
          </ul>
        </Expander>
      )}
    </div>
  )
}
