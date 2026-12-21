// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import {
  findOriginalHeading,
  findReplacedHeadings,
  foldElement,
  isHeadingLine,
} from './sectionHeading'

const SECTIONS = '[data-section-id], section[id]'
const page = (html: string) => {
  const root = document.createElement('div')
  root.innerHTML = html
  return root
}
const $ = (root: HTMLElement, sel: string) => root.querySelector<HTMLElement>(sel)!

describe('lesson section heading', () => {
  it('folds the wrapper when the section id sits on the heading line', () => {
    const root = page(
      '<section><div data-section-id="a"><div><svg></svg></div><h2>Key Concepts</h2></div><div><p>Body text.</p></div></section>'
    )
    const line = $(root, '[data-section-id]')
    expect(isHeadingLine(line)).toBe(true)
    const fold = foldElement(root, line, SECTIONS)
    expect(fold.tagName).toBe('SECTION')
    expect(findOriginalHeading(fold, 'Key Concepts')).toBe(line)
  })

  it('keeps the tracked element when the wrapper holds another section', () => {
    const root = page(
      '<div><div data-section-id="a"><h2>One</h2></div><p>x</p><div data-section-id="b"><h2>Two</h2></div></div>'
    )
    const line = $(root, '[data-section-id="a"]')
    expect(foldElement(root, line, SECTIONS)).toBe(line)
  })

  it('keeps a section that has a body of its own', () => {
    const root = page('<section><div data-section-id="a"><h2>One</h2><p>Body.</p></div></section>')
    const el = $(root, '[data-section-id]')
    expect(foldElement(root, el, SECTIONS)).toBe(el)
  })

  it('finds a heading line inside a box when it repeats the header title', () => {
    const root = page(
      '<section data-section-id="a"><div class="card"><div id="line"><svg></svg><h2>2. The Landscape</h2></div><p>Body.</p></div></section>'
    )
    expect(findOriginalHeading($(root, 'section'), 'The Landscape')).toBe($(root, '#line'))
  })

  it('takes only the heading when text shares its column', () => {
    const root = page(
      '<section data-section-id="a"><div><svg></svg><div><h2>For the Architect</h2><p>Quote.</p></div></div></section>'
    )
    expect(findOriginalHeading($(root, 'section'), 'For the Architect')).toBe($(root, 'h2'))
  })

  it('replaces a second heading that repeats the title further down', () => {
    const root = page(
      '<section data-section-id="a"><h2 id="one">The State Problem</h2><div><h2 id="two">The State Problem</h2><p>Body.</p><h2>Another part</h2></div></section>'
    )
    expect(findReplacedHeadings($(root, 'section'), 'The State Problem').map((h) => h.id)).toEqual([
      'one',
      'two',
    ])
  })

  it('leaves a deeper heading with a different title alone', () => {
    const root = page(
      '<section data-section-id="a"><div><div><h2>Something else</h2></div><p>Body.</p></div></section>'
    )
    expect(findOriginalHeading($(root, 'section'), 'Key Frameworks')).toBeNull()
  })
})
