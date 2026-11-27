// SPDX-License-Identifier: AGPL-3.0-only
// Every grammar component, in every story, in light and dark: it renders, it has no accessibility
// structure violations (axe, colour contrast excluded because jsdom has no layout; contrast is
// measured from the tokens in styles/grammarTokens.test.ts), and every exported component has a story.
import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import axe from 'axe-core'
import * as grammar from './index'
import { GRAMMAR_STORIES } from './grammarStories'

const THEMES = ['light', 'dark'] as const

describe.each(THEMES)('grammar stories (%s)', (theme) => {
  it.each(GRAMMAR_STORIES.map((s) => [s.id, s] as const))(
    '%s renders with no accessibility violations',
    async (_id, story) => {
      document.documentElement.classList.toggle('dark', theme === 'dark')
      const { container, unmount } = render(
        <div className={theme === 'dark' ? 'dark' : ''}>{story.render()}</div>
      )
      expect(container.firstElementChild).not.toBeEmptyDOMElement()
      const result = await axe.run(container, {
        rules: {
          'color-contrast': { enabled: false },
          region: { enabled: false },
          'page-has-heading-one': { enabled: false },
        },
      })
      expect(
        result.violations.map(
          (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`
        )
      ).toEqual([])
      unmount()
      document.documentElement.classList.remove('dark')
    }
  )
})

describe('story coverage', () => {
  it('has a story for every exported component', () => {
    const covered = new Set(GRAMMAR_STORIES.flatMap((s) => s.covers))
    const isComponent = (v: unknown) =>
      typeof v === 'function' || (typeof v === 'object' && v !== null && '$$typeof' in v)
    const components = Object.entries(grammar)
      .filter(([name, v]) => /^[A-Z]/.test(name) && !/^[A-Z0-9_]+$/.test(name) && isComponent(v))
      .map(([name]) => name)
    expect(components.filter((c) => !covered.has(c))).toEqual([])
    for (const name of covered) expect(Object.keys(grammar), name).toContain(name)
  })
})
