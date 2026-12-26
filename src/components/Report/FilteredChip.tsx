// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { Filter } from 'lucide-react'
import { RoleButton } from '@/components/grammar'

interface FilteredChipProps {
  context: string
  hiddenCount: number
  onRestore: (e: React.MouseEvent) => void
}

export const FilteredChip: React.FC<FilteredChipProps> = ({ context, hiddenCount, onRestore }) => (
  <RoleButton
    emphasis="quiet"
    dense
    onClick={onRestore}
    className="rounded-full bg-status-warning/10 text-status-warning border border-status-warning/30 hover:bg-status-warning/20 print:hidden"
    aria-label={`${hiddenCount} items filtered for ${context}. Click to restore.`}
  >
    <Filter size={11} aria-hidden="true" />
    Filtered for {context} · {hiddenCount} hidden · Restore
  </RoleButton>
)
