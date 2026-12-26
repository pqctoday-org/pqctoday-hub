// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState } from 'react'
import { StatTiles, TagChip, RoleButton } from '@/components/grammar'
import { Layers, Shield, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CLOUD_WORKLOAD_SURFACES, type ControlOwner } from '../data/cloudPqcData'

type OwnerFilter = 'all' | ControlOwner

const OWNER_LABELS: Record<ControlOwner, string> = {
  customer: 'Customer-Controlled',
  shared: 'Shared Configuration',
  provider: 'Provider-Controlled',
}

const OWNER_BADGE_CLASSES: Record<ControlOwner, string> = {
  customer: 'bg-primary/15 text-primary border-primary/40',
  shared: 'bg-status-warning/15 text-status-warning border-status-warning/40',
  provider: 'bg-secondary/20 text-secondary-foreground border-secondary/40',
}

const URGENCY_BADGE_CLASSES: Record<'high' | 'medium' | 'low', string> = {
  high: 'bg-status-error/15 text-status-error border-status-error/40',
  medium: 'bg-status-warning/15 text-status-warning border-status-warning/40',
  low: 'bg-status-success/15 text-status-success border-status-success/40',
}

export const CloudEstateMapper: React.FC = () => {
  const [ownerFilter, setOwnerFilter] = useState<OwnerFilter>('all')
  const [selectedIds, setSelectedIds] = useState<string[]>([
    'edge-cdn',
    'kms-hsm',
    'object-storage',
    'saas-apps',
  ])
  const [activeSurfaceId, setActiveSurfaceId] = useState<string>('object-storage')

  const filteredSurfaces = CLOUD_WORKLOAD_SURFACES.filter(
    (s) => ownerFilter === 'all' || s.owner === ownerFilter
  )

  const activeSurface =
    CLOUD_WORKLOAD_SURFACES.find((s) => s.id === activeSurfaceId) ?? CLOUD_WORKLOAD_SURFACES[0]

  const toggleInEstate = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const inEstateSurfaces = CLOUD_WORKLOAD_SURFACES.filter((s) => selectedIds.includes(s.id))
  const customerOrSharedCount = inEstateSurfaces.filter(
    (s) => s.owner === 'customer' || s.owner === 'shared'
  ).length
  const providerCount = inEstateSurfaces.filter((s) => s.owner === 'provider').length
  const highHndlCount = inEstateSurfaces.filter((s) => s.hndlUrgency === 'high').length

  return (
    <div className="space-y-6">
      {/* Summary Metrics */}
      <StatTiles
        title="Summary"
        columns={3}
        tiles={[
          {
            id: 'inscope',
            label: 'In-Scope Surfaces',
            value: String(inEstateSurfaces.length),
            hint: `${customerOrSharedCount} customer/shared · ${providerCount} provider-controlled`,
          },
          {
            id: 'hndl',
            label: 'High HNDL Urgency',
            value: String(highHndlCount),
            hint: 'Surfaces carrying long-lived confidentiality assets',
          },
          {
            id: 'split',
            label: 'What you need to do',
            value:
              inEstateSurfaces.length === 0
                ? 'No surfaces in scope'
                : customerOrSharedCount > 0
                  ? 'Direct TLS/KMS config required'
                  : 'Vendor evidence scope only',
            hint: 'Provider-controlled layers still require verification evidence',
          },
        ]}
      />

      {/* Owner Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Layers size={16} className="text-primary" />
          <span>Filter by Cryptographic Control Boundary</span>
        </div>
        <div
          role="group"
          aria-label="Filter cloud surfaces by control owner"
          className="flex flex-wrap gap-2"
        >
          {(
            [
              { id: 'all', label: 'All Surfaces' },
              { id: 'customer', label: 'Customer-Controlled' },
              { id: 'shared', label: 'Shared Config' },
              { id: 'provider', label: 'Provider-Controlled' },
            ] as const
          ).map((opt) => (
            <RoleButton
              emphasis="primary"
              key={opt.id}
              dense
              aria-pressed={ownerFilter === opt.id}
              onClick={() => setOwnerFilter(opt.id)}
            >
              {opt.label}
            </RoleButton>
          ))}
        </div>
      </div>

      {/* Surface Grid + Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <div className="lg:col-span-2 space-y-2.5">
          {filteredSurfaces.map((surface) => {
            const isIncluded = selectedIds.includes(surface.id)
            const isActive = activeSurface.id === surface.id
            return (
              <div
                key={surface.id}
                className={`rounded-xl border p-3.5 transition-colors ${
                  isActive
                    ? 'border-primary bg-primary/10'
                    : 'border-border bg-card/60 hover:border-primary/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setActiveSurfaceId(surface.id)}
                    aria-pressed={isActive}
                    className="max-md:min-h-touch h-auto p-0 text-left font-semibold text-foreground hover:bg-transparent whitespace-normal"
                  >
                    {surface.layer}
                  </Button>
                  <Button
                    variant={isIncluded ? 'secondary' : 'outline'}
                    size="sm"
                    onClick={() => toggleInEstate(surface.id)}
                    aria-pressed={isIncluded}
                    aria-label={`${isIncluded ? 'Remove' : 'Include'} ${surface.layer} in sample estate`}
                    className="h-7 px-2 text-xs shrink-0"
                  >
                    {isIncluded ? 'In Estate' : 'Excluded'}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">{surface.serviceExample}</p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  <TagChip
                    className={`px-2 py-0.5 rounded border ${OWNER_BADGE_CLASSES[surface.owner]}`}
                  >
                    {OWNER_LABELS[surface.owner]}
                  </TagChip>
                  <TagChip
                    className={`px-2 py-0.5 rounded border ${URGENCY_BADGE_CLASSES[surface.hndlUrgency]}`}
                  >
                    HNDL: {surface.hndlUrgency}
                  </TagChip>
                </div>
              </div>
            )
          })}
        </div>

        {/* Inspector Panel */}
        <div className="lg:col-span-3 rounded-2xl border border-border bg-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3">
            <div>
              <h3 className="type-block-title">{activeSurface.layer}</h3>
              <p className="text-xs text-muted-foreground">{activeSurface.serviceExample}</p>
            </div>
            <TagChip
              className={`px-2.5 py-1 rounded border ${OWNER_BADGE_CLASSES[activeSurface.owner]}`}
            >
              {OWNER_LABELS[activeSurface.owner]}
            </TagChip>
          </div>

          {/* Service vs Protected Asset Callout */}
          <div className="rounded-lg border border-primary/30 bg-primary/5 p-3.5 space-y-1.5 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-foreground">
              <Shield size={14} className="text-primary" />
              <span>Cloud Service vs. Protected Asset</span>
            </div>
            <p className="text-muted-foreground">
              <strong className="text-foreground">Business / Cloud Service:</strong>{' '}
              {activeSurface.serviceExample}
            </p>
            <p className="text-muted-foreground">
              <strong className="text-foreground">Protected Asset:</strong>{' '}
              {activeSurface.protectedAsset}
            </p>
            <p className="text-muted-foreground">
              <strong className="text-foreground">Cryptographic Mechanism:</strong>{' '}
              {activeSurface.cryptoMechanism}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg border border-border bg-muted/30 p-3.5 space-y-2">
              <p className="font-semibold text-foreground">Customer Actions (Your Tools)</p>
              <ul className="list-disc pl-4 space-y-1 text-muted-foreground">
                {activeSurface.customerActions.map((act) => (
                  <li key={act}>{act}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg border border-border bg-muted/30 p-3.5 space-y-2">
              <p className="font-semibold text-foreground">Provider Responsibility</p>
              <p className="text-muted-foreground leading-relaxed">
                {activeSurface.providerResponsibility}
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-status-success/30 bg-status-success/5 p-3.5 text-xs space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-foreground">
              <CheckCircle2 size={14} className="text-status-success" />
              <span>Production Verification Evidence</span>
            </div>
            <p className="text-muted-foreground">{activeSurface.verificationEvidence}</p>
          </div>

          <div className="rounded-lg border border-status-warning/40 bg-status-warning/10 p-3.5 text-xs space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-foreground">
              <AlertTriangle size={14} className="text-status-warning" />
              <span>Common Boundary Mistake</span>
            </div>
            <p className="text-muted-foreground">{activeSurface.commonMistake}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
