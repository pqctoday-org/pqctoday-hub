// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Round 9, wave 1.3 (2026-09-19) — the content of the board's closed "Tools for this role" section, under the board's
 * track strip: every playground and business tool the role can reach, from
 * `src/data/roleTools.ts`. The first six show inline (Start-here picks and the
 * role's business sequence first); the rest sit behind a disclosure so the
 * board stays a board and not a catalogue.
 */
import { useState } from 'react'
import { Link } from 'react-router'
import { Wrench, Briefcase } from 'lucide-react'
import { RoleButton, roleButtonClass } from '@/components/grammar'
import { toolsForRole } from '@/data/roleTools'
import type { PersonaId } from '@/data/personaIds'

const INLINE = 6

interface RoleToolsRowProps {
  personaId: PersonaId
}

export function RoleToolsRow({ personaId }: RoleToolsRowProps) {
  const [open, setOpen] = useState(false)
  const { playground, business, businessNamingRole } = toolsForRole(personaId)
  // Only tools whose registry audience is this role "name" it; the rest of
  // the Command Center list is the role's suggested starting sequence.
  const suggested = business.length - businessNamingRole.length
  const all = [
    ...playground.map((t) => ({
      key: `pg-${t.id}`,
      to: `/playground/${t.id}`,
      name: t.name,
      kind: 'Playground',
    })),
    ...business.map((t) => ({
      key: `bt-${t.id}`,
      to: `/business/tools/${t.id}`,
      name: t.name,
      kind: 'Command Center',
    })),
  ]
  if (all.length === 0) return null
  const shown = open ? all : all.slice(0, INLINE)
  const hidden = all.length - INLINE
  return (
    <div className="flex flex-col gap-3">
      <p className="type-small text-muted-foreground">
        <span data-testid="role-tools-counts">
          {playground.length} Playground {playground.length === 1 ? 'tool' : 'tools'}
          {businessNamingRole.length > 0
            ? ` and ${businessNamingRole.length} Command Center ${businessNamingRole.length === 1 ? 'tool' : 'tools'}`
            : ''}{' '}
          name this role.
          {suggested > 0
            ? ` ${suggested} ${businessNamingRole.length > 0 ? 'more ' : ''}Command Center ${suggested === 1 ? 'tool is a' : 'tools are'} suggested starting ${suggested === 1 ? 'point' : 'points'}.`
            : ''}
        </span>
      </p>
      <div data-testid="role-tools-row" className="flex flex-col gap-2">
        <ul className="flex flex-wrap gap-2" aria-label="Tools for this role">
          {shown.map((t) => (
            <li key={t.key}>
              <Link to={t.to} className={roleButtonClass('secondary', true)}>
                {t.kind === 'Playground' ? (
                  <Wrench size={12} aria-hidden="true" />
                ) : (
                  <Briefcase size={12} aria-hidden="true" />
                )}
                <span>{t.name}</span>
                <span className="sr-only"> ({t.kind})</span>
              </Link>
            </li>
          ))}
        </ul>
        {hidden > 0 && (
          <RoleButton
            emphasis="quiet"
            dense
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="w-fit"
          >
            {open ? 'Show fewer' : `Show all ${all.length} tools`}
          </RoleButton>
        )}
      </div>
    </div>
  )
}
