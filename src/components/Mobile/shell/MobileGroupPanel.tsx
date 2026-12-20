// SPDX-License-Identifier: AGPL-3.0-only
import { Link, useLocation, useNavigate } from 'react-router'
import { Terminal } from 'lucide-react'
import { PYTHON_SIGNATURE_EXERCISE_PATH } from '@/data/pythonWorkbench'
import type { PersonaId } from '@/data/learningPersonas'
import { NAV_PATH_LABELS, roleLinkTo } from '@/data/personaConfig'
import { Button } from '@/components/ui/button'
import {
  getRailSections,
  getForYouGroups,
  getGroupAbsences,
  getUngatedGroupablePaths,
  FOR_YOU_GROUP_BLURBS,
  FOR_YOU_GROUP_LABELS,
  type ForYouGroupId,
} from '@/components/Layout/railNav'
import { MobileSheet } from '../primitives/Sheet'
import { mobileGroupDisplayPaths } from './mobileNavGroups'

export interface MobileGroupPanelProps {
  groupId: ForYouGroupId
  open: boolean
  onClose: () => void
  persona: PersonaId | null
}

/**
 * One of the bottom bar's three group panels (Workflow / Practice /
 * Reference) — the handoff's "3-column grid of icon tiles" mirroring the
 * desktop rail's own grouping. Reads getRailSections/getForYouGroups exactly
 * as the desktop rail does (railNav.ts): a page a persona can't reach here
 * is a page they can't reach there either, and the "not offered for your
 * role — why" footer notices are the SAME PERSONA_ABSENT_PATHS reasons the
 * rail already shows, not new copy.
 *
 * No persona selected: getForYouGroups(forYou) would return zero groups
 * (there's nothing gated to group), so this falls back to
 * getUngatedGroupablePaths() — the same "everything, unfiltered" the
 * desktop rail's own no-persona state shows, just grouped into tiles
 * instead of a flat list, since the bottom bar's three tabs are fixed UI
 * slots that need to show something regardless of persona.
 *
 * Tile positions reuse computeGroupDisplayPaths (railNav.ts) via
 * mobileGroupDisplayPaths — the exact same Timeline/Threats-in-Reference and
 * Business-Tools-in-Practice display additions the desktop rail applies, not
 * the raw persona-gated bucketing alone. Both are RAIL_ALWAYS_VISIBLE_PATHS
 * / render-only additions on desktop, reachable by every persona and never
 * persona-gated, so unlike the rest of this panel's tile set they need no
 * absence handling. '/explore' is no longer filtered out for mobile (see
 * mobileNavGroups.ts) — it flows through the same `forYou`/ungated gating as
 * every other path, same as the desktop rail.
 */
export function MobileGroupPanel({ groupId, open, onClose, persona }: MobileGroupPanelProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const { forYou } = getRailSections(persona)
  const groupablePaths = persona ? forYou : getUngatedGroupablePaths()
  const groups = getForYouGroups(groupablePaths)
  const group = groups.find((g) => g.id === groupId)
  const absences = getGroupAbsences(persona, groupId)
  const paths = mobileGroupDisplayPaths({ id: groupId, paths: group?.paths ?? [] }, groupablePaths)

  const handleSelect = (path: string) => {
    onClose()
    navigate(roleLinkTo(path, persona))
  }

  return (
    <MobileSheet
      open={open}
      onClose={onClose}
      title={FOR_YOU_GROUP_LABELS[groupId]}
      titleId={`mobile-group-panel-${groupId}-title`}
      testId={`mobile-group-panel-${groupId}`}
    >
      <p className="mb-4 type-small text-muted-foreground">{FOR_YOU_GROUP_BLURBS[groupId]}</p>

      {paths.length === 0 && absences.length === 0 && (
        <p className="type-small text-muted-foreground">Nothing here for your role yet.</p>
      )}

      {paths.length > 0 && (
        <div className="flex flex-col">
          <p className="font-serif italic text-lg text-foreground mb-2">
            {persona ? 'Recommended for you' : 'Destinations'}
          </p>
          <div className="grid grid-cols-1 border-t border-border">
            {groupId === 'practice' && persona === 'developer' && (
              <Link
                to={PYTHON_SIGNATURE_EXERCISE_PATH}
                onClick={onClose}
                aria-current={
                  location.pathname + location.search === PYTHON_SIGNATURE_EXERCISE_PATH
                    ? 'page'
                    : undefined
                }
                className="flex min-h-touch items-center justify-between border-b border-border py-2.5 text-sm font-semibold text-primary-legible hover:bg-muted/40"
              >
                <span className="inline-flex items-center gap-2">
                  <Terminal size={16} aria-hidden="true" />
                  Python signature lab
                </span>
                <span aria-hidden="true">→</span>
              </Link>
            )}
            {paths.map((path) => {
              const label = NAV_PATH_LABELS[path] ?? path
              return (
                // eslint-disable-next-line no-restricted-syntax -- full-width 1px-ruled Swiss sheet row requires square border-b geometry
                <button
                  key={path}
                  type="button"
                  onClick={() => handleSelect(path)}
                  className="flex min-h-touch w-full items-center justify-between border-b border-border py-2.5 text-left text-sm font-semibold text-foreground transition-colors hover:bg-muted/40 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                >
                  <span>{label}</span>
                  <span aria-hidden="true" className="text-primary-legible">
                    →
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {absences.length > 0 && (
        <div className="mt-4 space-y-2 border-t border-border pt-3">
          {absences.map((a) => (
            <div key={a.path} className="type-small text-muted-foreground">
              <span className="font-semibold text-foreground">
                {NAV_PATH_LABELS[a.path] ?? a.path}
              </span>{' '}
              is not offered for your role — {a.reason}{' '}
              <Button
                type="button"
                variant="link"
                onClick={() => handleSelect(a.insteadPath)}
                className="h-auto p-0 type-small font-semibold text-primary underline underline-offset-2"
              >
                {a.insteadLabel}
              </Button>
            </div>
          ))}
        </div>
      )}
    </MobileSheet>
  )
}
