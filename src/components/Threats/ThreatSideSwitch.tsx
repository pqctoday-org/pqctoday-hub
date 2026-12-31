// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Quantum / AI switch beside the page title. A radio group: one tab stop, arrows move and
 * choose. The chosen side has a check mark and bold text as well as its fill.
 */
import { useLayoutEffect, useRef } from 'react'
import { Check } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { SegmentedControl } from '@/components/grammar'
import type { ThreatSide } from './threatsUrlParams'

const SIDES: { value: ThreatSide; label: string; title: string }[] = [
  { value: 'quantum', label: 'Quantum', title: 'Attacks a quantum computer would make possible' },
  { value: 'ai', label: 'AI', title: 'Attacks in which AI helps the attacker' },
]

/** Each side draws its own page, so the switch the reader pressed is replaced: the new one takes focus. */
let focusOnArrival = false

export function ThreatSideSwitch({ side }: { side: ThreatSide }) {
  const box = useRef<HTMLDivElement>(null)
  const [, setSearchParams] = useSearchParams()
  useLayoutEffect(() => {
    if (!focusOnArrival) return
    focusOnArrival = false
    box.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus()
  }, [])
  return (
    <div ref={box} data-testid="threat-side-switch">
      <SegmentedControl
        ariaLabel="Kind of threat"
        value={side}
        onChange={(next) => {
          if (next === side) return
          focusOnArrival = true
          // The two sides have different filters, so each opens on its own full list; Back returns.
          setSearchParams(next === 'ai' ? { side: 'ai' } : {})
        }}
        options={SIDES.map((s) => ({
          ...s,
          marker: s.value === side ? <Check size={14} aria-hidden="true" /> : undefined,
        }))}
      />
    </div>
  )
}
