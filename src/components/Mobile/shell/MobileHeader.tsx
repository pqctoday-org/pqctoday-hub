// SPDX-License-Identifier: AGPL-3.0-only
import { useLocation, useNavigate } from 'react-router'
import { ChevronLeft, Search, User, MoreHorizontal, BookText, MessageCircle } from 'lucide-react'
import type { PersonaId } from '@/data/learningPersonas'
import { PERSONAS } from '@/data/learningPersonas'
import { NAV_PATH_LABELS } from '@/data/personaConfig'
import { Button } from '@/components/ui/button'
import { ShareButton } from '@/components/ui/ShareButton'
import { useRightPanelStore } from '@/store/useRightPanelStore'
import { usePageActionsStore } from '@/store/usePageActionsStore'
import { useCommandPaletteStore } from '@/store/useCommandPaletteStore'
import { ROUTE_SHARE } from '@/data/routePageMeta'
import { FOR_YOU_GROUP_LABELS } from '@/components/Layout/railNav'
import { cn } from '@/lib/utils'
import { mobileIconButton, mobileRolePill } from '../mobileTokens'
import { pageIdForMobileRoute } from './getMobilePageActions'
import { mobileGroupIdForPath } from './mobileNavGroups'
import { useMobileWhatsNewStatus } from './mobileWhatsNew'
import { MobileBadge } from '../primitives/Badge'
import { BrandLogo } from '@/components/brand/BrandLogo'

const EXTRA_MOBILE_ROUTE_LABELS: Record<string, string> = {
  '/changelog': 'Changelog',
  '/faq': 'FAQ',
  '/terms': 'Terms',
  '/editorial-independence': 'Editorial Independence',
  '/sponsor': 'Sponsor',
}

const ALL_MOBILE_ROUTE_LABELS: Record<string, string> = {
  ...NAV_PATH_LABELS,
  ...EXTRA_MOBILE_ROUTE_LABELS,
}

// Longest prefix first so `/business/tools/*` matches "Business Tools" before `/business`.
const SORTED_MOBILE_ROUTE_PREFIXES = Object.keys(ALL_MOBILE_ROUTE_LABELS)
  .filter((p) => p !== '/')
  .sort((a, b) => b.length - a.length)

/**
 * Resolve the section title shown in the mobile header for exact routes and deep sub-routes
 * (e.g. `/learn/pqc-101` → "Learn", `/business/tools/roi` → "Business Tools",
 * `/playground/tls-simulator` → "Playground"). Returns `undefined` for `/` and unknown paths.
 */
export function mobileHeaderTitleForPath(pathname: string): string | undefined {
  const normalized =
    pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname
  if (normalized === '/') return undefined
  if (Object.prototype.hasOwnProperty.call(ALL_MOBILE_ROUTE_LABELS, normalized)) {
    // eslint-disable-next-line security/detect-object-injection -- guarded by hasOwnProperty on static map
    return ALL_MOBILE_ROUTE_LABELS[normalized]
  }
  for (const prefix of SORTED_MOBILE_ROUTE_PREFIXES) {
    if (normalized.startsWith(`${prefix}/`)) {
      // eslint-disable-next-line security/detect-object-injection -- prefix comes from static map keys
      return ALL_MOBILE_ROUTE_LABELS[prefix]
    }
  }
  return undefined
}

export interface MobileHeaderProps {
  persona: PersonaId | null
  onOpenPageActions: () => void
  onOpenRoleSwitch: () => void
}

/**
 * Home and Page header variants in one component (handoff "Header").
 * Controls, in order: Search · Share · Guide · role pill · ⋯ — the same
 * four of the desktop top bar's nine controls the handoff promotes, with
 * the rest folded into the ⋯ sheet (MobilePageActionsSheet).
 *
 * The ⋯ button's unread red dot (handoff: "6px red unread dot... when there
 * is unread news") reads useMobileWhatsNewStatus — the same real
 * lastSeenVersion/changelog computation the desktop WhatsNewModal already
 * uses to decide what counts as unseen, not a static/invented indicator.
 */
export function MobileHeader({ persona, onOpenPageActions, onOpenRoleSwitch }: MobileHeaderProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const openPalette = useCommandPaletteStore((s) => s.open)
  const openAssistant = useRightPanelStore((s) => s.open)
  const pageActions = usePageActionsStore((s) => s.current)
  const { hasUnread } = useMobileWhatsNewStatus()
  const openRightPanel = useRightPanelStore((s) => s.open)

  const isHome = location.pathname === '/'
  const pageIdForRoute = pageIdForMobileRoute(location.pathname)
  const shareForRoute = ROUTE_SHARE[location.pathname]
  const title = isHome ? undefined : mobileHeaderTitleForPath(location.pathname)
  const groupId = isHome ? undefined : mobileGroupIdForPath(location.pathname)
  const crumb = groupId ? FOR_YOU_GROUP_LABELS[groupId] : undefined
  // Handoff: "13px person icon plus the SHORT role label" — PERSONAS has no
  // dedicated short-label field, so this derives one from the real label
  // (first word: "Executive / Business Leader" -> "Executive", "GRC / Risk &
  // Compliance" -> "GRC") rather than inventing new copy. First-run smoke
  // test (2026-08-23): the full label alongside Search/
  // Share/Guide/⋯ in one 402px row squeezed the page title down to two
  // characters — this is a real layout fix, not cosmetic polish.
  const fullRoleLabel = persona ? (PERSONAS[persona]?.label ?? 'Everyone') : 'Everyone'
  const roleShortLabel = fullRoleLabel.split(' ')[0]

  return (
    <>
      <header
        role="banner"
        className="sticky top-0 z-nav border-b border-border bg-card px-4 pb-2.5 pt-[max(0.625rem,env(safe-area-inset-top))]"
      >
        <div className="flex items-center gap-2">
          {/* The header title is plain text, not a heading: since Wave A (2026-09-18) every page
              has carried its own level-one heading, and a header heading on top made two on 196
              of 199 pages at 390 px (the home page, the screens and every Learn, Playground and
              Business tool page). Each page names itself with exactly one h1; a phone screen
              that has none must add one (a visually hidden one is fine). */}
          {isHome ? (
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <span className="max-[359px]:hidden">
                <BrandLogo variant="wordmark" size={22} decorative />
              </span>
              <span className="min-[360px]:hidden">
                <BrandLogo variant="emblem" size={24} decorative />
              </span>
              <p
                data-testid="mobile-header-title"
                className="sr-only min-[360px]:sr-only max-[359px]:not-sr-only font-bold text-sm text-foreground"
              >
                PQC Today
              </p>
            </div>
          ) : (
            <>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => navigate(-1)}
                aria-label="Back"
                className="h-touch w-8 shrink-0"
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </Button>
              <div className="min-w-0 flex-1">
                {crumb && (
                  <p className="type-eyebrow truncate font-bold text-muted-foreground">{crumb}</p>
                )}
                <p
                  data-testid="mobile-header-title"
                  className="line-clamp-2 break-words type-stat font-extrabold leading-tight text-foreground max-[359px]:type-body min-[360px]:max-[429px]:type-block-title"
                >
                  {title ?? 'PQC Today'}
                </p>
              </div>
            </>
          )}

          <div className="flex shrink-0 items-center gap-1.5 max-[429px]:gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={openPalette}
              aria-label="Search"
              className={mobileIconButton}
            >
              <Search size={15} aria-hidden="true" />
            </Button>

            <ShareButton
              title={
                pageActions?.shareTitle ??
                shareForRoute?.title ??
                `${title ?? 'PQC Today'} — PQC Today`
              }
              text={pageActions?.shareText ?? shareForRoute?.text}
              url={pageActions?.url}
              variant="icon"
              buttonClassName={cn(mobileIconButton, 'max-[429px]:hidden')}
            />

            {pageIdForRoute && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => openRightPanel('guide')}
                aria-label="Guide"
                className={mobileIconButton}
              >
                <BookText size={15} aria-hidden="true" />
              </Button>
            )}

            <Button
              type="button"
              variant="primary"
              onClick={() => openAssistant('chat')}
              aria-label="Ask the Assistant"
              className={cn(
                'h-9 min-h-[36px] w-auto gap-1 rounded-[6px] px-2.5 text-xs font-semibold',
                // On a narrow phone the word took the page title's room, and a one-word title broke
                // inside the word ("Algorithm / s"). The home page has no title and keeps the word.
                !isHome && 'max-[429px]:w-8 max-[429px]:justify-center max-[429px]:px-0'
              )}
            >
              <MessageCircle size={14} strokeWidth={1.75} aria-hidden="true" />
              <span className={isHome ? undefined : 'max-[429px]:sr-only'}>Assistant</span>
            </Button>

            <Button
              type="button"
              onClick={onOpenRoleSwitch}
              aria-label={`Change role — currently ${fullRoleLabel}`}
              className={cn(
                mobileRolePill,
                // Below 430 px the five controls plus the back button left the page title
                // 25–45 px ("PQ…", "PQC T…"), so the pill drops to its icon, the same width
                // as the other buttons. The role still reads from the aria-label and from
                // the role sheet it opens; the label returns on wider phones.
                'max-[429px]:w-8 max-[429px]:justify-center max-[429px]:px-0'
              )}
            >
              <User size={13} aria-hidden="true" />
              <span className="max-w-[84px] truncate max-[429px]:sr-only">{roleShortLabel}</span>
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onOpenPageActions}
              aria-label={hasUnread ? 'More — unread updates' : 'More'}
              className={cn(mobileIconButton, 'relative')}
            >
              <MoreHorizontal size={15} aria-hidden="true" />
              {hasUnread && <MobileBadge testId="mobile-header-more-unread-dot" />}
            </Button>
          </div>
        </div>
      </header>
    </>
  )
}
