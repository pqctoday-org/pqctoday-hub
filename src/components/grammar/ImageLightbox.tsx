// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The image viewer: one full-screen view of a picture (R-Depth: the one non-confirmation dialog;
 * it holds a picture only, never text or controls beyond Close). It traps focus, closes with the
 * Close button, Escape or a click outside the picture, and hands focus back to what opened it.
 *
 * On a phone the picture opens at `phoneWidth` (default 1100 px, wider than the screen) inside a
 * scrolling frame that keeps the browser's own pinch-zoom and two-finger pan, so small text in a
 * diagram can be read. From a tablet up it fits the screen. With reduced motion there is no fade.
 */
import * as React from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { Button } from '@/components/ui/button'
import { RoleButton } from './RoleButton'
import { verbLabel } from './verbs'

export interface ImageLightboxProps {
  open: boolean
  onClose: () => void
  src: string
  /** The picture's alt text: it carries the meaning for a screen reader. */
  alt: string
  width?: number
  height?: number
  /** The dialog's name, read by a screen reader. Defaults to the alt text. */
  label?: string
  /** On a phone, the width the picture opens at, in px. */
  phoneWidth?: number
}

export function ImageLightbox({
  open,
  onClose,
  src,
  alt,
  width,
  height,
  label,
  phoneWidth = 1100,
}: ImageLightboxProps) {
  const reduced = usePrefersReducedMotion()
  const trapRef = useFocusTrap(open, onClose)
  const closeRef = React.useRef<HTMLButtonElement>(null)
  // Focus starts on Close (the backdrop button is not a place to land).
  React.useEffect(() => {
    if (open) closeRef.current?.focus()
  }, [open])
  // Tab and Shift+Tab wrap inside the dialog over the controls a keyboard can reach (the backdrop
  // button is out of the tab order). Capture phase, so it runs before the trap's own Tab handling.
  React.useEffect(() => {
    if (!open) return
    const wrapTab = (e: KeyboardEvent) => {
      const box = trapRef.current
      if (e.key !== 'Tab' || !box) return
      const stops = [
        ...box.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex]'),
      ].filter((el) => el.getAttribute('tabindex') !== '-1')
      if (stops.length === 0) return
      const first = stops[0]
      const last = stops[stops.length - 1]
      const active = document.activeElement
      const outside = !box.contains(active)
      if (e.shiftKey && (active === first || outside)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && (active === last || outside)) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', wrapTab, true)
    return () => document.removeEventListener('keydown', wrapTab, true)
  }, [open, trapRef])
  if (!open) return null
  return createPortal(
    <div
      ref={trapRef}
      role="dialog"
      aria-modal="true"
      aria-label={label ?? alt}
      data-image-lightbox
      className={cn(
        'fixed inset-0 z-dialog flex items-center justify-center bg-card/95 p-4 backdrop-blur-sm',
        !reduced && 'animate-in fade-in duration-150'
      )}
    >
      {/* A click outside the picture closes it: a backdrop button, out of the tab order (Close and Escape are the keyboard ways). */}
      <Button
        variant="ghost"
        type="button"
        tabIndex={-1}
        aria-label="Close picture"
        data-slot="backdrop"
        className="absolute inset-0 h-full w-full cursor-default rounded-none bg-transparent p-0 hover:bg-transparent"
        onClick={onClose}
      />
      <div
        data-slot="image-frame"
        // Focusable so a keyboard can scroll a picture that is larger than the screen.
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scrolling region must take focus to be scrolled by keyboard
        tabIndex={0}
        role="region"
        aria-label={`${label ?? alt}, scrollable`}
        className="relative z-10 max-h-[90dvh] max-w-full overflow-auto rounded-[6px]"
        style={{ touchAction: 'pan-x pan-y pinch-zoom' }}
      >
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          className="block h-auto w-[var(--lightbox-phone-width)] max-w-none select-none md:max-h-[90dvh] md:w-auto md:max-w-full md:object-contain"
          style={{ ['--lightbox-phone-width' as string]: `${phoneWidth}px` }}
        />
      </div>
      <RoleButton
        ref={closeRef}
        emphasis="quiet"
        dense
        className="absolute right-4 top-4 z-10 max-md:min-h-touch"
        onClick={onClose}
      >
        <X size={16} aria-hidden="true" />
        {verbLabel('close')}
      </RoleButton>
    </div>,
    document.body
  )
}
