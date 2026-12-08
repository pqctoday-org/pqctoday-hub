// SPDX-License-Identifier: AGPL-3.0-only
import { Expander, roleButtonClass } from '@/components/grammar'
import { cn } from '@/lib/utils'
import React, { useState, useMemo, useContext, useEffect } from 'react'
import { Link } from 'react-router'
import { Package, ArrowRight, EyeOff } from 'lucide-react'
import {
  useMigrateSelectionStore,
  useSelectedProductIds,
} from '../../store/useMigrateSelectionStore'
import { useAssessmentStore } from '../../store/useAssessmentStore'
import { softwareData } from '../../data/migrateData'
import { Button } from '../ui/button'
import { useSectionInfo } from './sections/reportContentShared'
import clsx from 'clsx'
import { migrateLayerHref } from '@/utils/migrateLinks'
import { FipsStatusBadge } from '@/components/common/FipsStatusBadge'
import { SectionExpandContext } from '@/contexts/sectionExpandContext'
import { RENDER_ORDER_FULL } from '@/components/Assess/redesign/assessFlowModel'

/** Position of the infrastructure question in the full assessment (1-based, as the wizard numbers it). */
const INFRA_STEP_NUMBER = RENDER_ORDER_FULL.indexOf('infra') + 1

const priorityConfig = {
  Critical: { color: 'text-destructive', bg: 'bg-destructive/10' },
  High: { color: 'text-warning', bg: 'bg-warning/10' },
  Medium: { color: 'text-primary', bg: 'bg-primary/10' },
  Low: { color: 'text-success-legible', bg: 'bg-success/10' },
} as const

interface MigrationToolkitProps {
  /** Infrastructure layer IDs from the assessment (e.g. ['Hardware', 'Cloud']). */
  assessmentInfrastructure: string[]
  /** Per-layer sub-category selections; empty array = all sub-cats in that layer. */
  assessmentSubCategories: Record<string, string[]>
  /** Industry from the assessment. Accepted for callers' convenience; the list is not filtered by it. */
  assessmentIndustry: string
  /** Whether section starts expanded (default true). */
  defaultOpen?: boolean
}

export const MigrationToolkit: React.FC<MigrationToolkitProps> = ({
  assessmentInfrastructure,
  assessmentSubCategories,
  defaultOpen = true,
}) => {
  const [open, setOpen] = useState(defaultOpen)
  // "Expand all" / "Collapse" in the report's table of contents.
  const { expandToken, collapseToken } = useContext(SectionExpandContext)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (expandToken > 0) setOpen(true)
  }, [expandToken])
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (collapseToken > 0) setOpen(false)
  }, [collapseToken])
  const hiddenProducts = useMigrateSelectionStore((s) => s.hiddenProducts)
  const hideProduct = useMigrateSelectionStore((s) => s.hideProduct)
  const restoreAll = useMigrateSelectionStore((s) => s.restoreAll)
  const myProducts = useSelectedProductIds()
  const importProductSelection = useAssessmentStore((s) => s.importProductSelection)

  // "Selected" mode: user has explicitly bookmarked products AND the import toggle is ON
  const useSelectedMode = importProductSelection && myProducts.length > 0
  // The product list follows the assessed infrastructure layers (and sub-categories) only.
  // With no layer chosen and nothing bookmarked there is nothing to tailor it to, so the
  // section asks for that input instead of listing the whole catalogue.
  const noInfraSelected = !useSelectedMode && assessmentInfrastructure.length === 0
  // One assessed infrastructure layer → land on its Migrate domain; otherwise
  // there is no single domain to pick, so the catalog opens as-is.
  const profileHref =
    !useSelectedMode && assessmentInfrastructure.length === 1
      ? migrateLayerHref(assessmentInfrastructure[0])
      : '/migrate'

  const { selectedProducts, groupedByLayer } = useMemo(() => {
    const hiddenSet = new Set(hiddenProducts)

    let selected: typeof softwareData

    if (useSelectedMode) {
      // Show only the user's explicitly bookmarked products (minus hidden)
      const mySet = new Set(myProducts)
      selected = softwareData.filter((item) => {
        const key = item.productId
        return mySet.has(key) && !hiddenSet.has(key)
      })
    } else if (noInfraSelected) {
      selected = []
    } else {
      // Fall back to infrastructure-filtered recommendations
      selected = softwareData.filter((item) => {
        const key = item.productId
        return !hiddenSet.has(key)
      })

      // Filter by selected infrastructure layer IDs (exact match)
      if (assessmentInfrastructure.length > 0) {
        selected = selected.filter((item) => {
          const itemLayers = item.infrastructureLayer.split(',').map((l) => l.trim())
          return itemLayers.some((l) => assessmentInfrastructure.includes(l))
        })

        // Further filter by sub-categories (per-layer; empty = all sub-cats in that layer)
        const hasSubCatFilter = assessmentInfrastructure.some(
          (l) => (assessmentSubCategories[l] ?? []).length > 0
        )
        if (hasSubCatFilter) {
          selected = selected.filter((item) => {
            const itemLayers = item.infrastructureLayer.split(',').map((l) => l.trim())
            return itemLayers.some((layer) => {
              if (!assessmentInfrastructure.includes(layer)) return false
              const cats = assessmentSubCategories[layer] ?? []
              return cats.length === 0 || cats.includes(item.categoryName)
            })
          })
        }
      }
    }

    // Sort by migration priority
    const priorityOrder = { Critical: 0, High: 1, Medium: 2, Low: 3 }
    selected.sort((a, b) => {
      const pa = priorityOrder[a.pqcMigrationPriority as keyof typeof priorityOrder] ?? 4
      const pb = priorityOrder[b.pqcMigrationPriority as keyof typeof priorityOrder] ?? 4
      return pa - pb
    })

    // Group by infrastructure layer (take first layer for grouping)
    const grouped = new Map<string, typeof selected>()
    for (const item of selected) {
      const layer = item.infrastructureLayer.split(',')[0].trim() || 'Other'
      const existing = grouped.get(layer) ?? []
      existing.push(item)
      grouped.set(layer, existing)
    }

    return { selectedProducts: selected, groupedByLayer: grouped }
  }, [
    hiddenProducts,
    myProducts,
    useSelectedMode,
    noInfraSelected,
    assessmentInfrastructure,
    assessmentSubCategories,
  ])

  const info = useSectionInfo('migrationToolkit')
  const titleRow = (
    <>
      <div className="flex items-center gap-2 font-semibold text-foreground">
        <Package className="text-primary" size={20} />
        Your Migration Toolkit
        {info.tip}
      </div>
      {info.panel}
    </>
  )

  // Selected mode: all bookmarked products are hidden
  if (useSelectedMode && selectedProducts.length === 0) {
    return (
      <div className="glass-panel p-6">
        {titleRow}
        <div className="text-center py-6 mt-4">
          <p className="text-sm text-muted-foreground mb-3">
            All your selected products are hidden.
          </p>
          <Button variant="outline" onClick={restoreAll}>
            Restore Hidden Products
          </Button>
        </div>
      </div>
    )
  }

  // Recommended mode: no infra selected, or no matches
  if (!useSelectedMode && selectedProducts.length === 0) {
    return (
      <div className="glass-panel p-6">
        {titleRow}
        <div className="text-center py-6 mt-4">
          <p className="text-sm text-muted-foreground mb-3">
            {noInfraSelected
              ? `Select your infrastructure layers in Step ${INFRA_STEP_NUMBER} of the full assessment to see relevant migration tools here.`
              : 'No products match your selected infrastructure and sub-categories.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 print:hidden">
            <Link
              to={noInfraSelected ? '/assess' : '/migrate'}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-primary-foreground text-sm font-bold transition-all duration-200 bg-primary border-2 border-ink hover:bg-primary/90"
            >
              {noInfraSelected ? 'Go to Assessment' : 'Explore Tools'}
              <ArrowRight size={14} />
            </Link>
            {noInfraSelected && (
              <Link to="/migrate" className={cn(roleButtonClass('quiet', true))}>
                Browse the Migrate catalog
              </Link>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="glass-panel p-6 print:border print:border-border">
      <div className="flex items-start gap-2">
        <Expander
          open={open}
          onOpenChange={setOpen}
          printOpen
          className="min-w-0 flex-1 border-b-0"
          title={
            <span className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-semibold text-foreground">
                <Package className="text-primary" size={20} aria-hidden="true" />
                Your Migration Toolkit
              </span>
              <span className="text-xs font-normal text-muted-foreground">
                {selectedProducts.length} product{selectedProducts.length !== 1 ? 's' : ''}
                {useSelectedMode && <span className="ml-1.5 text-primary/60">· Selected</span>}
              </span>
            </span>
          }
        >
          <div className="mt-3">
            {info.panel}
            {hiddenProducts.length > 0 && (
              <div className="mb-3 print:hidden">
                <Button
                  variant="ghost"
                  type="button"
                  onClick={restoreAll}
                  className="text-xs px-2.5 py-1 h-auto rounded-full bg-status-warning/10 text-status-warning border border-status-warning/30 hover:bg-status-warning/20"
                >
                  {hiddenProducts.length} hidden · Restore
                </Button>
              </div>
            )}
            <p className="text-sm text-muted-foreground mb-4">
              {useSelectedMode ? (
                <>
                  Your bookmarked products from the{' '}
                  <Link to="/migrate" className={cn(roleButtonClass('quiet', true))}>
                    Migrate catalog
                  </Link>
                  . Select or remove products in the Migrate view or in Step {INFRA_STEP_NUMBER} of
                  the assessment.
                </>
              ) : (
                <>
                  Products from the Migrate catalog in the infrastructure layers and sub-categories
                  you selected in the assessment, ordered by migration priority. Your industry does
                  not change this list. Manage selections in the{' '}
                  <Link to={profileHref} className={cn(roleButtonClass('quiet', true))}>
                    Migrate view
                  </Link>
                  .
                </>
              )}
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left">
                    <th className="w-8 print:hidden" />
                    <th className="py-1.5 pr-3 font-medium text-muted-foreground">Product</th>
                    <th className="py-1.5 pr-3 font-medium text-muted-foreground hidden sm:table-cell">
                      PQC Support
                    </th>
                    <th className="py-1.5 pr-3 font-medium text-muted-foreground hidden md:table-cell">
                      FIPS
                    </th>
                    <th className="py-1.5 font-medium text-muted-foreground">Priority</th>
                  </tr>
                </thead>
                {Array.from(groupedByLayer.entries()).map(([layer, items]) => (
                  <tbody key={layer}>
                    <tr>
                      <td colSpan={5} className="pt-4 pb-1">
                        <h4 className="type-eyebrow">{layer}</h4>
                      </td>
                    </tr>
                    {items.slice(0, 5).map((item) => {
                      const priority =
                        priorityConfig[item.pqcMigrationPriority as keyof typeof priorityConfig]
                      // Only quantum protection is a pre-shared key: its own label, not a PQC tier.
                      const isPsk = item.pqcSupport.toLowerCase().startsWith('psk')

                      return (
                        <tr
                          key={item.productId}
                          className="border-b border-border/50 last:border-b-0"
                        >
                          <td className="p-2 w-8 print:hidden">
                            <Button
                              variant="ghost"
                              type="button"
                              aria-label="Hide this product"
                              onClick={(e) => {
                                e.stopPropagation()
                                hideProduct(item.productId)
                              }}
                              className="p-1 h-auto w-auto rounded text-muted-foreground/40 hover:text-destructive hover:bg-destructive/10"
                            >
                              <EyeOff size={14} />
                            </Button>
                          </td>
                          <td className="py-2 pr-3">
                            <span className="font-medium text-foreground">{item.softwareName}</span>
                            <span className="text-xs text-muted-foreground ml-1.5 hidden lg:inline">
                              {item.categoryName}
                            </span>
                          </td>
                          <td className="py-2 pr-3 hidden sm:table-cell">
                            <span
                              className={clsx(
                                'text-xs',
                                item.pqcSupport.toLowerCase().startsWith('yes')
                                  ? 'text-success-legible'
                                  : isPsk
                                    ? 'text-info-legible'
                                    : item.pqcSupport.toLowerCase().startsWith('partial') ||
                                        item.pqcSupport.toLowerCase().startsWith('limited') ||
                                        item.pqcSupport.toLowerCase().startsWith('planned') ||
                                        item.pqcSupport.toLowerCase().startsWith('in progress')
                                      ? 'text-warning'
                                      : 'text-muted-foreground'
                              )}
                              title={
                                isPsk
                                  ? 'Protected only by a pre-shared key; not post-quantum algorithm support'
                                  : undefined
                              }
                            >
                              {isPsk ? 'PSK' : item.pqcSupport.split('(')[0].trim()}
                            </span>
                          </td>
                          <td className="py-2 pr-3 hidden md:table-cell">
                            <FipsStatusBadge
                              fipsValidated={item.fipsValidated}
                              productId={item.productId}
                              softwareName={item.softwareName}
                            />
                          </td>
                          <td className="py-2">
                            {priority ? (
                              <span
                                className={clsx(
                                  'text-xs px-1.5 py-0.5 rounded',
                                  priority.bg,
                                  priority.color
                                )}
                              >
                                {item.pqcMigrationPriority}
                              </span>
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                {item.pqcMigrationPriority}
                              </span>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                    {items.length > 5 && (
                      <tr>
                        <td colSpan={5} className="py-1">
                          <p className="text-xs text-muted-foreground">
                            +{items.length - 5} more in this layer
                          </p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                ))}
              </table>
            </div>

            <div className="mt-4 pt-3 border-t border-border flex items-center justify-between print:hidden">
              <Link to={profileHref} className={cn(roleButtonClass('quiet', true))}>
                {useSelectedMode ? 'Manage product selections' : 'Explore more tools'}
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </Expander>
        <div className="shrink-0 pt-2 print:hidden">{info.tip}</div>
      </div>
    </div>
  )
}
