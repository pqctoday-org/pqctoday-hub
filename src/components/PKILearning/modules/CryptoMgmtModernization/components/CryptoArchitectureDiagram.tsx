// SPDX-License-Identifier: AGPL-3.0-only
import { ScenarioComparison } from '@/components/PKILearning/common/executive/ScenarioComparison'
import { withEducationNoticeMarkdown } from '@/data/educationNotice'
import { decisionModelToCsv } from '@/services/export/decisionModelCsv'
/**
 * Crypto Architecture Diagram builder — CSWP.39 §5.4.
 *
 * Form-driven capture of the organization's cryptographic architecture
 * (applications, libraries, HSMs, protocols, key stores, certificate
 * authorities) and the dependencies between them. Output is a structured
 * markdown document plus an embedded Mermaid graph block so the artifact
 * renders as a real diagram inside the Command Center artifact viewer.
 *
 * Persists to the Command Center via `useModuleStore.addExecutiveDocument` —
 * the same flow as RiskRegisterBuilder etc.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Plus, Trash2, Network } from 'lucide-react'
import { RecordExportBar, StatTiles } from '@/components/grammar'
import {
  ARTIFACT_STORE_NAME,
  downloadArtifact,
  downloadMenuFormats,
  useOpenCommandCenter,
  type ExportFormat,
} from '@/components/PKILearning/common/executive/artifactDownload'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { useModuleStore } from '@/store/useModuleStore'
import {
  buildArtifactPdf,
  addDiagramImagePage,
  drawFooters,
  sanitiseFilename,
} from '@/services/export/pdfExport'
import { useAssessmentSnapshot } from '@/hooks/assessment/useAssessmentSnapshot'
import { useAlgorithmTransitionsForAssessment } from '@/hooks/useAlgorithmTransitionsForAssessment'
import { useExecutiveModuleData } from '@/hooks/useExecutiveModuleData'
import { useSavedArtifactInputs } from '@/hooks/useSavedArtifactInputs'
import { useHasUserInteracted } from '@/components/PKILearning/common/executive/ExportableArtifact'
import { PreFilledBanner } from '@/components/BusinessCenter/widgets/PreFilledBanner'
import { ToolStartBar } from '@/components/BusinessCenter/widgets/ToolStartBar'
import { MermaidDiagram } from '@/components/Simulation/MermaidDiagram'
import { renderMermaidToPngDataUrl } from '@/components/Simulation/mermaidRender'
import { useEffectiveTheme } from '@/hooks/useTheme'
import grammarTokens from '@/styles/grammarTokens.json'

type ComponentKind =
  'application' | 'library' | 'hsm' | 'protocol' | 'key-store' | 'certificate-authority'

export interface ArchComponent {
  id: string
  kind: ComponentKind
  name: string
  /** e.g. version, vendor, FIPS cert, PQC support notes */
  detail: string
  /** Comma-separated list of other component ids this depends on (optional `id: label` per edge). */
  dependsOn: string
  /** Optional algorithm / protocol label shown on outgoing arrows in the diagram. */
  edgeProtocol?: string
}

const KIND_LABELS: Record<ComponentKind, string> = {
  application: 'Application',
  library: 'Library / Crypto API',
  hsm: 'HSM / Hardware key store',
  protocol: 'Protocol',
  'key-store': 'Software key store',
  'certificate-authority': 'Certificate Authority',
}

const KIND_PLACEHOLDERS: Record<ComponentKind, string> = {
  application: 'e.g. payment-gateway, version 4.2',
  library: 'e.g. OpenSSL 3.5 LTS (native ML-KEM-768, ML-DSA-65)',
  hsm: 'e.g. Network HSM, FIPS 140-3 L3, ML-DSA firmware pending',
  protocol: 'e.g. TLS 1.3 hybrid X25519+ML-KEM-768',
  'key-store': 'e.g. HashiCorp Vault, transit engine',
  'certificate-authority': 'e.g. Internal Root CA, RSA-3072 (no PQC yet)',
}

// Order components cluster in the diagram, left to right — roughly the
// dependency chain (app uses a protocol, implemented by a library, backed by
// a key store/HSM, trusted via a CA) so most edges point forward rather than
// looping back across the layout.
const KIND_DIAGRAM_ORDER: ComponentKind[] = [
  'application',
  'protocol',
  'library',
  'key-store',
  'hsm',
  'certificate-authority',
]

const KIND_TONE: Record<ComponentKind, string> = {
  application: 'info',
  protocol: 'warn',
  library: 'high',
  'key-store': 'ok',
  hsm: 'critical',
  'certificate-authority': 'mute',
}

function mermaidClassStyle(kind: ComponentKind, theme: 'light' | 'dark'): string {
  // Read canonical colours from grammarTokens.json rather than hard-coding literals
  // (VG-42) or emitting CSS var()/slash-alpha hsl() strings (which Mermaid 11 rejects).
  const toneName = KIND_TONE[kind]
  const tone =
    grammarTokens.chipTones.find((t) => t.tone === toneName) ?? grammarTokens.chipTones[0]
  const neutral =
    grammarTokens.chipTones.find((t) => t.tone === 'neutral') ?? grammarTokens.chipTones[0]
  const palette = tone[theme]
  const fg = neutral[theme].fg
  return `fill:${palette.bg},stroke:${palette.fg},color:${fg}`
}

function kindClass(kind: ComponentKind): string {
  // Mermaid classDef/subgraph ids only allow alphanumerics/underscore.
  return kind.replace(/-/g, '_')
}

const newId = () => `c-${Math.random().toString(36).slice(2, 9)}`

const seedComponents = (): ArchComponent[] => [
  {
    id: 'app-1',
    kind: 'application',
    name: 'Customer-facing web app',
    detail: 'Public TLS endpoint',
    dependsOn: 'lib-1: TLS 1.3 (X25519+ML-KEM-768), ca-1',
    edgeProtocol: '',
  },
  {
    id: 'lib-1',
    kind: 'library',
    name: 'OpenSSL',
    detail: '3.5 LTS (native ML-KEM-768, ML-DSA-65; verify FIPS 140-3 boundary)',
    dependsOn: 'hsm-1',
    edgeProtocol: 'PKCS#11 (RSA-2048 / ECDSA P-256)',
  },
  {
    id: 'hsm-1',
    kind: 'hsm',
    name: 'Network HSM',
    detail: 'FIPS 140-3 L3, no ML-DSA firmware yet',
    dependsOn: '',
    edgeProtocol: '',
  },
  {
    id: 'ca-1',
    kind: 'certificate-authority',
    name: 'Internal Root CA',
    detail: 'RSA-3072, hybrid roadmap 2027',
    dependsOn: '',
    edgeProtocol: '',
  },
]

function sanitiseId(id: string): string {
  // Mermaid node IDs only allow alphanumerics/underscore.
  return id.replace(/[^a-zA-Z0-9_]/g, '_') || 'node'
}

function sanitiseEdgeLabel(label: string): string {
  // Strip characters that would break Mermaid |"..."| edge labels.
  return label
    .replace(/[|"\n\r]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Split `dependsOn` into `(targetId, inlineLabel)` pairs without breaking inline
 * labels that themselves contain commas (e.g. `lib-1: X25519MLKEM768, ML-DSA-65, ca-1`).
 * A comma starts a new edge only when the next segment begins with a known component id.
 */
function parseDependsOnEntries(
  dependsOn: string,
  knownIds: ReadonlySet<string>
): Array<{ target: string; inlineLabel: string }> {
  const rawParts = dependsOn
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)
  const merged: string[] = []
  for (const part of rawParts) {
    const colonIdx = part.indexOf(':')
    const candidateId = (colonIdx >= 0 ? part.slice(0, colonIdx) : part).trim()
    if (merged.length === 0 || knownIds.has(candidateId)) {
      merged.push(part)
    } else {
      merged[merged.length - 1] = `${merged[merged.length - 1]}, ${part}`
    }
  }
  return merged.map((entry) => {
    const colonIdx = entry.indexOf(':')
    return {
      target: (colonIdx >= 0 ? entry.slice(0, colonIdx) : entry).trim(),
      inlineLabel: colonIdx >= 0 ? sanitiseEdgeLabel(entry.slice(colonIdx + 1)) : '',
    }
  })
}

export function buildMermaid(
  components: ArchComponent[],
  theme: 'light' | 'dark' = 'light'
): string {
  const lines: string[] = ['flowchart LR']
  const kindsPresent = KIND_DIAGRAM_ORDER.filter((kind) => components.some((c) => c.kind === kind))

  const knownIds = new Set(components.map((c) => c.id))
  const usedIds = new Map<string, string>()
  const nodeIdFor = (rawId: string): string => {
    const existing = usedIds.get(rawId)
    if (existing) return existing
    const base = sanitiseId(rawId)
    const taken = new Set(usedIds.values())
    let candidate = base
    let n = 2
    while (taken.has(candidate)) {
      candidate = `${base}_${n}`
      n += 1
    }
    usedIds.set(rawId, candidate)
    return candidate
  }
  for (const c of components) nodeIdFor(c.id)

  // One subgraph per kind so same-type components cluster together cleanly.
  for (const kind of kindsPresent) {
    // eslint-disable-next-line security/detect-object-injection -- kind is drawn from KIND_DIAGRAM_ORDER itself
    lines.push(`  subgraph sg_${kindClass(kind)} ["${KIND_LABELS[kind]}"]`)
    for (const c of components.filter((row) => row.kind === kind)) {
      const id = nodeIdFor(c.id)
      const label = (c.name || c.id).replace(/"/g, "'")
      lines.push(`    ${id}["${label}"]:::${kindClass(kind)}`)
    }
    lines.push('  end')
  }

  for (const c of components) {
    const entries = parseDependsOnEntries(c.dependsOn, knownIds)
    const defaultEdgeLabel = sanitiseEdgeLabel(c.edgeProtocol ?? '')
    for (const { target, inlineLabel } of entries) {
      const edgeLabel = inlineLabel || defaultEdgeLabel
      // Only draw an edge if the target id is real.
      if (knownIds.has(target)) {
        if (edgeLabel) {
          lines.push(`  ${nodeIdFor(c.id)} -->|"${edgeLabel}"| ${nodeIdFor(target)}`)
        } else {
          lines.push(`  ${nodeIdFor(c.id)} --> ${nodeIdFor(target)}`)
        }
      }
    }
  }

  for (const kind of kindsPresent) {
    lines.push(`  classDef ${kindClass(kind)} ${mermaidClassStyle(kind, theme)}`)
  }
  return lines.join('\n')
}

function escapeMdCell(value: string): string {
  return value.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ')
}

export function buildMarkdown(
  components: ArchComponent[],
  theme: 'light' | 'dark' = 'light'
): string {
  let md = '# Crypto Architecture\n\n'
  md +=
    "*Documents the organization's cryptographic architecture per NIST CSWP.39 §5.4 — " +
    'libraries, HSMs, protocols, key stores, and certificate authorities, with their ' +
    'inter-dependencies.*\n\n'

  md += '## Components\n\n'
  md += '| Kind | Name | Detail | Depends on | Algorithm / protocol on edge |\n'
  md += '|---|---|---|---|---|\n'
  for (const c of components) {
    md += `| ${KIND_LABELS[c.kind]} | ${escapeMdCell(c.name) || '—'} | ${escapeMdCell(c.detail) || '—'} | ${escapeMdCell(c.dependsOn) || '—'} | ${escapeMdCell(c.edgeProtocol?.trim() ?? '') || '—'} |\n`
  }

  md += '\n## Dependency diagram\n\n'
  md +=
    "_Rendered as an interactive diagram in the PQC Today Hub web app — this tool's " +
    '"Download PDF" button includes it as an image. If this markdown is exported or ' +
    're-downloaded elsewhere without a live renderer, the Components table above is the ' +
    'textual equivalent — its "Depends on" column lists every edge in this diagram._\n\n'
  md += '```mermaid\n'
  md += buildMermaid(components, theme)
  md += '\n```\n'

  md += '\n## Notes\n\n'
  md += `- Generated ${new Date().toISOString().slice(0, 10)} (CSWP.39 §5.4 — Cryptographic Architecture).\n`
  md +=
    '- Educational planning artifact — verify actual deployed versions, dependencies, and active NIST CMVP (FIPS 140-3; FIPS 140-2 moved to Historical in September 2026) status in your production environment.\n'
  md += '- Update this document whenever components change FIPS status, PQC support, or vendor.\n'
  md += '- Cross-link this document from the policy generator and risk register for traceability.\n'

  return md
}

function buildAssessmentSeed(
  useCases: string[],
  transitions: ReturnType<typeof useAlgorithmTransitionsForAssessment>,
  myProducts: ReturnType<typeof useExecutiveModuleData>['myProducts']
): ArchComponent[] {
  const out: ArchComponent[] = []
  // One placeholder row per reported algorithm. The assessment reports which algorithms are
  // in use, not which library implements them, so the row stays an algorithm requirement
  // (named as one) until the learner identifies the actual component.
  transitions.forEach((t, i) => {
    const id = `lib-${i + 1}`
    out.push({
      id,
      kind: 'library',
      name: `${t.classical}${t.keySize ? ` (${t.keySize})` : ''} implementation (to identify)`,
      detail: `Reported algorithm; the library or API implementing it is not identified. Target: ${t.pqc} · ${t.status} · deprecation ${t.deprecationDate || 'not set'}`,
      dependsOn: '',
    })
  })
  // One library/HSM row per bookmarked product on /migrate. Use kind=library
  // for typical crypto libraries; kind=hsm if the product name hints at one.
  myProducts.slice(0, 12).forEach((p, i) => {
    const isHsm = /hsm|nshield|cloudhsm/i.test(p.softwareName || '')
    const fipsBadge =
      p.fipsValidated && p.fipsValidated !== 'No' ? ` · FIPS: ${p.fipsValidated}` : ''
    const pqcBadge = p.pqcSupport && p.pqcSupport !== 'None' ? ` · PQC: ${p.pqcSupport}` : ''
    out.push({
      id: `prod-${i + 1}`,
      kind: isHsm ? 'hsm' : 'library',
      name: `${p.softwareName}${p.vendorId ? ` (${p.vendorId})` : ''}`,
      detail: `From /migrate selection.${fipsBadge}${pqcBadge}`,
      dependsOn: '',
    })
  })
  // One protocol row per reported use case. The assessment says nothing about which component
  // a protocol relies on, so no dependency is drawn: the learner adds the ids they discover.
  useCases.forEach((uc, i) => {
    out.push({
      id: `proto-${i + 1}`,
      kind: 'protocol',
      name: uc,
      detail:
        'Reported in assessment use cases — add versions, PQC support, and the components it depends on (none assumed).',
      dependsOn: '',
    })
  })
  return out
}

export const CryptoArchitectureDiagram: React.FC<{ hideHeader?: boolean }> = ({
  hideHeader = false,
}) => {
  const { addExecutiveDocument } = useModuleStore()
  const { input } = useAssessmentSnapshot()
  const transitions = useAlgorithmTransitionsForAssessment()
  const { myProducts } = useExecutiveModuleData()
  const useCases = input?.cryptoUseCases ?? []
  const assessmentSeed = useMemo(
    () => buildAssessmentSeed(useCases, transitions, myProducts),
    [useCases, transitions, myProducts]
  )
  const hasAssessmentSeed = assessmentSeed.length > 0
  // Restore the last-saved diagram so it round-trips instead of resetting to
  // the assessment seed (or hardcoded default) on every visit.
  const savedComponents = useSavedArtifactInputs<ArchComponent[]>('crypto-architecture')
  const hasSavedComponents = !!savedComponents && savedComponents.length > 0

  const [components, setComponents] = useState<ArchComponent[]>(() =>
    hasSavedComponents ? savedComponents : hasAssessmentSeed ? assessmentSeed : seedComponents()
  )
  const [seededFromAssessment, setSeededFromAssessment] = useState<boolean>(
    !hasSavedComponents && hasAssessmentSeed
  )
  // True while the rows on screen are still the generic starter sample (no saved diagram and
  // no assessment seed) and the learner has neither edited nor saved anything.
  const [showingSample, setShowingSample] = useState<boolean>(
    !hasSavedComponents && !hasAssessmentSeed
  )
  const [savedAt, setSavedAt] = useState<number | null>(null)
  const openCommandCenter = useOpenCommandCenter()
  const [lastSavedMarkdown, setLastSavedMarkdown] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  // The theme in effect (the visitor's choice, else the device's scheme), so the
  // diagram's node colors match the rest of the app.
  const themeState = useEffectiveTheme()

  const markdown = useMemo(() => buildMarkdown(components, themeState), [components, themeState])
  const mermaidSource = useMemo(
    () => buildMermaid(components, themeState),
    [components, themeState]
  )

  const updateRow = useCallback((id: string, patch: Partial<ArchComponent>) => {
    setShowingSample(false)
    setComponents((rows) => rows.map((r) => (r.id === id ? { ...r, ...patch } : r)))
  }, [])

  const addRow = useCallback((kind: ComponentKind) => {
    setShowingSample(false)
    setComponents((rows) => [
      ...rows,
      { id: newId(), kind, name: '', detail: '', dependsOn: '', edgeProtocol: '' },
    ])
  }, [])

  const removeRow = useCallback((id: string) => {
    setShowingSample(false)
    setComponents((rows) => rows.filter((r) => r.id !== id))
  }, [])

  const handleSave = useCallback(() => {
    addExecutiveDocument({
      id: `crypto-architecture-${Date.now()}`,
      type: 'crypto-architecture',
      title: 'Crypto Architecture (CSWP.39 §5.4)',
      data: withEducationNoticeMarkdown(markdown),
      // Persist so the diagram is restorable (see savedComponents above).
      inputs: components,
      createdAt: Date.now(),
      moduleId: 'crypto-mgmt-modernization',
    })
    setSavedAt(Date.now())
    setLastSavedMarkdown(markdown)
    setShowingSample(false)
  }, [markdown, addExecutiveDocument, components])

  // Debounced autosave + flush-on-unmount. This tool's save was previously
  // bound only to the explicit CompleteStepAction click — every other
  // ArtifactBuilder/ExportableArtifact-backed tool got a shared autosave via
  // WS6, but this component's handleSave never routed through either wrapper,
  // so it never inherited it: an edit not manually saved before navigating
  // away was silently lost even though restore-on-mount (savedComponents,
  // above) worked fine. Same debounce pattern as KPITrackerTemplate.
  const handleSaveRef = useRef(handleSave)
  useEffect(() => {
    handleSaveRef.current = handleSave
  }, [handleSave])

  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const autoSavePendingRef = useRef(false)
  const mountedOnceRef = useRef(false)
  const userInteracted = useHasUserInteracted()

  useEffect(() => {
    if (!mountedOnceRef.current) {
      mountedOnceRef.current = true
      return
    }
    if (!userInteracted.current || showingSample) return
    autoSavePendingRef.current = true
    autoSaveTimerRef.current = setTimeout(() => {
      autoSaveTimerRef.current = null
      autoSavePendingRef.current = false
      handleSaveRef.current()
    }, 800)
    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current)
        autoSaveTimerRef.current = null
      }
    }
  }, [components, userInteracted, showingSample])

  useEffect(() => {
    return () => {
      if (autoSavePendingRef.current) {
        autoSavePendingRef.current = false
        handleSaveRef.current()
      }
    }
  }, [])

  const editedSinceSave =
    savedAt !== null && lastSavedMarkdown !== null && markdown !== lastSavedMarkdown

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(withEducationNoticeMarkdown(markdown))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard API unavailable or permission denied
    }
  }, [markdown])

  const exportCsv = useMemo(
    () => decisionModelToCsv({ components, diagram: mermaidSource, decisionBrief: markdown }),
    [components, mermaidSource, markdown]
  )

  const handleDownload = useCallback(
    (format: ExportFormat) =>
      downloadArtifact(format, {
        markdown,
        csv: exportCsv,
        filename: 'crypto-architecture',
        title: 'Crypto Architecture (CSWP.39 §5.4)',
        wideTable: true,
      }),
    [markdown, exportCsv]
  )

  const handleDownloadPdf = useCallback(async () => {
    const title = 'Crypto Architecture (CSWP.39 §5.4)'
    const doc = buildArtifactPdf(withEducationNoticeMarkdown(markdown), title, {
      // The Components table carries free-text Detail/Depends-on columns;
      // render landscape so they don't cramp in portrait — also a better fit
      // for the wide LR diagram appended below.
      wideTable: true,
      // Footers are stamped after the diagram page below, so "Page N of M"
      // counts it too.
      skipFooters: true,
    })
    try {
      const diagram = await renderMermaidToPngDataUrl(mermaidSource)
      addDiagramImagePage(doc, diagram, 'Dependency diagram')
    } catch {
      // Diagram couldn't be rasterised (e.g. renderer error) — the
      // Components table already carries the same information as text, so
      // the PDF is still complete without it.
    }
    drawFooters(doc, title)
    doc.save(`${sanitiseFilename('crypto-architecture')}.pdf`)
  }, [markdown, mermaidSource])

  return (
    <div className="min-w-0 w-full max-w-full overflow-x-clip space-y-6">
      <ScenarioComparison reportId="architecture" report={markdown} />
      {!hideHeader && (
        <div className="flex items-start gap-3">
          <Network size={24} className="text-primary mt-1 shrink-0" />
          <div>
            <h2 className="type-section-title">Crypto Architecture Diagram</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Capture every cryptographic component (apps, libraries, HSMs, protocols, key stores,
              CAs) and the dependencies between them. The artifact stores both the structured table
              and a Mermaid graph that renders inside the Command Center viewer — the diagram below
              updates live as you edit.
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              Aligned with NIST CSWP.39 §5.4 — Cryptographic Architecture.
            </p>
          </div>
        </div>
      )}

      <ToolStartBar
        loadSample={() => {
          setComponents(seedComponents())
          setSeededFromAssessment(false)
          setShowingSample(true)
        }}
        seedFromAssessment={() => {
          if (assessmentSeed.length === 0) return
          setComponents(assessmentSeed)
          setSeededFromAssessment(true)
          setShowingSample(false)
        }}
      />

      {hasSavedComponents && (
        <PreFilledBanner
          sources={['your last saved architecture']}
          summary="Restored your last saved architecture — edit any row and save again to update it."
        />
      )}

      {seededFromAssessment && (
        <PreFilledBanner
          sources={[
            transitions.length > 0 && 'your reported crypto',
            myProducts.length > 0 && 'your /migrate selection',
            useCases.length > 0 && 'your use cases',
          ].filter((s): s is string => typeof s === 'string')}
          summary={[
            transitions.length > 0 &&
              `${transitions.length} algorithm row${transitions.length !== 1 ? 's' : ''} from reported crypto (implementing library still to identify)`,
            myProducts.length > 0 &&
              `${myProducts.length} product${myProducts.length !== 1 ? 's' : ''} from /migrate`,
            useCases.length > 0 &&
              `${useCases.length} protocol row${useCases.length !== 1 ? 's' : ''} from use cases (no dependencies assumed)`,
          ]
            .filter(Boolean)
            .join(' + ')}
          onClear={() => {
            setComponents(seedComponents())
            setSeededFromAssessment(false)
            setShowingSample(true)
          }}
        />
      )}

      {showingSample && (
        <p
          role="note"
          className="rounded-md border border-dashed border-border bg-muted/30 px-3 py-2 text-xs text-muted-foreground"
        >
          Example architecture — replace with your own components.
        </p>
      )}

      <p
        role="note"
        className="sm:hidden rounded-md border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground"
      >
        Desktop-optimized architecture table — swipe horizontally on the table or open on a wider
        screen to edit all six columns side by side.
      </p>

      <StatTiles
        title="Architecture summary"
        tiles={[
          {
            id: 'components',
            label: 'Components',
            value: String(components.length),
            origin: {
              word: showingSample ? 'Sample' : seededFromAssessment ? 'Seeded' : 'Yours',
            },
          },
          {
            id: 'named',
            label: 'Named',
            value: `${components.filter((c) => c.name.trim()).length} of ${components.length}`,
            origin: { word: 'Yours' },
          },
          {
            id: 'with-dependencies',
            label: 'With dependencies listed',
            value: String(components.filter((c) => c.dependsOn.trim()).length),
            origin: { word: 'Yours' },
          },
          {
            id: 'kinds',
            label: 'Kinds of component',
            value: `${new Set(components.map((c) => c.kind)).size} of ${Object.keys(KIND_LABELS).length}`,
            origin: { word: 'Yours' },
          },
        ]}
      />

      <div className="min-w-0 space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="type-block-title">Components</h3>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(KIND_LABELS) as ComponentKind[]).map((kind) => (
              <Button
                key={kind}
                variant="outline"
                size="sm"
                className="max-md:min-h-touch text-xs h-7"
                onClick={() => addRow(kind)}
              >
                <Plus size={12} className="mr-1" />
                {KIND_LABELS[kind]}
              </Button>
            ))}
          </div>
        </div>

        <div
          className="relative w-full max-w-full overflow-x-auto rounded-md border border-border"
          role="region"
          aria-label="Crypto architecture components; scroll horizontally to view all columns"
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- WCAG scrollable-region-focusable: keyboard users need to focus and horizontally scroll this wide table region
          tabIndex={0}
        >
          <table className="w-full min-w-[860px] table-fixed text-sm">
            <colgroup>
              <col className="w-[180px]" />
              <col className="w-[170px]" />
              <col className="w-[210px]" />
              <col className="w-[140px]" />
              <col className="w-[170px]" />
              <col className="w-10" />
            </colgroup>
            <thead className="bg-muted">
              <tr>
                <th className="px-3 py-2 text-left font-semibold text-foreground">Kind</th>
                <th className="px-3 py-2 text-left font-semibold text-foreground">Name</th>
                <th className="px-3 py-2 text-left font-semibold text-foreground">
                  Detail (version, vendor, FIPS, PQC support)
                </th>
                <th className="px-3 py-2 text-left font-semibold text-foreground">
                  Depends on (ids, comma-separated)
                </th>
                <th className="px-3 py-2 text-left font-semibold text-foreground">
                  Algorithm / protocol on edge
                </th>
                <th className="px-3 py-2 text-left font-semibold text-foreground w-10">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {components.map((c) => (
                <tr key={c.id}>
                  <td className="px-3 py-2 align-top text-foreground/85">
                    <FilterDropdown
                      items={(Object.keys(KIND_LABELS) as ComponentKind[]).map((k) => ({
                        id: k,
                        label: KIND_LABELS[k],
                      }))}
                      selectedId={c.kind}
                      onSelect={(id) => updateRow(c.id, { kind: id as ComponentKind })}
                      ariaLabel={`Kind of ${c.id}`}
                      size="sm"
                    />
                    <div className="type-code font-mono text-muted-foreground mt-1">id: {c.id}</div>
                  </td>
                  <td className="px-3 py-2 align-top">
                    <Input
                      id={`arch-name-${c.id}`}
                      name={`arch-name-${c.id}`}
                      value={c.name}
                      onChange={(e) => updateRow(c.id, { name: e.target.value })}
                      placeholder="Component name"
                      aria-label={`Name of ${c.id}`}
                      className="h-8 w-full min-w-0 text-xs"
                    />
                  </td>
                  <td className="px-3 py-2 align-top">
                    <Input
                      id={`arch-detail-${c.id}`}
                      name={`arch-detail-${c.id}`}
                      value={c.detail}
                      onChange={(e) => updateRow(c.id, { detail: e.target.value })}
                      placeholder={KIND_PLACEHOLDERS[c.kind]}
                      aria-label={`Detail of ${c.id}`}
                      className="h-8 w-full min-w-0 text-xs"
                    />
                  </td>
                  <td className="px-3 py-2 align-top">
                    {/* UX batch 2 (2026-09-19): ids were typed blind; a datalist of the
                        other rows' ids offers them as you type, and the label says what
                        the field wants. */}
                    <Input
                      id={`arch-depends-${c.id}`}
                      name={`arch-depends-${c.id}`}
                      value={c.dependsOn}
                      onChange={(e) => updateRow(c.id, { dependsOn: e.target.value })}
                      placeholder="lib-1, hsm-1"
                      aria-label={`Ids ${c.id} depends on, comma-separated`}
                      list={`arch-ids-${c.id}`}
                      className="h-8 w-full min-w-0 text-xs font-mono"
                    />
                    <datalist id={`arch-ids-${c.id}`}>
                      {components
                        .filter((o) => o.id !== c.id)
                        .map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.name || o.id}
                          </option>
                        ))}
                    </datalist>
                  </td>
                  <td className="px-3 py-2 align-top">
                    <Input
                      id={`arch-edge-${c.id}`}
                      name={`arch-edge-${c.id}`}
                      value={c.edgeProtocol ?? ''}
                      onChange={(e) => updateRow(c.id, { edgeProtocol: e.target.value })}
                      placeholder="e.g. TLS 1.3 (X25519+ML-KEM-768)"
                      aria-label={`Algorithm or protocol on edge from ${c.id}`}
                      className="h-8 w-full min-w-0 text-xs font-mono"
                    />
                  </td>
                  <td className="px-3 py-2 align-top">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="max-md:min-h-touch max-md:min-w-touch h-7 w-7 p-0 text-destructive hover:text-destructive"
                      onClick={() => removeRow(c.id)}
                      aria-label="Remove component"
                    >
                      <Trash2 size={14} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="min-w-0 space-y-2">
        <h3 className="type-block-title">Diagram preview</h3>
        <div className="rounded-md border border-border bg-muted/20 p-4">
          <MermaidDiagram source={mermaidSource} id="crypto-architecture-live" />
        </div>
      </div>

      <RecordExportBar
        onSave={handleSave}
        saveTarget="crypto-architecture-save"
        saved={
          savedAt !== null
            ? { store: ARTIFACT_STORE_NAME, at: savedAt, onOpen: openCommandCenter }
            : undefined
        }
        editedSinceSave={editedSinceSave}
        onCopy={handleCopy}
        copied={copied}
        onPrint={() => window.print()}
        downloads={downloadMenuFormats(['csv'], { csv: exportCsv }).map((d) => ({
          ...d,
          onSelect: () => (d.id === 'pdf' ? handleDownloadPdf() : handleDownload(d.id)),
        }))}
      />
    </div>
  )
}

export default CryptoArchitectureDiagram
