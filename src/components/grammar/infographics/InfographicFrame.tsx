// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Shared internal frame shell for Learn infographic primitives.
 * Wraps `BlockFrame` with the table-view toggle in `aside`, consistent outer container
 * spacing, and canonical `note` / `source` footer attribution lines.
 */
import * as React from 'react'
import { BlockFrame } from '../BlockFrame'
import { TableToggle, type BlockBase } from '../blocks'

export interface InfographicFrameProps extends BlockBase {
  infographicId: string
  asTable: boolean
  onToggleTable: () => void
  isEmpty: boolean
  defaultEmptyThing: string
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
        {children}
        {note && <p className="type-small text-muted-foreground">{note}</p>}
        {source && <p className="type-small text-muted-foreground">Source: {source}</p>}
      </div>
    </BlockFrame>
  )
}
