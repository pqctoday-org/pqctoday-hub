// SPDX-License-Identifier: AGPL-3.0-only
//
// "Pick an area": the cryptography the reader runs, as a card grid (UX grammar block 6) with the
// search from the filter row (E). Replaces the rail list of areas. Products that match the search
// by name are a record list (block 1) that jumps straight to the product.

import { useEffect, useMemo, useState } from 'react'
import type { PersonaId } from '@/data/learningPersonas'
import { REPLACE_ASSETS, DOMAINS, DECISIONS, type DomainId } from '@/data/migrationAssets'
import { useMigrateSelectionStore } from '@/store/useMigrateSelectionStore'
import { logMigrateAction, logMigrateAssetSearch } from '@/utils/analytics'
import {
  CardGrid,
  Chip,
  FilterRow,
  RecordList,
  RoleButton,
  verbLabel,
  type GridCard,
} from '@/components/grammar'
import { domainProductCount, searchProducts } from './workbenchCatalog'

interface AreaPickerProps {
  persona: PersonaId | null
  selectedDomain: DomainId | null
  onSelect: (domain: DomainId) => void
  /** Jump straight to a product a catalog-wide search matched: sets the domain and opens the product. */
  onSelectProduct: (domain: DomainId, productId: string) => void
}

const FOUNDATION_DOMAINS: DomainId[] = Object.values(DOMAINS)
  .filter((d) => d.kind === 'foundation')
  .map((d) => d.id)

export function AreaPicker({
  persona,
  selectedDomain,
  onSelect,
  onSelectProduct,
}: AreaPickerProps) {
  const plan = useMigrateSelectionStore((s) => s.plan)
  const [query, setQuery] = useState('')
  // The persona whose narrowed set the reader dismissed with "Show all": tracking the persona,
  // not a boolean, brings narrowing back when another persona is chosen.
  const [dismissedFor, setDismissedFor] = useState<PersonaId | null>(null)

  // Researcher and curious readers see the unfiltered catalogue: narrowing stays off for them.
  const narrowed = useMemo(
    () => (persona ? REPLACE_ASSETS.filter((a) => a.focusPersonas.includes(persona)) : []),
    [persona]
  )
  const narrowingActive = narrowed.length > 0 && dismissedFor !== persona

  useEffect(() => {
    if (!query.trim()) return
    const t = window.setTimeout(() => logMigrateAssetSearch(query.trim()), 600)
    return () => window.clearTimeout(t)
  }, [query])

  const q = query.trim().toLowerCase()
  const assets = useMemo(
    () =>
      [...(narrowingActive ? narrowed : REPLACE_ASSETS)]
        .sort((a, b) => a.wave - b.wave)
        .filter((a) => !q || a.label.toLowerCase().includes(q)),
    [narrowingActive, narrowed, q]
  )
  const foundations = FOUNDATION_DOMAINS.filter(
    (id) => !q || DOMAINS[id].label.toLowerCase().includes(q)
  )
  const productMatches = useMemo(() => searchProducts(query, 6), [query])

  const pick = (id: DomainId) => () => onSelect(id)
  const assetCards: GridCard[] = assets.map((asset) => ({
    id: asset.id,
    title: asset.label,
    selected: selectedDomain === asset.id,
    data: { 'workshop-target': `migrate-domain-${asset.id}` },
    chips: (
      <div className="flex flex-wrap gap-1.5">
        {asset.hndl && <Chip family="category" word="HNDL" />}
        <Chip family="category" word={DECISIONS[asset.decision].label} />
        {plan.includes(asset.id) && <Chip family="category" word="In your plan" />}
      </div>
    ),
    body: (
      <span className="type-code text-muted-foreground">
        {asset.classical} → {asset.target}
      </span>
    ),
    action: {
      label: verbLabel('open'),
      ariaLabel: `${verbLabel('open')} ${asset.label}`,
      onClick: pick(asset.id),
    },
  }))
  const foundationCards: GridCard[] = foundations.map((id) => ({
    id,
    title: DOMAINS[id].label,
    selected: selectedDomain === id,
    data: { 'workshop-target': `migrate-domain-${id}` },
    body: (
      <span className="type-small text-muted-foreground">{domainProductCount(id)} products</span>
    ),
    action: {
      label: verbLabel('open'),
      ariaLabel: `${verbLabel('open')} ${DOMAINS[id].label}`,
      onClick: pick(id),
    },
  }))

  const nothing =
    q && assets.length === 0 && foundations.length === 0 && productMatches.length === 0

  return (
    <div className="flex flex-col gap-4">
      <FilterRow
        facetKey="area"
        facets={[]}
        value={null}
        onFacetChange={() => {}}
        search={{
          value: query,
          onChange: setQuery,
          label: 'Search products, assets, and categories',
        }}
      />

      {narrowingActive && (
        <p className="type-small text-muted-foreground">
          Showing {narrowed.length} matched to your role · {REPLACE_ASSETS.length} total{' '}
          <RoleButton
            emphasis="quiet"
            dense
            onClick={() => {
              logMigrateAction('See All Clicked', persona ?? undefined)
              setDismissedFor(persona)
            }}
          >
            {verbLabel('showAll')}
          </RoleButton>
        </p>
      )}

      {nothing && (
        <CardGrid
          title="Pick an area"
          cards={[]}
          status="empty"
          emptyThing="areas"
          activeFilter={`Search: ${query.trim()}`}
          onClearFilters={() => setQuery('')}
        />
      )}

      {productMatches.length > 0 && (
        <RecordList
          title="Products"
          rows={productMatches}
          toRow={({ product, domain, vendorName }) => ({
            tag: product.productId,
            title: product.softwareName,
            meta: [DOMAINS[domain].label, vendorName ?? ''].filter(Boolean),
          })}
          onOpen={(tag) => {
            const hit = productMatches.find((h) => h.product.productId === tag)
            if (!hit) return
            logMigrateAction('Search Product Selected', hit.product.productId)
            onSelectProduct(hit.domain, hit.product.productId)
          }}
        />
      )}

      {!nothing && assetCards.length > 0 && <CardGrid title="Pick an area" cards={assetCards} />}
      {!nothing && foundationCards.length > 0 && (
        <CardGrid title="Foundations & infrastructure" cards={foundationCards} />
      )}
    </div>
  )
}
