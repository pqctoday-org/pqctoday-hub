// SPDX-License-Identifier: AGPL-3.0-only
import { Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { DifficultyId } from '@/data/simBalance'
import { SimPhoneDialog } from './SimPhoneDialog'
import { DIFF_ORDER, DIFF_NOTES } from './difficultyOptions'

/** The phone's Mode picker: all three modes with what they change, the current one marked. */
export function SimModeDialog({
  current,
  runStarted,
  onPick,
  onClose,
}: {
  current: DifficultyId
  runStarted: boolean
  onPick: (difficulty: DifficultyId) => void
  onClose: () => void
}) {
  return (
    <SimPhoneDialog title="Choose a mode" testId="sim-mode-dialog" onClose={onClose}>
      {runStarted && (
        <p className="mb-2 type-small text-muted-foreground">
          The mode is fixed once a run has started. Picking another one starts a new run, and you
          confirm first.
        </p>
      )}
      <div role="group" aria-label="Simulation mode" className="space-y-2">
        {DIFF_ORDER.map((d) => (
          <Button
            key={d}
            type="button"
            variant="outline"
            aria-pressed={d === current}
            onClick={() => onPick(d)}
            className={`h-auto min-h-touch w-full flex-row items-center justify-between gap-3 whitespace-normal rounded-xl! p-3 text-left ${
              d === current ? 'border-primary bg-primary/10' : 'bg-card'
            }`}
          >
            <span>
              <span className="block type-body font-bold capitalize text-foreground">{d}</span>
              <span className="block type-small font-normal leading-snug text-muted-foreground">
                {DIFF_NOTES[d]}
              </span>
            </span>
            {d === current && <Check size={18} aria-hidden="true" className="text-primary" />}
          </Button>
        ))}
      </div>
    </SimPhoneDialog>
  )
}
