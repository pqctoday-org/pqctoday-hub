// SPDX-License-Identifier: AGPL-3.0-only
// A kind of route with no line color is on the Globe's list but cannot be seen on the map.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { shownWorldRoutes } from '@/data/worldSourcesData'

const page = readFileSync('public/world/globe.html', 'utf8')
const css = page.slice(0, page.indexOf('id="world-data"'))
const darkNames = [...css.matchAll(/:root\.dark\{([^}]*)\}/g)].map((rule) => rule[1]).join(';')

describe('the lines of routes on the Globe page', () => {
  it.each([...new Set(shownWorldRoutes.map((route) => route.layer))])(
    '%s has a color in the light and the dark theme',
    (kind) => {
      const parts = css.split(`.route-shape.${kind}{`)
      const strokeIn = (dark: boolean) =>
        parts
          .slice(1)
          .filter((_, i) => parts.at(i)?.endsWith(':root.dark ') === dark)
          .map((rule) => rule.split('}')[0].match(/(?:^|;)stroke:([^;]+)/)?.[1])
          .find(Boolean)
      const light = strokeIn(false)
      const dark = strokeIn(true)
      expect(light).toBeTruthy()
      const name = light?.match(/var\((--[\w-]+)\)/)?.[1]
      expect(dark || (name && darkNames.includes(`${name}:`))).toBeTruthy()
    }
  )
})
