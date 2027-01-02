// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-object-injection */
import {
  AccordionGroup,
  PairedSlider,
  RoleButton,
  StatTiles,
  slugify,
  useToolUrlParamOrLocal,
} from '@/components/grammar'
import { useToolStartFrame } from '@/components/BusinessCenter/lib/toolSeedContext'
import { useState, useCallback, useMemo, useEffect, useRef } from 'react'
import { Link, useInRouterContext } from 'react-router'
import { ExportableArtifact } from '../../../common/executive'
import { useModuleStore } from '@/store/useModuleStore'
import { useSelectedProductIds } from '@/store/useMigrateSelectionStore'
import { useAssessmentStore } from '@/store/useAssessmentStore'
import { useExecutiveModuleData } from '@/hooks/useExecutiveModuleData'
import { ToolSampleSession } from '@/components/BusinessCenter/widgets/ToolSampleSession'
import { useSavedArtifactInputs } from '@/hooks/useSavedArtifactInputs'
import { PreFilledBanner } from '@/components/BusinessCenter/widgets/PreFilledBanner'
import { softwareData } from '@/data/migrateData'
import { vendorMap } from '@/data/vendorData'
import { isPqcReady, isFips1403Certified, pqcReadinessTier } from '@/data/kpiCatalog'
import { hybridSupportLevel } from '@/data/hybridSupport'
import type { SoftwareItem } from '@/types/MigrateTypes'
import { Info, CheckSquare, Square, SlidersHorizontal, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatDateStamp, formatScore } from '@/lib/format'

const MODULE_ID = 'vendor-risk'

/** What the catalogue says about one product for a dimension that only structured fields can settle. */
export type CatalogueLevel = 'yes' | 'partial' | 'no' | 'not-assessed'

export interface Dimension {
  id: string
  label: string
  description: string
  weight: number
  /** Auto-detect which products meet this criterion */
  autoDetect?: (item: SoftwareItem) => boolean
  /**
   * Three-level reading from structured catalogue fields. A product that reads
   * 'not-assessed' is left out of the dimension's score; a 'partial' product that
   * stays ticked counts half. When no product in a group is assessed the dimension
   * has no score (null) and is left out of the weighted total, weight included.
   */
  catalogueLevel?: (item: SoftwareItem) => CatalogueLevel
}

/**
 * A FIPS 140-3 certificate that validates the listed product itself. The catalogue's FIPS
 * status reads None when the only certificate the entry cites belongs to a separately
 * distributed edition.
 */
export function holdsOwnFips1403Certificate(item: SoftwareItem): boolean {
  return isFips1403Certified(item) && item.fipsStatus !== 'None'
}

export const DIMENSIONS: Dimension[] = [
  {
    id: 'pqc-algorithm-support',
    label: 'PQC Algorithm Support',
    description:
      'Catalogue entry says the product supports NIST-standardized PQC algorithms (partial/hybrid catalogue entries count half; not a measure of deployment)',
    weight: 0.25,
    autoDetect: (item) => isPqcReady(item),
    catalogueLevel: (item) => {
      const tier = pqcReadinessTier(item)
      return tier >= 1.0 ? 'yes' : tier >= 0.7 ? 'partial' : 'no'
    },
  },
  {
    id: 'fips-validation',
    label: 'FIPS 140-3 Validation',
    description:
      'Product entry cites its own FIPS 140-3 module certificate, not one held only by a separate edition (algorithm scope is not checked)',
    weight: 0.2,
    autoDetect: (item) => holdsOwnFips1403Certificate(item),
  },
  {
    id: 'pqc-roadmap',
    label: 'Published PQC Roadmap',
    description: 'Vendor has a published PQC migration timeline',
    weight: 0.15,
  },
  {
    id: 'crypto-agility',
    label: 'Crypto Agility',
    description: 'Products support algorithm swapping without major rework',
    weight: 0.15,
  },
  {
    id: 'sbom-cbom',
    label: 'SBOM/CBOM Delivery',
    description: 'Vendor provides Software/Crypto Bill of Materials',
    weight: 0.1,
  },
  {
    id: 'hybrid-mode',
    label: 'Hybrid Mode Support',
    description:
      "Scored only from the catalogue's structured hybrid key-exchange and composite-signature fields. Experimental-only support counts half; products with no structured entry are not assessed and left out. Confirm in vendor documentation.",
    weight: 0.15,
    autoDetect: (item) => {
      const level = hybridSupportLevel(item)
      return level === 'yes' || level === 'partial'
    },
    catalogueLevel: hybridSupportLevel,
  },
]

export function resolveProductNames(keys: string[]): SoftwareItem[] {
  const keySet = new Set(keys)
  return softwareData.filter((s) => keySet.has(s.productId))
}

function getScoreColor(value: number | null): string {
  if (value === null) return 'text-muted-foreground'
  if (value >= 75) return 'text-status-success'
  if (value >= 50) return 'text-status-warning'
  return 'text-status-error'
}

function getBarColor(value: number): string {
  if (value >= 75) return 'bg-status-success'
  if (value >= 50) return 'bg-status-warning'
  return 'bg-status-error'
}

const productKey = (item: SoftwareItem) => item.productId

/** Products a catalogue-level dimension can assess (those with a structured entry). */
const assessedCount = (dim: Dimension, items: SoftwareItem[]): number => {
  const levelOf = dim.catalogueLevel
  return levelOf ? items.filter((i) => levelOf(i) !== 'not-assessed').length : 0
}

interface SavedScorecardInputs {
  checkedProducts?: Record<string, string[]>
  useSlider?: Record<string, boolean>
  sliderScores?: Record<string, number>
  weightOverrides?: Record<string, number>
  scannerNotes?: string
  cveNotes?: string
  siemNotes?: string
  ztNotes?: string
}

export interface VendorScorecardRow {
  vendor: string
  productCount: number
  /** null = not assessed: left out of this vendor's overall score, weight included. */
  dimScores: Record<string, number | null>
  overall: number | null
}

/**
 * Share (0-100) of a group of products that meet a dimension, or null when the
 * dimension cannot be assessed for them. Dimensions without a catalogue level count
 * the ticked share of all products. Dimensions with one count only assessed products:
 * a ticked 'yes' is a full hit, a ticked 'partial' half a hit, and products with no
 * structured entry are neither hits nor misses. Pure for tests.
 */
export function scoreDimension(
  dim: Dimension,
  group: SoftwareItem[],
  checked: Set<string> | undefined
): number | null {
  if (!dim.catalogueLevel) {
    const hits = checked ? group.filter((i) => checked.has(productKey(i))).length : 0
    return group.length > 0 ? Math.round((hits / group.length) * 100) : null
  }
  let assessed = 0
  let credit = 0
  for (const item of group) {
    const level = dim.catalogueLevel(item)
    if (level === 'not-assessed') continue
    assessed += 1
    if (checked?.has(productKey(item))) credit += level === 'partial' ? 0.5 : 1
  }
  return assessed > 0 ? Math.round((credit / assessed) * 100) : null
}

/**
 * Per-vendor readiness. Groups the selected products by vendor and scores each
 * vendor independently — a dimension's score for a vendor is the share of THAT
 * vendor's products that satisfy it (slider dimensions are global, applied to
 * all vendors). Replaces the single blended "vendor" number, which mixed every
 * vendor's products into one misleading figure for procurement. Pure for tests.
 */
export function computeVendorScorecards(
  items: SoftwareItem[],
  checkedProducts: Record<string, Set<string>>,
  weightOf: (dimId: string) => number,
  opts: { useSlider: Record<string, boolean>; sliderScores: Record<string, number> }
): VendorScorecardRow[] {
  const groups = new Map<string, SoftwareItem[]>()
  for (const item of items) {
    const vendor =
      (item.vendorId && vendorMap.get(item.vendorId)?.vendorName?.trim()) ||
      item.vendorId?.trim() ||
      'Unknown vendor'
    const arr = groups.get(vendor) ?? []
    arr.push(item)
    groups.set(vendor, arr)
  }
  const rows: VendorScorecardRow[] = []
  for (const [vendor, group] of groups) {
    const dimScores: Record<string, number | null> = {}
    let weightedSum = 0
    let totalWeight = 0
    for (const d of DIMENSIONS) {
      const vendorKey = `${vendor}::${d.id}`
      const score =
        opts.useSlider[vendorKey] || opts.useSlider[d.id]
          ? (opts.sliderScores[vendorKey] ?? opts.sliderScores[d.id] ?? null)
          : scoreDimension(d, group, checkedProducts[d.id])
      dimScores[d.id] = score
      if (score === null) continue // not assessed: no score, and its weight is not in the total
      const w = weightOf(d.id)
      weightedSum += score * w
      totalWeight += w
    }
    rows.push({
      vendor,
      productCount: group.length,
      dimScores,
      overall: totalWeight > 0 ? Math.round(weightedSum / totalWeight) : null,
    })
  }
  return rows.sort(
    (a, b) => (b.overall ?? -1) - (a.overall ?? -1) || a.vendor.localeCompare(b.vendor)
  )
}

export interface ScorecardOutput {
  rows: VendorScorecardRow[]
  lowReadinessVendors: string[]
}

export interface ScorecardDimensionRow {
  id: string
  label: string
  /** null = not assessed: this dimension does not contribute to the weighted result. */
  score: number | null
  weightPct: number
  method: string
}

export interface ScorecardNotes {
  scannerNotes: string
  cveNotes: string
  siemNotes: string
  ztNotes: string
}

/**
 * Pure markdown builder — extracted (Wave 5, WP5.3) so the sim's exec-tour
 * fast-forward (REAL_DOC_GENERATORS['vendor-scorecard'], realToolDocs.ts) can
 * call the SAME formatting logic the live tool uses, instead of a hand-typed
 * lookalike that could silently drift. The live component below calls this
 * with its own live state; the sim calls it with a sample scorecard.
 */
export function buildScorecardMarkdown(
  portfolioAverage: number | null,
  productCount: number | null,
  dimensionRows: ScorecardDimensionRow[],
  vendorRows: VendorScorecardRow[],
  notes: ScorecardNotes
): string {
  let md = '# Vendor PQC Readiness Scorecard\n\n'
  const overallLabel = (score: number | null) => (score === null ? 'Not assessed' : `${score}/100`)
  const summaryLabel =
    productCount === null ? 'Manual readiness score' : 'Portfolio average (all products)'
  md += `**${summaryLabel}: ${overallLabel(portfolioAverage)}**\n\n`
  md += `Generated: ${formatDateStamp(new Date())}\n`
  if (productCount != null) {
    md += `Products assessed: ${productCount}\n`
  }
  md += '\n'
  md +=
    "Scores use the selected catalogue entries and entered manual values. Unassessed dimensions have no weight in the result. An explicit manual zero contributes its full weight. The Hub defines these teaching thresholds. FIPS 140-3 Validation counts cited module certificates regardless of algorithm scope, but not a certificate held only by a separate edition of the product. Hybrid Mode Support is scored only from the catalogue's structured hybrid fields. For that dimension, Not assessed means the catalogue has no structured hybrid entry.\n\n"
  md += '| Dimension | Score | Weight | Method |\n'
  md += '|-----------|-------|--------|--------|\n'
  for (const d of dimensionRows) {
    md +=
      d.score === null
        ? `| ${d.label} | Not assessed | ${d.weightPct}% (not counted) | ${d.method} |\n`
        : `| ${d.label} | ${d.score}/100 | ${d.weightPct}% | ${d.method} |\n`
  }

  if (vendorRows.length > 0) {
    md += '\n## Per-Vendor Readiness\n\n'
    md += `| Vendor | Products | Overall | ${dimensionRows.map((d) => d.label).join(' | ')} |\n`
    md += `|${'---|'.repeat(3 + dimensionRows.length)}\n`
    for (const v of vendorRows) {
      const scores = dimensionRows.map((d) => v.dimScores[d.id] ?? 'Not assessed')
      md += `| ${v.vendor} | ${v.productCount} | ${overallLabel(v.overall)} | ${scores.join(' | ')} |\n`
    }
  }

  md += '\n## Observability Tooling Notes (CSWP.39 §5)\n\n'
  md += `**Crypto scanner:** ${notes.scannerNotes.trim() || '_Not specified_'}\n\n`
  md += `**CVE / vuln-mgmt feed:** ${notes.cveNotes.trim() || '_Not specified_'}\n\n`
  md += `**SIEM crypto-drift rules:** ${notes.siemNotes.trim() || '_Not specified_'}\n\n`
  md += `**Zero-Trust enforcement:** ${notes.ztNotes.trim() || '_Not specified_'}\n\n`

  md = md.replace(/—/g, '-').replace(/–/g, '-').replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
  return md
}

export const SCORECARD_SAMPLE_PRODUCTS = ['aws-lc', 'bouncy-castle-java']

export function VendorScorecardBuilder({
  onOutput,
}: {
  onOutput?: (output: ScorecardOutput) => void
}) {
  return (
    <ToolSampleSession>
      {(sample) => <VendorWorksheet sample={sample} onOutput={sample ? undefined : onOutput} />}
    </ToolSampleSession>
  )
}

function VendorWorksheet({
  sample,
  onOutput,
}: {
  sample: boolean
  onOutput?: (output: ScorecardOutput) => void
}) {
  const selectedProducts = useSelectedProductIds()
  const myProducts = sample ? SCORECARD_SAMPLE_PRODUCTS : selectedProducts
  const { addExecutiveDocument } = useModuleStore()
  const inRouter = useInRouterContext()
  const hasProducts = myProducts.length > 0
  const { myFrameworks, industry } = useExecutiveModuleData()
  const vendorDependency = useAssessmentStore((s) => s.vendorDependency)
  const [seedCleared, setSeedCleared] = useState(false)
  const savedInputs = useSavedArtifactInputs<SavedScorecardInputs>(
    'vendor-scorecard',
    sample ? 'sample' : undefined
  )

  const selectedItems = useMemo(
    () => (hasProducts ? resolveProductNames(myProducts) : []),
    [myProducts, hasProducts]
  )

  // Per-dimension: which products are checked. Seeded from the last-saved
  // artifact's `inputs` (arrays — Sets aren't JSON-serializable) when present.
  const [checkedProducts, setCheckedProducts] = useState<Record<string, Set<string>>>(() => {
    const initial: Record<string, Set<string>> = {}
    for (const d of DIMENSIONS) {
      initial[d.id] = new Set<string>(
        savedInputs?.checkedProducts?.[d.id] ??
          (sample && !d.autoDetect
            ? d.id === 'crypto-agility'
              ? ['aws-lc']
              : SCORECARD_SAMPLE_PRODUCTS
            : [])
      )
    }
    return initial
  })

  // Per-dimension: use slider instead of product picking
  const [useSlider, setUseSlider] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {}
    for (const d of DIMENSIONS) {
      initial[d.id] = savedInputs?.useSlider?.[d.id] ?? !hasProducts
    }
    return initial
  })

  const [sliderScores, setSliderScores] = useState<Record<string, number>>(
    () => savedInputs?.sliderScores ?? {}
  )

  // User-adjustable weight overrides (0–1). Saved artifact uses the same values.
  const [weightOverrides, setWeightOverrides] = useState<Record<string, number>>(
    savedInputs?.weightOverrides ?? {}
  )

  const effectiveWeight = useCallback(
    (dimId: string): number =>
      dimId in weightOverrides
        ? (weightOverrides[dimId] ?? 0)
        : (DIMENSIONS.find((d) => d.id === dimId)?.weight ?? 0),
    [weightOverrides]
  )

  const handleWeightChange = useCallback((dimId: string, pct: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)))
    setWeightOverrides((prev) => ({ ...prev, [dimId]: clamped / 100 }))
  }, [])

  // Which dimension is expanded — open pqc-roadmap first when the user
  // reports heavy vendor dependency (so they immediately see roadmap risk),
  // otherwise let the user pick.
  // Inside the Business tool frame the open dimension is ?open=<dimension>; elsewhere the part keeps it.
  const routed = useToolStartFrame()
  const [openDim, setOpenDim] = useToolUrlParamOrLocal('open', undefined, routed)
  const [dimTouched, setDimTouched] = useState(false)
  const expandedDim =
    DIMENSIONS.find((d) => slugify(d.id) === openDim)?.id ??
    (!sample && !dimTouched && vendorDependency === 'heavy-vendor' ? 'pqc-roadmap' : null)
  const setExpandedDim = (id: string | null) => {
    setDimTouched(true)
    setOpenDim(id === null ? null : slugify(id))
  }
  // The chosen vendor cell is ?cell=<vendor>.<dimension> (slugs); picking one also opens that dimension's card below.
  const [cellParam, setCellParam] = useToolUrlParamOrLocal('cell', undefined, routed)
  const pickCell = (vendor: string, dimId: string) => {
    const key = `${slugify(vendor)}.${slugify(dimId)}`
    setCellParam(cellParam === key ? null : key)
    if (cellParam !== key) setExpandedDim(dimId)
  }

  // Selection last synced into checks/sliders; pre-seeded when saved inputs were restored so the
  // first run does not wipe them.
  const selectionKey = `${selectedItems.map(productKey).join('|')}#${myProducts.join('|')}`
  const syncedSelectionKey = useRef<string | null>(savedInputs ? selectionKey : null)

  // Auto-initialize checked products when selectedItems change
  useEffect(() => {
    if (selectedItems.length === 0) return
    if (syncedSelectionKey.current === selectionKey) return
    syncedSelectionKey.current = selectionKey
    // Guarded derived-state sync: this effect re-runs only when selectedItems/myProducts
    // change (not on every render) and uses functional updaters, so the cascading-render
    // this rule guards against cannot occur here. Scoped to the two initialization setstates.
    /* eslint-disable react-hooks/set-state-in-effect */
    setCheckedProducts((prev) => {
      const next = { ...prev }
      for (const d of DIMENSIONS) {
        if (d.autoDetect) {
          const auto = new Set<string>()
          for (const item of selectedItems) {
            if (d.autoDetect(item)) {
              auto.add(productKey(item))
            }
          }
          next[d.id] = auto
        } else {
          // Keep existing manual checks, but remove any that are no longer in selection
          const currentKeys = new Set(myProducts)
          next[d.id] = new Set([...(prev[d.id] ?? [])].filter((k) => currentKeys.has(k)))
        }
      }
      return next
    })
    // Reset slider mode when products are selected
    setUseSlider((prev) => {
      const next = { ...prev }
      for (const d of DIMENSIONS) {
        next[d.id] = false
      }
      return next
    })
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [selectedItems, myProducts, selectionKey])

  // Compute score for a dimension; null = not assessed (left out of the weighted total)
  const getScore = useCallback(
    (dimId: string): number | null => {
      if (useSlider[dimId] || !hasProducts) {
        return sliderScores[dimId] ?? null
      }
      const dim = DIMENSIONS.find((d) => d.id === dimId)
      return dim ? scoreDimension(dim, selectedItems, checkedProducts[dimId]) : 0
    },
    [useSlider, sliderScores, checkedProducts, selectedItems, hasProducts]
  )

  // Overall weighted score — uses live weight overrides so display and export agree
  const weightedTotal = useMemo(() => {
    let totalWeight = 0
    let weightedSum = 0
    for (const d of DIMENSIONS) {
      const score = getScore(d.id)
      if (score === null) continue // not assessed: no score, and its weight is not in the total
      const w = effectiveWeight(d.id)
      weightedSum += score * w
      totalWeight += w
    }
    return totalWeight > 0 ? Math.round(weightedSum / totalWeight) : null
  }, [getScore, effectiveWeight])

  // Per-vendor breakdown — each vendor scored on its own products, sorted best
  // to worst. The headline above is a portfolio average; this is what a buyer
  // actually compares.
  const vendorScorecards = useMemo(
    () =>
      computeVendorScorecards(selectedItems, checkedProducts, effectiveWeight, {
        useSlider,
        sliderScores,
      }),
    [selectedItems, checkedProducts, effectiveWeight, useSlider, sliderScores]
  )

  const assessedDimensions = DIMENSIONS.filter((d) => getScore(d.id) !== null).length
  const lowestVendor = vendorScorecards
    .filter((r) => r.overall !== null)
    .sort((x, y) => (x.overall ?? 0) - (y.overall ?? 0))[0]

  // Emit scorecard output to parent whenever vendor scores change
  useEffect(() => {
    if (!onOutput) return
    const low = vendorScorecards
      .filter((r) => r.overall !== null && r.overall < 50)
      .map((r) => r.vendor)
    onOutput({ rows: vendorScorecards, lowReadinessVendors: low })
  }, [onOutput, vendorScorecards])

  const toggleProductForDimension = useCallback((dimId: string, key: string) => {
    setCheckedProducts((prev) => {
      const set = new Set(prev[dimId] ?? [])
      if (set.has(key)) {
        set.delete(key)
      } else {
        set.add(key)
      }
      return { ...prev, [dimId]: set }
    })
  }, [])

  const toggleSliderMode = useCallback((dimId: string) => {
    setUseSlider((prev) => ({ ...prev, [dimId]: !prev[dimId] }))
  }, [])

  // Export and save to module store
  // CSWP.39 §5 — Observability tooling notes per vendor relationship.
  const [scannerNotes, setScannerNotes] = useState(savedInputs?.scannerNotes ?? '')
  const [cveNotes, setCveNotes] = useState(savedInputs?.cveNotes ?? '')
  const [siemNotes, setSiemNotes] = useState(savedInputs?.siemNotes ?? '')
  const [ztNotes, setZtNotes] = useState(savedInputs?.ztNotes ?? '')

  const exportMarkdown = useMemo(() => {
    const dimensionRows: ScorecardDimensionRow[] = DIMENSIONS.map((d) => ({
      id: d.id,
      label: d.label,
      score: getScore(d.id),
      weightPct: Math.round(effectiveWeight(d.id) * 100),
      method:
        useSlider[d.id] || !hasProducts
          ? getScore(d.id) === null
            ? 'Awaiting manual input'
            : 'Manual'
          : d.catalogueLevel
            ? getScore(d.id) === null
              ? 'No structured catalogue entry for the selected products'
              : `${assessedCount(d, selectedItems)}/${selectedItems.length} products assessed`
            : `${checkedProducts[d.id]?.size ?? 0}/${selectedItems.length} products`,
    }))
    return (
      (sample ? 'Sample data\n\n' : '') +
      buildScorecardMarkdown(
        weightedTotal,
        hasProducts ? selectedItems.length : null,
        dimensionRows,
        hasProducts ? vendorScorecards : [],
        { scannerNotes, cveNotes, siemNotes, ztNotes }
      )
    )
  }, [
    sample,
    weightedTotal,
    getScore,
    useSlider,
    checkedProducts,
    selectedItems,
    hasProducts,
    scannerNotes,
    cveNotes,
    siemNotes,
    ztNotes,
    effectiveWeight,
    vendorScorecards,
  ])

  // Save to the Command Center on an explicit Save click (the export card below).
  const handleSaveArtifact = useCallback(() => {
    const checkedProductsForSave: Record<string, string[]> = {}
    for (const [dimId, keys] of Object.entries(checkedProducts)) {
      checkedProductsForSave[dimId] = [...keys]
    }
    const lowReadinessVendors = vendorScorecards
      .filter((r) => r.overall !== null && r.overall < 50)
      .map((r) => r.vendor)
    addExecutiveDocument({
      id: `vendor-scorecard-${MODULE_ID}${sample ? '-sample' : ''}`,
      moduleId: MODULE_ID,
      type: 'vendor-scorecard',
      title: `${sample ? 'Sample · ' : ''}Vendor PQC Readiness Scorecard (${weightedTotal === null ? 'not assessed' : `${weightedTotal}/100`})`,
      data: exportMarkdown,
      createdAt: Date.now(),
      ...(sample
        ? {}
        : {
            output: {
              rows: vendorScorecards,
              lowReadinessVendors,
            } satisfies ScorecardOutput,
          }),
      inputs: {
        ...(sample ? { __artifactScope: 'sample' } : {}),
        checkedProducts: checkedProductsForSave,
        useSlider,
        sliderScores,
        weightOverrides,
        scannerNotes,
        cveNotes,
        siemNotes,
        ztNotes,
      },
    })
  }, [
    sample,
    addExecutiveDocument,
    weightedTotal,
    exportMarkdown,
    vendorScorecards,
    checkedProducts,
    useSlider,
    sliderScores,
    weightOverrides,
    scannerNotes,
    cveNotes,
    siemNotes,
    ztNotes,
  ])

  const seedSources: string[] = []
  if (!sample && !seedCleared) {
    if (hasProducts)
      seedSources.push(
        `${myProducts.length} product${myProducts.length !== 1 ? 's' : ''} from /migrate`
      )
    if (industry) seedSources.push(`industry (${industry})`)
    if (vendorDependency) seedSources.push(`vendor dependency (${vendorDependency})`)
    if (myFrameworks.length > 0)
      seedSources.push(
        `${myFrameworks.length} framework${myFrameworks.length !== 1 ? 's' : ''} from /compliance`
      )
  }

  return (
    <div className="space-y-6">
      {seedSources.length > 0 && (
        <PreFilledBanner
          sources={seedSources}
          summary={`Vendors and dimensions seeded from ${seedSources.join(' + ')}.`}
          onClear={() => setSeedCleared(true)}
        />
      )}
      {/* Intro */}
      <div className="bg-muted/50 rounded-lg p-4 border border-border flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-foreground/80">
          Score your vendors across six PQC readiness dimensions.{' '}
          {hasProducts ? (
            <>
              Click each dimension to pick which of your{' '}
              <span className="text-primary font-medium">{selectedItems.length}</span> selected
              products meet the requirement. You can also switch to the slider for manual scoring.
            </>
          ) : (
            <>
              Use the sliders to set each score. Select your products on /migrate for product-level
              scoring.
            </>
          )}
        </p>
        {hasProducts && (
          <Button
            variant="outline"
            size="sm"
            type="button"
            onClick={() => {
              const allSliders = DIMENSIONS.every((d) => useSlider[d.id])
              const next: Record<string, boolean> = {}
              for (const d of DIMENSIONS) next[d.id] = !allSliders
              setUseSlider(next)
            }}
            className="text-xs h-7 max-md:min-h-touch px-2.5 shrink-0"
          >
            {DIMENSIONS.every((d) => useSlider[d.id]) ? (
              <>
                <Users size={12} className="mr-1.5" /> Catalog Products
              </>
            ) : (
              <>
                <SlidersHorizontal size={12} className="mr-1.5" /> Manual Sliders
              </>
            )}
          </Button>
        )}
      </div>

      {/* Overall score: one headline, with the lens and the coverage it rests on. */}
      <StatTiles
        title="Vendor readiness"
        description={weightedTotal === null && !hasProducts ? 'Manual assessment' : undefined}
        tiles={[
          {
            id: 'headline',
            label: 'PQC readiness',
            value:
              weightedTotal === null
                ? 'Not assessed'
                : formatScore(
                    weightedTotal,
                    hasProducts ? 'Portfolio average' : 'Manual assessment',
                    (assessedDimensions / DIMENSIONS.length) * 100
                  ),
            valueTestId: 'vendor-score',
            origin: { word: hasProducts ? 'Catalogue' : 'Yours' },
          },
          {
            id: 'vendors',
            label: 'Vendors',
            value: String(vendorScorecards.length),
            origin: { word: 'Catalogue' },
          },
          {
            id: 'lowest',
            label: 'Lowest vendor',
            value:
              lowestVendor?.overall === null || lowestVendor === undefined
                ? 'Not assessed'
                : `${lowestVendor.overall} / 100`,
            hint: lowestVendor?.vendor,
            origin: { word: 'Catalogue' },
          },
          {
            id: 'dimensions',
            label: 'Dimensions assessed',
            value: `${assessedDimensions} of ${DIMENSIONS.length}`,
            origin: { word: hasProducts ? 'Catalogue' : 'Yours' },
          },
        ]}
      />
      <div className="glass-panel p-6 text-center">
        {vendorScorecards.length > 1 && (
          <p className="text-xs text-muted-foreground mt-2">
            This blends {vendorScorecards.length} vendors — see the per-vendor breakdown below for
            procurement comparisons.
          </p>
        )}
        <p className="text-xs text-muted-foreground mt-3 pt-3 border-t border-border/50">
          <strong className="text-foreground/80">How this is scored:</strong> each dimension score
          (0–100) is the share of your products ticked for it, multiplied by its weight; the
          weighted scores are summed and divided by the total weight. The weights, the color bands
          (75 and 50) and the 50-point low-readiness line are Hub teaching choices, not an industry
          standard, and no dimension measures how far a product is actually deployed. Three
          dimensions pre-tick products from the catalogue, each by a different rule.{' '}
          <em>PQC Algorithm Support</em> ticks products whose catalogue PQC status is available or
          partial. Where an entry has no status, its support wording decides: it must start with Yes
          or mention partial or hybrid support. Review the ticks, because neither says which
          operations, versions or settings are in use. <em>FIPS 140-3 Validation</em> follows the
          certificate stage: it ticks only products whose entry cites an Active FIPS 140-3 CMVP
          module certificate (ACVP/CAVP algorithm-validation-only, in-process, and FIPS 140-2
          entries — which moved to the CMVP Historical List in September 2026 — do not count). Nor
          does a certificate that belongs only to a separately distributed edition of the product.
          The certificate scope is not checked, so it can cover classical algorithms only.{' '}
          <em>Hybrid Mode Support</em> reads only the catalogue&apos;s structured hybrid
          key-exchange and composite-signature fields, never the description text. Hybrid TLS or a
          hybrid API counts in full, support that is only experimental counts half, and a product
          with no structured entry is shown as Not assessed. Not assessed means the catalogue has no
          structured hybrid entry for it, which says nothing about the product itself: it is left
          out of that dimension&apos;s score, and if none of your products has an entry the
          dimension is left out of the total and the remaining weights are divided among themselves.
          Confirm hybrid support in the vendor&apos;s documentation. You tick the other three
          dimensions yourself.
        </p>
      </div>

      {weightedTotal === null && !savedInputs && (
        <div className="glass-panel border border-status-warning/30 bg-status-warning/5 p-3 text-center text-sm text-status-warning">
          Give at least one weighted dimension a score to save this scorecard. You can enter zero.
        </div>
      )}

      {/* Per-vendor breakdown */}
      {hasProducts && vendorScorecards.length > 0 && (
        <div className="glass-panel p-4">
          <p className="text-sm font-semibold text-foreground mb-1">Per-vendor readiness</p>
          <p className="text-xs text-muted-foreground mb-3">
            Each vendor scored on its own products (best to worst). The portfolio average above can
            hide a weak vendor inside a strong set.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground border-b border-border">
                  <th className="py-1.5 pr-3 font-medium">Vendor</th>
                  <th className="py-1.5 px-2 font-medium text-center">Products</th>
                  <th className="py-1.5 px-2 font-medium text-center">Overall</th>
                  {DIMENSIONS.map((d) => (
                    <th key={d.id} className="py-1.5 px-2 font-medium text-center">
                      {d.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {vendorScorecards.map((v) => (
                  <tr key={v.vendor} className="border-b border-border/50">
                    <td className="py-1.5 pr-3 text-foreground">{v.vendor}</td>
                    <td className="py-1.5 px-2 text-center text-muted-foreground">
                      {v.productCount}
                    </td>
                    <td className={`py-1.5 px-2 text-center font-bold ${getScoreColor(v.overall)}`}>
                      {v.overall ?? 'Not assessed'}
                    </td>
                    {DIMENSIONS.map((d) => {
                      const dimScore = v.dimScores[d.id] ?? null
                      const picked = cellParam === `${slugify(v.vendor)}.${slugify(d.id)}`
                      return (
                        <td
                          key={d.id}
                          className={`p-0.5 text-center ${
                            dimScore === null ? 'text-muted-foreground' : getScoreColor(dimScore)
                          }`}
                        >
                          <RoleButton
                            emphasis={picked ? 'primary' : 'quiet'}
                            dense
                            aria-pressed={picked}
                            aria-label={`${v.vendor} — ${d.label}: ${dimScore ?? 'Not assessed'}`}
                            onClick={() => pickCell(v.vendor, d.id)}
                            className="w-full justify-center"
                          >
                            {dimScore ?? 'Not assessed'}
                          </RoleButton>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {(() => {
            const picked = vendorScorecards
              .flatMap((v) => DIMENSIONS.map((d) => ({ v, d })))
              .find(({ v, d }) => cellParam === `${slugify(v.vendor)}.${slugify(d.id)}`)
            if (!picked) return null
            const { v, d } = picked
            return (
              <div
                data-cell-detail
                aria-live="polite"
                className="mt-3 rounded-2xl border border-border bg-card p-3"
              >
                <p className="type-small font-semibold">
                  {v.vendor} × {d.label}
                </p>
                <p className="type-small">
                  {v.dimScores[d.id] == null ? 'Not assessed' : `${v.dimScores[d.id]} / 100`} ·{' '}
                  {v.productCount} {v.productCount === 1 ? 'product' : 'products'}
                </p>
              </div>
            )
          })()}
        </div>
      )}

      {/* Dimension cards */}
      <AccordionGroup
        title="Scorecard dimensions"
        hideTitle
        mountClosed={false}
        openId={expandedDim}
        onOpenChange={setExpandedDim}
        items={DIMENSIONS.map((d) => {
          const rawScore = getScore(d.id)
          const score = rawScore ?? 0
          const notAssessed = rawScore === null
          const isSliderMode = useSlider[d.id] || !hasProducts
          const checked = checkedProducts[d.id] ?? new Set()
          const assessedN = assessedCount(d, selectedItems)

          return {
            id: d.id,
            rowAttrs: { 'data-workshop-target': `vendor-scorecard-dimension-${d.id}` },
            title: (
              <span className="block">
                <span className="flex items-center justify-between">
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="block min-w-0">
                      <span className="block text-sm font-medium text-foreground">{d.label}</span>
                      <span className="block text-xs font-normal text-muted-foreground">
                        {d.description}
                      </span>
                    </span>
                  </span>
                  <span className="flex items-center gap-3 shrink-0 ml-3">
                    {!isSliderMode && hasProducts && (
                      <span className="text-xs text-muted-foreground">
                        {d.catalogueLevel
                          ? `${assessedN}/${selectedItems.length} assessed`
                          : `${checked.size}/${selectedItems.length}`}
                      </span>
                    )}
                    {notAssessed ? (
                      <span className="text-sm font-medium text-muted-foreground">
                        Not assessed
                      </span>
                    ) : (
                      <span className={`type-stat tabular-nums ${getScoreColor(score)}`}>
                        {score}
                      </span>
                    )}
                    <span className="text-xs text-muted-foreground">
                      ({Math.round(effectiveWeight(d.id) * 100)}%
                      {notAssessed ? ', not counted' : ''})
                    </span>
                  </span>
                </span>
                <span className="mt-2 block">
                  <span className="block h-1.5 bg-muted rounded-full overflow-hidden">
                    <span
                      className={`block h-full rounded-full transition-all duration-300 ${getBarColor(score)}`}
                      style={{ width: `${score}%` }}
                    />
                  </span>
                </span>
              </span>
            ),
            content: (
              <div>
                {hasProducts && (
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs text-muted-foreground">
                      {isSliderMode
                        ? 'Manual slider scoring'
                        : 'Pick products that meet this requirement'}
                    </span>
                    <Button
                      variant="ghost"
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        toggleSliderMode(d.id)
                      }}
                      className="max-md:min-h-touch inline-flex items-center gap-1.5 text-xs px-2 py-1 rounded border border-border hover:bg-muted/50 transition-colors text-muted-foreground hover:text-foreground"
                    >
                      {isSliderMode ? (
                        <>
                          <Users size={12} /> Pick products
                        </>
                      ) : (
                        <>
                          <SlidersHorizontal size={12} /> Use slider
                        </>
                      )}
                    </Button>
                  </div>
                )}

                {isSliderMode || !hasProducts ? (
                  /* Slider mode */
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <PairedSlider
                        id={`vendor-score-${d.id}`}
                        label={d.label}
                        hideLabel
                        rangeTarget={`vendor-scorecard-score-${d.id}`}
                        min={0}
                        max={100}
                        value={sliderScores[d.id] ?? 0}
                        onChange={(n) =>
                          setSliderScores((prev) => ({
                            ...prev,
                            [d.id]: n,
                          }))
                        }
                        className="min-w-60 flex-1"
                      />
                      {sliderScores[d.id] === undefined && (
                        <span className="text-sm font-medium text-foreground tabular-nums">—</span>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setSliderScores((prev) => {
                            if (prev[d.id] === undefined) return { ...prev, [d.id]: 0 }
                            const next = { ...prev }
                            delete next[d.id]
                            return next
                          })
                        }
                      >
                        {notAssessed ? 'Record zero' : 'Clear score'}
                      </Button>
                    </div>
                    {hasProducts && vendorScorecards.length > 1 && (
                      <div className="space-y-2 rounded-lg border border-border/60 bg-muted/20 p-3">
                        <p className="type-small font-medium text-foreground">
                          Per-vendor slider overrides (optional; defaults to global slider above)
                        </p>
                        {vendorScorecards.map((vRow) => {
                          const vKey = `${vRow.vendor}::${d.id}`
                          const hasOverride = vKey in sliderScores
                          return (
                            <div key={vKey} className="flex flex-wrap items-center gap-2">
                              <span className="text-xs text-muted-foreground w-36 truncate">
                                {vRow.vendor}
                              </span>
                              <PairedSlider
                                id={`vendor-score-${slugify(vRow.vendor)}-${d.id}`}
                                label={`${vRow.vendor} ${d.label}`}
                                hideLabel
                                min={0}
                                max={100}
                                value={sliderScores[vKey] ?? sliderScores[d.id] ?? 0}
                                onChange={(n) =>
                                  setSliderScores((prev) => ({
                                    ...prev,
                                    [vKey]: n,
                                  }))
                                }
                                className="min-w-44 flex-1"
                              />
                              {hasOverride && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() =>
                                    setSliderScores((prev) => {
                                      const next = { ...prev }
                                      delete next[vKey]
                                      return next
                                    })
                                  }
                                  className="h-7 px-2 text-xs text-muted-foreground"
                                >
                                  Use global
                                </Button>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  /* Product picking mode */
                  <div className="space-y-1 max-h-60 overflow-y-auto">
                    {d.catalogueLevel && assessedN < selectedItems.length && (
                      <p className="text-xs text-muted-foreground pb-1">
                        {selectedItems.length - assessedN} of {selectedItems.length} selected
                        products have no structured entry in the catalogue. They are not assessed
                        and are left out of this score; use the slider to enter your own view.
                      </p>
                    )}
                    {selectedItems.map((item) => {
                      const key = productKey(item)
                      const isChecked = checked.has(key)
                      const level = d.catalogueLevel?.(item)
                      return (
                        <Button
                          variant="ghost"
                          key={key}
                          type="button"
                          disabled={level === 'not-assessed'}
                          onClick={() => toggleProductForDimension(d.id, key)}
                          className={`w-full max-md:min-h-touch flex items-center gap-2 px-2 py-1.5 rounded text-left transition-colors ${
                            isChecked ? 'bg-primary/5 hover:bg-primary/10' : 'hover:bg-muted/30'
                          }`}
                        >
                          {isChecked ? (
                            <CheckSquare size={14} className="text-primary shrink-0" />
                          ) : (
                            <Square size={14} className="text-muted-foreground/40 shrink-0" />
                          )}
                          <span
                            className={`text-sm truncate ${isChecked ? 'text-foreground' : 'text-muted-foreground'}`}
                          >
                            {item.softwareName}
                          </span>
                          {d.autoDetect && (
                            <span
                              className={`type-small ml-auto shrink-0 ${
                                d.autoDetect(item)
                                  ? 'text-status-success'
                                  : level === 'not-assessed'
                                    ? 'text-muted-foreground'
                                    : 'text-muted-foreground/50'
                              }`}
                            >
                              {level === 'not-assessed'
                                ? 'Not assessed'
                                : level === 'partial'
                                  ? 'partial (experimental)'
                                  : d.autoDetect(item)
                                    ? 'detected'
                                    : ''}
                            </span>
                          )}
                        </Button>
                      )
                    })}
                  </div>
                )}

                {/* Weight override — keeps saved artifact in sync with the on-screen display */}
                <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border/30">
                  <span className="text-xs text-muted-foreground flex-1">Dimension weight</span>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    aria-label={`Weight for ${d.label} (%)`}
                    value={Math.round(effectiveWeight(d.id) * 100)}
                    onChange={(e) => handleWeightChange(d.id, parseInt(e.target.value) || 0)}
                    onClick={(e) => e.stopPropagation()}
                    className="w-16 max-md:min-h-touch text-xs text-right border border-border rounded px-1 py-0.5 bg-background focus:outline-none focus:ring-1 focus:ring-primary tabular-nums"
                  />
                  <span className="text-xs text-muted-foreground">%</span>
                  {d.id in weightOverrides && (
                    <Button
                      variant="ghost"
                      type="button"
                      className="h-auto max-md:min-h-touch p-0 text-xs text-muted-foreground hover:text-foreground underline underline-offset-2"
                      onClick={(e) => {
                        e.stopPropagation()
                        setWeightOverrides((prev) => {
                          const next = { ...prev }
                          delete next[d.id]
                          return next
                        })
                      }}
                    >
                      Reset
                    </Button>
                  )}
                </div>
              </div>
            ),
          }
        })}
      />

      {/* No products hint */}
      {!hasProducts && (
        <div className="flex items-start gap-2 text-xs text-muted-foreground bg-muted/30 rounded-lg p-3 border border-border">
          <Info size={14} className="mt-0.5 shrink-0" />
          <span>
            Using manual slider scoring. Select your products on /migrate to enable product-level
            scoring.
          </span>
        </div>
      )}

      {/* CSWP.39 §5 — Observability tooling notes */}
      <div className="glass-panel p-4 space-y-3">
        <div>
          <h2 className="type-block-title">Observability Tooling Notes (CSWP.39 §5)</h2>
          <p className="text-xs text-muted-foreground mt-1">
            Document which observability tooling this vendor relationship relies on. Educational —
            these notes export with the scorecard. Browse{' '}
            {inRouter ? (
              <Link to="/migrate?domain=discovery" className="text-primary underline">
                Cryptographic Discovery Platforms
              </Link>
            ) : (
              <a href="/migrate?domain=discovery" className="text-primary underline">
                Cryptographic Discovery Platforms
              </a>
            )}{' '}
            and{' '}
            {inRouter ? (
              <Link to="/migrate?domain=network" className="text-primary underline">
                SASE &amp; Zero Trust
              </Link>
            ) : (
              <a href="/migrate?domain=network" className="text-primary underline">
                SASE &amp; Zero Trust
              </a>
            )}{' '}
            for examples.
          </p>
        </div>
        <div>
          <label
            htmlFor="cswp39-scanner-notes"
            className="text-xs font-medium text-foreground block mb-1"
          >
            Crypto scanner (algorithms / key lengths / cert details)
          </label>
          <textarea
            id="cswp39-scanner-notes"
            className="w-full text-sm rounded-md border border-input bg-background p-2 min-h-touch"
            placeholder="e.g., Keyfactor AgileSec covering code + traffic"
            value={scannerNotes}
            onChange={(e) => setScannerNotes(e.target.value)}
          />
        </div>
        <div>
          <label
            htmlFor="cswp39-cve-notes"
            className="text-xs font-medium text-foreground block mb-1"
          >
            CVE / vulnerability-management feed (with EoL tracking)
          </label>
          <textarea
            id="cswp39-cve-notes"
            className="w-full text-sm rounded-md border border-input bg-background p-2 min-h-touch"
            placeholder="e.g., NVD subscription + CISA KEV alerts; library-EoL tracker via Snyk"
            value={cveNotes}
            onChange={(e) => setCveNotes(e.target.value)}
          />
        </div>
        <div>
          <label
            htmlFor="cswp39-siem-notes"
            className="text-xs font-medium text-foreground block mb-1"
          >
            SIEM crypto-drift / cipher-suite anomaly rules
          </label>
          <textarea
            id="cswp39-siem-notes"
            className="w-full text-sm rounded-md border border-input bg-background p-2 min-h-touch"
            placeholder="e.g., Splunk rule alerting on TLS handshakes negotiating non-CNSA suites"
            value={siemNotes}
            onChange={(e) => setSiemNotes(e.target.value)}
          />
        </div>
        <div>
          <label
            htmlFor="cswp39-zt-notes"
            className="text-xs font-medium text-foreground block mb-1"
          >
            Zero-Trust enforcement (policy engines blocking disallowed cipher suites)
          </label>
          <textarea
            id="cswp39-zt-notes"
            className="w-full text-sm rounded-md border border-input bg-background p-2 min-h-touch"
            placeholder="e.g., Cloudflare Zero Trust policy denying RSA-PKCS#1 v1.5 inbound"
            value={ztNotes}
            onChange={(e) => setZtNotes(e.target.value)}
          />
        </div>
      </div>

      {/* Export */}
      <ExportableArtifact
        title="Vendor PQC Readiness — Export"
        exportData={exportMarkdown}
        filename="vendor-pqc-scorecard"
        formats={['markdown', 'pdf']}
        onExport={weightedTotal === null && !savedInputs ? undefined : handleSaveArtifact}
        wideTable
      >
        <p className="text-sm text-muted-foreground">
          Export the scorecard above as a shareable document. Includes observability tooling notes.
        </p>
        {weightedTotal === null && !savedInputs && (
          <p role="status" className="mt-2 text-sm font-semibold text-status-warning">
            Save appears here once at least one dimension has a score. Open a dimension above and
            set its slider (zero counts).
          </p>
        )}
      </ExportableArtifact>
    </div>
  )
}
