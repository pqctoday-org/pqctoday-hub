// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The input fields of the tool frame's setup slot (UX grammar v2.1, T5 and the picker rule):
 *
 *   PairedSlider  every slider has a number field with the same accessible name; units sit in
 *                 the field; the label never repeats the value.
 *   PickerField   five or fewer options are a segmented control, six or more are a select (or,
 *                 when a part asks for its options to stay visible, wrapping choice chips), and
 *                 a multi-select is a row of check chips. A picker opens on its live value and
 *                 never uses "Select ..." as its label.
 *   SwitchField   a yes/no choice is a switch.
 */
import * as React from 'react'
import { cn } from '@/lib/utils'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { FacetPill } from '../FacetPill'
import { ChoiceChips } from '../ChoiceChips'
import { SegmentedControl } from '../SegmentedControl'

/** What a picker shows while nothing is chosen. A state word, never "Select ...". */
export const NO_CHOICE_LABEL = 'Not chosen'

/** The most options a segmented control holds; more than this becomes a select. */
export const SEGMENTED_MAX = 5

/* ------------------------------------------------------------------ PairedSlider */

export interface PairedSliderProps {
  /** Unique within the page; the slider and the number field derive their ids from it. */
  id: string
  /** The field name. It is also the accessible name of both controls, and never holds the value. */
  label: string
  min: number
  max: number
  step?: number
  /** Null leaves the exact-value input empty until the reader supplies an assumption. */
  value: number | null
  onClear?: () => void
  onChange: (value: number) => void
  /** Sits inside the number field before the value: "$". */
  prefix?: string
  /** Sits inside the number field after the value: "%", "years". */
  suffix?: string
  /** The captions under the ends of the slider: "$25K". Defaults to the plain number. */
  formatEnd?: (n: number) => string
  /** One line under the field, e.g. the source of the default. */
  hint?: React.ReactNode
  /** The label is already shown by the row the slider sits in: keep it for assistive technology only. */
  hideLabel?: boolean
  /** Keeps a tour or coach-mark anchor on the slider (`data-workshop-target`). */
  rangeTarget?: string
  disabled?: boolean
  className?: string
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

/** A slider with a paired number field: both change the same value, both carry the same name. */
export function PairedSlider({
  id,
  label,
  min,
  max,
  step = 1,
  value,
  onChange,
  onClear,
  prefix,
  suffix,
  formatEnd,
  hint,
  hideLabel,
  rangeTarget,
  disabled,
  className,
}: PairedSliderProps) {
  const [text, setText] = React.useState(value === null ? '' : String(value))
  const [focused, setFocused] = React.useState(false)
  // Follow the value from outside (the slider, a reset) while the number field is not being typed in.
  React.useEffect(() => {
    if (!focused) setText(value === null ? '' : String(value))
  }, [value, focused])

  const commitText = (raw: string) => {
    setText(raw)
    if (raw.trim() === '') {
      onClear?.()
      return
    }
    const n = Number(raw)
    // A typed value inside the range is taken as it is typed; out-of-range waits for blur.
    if (Number.isFinite(n) && n >= min && n <= max) onChange(n)
  }
  const onBlur = () => {
    setFocused(false)
    const n = Number(text)
    if (text.trim() === '' || !Number.isFinite(n)) {
      setText(value === null ? '' : String(value))
      return
    }
    const next = clamp(n, min, max)
    setText(String(next))
    if (next !== value) onChange(next)
  }
  const end = formatEnd ?? ((n: number) => String(n))
  return (
    <div data-field="paired-slider" className={cn('flex flex-col gap-1', className)}>
      <label
        htmlFor={`${id}-range`}
        className={cn('type-small font-semibold', hideLabel && 'sr-only')}
      >
        {label}
      </label>
      <div className="flex items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-col">
          <input
            id={`${id}-range`}
            type="range"
            min={min}
            max={max}
            step={step}
            value={clamp(value ?? min, min, max)}
            aria-valuetext={value === null ? 'Not set' : undefined}
            disabled={disabled}
            data-workshop-target={rangeTarget}
            onChange={(e) => onChange(Number(e.target.value))}
            className="h-6 w-full accent-primary"
          />
          <div className="flex justify-between type-small text-muted-foreground" aria-hidden="true">
            <span>{end(min)}</span>
            <span>{end(max)}</span>
          </div>
        </div>
        <div className="flex min-h-[44px] w-36 shrink-0 items-center gap-1 rounded-full border-2 border-ink bg-card px-3 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-ring focus-within:outline-solid">
          {prefix && <span className="type-small text-muted-foreground">{prefix}</span>}
          <input
            id={`${id}-number`}
            type="number"
            inputMode="decimal"
            aria-label={label}
            min={min}
            max={max}
            step={step}
            value={text}
            disabled={disabled}
            onFocus={() => setFocused(true)}
            onBlur={onBlur}
            onChange={(e) => commitText(e.target.value)}
            className="type-body min-w-0 flex-1 bg-transparent outline-none"
          />
          {suffix && <span className="type-small text-muted-foreground">{suffix}</span>}
        </div>
      </div>
      {hint && <p className="type-small text-muted-foreground">{hint}</p>}
    </div>
  )
}

/* ------------------------------------------------------------------ PickerField */

export interface PickerOption {
  value: string
  label: string
  /** A small mark before the label of a check chip (multi-select only). */
  icon?: React.ReactNode
  /** A hover note on a check chip (for example the size a choice adds). */
  title?: string
  /**
   * A chip that says how this option runs (the real/model marker). In a select it sits after the
   * label in the option's row, and the chosen option's marker stays beside the select; in a
   * segmented control it sits after the label.
   */
  marker?: React.ReactNode
}

interface PickerBase {
  id: string
  /** The field name; always visible and the accessible name of the control. */
  label: string
  options: PickerOption[]
  disabled?: boolean
  className?: string
  /**
   * The part asks for its options to stay visible. A single choice over five options is then
   * wrapping choice chips (`ChoiceChips`) instead of a select.
   */
  visibleOptions?: boolean
}

/** What the picker rule gives a field. */
export type PickerKind = 'segmented' | 'select' | 'choice-chips' | 'check-chips'

/**
 * The picker rule in one place. A multi-select is check chips; a single choice of five or fewer is
 * a segmented control; a single choice over five is a select, or wrapping choice chips when the
 * part asks for its options to stay visible.
 */
export function pickerKind(
  optionCount: number,
  opts: { multi?: boolean; visibleOptions?: boolean } = {}
): PickerKind {
  if (opts.multi) return 'check-chips'
  if (optionCount <= SEGMENTED_MAX) return 'segmented'
  return opts.visibleOptions ? 'choice-chips' : 'select'
}

export type PickerFieldProps =
  | (PickerBase & { multi?: false; value: string; onChange: (value: string) => void })
  | (PickerBase & { multi: true; value: string[]; onChange: (value: string[]) => void })

/**
 * One choice among few is a segmented control, among many a select, and several choices are a
 * row of check chips (`aria-pressed`). The value is the option's `value`; an empty value reads
 * as "Not chosen" in a select and as no segment pressed in a segmented control.
 */
export function PickerField(props: PickerFieldProps) {
  const { id, label, options, disabled, className } = props
  const labelId = `${id}-label`
  const head = (
    <span id={labelId} className="type-small font-semibold">
      {label}
    </span>
  )
  if (props.multi) {
    const chosen = new Set(props.value)
    return (
      <div data-field="picker-multi" className={cn('flex flex-col gap-1', className)}>
        {head}
        <div role="group" aria-labelledby={labelId} className="flex flex-wrap gap-2">
          {options.map((o) => (
            <FacetPill
              key={o.value}
              label={o.label}
              icon={o.icon}
              title={o.title}
              disabled={disabled}
              pressed={chosen.has(o.value)}
              onToggle={(on) =>
                props.onChange(
                  on ? [...props.value, o.value] : props.value.filter((v) => v !== o.value)
                )
              }
            />
          ))}
        </div>
      </div>
    )
  }
  const kind = pickerKind(options.length, props)
  if (kind === 'segmented') return <Segmented {...props} head={head} labelId={labelId} />
  if (kind === 'choice-chips')
    return (
      <div data-field="picker-choice-chips" className={cn('flex flex-col gap-1', className)}>
        {head}
        <ChoiceChips
          options={options}
          value={props.value}
          onChange={props.onChange}
          labelledBy={labelId}
          disabled={disabled}
        />
      </div>
    )
  const selected = options.some((o) => o.value === props.value) ? props.value : ''
  return (
    <div data-field="picker-select" className={cn('flex flex-col gap-1', className)}>
      {head}
      <div className="flex flex-wrap items-center gap-2">
        <FilterDropdown
          noContainer
          hideDefaultOption
          ariaLabel={label}
          triggerId={`${id}-trigger`}
          disabled={disabled}
          selectedId={selected}
          defaultLabel={NO_CHOICE_LABEL}
          onSelect={(v) => props.onChange(v)}
          items={options.map((o) => ({ id: o.value, label: o.label, trailing: o.marker }))}
        />
        {options.find((o) => o.value === selected)?.marker}
      </div>
    </div>
  )
}

function Segmented(
  props: PickerBase & {
    value: string
    onChange: (value: string) => void
    head: React.ReactNode
    labelId: string
  }
) {
  const { options, value, onChange, disabled, className, head, labelId } = props
  return (
    <div data-field="picker-segmented" className={cn('flex flex-col gap-1', className)}>
      {head}
      <SegmentedControl
        labelledBy={labelId}
        options={options}
        value={value}
        onChange={onChange}
        disabled={disabled}
      />
    </div>
  )
}

/* ------------------------------------------------------------------ SwitchField */

export interface SwitchFieldProps {
  id: string
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
  className?: string
}

/** A yes/no choice: a track with a knob (the Playground-Tools board), on a native `role="switch"` check box. */
export function SwitchField({
  id,
  label,
  checked,
  onChange,
  disabled,
  className,
}: SwitchFieldProps) {
  return (
    <label
      htmlFor={id}
      data-field="switch"
      className={cn(
        'inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-[13px] font-semibold',
        disabled && 'cursor-not-allowed opacity-50',
        className
      )}
    >
      <input
        id={id}
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <i
        aria-hidden="true"
        data-switch-track
        className="relative inline-block h-5 w-[34px] shrink-0 rounded-full border-[1.5px] border-ink bg-muted-strong transition-colors after:absolute after:left-0.5 after:top-0.5 after:size-[13px] after:rounded-full after:bg-fg2 after:transition-[left] after:content-[''] peer-checked:border-highlight-border peer-checked:bg-highlight peer-checked:after:left-4 peer-checked:after:bg-highlight-border peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-solid peer-focus-visible:outline-ring motion-reduce:transition-none motion-reduce:after:transition-none"
      />
      {label}
    </label>
  )
}
