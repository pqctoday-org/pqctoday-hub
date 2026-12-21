// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { ArrowRight, FileText, RotateCcw, X } from 'lucide-react'
import { WAVES_FALLBACK } from './waves'
import { DECISIONS, type DomainId } from '@/data/migrationAssets'
import { useMigrateSelectionStore } from '@/store/useMigrateSelectionStore'
import { softwareData, softwareMetadata } from '@/data/migrateData'
import { ConfirmButton } from './workbenchUi'
import type { MigrationPosture } from './useMigrationPlan'
import { downloadPlanCbom } from './cbomExport'
import { productsForDomain, resolveProductRef, resolveDomainRef } from './workbenchCatalog'
import { MigrateRecordViewer } from './MigrateRecordViewer'
import {
  AccordionGroup,
  Chip,
  FilterRow,
  ListPage,
  RecordList,
  RecordRow,
  RoleButton,
  StatTiles,
  TagChip,
  type AccordionItem,
  type ShapeSection,
} from '@/components/grammar'
import { FilterDrawer } from '@/components/common/FilterDrawer'
import { NextMoveLine, postureTiles } from './PostureCommandCenter'
import { BARE_FRAME, NotMappedLens, type MigrateFrame } from './migrateFrame'
import { DeepLinkNotice } from '../../common/DeepLinkNotice'
import { useScrollToDeepLinkTarget, deepLinkSelector } from '@/hooks/useScrollToDeepLinkTarget'

interface PlanTabProps {
  frame?: MigrateFrame
  posture: MigrationPosture
  onGoToReplace: () => void
  /** ?open=<productId|domainId> (deep-link PR 2): expand that planned product,
   *  or scroll to that asset / foundation group, and ring it. */
  openRef?: string
  /** A planned product expanded (id → push ?open=) or collapsed (null). */
  onOpenChange?: (ref: string | null) => void
}

/**
 * A single chosen product in the plan — identical in the exposure (wave) and Foundations
 * sections. Opens in the record viewer (the same one the Replace tab uses) and carries a
 * per-product remove. `domainId` resolves the catalog row so details are available in both places.
 */
function PlanProductRow({
  domainId,
  productName,
  onRemove,
  onOpen,
  isOpen,
}: {
  domainId: string
  productName: string
  onRemove: () => void
  onOpen: (productId: string) => void
  isOpen: boolean
}) {
  const cachedId = useMigrateSelectionStore((s) => s.nameToProductId[productName])
  const product = useMemo(() => {
    const byName = productsForDomain(domainId as DomainId).find(
      (p) => p.softwareName === productName
    )
    if (byName) return byName
    // The product's name no longer matches the catalog (renamed since it was chosen) — fall back
    // to the id captured at selection time (nameToProductId) against the FULL catalog, not just
    // this domain's slice, so a rename that also moved category still resolves.
    return cachedId ? softwareData.find((p) => p.productId === cachedId) : undefined
  }, [domainId, productName, cachedId])
  return (
    <RecordRow
      tag={product?.productId || `${domainId}::${productName}`}
      title={productName}
      before={<Chip family="category" word="Product" />}
      meta={product ? [product.categoryName, product.latestVersion].filter(Boolean) : []}
      selected={isOpen}
      dataAttrs={product?.productId ? { 'data-deeplink-id': product.productId } : undefined}
      // `choice` stores the product's NAME, so a rename or deprecation silently orphans this
      // entry: say so rather than lose its detail without a word.
      hint={
        product
          ? undefined
          : "This product's name no longer matches the catalog (renamed or removed) — its detail can't be shown here."
      }
      chips={product ? undefined : <TagChip>No longer in catalog</TagChip>}
      actions={
        <RoleButton
          emphasis="quiet"
          dense
          onClick={onRemove}
          aria-label={`Remove ${productName} from plan`}
        >
          <X size={14} aria-hidden />
        </RoleButton>
      }
      onOpen={() => product?.productId && onOpen(product.productId)}
    />
  )
}

export function PlanTab({
  frame = BARE_FRAME,
  posture,
  onGoToReplace,
  openRef,
  onOpenChange,
}: PlanTabProps) {
  const navigate = useNavigate()
  const choice = useMigrateSelectionStore((s) => s.choice)
  const nameToProductId = useMigrateSelectionStore((s) => s.nameToProductId)
  const removeFromPlan = useMigrateSelectionStore((s) => s.removeFromPlan)
  const chooseProduct = useMigrateSelectionStore((s) => s.chooseProduct)
  const plan = useMigrateSelectionStore((s) => s.plan)
  const clearPlan = useMigrateSelectionStore((s) => s.clearPlan)

  // One entry per selected foundation product (for the empty-state + count).
  const foundationItems = posture.foundations.flatMap((f) =>
    (choice[f.id] ?? []).map((product) => ({ id: f.id, product }))
  )

  // ── ?open= ──
  // A product id/name → that product opens in the record viewer; a domain id → the plan stage that
  // holds its asset or foundation group. With the address in charge (the page passes
  // onOpenChange) the open record is ?open=; embedded, the tab keeps it itself.
  const [localOpen, setLocalOpen] = useState<string | null>(null)
  const [dismissedOpen, setDismissedOpen] = useState<string | null>(null)
  const openToken = onOpenChange ? (openRef ?? null) : localOpen
  const openTarget = useMemo(() => {
    if (!openToken) return null
    const product = resolveProductRef(openToken)?.product
    if (product) {
      const planned = Object.values(choice).some((names) =>
        names.some(
          (n) =>
            n === product.softwareName ||
            (nameToProductId[n] && nameToProductId[n] === product.productId)
        )
      )
      return {
        kind: 'product' as const,
        id: product.productId,
        name: product.softwareName,
        label: product.softwareName,
        planned,
      }
    }
    const domain = resolveDomainRef(openToken)
    if (domain) {
      const planned =
        posture.waves.some((w) => w.assets.some((a) => a.id === domain)) ||
        (choice[domain] ?? []).length > 0
      return { kind: 'domain' as const, id: domain, name: '', label: domain, planned }
    }
    return { kind: 'unknown' as const, id: openToken, name: '', label: openToken, planned: false }
  }, [openToken, choice, nameToProductId, posture.waves])
  useScrollToDeepLinkTarget(
    openTarget?.kind === 'domain' && openTarget.planned ? `open:${openToken}` : null,
    openTarget?.kind === 'domain' && openTarget.planned ? deepLinkSelector(openTarget.id) : null
  )
  const viewerTag = openTarget?.kind === 'product' ? openTarget.id : null
  const openRow = (productId: string) => {
    if (onOpenChange) onOpenChange(productId)
    else setLocalOpen(productId)
  }
  const closeRow = () => {
    if (onOpenChange) onOpenChange(null)
    else setLocalOpen(null)
  }

  // ── The plan strip (block 12): one stage at a time ──
  const stepIds = [
    ...posture.waves.map((g) => `wave-${g.wave}`),
    ...(foundationItems.length > 0 ? ['foundations'] : []),
  ]
  const stepOfTarget = (() => {
    if (!openTarget) return null
    const holds = (domainId: string) =>
      (choice[domainId] ?? []).some(
        (n) =>
          n === openTarget.name || (!!nameToProductId[n] && nameToProductId[n] === openTarget.id)
      )
    const wave = posture.waves.find((g) =>
      g.assets.some((a) => (openTarget.kind === 'domain' ? a.id === openTarget.id : holds(a.id)))
    )
    if (wave) return `wave-${wave.wave}`
    const inFoundations = posture.foundations.some((f) =>
      openTarget.kind === 'domain' ? f.id === openTarget.id : holds(f.id)
    )
    return inFoundations ? 'foundations' : null
  })()
  const [pickedStep, setPickedStep] = useState<string | null>(null)
  const [seenToken, setSeenToken] = useState(openToken)
  if (seenToken !== openToken) {
    setSeenToken(openToken)
    setPickedStep(null)
  }
  // An empty pick is the reader closing the open stage.
  const currentStep =
    pickedStep === ''
      ? null
      : ([pickedStep, stepOfTarget].find((id) => id && stepIds.includes(id)) ?? stepIds[0])
  const openNotice =
    openTarget && !openTarget.planned && dismissedOpen !== openToken ? (
      <DeepLinkNotice
        kind="not-found"
        message={
          openTarget.kind === 'unknown'
            ? `No product or category matching “${openTarget.label}”.`
            : `${openTarget.label} isn’t in your plan yet — add it from the Replace tab.`
        }
        onDismiss={() => setDismissedOpen(openToken)}
      />
    ) : null

  const lens = <NotMappedLens />
  const filters = frame.isPhone ? (
    <div data-filter-part className="flex items-center gap-1.5">
      <FilterDrawer filterContent={lens} activeFilterCount={0} onClearAll={() => {}} />
    </div>
  ) : (
    <FilterRow facetKey="plan" facets={[]} value={null} onFacetChange={() => {}} lens={lens} />
  )

  const viewer = (
    <MigrateRecordViewer tag={viewerTag} onOpen={(tag) => (tag ? openRow(tag) : closeRow())} />
  )

  if (posture.plannedAssets.length === 0 && foundationItems.length === 0) {
    return (
      <ListPage
        className={frame.className}
        header={frame.header}
        notice={
          <>
            {frame.notice}
            {openNotice && <div data-notice>{openNotice}</div>}
          </>
        }
        tabs={frame.tabs}
        tabPanel={frame.tabPanel}
        filters={filters}
        main={
          <RecordList
            title="Your plan"
            hideTitle={false}
            rows={[]}
            toRow={() => ({ tag: '', title: '' })}
            onOpen={() => {}}
            emptyTitle="Nothing in your plan yet."
            emptyNote="Pick the cryptography you run to build a sequenced migration plan."
            emptyAction={{ label: 'Add what you run ›', onClick: onGoToReplace }}
          />
        }
        viewer={viewer}
      />
    )
  }

  const productRows = (domainId: string, products: string[]) => (
    <ul className="flex flex-col gap-1.5">
      {products.map((product) => (
        <PlanProductRow
          key={`${domainId}::${product}`}
          domainId={domainId}
          productName={product}
          onRemove={() => chooseProduct(domainId, product)}
          onOpen={openRow}
          isOpen={openTarget?.name === product}
        />
      ))}
    </ul>
  )

  const waveItems: AccordionItem[] = posture.waves.map((group) => {
    const meta = WAVES_FALLBACK[group.wave]
    return {
      id: `wave-${group.wave}`,
      title: (
        <span className="flex flex-wrap items-center gap-2">
          <span>
            {group.wave}. {meta.title}
          </span>
          <TagChip>{group.assets.length} in plan</TagChip>
        </span>
      ),
      content: (
        <div className="flex flex-col gap-3">
          <p className="type-small text-muted-foreground">{meta.subtitle}</p>
          <p className="type-small italic text-muted-foreground">{meta.rationale}</p>
          {group.assets.map((asset) => {
            const decision = DECISIONS[asset.decision]
            const chosen = choice[asset.id] ?? []
            return (
              <div key={asset.id} data-deeplink-id={asset.id} className="flex flex-col gap-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="type-body font-semibold">{asset.label}</span>
                  <span className="type-small text-muted-foreground">→ {asset.target}</span>
                  <Chip family="category" word={decision.label} />
                  <span className="ml-auto">
                    {chosen.length > 1 ? (
                      <ConfirmButton
                        size="sm"
                        aria-label={`Remove ${asset.label} from plan`}
                        className="h-7 w-7 shrink-0 p-0 text-muted-foreground hover:text-foreground"
                        onConfirm={() => removeFromPlan(asset.id)}
                        confirmChildren={
                          <X size={14} aria-label={`Confirm removing ${chosen.length} products`} />
                        }
                      >
                        <X size={14} />
                      </ConfirmButton>
                    ) : (
                      <RoleButton
                        emphasis="quiet"
                        dense
                        onClick={() => removeFromPlan(asset.id)}
                        aria-label={`Remove ${asset.label} from plan`}
                      >
                        <X size={14} aria-hidden />
                      </RoleButton>
                    )}
                  </span>
                </div>
                {chosen.length > 0 ? (
                  productRows(asset.id, chosen)
                ) : (
                  <p className="type-small text-muted-foreground">
                    {asset.decision === 'mitigate'
                      ? 'No catalog example selected — review interim controls'
                      : 'No catalog example selected yet'}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      ),
    }
  })
  const foundationsItem: AccordionItem[] =
    foundationItems.length > 0
      ? [
          {
            id: 'foundations',
            title: (
              <span className="flex flex-wrap items-center gap-2">
                <span>Foundations &amp; infrastructure</span>
                <TagChip>{foundationItems.length} in plan</TagChip>
              </span>
            ),
            content: (
              <div className="flex flex-col gap-3">
                <p className="type-small text-muted-foreground">
                  Cross-cutting building blocks &amp; tooling — no fixed wave
                </p>
                {posture.foundations.map((f) => {
                  const products = choice[f.id] ?? []
                  if (products.length === 0) return null
                  return (
                    <div key={f.id} data-deeplink-id={f.id} className="flex flex-col gap-1.5">
                      <p className="type-eyebrow">
                        {f.label} · {products.length}
                      </p>
                      {productRows(f.id, products)}
                    </div>
                  )
                })}
              </div>
            ),
          },
        ]
      : []

  const planTools = (
    <>
      <ConfirmButton
        size="sm"
        className="shrink-0 text-muted-foreground hover:text-foreground"
        onConfirm={clearPlan}
        confirmChildren={
          <>
            <RotateCcw size={13} /> Clear it all?
          </>
        }
      >
        <RotateCcw size={13} /> Clear entire plan
      </ConfirmButton>
      <RoleButton
        emphasis="secondary"
        dense
        onClick={() => navigate('/business/tools/roadmap-builder')}
      >
        Send Plan to Command Center <ArrowRight size={14} aria-hidden="true" />
      </RoleButton>
      <RoleButton
        emphasis="primary"
        dense
        onClick={() =>
          downloadPlanCbom({
            planIds: plan,
            choice,
            timestamp: new Date().toISOString(),
            products: softwareData,
            catalogSnapshot: softwareMetadata?.filename,
            capturedProductIds: nameToProductId,
          })
        }
      >
        <FileText size={14} aria-hidden="true" /> Export planning draft (JSON)
      </RoleButton>
    </>
  )

  const sections: ShapeSection[] =
    posture.cautions.length > 0
      ? [
          {
            id: 'interim-controls',
            title: 'Examples that need an interim-control discussion',
            summary: 'Verify protocol support, exposure and ownership first',
            count: posture.cautions.length,
            content: (
              <p className="type-small text-muted-foreground">
                {posture.cautions.map((g) => g.label).join(', ')} — verify protocol support,
                exposure, ownership and an exit condition before choosing a mitigation.
              </p>
            ),
          },
        ]
      : []

  return (
    <ListPage
      className={frame.className}
      header={frame.header}
      notice={
        <>
          {frame.notice}
          {openNotice && <div data-notice>{openNotice}</div>}
        </>
      }
      tabs={frame.tabs}
      tabPanel={frame.tabPanel}
      filters={filters}
      tiles={
        <StatTiles
          title="At a glance"
          hideTitle={false}
          aside="an illustrative sequence, not a readiness score"
          info="An illustrative sequence, starting with externally exposed traffic. Adapt it to your inventory, dependencies and policy; open a product to inspect its recorded evidence."
          tiles={postureTiles(posture)}
        />
      }
      main={
        <AccordionGroup
          title="Your plan"
          hideTitle={false}
          description={<NextMoveLine posture={posture} />}
          aside={planTools}
          items={[...waveItems, ...foundationsItem]}
          openId={currentStep ?? null}
          onOpenChange={(id) => setPickedStep(id ?? '')}
        />
      }
      sections={sections}
      viewer={viewer}
    />
  )
}
