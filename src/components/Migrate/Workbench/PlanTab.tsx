// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, useState } from 'react'
import { FileText, AlertTriangle, RotateCcw, X } from 'lucide-react'
import { WAVES_FALLBACK } from './waves'
import { DECISIONS, type DomainId } from '@/data/migrationAssets'
import { useMigrateSelectionStore } from '@/store/useMigrateSelectionStore'
import { softwareData, softwareMetadata } from '@/data/migrateData'
import { Button } from '../../ui/button'
import { Pill, DECISION_ICON, TONE_DOT, ConfirmButton } from './workbenchUi'
import type { MigrationPosture } from './useMigrationPlan'
import { downloadPlanCbom } from './cbomExport'
import { productsForDomain, resolveProductRef, resolveDomainRef } from './workbenchCatalog'
import { MigrateRecordViewer } from './MigrateRecordViewer'
import { StepStrip, RoleButton, verbLabel } from '@/components/grammar'
import { DeepLinkNotice } from '../../common/DeepLinkNotice'
import { useScrollToDeepLinkTarget, deepLinkSelector } from '@/hooks/useScrollToDeepLinkTarget'

interface PlanTabProps {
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
    <div
      data-deeplink-id={product?.productId || undefined}
      data-record-tag={product?.productId || undefined}
      aria-current={isOpen ? 'true' : undefined}
      className="flex items-center gap-2 py-2 pl-6 pr-3"
    >
      <span className="min-w-0 flex-1 type-body font-semibold">{productName}</span>
      {/* `choice` stores the product's NAME, so a rename or deprecation silently orphans this
          entry: say so rather than lose its detail without a word. */}
      {product ? (
        <RoleButton
          emphasis="quiet"
          dense
          onClick={() => product.productId && onOpen(product.productId)}
          aria-label={`${verbLabel('open')} ${productName}`}
        >
          {verbLabel('open')}
        </RoleButton>
      ) : (
        <span
          className="shrink-0 type-small text-muted-foreground"
          title="This product's name no longer matches the catalog (renamed or removed) — its detail can't be shown here."
        >
          No longer in catalog
        </span>
      )}
      <RoleButton
        emphasis="quiet"
        dense
        onClick={onRemove}
        aria-label={`Remove ${productName} from plan`}
      >
        <X size={14} aria-hidden />
      </RoleButton>
    </div>
  )
}

export function PlanTab({ posture, onGoToReplace, openRef, onOpenChange }: PlanTabProps) {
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
  const currentStep =
    [pickedStep, stepOfTarget].find((id) => id && stepIds.includes(id)) ?? stepIds[0]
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

  if (posture.plannedAssets.length === 0 && foundationItems.length === 0) {
    return (
      <>
        {openNotice}
        <div className="rounded-2xl border border-dashed border-border p-8 text-center">
          <p className="text-sm font-semibold text-foreground">Nothing in your plan yet</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Pick the cryptography you run to build a sequenced migration plan.
          </p>
          <Button variant="outline" size="sm" className="mt-3" onClick={onGoToReplace}>
            ← Add what you run
          </Button>
        </div>
      </>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {openNotice}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          An illustrative sequence, starting with externally exposed traffic. Adapt it to your
          inventory, dependencies and policy; open a product to inspect its recorded evidence.
        </p>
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
      </div>

      {posture.cautions.length > 0 && (
        <div className="rounded-xl border border-status-warning/25 bg-status-warning/[0.07] p-3">
          <div className="flex items-center gap-2 text-status-warning">
            <AlertTriangle size={16} aria-hidden />
            <span className="text-sm font-semibold">
              {posture.cautions.length} example{posture.cautions.length > 1 ? 's need' : ' needs'}{' '}
              an interim-control discussion
            </span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {posture.cautions.map((g) => g.label).join(', ')} — verify protocol support, exposure,
            ownership and an exit condition before choosing a mitigation.
          </p>
        </div>
      )}

      <StepStrip
        label="Plan stages"
        steps={[
          ...posture.waves.map((g) => ({
            id: `wave-${g.wave}`,
            label: WAVES_FALLBACK[g.wave].title,
            count: g.assets.length,
          })),
          ...(foundationItems.length > 0
            ? [
                {
                  id: 'foundations',
                  label: 'Foundations & infrastructure',
                  count: foundationItems.length,
                },
              ]
            : []),
        ]}
        currentId={currentStep}
        onSelect={setPickedStep}
      />

      {posture.waves
        .filter((g) => currentStep === `wave-${g.wave}`)
        .map((group) => {
          const meta = WAVES_FALLBACK[group.wave]
          return (
            <div key={group.wave} className="overflow-hidden rounded-xl border border-border">
              <div className="flex items-center gap-2.5 bg-muted/40 px-3 py-2">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-md text-sm font-bold ${meta.tileClass}`}
                >
                  {group.wave}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-foreground">{meta.title}</span>
                  <span className="block text-[11px] text-muted-foreground">{meta.subtitle}</span>
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {group.assets.length} in plan
                </span>
              </div>
              <p className="border-t border-border/60 bg-muted/10 px-3 py-1.5 text-[11px] italic leading-relaxed text-muted-foreground">
                {meta.rationale}
              </p>
              <div className="flex flex-col divide-y divide-border">
                {group.assets.map((asset) => {
                  const decision = DECISIONS[asset.decision]
                  const chosen = choice[asset.id] ?? []
                  return (
                    <div key={asset.id} data-deeplink-id={asset.id}>
                      {/* Asset header — decision + deadline + remove-whole-asset */}
                      <div className="flex flex-wrap items-center gap-2.5 px-3 py-2.5">
                        <span
                          className={`h-2.5 w-2.5 shrink-0 rounded-full ${TONE_DOT[decision.tone]}`}
                          title={decision.label}
                          aria-hidden
                        />
                        <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                          <span className="text-sm font-semibold text-foreground">
                            {asset.label}
                          </span>
                          <span className="font-mono text-[10px] text-muted-foreground">
                            → {asset.target}
                          </span>
                        </span>
                        <Pill tone={decision.tone} icon={DECISION_ICON[asset.decision]}>
                          {decision.label}
                        </Pill>
                        {chosen.length > 1 ? (
                          <ConfirmButton
                            size="sm"
                            aria-label={`Remove ${asset.label} from plan`}
                            className="h-7 w-7 shrink-0 p-0 text-muted-foreground hover:text-foreground"
                            onConfirm={() => removeFromPlan(asset.id)}
                            confirmChildren={
                              <X
                                size={14}
                                aria-label={`Confirm removing ${chosen.length} products`}
                              />
                            }
                          >
                            <X size={14} />
                          </ConfirmButton>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFromPlan(asset.id)}
                            aria-label={`Remove ${asset.label} from plan`}
                            className="h-7 w-7 shrink-0 p-0 text-muted-foreground hover:text-foreground"
                          >
                            <X size={14} />
                          </Button>
                        )}
                      </div>
                      {/* Chosen products — same row component as Foundations */}
                      {chosen.length > 0 ? (
                        <div className="flex flex-col divide-y divide-border/50 border-t border-border/50">
                          {chosen.map((product) => (
                            <PlanProductRow
                              key={`${asset.id}::${product}`}
                              domainId={asset.id}
                              productName={product}
                              onRemove={() => chooseProduct(asset.id, product)}
                              onOpen={openRow}
                              isOpen={openTarget?.name === product}
                            />
                          ))}
                        </div>
                      ) : (
                        <p className="px-3 pb-2.5 pl-6 text-[11px] text-muted-foreground">
                          {asset.decision === 'mitigate'
                            ? 'No catalog example selected — review interim controls'
                            : 'No catalog example selected yet'}
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}

      {foundationItems.length > 0 && currentStep === 'foundations' && (
        <div className="overflow-hidden rounded-xl border border-border">
          <div className="flex items-center gap-2.5 bg-muted/40 px-3 py-2">
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-foreground">
                Foundations &amp; infrastructure
              </span>
              <span className="block text-[11px] text-muted-foreground">
                Cross-cutting building blocks &amp; tooling — no fixed wave
              </span>
            </span>
            <span className="font-mono text-[11px] text-muted-foreground">
              {foundationItems.length} in plan
            </span>
          </div>
          {/* Grouped by sub-category — same product rows as the wave sections. */}
          <div className="flex flex-col divide-y divide-border">
            {posture.foundations.map((f) => {
              const products = choice[f.id] ?? []
              if (products.length === 0) return null
              return (
                <div key={f.id} data-deeplink-id={f.id}>
                  <div className="flex items-center justify-between bg-muted/20 px-3 py-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      {f.label}
                    </span>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {products.length}
                    </span>
                  </div>
                  <div className="flex flex-col divide-y divide-border/50">
                    {products.map((product) => (
                      <PlanProductRow
                        key={`${f.id}::${product}`}
                        domainId={f.id}
                        productName={product}
                        onRemove={() => chooseProduct(f.id, product)}
                        onOpen={openRow}
                        isOpen={openTarget?.name === product}
                      />
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <Button
          variant="gradient"
          size="sm"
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
          <FileText size={14} /> Export planning draft (JSON)
        </Button>
      </div>

      <MigrateRecordViewer tag={viewerTag} onOpen={(tag) => (tag ? openRow(tag) : closeRow())} />
    </div>
  )
}
