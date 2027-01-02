// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Initial Scoping Assessment — Phase 0 (Executive Mandate) Command Center
 * gap-closer. Captures the rapid first-cut scope the framework's Activity 0.5
 * expects: the top-20 in-scope systems (each triaged by priority tier and
 * ownership), a rough estate-size estimate (optionally itemized by category),
 * and the top 5–10 vendor dependencies. Detailed per-system crypto (protocols,
 * algorithms, precise sensitivity) is deliberately deferred to Discovery / the
 * CBOM Builder — Activity 0.5 is a 2–4 week triage on existing organizational
 * knowledge, not an inventory. Seedable from /migrate; emits a markdown
 * artifact under the Governance zone.
 */
import React, { useMemo, useState } from 'react'
import { ClipboardList, Info } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { ExportableArtifact } from '@/components/PKILearning/common/executive/ExportableArtifact'
import { useModuleStore } from '@/store/useModuleStore'
import { useExecutiveModuleData } from '@/hooks/useExecutiveModuleData'
import { useSavedArtifactInputs } from '@/hooks/useSavedArtifactInputs'
import { PreFilledBanner } from '@/components/BusinessCenter/widgets/PreFilledBanner'
import { ToolStartBar } from '@/components/BusinessCenter/widgets/ToolStartBar'
import { DataTable, Expander, RoleButton, StatTiles, verbLabel } from '@/components/grammar'
import { useRegisterOpen } from '@/components/BusinessCenter/lib/useRegisterOpen'
import { INSTANCES_PER_PRODUCT_ESTIMATE } from '@/data/roleCrosswalk'
import { formatDateStamp } from '@/lib/format'

const MAX_SYSTEMS = 20
const MAX_VENDORS = 10

export type Priority = '—' | 'A' | 'B' | 'C'
export type Ownership = 'Internal' | 'Vendor' | 'Mixed'
const PRIORITIES: Priority[] = ['—', 'A', 'B', 'C']
const OWNERSHIPS: Ownership[] = ['Internal', 'Vendor', 'Mixed']

export interface ScopedSystem {
  name: string
  /** Discovery-priority tier (A/B/C); '—' = not yet triaged. */
  priority: Priority
  ownership: Ownership
  /** Optional "if known" note — protocols / sensitivity / dependents. Discovery + the CBOM fill these in. */
  notes: string
  excluded?: boolean
  dependencies?: string
  protectedData?: string
}

export interface EstateBreakdown {
  tlsEndpoints: string
  certificates: string
  vpnTunnels: string
  hsmKeys: string
  codeSigningPipelines: string
}

export interface ScopingState {
  systems: ScopedSystem[]
  vendors: string[]
  estateInstances: string
  estate: EstateBreakdown
  seeded: boolean
  sample?: boolean
}

const emptyEstate = (): EstateBreakdown => ({
  tlsEndpoints: '',
  certificates: '',
  vpnTunnels: '',
  hsmKeys: '',
  codeSigningPipelines: '',
})

const emptySystem = (): ScopedSystem => ({
  name: '',
  priority: '—',
  ownership: 'Internal',
  notes: '',
})

/** Back-compat: older saved scopes stored systems as plain strings. */
export function normalizeSystem(v: unknown): ScopedSystem {
  if (typeof v === 'string') return { ...emptySystem(), name: v }
  const o = (v ?? {}) as Partial<ScopedSystem>
  return {
    name: o.name ?? '',
    priority: (PRIORITIES.includes(o.priority as Priority) ? o.priority : '—') as Priority,
    ownership: (OWNERSHIPS.includes(o.ownership as Ownership)
      ? o.ownership
      : 'Internal') as Ownership,
    notes: o.notes ?? '',
    ...(o.excluded === true ? { excluded: true } : {}),
    ...(typeof o.dependencies === 'string' ? { dependencies: o.dependencies } : {}),
    ...(typeof o.protectedData === 'string' ? { protectedData: o.protectedData } : {}),
  }
}

export function normalizeState(s: unknown): ScopingState | null {
  if (!s || typeof s !== 'object') return null
  const o = s as Partial<ScopingState> & { systems?: unknown[] }
  if (!Array.isArray(o.systems) || !Array.isArray(o.vendors)) return null
  return {
    systems: o.systems.map(normalizeSystem),
    vendors: o.vendors as string[],
    estateInstances: typeof o.estateInstances === 'string' ? o.estateInstances : '',
    estate: { ...emptyEstate(), ...(o.estate ?? {}) },
    seeded: !!o.seeded,
    ...(o.sample === true ? { sample: true } : {}),
  }
}

export function initialScopingSample(): ScopingState {
  return {
    systems: [
      {
        name: 'Customer-facing TLS gateway',
        priority: 'A',
        ownership: 'Vendor',
        notes: 'External TLS; RSA-2048 / ECDHE',
      },
      {
        name: 'Core transaction database',
        priority: 'B',
        ownership: 'Internal',
        notes: 'Long-lived secrecy data (>10 yr)',
      },
      {
        name: 'Identity & access management',
        priority: 'A',
        ownership: 'Vendor',
        notes: 'Trust anchor; ECDSA P-256',
      },
    ],
    vendors: ['OpenSSL', 'Microsoft', 'F5'],
    estateInstances: '2400',
    estate: {
      tlsEndpoints: '1200',
      certificates: '800',
      vpnTunnels: '150',
      hsmKeys: '200',
      codeSigningPipelines: '50',
    },
    seeded: false,
  }
}

function scopingBoundary(systems: ScopedSystem[]) {
  const named = systems.filter((system) => system.name.trim())
  const included = named.filter((system) => !system.excluded)
  const excluded = named.filter((system) => system.excluded).map((system) => system.name.trim())
  const dependencies = new Map<string, string>()
  const protectedData = new Map<string, string>()
  for (const system of included) {
    for (const dependency of (system.dependencies ?? '').split(',').map((value) => value.trim())) {
      if (dependency && !dependencies.has(dependency.toLowerCase())) {
        dependencies.set(dependency.toLowerCase(), dependency)
      }
    }
    for (const asset of (system.protectedData ?? '').split(',').map((value) => value.trim())) {
      if (asset && !protectedData.has(asset.toLowerCase())) {
        protectedData.set(asset.toLowerCase(), asset)
      }
    }
  }
  return {
    included,
    excluded,
    dependencies: [...dependencies.values()],
    protectedData: [...protectedData.values()],
    conflicts: excluded.filter((name) => dependencies.has(name.toLowerCase())),
  }
}

export function buildMarkdown(s: ScopingState, industry: string): string {
  const lines: string[] = []
  lines.push('# Initial Scoping Assessment')
  lines.push('')
  lines.push('*Phase 0 — Executive Mandate (Activity 0.5). Rapid first-cut estate boundary.*')
  if (s.sample) lines.push('Sample data')
  if (industry && !s.sample) {
    lines.push('')
    lines.push(`Industry context: ${industry}`)
  }
  lines.push('')

  lines.push(`## Top systems in scope (max ${MAX_SYSTEMS})`)
  lines.push('')
  const boundary = scopingBoundary(s.systems)
  const systems = boundary.included
  const esc = (v: string) => v.replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ')
  if (systems.length === 0) {
    lines.push('_No systems listed yet._')
  } else {
    lines.push('| # | System | Priority | Owner | Notes (if known) |')
    lines.push('|---|--------|----------|-------|------------------|')
    systems.forEach((sys, i) =>
      lines.push(
        `| ${i + 1} | ${esc(sys.name.trim())} | ${sys.priority} | ${sys.ownership} | ${esc(sys.notes.trim()) || '—'} |`
      )
    )
  }
  lines.push('')
  lines.push(
    '_Priority tiers (framework Activity 1.0): A = internet-exposed + long-lived secrecy/trust; ' +
      'B = internal Tier-1 with significant data sensitivity; C = everything else. Detailed ' +
      'per-system protocols and algorithms come from Discovery / the CBOM Builder._'
  )
  lines.push('')

  lines.push('## Scope boundaries')
  lines.push('')
  lines.push(`- Excluded systems: ${boundary.excluded.join(', ') || 'None recorded'}`)
  lines.push(
    `- Dependencies of included systems: ${boundary.dependencies.join(', ') || 'None recorded'}`
  )
  lines.push(
    `- Assets of included systems: ${boundary.protectedData.join(', ') || 'None recorded'}`
  )
  if (boundary.conflicts.length > 0) {
    lines.push(
      `- Review required. Included systems still depend on excluded systems: ${boundary.conflicts.join(', ')}`
    )
  }
  lines.push('')
  lines.push(
    'Reconcile the separately entered estate estimates and vendor list after a scope change.'
  )
  lines.push('')

  lines.push('## Estate-size estimate')
  lines.push('')
  lines.push(`- **Estimated cryptographic instances:** ${s.estateInstances.trim() || '_(TBD)_'}`)
  const e = s.estate
  const rows: [string, string][] = [
    ['TLS endpoints', e.tlsEndpoints],
    ['Certificates', e.certificates],
    ['VPN tunnels', e.vpnTunnels],
    ['HSM-protected keys', e.hsmKeys],
    ['Code-signing pipelines', e.codeSigningPipelines],
  ].filter(([, v]) => v.trim()) as [string, string][]
  if (rows.length > 0) {
    lines.push('')
    lines.push('| Category | Count |')
    lines.push('|----------|-------|')
    rows.forEach(([label, v]) => lines.push(`| ${label} | ${esc(v.trim())} |`))
  }
  lines.push('')

  lines.push(`## Top vendor dependencies (max ${MAX_VENDORS})`)
  lines.push('')
  const vendors = s.vendors.map((v) => v.trim()).filter(Boolean)
  if (vendors.length === 0) {
    lines.push('_No vendor dependencies listed yet._')
  } else {
    vendors.forEach((v, i) => lines.push(`${i + 1}. ${v}`))
  }
  lines.push('')

  lines.push('---')
  lines.push('')
  lines.push(
    '*Educational first-cut scoping worksheet — not a verified asset inventory. Validate scope, dependencies, and instance counts with production CMDB and cryptographic discovery tools.*'
  )
  lines.push('')
  lines.push(
    '*Aligned to NIST CSWP 39 §5 (Crypto Agility Strategic Plan — scope) and the Applied ' +
      'Quantum Activity 0.5 initial-scoping step. https://doi.org/10.6028/NIST.CSWP.39-upd1*'
  )
  return lines.join('\n')
}

/** Collapsible "how this data is sourced" panel. */
function DataSourcesPanel() {
  return (
    <div className="rounded-2xl border border-border bg-card px-3 py-1">
      <Expander
        className="border-b-0"
        title={
          <span className="inline-flex items-center gap-2 text-xs font-semibold text-foreground">
            <Info size={14} className="text-primary shrink-0" aria-hidden="true" />
            How this data is sourced
          </span>
        }
      >
        <div className="border-t border-border pt-3 space-y-4 text-xs text-foreground/80">
          <section className="space-y-1.5">
            <h4 className="type-block-title">
              Applied Quantum Framework, Activity 0.5 — Conduct Initial Scoping Assessment
            </h4>
            <p>
              A rapid (2&ndash;4 week) triage on existing organizational knowledge. This tool
              captures the top 20 revenue-generating or mission-critical systems &mdash; each with a{' '}
              <strong>priority tier</strong> (A/B/C) and <strong>ownership</strong> (internal vs
              vendor) &mdash; a rough <strong>estate-size estimate</strong> (optionally itemized),
              and the <strong>5&ndash;10 vendors</strong> whose PQC readiness will most constrain
              the timeline. Detailed per-system protocols, algorithms, and precise data sensitivity
              are deliberately deferred to Discovery and the CBOM Builder; scoping is triage, not an
              inventory. Its output calibrates Year 1 budget and staffing and seeds Phase 1
              prioritization.
            </p>
          </section>
          <section className="space-y-1.5">
            <h4 className="type-block-title">NIST CSWP.39 §5 grounding</h4>
            <p>
              The scope you capture here is the input to the Crypto Agility Strategic Plan&apos;s
              scoping step (
              <a
                href="https://doi.org/10.6028/NIST.CSWP.39-upd1"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                NIST CSWP 39
              </a>{' '}
              §5) — the estate boundary that Phase 1 (Discovery &amp; Inventory) then discovers
              against in priority order.
            </p>
          </section>
          <section className="space-y-1.5">
            <h4 className="type-block-title">Seeding from your other pages</h4>
            <p>
              When you have a product selection on <code className="type-small">/migrate</code>, the
              systems and vendor lists open pre-filled from it (systems from the product names, with
              ownership inferred from whether a vendor backs each; vendors from the distinct vendor
              ids). Priority is left un-triaged (&mdash;) for you to set — it isn&apos;t guessed.
              The estate-size estimate is seeded at {INSTANCES_PER_PRODUCT_ESTIMATE} cryptographic
              instances per selected product — a rough order of magnitude, not a measurement.
            </p>
          </section>
        </div>
      </Expander>
    </div>
  )
}

/** Editable text-row list with add/remove, capped at `max` entries (vendors). */
function RowList({
  label,
  rows,
  max,
  placeholder,
  onChange,
}: {
  label: string
  rows: string[]
  max: number
  placeholder: string
  onChange: (rows: string[]) => void
}) {
  const setRow = (i: number, value: string) => {
    const next = [...rows]
    next[i] = value
    onChange(next)
  }
  const removeRow = (i: number) => onChange(rows.filter((_, idx) => idx !== i))
  const addRow = () => {
    if (rows.length < max) onChange([...rows, ''])
  }
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-foreground">{label}</span>
        <span className="type-small text-muted-foreground">
          {rows.length} / {max}
        </span>
      </div>
      <div className="space-y-1.5">
        {rows.map((row, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="type-small tabular-nums text-muted-foreground w-5 shrink-0">
              {i + 1}.
            </span>
            <Input
              value={row}
              onChange={(e) => setRow(i, e.target.value)}
              placeholder={placeholder}
              aria-label={`${label} ${i + 1}`}
              className="h-8"
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => removeRow(i)}
              aria-label={`Remove row ${i + 1}`}
              className="h-8 px-2 text-muted-foreground"
            >
              ✕
            </Button>
          </div>
        ))}
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={addRow}
        disabled={rows.length >= max}
        className="h-7"
      >
        + Add
      </Button>
    </div>
  )
}

export const InitialScopingAssessment: React.FC<{ hideHeader?: boolean }> = ({
  hideHeader = false,
}) => {
  const addExecutiveDocument = useModuleStore((s) => s.addExecutiveDocument)
  const savedInputs = useSavedArtifactInputs<ScopingState>('initial-scoping')
  const { myProducts, industry } = useExecutiveModuleData()

  const seedSystems = useMemo<ScopedSystem[]>(
    () =>
      myProducts.slice(0, MAX_SYSTEMS).map((p) => ({
        name: p.softwareName,
        priority: '—' as Priority,
        ownership: (p.vendorId ? 'Vendor' : 'Internal') as Ownership,
        notes: p.infrastructureLayer ? `Layer: ${p.infrastructureLayer}` : '',
      })),
    [myProducts]
  )
  const seedVendors = useMemo(() => {
    const out: string[] = []
    const seen = new Set<string>()
    for (const p of myProducts) {
      const v = (p.vendorId || '').trim()
      if (v && !seen.has(v)) {
        seen.add(v)
        out.push(v)
      }
      if (out.length >= MAX_VENDORS) break
    }
    return out
  }, [myProducts])
  const seedInstances = useMemo(
    () => (myProducts.length > 0 ? String(myProducts.length * INSTANCES_PER_PRODUCT_ESTIMATE) : ''),
    [myProducts.length]
  )

  const [state, setState] = useState<ScopingState>(() => {
    const restored = normalizeState(savedInputs)
    if (restored) return restored
    return {
      systems: seedSystems.length > 0 ? seedSystems : [emptySystem()],
      vendors: seedVendors.length > 0 ? seedVendors : [''],
      estateInstances: seedInstances,
      estate: emptyEstate(),
      seeded: seedSystems.length > 0 || seedVendors.length > 0,
    }
  })
  const [estateOpen, setEstateOpen] = useState(false)

  const exportMarkdown = useMemo(() => buildMarkdown(state, industry), [state, industry])
  const boundary = scopingBoundary(state.systems)

  const setSystem = (i: number, patch: Partial<ScopedSystem>) =>
    setState((prev) => ({
      ...prev,
      systems: prev.systems.map((sys, idx) => (idx === i ? { ...sys, ...patch } : sys)),
    }))
  const removeSystem = (i: number) =>
    setState((prev) => ({ ...prev, systems: prev.systems.filter((_, idx) => idx !== i) }))
  // The open row is ?open=<position>: the table lists the systems, and opening one moves to its editor.
  const { open, setOpen } = useRegisterOpen(state.systems.map((_, i) => String(i + 1)))
  const addSystem = () => {
    if (state.systems.length >= MAX_SYSTEMS) return
    setState((prev) =>
      prev.systems.length < MAX_SYSTEMS
        ? { ...prev, systems: [...prev.systems, emptySystem()] }
        : prev
    )
    setOpen(String(state.systems.length + 1))
  }
  const setEstate = (patch: Partial<EstateBreakdown>) =>
    setState((prev) => ({ ...prev, estate: { ...prev.estate, ...patch } }))

  const sources: string[] = []
  if (myProducts.length > 0)
    sources.push(`${myProducts.length} product${myProducts.length !== 1 ? 's' : ''} from /migrate`)
  if (industry) sources.push(`${industry} industry context`)

  return (
    <div className="space-y-4">
      {state.sample && (
        <PreFilledBanner
          summary="Sample data"
          onClear={() =>
            setState({
              systems: [emptySystem()],
              vendors: [''],
              estateInstances: '',
              estate: emptyEstate(),
              seeded: false,
            })
          }
        />
      )}
      <ToolStartBar
        loadSample={() => setState({ ...initialScopingSample(), sample: true })}
        seedFromAssessment={() =>
          setState({
            systems: seedSystems.length > 0 ? seedSystems : [emptySystem()],
            vendors: seedVendors.length > 0 ? seedVendors : [''],
            estateInstances: seedInstances,
            estate: emptyEstate(),
            seeded: seedSystems.length > 0 || seedVendors.length > 0,
          })
        }
      />
      <StatTiles
        title="Scope summary"
        tiles={[
          {
            id: 'systems',
            label: 'Systems in scope',
            value: String(boundary.included.length),
            hint: boundary.excluded.length > 0 ? `${boundary.excluded.length} excluded` : undefined,
            origin: state.seeded
              ? { word: 'Seeded', from: 'your selection' }
              : { word: state.sample ? 'Sample' : 'Yours' },
          },
          {
            id: 'prioritised',
            label: 'Systems with a priority',
            value: String(boundary.included.filter((x) => x.priority !== '—').length),
            origin: { word: state.sample ? 'Sample' : 'Yours' },
          },
          {
            id: 'vendors',
            label: 'Vendors named',
            value: String(state.vendors.filter((v) => v.trim()).length),
            origin: state.seeded
              ? { word: 'Seeded', from: 'your selection' }
              : { word: state.sample ? 'Sample' : 'Yours' },
          },
          {
            id: 'instances',
            label: 'Instances in scope',
            value: state.estateInstances.trim() || 'Not recorded',
            origin: state.seeded
              ? { word: 'Seeded', from: 'your selection' }
              : { word: state.sample ? 'Sample' : 'Yours' },
          },
        ]}
      />
      {state.seeded && sources.length > 0 && (
        <PreFilledBanner
          sources={sources}
          summary="Seed from my assessment fills systems, vendors, and instance count from your Migrate selection and industry context."
          onClear={() =>
            setState({
              systems: [emptySystem()],
              vendors: [''],
              estateInstances: '',
              estate: emptyEstate(),
              seeded: false,
            })
          }
        />
      )}

      <header className="flex items-start gap-3">
        <ClipboardList
          size={24}
          className={hideHeader ? 'hidden' : 'text-primary shrink-0 mt-0.5'}
        />
        <div>
          <h2 className={hideHeader ? 'sr-only' : 'type-section-title'}>
            Initial Scoping Assessment
          </h2>
          <p className={hideHeader ? 'hidden' : 'text-sm text-muted-foreground'}>
            Phase 0 rapid first-cut: your top {MAX_SYSTEMS} systems triaged by priority and owner, a
            rough estate-size estimate, and your top {MAX_VENDORS} vendor dependencies.
          </p>
        </div>
      </header>

      <DataSourcesPanel />

      <section
        aria-labelledby="scoping-systems"
        className="rounded-2xl border border-border bg-card p-4 space-y-3"
      >
        <div className="flex items-center justify-between">
          <h3 id="scoping-systems" className="type-block-title">
            Systems under review
          </h3>
          <span className="type-small text-muted-foreground">
            {state.systems.length} / {MAX_SYSTEMS}
          </span>
        </div>
        {state.systems.length > 0 && (
          <DataTable
            title="System list"
            hideTitle
            caption="System list"
            rows={state.systems.map((sys, i) => ({ sys, n: String(i + 1) }))}
            getTag={({ n }) => n}
            onOpen={(n) => setOpen(n)}
            openTag={open}
            columns={[
              {
                key: 'name',
                header: 'System',
                phone: 'title',
                render: ({ sys, n }) => sys.name || `System ${n}`,
              },
              {
                key: 'priority',
                header: 'Priority',
                phone: 'meta',
                render: ({ sys }) => sys.priority,
              },
              {
                key: 'ownership',
                header: 'Owner',
                phone: 'meta',
                render: ({ sys }) => sys.ownership,
              },
            ]}
          />
        )}
        <div className="space-y-2">
          {state.systems.map((sys, i) => (
            <div
              key={i}
              data-register-row={String(i + 1)}
              aria-current={open === String(i + 1) ? 'true' : undefined}
              className={`rounded border border-border p-2 space-y-1.5 ${open === String(i + 1) ? 'ring-2 ring-highlight-border' : ''}`}
            >
              <div className="flex items-center gap-2">
                <span className="type-small tabular-nums text-muted-foreground w-5 shrink-0">
                  {i + 1}.
                </span>
                <Input
                  value={sys.name}
                  onChange={(e) => setSystem(i, { name: e.target.value })}
                  placeholder="e.g. Customer-facing TLS gateway"
                  className="h-8 flex-1"
                  aria-label={`System ${i + 1} name`}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeSystem(i)}
                  aria-label={`Remove system ${i + 1}`}
                  className="h-8 px-2 text-muted-foreground"
                >
                  ✕
                </Button>
              </div>
              <div className="flex flex-wrap items-center gap-2 pl-7">
                <span className="type-small text-muted-foreground">Priority</span>
                <FilterDropdown
                  items={PRIORITIES.map((p) => ({
                    id: p,
                    label: p === '—' ? '— (untriaged)' : p,
                  }))}
                  selectedId={sys.priority}
                  onSelect={(id) => setSystem(i, { priority: id as Priority })}
                  ariaLabel={`System ${i + 1} priority`}
                  hideDefaultOption
                  noContainer
                  size="sm"
                />
                <span className="type-small text-muted-foreground">Owner</span>
                <FilterDropdown
                  items={OWNERSHIPS}
                  selectedId={sys.ownership}
                  onSelect={(id) => setSystem(i, { ownership: id as Ownership })}
                  ariaLabel={`System ${i + 1} ownership`}
                  hideDefaultOption
                  noContainer
                  size="sm"
                />
                <Input
                  value={sys.notes}
                  onChange={(e) => setSystem(i, { notes: e.target.value })}
                  placeholder="if known: protocols / sensitivity / dependents"
                  className="h-7 flex-1 min-w-[10rem] type-small"
                  aria-label={`System ${i + 1} notes`}
                />
              </div>
              <div className="grid gap-2 pl-7 sm:grid-cols-2">
                <label htmlFor={`scope-sys-${i}-dependencies`} className="space-y-1 text-xs">
                  <span>Dependencies</span>
                  <Input
                    id={`scope-sys-${i}-dependencies`}
                    aria-label={`System ${i + 1} dependencies`}
                    placeholder="e.g. Gateway, Key service"
                    value={sys.dependencies ?? ''}
                    onChange={(event) => setSystem(i, { dependencies: event.target.value })}
                  />
                </label>
                <label htmlFor={`scope-sys-${i}-protected-assets`} className="space-y-1 text-xs">
                  <span>Protected assets</span>
                  <Input
                    id={`scope-sys-${i}-protected-assets`}
                    aria-label={`System ${i + 1} protected assets`}
                    placeholder="e.g. Customer records"
                    value={sys.protectedData ?? ''}
                    onChange={(event) => setSystem(i, { protectedData: event.target.value })}
                  />
                </label>
              </div>
              <label className="flex min-h-9 items-center gap-2 pl-7 text-sm">
                <input
                  type="checkbox"
                  aria-label={`Exclude system ${i + 1} from scope`}
                  checked={sys.excluded === true}
                  onChange={(event) => setSystem(i, { excluded: event.target.checked })}
                />
                Exclude from scope
              </label>
            </div>
          ))}
        </div>
        <RoleButton onClick={addSystem} disabled={state.systems.length >= MAX_SYSTEMS}>
          {verbLabel('add', 'system')}
        </RoleButton>
        <p className="type-small text-muted-foreground">
          Triage the top 20 by <strong>priority tier</strong> (A = internet-exposed + long-lived
          secrecy/trust; B = internal Tier-1; C = everything else) and <strong>owner</strong>. The
          detailed crypto per system belongs in the{' '}
          {/* `underline`, not `hover:underline`: this link sits inside a
              paragraph, so colour alone is not a sufficient affordance
              (axe link-in-text-block / WCAG 1.4.1). */}
          <Link to="/business/tools/crypto-cbom-builder" className="text-primary underline">
            CBOM Builder
          </Link>{' '}
          — this stays a rapid triage.
        </p>
        <section
          aria-labelledby="scoping-boundary"
          className="space-y-1 rounded border border-border p-3 text-sm"
        >
          <h4 id="scoping-boundary" className="type-block-title">
            Scope boundaries
          </h4>
          <p>Excluded systems: {boundary.excluded.join(', ') || 'None recorded'}</p>
          <p>
            Dependencies of included systems: {boundary.dependencies.join(', ') || 'None recorded'}
          </p>
          <p>Assets of included systems: {boundary.protectedData.join(', ') || 'None recorded'}</p>
          {boundary.conflicts.length > 0 && (
            <p role="status" className="text-status-warning">
              Review required. Included systems still depend on excluded systems:{' '}
              {boundary.conflicts.join(', ')}.
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            Reconcile the estate estimates and vendor list after changing scope.
          </p>
        </section>
      </section>

      <section className="rounded-2xl border border-border bg-card p-4 space-y-2">
        <label
          htmlFor="scoping-estate-instances"
          className="text-sm font-semibold text-foreground block"
        >
          Estate-size estimate
        </label>
        <p className="text-xs text-muted-foreground mb-1.5">
          Rough count of cryptographic instances (keys, certificates, library call-sites, protocol
          endpoints). Calibrates Year 1 FTE sizing.
          {myProducts.length > 0 && (
            <>
              {' '}
              Seeded as{' '}
              <span className="font-medium text-foreground">
                {myProducts.length} product{myProducts.length === 1 ? '' : 's'} ×{' '}
                {INSTANCES_PER_PRODUCT_ESTIMATE}
              </span>{' '}
              — a rough order of magnitude, not a measurement.
            </>
          )}
        </p>
        <Input
          id="scoping-estate-instances"
          type="number"
          min={0}
          value={state.estateInstances}
          onChange={(e) => setState((prev) => ({ ...prev, estateInstances: e.target.value }))}
          placeholder="e.g. 2400"
          className="max-w-[12rem]"
        />
        <Expander
          compact
          open={estateOpen}
          onOpenChange={setEstateOpen}
          title="Break down by category (optional, if known)"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            {(
              [
                ['TLS endpoints', 'tlsEndpoints'],
                ['Certificates', 'certificates'],
                ['VPN tunnels', 'vpnTunnels'],
                ['HSM-protected keys', 'hsmKeys'],
                ['Code-signing pipelines', 'codeSigningPipelines'],
              ] as const
            ).map(([label, key]) => (
              <div key={key} className="flex items-center gap-2 type-small text-muted-foreground">
                <label htmlFor={`scoping-estate-${key}`} className="w-40 shrink-0">
                  {label}
                </label>
                <Input
                  id={`scoping-estate-${key}`}
                  type="number"
                  min={0}
                  value={state.estate[key]}
                  onChange={(e) => setEstate({ [key]: e.target.value })}
                  placeholder="—"
                  className="h-7"
                  aria-label={label}
                />
              </div>
            ))}
          </div>
        </Expander>
      </section>

      <section className="rounded-2xl border border-border bg-card p-4 space-y-2">
        <RowList
          label={`Top vendor dependencies`}
          rows={state.vendors}
          max={MAX_VENDORS}
          placeholder="e.g. OpenSSL / Microsoft / F5"
          onChange={(vendors) => setState((prev) => ({ ...prev, vendors }))}
        />
        <p className="type-small text-muted-foreground">
          Capped at {MAX_VENDORS} — Framework Activity 0.5 asks for the 5&ndash;10 vendors whose PQC
          readiness will most constrain your migration timeline.
        </p>
      </section>

      <ExportableArtifact
        title="Initial Scoping Assessment — Export"
        exportData={exportMarkdown}
        filename="initial-scoping-assessment"
        formats={['markdown', 'pdf', 'docx']}
        onExport={() => {
          addExecutiveDocument({
            id: `initial-scoping-${Date.now()}`,
            moduleId: 'pqc-governance',
            type: 'initial-scoping',
            title: `Initial Scoping Assessment — ${formatDateStamp(new Date())}`,
            data: exportMarkdown,
            inputs: state,
            ...(state.sample
              ? {}
              : {
                  output: {
                    estateInstances: state.estateInstances.trim(),
                    unit: 'cryptographic-instances',
                    inScopeSystemCount: boundary.included.length,
                  },
                }),
            createdAt: Date.now(),
          })
        }}
      >
        <p className="text-sm text-muted-foreground">
          Save this scope to your Command Center under the Governance zone, or export as markdown /
          PDF / Word. This seeds the Discovery &amp; Inventory phase that follows.
        </p>
      </ExportableArtifact>
    </div>
  )
}

export default InitialScopingAssessment
