// SPDX-License-Identifier: AGPL-3.0-only
import { PythonWorkbenchLink } from '@/components/ui/PythonWorkbenchLink'
import { cn } from '@/lib/utils'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { playgroundReturnState, usePlaygroundCatalogState } from '@/hooks/usePlaygroundCatalogState'
import {
  CardGrid,
  Chip,
  FacetPill,
  FilterRow,
  HowItRunsChip,
  PageHeader,
  RoleButton,
  roleButtonClass,
  verbLabel,
} from '@/components/grammar'
import { playgroundToolMeta } from '@/components/Playground/toolFrame/toolMeta'
import {
  WORKSHOP_TOOLS,
  SANDBOX_TOOL_COUNT,
  CATEGORIES,
  type WorkshopTool,
  type ToolDifficulty,
} from '@/components/Playground/workshopRegistry'
import { PERSONA_CHIP_LABEL, roleLabel } from '@/components/Playground/cryptoLabMeta'
import { expandSearchQuery } from '@/components/Playground/cryptoLabTaxonomy'
import {
  useDeviceCapabilities,
  toolFitness,
  unmetRequirements,
  REQUIREMENT_LABELS,
} from '@/hooks/useDeviceCapabilities'
import { MODULE_CATALOG } from '@/components/PKILearning/moduleData'
import { moduleIdFromToolLink } from '@/data/moduleToolLinks'
import { useBookmarkStore } from '@/store/useBookmarkStore'
import { usePersonaStore } from '@/store/usePersonaStore'
import { playgroundJourneyFor } from '@/data/playgroundRoleJourneys'
import { evidenceForTool } from '@/components/Playground/toolEvidence'
import { MobileSheet } from '../primitives/Sheet'

// Tools whose own real UI does not distill to a phone screen — dropped from
// the mobile catalogue entirely rather than linked to a broken experience
// (per audit, 2026-08-24):
// - vpn-sim: its IKEv2 handshake diagram is a `min-w-[480px]` grid; the
//   component's own comment already says it scrolls below ~480px.
// - mls-group-messaging: its TreeKEM ratchet-tree visual is a raw
//   `<svg width={720}>` — squeezed off-screen at phone width, not reflowed.
// - openssl-studio: the tool's own code already carries an `lg:hidden`
//   banner reading "Best experienced on desktop — scroll down for terminal
//   and file manager" — a first-party admission the 3-in-1 command-builder/
//   file-manager/terminal workspace isn't a real mobile experience, even
//   though it technically stacks.
export const DROPPED_TOOL_IDS = new Set(['vpn-sim', 'mls-group-messaging', 'openssl-studio'])

// The hand-authored tools, minus the Docker-backed sandbox scenarios
// workshopRegistry.tsx appends (cut from mobile entirely per user
// decision, 2026-08-24 — no sandbox-runtime UI here) and minus the 3 dropped
// above. Mirrors WorkshopToolsTab.tsx's own `MOBILE_TOOLS` derivation (not
// exported there, so re-derived here from the same real WORKSHOP_TOOLS).
const MOBILE_TOOLS: WorkshopTool[] = WORKSHOP_TOOLS.filter(
  (t) => !t.sandbox && !DROPPED_TOOL_IDS.has(t.id)
)

type DifficultyValue = 'All' | ToolDifficulty
const DIFFICULTY_CHIPS: { value: DifficultyValue; label: string }[] = [
  { value: 'All', label: 'All' },
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
]

const DIFFICULTY_LABEL: Record<ToolDifficulty, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
}

/**
 * Mobile Playground (Phase 9 — Practice set).
 * Source: workshopRegistry.tsx, cryptoLabMeta.ts, cryptoLabTaxonomy.ts,
 * useDeviceCapabilities.ts — the same real registry, category metadata,
 * search-synonym expansion and device-capability gate every desktop
 * Playground surface reads, not re-derived.
 *
 * The phone shows the 34 hand-authored tools only (sandbox scenarios need a desktop Docker
 * runtime), minus the 3 whose own screen does not fit a phone (DROPPED_TOOL_IDS above). A tool
 * card opens a detail sheet; "Try it" opens the real, unmodified `/playground/:id` route
 * (PlaygroundToolRoute.tsx), so this screen is the catalogue layer, not a second copy of a tool.
 *
 * The page composes the grammar's parts: the page header (A), the filter row (E), facet pills
 * and a card grid (block 6) whose cards carry the Difficulty and How it runs chips.
 */
export function MobilePlaygroundView() {
  const { params: searchParams, setFilter } = usePlaygroundCatalogState()
  const search = searchParams.get('q') ?? ''
  // A shared /playground?cat=<category> link opens on that category here too,
  // matching the desktop catalog (which keeps ?cat= in the URL).
  const category = CATEGORIES.find((value) => value === searchParams.get('cat')) ?? null
  const difficulty =
    DIFFICULTY_CHIPS.find(({ value }) => value === searchParams.get('difficulty'))?.value ?? 'All'
  const runsHereOnly = searchParams.get('runs') !== '0'
  const [selected, setSelected] = useState<WorkshopTool | null>(null)

  const caps = useDeviceCapabilities()
  const myPlaygroundTools = useBookmarkStore((s) => s.myPlaygroundTools)
  const role = usePersonaStore((s) => s.selectedPersona)
  const roleJourney = role ? playgroundJourneyFor(role) : null

  // Mirrors desktop's Overview "Start here" pool (PlaygroundWorkshop.tsx,
  // playground.md Phase 9.2 acceptance) — role-matched tools, or beginner
  // difficulty when no role is set. Only shown in the default browse state:
  // once a visitor narrows via category, difficulty or search, they've already
  // found their own starting point.
  const startHere = useMemo(() => {
    if (category || difficulty !== 'All' || search.trim()) return []
    const runnable = MOBILE_TOOLS.filter((t) => toolFitness(t.requires, caps) === 'runs')
    if (roleJourney) {
      return roleJourney.toolIds.flatMap((id) => {
        const tool = runnable.find((candidate) => candidate.id === id)
        return tool ? [tool] : []
      })
    }
    return runnable.filter((t) => t.difficulty === 'beginner').slice(0, 3)
  }, [roleJourney, category, difficulty, search, caps])

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const t of MOBILE_TOOLS) counts.set(t.category, (counts.get(t.category) ?? 0) + 1)
    return counts
  }, [])

  const filtered = useMemo(() => {
    let tools = MOBILE_TOOLS
    if (category) tools = tools.filter((t) => t.category === category)
    if (difficulty !== 'All') tools = tools.filter((t) => t.difficulty === difficulty)
    if (runsHereOnly) tools = tools.filter((t) => toolFitness(t.requires, caps) === 'runs')
    const q = search.trim().toLowerCase()
    if (q) {
      const queries = expandSearchQuery(q)
      const hit = (hay: string) => queries.some((term) => hay.includes(term))
      tools = tools.filter(
        (t) =>
          hit(t.name.toLowerCase()) ||
          hit(t.description.toLowerCase()) ||
          t.algorithms.some((a) => hit(a.toLowerCase())) ||
          t.keywords.some((k) => hit(k)) ||
          hit(t.category.toLowerCase())
      )
    }
    return tools
  }, [category, difficulty, runsHereOnly, caps, search])

  const gatedCount = useMemo(() => MOBILE_TOOLS.filter((t) => t.requires.length > 0).length, [])

  const toCard = (tool: WorkshopTool) => {
    const unmet = tool.requires.length > 0 ? unmetRequirements(tool.requires, caps) : []
    const howItRuns = playgroundToolMeta(tool.id)?.howItRuns
    return {
      id: tool.id,
      title: tool.name,
      dataAttrs: { 'data-playground-result': tool.id } as const,
      chips: (
        <div className="flex flex-wrap items-center gap-1.5">
          <Chip family="category" word={DIFFICULTY_LABEL[tool.difficulty]} />
          {howItRuns && <HowItRunsChip word={howItRuns} />}
          {unmet.length > 0 && (
            <span title={`Needs ${unmet.map((r) => REQUIREMENT_LABELS[r]).join(' and ')}`}>
              <Chip family="category" word="Needs a desktop" />
            </span>
          )}
          {myPlaygroundTools.includes(tool.id) && <Chip family="category" word="Saved" />}
        </div>
      ),
      body: tool.description,
      action: {
        label: verbLabel('open'),
        ariaLabel: `${verbLabel('open')} ${tool.name}`,
        onClick: () => setSelected(tool),
        dataAttrs: { 'data-playground-open': '' } as const,
      },
    }
  }

  const activeFilterWords = [
    search.trim() ? `Search: “${search.trim()}”` : null,
    category ? `Category: ${category}` : null,
    difficulty !== 'All' ? `Difficulty: ${DIFFICULTY_LABEL[difficulty]}` : null,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <div className="flex flex-col gap-4 px-4 pb-4 pt-4">
      <div>
        <PythonWorkbenchLink />
        <PageHeader
          title="Playground"
          titleClassName="page-title"
          count={{ value: MOBILE_TOOLS.length, unit: 'tools' }}
        />
      </div>

      {startHere.length > 0 && (
        <div className="flex flex-col gap-2">
          <CardGrid
            title={role ? `Recommended for ${roleLabel(role)}` : 'Good places to start'}
            columns={1}
            cards={startHere.map(toCard)}
          />
          {roleJourney && (
            <div className="flex flex-col gap-2">
              <p className="type-small text-muted-foreground">{roleJourney.rationale}</p>
              <Link to={roleJourney.learnTo} className={roleButtonClass('quiet')}>
                Continue in Learn →
              </Link>
            </div>
          )}
        </div>
      )}

      <FilterRow
        facetKey="cat"
        facets={CATEGORIES.map((cat) => ({
          slug: cat,
          label: cat,
          count: categoryCounts.get(cat) ?? 0,
        }))}
        value={category}
        onFacetChange={(next) => setFilter('cat', next)}
        search={{
          value: search,
          onChange: (value) => setFilter('q', value),
          label: 'Search tools',
          dataAttrs: { 'data-playground-search': '' },
        }}
      />

      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Filter by difficulty" className="flex flex-wrap gap-2">
          {DIFFICULTY_CHIPS.map((chip) => (
            <FacetPill
              key={chip.value}
              label={chip.label}
              pressed={difficulty === chip.value}
              onToggle={() => setFilter('difficulty', chip.value === 'All' ? null : chip.value)}
            />
          ))}
        </div>
        {gatedCount > 0 && (
          <FacetPill
            label="Runs on this device"
            pressed={runsHereOnly}
            onToggle={() => setFilter('runs', runsHereOnly ? '0' : '1')}
          />
        )}
      </div>

      <div data-testid="playground-tools-grid">
        <CardGrid
          title="Playground tools"
          hideTitle
          columns={1}
          cards={filtered.map(toCard)}
          emptyThing="tools"
          activeFilter={activeFilterWords}
          onClearFilters={
            search.trim() || category || difficulty !== 'All'
              ? () => {
                  setFilter('q', null)
                  setFilter('cat', null)
                  setFilter('difficulty', null)
                }
              : undefined
          }
        />
      </div>

      <p className="type-small border-t border-border pt-3 text-muted-foreground">
        The Overview landing, command palette, "My tools" pane, and the {SANDBOX_TOOL_COUNT}{' '}
        Docker-backed sandbox scenarios are on a laptop. A VPN handshake diagram, a group-messaging
        key-tree visual, and OpenSSL Studio&apos;s full terminal + file-manager workspace need a
        wider screen — open those on a laptop too.
      </p>

      <MobileSheet
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.name}
        large
        shareUrl={selected ? `/playground/${encodeURIComponent(selected.id)}` : undefined}
        testId="playground-tool-detail-sheet"
      >
        {selected && (
          <ToolDetailSheetBody tool={selected} caps={caps} catalogueParams={searchParams} />
        )}
      </MobileSheet>
    </div>
  )
}

function ToolDetailSheetBody({
  tool,
  caps,
  catalogueParams,
}: {
  tool: WorkshopTool
  caps: ReturnType<typeof useDeviceCapabilities>
  catalogueParams: URLSearchParams
}) {
  const myPlaygroundTools = useBookmarkStore((s) => s.myPlaygroundTools)
  const toggleBookmark = useBookmarkStore((s) => s.toggleMyPlaygroundTool)
  const bookmarked = myPlaygroundTools.includes(tool.id)
  const unmet = tool.requires.length > 0 ? unmetRequirements(tool.requires, caps) : []
  const howItRuns = playgroundToolMeta(tool.id)?.howItRuns
  const summary = evidenceForTool(tool.id)?.summary
  const relatedModuleId = moduleIdFromToolLink(tool.moduleLink)
  // eslint-disable-next-line security/detect-object-injection -- relatedModuleId is derived from the tool's own registry-declared moduleLink, not user input
  const relatedModuleTitle = relatedModuleId ? MODULE_CATALOG[relatedModuleId]?.title : undefined

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <Chip family="category" word={DIFFICULTY_LABEL[tool.difficulty]} />
        {howItRuns && <HowItRunsChip word={howItRuns} />}
        <Chip family="category" word={tool.category} />
      </div>
      <p className="type-body">{tool.description}</p>
      {summary && <p className="type-small text-muted-foreground">{summary}</p>}

      <p className="type-eyebrow">Algorithms</p>
      <div className="flex flex-wrap gap-1.5">
        {tool.algorithms.map((a) => (
          <Chip key={a} family="category" word={a} />
        ))}
      </div>

      {relatedModuleId && relatedModuleTitle && (
        <Link to={tool.moduleLink} className={roleButtonClass('secondary')}>
          Related module: {relatedModuleTitle}
        </Link>
      )}

      {tool.recommendedPersonas.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <p className="type-eyebrow">Recommended for</p>
          <div className="flex flex-wrap gap-1.5">
            {tool.recommendedPersonas.map((p) => (
              // eslint-disable-next-line security/detect-object-injection -- p is a PersonaId union key
              <Chip key={p} family="category" word={PERSONA_CHIP_LABEL[p]} />
            ))}
          </div>
        </div>
      )}

      {unmet.length > 0 && (
        <p className="type-small text-muted-foreground">
          <span className="font-semibold text-foreground">
            This tool will not run on this device.
          </span>{' '}
          It needs {unmet.map((r) => REQUIREMENT_LABELS[r]).join(' and ')}.
        </p>
      )}

      <div className="flex gap-2.5">
        {/* Demoted when this device can't run it: a full-weight primary directly under a "will not
            run on this device" line would invite a click that cannot work. */}
        <Link
          to={`/playground/${tool.id}`}
          state={playgroundReturnState(catalogueParams, tool.id)}
          aria-label={`${verbLabel('tryIt')}: ${tool.name}`}
          className={cn('flex-1', roleButtonClass(unmet.length > 0 ? 'secondary' : 'primary'))}
        >
          {verbLabel('tryIt')}
        </Link>
        <RoleButton
          onClick={() => toggleBookmark(tool.id)}
          aria-pressed={bookmarked}
          emphasis="secondary"
        >
          {bookmarked ? 'Saved' : verbLabel('save')}
        </RoleButton>
      </div>
    </div>
  )
}
