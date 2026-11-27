// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The two step parts of a guided flow (UX grammar v2.1, section 7.2): the field table, headed
 * Field · Value · What it means (and Type, for protocol fields), and the step's code, which stays
 * collapsed under "Code · what this step calls". The table is block 2 (`DataTable`) in its
 * read-only form; the code sits in the fixed expander.
 */
import * as React from 'react'
import { cn } from '@/lib/utils'
import { CodeBlock } from '@/components/ui/code-block'
import { DataTable, type DataColumn } from './blocks'
import { Expander } from './FixedLines'

export const FIELD_TABLE_HEADERS = {
  field: 'Field',
  value: 'Value',
  meaning: 'What it means',
  type: 'Type',
} as const

/** The title of the collapsed code section of a step. */
export const CODE_SECTION_TITLE = 'Code · what this step calls'

export interface FieldRow {
  /** The field's name. */
  field: React.ReactNode
  /** Its value in this run: monospace, wrapped, never cut. */
  value: React.ReactNode
  /** What it means. */
  meaning: React.ReactNode
  /** The field's type (a protocol field): the column shows only when a row has one. */
  type?: React.ReactNode
}

export interface FieldTableProps {
  rows: FieldRow[]
  /** The table's name for assistive technology (the heading is not drawn). */
  title?: string
  className?: string
}

type Indexed = FieldRow & { id: string }

export function FieldTable({ rows, title = 'Fields', className }: FieldTableProps) {
  if (rows.length === 0) return null
  const hasType = rows.some((r) => r.type !== undefined && r.type !== null && r.type !== '')
  const indexed: Indexed[] = rows.map((r, i) => ({ ...r, id: `field-${i}` }))
  const typeColumn: DataColumn<Indexed> = {
    key: 'type',
    header: FIELD_TABLE_HEADERS.type,
    render: (r) => <span className="type-code">{r.type}</span>,
  }
  const columns: DataColumn<Indexed>[] = [
    {
      key: 'field',
      header: FIELD_TABLE_HEADERS.field,
      phone: 'title',
      render: (r) => <span className="type-code text-primary-legible break-words">{r.field}</span>,
    },
    ...(hasType ? [typeColumn] : []),
    {
      key: 'value',
      header: FIELD_TABLE_HEADERS.value,
      render: (r) => <span className="type-code break-all">{r.value}</span>,
    },
    {
      key: 'meaning',
      header: FIELD_TABLE_HEADERS.meaning,
      render: (r) => <span className="type-small">{r.meaning}</span>,
    },
  ]
  return (
    <div data-field-table className={cn(className)}>
      <DataTable title={title} hideTitle columns={columns} rows={indexed} getTag={(r) => r.id} />
    </div>
  )
}

/** A step's code, collapsed by default. */
export function CodeSection({
  code,
  language,
  className,
}: {
  code: string
  language?: string
  className?: string
}) {
  if (!code.trim()) return null
  return (
    <Expander title={CODE_SECTION_TITLE} className={className}>
      <CodeBlock code={code} language={language} className="mb-0 mt-0 type-code" />
    </Expander>
  )
}
