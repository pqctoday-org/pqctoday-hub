// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { ImageLightbox } from './ImageLightbox'

const base = { src: '/x.png', alt: 'Overlap diagram', width: 800, height: 600 }

describe('ImageLightbox', () => {
  it('draws nothing while closed', () => {
    render(<ImageLightbox {...base} open={false} onClose={vi.fn()} />)
    expect(document.querySelector('[data-image-lightbox]')).toBeNull()
  })

  it('is a modal dialog named by the alt text, holding the picture and a Close button', () => {
    render(<ImageLightbox {...base} open onClose={vi.fn()} />)
    const dialog = screen.getByRole('dialog', { name: 'Overlap diagram' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(screen.getByRole('img', { name: 'Overlap diagram' })).toHaveAttribute('src', '/x.png')
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument()
  })

  it('closes with the Close button, Escape, and a click outside the picture', () => {
    const onClose = vi.fn()
    render(<ImageLightbox {...base} open onClose={onClose} />)
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    fireEvent.keyDown(document, { key: 'Escape' })
    fireEvent.click(document.querySelector('[data-slot="backdrop"]') as HTMLElement)
    expect(onClose).toHaveBeenCalledTimes(3)
    fireEvent.click(screen.getByRole('img'))
    expect(onClose).toHaveBeenCalledTimes(3)
  })

  it('keeps the browser pinch-zoom and pan on the frame, and opens wide on a phone', () => {
    render(<ImageLightbox {...base} open onClose={vi.fn()} phoneWidth={900} />)
    const frame = document.querySelector('[data-slot="image-frame"]') as HTMLElement
    expect(frame.style.touchAction).toBe('pan-x pan-y pinch-zoom')
    expect(frame.className).toContain('overflow-auto')
    const img = screen.getByRole('img') as HTMLImageElement
    expect(img.style.getPropertyValue('--lightbox-phone-width')).toBe('900px')
  })

  it('draws no fade with reduced motion', () => {
    const real = window.matchMedia
    window.matchMedia = ((q: string) => ({
      matches: q.includes('reduce'),
      media: q,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      onchange: null,
      dispatchEvent: () => false,
    })) as typeof window.matchMedia
    try {
      render(<ImageLightbox {...base} open onClose={vi.fn()} />)
      expect(screen.getByRole('dialog').className).not.toContain('animate-')
    } finally {
      window.matchMedia = real
    }
  })

  it('keeps Tab and Shift+Tab inside: focus starts on Close, Shift+Tab from the first control lands on the last, Tab from the last wraps to the first', () => {
    render(<ImageLightbox {...base} open onClose={vi.fn()} />)
    const frame = document.querySelector('[data-slot="image-frame"]') as HTMLElement
    const close = screen.getByRole('button', { name: 'Close' })
    expect(document.activeElement).toBe(close)
    frame.focus()
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(close)
    fireEvent.keyDown(document, { key: 'Tab' })
    expect(document.activeElement).toBe(frame)
  })
})
