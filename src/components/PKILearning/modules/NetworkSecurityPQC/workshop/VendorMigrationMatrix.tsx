// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, useMemo } from 'react'
import { CheckCircle, XCircle, Clock, AlertTriangle, HelpCircle } from 'lucide-react'
import {
  VENDOR_MIGRATION_DATA,
  PQC_STATUS_LABELS,
  SUPPORT_STATUS_LABELS,
  FEATURE_FILTERS,
  getVendorPqcStatus,
  type PQCStatusKey,
  type SupportStatusKey,
} from '../data/networkProviderData'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { Button } from '@/components/ui/button'
import { Expander } from '@/components/grammar'

function StatusIcon({ status }: { status: PQCStatusKey | 'not-supported' | 'not-stated' }) {
  if (status === 'not-stated')
    return <HelpCircle size={12} className="text-muted-foreground inline" />
  if (status === 'ga') return <CheckCircle size={12} className="text-status-success inline" />
  if (status === 'beta') return <Clock size={12} className="text-primary inline" />
  if (status === 'roadmap')
    return <AlertTriangle size={12} className="text-status-warning inline" />
  return <XCircle size={12} className="text-status-error inline" />
}

function SupportStatusIcon({ status }: { status: SupportStatusKey }) {
  if (status === 'supported')
    return <CheckCircle size={12} className="text-status-success inline" />
  if (status === 'partial') return <Clock size={12} className="text-primary inline" />
  if (status === 'roadmap')
    return <AlertTriangle size={12} className="text-status-warning inline" />
  if (status === 'not-stated')
    return <HelpCircle size={12} className="text-muted-foreground inline" />
  return <XCircle size={12} className="text-status-error inline" />
}

export const VendorMigrationMatrix: React.FC = () => {
  const [selectedFilter, setSelectedFilter] = useState('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const filterItems = FEATURE_FILTERS.map((f) => ({ id: f.id, label: f.label }))

  const filteredVendors = useMemo(() => {
    if (selectedFilter === 'all') return VENDOR_MIGRATION_DATA

    return VENDOR_MIGRATION_DATA.filter((v) => {
      switch (selectedFilter) {
        case 'tls-inspection':
          return v.tlsInspectionPQC === 'supported' || v.tlsInspectionPQC === 'partial'
        case 'ml-kem':
          return v.mlKemStatus === 'ga' || v.mlKemStatus === 'beta'
        case 'ml-dsa':
          return v.mlDsaStatus === 'ga' || v.mlDsaStatus === 'beta'
        case 'hardware-offload':
          return v.hardwareOffload
        case 'ga':
          return getVendorPqcStatus(v) === 'ga'
        case 'enterprise':
          return v.tier === 'enterprise'
        default:
          return true
      }
    })
  }, [selectedFilter])

  const readinessBreakdown = useMemo(() => {
    const ga = VENDOR_MIGRATION_DATA.filter((v) => getVendorPqcStatus(v) === 'ga').length
    const beta = VENDOR_MIGRATION_DATA.filter((v) => getVendorPqcStatus(v) === 'beta').length
    const roadmap = VENDOR_MIGRATION_DATA.filter((v) => getVendorPqcStatus(v) === 'roadmap').length
    const none = VENDOR_MIGRATION_DATA.filter((v) => getVendorPqcStatus(v) === 'not-planned').length
    return { ga, beta, roadmap, none, total: VENDOR_MIGRATION_DATA.length }
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h3 className="type-section-title mb-2">Vendor Migration Matrix</h3>
        <p className="text-sm text-muted-foreground">
          Compare PQC migration readiness across major NGFW vendors. Filter by feature to identify
          which platforms support your requirements today.
        </p>
      </div>

      {/* Readiness Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-border bg-card p-4 text-center">
          <div className="type-stat text-status-success">{readinessBreakdown.ga}</div>
          <div className="type-small text-muted-foreground">GA Support</div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 text-center">
          <div className="type-stat text-primary">{readinessBreakdown.beta}</div>
          <div className="type-small text-muted-foreground">Partial</div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 text-center">
          <div className="type-stat text-status-warning">{readinessBreakdown.roadmap}</div>
          <div className="type-small text-muted-foreground">On Roadmap</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4 text-center">
          <div className="type-stat text-status-error">{readinessBreakdown.none}</div>
          <div className="type-small text-muted-foreground">None today</div>
        </div>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-sm text-muted-foreground shrink-0">Filter by:</span>
        <FilterDropdown
          items={filterItems}
          selectedId={selectedFilter}
          onSelect={setSelectedFilter}
          defaultLabel="All Vendors"
          noContainer
        />
        <span className="text-xs text-muted-foreground">
          Showing {filteredVendors.length} of {VENDOR_MIGRATION_DATA.length} vendors
        </span>
      </div>

      {/* Desktop Table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-muted/50">
              <tr className="border-b border-border">
                <th className="text-left py-3 px-3 text-muted-foreground font-medium">
                  Vendor / Product
                </th>
                <th className="text-center py-3 px-2 text-muted-foreground font-medium">
                  PQC Status
                </th>
                <th className="text-center py-3 px-2 text-muted-foreground font-medium">
                  TLS Inspect
                </th>
                <th className="text-center py-3 px-2 text-muted-foreground font-medium">ML-KEM</th>
                <th className="text-center py-3 px-2 text-muted-foreground font-medium">ML-DSA</th>
                <th className="text-center py-3 px-2 text-muted-foreground font-medium">
                  HW Offload
                </th>
                <th className="text-center py-3 px-2 text-muted-foreground font-medium">Roadmap</th>
                <th className="text-center py-3 px-2 text-muted-foreground font-medium">Details</th>
              </tr>
            </thead>
            <tbody>
              {filteredVendors.map((vendor) => {
                const pqcLabel = PQC_STATUS_LABELS[getVendorPqcStatus(vendor)]
                const isExpanded = expandedId === vendor.id
                return (
                  <React.Fragment key={vendor.id}>
                    <tr
                      className={`border-b border-border/50 hover:bg-muted/30 transition-colors ${isExpanded ? 'bg-muted/20' : ''}`}
                    >
                      <td className="py-3 px-3">
                        <div className="font-bold text-foreground">{vendor.vendor}</div>
                        <div className="type-small text-muted-foreground">{vendor.product}</div>
                        <span
                          className={`type-small px-1.5 py-0.5 rounded border font-bold ${
                            vendor.tier === 'enterprise'
                              ? 'bg-primary/10 text-primary border-primary/30'
                              : vendor.tier === 'mid-market'
                                ? 'bg-secondary/10 text-secondary border-secondary/30'
                                : 'bg-muted/50 text-muted-foreground border-border'
                          }`}
                        >
                          {vendor.tier}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-center">
                        <span
                          className={`type-small px-1.5 py-0.5 rounded border font-bold ${pqcLabel.className}`}
                        >
                          {pqcLabel.label}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-center">
                        <SupportStatusIcon status={vendor.tlsInspectionPQC as SupportStatusKey} />
                        <div className="type-small text-muted-foreground mt-0.5">
                          {SUPPORT_STATUS_LABELS[vendor.tlsInspectionPQC as SupportStatusKey].label}
                        </div>
                      </td>
                      <td className="py-3 px-2 text-center">
                        <StatusIcon status={vendor.mlKemStatus} />
                        <div className="type-small text-muted-foreground mt-0.5">
                          {PQC_STATUS_LABELS[vendor.mlKemStatus].label}
                        </div>
                      </td>
                      <td className="py-3 px-2 text-center">
                        <StatusIcon status={vendor.mlDsaStatus} />
                        <div className="type-small text-muted-foreground mt-0.5">
                          {PQC_STATUS_LABELS[vendor.mlDsaStatus].label}
                        </div>
                      </td>
                      <td className="py-3 px-2 text-center">
                        {vendor.hardwareOffload ? (
                          <CheckCircle size={12} className="text-status-success inline" />
                        ) : (
                          <XCircle size={12} className="text-muted-foreground inline" />
                        )}
                      </td>
                      <td className="py-3 px-2 text-center font-mono text-muted-foreground">
                        {vendor.roadmapYear ?? 'Not stated'}
                      </td>
                      <td className="py-3 px-2 text-center">
                        <Button
                          variant="ghost"
                          onClick={() => setExpandedId(isExpanded ? null : vendor.id)}
                          className="text-xs text-muted-foreground hover:text-primary transition-colors max-md:min-h-touch max-md:min-w-touch"
                          aria-expanded={isExpanded}
                          aria-label={`${isExpanded ? 'Hide' : 'Show'} ${vendor.vendor} details`}
                        >
                          {isExpanded ? 'Hide' : 'Show'}
                        </Button>
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr className="bg-muted/10">
                        <td colSpan={8} className="px-4 py-3 border-b border-border">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <div className="text-xs font-bold text-foreground mb-1">
                                Upgrade Requirements
                              </div>
                              <p className="text-xs text-muted-foreground">
                                {vendor.upgradeDetails}
                              </p>
                            </div>
                            <div>
                              <div className="text-xs font-bold text-foreground mb-1">
                                Implementation Notes
                              </div>
                              <p className="text-xs text-muted-foreground">{vendor.notes}</p>
                            </div>
                          </div>
                          <div className="mt-3 flex items-center gap-4 type-small text-muted-foreground">
                            <span>
                              Cert size limit:{' '}
                              <strong className="text-foreground">{vendor.certSizeLimit}</strong>
                            </span>
                            <span>
                              FIPS 140 (classical algorithms):{' '}
                              <strong
                                className={
                                  vendor.fipsCompliant ? 'text-status-success' : 'text-status-error'
                                }
                              >
                                {vendor.fipsCompliant ? 'Compliant' : 'Not certified'}
                              </strong>
                            </span>
                            <span>
                              Hybrid mode:{' '}
                              <strong
                                className={
                                  vendor.hybridMode === undefined
                                    ? 'text-muted-foreground'
                                    : vendor.hybridMode
                                      ? 'text-status-success'
                                      : 'text-status-error'
                                }
                              >
                                {vendor.hybridMode === undefined
                                  ? 'Not stated'
                                  : vendor.hybridMode
                                    ? 'Supported'
                                    : 'Not supported'}
                              </strong>
                            </span>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {filteredVendors.map((vendor) => {
          const pqcLabel = PQC_STATUS_LABELS[getVendorPqcStatus(vendor)]
          const isExpanded = expandedId === vendor.id
          return (
            <div key={vendor.id} className="rounded-2xl border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <div className="text-sm font-bold text-foreground">{vendor.vendor}</div>
                  <div className="type-small text-muted-foreground">{vendor.product}</div>
                </div>
                <span
                  className={`type-small px-1.5 py-0.5 rounded border font-bold shrink-0 ${pqcLabel.className}`}
                >
                  {pqcLabel.label}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 type-small mb-3">
                <div className="flex items-center gap-1">
                  <SupportStatusIcon status={vendor.tlsInspectionPQC as SupportStatusKey} />
                  <span className="text-muted-foreground">TLS Inspect</span>
                </div>
                <div className="flex items-center gap-1">
                  <StatusIcon status={vendor.mlKemStatus} />
                  <span className="text-muted-foreground">ML-KEM</span>
                </div>
                <div className="flex items-center gap-1">
                  <StatusIcon status={vendor.mlDsaStatus} />
                  <span className="text-muted-foreground">ML-DSA</span>
                </div>
                <div className="flex items-center gap-1">
                  {vendor.hardwareOffload ? (
                    <CheckCircle size={12} className="text-status-success" />
                  ) : (
                    <XCircle size={12} className="text-muted-foreground" />
                  )}
                  <span className="text-muted-foreground">HW Offload</span>
                </div>
              </div>
              <Expander
                compact
                title={isExpanded ? 'Hide details' : 'Show details'}
                open={isExpanded}
                onOpenChange={(o) => setExpandedId(o ? vendor.id : null)}
              >
                {isExpanded && (
                  <div className="space-y-2">
                    <p className="type-small text-muted-foreground">{vendor.notes}</p>
                    <p className="type-small text-muted-foreground">
                      <strong>Cert size limit:</strong> {vendor.certSizeLimit}
                    </p>
                  </div>
                )}
              </Expander>
            </div>
          )
        })}
      </div>

      {filteredVendors.length === 0 && (
        <div className="rounded-2xl border border-border bg-card p-8 text-center">
          <p className="text-muted-foreground text-sm">
            No vendors match the selected filter. Try a different filter criterion.
          </p>
        </div>
      )}
    </div>
  )
}
