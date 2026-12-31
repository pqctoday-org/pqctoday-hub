// SPDX-License-Identifier: AGPL-3.0-only
import type { ReactNode } from 'react'
import { BlockFrame } from '../BlockFrame'
import { TableToggle, type BlockBase } from '../blocks'
import { ChoiceChips } from '../ChoiceChips'

interface InfographicFrameProps {
  frame: BlockBase
  asTable: boolean
  onToggleTable: () => void
  isEmpty: boolean
  defaultEmptyThing: string
  infographicId: string
  children: ReactNode
}

/** Shared BlockFrame + TableToggle shell for code-based grammar infographic primitives. */
export function InfographicFrame({
  frame,
  asTable,
  onToggleTable,
  isEmpty,
  defaultEmptyThing,
  infographicId,
  children,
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
        {children}
      </div>
    </BlockFrame>
  )
}

interface VariantOption {
  id: string
  label: string
  summary?: string
}

interface InfographicVariantPickerProps {
  label: string
  variants: readonly VariantOption[]
  activeVariant: VariantOption | null | undefined
  onSelect: (id: string) => void
}

/** Shared ChoiceChips + summary bar for multi-variant infographic primitives. */
export function InfographicVariantPicker({
  label,
  variants,
  activeVariant,
  onSelect,
}: InfographicVariantPickerProps) {
  if (variants.length <= 1) return null
  return (
    <div className="flex flex-col gap-1.5">
      <ChoiceChips
        label={label}
        value={activeVariant?.id ?? ''}
        onChange={onSelect}
        options={variants.map((v) => ({ value: v.id, label: v.label }))}
      />
      {activeVariant?.summary && (
        <p className="type-small text-muted-foreground">{activeVariant.summary}</p>
      )}
    </div>
  )
}
