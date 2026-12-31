// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Shared internal frame and UI micro-helpers for Learn infographic primitives.
 * Wraps `BlockFrame` with the table-view toggle in `aside`, consistent outer container
 * spacing, canonical `note` / `source` footer attribution lines, variant-strip controls,
 * and click-to-inspect disclosure chevrons.
 */
import * as React from 'react'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { BlockFrame } from '../BlockFrame'
import { TableToggle, type BlockBase } from '../blocks'
import { ChoiceChips, type ChoiceChipOption } from '../ChoiceChips'

export interface InfographicFrameProps extends BlockBase {
  infographicId: string
  asTable: boolean
  onToggleTable: () => void
  isEmpty: boolean
  defaultEmptyThing: string
  variantStrip?: InfographicVariantStripProps
  note?: React.ReactNode
  source?: string
  children: React.ReactNode
}

export function InfographicFrame({
  infographicId,
  asTable,
  onToggleTable,
  isEmpty,
  defaultEmptyThing,
  variantStrip,
  note,
  source,
  children,
  ...frame
}: InfographicFrameProps) {
  return (
    <BlockFrame
      {...frame}
      aside={
        <div className="flex flex-wrap items-center gap-2">
          {frame.aside}
          <TableToggle on={asTable} onToggle={onToggleTable} />
        </div>
      }
      status={frame.status ?? (isEmpty ? 'empty' : 'ready')}
      emptyThing={frame.emptyThing ?? defaultEmptyThing}
    >
      <div className="flex flex-col gap-3" data-infographic={infographicId}>
        {variantStrip && <InfographicVariantStrip {...variantStrip} />}
        {children}
        {note && <p className="type-small text-muted-foreground">{note}</p>}
        {source && <p className="type-small text-muted-foreground">Source: {source}</p>}
      </div>
    </BlockFrame>
  )
}

export interface InfographicVariantStripProps {
  label: string
  value: string
  onChange: (next: string) => void
  options: ChoiceChipOption[]
  summary?: string
}

export function InfographicVariantStrip({
  label,
  value,
  onChange,
  options,
  summary,
}: InfographicVariantStripProps) {
  const labelId = React.useId()
  return (
    <div className="flex flex-col gap-1.5">
      <span id={labelId} className="type-eyebrow text-muted-foreground">
        {label}
      </span>
      <ChoiceChips labelledBy={labelId} value={value} onChange={onChange} options={options} />
      {summary && <p className="type-small text-muted-foreground">{summary}</p>}
    </div>
  )
}

export function InfographicInspectChevron({
  selected,
  className,
}: {
  selected: boolean
  className?: string
}) {
  return (
    <ChevronRight
      size={14}
      aria-hidden="true"
      className={cn(
        'shrink-0 transition-transform',
        selected ? 'rotate-90 text-primary' : 'text-muted-foreground',
        className
      )}
    />
  )
}
