// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Standards reached through the IR 8477 cross-walk: a read-only table (block 2), one row per
 * standard, with its relationship, the confidence and the trust path in a pop-up. One copy for the
 * panel and the Executive, GRC and Researcher views.
 */
import { DataTable, type DataColumn } from '@/components/grammar'
import type { DerivedResult } from '../../../utils/trustPathTraversal'
import { TrustPathPopover } from '../../Compliance/TrustPathPopover'

export function DerivedStandardsTable({
  results,
  title,
  description,
  dataAttrs,
}: {
  results: DerivedResult[]
  title: string
  description?: string
  dataAttrs?: Record<`data-${string}`, string>
}) {
  const columns: DataColumn<DerivedResult>[] = [
    {
      key: 'standard',
      header: 'Standard',
      render: (r) => r.standardLabel || r.standardId,
      phoneText: (r) => r.standardLabel || r.standardId,
      phone: 'title',
    },
    {
      key: 'relationship',
      header: 'Relationship',
      render: (r) => <span className="font-mono">{r.bestPath.relationshipType}</span>,
      phoneText: (r) => r.bestPath.relationshipType,
      phone: 'meta',
    },
    {
      key: 'confidence',
      header: 'Confidence',
      render: (r) => `${r.bestPath.derivedConfidence}/100`,
      phone: 'meta',
    },
    {
      key: 'path',
      header: 'Trust path',
      render: (r) => (
        <TrustPathPopover path={r.bestPath} standardLabel={r.standardLabel || r.standardId} />
      ),
      phoneText: () => '',
    },
  ]
  return (
    <DataTable
      title={title}
      description={description}
      dataAttrs={dataAttrs}
      columns={columns}
      rows={results}
      getTag={(r) => r.standardId}
      emptyThing="standards"
    />
  )
}
