// SPDX-License-Identifier: AGPL-3.0-only
import React, { useEffect, useRef } from 'react'
import { Outlet, NavLink, Link, useLocation, useNavigate } from 'react-router'
import { RoleSwitchNotice } from '@/components/Journey/RoleSwitch'
import {
  Info,
  MoreHorizontal,
  X,
  Terminal,
  Clock,
  Search,
  UserCog,
  MessageCircle,
  Bookmark,
  BookOpen,
  BookOpenText,
  BookText,
  HelpCircle,
  ChevronDown,
  ChevronRight,
  PanelLeft,
  PanelLeftClose,
  ArrowRightLeft,
  FlaskConical,
  type LucideIcon,
} from 'lucide-react'
import { Button } from '../ui/button'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { useOverlayEscape } from '@/hooks/useOverlayEscape'
import { BrandLogo } from '../brand/BrandLogo'
import { buttonVariants } from '../ui/button-variants'
import { cn } from '../../lib/utils'
import { DisclaimerModal } from '../ui/DisclaimerModal'
import { useDisclaimerStore } from '../../store/useDisclaimerStore'
import { ShareButton } from '../ui/ShareButton'
import { DrawerToggleButton } from './DrawerToggleButton'
import { TopBarDensityProvider, useTopBarDensityFor } from './topBarDensity'
import { useDrawerPageStore } from '@/store/useDrawerPageStore'
import { BELOW_EXPANDED_RAIL_QUERY, useShellChromeStore } from '@/store/useShellChromeStore'
import { useThemeStore } from '@/store/useThemeStore'
import { useEffectiveTheme } from '@/hooks/useTheme'

import { GuidedTour } from '../common/GuidedTour'
import { PhaseContextBanner } from '../shared/PhaseContextBanner'
import { ResumeSimBar } from '../shared/ResumeSimBar'
import { useRightPanelStore } from '../../store/useRightPanelStore'
import { WorkflowBanner } from '../common/WorkflowBanner'
import { revalidateDataCache } from '../../utils/cacheRevalidation'
import { CommandPalette } from '../Search/CommandPalette'
import { useCommandPaletteStore } from '../../store/useCommandPaletteStore'
import { PersonaSwitchModal } from '../Persona/PersonaSwitchModal'
import { PageActionStrip } from '../common/PageActionStrip'
import { pageDataSourceText, usePageActionsStore } from '../../store/usePageActionsStore'
import { DataSourceLine } from '@/components/grammar'
import { PreviewBanner } from '../common/PreviewBanner'
import { ExecutiveGrcSplitNotice } from '../common/ExecutiveGrcSplitNotice'
import { useWorkshopUrlAutostart } from '../../hooks/useWorkshopUrlAutostart'
import { ScrollFadeContainer } from '../ui/ScrollFadeContainer'
import { useIsBelowLgViewport } from '../../hooks/useIsBelowLgViewport'
import { useIsMobileShell } from '../../hooks/useIsMobileShell'
import {
  useAssistantLayout,
  useAssistantDrawerWidth,
  useAssistantDockPosition,
  drawerPaddingClass,
  drawerPaddingStyle,
} from '../Assistant/useAssistantLayout'
import { useRecordViewer } from '../Assistant/usePageModal'
import { useAssistantReturnStore } from '../../store/useAssistantReturnStore'
import { RouteNextStep } from './RouteNextStep'
import { RoutePageExercise } from './RoutePageExercise'
import { RouteRelated } from './RouteRelated'
import { isResourceDeepLink, isSameRoute, resourceDeepLinkRoute } from '@/utils/resourceDeepLink'
import { PYTHON_SIGNATURE_EXERCISE_PATH } from '@/data/pythonWorkbench'
import { BUILD_COMMIT, shortCommit, sourceCodeUrl } from '@/utils/sourceLink'

// Lazy — same reasoning as RightPanel/VideoOverlay/WorkshopOverlayHost below:
// MainLayout is mounted on every route, so a static import here would put
// the whole mobile shell (and everything it pulls in — RoleHomeView,
// Glossary) into every desktop visitor's
// eager bundle even though useIsMobileShell() is false for nearly all of
// them. Found via the precache budget: a static import measurably grew the
// eager payload (19.64 -> 19.66 MB) for a feature that render-guards itself
// off. `!isMobileShell` bails before React ever needs these — the
// `<Suspense fallback={null}>` around each usage never has anything to show.
/** The page shown as the desktop rail's first row, above Home (owner, 2026-12-11). */
const RAIL_TOP_PATH = '/world'

const MobileHeader = React.lazy(() =>
  import('../Mobile/shell/MobileHeader').then((m) => ({ default: m.MobileHeader }))
)
const MobileBottomBar = React.lazy(() =>
  import('../Mobile/shell/MobileBottomBar').then((m) => ({ default: m.MobileBottomBar }))
)
const MobilePageActionsSheet = React.lazy(() =>
  import('../Mobile/shell/MobilePageActionsSheet').then((m) => ({
    default: m.MobilePageActionsSheet,
  }))
)
const MobileRoleSelection = React.lazy(() =>
  import('../Mobile/shell/MobileRoleSelection').then((m) => ({ default: m.MobileRoleSelection }))
)
const MobileRolePrompt = React.lazy(() =>
  import('../Mobile/shell/MobileRolePrompt').then((m) => ({ default: m.MobileRolePrompt }))
)
const MobileWorkshopDock = React.lazy(() =>
  import('../Mobile/shell/MobileWorkshopDock').then((m) => ({ default: m.MobileWorkshopDock }))
)

// The phone's dock and the page-return bar are small and rarely shown: lazy, like the drawer itself.
const AssistantDock = React.lazy(() =>
  import('../Assistant/AssistantDock').then((m) => ({ default: m.AssistantDock }))
)
const AssistantReturnBar = React.lazy(() =>
  import('../Assistant/AssistantReturnBar').then((m) => ({ default: m.AssistantReturnBar }))
)
const RightPanel = React.lazy(() =>
  import('../RightPanel/RightPanel').then((m) => ({ default: m.RightPanel }))
)

const VideoOverlay = React.lazy(() =>
  import('../Workshop/VideoOverlay').then((m) => ({ default: m.VideoOverlay }))
)

const WorkshopOverlayHost = React.lazy(() =>
  import('../Workshop/WorkshopOverlayHost').then((m) => ({ default: m.WorkshopOverlayHost }))
)
import { usePersonaStore } from '../../store/usePersonaStore'
import { useHistoryStore } from '../../store/useHistoryStore'
import {
  PERSONA_NAV_PATHS,
  ALWAYS_VISIBLE_PATHS,
  isPersonaVisiblePath,
  NAV_PATH_LABELS,
  roleLinkTo,
  PERSONA_TIMELINE_REGION,
  PERSONA_THREATS_DEFAULT_INDUSTRIES,
} from '../../data/personaConfig'
import { REGION_LABELS } from '../../data/regionIndustryOptions'
import { PERSONAS } from '../../data/learningPersonas'
import { useFocusableScrollRegions } from '../../hooks/useFocusableScrollRegions'
import {
  ROUTE_VIEW_TYPE,
  ROUTE_PAGE_ID,
  pageIdForNestedRoute,
  ROUTE_SHARE,
} from '../../data/routePageMeta'
import {
  getRailSections,
  getRowTreatment,
  getMobileVisiblePaths,
  getForYouGroups,
  getGroupAbsences,
  getUngatedGroupablePaths,
  computeGroupDisplayPaths,
  RAIL_ICON_MAP,
  type RailRowTreatment,
} from './railNav'

const PERSONA_RECOMMENDED_RAIL_PATHS: Record<string, readonly string[]> = {
  executive: ['/learn', '/assess', '/report', '/business'],
  grc: ['/learn', '/compliance', '/assess', '/library'],
  developer: ['/learn', '/playground', '/algorithms'],
  architect: ['/learn', '/migrate', '/playground', '/algorithms'],
  ops: ['/learn', '/migrate', '/business/tools', '/simulation'],
  researcher: ['/algorithms', '/library', '/threats', '/patents'],
  'cert-engineer': ['/learn', '/playground', '/compliance', '/algorithms'],
  curious: ['/world', '/learn', '/explore', '/simulation'],
}

// Footer copyright year — computed once at module load so it never needs a
// manual bump (was a hardcoded "© 2025" literal that would silently go stale
// every January).
const COPYRIGHT_YEAR = new Date().getFullYear()

// Route -> shared-component-id lookups (ROUTE_VIEW_TYPE, ROUTE_PAGE_ID,
// NESTED_ROUTE_PAGE_ID, pageIdForNestedRoute, ROUTE_SHARE) moved to
// '@/data/routePageMeta' (pure-move extraction E-5, IMPLEMENTATION-PLAN.md
// §5.4) so the mobile shell's page-actions selector can read the same
// tables this top bar reads.

// Left-border + tint per FOR YOU row treatment. Inactive featured rows keep a
// transparent left border so only the active route displays an active rail bar.
const ROW_TREATMENT_CLASS: Record<RailRowTreatment, string> = {
  featured:
    'border-l-[3px] border-l-transparent text-foreground/85 hover:text-foreground hover:bg-muted/50',
  marked:
    'border-l-[3px] border-dashed border-l-warning/70 text-muted-foreground hover:text-foreground',
  active: 'border-l-[3px] border-l-primary bg-muted font-bold text-foreground',
  plain:
    'border-l-[3px] border-l-transparent text-foreground/85 hover:text-foreground hover:bg-muted/50',
}

function useIsBelowExpandedRailViewport(): boolean {
  const [isBelow, setIsBelow] = React.useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(BELOW_EXPANDED_RAIL_QUERY).matches
      : false
  )

  React.useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const mql = window.matchMedia(BELOW_EXPANDED_RAIL_QUERY)
    setIsBelow(mql.matches)
    const onChange = (event: MediaQueryListEvent) => setIsBelow(event.matches)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  return isBelow
}

/**
 * Longest-prefix route match on path-segment boundaries.
 * Ensures `/business/tools` (and `/business/tools/:toolId`) matches ONLY
 * `/business/tools` and never `/business` when both are candidate nav paths.
 */
export function findLongestMatchingNavPath(
  pathname: string,
  candidates: readonly string[]
): string | null {
  const normalized =
    pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname
  let best: string | null = null
  for (const candidate of candidates) {
    const matches =
      candidate === '/'
        ? normalized === '/'
        : normalized === candidate || normalized.startsWith(`${candidate}/`)
    if (matches && (best === null || candidate.length > best.length)) {
      best = candidate
    }
  }
  return best
}

/** Route label lookup, defaulting to the raw path — centralizes the one
 * dynamic-key access instead of repeating it (and its lint suppression) at
 * every call site. */
function labelFor(path: string): string {
  // eslint-disable-next-line security/detect-object-injection
  return NAV_PATH_LABELS[path] ?? path
}

/** Route icon lookup, defaulting to a generic Info glyph. */
function iconFor(path: string): LucideIcon {
  // eslint-disable-next-line security/detect-object-injection
  return RAIL_ICON_MAP[path] ?? Info
}

/**
 * "Not offered for your role" (B+ remediation 1.3, 2026-08-10; reshaped
 * 2026-08-10 after review).
 *
 * The programme's second grading principle — a deliberate absence must be
 * visible where it takes effect — but rendered as NAVIGATION, not as prose.
 *
 * The first version put the whole reason and its alternative on screen as a
 * bordered paragraph. In a 168px rail that wrapped to four lines, and two of
 * them plus three group blurbs turned a nav column into a wall of text: the
 * exact "too cluttered" problem the 2026-08-01 declutter pass had just fixed.
 * Correct information, wrong object.
 *
 * Now it is a single dimmed row in the same shape and rhythm as `RailRow` —
 * icon, label, and a muted slash marking it unavailable — so the absence reads
 * at a glance as "this exists and is not for you" rather than as missing. The
 * reason and the alternative are one click away, which is where explanation
 * belongs in a surface whose job is to get you somewhere.
 */
const RailAbsenceNotice: React.FC<{
  path: string
  label: string
  reason: string
  insteadPath: string
  insteadLabel: string
}> = ({ path, label, reason, insteadPath, insteadLabel }) => {
  const [open, setOpen] = React.useState(false)

  return (
    <div>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        title={`${label} — not offered for your role. ${reason}`}
        className="w-full justify-start gap-2 min-h-[36px] rounded-md pl-2 pr-2 type-small text-muted-foreground hover:text-foreground"
      >
        {/* createElement rather than <Icon />, matching RailRow above: a
            capitalised local binding reads as a component declared during
            render to react-hooks/static-components. */}
        {React.createElement(iconFor(path), {
          size: 16,
          'aria-hidden': true,
          className: 'shrink-0 opacity-60',
        })}
        <span className="truncate line-through decoration-muted-foreground/40">{label}</span>
        <Info size={11} aria-hidden="true" className="ml-auto shrink-0 opacity-70" />
      </Button>
      {open && (
        <div className="mb-1 ml-2 mr-2 border-l border-border pl-2">
          <p className="type-small leading-snug text-muted-foreground">{reason}</p>
          <NavLink
            to={insteadPath}
            className="mt-1 inline-flex items-center gap-0.5 type-small font-medium text-primary hover:underline"
          >
            {insteadLabel}
            <ChevronRight size={10} aria-hidden="true" />
          </NavLink>
        </div>
      )}
    </div>
  )
}

interface RailRowProps {
  path: string
  label: string
  icon?: LucideIcon
  active: boolean
  /** Only meaningful when `variant` is 'primary' (the default). */
  treatment?: RailRowTreatment
  /** 'more' renders the smaller/muted style the spec requires for MORE rows —
   * it never gets the marked/dashed/featured FOR YOU treatments. */
  variant?: 'primary' | 'more'
  recommended?: boolean
  topLevel?: boolean
  compact?: boolean
  title?: string
  onNavigate?: () => void
}

/** The Library's three collections. Crypto is the original library. */
const LIBRARY_SECTIONS: { path: string; label: string; planned?: boolean }[] = [
  { path: '/library', label: 'Crypto' },
  { path: '/ai', label: 'AI' },
  { path: '/quantum', label: 'Quantum' },
]

/**
 * The Library rail row with a side menu of its collections. The menu floats beside the rail
 * (fixed position, so the rail's scroll box does not clip it) and adds no height to the rail.
 * It opens on hover or keyboard focus, closes on Escape or when the pointer and focus leave.
 */
const LibraryRailRow: React.FC<{
  label: string
  icon: LucideIcon
  treatment: RailRowTreatment
  isMore: boolean
  recommended?: boolean
  compact?: boolean
  title?: string
  onNavigate?: () => void
}> = ({ label, icon, treatment, isMore, recommended, compact, title, onNavigate }) => {
  const persona = usePersonaStore((s) => s.selectedPersona)
  const location = useLocation()
  const wrapRef = useRef<HTMLDivElement>(null)
  const [pos, setPos] = React.useState<{ top: number; left: number } | null>(null)
  const active = LIBRARY_SECTIONS.some(
    (s) =>
      !s.planned && (location.pathname === s.path || location.pathname.startsWith(`${s.path}/`))
  )
  const show = () => {
    const r = wrapRef.current?.getBoundingClientRect()
    if (r) setPos({ top: r.top, left: r.right })
  }
  const hide = () => setPos(null)
  const tapOpens = useRef(false)
  const byHover = (e: React.PointerEvent) => e.pointerType !== 'touch'
  const treatmentClass = isMore
    ? active
      ? 'border-l-[3px] border-l-primary bg-muted font-bold text-foreground'
      : 'border-l-[3px] border-l-transparent text-foreground/80 hover:text-foreground hover:bg-muted/50'
    : // eslint-disable-next-line security/detect-object-injection
      ROW_TREATMENT_CLASS[treatment]
  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      ref={wrapRef}
      onPointerEnter={(e) => {
        if (byHover(e)) show()
      }}
      onPointerLeave={(e) => {
        if (byHover(e)) hide()
      }}
      onFocus={show}
      onBlur={(e) => {
        if (!wrapRef.current?.contains(e.relatedTarget as Node | null)) hide()
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') hide()
      }}
    >
      <NavLink
        to={roleLinkTo('/library', persona)}
        onPointerDown={(e) => {
          tapOpens.current =
            e.pointerType === 'touch' &&
            pos === null &&
            Boolean(window.matchMedia?.('(min-width: 1024px)').matches)
        }}
        onClick={(e) => {
          if (tapOpens.current) {
            tapOpens.current = false
            e.preventDefault()
            show()
            return
          }
          hide()
          onNavigate?.()
        }}
        title={title ?? label}
        aria-label={`${label} view`}
        aria-haspopup="true"
        aria-expanded={pos !== null}
        className={cn(
          'flex items-center transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
          compact
            ? 'mx-auto h-10 w-10 justify-center rounded-[6px] border-l-0'
            : 'w-full justify-between min-h-[30px] px-2.5 py-1 rounded-none text-sm',
          recommended && !active ? 'font-bold text-foreground' : 'font-normal',
          treatmentClass,
          active && (compact ? 'bg-muted text-foreground' : 'bg-muted font-bold text-foreground')
        )}
      >
        {compact ? (
          React.createElement(icon, {
            size: 18,
            strokeWidth: 1.6,
            'aria-hidden': true,
            className: 'shrink-0',
          })
        ) : (
          <>
            <span className="flex min-w-0 items-center gap-2">
              {React.createElement(icon, {
                size: 16,
                strokeWidth: 1.6,
                'aria-hidden': true,
                className: 'shrink-0 opacity-80',
              })}
              <span className="truncate">{label}</span>
            </span>
            {recommended && (
              <>
                <span
                  aria-hidden="true"
                  className="ml-2 mr-1 h-1.5 w-1.5 shrink-0 rounded-full bg-secondary"
                />
                <span className="sr-only"> (recommended for your role)</span>
              </>
            )}
          </>
        )}
      </NavLink>
      {pos && (
        <div
          className="fixed z-nav pl-1"
          style={{ top: pos.top, left: pos.left }}
          role="group"
          aria-label="Library collections"
        >
          <div className="flex min-w-[10rem] flex-col gap-0.5 rounded-[6px] border border-border bg-card p-1 shadow-md">
            {LIBRARY_SECTIONS.map((s) =>
              s.planned ? (
                <span
                  key={s.path}
                  className="flex min-h-[32px] items-center justify-between gap-3 px-2 type-small text-muted-foreground"
                >
                  {s.label}
                  <span className="type-small opacity-70">planned</span>
                </span>
              ) : (
                <NavLink
                  key={s.path}
                  to={roleLinkTo(s.path, persona)}
                  onClick={() => {
                    hide()
                    onNavigate?.()
                  }}
                  aria-label={`${s.label} library`}
                  className={({ isActive }) =>
                    cn(
                      buttonVariants({ variant: 'ghost', size: 'sm' }),
                      'w-full justify-start min-h-[32px] px-2 type-small font-normal',
                      isActive ? 'bg-muted font-semibold text-foreground' : 'text-muted-foreground'
                    )
                  }
                >
                  {s.label}
                </NavLink>
              )
            )}
          </div>
        </div>
      )}
    </div>
  )
}

/** One rail row (desktop rail or the mobile "More" sheet). */
const RailRow: React.FC<RailRowProps> = ({
  path,
  label,
  icon,
  active,
  treatment = 'plain',
  variant = 'primary',
  recommended = false,
  topLevel = false,
  compact = false,
  title,
  onNavigate,
}) => {
  const Icon = icon ?? iconFor(path)
  const persona = usePersonaStore((s) => s.selectedPersona)
  const isMore = variant === 'more'
  if (path === '/library') {
    return (
      <LibraryRailRow
        label={label}
        icon={Icon}
        treatment={treatment}
        isMore={isMore}
        recommended={recommended}
        compact={compact}
        title={title}
        onNavigate={onNavigate}
      />
    )
  }
  const treatmentClass = isMore
    ? active
      ? 'border-l-[3px] border-l-primary bg-muted font-bold text-foreground'
      : 'border-l-[3px] border-l-transparent text-foreground/80 hover:text-foreground hover:bg-muted/50'
    : // eslint-disable-next-line security/detect-object-injection
      ROW_TREATMENT_CLASS[treatment]

  return (
    <Link
      to={roleLinkTo(path, persona)}
      aria-current={active ? 'page' : undefined}
      onClick={onNavigate}
      title={title ?? label}
      aria-label={`${label} view`}
      className={cn(
        'flex items-center transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
        compact
          ? 'mx-auto h-10 w-10 justify-center rounded-[6px] border-l-0'
          : 'w-full justify-between min-h-[30px] px-2.5 py-1 rounded-none',
        'text-sm',
        active || topLevel || recommended ? 'font-bold text-foreground' : 'font-normal',
        treatmentClass,
        compact &&
          active &&
          'bg-muted text-primary-legible border-l-[3px] border-l-primary rounded-l-none'
      )}
    >
      {compact ? (
        React.createElement(Icon, {
          size: 19,
          strokeWidth: 1.6,
          'aria-hidden': true,
          className: 'shrink-0',
        })
      ) : (
        <>
          <span className="flex min-w-0 items-center gap-2">
            {React.createElement(Icon, {
              size: 16,
              strokeWidth: 1.6,
              'aria-hidden': true,
              className: 'shrink-0 opacity-80',
            })}
            <span className="truncate">{label}</span>
          </span>
          {recommended && (
            <>
              <span
                aria-hidden="true"
                className="ml-2 h-1.5 w-1.5 shrink-0 rounded-full bg-secondary"
              />
              <span className="sr-only"> (recommended for your role)</span>
            </>
          )}
        </>
      )}
    </Link>
  )
}

export const MainLayout = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const {
    selectedPersona,
    viewAccess,
    hasSkippedPersonalization,
    selectedRegion,
    selectedIndustries,
  } = usePersonaStore()
  const {
    isOpen: isPanelOpen,
    activeTab: panelTab,
    toggle: openPanel,
    open: openRightPanel,
  } = useRightPanelStore()
  const assistantLayout = useAssistantLayout()
  const assistantWidth = useAssistantDrawerWidth()
  const hasReturn = useAssistantReturnStore((s) => s.target !== null)
  const recordVisit = useHistoryStore((s) => s.recordVisit)
  // Auto-start Workshop Video Mode from `?workshop=video&autoplay=1` (Playwright recorder hook).
  useWorkshopUrlAutostart()

  React.useEffect(() => {
    recordVisit(location.pathname)
  }, [location.pathname, recordVisit])

  // The app's real scroll container is this inner div (see the ref below), not
  // window/document — ScrollToTop.tsx's window.scrollTo only fires on a real
  // route change, and picking a persona (Role Home card, or the top-bar
  // switcher from anywhere) never changes the route (always `/`). Without
  // this, switching persona while scrolled down left the new board rendered
  // at the old scroll offset — its hero/CTA buttons pushed off-screen above
  // the viewport, reading as "the buttons don't work" when they were just not
  // visible. Resets on both persona change and pathname change (belt-and-
  // suspenders alongside ScrollToTop.tsx for this specific container).
  const scrollContainerRef = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    // Plain scrollTop assignment, not scrollTo({behavior:'instant'}) - jsdom
    // (used by every test in this file) doesn't implement Element.scrollTo.
    if (scrollContainerRef.current) scrollContainerRef.current.scrollTop = 0
  }, [selectedPersona, location.pathname])

  // Single owner of the Playwright hook (2026-09-21): e2e/accessibility.spec.ts
  // and e2e/assistant-drawer.spec.ts call `window.__e2e_toggle_panel(tab?)` to open
  // the RightPanel without the FAB. RightPanel.tsx no longer assigns it — that
  // component only mounts once the panel is open (lazy, `isPanelOpen &&`), so
  // its copy could never open anything and two owners of one global made the
  // spec depend on effect order. `openPanel` is the store's `toggle` action, a
  // stable reference, so this runs once per mount.
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      // @ts-expect-error - Used only by Playwright
      window.__e2e_toggle_panel = openPanel
    }
  }, [openPanel])
  // When the connection returns, refresh cached data quietly (no banner or pop-up).
  useEffect(() => {
    const onOnline = () => void revalidateDataCache()
    window.addEventListener('online', onOnline)
    return () => window.removeEventListener('online', onOnline)
  }, [])
  const { isOpen: paletteOpen, open: openPalette, close: closePalette } = useCommandPaletteStore()

  // Global ⌘K / Ctrl+K shortcut and cross-view role-switcher trigger
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        openPalette()
      }
    }
    const onOpenRoleSwitcher = () => setPersonaSwitchOpen(true)
    document.addEventListener('keydown', handler)
    window.addEventListener('pqc:open-role-switcher', onOpenRoleSwitcher)
    return () => {
      document.removeEventListener('keydown', handler)
      window.removeEventListener('pqc:open-role-switcher', onOpenRoleSwitcher)
    }
  }, [openPalette])

  // Build timestamp - set at compile time ("Dec 11, 2026, 8:27 AM CST").
  // The rail is 168px wide: show the date only ("Dec 11, 2026") and keep the
  // full timestamp in the tooltip and on the About page.
  const buildTime = __BUILD_TIMESTAMP__
  const buildDate = buildTime.match(/^\w{3} \d{1,2}, \d{4}/)?.[0] ?? buildTime

  // ── Rail sections (persona-journeys A-grade redesign, 2026-08-01) ─────────
  // FOR YOU / MORE are derived from PERSONA_NAV_PATHS via a pure, unit-tested
  // helper (railNav.ts) so desktop rail + mobile sheet share one source of
  // truth instead of drifting the way the old static `navItems` array could.
  const { forYou, more } = React.useMemo(() => getRailSections(selectedPersona), [selectedPersona])
  const effectiveForYou = React.useMemo(
    () => (forYou.length > 0 ? forYou : getUngatedGroupablePaths()),
    [forYou]
  )
  const forYouGroups = React.useMemo(() => getForYouGroups(effectiveForYou), [effectiveForYou])
  const recommendedSet = React.useMemo(
    () =>
      new Set(
        // eslint-disable-next-line security/detect-object-injection
        selectedPersona ? (PERSONA_RECOMMENDED_RAIL_PATHS[selectedPersona] ?? []) : []
      ),
    [selectedPersona]
  )
  const storedRailCompact = useShellChromeStore((s) => s.railCompact)
  const railManualOverride = useShellChromeStore((s) => s.railManualOverride)
  const focusMode = useShellChromeStore((s) => s.focusMode)
  const toggleRailCompact = useShellChromeStore((s) => s.toggleRailCompact)
  const setRailCompact = useShellChromeStore((s) => s.setRailCompact)
  const setRailAutoCompact = useShellChromeStore((s) => s.setRailAutoCompact)
  const setFocusMode = useShellChromeStore((s) => s.setFocusMode)
  const effectiveTheme = useEffectiveTheme()
  const setTheme = useThemeStore((s) => s.setTheme)
  const resetToSystem = useThemeStore((s) => s.resetToSystem)
  const hasSetThemePreference = useThemeStore((s) => s.hasSetPreference)
  const [desktopMoreOpen, setDesktopMoreOpen] = React.useState(false)
  const desktopMoreButtonRef = React.useRef<HTMLButtonElement>(null)
  // A row leaves the page with the menu, so the keyboard goes back to the menu's own button first.
  const closeDesktopMore = React.useCallback(() => {
    desktopMoreButtonRef.current?.focus()
    setDesktopMoreOpen(false)
  }, [])
  useOverlayEscape(desktopMoreOpen, closeDesktopMore)
  const mobileVisiblePaths = React.useMemo(
    () => getMobileVisiblePaths(selectedPersona),
    [selectedPersona]
  )

  // Persona-journeys A-grade redesign (2026-08-01): the Curious persona's
  // mobile board (`CuriousMobileBoard`, rendered by LandingView at '/') is a
  // standalone screen with its OWN header (brand + search + "More") and its
  // OWN persistent bottom tab bar — not a small tweak to this file's mobile
  // nav row, a genuinely different navigation paradigm scoped to this one
  // persona/route/viewport combination (IMPLEMENTATION-PLAN-2026-08-01.md
  // §3.4). Left un-suppressed, MainLayout's own mobile header + "More" sheet
  // would double up underneath/above it. `isBelowLg` uses the exact same
  // breakpoint this file's `hidden lg:flex` / `lg:hidden` rail split already
  // uses (see useIsBelowLgViewport's own docs) and LandingView gates its
  // CuriousMobileBoard render on the identical condition, so the two can
  // never disagree about when this applies. Scoped to `pathname === '/'`
  // specifically — every OTHER route (e.g. a curious-mobile user on
  // `/library`) must keep this file's normal header/nav so they aren't
  // stranded with no way to navigate away.
  const isBelowLg = useIsBelowLgViewport()

  // Mobile UX layer (design_handoff_pqc_mobile_ux/IMPLEMENTATION-PLAN.md).
  // On by default as of 2026-08-23 — see featureFlags.ts. Computed before
  // isCuriousMobileTakeover below, which needs to know about it.
  const isMobileShell = useIsMobileShell()
  // Wave A (2026-09-18): overflowing tables and code boxes under <main> get a
  // tab stop only while they overflow — see the hook.
  const mainRef = React.useRef<HTMLElement>(null)
  useFocusableScrollRegions(mainRef)

  // `!isMobileShell` added 2026-08-23 — real bug, found by a test exercising
  // the REAL useIsMobileShell/useIsBelowLgViewport hooks together for the
  // first time (LandingView.integration.test.tsx; every earlier test of this
  // interaction mocked useIsMobileShell directly, which bypasses this
  // computation entirely). Without it: once the flag defaults on,
  // LandingView's OWN isMobileShell check (placed first, see LandingView.tsx)
  // already wins and renders the new MobileHomeBoard for curious — but this
  // flag stayed true regardless, so MainLayout suppressed its OWN header and
  // bottom-bar anyway, assuming the legacy CuriousMobileBoard (which supplies
  // its own chrome) was what actually rendered. Net result: real content, no
  // chrome at all. CuriousMobileBoard's branch in LandingView.tsx is
  // intentionally NOT deleted (only reachable with the flag explicitly
  // opted out via '0') — this just makes the takeover-suppression agree with
  // which board is actually rendering.
  const isCuriousMobileTakeover =
    selectedPersona === 'curious' && isBelowLg && location.pathname === '/' && !isMobileShell

  // The phone's question dock: on Learn screens, while the Assistant sheet is closed.
  const showAssistantDock =
    isMobileShell &&
    !isCuriousMobileTakeover &&
    !isPanelOpen &&
    (location.pathname === '/learn' || location.pathname.startsWith('/learn/'))

  // Navigate (force-cluster graph, design_handoff_force_cluster/IMPLEMENTATION-PLAN-2026-08-28.md
  // §2.6). Unlike isCuriousMobileTakeover, this does NOT suppress the rail/top-bar chrome
  // (deliberate product decision: "keep the left and top bar") — it only affects which
  // content-wrapper branch renders below (bare Outlet vs. the padded/max-w-7xl one),
  // so it's used ONLY at that one branch-selection point, never at the header/bottom-nav
  // suppression checks that key off isCuriousMobileTakeover elsewhere in this file.
  const isFullBleedContentRoute =
    location.pathname === '/navigate' || location.pathname === '/world'

  const activeNavPath = React.useMemo(
    () => findLongestMatchingNavPath(location.pathname, Object.keys(NAV_PATH_LABELS)),
    [location.pathname]
  )

  const isPathActive = React.useCallback((path: string) => path === activeNavPath, [activeNavPath])

  const [moreMenuOpen, setMoreMenuOpen] = React.useState(false)
  const moreMenuRef = useFocusTrap(moreMenuOpen)
  const [personaSwitchOpen, setPersonaSwitchOpen] = React.useState(false)

  const [mobilePageActionsOpen, setMobilePageActionsOpen] = React.useState(false)
  const [mobileRoleSwitchOpen, setMobileRoleSwitchOpen] = React.useState(false)
  // Same condition LandingView.tsx already uses for the identical no-persona
  // state (Rule 2 — one source of truth for "has this user chosen or
  // explicitly skipped personalization yet").
  //
  // A visit that ARRIVED on a deep link to a specific resource (a shared
  // /threats?id=…, /library?ref=…, /patents?patent=…, …) is not blocked behind
  // the picker: the reader asked for that resource, not for a role quiz. The
  // bypass holds for that page for the rest of the visit — closing the
  // resource (which drops its param) must not swap the page for the picker —
  // and the picker still shows on any other page.
  const [enteredOnDeepLinkRoute] = React.useState(() =>
    resourceDeepLinkRoute(location.pathname, location.search)
  )
  const deepLinkBypass =
    isResourceDeepLink(location.pathname, location.search) ||
    (enteredOnDeepLinkRoute !== null && isSameRoute(location.pathname, enteredOnDeepLinkRoute))
  // The role picker takes over the page only on the home page, where it is the front door. On every
  // other page it used to replace the page too, so a first-time phone visitor, and a search crawler
  // (which never has a stored role), got the picker instead of the page they asked for, and the page
  // got a second level-one heading. Now the page renders and a one-line prompt offers the same choice.
  const isHomeRoute = location.pathname === '/'
  const hasNoRoleYet = !selectedPersona && !hasSkippedPersonalization
  const isMobileFirstRun = hasNoRoleYet && !deepLinkBypass && isHomeRoute
  // Shown only where the page renders: the picker, which replaces the page, never shows with it.
  // Also suppressed while the first-visit DisclaimerModal is unacknowledged so a first-time phone
  // visitor never sees both the Welcome disclaimer box and the role prompt stacked above <h1>.
  const hasAcknowledgedDisclaimer = useDisclaimerStore((s) => s.hasAcknowledgedCurrentMajor())
  const showMobileRolePrompt = isMobileShell && hasNoRoleYet && hasAcknowledgedDisclaimer
  // The first-visit notice is one slim strip in flow on every page (DisclaimerModal). It used to be
  // a fixed bottom card on every page but the home page, which covered the lower half of a phone
  // screen, and the lower rows of the role cards on desktop, until it was dismissed. It now renders
  // above the page content in the main area, above the content in the full-bleed branch, and below
  // the role choices on the phone's first-run picker (UX-17); never over anything.

  // Close the More menu / mobile page-actions sheet on route changes (e.g., browser back button)
  React.useEffect(() => {
    setMoreMenuOpen(false)
    setMobilePageActionsOpen(false)
  }, [location.pathname])

  // ── Desktop rail's collapsible MORE section (2026-08-01 declutter follow-up) ──
  // Collapsed by default per the user's live-review request ("too cluttered...
  // collapsible sections"). Plain local component state, NOT a persisted
  // usePersonaStore field — judgment call (flagged): a persisted "user closed
  // MORE" preference would fight the auto-expand-on-active-route behavior
  // right below (which must win open on every landing whether or not the user
  // previously collapsed it), and this is cheap, low-stakes UI chrome a user
  // can re-expand in one click — not worth a version bump + migrate() +
  // onRehydrateStorage for. Resets to collapsed each session/full reload.
  // Per-FOR-YOU-sub-group collapse (2026-08-01 follow-up: "collapse is per
  // section not just a more at the end"). All groups now default OPEN.
  //
  // Reference defaulted to COLLAPSED from 2026-08-01 ("collapse reference by
  // default" — standing material, lower priority than day-to-day workflow) and
  // was reopened on 2026-08-02. Collapsing it hid Algorithms, Library, Leaders,
  // Patents, Timeline and Threats behind a disclosure on a fresh visit, which
  // is a lot of the product to make invisible by default; it had already forced
  // one related fix (Learn was promoted out of this group for the same reason).
  // Rows stay collapsible — this only changes the initial state.
  const [collapsedForYouGroups, setCollapsedForYouGroups] = React.useState<Set<string>>(
    () => new Set()
  )
  const toggleForYouGroup = React.useCallback((groupId: string) => {
    setCollapsedForYouGroups((prev) => {
      const next = new Set(prev)
      if (next.has(groupId)) next.delete(groupId)
      else next.add(groupId)
      return next
    })
  }, [])
  // MORE removed from the desktop rail's FOR-YOU-populated case entirely
  // (2026-08-01 follow-up: "remove more and revisions from the left bar") —
  // for executive/developer/architect/ops/curious, whatever lands in `more`
  // (e.g. /revisions for everyone, /explore or /leaders for some personas) is
  // reachable via search (⌘K) or direct URL, not a rail row. `more` itself is
  // kept — used by the mobile "More" sheet as before, AND (reachability fix,
  // Grade-A remediation Phase 2, 2026-08-02) rendered directly in the desktop
  // rail's `forYou.length === 0` fallback below, since for researcher/
  // no-persona `more` is the ONLY place the other 13 routes exist at all —
  // see that block's own comment for the full history.

  // "Update your profile" deep link — `/?picker=open` (PQC101Module's two
  // "Update profile"/"Set profile" links, AboutNextStepCTA's "Find my
  // starting point" fallback). Previously handled by PersonalizationSection's
  // own `?scroll=persona`/`?picker=open` effect, which scrolled to/opened the
  // wizard; both retired together (see PersonalizationSection.tsx's removal).
  // PQC101Module's two links used `?scroll=persona` — repointed to
  // `?picker=open` so both CTAs share this one handler. Judgment call (flagged
  // in the build report): opens the persona-switch modal — the same identity
  // control the rail's role-switcher opens — rather than the new region/
  // industry pill, since these three CTAs were always about "pick a persona",
  // not region/industry. When no persona is set and Role Home hasn't been
  // skipped, Role Home already renders on `/` and fully covers this, so the
  // effect no-ops instead of stacking a second persona picker on top of it.
  React.useEffect(() => {
    if (location.pathname !== '/') return
    const params = new URLSearchParams(location.search)
    if (params.get('picker') !== 'open') return
    if (selectedPersona || hasSkippedPersonalization) {
      setPersonaSwitchOpen(true)
    }
    navigate('/', { replace: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- deliberately re-runs only on navigation to '/' with the param present; navigate/selectedPersona/hasSkippedPersonalization are read, not depended on, for re-triggering
  }, [location.pathname, location.search])

  // Mobile "More" sheet content = everything reachable minus what's already an
  // icon in the mobile row, grouped the same way the desktop rail is (FOR YOU
  // then MORE) so the two surfaces never disagree about what's reachable.
  // The phone sheet scrolls, so the Library's sections (AI and Quantum, kept off the desktop rail
  // as rows of their own) are listed right after Library instead of in a side menu.
  const withLibrarySections = (paths: string[]) =>
    paths.flatMap((p) => (p === '/library' ? [p, '/ai', '/quantum'] : [p]))
  const mobileSheetForYou = withLibrarySections(
    forYou.filter((p) => !mobileVisiblePaths.includes(p))
  )
  // '/about' is deliberately excluded from both `forYou` and `more`
  // (RAIL_ALWAYS_VISIBLE_PATHS — see railNav.ts) because the desktop rail
  // self-places it as its own last row (below). Mobile has no equivalent
  // self-placed row, so without this it had NO reachable nav entry point on
  // mobile at all (bug found 2026-08-07). Appended to `more` here so it rides
  // along as the last item of the sheet's "More" group, mirroring "About
  // renders last, after MORE" on desktop.
  // `/revisions` is filtered out here for the same reason the desktop MORE
  // section filters it (see the rail render below): it was removed from every
  // persona's nav on 2026-08-01, deliberately. Mobile built from the same
  // `more` list without the filter, so the sheet still offered it — the two
  // surfaces disagreed about what is reachable, which the comment above
  // asserts they never do (2026-08-09).
  const mobileSheetMore = [
    ...withLibrarySections(
      more.filter((p) => !mobileVisiblePaths.includes(p) && p !== '/revisions')
    ),
    '/about',
  ]
  // CACP has no direct shortcut anywhere in nav (2026-08-01 follow-up) —
  // Playground grid only.
  const mobileSheetAllPaths = [...mobileSheetForYou, ...mobileSheetMore]
  const isMoreActive = mobileSheetAllPaths.some((p) => isPathActive(p))

  // ── Top bar data ───────────────────────────────────────────────────────────
  const formatSubPath = (slug: string) =>
    slug
      .split('-')
      .filter(Boolean)
      .map((w) =>
        /^(pqc|tls|ssh|vpn|kms|hsm|pki|jwt|api|apis|oid|cbom|kmip|tpm|5g|iot|ot|ai|cc|eucc|pci|acvp|dnssec|rpki|slh|dsa|mpc|fhe|tee|hw|emv|it|kem|aws|cnsa|qkd|rng|roi|faq)$/i.test(
          w
        )
          ? w
              .toUpperCase()
              .replace(/^IOT$/, 'IoT')
              .replace(/^APIS$/, 'APIs')
          : w.charAt(0).toUpperCase() + w.slice(1)
      )
      .join(' ')
  const STATIC_ROUTE_LABELS: Record<string, string> = {
    '/faq': 'FAQ',
    '/changelog': 'Changelog',
    '/revisions': 'Revisions',
    '/terms': 'Terms',
    '/editorial-independence': 'Editorial Independence',
    '/sponsor': 'Sponsor',
    '/glossary': 'Glossary',
    '/about': 'About',
  }
  const currentLabel = (() => {
    const direct = NAV_PATH_LABELS[location.pathname] ?? STATIC_ROUTE_LABELS[location.pathname]
    if (direct) return direct
    if (location.pathname.startsWith('/learn/')) {
      return `Learn / ${formatSubPath(location.pathname.slice('/learn/'.length).split('/')[0] ?? '')}`
    }
    if (location.pathname.startsWith('/playground/')) {
      return `Playground / ${formatSubPath(location.pathname.slice('/playground/'.length).split('/')[0] ?? '')}`
    }
    if (location.pathname.startsWith('/business/tools/')) {
      return `Business Tools / ${formatSubPath(location.pathname.slice('/business/tools/'.length).split('/')[0] ?? '')}`
    }
    if (location.pathname !== '/' && location.pathname.length > 1) {
      const seg = location.pathname.slice(1).split('/')[0]
      if (seg) return formatSubPath(seg)
    }
    return 'Home'
  })()
  const pageActions = usePageActionsStore((s) => s.current)
  // Merged persona + region/industry summary (2026-08-01 follow-up: "merge
  // the persona filtering in one drop down" / "become a persona dropdown") —
  // ONE button now carries all three; clicking it opens PersonaSwitchModal,
  // which has the region/industry pickers folded into it (was a separate
  // RegionIndustryPill trigger before this).
  const roleShortLabel = selectedPersona
    ? // eslint-disable-next-line security/detect-object-injection
      (PERSONAS[selectedPersona]?.label ?? 'Everyone')
    : 'Everyone'
  const hasCustomRegion = selectedRegion !== null && selectedRegion !== 'global'
  const hasCustomIndustries = selectedIndustries.length > 0
  const effectiveRegion = hasCustomRegion
    ? selectedRegion
    : selectedPersona
      ? // eslint-disable-next-line security/detect-object-injection
        PERSONA_TIMELINE_REGION[selectedPersona]
      : 'global'
  const effectiveIndustries = hasCustomIndustries
    ? selectedIndustries
    : selectedPersona
      ? // eslint-disable-next-line security/detect-object-injection
        PERSONA_THREATS_DEFAULT_INDUSTRIES[selectedPersona]
      : []
  // eslint-disable-next-line security/detect-object-injection
  const regionLabel = REGION_LABELS[effectiveRegion] ?? effectiveRegion
  const roleLabel =
    effectiveIndustries.length > 0
      ? `${roleShortLabel} · ${regionLabel}, ${effectiveIndustries.join(', ')}`
      : `${roleShortLabel} · ${regionLabel}`
  const viewTypeForRoute = ROUTE_VIEW_TYPE[location.pathname]
  // Exact match first, then the nested-route fallback below. Both tables are
  // keyed by top-level path, so `/learn/<module-id>` matched nothing and every
  // module page silently rendered the top bar WITHOUT a Guide button — the
  // gap §5 of HEADER-TOPBAR-STANDARDIZATION-PLAN-2026-08-01.md said to close
  // BEFORE deleting PKILearningView's own copies of these buttons.
  const pageIdForRoute = ROUTE_PAGE_ID[location.pathname] ?? pageIdForNestedRoute(location.pathname)
  const shareForRoute = ROUTE_SHARE[location.pathname]
  // The desktop top bar drops its labels, then wraps, when its own width is short (the side drawer
  // narrows it); see topBarDensity.tsx.
  const topBarRef = useRef<HTMLDivElement>(null)
  const topBarDensity = useTopBarDensityFor(
    topBarRef,
    [
      Object.entries(pageActions ?? {})
        .filter(([, v]) => Boolean(v))
        .map(([k]) => k)
        .join(','),
      Boolean(viewTypeForRoute),
      Boolean(pageIdForRoute),
      roleLabel,
    ].join('|')
  )
  // What this route offers the drawer's Guide and Sources views (they follow the route).
  const sourcesDataSource = pageDataSourceText(pageActions?.dataSource)
  // The page's Data source line, at the bottom of the main block (the top bar's Info goes to it).
  const pageDataSource =
    pageActions?.dataSource && !pageActions.dataSource.inPage ? pageActions.dataSource : null
  useEffect(() => {
    useDrawerPageStore.getState().set({
      guidePageId: pageIdForRoute ?? null,
      sourcesViewType: viewTypeForRoute ?? null,
      sourcesDataSource,
    })
  }, [pageIdForRoute, viewTypeForRoute, sourcesDataSource])
  // The page's guide and sources follow the route; a route that has none closes that view rather
  // than showing an empty one. Done here, not in the lazily loaded drawer, so it never waits on it.
  useEffect(() => {
    if (
      (panelTab === 'guide' && !pageIdForRoute) ||
      (panelTab === 'sources' && !viewTypeForRoute)
    ) {
      useRightPanelStore.getState().close()
    }
  }, [panelTab, pageIdForRoute, viewTypeForRoute])

  useEffect(() => {
    setDesktopMoreOpen(false)
  }, [location.pathname])

  // Escape closes topmost layer first; only exits focus mode when no drawer, modal or menu is open.
  useEffect(() => {
    if (!focusMode) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (isPanelOpen || paletteOpen || personaSwitchOpen || desktopMoreOpen || moreMenuOpen) return
      e.preventDefault()
      setFocusMode(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [
    focusMode,
    isPanelOpen,
    paletteOpen,
    personaSwitchOpen,
    desktopMoreOpen,
    moreMenuOpen,
    setFocusMode,
  ])

  const isChatOpen = isPanelOpen && panelTab === 'chat'
  const assistantDockPosition = useAssistantDockPosition(assistantLayout, panelTab)
  const assistantBottomHeight = useShellChromeStore((s) => s.assistantBottomHeight)
  const isBelowExpandedRail = useIsBelowExpandedRailViewport()
  const openRecordViewer = useRecordViewer(true)
  const hasOpenRecordViewer =
    // A story in the World lies over its page and leaves the rail as it is.
    (openRecordViewer !== null && !openRecordViewer.hasAttribute('data-over-page')) ||
    new URLSearchParams(location.search).has('open')

  // Default the desktop left rail to expanded (220px with icons + labels) at
  // >=1360px when right-side drawers are closed; auto-collapse to the 68px icon
  // rail on narrower desktop viewports (1024px..1359px) or whenever the side-
  // docked Assistant or a RecordViewer detail drawer opens. Computed
  // synchronously during render so 1024px..1359px screens never flash expanded
  // on first paint, while persisted manual toggle overrides survive reload.
  const isCompactDesktopViewport = !isBelowLg && isBelowExpandedRail
  const hasOpenRightDrawer =
    (isPanelOpen && assistantDockPosition === 'side') || hasOpenRecordViewer
  const shouldAutoCompactRail = isCompactDesktopViewport || hasOpenRightDrawer
  const railCompact =
    shouldAutoCompactRail && railManualOverride !== null
      ? railManualOverride
      : storedRailCompact || shouldAutoCompactRail
  const didSyncAutoCompactRef = useRef(false)
  const prevHasOpenRightDrawerRef = useRef(hasOpenRightDrawer)
  useEffect(() => {
    const isFirstSync = !didSyncAutoCompactRef.current
    didSyncAutoCompactRef.current = true
    const drawerJustOpened = !prevHasOpenRightDrawerRef.current && hasOpenRightDrawer
    prevHasOpenRightDrawerRef.current = hasOpenRightDrawer
    if (drawerJustOpened) {
      setRailAutoCompact(shouldAutoCompactRail, { resetOverride: true })
      return
    }
    setRailAutoCompact(shouldAutoCompactRail, {
      preserveOverride: isFirstSync && shouldAutoCompactRail,
    })
  }, [shouldAutoCompactRail, hasOpenRightDrawer, setRailAutoCompact])

  const railNavRef = useRef<HTMLElement>(null)
  const [railScrollState, setRailScrollState] = React.useState({
    canScrollUp: false,
    canScrollDown: false,
  })
  const updateRailScrollState = React.useCallback(() => {
    const el = railNavRef.current
    if (!el) return
    const hasOverflow = el.scrollHeight > el.clientHeight + 1
    const nextUp = hasOverflow && el.scrollTop > 1
    const nextDown = hasOverflow && el.scrollTop < el.scrollHeight - el.clientHeight - 1
    setRailScrollState((prev) =>
      prev.canScrollUp === nextUp && prev.canScrollDown === nextDown
        ? prev
        : { canScrollUp: nextUp, canScrollDown: nextDown }
    )
  }, [])
  useEffect(() => {
    if (focusMode) return
    const el = railNavRef.current
    if (!el) return
    updateRailScrollState()
    el.addEventListener('scroll', updateRailScrollState, { passive: true })
    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateRailScrollState) : null
    ro?.observe(el)
    window.addEventListener('resize', updateRailScrollState, { passive: true })
    return () => {
      el.removeEventListener('scroll', updateRailScrollState)
      ro?.disconnect()
      window.removeEventListener('resize', updateRailScrollState)
    }
  }, [focusMode, railCompact, selectedPersona, collapsedForYouGroups, updateRailScrollState])
  const isMyWorkRoute =
    location.pathname === '/my-work' ||
    (location.pathname.startsWith('/learn') &&
      new URLSearchParams(location.search).get('jview') === 'my-work')

  return (
    <div className="h-dvh flex flex-col bg-background text-foreground print:min-h-0 print:h-auto overflow-clip">
      {/* Skip-to-main link — visible only on keyboard focus */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:z-overlay focus:top-4 focus:left-4 focus:bg-background focus:text-foreground focus:p-4 focus:rounded-[6px] focus:ring-2 focus:ring-primary focus:shadow-lg print:hidden"
      >
        Skip to main content
      </a>

      {/* Sim header strip — kept visible on every hub resource opened from Sim */}
      <ResumeSimBar />

      {/* Mobile header when mobile UX shell is active */}
      {!isCuriousMobileTakeover && isMobileShell && (
        <React.Suspense fallback={null}>
          <MobileHeader
            persona={selectedPersona}
            onOpenPageActions={() => setMobilePageActionsOpen(true)}
            onOpenRoleSwitch={() => setMobileRoleSwitchOpen(true)}
          />
        </React.Suspense>
      )}

      {/* Full-width flat top bar (Wave Equator + Wordmark C, location, solid-teal Assistant, Search ⌘K, Role, Bookmarks, Theme, More) */}
      {!isCuriousMobileTakeover && !isMobileShell && (
        <header
          className={cn(
            'sticky top-0 shrink-0 border-b border-border bg-card print:hidden',
            // The open More menu hangs over the side drawer, so its rows can be used while a view is open.
            desktopMoreOpen ? 'z-dialog' : 'z-50'
          )}
          role="banner"
        >
          {focusMode ? (
            <div className="flex h-14 w-full items-center justify-between gap-3 px-4 lg:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <Link
                  to="/"
                  aria-label="PQC Today home"
                  className="inline-flex items-center rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                >
                  <BrandLogo variant="emblem" size={24} decorative />
                  <span className="sr-only">PQC Today</span>
                </Link>
                <span className="text-sm text-muted-foreground">{currentLabel}</span>
              </div>
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line no-restricted-syntax -- solid-teal Wave Equator top-bar Assistant action */}
                <button
                  type="button"
                  aria-label="Assistant"
                  aria-pressed={isChatOpen}
                  onClick={() => openPanel('chat')}
                  className="inline-flex h-9 min-h-[36px] items-center gap-1.5 rounded-[6px] border border-primary bg-primary px-3.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                >
                  <MessageCircle size={15} strokeWidth={1.75} aria-hidden="true" />
                  <span>Assistant</span>
                </button>
                {/* eslint-disable-next-line no-restricted-syntax -- Focus Mode bar exit action */}
                <button
                  type="button"
                  onClick={() => setFocusMode(false)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-[6px] px-2.5 text-sm font-semibold text-primary-legible transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                >
                  <span>Exit focus</span>
                  <span aria-hidden="true">×</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col">
              <div className="flex h-14 w-full items-center gap-3 px-4 lg:px-5">
                {/* Brand lockup — Wave Equator + Custom Geometric Wordmark C */}
                <div className="flex shrink-0 items-center gap-3 lg:w-[200px]">
                  <Link
                    to="/"
                    className="inline-flex items-center rounded-[4px] py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                    aria-label="PQC Today home"
                  >
                    <BrandLogo variant="wordmark" size={24} decorative />
                    <span className="sr-only">PQC Today</span>
                  </Link>
                  <span className="sr-only" title={buildTime}>
                    {buildDate}
                  </span>
                </div>

                {/* Desktop location & My Work quick entry */}
                <div className="hidden lg:flex min-w-0 items-center gap-5 pl-2">
                  {/* Below xl there is no room for it ("A…"); the page's heading and the rail name the page. */}
                  <span
                    className="hidden truncate text-sm font-semibold text-foreground xl:block"
                    title={currentLabel}
                  >
                    {currentLabel}
                  </span>
                  <Link
                    to="/learn?mode=journey&jview=my-work"
                    aria-current={isMyWorkRoute ? 'page' : undefined}
                    className={cn(
                      'inline-flex h-14 shrink-0 items-center whitespace-nowrap border-b-2 px-0.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring focus-visible:outline-solid',
                      isMyWorkRoute
                        ? 'border-primary font-bold text-primary-legible'
                        : 'border-transparent font-medium text-primary-legible hover:text-foreground'
                    )}
                  >
                    My Work
                  </Link>
                </div>

                {/* Right utility cluster: Assistant (solid teal), Search ⌘K, Role · Region, Bookmarks, Theme, More */}
                <TopBarDensityProvider value={topBarDensity}>
                  <div
                    ref={topBarRef}
                    className="ml-auto flex items-center gap-2 xl:gap-3 shrink-0"
                  >
                    {/* eslint-disable-next-line no-restricted-syntax -- solid-teal Wave Equator top-bar Assistant action */}
                    <button
                      type="button"
                      data-drawer-toggle="chat"
                      aria-label="Assistant"
                      aria-pressed={isChatOpen}
                      onClick={() => openPanel('chat')}
                      className={cn(
                        'inline-flex h-9 min-h-[36px] items-center gap-1.5 rounded-[6px] border border-primary bg-primary px-3.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
                        isChatOpen && 'ring-2 ring-ring ring-offset-1 ring-offset-card'
                      )}
                    >
                      <MessageCircle size={15} strokeWidth={1.75} aria-hidden="true" />
                      <span>Assistant</span>
                    </button>

                    <div className="hidden lg:flex items-center gap-1.5 xl:gap-3">
                      {/* eslint-disable-next-line no-restricted-syntax -- Wave Equator flat muted Search ⌘K trigger */}
                      <button
                        type="button"
                        onClick={openPalette}
                        aria-label="Search (⌘K)"
                        title="Search (⌘K)"
                        className="inline-flex h-9 min-w-[116px] items-center xl:min-w-[164px] justify-between gap-3 rounded-[6px] bg-muted px-3 text-sm text-muted-foreground transition-colors hover:bg-muted-strong hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                      >
                        <span>Search</span>
                        <kbd className="font-mono text-xs text-muted-foreground">⌘K</kbd>
                      </button>

                      {/* eslint-disable-next-line no-restricted-syntax -- Wave Equator top-bar Role · Region selector */}
                      <button
                        type="button"
                        onClick={() => setPersonaSwitchOpen(true)}
                        aria-label={`Switch role — currently ${roleLabel}`}
                        title="Switch your role, region, or industry"
                        data-workshop-target="persona-switch-open"
                        className="inline-flex h-9 items-center gap-1 rounded-[6px] px-2 text-sm text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                      >
                        <span className="max-w-[190px] truncate">{roleLabel}</span>
                        <ChevronDown size={13} aria-hidden="true" className="shrink-0 opacity-70" />
                      </button>

                      <DrawerToggleButton tab="bookmarks" icon={Bookmark} />

                      {/* Half-circle theme toggle matching Codex Wave Equator header */}
                      {/* eslint-disable-next-line no-restricted-syntax -- Wave Equator half-circle theme toggle icon control */}
                      <button
                        type="button"
                        onClick={() => setTheme(effectiveTheme === 'dark' ? 'light' : 'dark')}
                        aria-label={`Switch theme — currently ${hasSetThemePreference ? effectiveTheme : `system (${effectiveTheme})`}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] text-primary-legible transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                      >
                        <svg
                          width="17"
                          height="17"
                          viewBox="0 0 18 18"
                          fill="none"
                          aria-hidden="true"
                        >
                          <circle cx="9" cy="9" r="7" stroke="currentColor" strokeWidth="1.6" />
                          <path d="M9 2A7 7 0 0 0 9 16Z" fill="currentColor" />
                        </svg>
                      </button>

                      {/* More ▾ menu: Guide (conditional), Sources (conditional), Glossary, FAQ, Share, Focus, Theme reset, Page actions */}
                      <div className="relative">
                        {/* eslint-disable-next-line no-restricted-syntax -- Wave Equator More utilities menu trigger */}
                        <button
                          type="button"
                          ref={desktopMoreButtonRef}
                          data-drawer-menu=""
                          aria-label="More utilities"
                          aria-expanded={desktopMoreOpen}
                          aria-haspopup="menu"
                          onClick={() => setDesktopMoreOpen((o) => !o)}
                          className="inline-flex h-9 items-center gap-1 rounded-[6px] px-2 text-sm text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                        >
                          <span>More</span>
                          <ChevronDown size={13} aria-hidden="true" className="opacity-70" />
                        </button>

                        {desktopMoreOpen && (
                          <>
                            {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
                            <div
                              className="fixed inset-0 z-40"
                              onClick={() => setDesktopMoreOpen(false)}
                            />
                            <div
                              role="menu"
                              aria-label="More utilities"
                              className="absolute right-0 top-full z-50 mt-1.5 flex w-60 flex-col gap-1 rounded-[6px] border border-border bg-card p-2 shadow-md"
                            >
                              <div className="flex flex-col gap-0.5">
                                {pageIdForRoute && (
                                  <DrawerToggleButton
                                    tab="guide"
                                    icon={BookText}
                                    inMenu
                                    onChoose={closeDesktopMore}
                                  />
                                )}
                                {viewTypeForRoute && (
                                  <DrawerToggleButton
                                    tab="sources"
                                    icon={BookOpen}
                                    inMenu
                                    onChoose={closeDesktopMore}
                                  />
                                )}
                                <DrawerToggleButton
                                  tab="glossary"
                                  icon={BookOpenText}
                                  inMenu
                                  onChoose={closeDesktopMore}
                                />
                                <DrawerToggleButton
                                  tab="faq"
                                  icon={HelpCircle}
                                  inMenu
                                  onChoose={closeDesktopMore}
                                />
                                <ShareButton
                                  title={
                                    pageActions?.shareTitle ??
                                    shareForRoute?.title ??
                                    `${currentLabel} — PQC Today`
                                  }
                                  text={pageActions?.shareText ?? shareForRoute?.text}
                                  url={pageActions?.url}
                                  variant="full"
                                />
                              </div>
                              <div className="my-1 border-t border-border" />
                              {/* eslint-disable-next-line no-restricted-syntax -- menu item row inside More utilities */}
                              <button
                                type="button"
                                onClick={() => {
                                  setDesktopMoreOpen(false)
                                  setFocusMode(true)
                                }}
                                className="flex min-h-[34px] w-full items-center justify-between rounded-[4px] px-2 text-left text-xs font-medium text-foreground hover:bg-muted"
                              >
                                <span>Focus mode</span>
                                <span className="font-mono text-xs text-muted-foreground">
                                  Hide rail
                                </span>
                              </button>
                              <div className="flex items-center justify-between px-2 py-1 text-xs text-muted-foreground">
                                <span>Theme</span>
                                <div className="inline-flex items-center gap-1">
                                  {/* eslint-disable-next-line no-restricted-syntax -- compact 3-way theme pill inside More menu */}
                                  <button
                                    type="button"
                                    onClick={resetToSystem}
                                    aria-pressed={!hasSetThemePreference}
                                    className={cn(
                                      'rounded-[4px] px-1.5 py-0.5 text-xs',
                                      !hasSetThemePreference
                                        ? 'bg-muted font-semibold text-foreground'
                                        : 'hover:text-foreground'
                                    )}
                                  >
                                    System
                                  </button>
                                  {/* eslint-disable-next-line no-restricted-syntax -- compact 3-way theme pill inside More menu */}
                                  <button
                                    type="button"
                                    onClick={() => setTheme('light')}
                                    aria-pressed={
                                      hasSetThemePreference && effectiveTheme === 'light'
                                    }
                                    className={cn(
                                      'rounded-[4px] px-1.5 py-0.5 text-xs',
                                      hasSetThemePreference && effectiveTheme === 'light'
                                        ? 'bg-muted font-semibold text-foreground'
                                        : 'hover:text-foreground'
                                    )}
                                  >
                                    Light
                                  </button>
                                  {/* eslint-disable-next-line no-restricted-syntax -- compact 3-way theme pill inside More menu */}
                                  <button
                                    type="button"
                                    onClick={() => setTheme('dark')}
                                    aria-pressed={
                                      hasSetThemePreference && effectiveTheme === 'dark'
                                    }
                                    className={cn(
                                      'rounded-[4px] px-1.5 py-0.5 text-xs',
                                      hasSetThemePreference && effectiveTheme === 'dark'
                                        ? 'bg-muted font-semibold text-foreground'
                                        : 'hover:text-foreground'
                                    )}
                                  >
                                    Dark
                                  </button>
                                </div>
                              </div>
                              {pageActions && (
                                <>
                                  <div className="my-1 border-t border-border" />
                                  <PageActionStrip {...pageActions} className="flex-wrap" />
                                </>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </TopBarDensityProvider>
              </div>

              {/* Legacy mobile nav row (only when mobile UX shell flag is explicitly disabled) */}
              <nav
                className="w-full border-t border-border px-2 py-1 lg:hidden"
                role="navigation"
                aria-label="Main navigation"
              >
                <ScrollFadeContainer scrollClassName="flex flex-row flex-nowrap items-center justify-between gap-1">
                  {mobileVisiblePaths.map((path) => {
                    const Icon = iconFor(path)
                    const label = labelFor(path)
                    return (
                      <NavLink
                        key={path}
                        to={roleLinkTo(path, selectedPersona)}
                        end={path === '/'}
                        aria-label={`${label} view`}
                        className={({ isActive }) =>
                          cn(
                            buttonVariants({ variant: 'ghost', size: 'sm' }),
                            'flex-1 flex-col items-center justify-center gap-0 px-2 min-h-touch',
                            isActive
                              ? 'bg-muted text-foreground font-semibold'
                              : 'text-muted-foreground hover:text-foreground'
                          )
                        }
                      >
                        <Icon size={18} aria-hidden="true" />
                        <span className="type-small leading-tight mt-1 truncate max-w-[72px] text-center">
                          {label === 'Command Center' ? 'Command' : label}
                        </span>
                      </NavLink>
                    )
                  })}
                  {mobileSheetAllPaths.length > 0 && (
                    <div className="flex-1 flex justify-center">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setMoreMenuOpen(true)}
                        aria-label={`More navigation options (${mobileSheetAllPaths.length} pages)`}
                        aria-expanded={moreMenuOpen}
                        aria-haspopup="dialog"
                        title={`More pages (${mobileSheetAllPaths.length})`}
                        className={
                          isMoreActive
                            ? 'relative bg-muted text-foreground px-1 min-h-touch flex-col items-center gap-0'
                            : 'relative text-muted-foreground hover:text-foreground px-1 min-h-touch flex-col items-center gap-0'
                        }
                      >
                        <span className="relative">
                          <MoreHorizontal size={18} aria-hidden="true" />
                        </span>
                        <span className="type-small leading-tight mt-0.5">More</span>
                      </Button>
                    </div>
                  )}
                </ScrollFadeContainer>
              </nav>
            </div>
          )}
        </header>
      )}

      {/* ── Body row: Desktop left rail (220px / 68px) + Main scrollable workspace ── */}
      <div
        className={`flex-1 flex min-w-0 min-h-0 transition-[padding] duration-200 ${drawerPaddingClass(
          isPanelOpen,
          assistantLayout,
          panelTab
        )}`}
        style={drawerPaddingStyle(
          isPanelOpen,
          assistantLayout,
          panelTab,
          assistantWidth,
          assistantDockPosition,
          assistantBottomHeight
        )}
      >
        {!focusMode && (
          <aside
            aria-label="Site navigation rail"
            data-rail-compact={railCompact ? 'true' : undefined}
            className={cn(
              'relative hidden lg:flex lg:flex-col lg:shrink-0 border-r border-border bg-card print:hidden transition-[width] duration-150',
              railCompact ? 'lg:w-[68px]' : 'lg:w-[220px]'
            )}
          >
            <div
              data-testid="rail-scroll-indicator-top"
              data-visible={railScrollState.canScrollUp ? 'true' : 'false'}
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute inset-x-0 top-0 z-10 h-5 border-t-2 border-edge bg-gradient-to-b from-card via-card/85 to-transparent transition-opacity duration-150',
                railScrollState.canScrollUp ? 'opacity-100' : 'opacity-0'
              )}
            />
            <nav
              ref={railNavRef}
              className={cn(
                'flex-1 overflow-y-auto flex flex-col',
                railCompact ? 'items-center gap-1.5 px-2 py-2.5' : 'gap-0.5 px-2 py-2'
              )}
              aria-label="Primary navigation"
            >
              {/* Compact / expand rail toggle */}
              <div
                className={cn(
                  'flex w-full',
                  railCompact ? 'mb-1 justify-center' : 'mb-0.5 justify-end px-1'
                )}
              >
                {/* eslint-disable-next-line no-restricted-syntax -- compact 32px rail width toggle control */}
                <button
                  type="button"
                  onClick={toggleRailCompact}
                  aria-label={railCompact ? 'Expand navigation rail' : 'Collapse navigation rail'}
                  title={railCompact ? 'Expand navigation rail' : 'Collapse to compact rail'}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                >
                  {railCompact ? (
                    <PanelLeft size={17} strokeWidth={1.6} aria-hidden="true" />
                  ) : (
                    <PanelLeftClose size={16} strokeWidth={1.6} aria-hidden="true" />
                  )}
                </button>
              </div>

              {/* Prominent top destinations: World, Home, Learn */}
              <RailRow
                path={RAIL_TOP_PATH}
                label={labelFor(RAIL_TOP_PATH)}
                active={isPathActive(RAIL_TOP_PATH)}
                treatment={isPathActive(RAIL_TOP_PATH) ? 'active' : 'plain'}
                recommended={recommendedSet.has(RAIL_TOP_PATH)}
                topLevel
                compact={railCompact}
              />
              <RailRow
                path="/"
                label={labelFor('/')}
                active={isPathActive('/')}
                treatment={isPathActive('/') ? 'active' : 'plain'}
                topLevel
                compact={railCompact}
              />
              <RailRow
                path="/learn"
                label={labelFor('/learn')}
                active={isPathActive('/learn')}
                treatment={isPathActive('/learn') ? 'active' : 'plain'}
                recommended={recommendedSet.has('/learn')}
                topLevel
                compact={railCompact}
              />

              {railCompact && (
                <div className="my-1 w-7 border-t border-border" aria-hidden="true" />
              )}

              {/* Grouped destinations: Workflow, Practice, Reference */}
              {forYouGroups.map((group) => {
                const displayPaths = computeGroupDisplayPaths(group).filter(
                  (path) => path !== RAIL_TOP_PATH
                )
                const hasPythonSignatureLab =
                  group.id === 'practice' && selectedPersona === 'developer'
                const renderedLinkCount = displayPaths.length + (hasPythonSignatureLab ? 1 : 0)
                const groupHasActiveRoute =
                  displayPaths.some((path) => isPathActive(path)) ||
                  (hasPythonSignatureLab &&
                    location.pathname + location.search === PYTHON_SIGNATURE_EXERCISE_PATH)
                const groupExpanded = groupHasActiveRoute || !collapsedForYouGroups.has(group.id)
                const groupContentId = `for-you-group-${group.id}`
                const GroupCompactIcon =
                  group.id === 'workflow'
                    ? ArrowRightLeft
                    : group.id === 'practice'
                      ? FlaskConical
                      : BookOpen

                if (railCompact) {
                  return (
                    // eslint-disable-next-line no-restricted-syntax -- compact 40px icon-rail group button
                    <button
                      key={group.id}
                      type="button"
                      onClick={() => {
                        setRailCompact(false)
                        if (!groupExpanded) toggleForYouGroup(group.id)
                      }}
                      aria-label={`Open ${group.label} (${renderedLinkCount})`}
                      title={`${group.label} (${renderedLinkCount})`}
                      className={cn(
                        'mx-auto flex h-10 w-10 items-center justify-center rounded-[6px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
                        groupHasActiveRoute
                          ? 'bg-muted text-primary-legible border-l-[3px] border-l-primary rounded-l-none'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                      )}
                    >
                      <GroupCompactIcon size={18} strokeWidth={1.6} aria-hidden="true" />
                    </button>
                  )
                }

                return (
                  <div
                    key={group.id}
                    className="mt-1.5 border-t border-border pt-1.5 flex flex-col gap-0.5"
                  >
                    {/* eslint-disable-next-line no-restricted-syntax -- structural rail group disclosure header */}
                    <button
                      type="button"
                      onClick={() => toggleForYouGroup(group.id)}
                      aria-expanded={groupExpanded}
                      aria-controls={groupContentId}
                      aria-label={`${groupExpanded ? 'Hide' : 'Show'} ${group.label} (${renderedLinkCount})`}
                      className="flex min-h-[26px] w-full items-center justify-between gap-1 rounded-[4px] px-2.5 py-0.5 text-left type-small font-bold text-primary-legible transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                    >
                      <span>{group.label}</span>
                      {groupExpanded ? (
                        <ChevronDown size={13} aria-hidden="true" />
                      ) : (
                        <ChevronRight size={13} aria-hidden="true" />
                      )}
                    </button>

                    {groupExpanded && (
                      <div id={groupContentId} className="flex flex-col gap-0.5">
                        {hasPythonSignatureLab && (
                          <Link
                            to={PYTHON_SIGNATURE_EXERCISE_PATH}
                            aria-current={
                              location.pathname + location.search === PYTHON_SIGNATURE_EXERCISE_PATH
                                ? 'page'
                                : undefined
                            }
                            className="flex min-h-[30px] items-center gap-2 px-2.5 py-1 text-sm font-medium text-primary-legible hover:bg-muted/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                          >
                            <Terminal
                              size={16}
                              strokeWidth={1.6}
                              aria-hidden="true"
                              className="shrink-0 opacity-80"
                            />
                            <span className="truncate">Python signature lab</span>
                          </Link>
                        )}
                        {displayPaths.map((path) => {
                          const active = isPathActive(path)
                          const treatment = getRowTreatment(selectedPersona, path, active)
                          const isExecutiveSimulation =
                            selectedPersona === 'executive' && path === '/simulation'
                          const title = isExecutiveSimulation
                            ? 'Executive Overview — a guided walk through the program'
                            : treatment === 'marked'
                              ? `${labelFor(path)} — in progress, not yet fully tailored to this role`
                              : undefined
                          return (
                            <RailRow
                              key={path}
                              path={path}
                              label={labelFor(path)}
                              active={active}
                              treatment={treatment}
                              recommended={recommendedSet.has(path)}
                              title={title}
                            />
                          )
                        })}
                        {getGroupAbsences(selectedPersona, group.id).map((absence) => (
                          <RailAbsenceNotice
                            key={absence.path}
                            path={absence.path}
                            label={absence.label}
                            reason={absence.reason}
                            insteadPath={absence.insteadPath}
                            insteadLabel={absence.insteadLabel}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}

              {/* About stays last */}
              <div
                className={cn(
                  'mt-auto border-t border-border pt-1.5',
                  railCompact ? 'w-full flex justify-center' : 'w-full'
                )}
              >
                <RailRow
                  path="/about"
                  label={labelFor('/about')}
                  active={isPathActive('/about')}
                  treatment={isPathActive('/about') ? 'active' : 'plain'}
                  compact={railCompact}
                />
              </div>
            </nav>
            <div
              data-testid="rail-scroll-indicator-bottom"
              data-visible={railScrollState.canScrollDown ? 'true' : 'false'}
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute inset-x-0 bottom-0 z-10 h-5 border-b-2 border-edge bg-gradient-to-t from-card via-card/85 to-transparent transition-opacity duration-150',
                railScrollState.canScrollDown ? 'opacity-100' : 'opacity-0'
              )}
            />
          </aside>
        )}

        {/* ── Right workspace column: scrollable content ───────────────────── */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          {/* Mobile UX layer — bottom bar + its group panels/sheets, replacing
            the legacy "More" sheet below for isMobileShell. Renders during
            first run too, same as MobileHeader above — see that comment.
            Suppressed only for the Curious-mobile takeover, which renders
            its own chrome. */}
          {!isCuriousMobileTakeover && isMobileShell && (
            <React.Suspense fallback={null}>
              <MobileBottomBar persona={selectedPersona} />
              <MobilePageActionsSheet
                open={mobilePageActionsOpen}
                onClose={() => setMobilePageActionsOpen(false)}
              />
              <MobileRoleSelection
                variant="switch"
                open={mobileRoleSwitchOpen}
                onClose={() => setMobileRoleSwitchOpen(false)}
              />
              {/* Phase 6 — mounted unconditionally, not gated on route or
                first-run: it renders null internally unless a workshop is
                actually mode:'running' (see MobileWorkshopDock's own early
                return), so there is nothing to gate here. Sits above
                MobileBottomBar via its own `bottom: var(--mobile-nav-height)`
                offset and z-mobile-dock. */}
              <MobileWorkshopDock />
              {showAssistantDock && <AssistantDock />}
            </React.Suspense>
          )}

          {/* Mobile "More" bottom sheet — unreachable in the Curious-mobile
            takeover state anyway (its trigger button lives inside the
            suppressed header above), gated explicitly for clarity/safety. */}
          {!isCuriousMobileTakeover && !isMobileShell && moreMenuOpen && (
            <>
              {/* Backdrop */}
              <div
                className="fixed inset-0 z-nav-backdrop bg-scrim/60 lg:hidden"
                onClick={() => setMoreMenuOpen(false)}
                aria-hidden="true"
              />
              {/* Sheet */}
              <div
                ref={moreMenuRef}
                role="dialog"
                aria-modal="true"
                aria-label="More navigation"
                className="fixed inset-x-0 bottom-0 z-nav lg:hidden bg-card border-t border-border rounded-t-2xl p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl max-h-[75dvh] overflow-y-auto"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-medium text-foreground">More</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="min-h-touch min-w-touch p-0"
                    onClick={() => setMoreMenuOpen(false)}
                    aria-label="Close menu"
                  >
                    <X size={16} />
                  </Button>
                </div>

                {mobileSheetForYou.length > 0 && (
                  <>
                    <span className="type-eyebrow block px-1 pb-1 font-semibold text-muted-foreground">
                      For You
                    </span>
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      {mobileSheetForYou.map((path) => (
                        // bplus-programme WS7b (2026-08-07): same nested
                        // button-in-link fix as RailRow/mobile nav row above.
                        <NavLink
                          key={path}
                          to={roleLinkTo(path, selectedPersona)}
                          end={path === '/'}
                          onClick={() => setMoreMenuOpen(false)}
                          aria-label={`${labelFor(path)} view`}
                          className={({ isActive }) =>
                            cn(
                              buttonVariants({ variant: 'ghost' }),
                              'w-full min-h-touch justify-start gap-2',
                              isActive
                                ? 'bg-primary/10 text-foreground border border-primary/20'
                                : 'text-muted-foreground hover:text-foreground'
                            )
                          }
                        >
                          {React.createElement(iconFor(path), {
                            size: 18,
                            'aria-hidden': true,
                          })}
                          <span>{labelFor(path)}</span>
                        </NavLink>
                      ))}
                    </div>
                  </>
                )}

                {mobileSheetMore.length > 0 && (
                  <>
                    <span className="type-eyebrow block px-1 pb-1 font-semibold text-muted-foreground">
                      More
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {mobileSheetMore.map((path) => (
                        // bplus-programme WS7b (2026-08-07): same nested
                        // button-in-link fix as the other rail/mobile spots.
                        <NavLink
                          key={path}
                          to={roleLinkTo(path, selectedPersona)}
                          end={path === '/'}
                          onClick={() => setMoreMenuOpen(false)}
                          aria-label={`${labelFor(path)} view`}
                          className={({ isActive }) =>
                            cn(
                              buttonVariants({ variant: 'ghost' }),
                              'w-full min-h-touch justify-start gap-2 text-xs',
                              isActive
                                ? 'text-foreground'
                                : 'text-muted-foreground hover:text-foreground'
                            )
                          }
                        >
                          {React.createElement(iconFor(path), {
                            size: 16,
                            'aria-hidden': true,
                          })}
                          <span>{labelFor(path)}</span>
                        </NavLink>
                      ))}
                    </div>
                  </>
                )}

                <div className="grid grid-cols-2 gap-2 mt-3">
                  {/* Search shortcut — the only touch-reachable entry point to
                    CommandPalette on mobile; desktop already has the "Search…"
                    chip (hidden lg:flex, in the top bar) plus the ⌘K/Ctrl+K shortcut. */}
                  <Button
                    variant="ghost"
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false)
                      openPalette()
                    }}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-primary/5 transition-colors"
                  >
                    <Search size={18} aria-hidden="true" />
                    Search
                  </Button>

                  {/* Your journey: Learn › Your journey (the old drawer tab moved there) */}
                  <Button
                    variant="ghost"
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false)
                      navigate('/learn?view=journey')
                    }}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-primary/5 transition-colors"
                  >
                    <Clock size={18} aria-hidden="true" />
                    Your journey
                  </Button>

                  {/* Assistant shortcut */}
                  <Button
                    variant="ghost"
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false)
                      openRightPanel('chat')
                    }}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-primary/5 transition-colors"
                  >
                    <MessageCircle size={18} aria-hidden="true" />
                    Assistant
                  </Button>

                  {/* Switch role shortcut — unconditional, mirroring the desktop
                    top-bar button (also unconditional; roleShortLabel already
                    defaults to 'Everyone' when no persona is set). Previously
                    gated on `selectedPersona`, which left mobile users with no
                    persona set with zero way to open the picker at all — the
                    desktop-only top-bar trigger is `hidden lg:flex` and this
                    sheet was the sole mobile entry point (bug found 2026-08-19
                    from a real-device report: "no option visible"). */}
                  <Button
                    variant="ghost"
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false)
                      setPersonaSwitchOpen(true)
                    }}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-primary/5 transition-colors"
                  >
                    <UserCog size={18} aria-hidden="true" />
                    {selectedPersona ? 'Switch role' : 'Choose your role'}
                  </Button>
                </div>
              </div>
            </>
          )}

          {personaSwitchOpen && <PersonaSwitchModal onClose={() => setPersonaSwitchOpen(false)} />}

          {hasReturn && (
            <React.Suspense fallback={null}>
              <AssistantReturnBar />
            </React.Suspense>
          )}

          {/* Scrollable content area */}
          <div
            ref={scrollContainerRef}
            className={cn(
              'flex-1 overflow-y-auto overflow-x-hidden min-h-0',
              // Clears the fixed bottom bar (handoff: "96px bottom pad on
              // scroll containers") — only when it's actually rendered. Now
              // rendered during first run too (see MobileHeader comment above),
              // so this only excludes the Curious-mobile takeover.
              //
              // 2026-08-24 audit R5: --mobile-nav-height already resolves to
              // `55px + max(4px, env(safe-area-inset-bottom))` (index.css) —
              // it already includes the safe-area inset. Adding a second
              // `+env(safe-area-inset-bottom)` here double-counted it,
              // over-padding the scroll area by up to the full inset again.
              isMobileShell && !isCuriousMobileTakeover && 'pb-[var(--mobile-nav-height)]',
              // The dock above the bar is one thin row (about 56px): keep the page's last lines clear of it.
              showAssistantDock && 'pb-[calc(var(--mobile-nav-height)+64px)]'
            )}
          >
            {isCuriousMobileTakeover || isFullBleedContentRoute ? (
              /* Curious-mobile takeover OR /navigate: bare Outlet, no container
               padding, no banners/Breadcrumb/PhaseContextBanner. CuriousMobileBoard
               is a full-bleed standalone screen that supplies all of its own chrome;
               /navigate's force-cluster canvas needs the same bare content slot but
               keeps the rail/top-bar chrome around it (isFullBleedContentRoute is
               deliberately NOT part of isCuriousMobileTakeover, which also suppresses
               that chrome — see its definition above). `id="main-content"` +
               `role="main"` are kept so the skip-link and the page's main landmark
               still resolve. `h-full` is required, not cosmetic — without it
               this div has no defined height (its own parent, the scroll
               container, is a plain block box, not flex), so a `h-full` child
               like ForceClusterView's canvas wrapper has nothing to inherit
               from and collapses to its content's natural height instead of
               filling the viewport (found via real browser verification,
               2026-08-28). The first-visit strip sits above the content in
               a column, and the content takes the rest (`min-h-0 flex-1`),
               so the canvas never grows past the viewport and the strip
               covers nothing; once it is acknowledged the content fills
               the same height as before. */
              <main ref={mainRef} id="main-content" className="flex h-full flex-col">
                <DisclaimerModal />
                <div className="min-h-0 flex-1">
                  <React.Suspense
                    fallback={
                      <div className="flex min-h-[200px] h-[50dvh] w-full items-center justify-center">
                        <div className="flex flex-col items-center gap-4">
                          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                          {/* The spinner ring keeps `animate-spin` — purely decorative
                          motion, doesn't affect legibility. "Loading..." lost its
                          opacity-pulse animation (2026-08-02): pulsing a word's OPACITY
                          means it is, by construction, below full contrast for
                          part of every cycle — axe caught it on the CI runner at
                          ratios as low as 2.26:1, and a sighted low-vision reader
                          hits the identical dip in real use, not just in CI. */}
                          <p className="text-muted-foreground">Loading...</p>
                        </div>
                      </div>
                    }
                  >
                    <Outlet />
                  </React.Suspense>
                </div>
              </main>
            ) : isMobileShell && isMobileFirstRun ? (
              /* Mobile first run — the "Who's asking?" role picker renders as
               normal in-flow content here, inside the same header/content/
               bottom-nav column every other mobile screen uses, rather than
               a fixed full-viewport overlay. The earlier fixed-overlay
               version visually covered the header and bottom nav even once
               they were made to render during first run (see the comment on
               MobileHeader above) — real gap the user found directly. */
              <main ref={mainRef} id="main-content">
                <React.Suspense fallback={null}>
                  <MobileRoleSelection variant="firstRun" />
                </React.Suspense>
                {/* The disclaimer sits BELOW the role choices here, in flow — the
                  fixed bottom banner covered them on a phone (UX-17). */}
                <DisclaimerModal />
              </main>
            ) : (
              <>
                {/* Main Content Area */}
                <main
                  ref={mainRef}
                  id="main-content"
                  className={cn(
                    // mobile-ux-layer (2026-08-24 audit R2.1): the `.container`
                    // utility itself carries `px-4 md:px-8` (index.css), so this
                    // element's classes and every Mobile/* screen's own
                    // `px-4 pt-4` were stacking — 32px of side padding on a
                    // 402px viewport (~9% of the width, double the handoff's
                    // specified 16px) plus doubled top padding. Screens already
                    // own their spacing; on mobile this element contributes
                    // none, rather than trimming 19 screen roots individually.
                    !isMobileShell && 'container py-4 px-4 md:py-8 md:px-8'
                  )}
                  role="main"
                >
                  {showMobileRolePrompt && (
                    <React.Suspense fallback={null}>
                      <MobileRolePrompt onPick={() => setMobileRoleSwitchOpen(true)} />
                    </React.Suspense>
                  )}

                  {/* First-visit notice: the slim strip above the page, on every page. */}
                  <DisclaimerModal />

                  {/* Offline mode info banner */}

                  {/* One-time legacy-Executive notice (2026-09-07 split) — see
                    the component's own doc comment for the acknowledgement
                    rule. Renders in both desktop and mobile (this branch
                    covers both, excluding only the curious-mobile takeover
                    and full-bleed routes, neither of which executive uses). */}
                  <ExecutiveGrcSplitNotice />

                  {/* Migration planning workflow progress banner */}
                  <WorkflowBanner />

                  {/* Preview mode banner — curious persona browsing advanced routes.
                    Prefix-matched, not exact (2026-09-03): ALWAYS_VISIBLE_PATHS and
                    PERSONA_NAV_PATHS list top-level routes like '/playground' or
                    '/learn', but a visitor following a specific home-board CTA lands
                    on a sub-path ('/playground/tls-simulator', '/learn/tls-basics').
                    Exact-match treated every one of those as "not nav-listed" and
                    showed a locked-preview banner over a page the rail already
                    offers this persona — the opposite of what "none of it locked"
                    promises on the boards that link there. 'suggestion', not the
                    default 'gated': nothing this reaches is actually locked for
                    curious, so the banner should read as an offer, not a wall. */}
                  {selectedPersona === 'curious' &&
                    viewAccess === 'preview' &&
                    !isPersonaVisiblePath(location.pathname, ALWAYS_VISIBLE_PATHS) &&
                    !isPersonaVisiblePath(location.pathname, PERSONA_NAV_PATHS.curious ?? []) && (
                      <PreviewBanner variant="suggestion" />
                    )}

                  {/* Suspense boundary for route-level code splitting */}
                  <React.Suspense
                    fallback={
                      <div className="flex min-h-[200px] h-[50dvh] w-full items-center justify-center">
                        <div className="flex flex-col items-center gap-4">
                          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                          <p className="text-muted-foreground">Loading...</p>
                        </div>
                      </div>
                    }
                  >
                    {/* No entrance fade or slide (no decorative motion): a page that fades in is
                      read at low contrast for its first 300 ms, and axe measured it so. The key
                      still remounts the page on each route. */}
                    <div key={location.pathname} className="lg:flex lg:items-start lg:gap-6">
                      <div className="min-w-0 lg:flex-1">
                        {/* Breadcrumb removed (2026-08-01 follow-up: "remove also on
                          each page the paths before page title") — redundant with
                          the rail's own FOR YOU/Workflow/Practice/Reference
                          structure now that it leads with real navigation. */}
                        {/* "You're viewing Phase X" banner — shows when a ?phase= param is
                          present (e.g. a deep link); self-skips Assess/Report/Command Center. */}
                        <PhaseContextBanner />
                        {/* After a role switch: "Now viewing as ..." with Undo (renders nothing otherwise). */}
                        <RoleSwitchNotice />
                        <Outlet />
                        {/* Round 9, wave 1.1 / 1.2 — related content and the declared exit for routed pages. */}
                        <RoutePageExercise mobile={isMobileShell} />
                        <RouteRelated mobile={isMobileShell} />
                        <RouteNextStep mobile={isMobileShell} />
                        {pageDataSource && (
                          <DataSourceLine
                            name={pageDataSource.name}
                            updated={pageDataSource.updated}
                            className="mt-8 rounded-[4px] max-md:px-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                          />
                        )}
                      </div>
                    </div>
                  </React.Suspense>
                </main>

                {/* Footer */}
                <footer className="border-t border-border mt-12 py-8 text-center text-muted-foreground text-sm px-4 print:hidden safe-bottom">
                  <p>
                    © {COPYRIGHT_YEAR} PQC Today. Data sourced from the public internet resources.{' '}
                    <Link to="/terms" className="underline hover:text-foreground transition-colors">
                      Terms of Service
                    </Link>
                    {' · '}
                    <Link
                      to="/editorial-independence"
                      className="underline hover:text-foreground transition-colors"
                    >
                      Editorial Independence
                    </Link>
                    {' · '}
                    <Link
                      to="/sponsor"
                      className="underline hover:text-foreground transition-colors"
                    >
                      Sponsor
                    </Link>
                    {' · '}
                    <a
                      href={sourceCodeUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="footer-source-link"
                      title={
                        BUILD_COMMIT
                          ? `Source code of this version (commit ${shortCommit()})`
                          : 'Source code repository'
                      }
                      className="underline hover:text-foreground transition-colors"
                    >
                      Source code
                    </a>
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Content may be inaccurate. Please verify information independently. Report
                    inaccuracies in{' '}
                    <a
                      href="https://github.com/pqctoday-org/pqctoday-hub/discussions"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-foreground transition-colors"
                    >
                      GitHub Discussions
                    </a>
                    .
                  </p>
                </footer>
              </>
            )}

            {/* Offline connectivity toast + monitor */}

            {/* What's New is no pop-up any more: Home's "Updated to …" line links to /changelog. */}

            {/* R-Restraint (Q2): pop-up achievement and phase-completion toasts are retired;
              badges and path progress stay in place, and steps report inline via CompletionLine. */}
            {/* First-visit Guided Tour */}
            <GuidedTour />
          </div>
        </div>
      </div>

      {/* The floating assistant FAB was removed from the main layout on
          2026-08-02. Both of its functions now have real top-bar entries —
          "Ask" (chat) and "Journey" (history) — so it was a third control for
          state the top bar already exposes, and a large one: a 96px animated
          GIF pinned over page content at every breakpoint. It also carried the
          "Need Help?" bubble whose 10 s opacity keyframe made automated
          contrast checks non-deterministic.
          It is deliberately KEPT in EmbedLayout: embeds render no top bar, so
          there the FAB is the only way to reach the assistant at all. */}
      <React.Suspense fallback={null}>{isPanelOpen && <RightPanel />}</React.Suspense>

      {/* Workshop overlay primitives (Spotlight / Callout / CaptionBar) — shared by Workshop Mode + Video Mode */}
      <React.Suspense fallback={null}>
        <WorkshopOverlayHost />
      </React.Suspense>
      {/* Video Mode driver — RAF cue scheduler + bottom control bar */}
      <React.Suspense fallback={null}>
        <VideoOverlay />
      </React.Suspense>

      {/* Command palette — ⌘K search */}
      <CommandPalette isOpen={paletteOpen} onClose={closePalette} />
    </div>
  )
}
