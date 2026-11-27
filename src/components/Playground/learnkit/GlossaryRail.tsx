// SPDX-License-Identifier: AGPL-3.0-only
//
// GlossaryRail — persistent, collapsible right column shared by every sub-tab
// of a playground's learn hub (mounted once via GlossaryContext). Search + a
// "now viewing" pinned card (set by any `Term` hover/focus anywhere on the
// page) + three alphabetical sections: Wire/API format, Protocol concepts,
// Post-quantum concepts. Content comes from the active `GlossaryData`.
import { useMemo, useState, type ReactNode } from 'react'
import { ChevronDown, PanelRight, PanelRightClose, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Expander } from '@/components/grammar'
import { cn } from '@/lib/utils'
import { useGlossary } from './GlossaryContext'

interface RailEntry {
  key: string
  label: string
  def: string
  hex?: string
}

const byLabel = (a: RailEntry, b: RailEntry) => a.label.localeCompare(b.label)

function EntryList({ entries }: { entries: RailEntry[] }) {
  return (
    <ul className="mt-1 space-y-1.5">
      {entries.map((e) => (
        <li key={e.key} className="text-[11.5px] leading-snug">
          <span className="font-semibold text-foreground">{e.label}</span>
          {e.hex && (
            <span className="ml-1 font-mono text-[10px] text-muted-foreground">{e.hex}</span>
          )}
          <span className="ml-1 text-muted-foreground">{e.def}</span>
        </li>
      ))}
    </ul>
  )
}

function GlossarySection({ title, entries }: { title: string; entries: RailEntry[] }) {
  const [open, setOpen] = useState(true)
  if (entries.length === 0) return null
  return (
    <div className="mt-3 border-t border-border pt-2">
      <Button
        variant="ghost"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex h-auto w-full items-center justify-between p-1"
      >
        <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
          {title} ({entries.length})
        </span>
        <ChevronDown
          size={12}
          className={cn('text-muted-foreground transition-transform', !open && '-rotate-90')}
        />
      </Button>
      {open && <EntryList entries={entries} />}
    </div>
  )
}

export interface GlossaryRailProps {
  /**
   * `rail` (the default) is the sticky column with its own card. `panel` is the side panel of a
   * framed tool: no card of its own, the three sections as closed rows ("Commands & flags (85)"),
   * the search field once a section is open.
   */
  variant?: 'rail' | 'panel'
  /** Panel only: more closed rows after the glossary sections (the tool's files). */
  extraSections?: ReactNode
}

export function GlossaryRail({ variant = 'rail', extraSections }: GlossaryRailProps = {}) {
  const { activeKey, collapsed, setCollapsed, data } = useGlossary()
  const [query, setQuery] = useState('')
  const [openRows, setOpenRows] = useState<Record<string, boolean>>({})

  const wireEntries: RailEntry[] = useMemo(
    () =>
      [
        ...Object.entries(data.tagGlossary).map(([name, e]) => ({
          key: name,
          label: name,
          def: e.def,
          hex: e.hex,
        })),
        ...data.terms
          .filter((t) => t.cat === 'wire')
          .map((t) => ({ key: t.id, label: t.label, def: t.def })),
      ].sort(byLabel),
    [data]
  )
  const protocolEntries: RailEntry[] = useMemo(
    () =>
      data.terms
        .filter((t) => t.cat === 'protocol')
        .map((t) => ({ key: t.id, label: t.label, def: t.def }))
        .sort(byLabel),
    [data]
  )
  const pqcEntries: RailEntry[] = useMemo(
    () =>
      data.terms
        .filter((t) => t.cat === 'pqc')
        .map((t) => ({ key: t.id, label: t.label, def: t.def }))
        .sort(byLabel),
    [data]
  )

  const q = query.trim().toLowerCase()
  const filter = (entries: RailEntry[]) =>
    q
      ? entries.filter((e) => e.label.toLowerCase().includes(q) || e.def.toLowerCase().includes(q))
      : entries

  const pinnedDef = activeKey ? data.lookupDef(activeKey) : undefined
  const pinnedEntry = useMemo(() => {
    if (!activeKey || !pinnedDef) return undefined
    // eslint-disable-next-line security/detect-object-injection -- read-only lookup against this module's own fixed glossary catalog, never used to write; `activeKey` is always a wire tag name or terms id, never raw user input.
    const hex = data.tagGlossary[activeKey]?.hex
    const label = data.terms.find((t) => t.id === activeKey)?.label ?? activeKey
    return { label, hex, def: pinnedDef }
  }, [activeKey, pinnedDef, data])

  if (variant === 'panel') {
    const sections = [
      {
        id: 'wire',
        title: data.sectionTitles?.wire ?? 'Wire format',
        entries: filter(wireEntries),
        all: wireEntries,
      },
      {
        id: 'protocol',
        title: data.sectionTitles?.protocol ?? 'Protocol concepts',
        entries: filter(protocolEntries),
        all: protocolEntries,
      },
      {
        id: 'pqc',
        title: data.sectionTitles?.pqc ?? 'Post-quantum concepts',
        entries: filter(pqcEntries),
        all: pqcEntries,
      },
    ]
    return (
      <div data-glossary-panel className="flex flex-col">
        {/* The search sits at the top of the panel; typing opens the rows that match. */}
        {sections.some((x) => x.all.length > 0) && (
          <div className="relative mb-1">
            <Search
              size={12}
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search glossary…"
              aria-label="Search glossary"
              className="h-8 pl-7 text-xs"
            />
          </div>
        )}
        {pinnedEntry && (
          <div className="mb-1 rounded-lg border border-primary/30 bg-primary/5 p-2.5">
            <p className="text-[9px] font-bold uppercase tracking-wide text-primary">Now viewing</p>
            <p className="mt-0.5 text-[12.5px] font-semibold text-foreground">
              {pinnedEntry.label}
              {pinnedEntry.hex && (
                <span className="ml-1.5 font-mono text-[10px] font-normal text-muted-foreground">
                  {pinnedEntry.hex}
                </span>
              )}
            </p>
            <p className="mt-1 text-[11.5px] leading-snug text-muted-foreground">
              {pinnedEntry.def}
            </p>
          </div>
        )}
        {sections.map((x) =>
          x.all.length === 0 ? null : (
            <Expander
              key={x.id}
              title={`${x.title} (${x.all.length})`}
              open={!!openRows[x.id] || (q !== '' && x.entries.length > 0)}
              onOpenChange={(o) => setOpenRows((prev) => ({ ...prev, [x.id]: o }))}
            >
              {x.entries.length > 0 && <EntryList entries={x.entries} />}
            </Expander>
          )
        )}
        {extraSections}
      </div>
    )
  }

  if (collapsed) {
    return (
      <div className="sticky top-0 shrink-0">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setCollapsed(false)}
          aria-label="Expand glossary"
          className="h-auto p-2"
        >
          <PanelRight size={16} className="text-muted-foreground" />
        </Button>
      </div>
    )
  }

  return (
    <aside className="sticky top-0 max-h-[calc(100vh-2rem)] w-[300px] shrink-0 overflow-y-auto rounded-xl border border-border bg-card p-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-bold uppercase tracking-wide text-foreground">Glossary</h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setCollapsed(true)}
          aria-label="Collapse glossary"
          className="h-auto p-1"
        >
          <PanelRightClose size={14} className="text-muted-foreground" />
        </Button>
      </div>

      <div className="relative mt-2">
        <Search
          size={12}
          className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search glossary…"
          className="h-8 pl-7 text-xs"
        />
      </div>

      {pinnedEntry && (
        <div className="mt-3 rounded-lg border border-primary/30 bg-primary/5 p-2.5">
          <p className="text-[9px] font-bold uppercase tracking-wide text-primary">Now viewing</p>
          <p className="mt-0.5 text-[12.5px] font-semibold text-foreground">
            {pinnedEntry.label}
            {pinnedEntry.hex && (
              <span className="ml-1.5 font-mono text-[10px] font-normal text-muted-foreground">
                {pinnedEntry.hex}
              </span>
            )}
          </p>
          <p className="mt-1 text-[11.5px] leading-snug text-muted-foreground">{pinnedEntry.def}</p>
        </div>
      )}

      <GlossarySection
        title={data.sectionTitles?.wire ?? 'Wire format'}
        entries={filter(wireEntries)}
      />
      <GlossarySection
        title={data.sectionTitles?.protocol ?? 'Protocol concepts'}
        entries={filter(protocolEntries)}
      />
      <GlossarySection
        title={data.sectionTitles?.pqc ?? 'Post-quantum concepts'}
        entries={filter(pqcEntries)}
      />
    </aside>
  )
}
