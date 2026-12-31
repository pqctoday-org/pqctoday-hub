// SPDX-License-Identifier: AGPL-3.0-only
import { Link, useNavigate } from 'react-router'
import { usePersonaStore } from '@/store/usePersonaStore'
import { isCuriousReader } from '@/utils/curiousReader'
import { logExploreTileClick, logExploreUnlock } from '@/utils/analytics'
import { PERSONA_RECOMMENDED_PATHS, roleLinkTo } from '@/data/personaConfig'
import { PERSONAS } from '@/data/learningPersonas'
import { TILES, type ExploreTile } from '@/data/exploreTiles'
import { PYTHON_SIGNATURE_EXERCISE_PATH } from '@/data/pythonWorkbench'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { ExploreHeader } from './ExploreRouteLoading'
import { cn } from '@/lib/utils'
import {
  CardGrid,
  ListPage,
  NoticeLine,
  RoleButton,
  type ShapeSection,
  type GridCard,
  roleButtonClass,
  verbLabel,
} from '@/components/grammar'

export function ExploreView({
  simEmbed = false,
  onLeave,
}: {
  /** Rendered inside the simulation. Every tile is another hub page, so each
   *  one says it leaves the simulation instead of pretending to open in place. */
  simEmbed?: boolean
  /** Called before a tile navigates away (the sim marks where to resume). */
  onLeave?: () => void
} = {}) {
  const navigate = useNavigate()
  const phoneGutter = usePhoneGutter(simEmbed)
  const forYou = usePersonaForYou('/explore')
  const { selectedPersona, experienceLevel, viewAccess, setViewAccess } = usePersonaStore()
  const isCurious = isCuriousReader(selectedPersona, experienceLevel)
  const isGated = isCurious && viewAccess !== 'unlocked'
  const showUnlockPrompt = isGated

  // A tile is "recommended" for the current (non-curious) persona when its path
  // appears in that persona's PERSONA_RECOMMENDED_PATHS — the same config that
  // drives "Recommended" badges elsewhere on the site, so this page can't drift
  // from it the way a hand-maintained per-tile list did.
  const isTileRecommended = (tile: ExploreTile) =>
    selectedPersona != null &&
    selectedPersona !== 'curious' &&
    // eslint-disable-next-line security/detect-object-injection
    PERSONA_RECOMMENDED_PATHS[selectedPersona].includes(tile.path)

  // '/learn' is the one tile whose time is a real figure rather than an
  // estimate: every persona carries `essentialsMinutes` for its own essentials
  // track. Quoting the authored 2 minutes next to a page that opens on a
  // several-hour path would be the kind of small dishonesty that costs a
  // reader's trust in every other number on the page.
  const tileMinutes = (tile: ExploreTile): number =>
    tile.path === '/learn' && selectedPersona
      ? // eslint-disable-next-line security/detect-object-injection -- typed PersonaId union
        PERSONAS[selectedPersona].essentialsMinutes
      : tile.firstLookMinutes
  // UX batch 2 (2026-09-19): the number was already honest; the label was not —
  // "~380 min for a first look" read as absurd because a whole essentials track
  // is not a first look. Name what the figure is.
  const tileMinutesLabel = (tile: ExploreTile): string =>
    tile.path === '/learn' && selectedPersona ? 'for your essentials track' : 'for a first look'

  const tileDurationCopy = (tile: ExploreTile): string =>
    tile.path === '/assess'
      ? '~3 min Fast track · ~5 min Full track'
      : `~${tileMinutes(tile)} min ${tileMinutesLabel(tile)}`

  const tasks = [
    ...(!isGated
      ? [{ to: PYTHON_SIGNATURE_EXERCISE_PATH, label: 'Edit and run a Python signature check' }]
      : []),
    { to: '/playground/hybrid-certs', label: 'Compare TLS certificates and key exchange' },
    { to: '/compliance?tab=requirements', label: 'Look up a requirement and its source' },
  ]

  const INTENT_GROUPS: readonly { title: string; aside: string; paths: readonly string[] }[] = [
    {
      title: 'Understand',
      aside: 'Learn the fundamentals, threats, and timelines',
      paths: ['/learn', '/threats', '/timeline'],
    },
    {
      title: 'Plan',
      aside: 'Assess exposure, compliance, migration, and governance',
      paths: ['/assess', '/compliance', '/migrate', '/business'],
    },
    {
      title: 'Investigate',
      aside: 'Compare algorithms, run tools, and check primary sources',
      paths: ['/algorithms', '/playground', '/library'],
    },
  ]

  const cardOf = (tile: ExploreTile): GridCard => {
    const destination = roleLinkTo(
      isGated && tile.gatedPath ? tile.gatedPath : tile.path,
      selectedPersona
    )
    const Icon = tile.icon
    const recommended = isTileRecommended(tile)
    return {
      id: tile.path,
      title: tile.title,
      icon: <Icon size={18} />,
      body: (
        <>
          <p>{tile.description}</p>
          <p className="type-small mt-2 text-muted-foreground">
            {tileDurationCopy(tile)}
            {recommended && (
              <span className="ml-2 font-semibold text-primary">· Recommended for your role</span>
            )}
          </p>
          {simEmbed && (
            <p className="type-small text-muted-foreground">
              opens the full page · leaves the simulation ↗
            </p>
          )}
        </>
      ),
      action: {
        label: verbLabel('open'),
        ariaLabel: `${verbLabel('open')} ${tile.title}`,
        href: destination,
        onNavigate: () => {
          logExploreTileClick(destination)
          onLeave?.()
        },
      },
    }
  }
  const groupedTopics = INTENT_GROUPS.map((group) => ({
    ...group,
    tiles: group.paths
      .map((p) => TILES.find((t) => t.path === p))
      .filter((t): t is ExploreTile => Boolean(t))
      .sort((a, b) => Number(isTileRecommended(b)) - Number(isTileRecommended(a))),
  }))

  // The notice band: inside the simulation it says each topic leaves it; a curious reader who has not
  // unlocked the advanced controls is offered them here (the same text and button as before).
  const notice = simEmbed ? (
    <NoticeLine
      text={
        <span data-testid="explore-sim-note">
          Each area below is its own hub page. Opening one leaves the simulation; your run is saved
          and the simulation offers to resume when you come back.
        </span>
      }
    />
  ) : showUnlockPrompt ? (
    <NoticeLine
      text={<strong>Ready to go deeper?</strong>}
      more={
        <p>
          Every page is already open. This shows the controls simplified for you: the full algorithm
          tables, the Playground&apos;s workbench tabs (engine choice, ACVP and conformance suites,
          KMIP developer tools), and no more simplified-view notices.
        </p>
      }
      actions={
        <RoleButton
          emphasis="primary"
          dense
          onClick={() => {
            logExploreUnlock()
            setViewAccess('unlocked')
          }}
          className="shrink-0"
        >
          Show advanced controls everywhere
        </RoleButton>
      }
    />
  ) : undefined

  const shortcuts = (
    <nav aria-label="Try a specific task" className="flex flex-wrap gap-3">
      {tasks.map((t) => (
        <Link
          key={t.to}
          to={t.to}
          onClick={() => logExploreTileClick(t.to)}
          className={roleButtonClass('secondary')}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  )
  const sections: ShapeSection[] = []
  if (!simEmbed) {
    if (!selectedPersona)
      sections.push({
        id: 'choose-role',
        title: 'Choose your role',
        summary: 'Want a personalized experience?',
        content: (
          <p className="type-small text-muted-foreground">
            Want a personalized experience?{' '}
            <RoleButton emphasis="quiet" onClick={() => navigate('/')}>
              Choose your role on the home page →
            </RoleButton>
          </p>
        ),
      })
  }

  return (
    <div className={cn(phoneGutter, 'pb-24 md:pb-6')}>
      <ListPage
        header={
          simEmbed ? null : (
            <ExploreHeader
              forYou={
                forYou && {
                  ...forYou,
                  content: (
                    <div className="grid gap-3">
                      {forYou.content}
                      <p className="type-block-title">Try a specific task</p>
                      {shortcuts}
                    </div>
                  ),
                }
              }
            />
          )
        }
        notice={notice}
        main={
          <>
            {groupedTopics.map((group) => (
              <CardGrid
                key={group.title}
                title={group.title}
                aside={group.aside}
                cards={group.tiles.map(cardOf)}
              />
            ))}
          </>
        }
        sections={sections}
      />
    </div>
  )
}
