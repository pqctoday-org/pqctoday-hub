// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, useRef, useEffect, useId } from 'react'
import { createPortal } from 'react-dom'
import clsx from 'clsx'
import { ChevronDown, Globe, Check, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useOverlayEscape } from '@/hooks/useOverlayEscape'

export interface FilterDropdownItem {
  id: string
  label: string
  icon?: React.ReactNode
  /** Optional content rendered after the label (e.g. a status badge) — shown in the option row only. */
  trailing?: React.ReactNode
}

interface FilterDropdownProps {
  items: (string | FilterDropdownItem)[]
  selectedId: string
  onSelect: (id: string) => void
  label?: string
  defaultLabel?: string
  defaultIcon?: React.ReactNode
  className?: string
  /** Kept for callers: the box is always an opaque card now. */
  opaque?: boolean
  noContainer?: boolean
  variant?: 'default' | 'ghost'
  /** 'sm' renders a compact inline trigger (h-7, no icon, tighter padding) */
  size?: 'default' | 'sm'
  // Multi-select mode — provide both props to enable
  multiSelectedIds?: string[]
  onMultiSelect?: (ids: string[]) => void
  /** Shows a search input at the top of the menu to filter items by label */
  searchable?: boolean
  /**
   * Accessible name for the trigger when no visible `label` is rendered.
   * Mirrors the `aria-label` a native `<select>` would carry in a dense control
   * cluster where a visible label does not fit.
   */
  ariaLabel?: string
  triggerId?: string
  /** Disables the trigger, mirroring a native `<select disabled>`. */
  disabled?: boolean
  /**
   * Omits the leading "All"/clear row. Use for closed value sets (a command,
   * an algorithm, a phase) where every option is a real value and a clear row
   * would be a dead option.
   */
  hideDefaultOption?: boolean
  /**
   * Draws the trigger as a lens pill (the page mockups' "Role ▾"): the name, a triangle, and the
   * choice after the name once one is made. No box around it and no icon. Lens bars use it.
   */
  pill?: string
}

export const FilterDropdown: React.FC<FilterDropdownProps> = ({
  items,
  selectedId,
  onSelect,
  label,
  defaultLabel = 'All',
  defaultIcon = <Globe size={16} className="text-primary" />,
  className,
  noContainer = false,
  variant = 'default',
  size = 'default',
  multiSelectedIds,
  onMultiSelect,
  searchable,
  ariaLabel,
  triggerId,
  disabled = false,
  hideDefaultOption = false,
  pill,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const searchInputRef = useRef<HTMLInputElement>(null)
  const [menuPos, setMenuPos] = useState<{ top: number; left: number; minWidth: number } | null>(
    null
  )
  const dropdownRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuPortalRef = useRef<HTMLDivElement>(null)

  // A portalled listbox must own Escape above an underlying overlay. Register
  // only while open; pointer/scroll dismissal keeps its existing focus behavior.
  useOverlayEscape(
    isOpen,
    () => {
      setIsOpen(false)
      buttonRef.current?.focus()
    },
    { rootRef: menuPortalRef }
  )

  const isMulti = multiSelectedIds !== undefined && onMultiSelect !== undefined

  // Normalize items
  const normalizedItems = items.map((item) =>
    typeof item === 'string' ? { id: item, label: item, icon: null } : item
  )

  // Single-select helpers
  const selectedItem = normalizedItems.find((item) => item.id === selectedId)
  const isDefaultSelected = selectedId === 'All' || !selectedItem

  // Multi-select helpers
  const multiCount = multiSelectedIds?.length ?? 0
  const multiButtonLabel =
    multiCount === 0
      ? defaultLabel
      : multiCount === 1
        ? (normalizedItems.find((i) => i.id === multiSelectedIds![0])?.label ?? defaultLabel)
        : // Every option ticked reads as "2 selected" next to a full list, as if
          // something were filtered out; say what it is.
          multiCount === normalizedItems.length
          ? 'All selected'
          : `${multiCount} selected`
  const multiButtonIcon =
    multiCount === 1
      ? (normalizedItems.find((i) => i.id === multiSelectedIds![0])?.icon ?? defaultIcon)
      : defaultIcon

  const handleMultiToggle = (id: string) => {
    if (!multiSelectedIds || !onMultiSelect) return
    if (id === 'All') {
      onMultiSelect([])
      return
    }
    const next = multiSelectedIds.includes(id)
      ? multiSelectedIds.filter((x) => x !== id)
      : [...multiSelectedIds, id]
    onMultiSelect(next)
  }

  // Unique per instance: two dropdowns with the same label (e.g. two "Status"
  // filters on one tab) must not share an aria-labelledby target.
  const instanceId = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const listboxId = `filter-dropdown-options-${instanceId}`
  const labelId = label
    ? `filter-dropdown-label-${label.replace(/\s+/g, '-').toLowerCase()}-${instanceId}`
    : undefined

  // Close dropdown when clicking outside (check both trigger and portal menu)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node
      const inTrigger = dropdownRef.current?.contains(target)
      const inMenu = menuPortalRef.current?.contains(target)
      if (!inTrigger && !inMenu) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  // Close dropdown on scroll so the portal menu doesn't float away from its anchor.
  // Skip for searchable dropdowns — keyboard open on mobile triggers a scroll event
  // Small delay prevents immediate close if Playwright or focus causes an automatic scroll.
  useEffect(() => {
    if (!isOpen || searchable) return
    const handleScroll = () => setIsOpen(false)
    const timeoutId = setTimeout(() => {
      window.addEventListener('scroll', handleScroll, { passive: true })
    }, 100)
    return () => {
      clearTimeout(timeoutId)
      window.removeEventListener('scroll', handleScroll)
    }
  }, [isOpen, searchable])

  // Keep the portal menu inside the viewport. The menu is `position: fixed` at
  // the trigger's bottom edge, so a trigger low on the page opened a menu that
  // ran off-screen (measured 65px past the fold on the CACP visual editor) —
  // strictly worse than the native <select> popup it replaces, which the
  // browser flips automatically. Measured after the portal paints, then flipped
  // above the trigger when there is room, otherwise clamped to the fold.
  useEffect(() => {
    if (!isOpen || !menuPos) return
    const menu = menuPortalRef.current
    const trigger = buttonRef.current
    if (!menu || !trigger) return
    const height = menu.getBoundingClientRect().height
    if (height === 0) return
    const rect = trigger.getBoundingClientRect()
    const fitsBelow = rect.bottom + height <= window.innerHeight - 8
    const fitsAbove = rect.top - height >= 8
    const desired = fitsBelow
      ? rect.bottom
      : fitsAbove
        ? rect.top - height
        : Math.max(8, window.innerHeight - height - 8)
    if (Math.abs(desired - menuPos.top) > 1) {
      setMenuPos((prev) => (prev ? { ...prev, top: desired } : prev))
    }
  }, [isOpen, menuPos])

  // Reset search and focus input when dropdown opens
  useEffect(() => {
    if (isOpen && searchable) {
      setSearchQuery('')
      setTimeout(() => searchInputRef.current?.focus(), 0)
    }
  }, [isOpen, searchable])

  /**
   * Move focus to the n-th focusable option `<Button>` inside the menu.
   * ARIA listbox guidance calls for ArrowUp/Down/Home/End to navigate options —
   * implemented here by finding all `[role=option]` buttons in the portal menu
   * and calling `.focus()` on the target index.
   */
  const focusOption = (index: number) => {
    const menu = menuPortalRef.current
    if (!menu) return
    const options = menu.querySelectorAll<HTMLElement>('[role="option"]')
    if (options.length === 0) return
    const clamped =
      index === -1 ? options.length - 1 : Math.max(0, Math.min(options.length - 1, index))
    options[clamped]?.focus()
  }

  /** Handle ArrowUp/Down/Home/End when focus is already inside the menu. */
  const handleMenuKeyDown = (e: React.KeyboardEvent) => {
    const menu = menuPortalRef.current
    if (!menu) return
    const options = Array.from(menu.querySelectorAll<HTMLElement>('[role="option"]'))
    const currentIndex = options.indexOf(document.activeElement as HTMLElement)
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      focusOption(currentIndex < 0 ? 0 : (currentIndex + 1) % options.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      focusOption(currentIndex <= 0 ? options.length - 1 : currentIndex - 1)
    } else if (e.key === 'Home') {
      e.preventDefault()
      focusOption(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      focusOption(options.length - 1)
    } else if (e.key === 'Escape') {
      setIsOpen(false)
      buttonRef.current?.focus()
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsOpen(false)
      buttonRef.current?.focus()
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (!isOpen) {
        const rect = buttonRef.current?.getBoundingClientRect()
        if (rect) {
          setMenuPos({ top: rect.bottom, left: rect.left, minWidth: rect.width })
        }
      }
      setIsOpen((prev) => !prev)
    } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !isOpen) {
      // Open the menu on arrow key and move focus into the first option
      // after the portal renders (so screen readers read the list immediately).
      e.preventDefault()
      const rect = buttonRef.current?.getBoundingClientRect()
      if (rect) {
        setMenuPos({ top: rect.bottom, left: rect.left, minWidth: rect.width })
      }
      setIsOpen(true)
      setTimeout(() => focusOption(e.key === 'ArrowDown' ? 0 : -1), 0)
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      setTimeout(() => focusOption(e.key === 'ArrowDown' ? 0 : -1), 0)
    }
  }

  const handleOptionKeyDown = (e: React.KeyboardEvent, id: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (isMulti) {
        handleMultiToggle(id)
      } else {
        onSelect(id)
        setIsOpen(false)
        // The choice may scroll the page (a section picker); taking focus back must not undo that.
        buttonRef.current?.focus({ preventScroll: true })
      }
    } else {
      handleMenuKeyDown(e)
    }
  }

  const renderMenu = () => {
    if (!menuPos) return null
    // Clamp left so menu stays within viewport
    const menuWidth = Math.max(menuPos.minWidth, 200)
    const clampedLeft = Math.min(menuPos.left, window.innerWidth - menuWidth - 8)
    return createPortal(
      <div
        ref={menuPortalRef}
        style={{
          position: 'fixed',
          top: menuPos.top,
          left: Math.max(8, clampedLeft),
          minWidth: menuPos.minWidth,
          maxWidth: 'calc(100vw - 16px)',
          zIndex: 9999,
        }}
        className="bg-popover glass-panel rounded-2xl overflow-hidden transform origin-top"
      >
        {/* Search input */}
        {searchable && (
          <div className="flex items-center gap-2 px-3 py-2 border-b border-border sticky top-0 bg-popover z-10">
            <Search size={14} className="text-muted-foreground shrink-0" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                e.stopPropagation()
                if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                  e.preventDefault()
                  focusOption(e.key === 'ArrowDown' ? 0 : -1)
                }
              }}
              aria-label={`Search ${label ?? ariaLabel ?? defaultLabel}`}
              placeholder="Search…"
              className="w-full max-md:min-h-touch bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
          </div>
        )}
        <div
          className="max-h-60 overflow-y-auto"
          id={listboxId}
          role="listbox"
          aria-labelledby={labelId}
          aria-label={labelId ? undefined : (ariaLabel ?? defaultLabel)}
          aria-multiselectable={isMulti}
        >
          {/* All / Clear Option — omitted for closed value sets */}
          {!hideDefaultOption && (
            <Button
              type="button"
              variant="ghost"
              role="option"
              aria-selected={isMulti ? multiCount === 0 : isDefaultSelected}
              onClick={() => {
                if (isMulti) {
                  handleMultiToggle('All')
                } else {
                  onSelect('All')
                  setIsOpen(false)
                  buttonRef.current?.focus({ preventScroll: true })
                }
              }}
              onKeyDown={(e) => handleOptionKeyDown(e, 'All')}
              className={clsx(
                'w-full max-md:min-h-touch text-left px-4 py-3 hover:bg-muted/50 transition-colors focus:outline-none focus-visible:bg-muted/50 border-b border-border flex items-center gap-2',
                (isMulti ? multiCount === 0 : isDefaultSelected)
                  ? 'text-primary bg-muted/30'
                  : 'text-muted-foreground'
              )}
            >
              <span className="opacity-50 flex items-center justify-center w-6" aria-hidden="true">
                {defaultIcon}
              </span>
              {defaultLabel}
              {isMulti && multiCount === 0 && (
                <Check size={12} className="ml-auto text-primary" aria-hidden="true" />
              )}
            </Button>
          )}

          {normalizedItems
            .filter((item) => item.id !== 'All')
            .filter((item) =>
              searchable && searchQuery
                ? item.label.toLowerCase().includes(searchQuery.toLowerCase())
                : true
            )
            .map((item) => {
              const isSelected = isMulti
                ? (multiSelectedIds?.includes(item.id) ?? false)
                : selectedId === item.id
              return (
                <Button
                  type="button"
                  variant="ghost"
                  key={item.id}
                  role="option"
                  data-option-id={item.id}
                  aria-selected={isSelected}
                  onClick={() => {
                    if (isMulti) {
                      handleMultiToggle(item.id)
                    } else {
                      onSelect(item.id)
                      setIsOpen(false)
                      buttonRef.current?.focus({ preventScroll: true })
                    }
                  }}
                  onKeyDown={(e) => handleOptionKeyDown(e, item.id)}
                  className={clsx(
                    'w-full max-md:min-h-touch text-left px-4 py-3 hover:bg-muted/50 transition-colors focus:outline-none focus-visible:bg-muted/50 border-b border-border last:border-0 flex items-center gap-2',
                    isSelected ? 'text-primary bg-muted/30' : 'text-muted-foreground'
                  )}
                >
                  <span
                    className="opacity-80 flex items-center justify-center w-6"
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  {item.label}
                  {item.trailing}
                  {isMulti && isSelected && (
                    <Check size={12} className="ml-auto text-primary" aria-hidden="true" />
                  )}
                </Button>
              )
            })}
        </div>
      </div>,
      document.body
    )
  }

  const pillChoice = isMulti
    ? multiCount === 0
      ? null
      : multiButtonLabel
    : isDefaultSelected
      ? null
      : selectedItem?.label
  const renderPillButton = () => (
    <Button
      type="button"
      variant="ghost"
      ref={buttonRef}
      id={triggerId}
      data-testid="filter-dropdown"
      data-selected-id={isMulti ? undefined : selectedId}
      data-lens-pill
      disabled={disabled}
      onClick={() => {
        if (!isOpen) {
          const rect = buttonRef.current?.getBoundingClientRect()
          if (rect) {
            setMenuPos({ top: rect.bottom, left: rect.left, minWidth: rect.width })
          }
        }
        setIsOpen((prev) => !prev)
      }}
      onKeyDown={handleKeyDown}
      aria-haspopup="listbox"
      aria-expanded={isOpen}
      aria-controls={isOpen ? listboxId : undefined}
      aria-label={ariaLabel ?? pill}
      className={clsx(
        'inline-flex h-auto min-h-[32px] max-md:min-h-touch w-auto max-w-full items-center gap-1 rounded-[6px] border border-border px-3 py-1 type-small font-semibold text-foreground',
        'focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
        pillChoice ? 'bg-highlight border-highlight-border' : 'bg-card hover:bg-muted/50'
      )}
    >
      <span className="min-w-0 truncate">
        {pill}
        {pillChoice ? `: ${pillChoice}` : ''}
      </span>
      <span aria-hidden="true">▾</span>
    </Button>
  )

  const renderButton = () => (
    <Button
      type="button"
      variant="ghost"
      ref={buttonRef}
      id={triggerId}
      data-testid="filter-dropdown"
      data-selected-id={isMulti ? undefined : selectedId}
      disabled={disabled}
      onClick={() => {
        if (!isOpen) {
          const rect = buttonRef.current?.getBoundingClientRect()
          if (rect) {
            setMenuPos({ top: rect.bottom, left: rect.left, minWidth: rect.width })
          }
        }
        setIsOpen((prev) => !prev)
      }}
      onKeyDown={handleKeyDown}
      aria-haspopup="listbox"
      aria-expanded={isOpen}
      aria-controls={isOpen ? listboxId : undefined}
      aria-labelledby={labelId}
      aria-label={(() => {
        if (labelId || !ariaLabel) return undefined
        const visible = isMulti
          ? multiButtonLabel
          : isDefaultSelected
            ? defaultLabel
            : (selectedItem?.label ?? '')
        return visible && !ariaLabel.toLowerCase().includes(visible.toLowerCase())
          ? `${ariaLabel}: ${visible}`
          : ariaLabel
      })()}
      className={clsx(
        'flex items-center gap-1 rounded-md transition-colors justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-primary text-foreground overflow-hidden',
        size === 'sm'
          ? 'h-7 max-md:min-h-touch px-2 py-0 text-sm font-medium min-w-0 w-auto bg-muted/40 hover:bg-muted/70'
          : 'px-4 py-2 w-full min-w-[80px] md:min-w-[120px] min-h-touch gap-2 rounded-lg',
        size !== 'sm' &&
          (variant === 'default' ? 'bg-muted/30 hover:bg-muted/50' : 'hover:bg-muted/50')
      )}
    >
      {size !== 'sm' && (
        <span className="flex items-center gap-2 min-w-0">
          <span
            className="flex items-center justify-center w-6 shrink-0 font-bold"
            aria-hidden="true"
          >
            {isMulti ? multiButtonIcon : isDefaultSelected ? defaultIcon : selectedItem?.icon}
          </span>
          {/* UX batch 2 (2026-09-19, CC-4): the selected label used to be capped at a
              hard 120 px whatever the control's width, so full-width selects read
              "Fingerprint Tem…". The button is overflow-hidden and this span's parent
              is min-w-0, so the button's own width is the only limit needed. */}
          <span className="min-w-0 truncate">
            {isMulti ? multiButtonLabel : isDefaultSelected ? defaultLabel : selectedItem?.label}
          </span>
        </span>
      )}
      {/* Compact triggers size to their label; cap at 24rem (or 60vw on a phone) so
          a long algorithm name still fits without blowing up a filter bar. */}
      {size === 'sm' && (
        <span className="truncate max-w-[min(24rem,60vw)] text-foreground">
          {isMulti ? multiButtonLabel : isDefaultSelected ? defaultLabel : selectedItem?.label}
        </span>
      )}
      <ChevronDown
        size={size === 'sm' ? 13 : 16}
        aria-hidden="true"
        className={clsx(
          'shrink-0 transition-transform text-muted-foreground',
          isOpen && 'rotate-180'
        )}
      />
    </Button>
  )

  if (pill) {
    return (
      <div className={clsx('relative z-10 max-w-full min-w-0', className)} ref={dropdownRef}>
        <div className="relative min-w-0">
          {renderPillButton()}
          {isOpen && renderMenu()}
        </div>
      </div>
    )
  }

  return (
    // max-w-full min-w-0 (2026-10-03): as a flex/grid child the root sized to its
    // content, so a long selected label (avionics system, settlement rail) pushed
    // it past a 390 px column even though the inner box is max-w-full.
    <div className={clsx('relative z-10 max-w-full min-w-0', className)} ref={dropdownRef}>
      {noContainer ? (
        <>
          {label && (
            <span className="text-muted-foreground px-2" id={labelId}>
              {label}:
            </span>
          )}
          <div className="relative">
            {renderButton()}
            {isOpen && renderMenu()}
          </div>
        </>
      ) : (
        <div
          className={clsx(
            // Round 9 (2026-09-19): max-w-full so a long selected label cannot push
            // the box past its grid cell at phone width (PKI enrollment, 390 px);
            // the label span inside already truncates within the button.
            'border border-border rounded-2xl p-2 inline-flex max-w-full items-center gap-2',
            'bg-card'
          )}
        >
          {label && (
            <span className="text-muted-foreground px-2" id={labelId}>
              {label}:
            </span>
          )}
          <div className="relative min-w-0">
            {renderButton()}
            {isOpen && renderMenu()}
          </div>
        </div>
      )}
    </div>
  )
}
