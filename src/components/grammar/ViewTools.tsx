// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The view tools beside a list heading (owner decision 51): sort, the Rows / Cards / Table switch
 * and a panel toggle such as Advanced search. They change how the list is shown, not what it
 * holds, so they have their own look, distinct from the filter pills: a muted fill, a thin border,
 * no ink outline.
 */
import { cn } from '@/lib/utils'
import { SegmentedControl } from './SegmentedControl'

/** The view-tool look: muted, thin-bordered, 30 px high (44 px on a phone). */
export const VIEW_TOOL_CLASS =
  'inline-flex h-auto min-h-[30px] items-center gap-1.5 rounded-[6px] border border-border bg-muted px-3 py-1 text-[12px] font-semibold text-fg2 transition-colors hover:bg-muted-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid max-md:min-h-touch max-md:min-w-touch'

export interface ViewSwitchProps<T extends string> {
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  /** The group's name (default "View"). */
  label?: string
}

/** One choice of how the list shows (Rows, Cards, Table): the joined group in the view-tool look. */
export function ViewSwitch<T extends string>({
  options,
  value,
  onChange,
  label = 'View',
}: ViewSwitchProps<T>) {
  return (
    <span data-view-tool="switch" className="inline-flex shrink-0 whitespace-nowrap">
      <SegmentedControl
        look="tool"
        ariaLabel={label}
        options={options}
        value={value}
        onChange={(v) => onChange(v as T)}
      />
    </span>
  )
}

export interface ViewToggleProps {
  label: string
  pressed: boolean
  onToggle: (pressed: boolean) => void
  icon?: React.ReactNode
  /** On a phone only the icon shows (the label stays the accessible name). */
  iconOnlyOnPhone?: boolean
}

/** A view tool that opens or closes a panel of the list (Advanced search): `aria-pressed`. */
export function ViewToggle({ label, pressed, onToggle, icon, iconOnlyOnPhone }: ViewToggleProps) {
  return (
    // eslint-disable-next-line no-restricted-syntax -- a view tool has its own look, not the Button pill
    <button
      type="button"
      aria-pressed={pressed}
      aria-label={label}
      data-view-tool="toggle"
      onClick={() => onToggle(!pressed)}
      className={cn(
        VIEW_TOOL_CLASS,
        iconOnlyOnPhone && icon && 'max-md:justify-center max-md:gap-0 max-md:px-0',
        pressed && 'bg-highlight text-foreground'
      )}
    >
      {icon}
      <span className={cn(iconOnlyOnPhone && icon && 'max-md:sr-only')}>{label}</span>
    </button>
  )
}
