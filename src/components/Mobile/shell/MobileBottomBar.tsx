// SPDX-License-Identifier: AGPL-3.0-only
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import {
  Home,
  Globe,
  GraduationCap,
  ArrowRightLeft,
  FlaskConical,
  BookOpen,
  LayoutGrid,
} from 'lucide-react'
import type { PersonaId } from '@/data/learningPersonas'
import { NAV_PATH_LABELS, roleLinkTo } from '@/data/personaConfig'
import { Button } from '@/components/ui/button'
import {
  FOR_YOU_GROUP_LABELS,
  getForYouGroups,
  getRailSections,
  getUngatedGroupablePaths,
  type ForYouGroupId,
} from '@/components/Layout/railNav'
import { mobileNavTab } from '../mobileTokens'
import { MobileSheet } from '../primitives/Sheet'
import { MobileGroupPanel } from './MobileGroupPanel'
import { mobileGroupDisplayPaths, mobileGroupIdForPath } from './mobileNavGroups'

const GROUP_META: Record<ForYouGroupId, { label: string; icon: typeof ArrowRightLeft }> = {
  workflow: { label: 'Workflow', icon: ArrowRightLeft },
  practice: { label: 'Practice', icon: FlaskConical },
  reference: { label: 'Reference', icon: BookOpen },
}

const ALL_GROUP_IDS: ForYouGroupId[] = ['workflow', 'practice', 'reference']

/** Slot 4 role shortcut mapping approved for Interference v4.0. */
export function roleShortcutGroupForPersona(persona: PersonaId | null): ForYouGroupId {
  if (persona === 'executive' || persona === 'grc') return 'workflow'
  if (
    persona === 'developer' ||
    persona === 'architect' ||
    persona === 'ops' ||
    persona === 'cert-engineer'
  ) {
    return 'practice'
  }
  return 'reference'
}

export interface MobileBottomBarProps {
  persona: PersonaId | null
}

/**
 * 5-tab mobile bottom bar (Interference v4.0):
 * Home · World · Learn · [Role shortcut: Workflow / Practice / Reference] · Browse.
 */
export function MobileBottomBar({ persona }: MobileBottomBarProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const [openGroup, setOpenGroup] = useState<ForYouGroupId | null>(null)
  const [browseOpen, setBrowseOpen] = useState(false)

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path)

  const shortcutId = roleShortcutGroupForPersona(persona)
  const shortcut = GROUP_META[shortcutId]
  const ShortcutIcon = shortcut.icon
  // World and Learn have tabs of their own, so their pages never also light up a group's tab.
  const hasOwnTab = isActive('/world') || isActive('/learn')
  const currentGroupId = hasOwnTab ? undefined : mobileGroupIdForPath(location.pathname)
  const shortcutActive = openGroup === shortcutId || currentGroupId === shortcutId
  const browseActive = browseOpen || (currentGroupId !== undefined && currentGroupId !== shortcutId)

  const { forYou } = getRailSections(persona)
  const groupablePaths = persona ? forYou : getUngatedGroupablePaths()
  const groups = getForYouGroups(groupablePaths)

  const handleBrowseSelect = (path: string) => {
    setBrowseOpen(false)
    navigate(roleLinkTo(path, persona))
  }

  return (
    <>
      <nav
        role="navigation"
        aria-label="Main navigation"
        data-mobile-bottom-bar
        className="fixed inset-x-0 bottom-0 z-nav flex items-stretch gap-0 border-t border-border bg-card px-0.5"
        style={{
          height: 'var(--mobile-nav-height)',
          paddingBottom: 'max(4px, env(safe-area-inset-bottom))',
        }}
      >
        <Button
          type="button"
          variant="ghost"
          onClick={() => navigate('/')}
          className={mobileNavTab({ active: isActive('/') })}
          aria-current={isActive('/') ? 'page' : undefined}
        >
          <Home size={19} strokeWidth={1.7} aria-hidden="true" />
          <span className="type-small max-w-full truncate font-medium">Home</span>
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => navigate('/world')}
          className={mobileNavTab({ active: isActive('/world') })}
          aria-current={isActive('/world') ? 'page' : undefined}
        >
          <Globe size={19} strokeWidth={1.7} aria-hidden="true" />
          <span className="type-small max-w-full truncate font-medium">World</span>
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => navigate('/learn')}
          className={mobileNavTab({ active: isActive('/learn') })}
          aria-current={isActive('/learn') ? 'page' : undefined}
        >
          <GraduationCap size={19} strokeWidth={1.7} aria-hidden="true" />
          <span className="type-small max-w-full truncate font-medium">Learn</span>
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            setBrowseOpen(false)
            setOpenGroup(shortcutId)
          }}
          className={mobileNavTab({ active: shortcutActive })}
          aria-expanded={openGroup === shortcutId}
          aria-haspopup="dialog"
        >
          <ShortcutIcon size={19} strokeWidth={1.7} aria-hidden="true" />
          <span className="type-small max-w-full truncate font-medium">{shortcut.label}</span>
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            setOpenGroup(null)
            setBrowseOpen(true)
          }}
          className={mobileNavTab({ active: browseActive })}
          aria-expanded={browseOpen}
          aria-haspopup="dialog"
        >
          <LayoutGrid size={19} strokeWidth={1.7} aria-hidden="true" />
          <span className="type-small max-w-full truncate font-medium">Browse</span>
        </Button>
      </nav>

      <MobileGroupPanel
        groupId={shortcutId}
        open={openGroup === shortcutId}
        onClose={() => setOpenGroup(null)}
        persona={persona}
      />

      <MobileSheet
        open={browseOpen}
        onClose={() => setBrowseOpen(false)}
        title="Browse all groups"
        titleId="mobile-browse-all-title"
        testId="mobile-browse-panel"
      >
        <div className="flex flex-col gap-5">
          {ALL_GROUP_IDS.map((gid) => {
            const g = groups.find((x) => x.id === gid)
            const paths = mobileGroupDisplayPaths(
              { id: gid, paths: g?.paths ?? [] },
              groupablePaths
            )
            if (paths.length === 0) return null
            return (
              <section key={gid} aria-label={FOR_YOU_GROUP_LABELS[gid]}>
                <p className="type-eyebrow mb-1.5 text-primary-legible">
                  {FOR_YOU_GROUP_LABELS[gid]}
                </p>
                <div className="flex flex-col border-t border-border">
                  {paths.map((path) => (
                    // eslint-disable-next-line no-restricted-syntax -- full-width 1px-ruled Swiss sheet row requires square border-b geometry
                    <button
                      key={path}
                      type="button"
                      onClick={() => handleBrowseSelect(path)}
                      className="flex min-h-touch w-full items-center justify-between border-b border-border py-2.5 text-left text-sm font-medium text-foreground hover:bg-muted/40"
                    >
                      <span>{NAV_PATH_LABELS[path] ?? path}</span>
                      <span aria-hidden="true" className="text-primary-legible">
                        →
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      </MobileSheet>
    </>
  )
}
