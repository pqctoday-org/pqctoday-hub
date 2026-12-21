// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { applyFocusableScrollRegions } from './useFocusableScrollRegions'

function box(cls: string, inner: string, scrollWidth: number, clientWidth: number): HTMLElement {
  const el = document.createElement('div')
  el.className = cls
  el.innerHTML = inner
  Object.defineProperty(el, 'scrollWidth', { value: scrollWidth, configurable: true })
  Object.defineProperty(el, 'clientWidth', { value: clientWidth, configurable: true })
  Object.defineProperty(el, 'scrollHeight', { value: 10, configurable: true })
  Object.defineProperty(el, 'clientHeight', { value: 10, configurable: true })
  return el
}

describe('applyFocusableScrollRegions', () => {
  it('gives an overflowing box with no focusable content a tab stop, role and name', () => {
    const root = document.createElement('main')
    const el = box('overflow-x-auto', '<table><tr><td>x</td></tr></table>', 900, 300)
    root.appendChild(el)
    applyFocusableScrollRegions(root)
    expect(el.getAttribute('tabindex')).toBe('0')
    expect(el.getAttribute('role')).toBe('region')
    expect(el.getAttribute('aria-label')).toBe('Scrollable table')
  })

  it('keeps the list role of an overflowing list so its items stay inside a list', () => {
    const root = document.createElement('main')
    const el = document.createElement('ul')
    el.className = 'overflow-x-auto'
    el.innerHTML = '<li><span>a</span></li><li><span>b</span></li>'
    for (const [k, v] of [
      ['scrollWidth', 900],
      ['clientWidth', 300],
      ['scrollHeight', 10],
      ['clientHeight', 10],
    ] as const)
      Object.defineProperty(el, k, { value: v, configurable: true })
    root.appendChild(el)
    applyFocusableScrollRegions(root)
    expect(el.getAttribute('tabindex')).toBe('0')
    expect(el.hasAttribute('role')).toBe(false)
    expect(el.getAttribute('aria-label')).toBe('Scrollable content')
  })

  it('keeps generated landmark names distinct without replacing an authored name', () => {
    const root = document.createElement('main')
    const authored = box('overflow-x-auto', '<table></table>', 900, 300)
    authored.setAttribute('role', 'region')
    authored.setAttribute('aria-label', 'Scrollable table')
    const first = box('overflow-x-auto', '<table></table>', 900, 300)
    const second = box('overflow-x-auto', '<table></table>', 900, 300)
    root.append(authored, first, second)
    applyFocusableScrollRegions(root)
    expect(authored.getAttribute('aria-label')).toBe('Scrollable table')
    expect(first.getAttribute('aria-label')).toBe('Scrollable table 2')
    expect(second.getAttribute('aria-label')).toBe('Scrollable table 3')
    applyFocusableScrollRegions(root)
    expect(second.getAttribute('aria-label')).toBe('Scrollable table 3')
    Object.defineProperty(first, 'clientWidth', { value: 900 })
    applyFocusableScrollRegions(root)
    expect(first.hasAttribute('aria-label')).toBe(false)
    expect(second.getAttribute('aria-label')).toBe('Scrollable table 3')
  })

  it('leaves a box that fits, or that holds a focusable element, untouched', () => {
    const root = document.createElement('main')
    const fits = box('overflow-x-auto', '<table></table>', 300, 300)
    const hasButton = box('overflow-x-auto', '<button>go</button>', 900, 300)
    root.append(fits, hasButton)
    applyFocusableScrollRegions(root)
    expect(fits.hasAttribute('tabindex')).toBe(false)
    expect(hasButton.hasAttribute('tabindex')).toBe(false)
  })

  it('never overrides semantics a component set itself', () => {
    const root = document.createElement('main')
    const own = box('overflow-x-auto', '<span>x</span>', 900, 300)
    own.setAttribute('role', 'tablist')
    root.appendChild(own)
    applyFocusableScrollRegions(root)
    expect(own.getAttribute('role')).toBe('tablist')
    expect(own.hasAttribute('tabindex')).toBe(false)
  })

  it('preserves the implicit textbox role of an overflowing textarea', () => {
    const root = document.createElement('main')
    const textarea = document.createElement('textarea')
    textarea.className = 'overflow-auto'
    textarea.setAttribute('aria-label', 'Policy YAML source')
    Object.defineProperty(textarea, 'scrollHeight', { value: 500 })
    Object.defineProperty(textarea, 'clientHeight', { value: 100 })
    root.appendChild(textarea)
    applyFocusableScrollRegions(root)
    expect(textarea.hasAttribute('role')).toBe(false)
    expect(textarea.hasAttribute('tabindex')).toBe(false)
    expect(textarea.getAttribute('aria-label')).toBe('Policy YAML source')
  })

  it('cleans up its own old attributes on a native control without removing its name', () => {
    const root = document.createElement('main')
    const textarea = document.createElement('textarea')
    textarea.className = 'overflow-auto'
    textarea.setAttribute('data-scroll-region', 'auto')
    textarea.setAttribute('role', 'region')
    textarea.setAttribute('tabindex', '0')
    textarea.setAttribute('aria-label', 'Policy YAML source')
    Object.defineProperty(textarea, 'scrollHeight', { value: 500 })
    Object.defineProperty(textarea, 'clientHeight', { value: 100 })
    root.appendChild(textarea)
    applyFocusableScrollRegions(root)
    expect(textarea.hasAttribute('role')).toBe(false)
    expect(textarea.hasAttribute('data-scroll-region')).toBe(false)
    expect(textarea.getAttribute('aria-label')).toBe('Policy YAML source')
  })

  it('removes what it added once the box no longer overflows', () => {
    const root = document.createElement('main')
    const el = box('overflow-x-auto', '<span>x</span>', 900, 300)
    root.appendChild(el)
    applyFocusableScrollRegions(root)
    expect(el.getAttribute('tabindex')).toBe('0')
    Object.defineProperty(el, 'clientWidth', { value: 900, configurable: true })
    applyFocusableScrollRegions(root)
    expect(el.hasAttribute('tabindex')).toBe(false)
    expect(el.hasAttribute('role')).toBe(false)
    expect(el.hasAttribute('aria-label')).toBe(false)
  })
})
