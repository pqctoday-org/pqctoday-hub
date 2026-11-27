// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Third-Party & Vendor PQC Risk — Report section.
 *
 * Closes a real content gap: `vendorDependency` drives scoring and ROI but was
 * previously surfaced only as a one-line "Vendor Model" chip in the
 * Assessment Profile. This section:
 *   1. Frames what the assessed vendor model means for migration control.
 *   2. Lists catalog examples matched to the reported industry/infrastructure.
 *      These are candidates to investigate, not detected estate products.
 *
 * Deliberately does NOT pull from the PKILearning VendorRisk module — that is
 * an interactive learning workshop with no exportable data, not a content
 * source. Every fact shown here traces to the same proof-gated catalog data
 * the rest of the app uses.
 */
import { roleButtonClass } from '@/components/grammar'
import { cn } from '@/lib/utils'
import clsx from 'clsx'
import { Building2, ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { CollapsibleSection } from './reportContentShared'
import { DefaultsUsedChip } from '../DefaultsUsedChip'
import { vendorMap } from '@/data/migrateData'
import type { SoftwareItem } from '@/types/MigrateTypes'
import { migrateProductHref } from '@/utils/migrateLinks'

type VendorModel = 'heavy-vendor' | 'open-source' | 'mixed' | 'in-house'

const VENDOR_MODEL_COPY: Record<VendorModel, { label: string; framing: string }> = {
  'heavy-vendor': {
    label: 'Heavy vendor dependency',
    framing:
      'Most of your cryptographic implementation sits inside third-party products you don’t control the source of. Your migration timeline is bound by those vendors’ own PQC roadmaps as much as your internal effort — track each vendor’s committed timeline, not just your own.',
  },
  'open-source': {
    label: 'Open-source dependency',
    framing:
      'Your cryptographic stack leans on open-source projects and foundations rather than commercial vendors. You typically get earlier visibility into PQC support through public roadmaps and release notes, but no contractual SLA forces a timeline — track upstream releases directly.',
  },
  mixed: {
    label: 'Mixed vendor / open-source / in-house',
    framing:
      'Your estate blends vendor products, open-source components, and in-house code. Treat each dependency differently: chase vendor roadmaps, track open-source release cadence, and inventory in-house code as your own responsibility.',
  },
  'in-house': {
    label: 'Primarily in-house',
    framing:
      'Most of your cryptographic implementation is code you own directly. That means less waiting on third parties — but the migration work, and the risk of missing something, is entirely yours to plan and execute.',
  },
}

const PQC_COMMITMENT_STYLE: Record<string, { label: string; className: string }> = {
  Active: { label: 'Active PQC support', className: 'text-success-legible' },
  Partial: { label: 'Partial PQC support', className: 'text-warning' },
  Announced: { label: 'PQC roadmap announced', className: 'text-warning' },
  None: { label: 'No PQC commitment yet', className: 'text-destructive' },
  Unknown: { label: 'PQC commitment unknown', className: 'text-muted-foreground' },
}

function isVendorModel(v: string | undefined): v is VendorModel {
  return !!v && v in VENDOR_MODEL_COPY
}

interface VendorRiskSectionProps {
  vendorDependency?: string
  vendorUnknown?: boolean
  relevantSoftware: SoftwareItem[]
  defaultOpen?: boolean
  /** Quick-track assessments never collect vendor dependency or
   *  infrastructure — surface that this section's figures use defaults. */
  quickTrack?: boolean
}

export function VendorRiskSection({
  vendorDependency,
  vendorUnknown,
  relevantSoftware,
  defaultOpen = false,
  quickTrack = false,
}: VendorRiskSectionProps) {
  const modelCopy =
    !vendorUnknown && isVendorModel(vendorDependency) ? VENDOR_MODEL_COPY[vendorDependency] : null

  return (
    <CollapsibleSection
      id="report-section-vendorRisk"
      title="Third-Party & Vendor PQC Risk"
      icon={<Building2 className="text-primary" size={20} />}
      defaultOpen={defaultOpen}
      infoTip="vendorRisk"
      headerExtra={quickTrack ? <DefaultsUsedChip /> : undefined}
    >
      <div className="space-y-4">
        {modelCopy ? (
          <div>
            <span className="inline-flex px-2 py-0.5 rounded-full bg-primary/10 uppercase text-[11px] font-extrabold tracking-[0.14em] text-heading">
              {modelCopy.label}
            </span>
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
              {modelCopy.framing}
            </p>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground leading-relaxed">
            Your vendor dependency model wasn&apos;t captured in this assessment — answer the
            infrastructure question in a full run to get tailored guidance on managing third-party
            PQC risk.
          </p>
        )}

        {relevantSoftware.length > 0 ? (
          <div>
            <h4 className="text-sm font-semibold mb-2 font-display text-heading">
              Catalog examples to investigate
            </h4>
            <p className="mb-2 text-xs leading-relaxed text-muted-foreground">
              Matched from the Migrate catalog using your assessment profile. This is not a scan or
              inventory and does not establish that any product is deployed in your estate.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left">
                    <th scope="col" className="py-2 pr-3 text-muted-foreground font-medium">
                      Product
                    </th>
                    <th scope="col" className="py-2 pr-3 text-muted-foreground font-medium">
                      Vendor
                    </th>
                    <th scope="col" className="py-2 text-muted-foreground font-medium">
                      PQC Commitment
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {relevantSoftware.map((item) => {
                    const vendor = item.vendorId ? vendorMap.get(item.vendorId) : undefined
                    const commitment = vendor
                      ? PQC_COMMITMENT_STYLE[vendor.pqcCommitment]
                      : undefined
                    return (
                      <tr key={item.productId} className="border-b border-border/50">
                        <td className="py-2.5 pr-3 font-medium text-foreground">
                          <Link
                            to={migrateProductHref(item.productId)}
                            className={cn(roleButtonClass('quiet', true))}
                          >
                            {item.softwareName}
                          </Link>
                        </td>
                        <td className="py-2.5 pr-3 text-muted-foreground">
                          {vendor?.vendorDisplayName ?? '—'}
                        </td>
                        <td
                          className={clsx(
                            'py-2.5 text-xs font-semibold',
                            commitment?.className ?? 'text-muted-foreground'
                          )}
                        >
                          {commitment?.label ?? 'Not tracked'}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <Link to="/migrate" className={cn(roleButtonClass('quiet', true), 'mt-3 print:hidden')}>
              <ArrowRight size={12} />
              Explore the full Migrate catalog
            </Link>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            No catalog products matched your industry and infrastructure yet — add infrastructure
            details in the assessment for tailored vendor matches.
          </p>
        )}
      </div>
    </CollapsibleSection>
  )
}
