// SPDX-License-Identifier: AGPL-3.0-only
import { cn } from '../../lib/utils'

/** Full logo (globe, "PQC Today", tagline) for light mode: served from public/ for the pages that show it large. */
export const FULL_LOGO_SRC = '/brand/logo-full.png'
/** The same logo for dark mode: the brand's dark navy logo. */
export const FULL_LOGO_DARK_SRC = '/brand/logo-full-dark.png'

/** Wave Equator + Custom Geometric Wordmark C (572x102 viewBox). */
export const WORDMARK_C_LIGHT_SRC = '/brand/c-geometric-light.svg'
export const WORDMARK_C_DARK_SRC = '/brand/c-geometric-dark.svg'
/** Responsive Wave Equator emblems: Geometric (>= 28 px) and Compact (< 28 px). */
export const WAVE_GEOMETRIC_LIGHT_SRC = '/brand/pqc-geometric-light.svg'
export const WAVE_GEOMETRIC_DARK_SRC = '/brand/pqc-geometric-dark.svg'
export const WAVE_COMPACT_LIGHT_SRC = '/brand/pqc-compact-light.svg'
export const WAVE_COMPACT_DARK_SRC = '/brand/pqc-compact-dark.svg'

export interface BrandLogoProps {
  /** `wordmark`: Wave Equator + Custom Geometric Wordmark C. `emblem`: Wave Equator symbol. `full`: legacy full tile. */
  variant?: 'wordmark' | 'emblem' | 'full'
  /** Height in px (for `wordmark`, width scales by 572/102; for `emblem`/`full`, square edge length). */
  size?: number
  /** Empty alt for a decorative copy that sits beside the words "PQC Today". */
  decorative?: boolean
  className?: string
}

/**
 * Theme-aware brand mark. Both light and dark SVGs/images sit in the DOM and CSS (`.brand-logo-*`
 * in index.css) picks the active theme without JS flicker or layout shift.
 */
export function BrandLogo({
  variant = 'emblem',
  size = 32,
  decorative = false,
  className,
}: BrandLogoProps) {
  if (variant === 'wordmark') {
    const width = Math.round((size * 572) / 102)
    return (
      <span
        className={cn('brand-logo inline-flex shrink-0 items-center', className)}
        style={{ width, height: size }}
        data-brand-logo="wordmark"
        {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': 'PQC Today' })}
      >
        <img
          src={WORDMARK_C_LIGHT_SRC}
          alt=""
          aria-hidden
          width={width}
          height={size}
          draggable={false}
          className="brand-logo-light h-full w-full object-contain"
          data-theme-logo="light"
        />
        <img
          src={WORDMARK_C_DARK_SRC}
          alt=""
          aria-hidden
          width={width}
          height={size}
          draggable={false}
          className="brand-logo-dark h-full w-full object-contain"
          data-theme-logo="dark"
        />
      </span>
    )
  }

  const isCompact = size < 28
  const light =
    variant === 'full'
      ? FULL_LOGO_SRC
      : isCompact
        ? WAVE_COMPACT_LIGHT_SRC
        : WAVE_GEOMETRIC_LIGHT_SRC
  const dark =
    variant === 'full'
      ? FULL_LOGO_DARK_SRC
      : isCompact
        ? WAVE_COMPACT_DARK_SRC
        : WAVE_GEOMETRIC_DARK_SRC
  const common = {
    'aria-hidden': true as const,
    width: size,
    height: size,
    loading: 'lazy' as const,
    draggable: false,
  }
  return (
    <span
      className={cn(
        'brand-logo inline-flex shrink-0 overflow-hidden',
        variant === 'full' ? 'rounded-xl bg-logo-tile' : 'bg-transparent',
        className
      )}
      style={{ width: size, height: size }}
      data-brand-logo={variant}
      {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': 'PQC Today' })}
    >
      <img
        src={light}
        alt=""
        {...common}
        className="brand-logo-light h-full w-full object-contain"
        data-theme-logo="light"
      />
      <img
        src={dark}
        alt=""
        {...common}
        className="brand-logo-dark h-full w-full object-contain"
        data-theme-logo="dark"
      />
    </span>
  )
}
