// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { ARCHETYPE_SLOTS } from '@/components/grammar'
import { WORKSHOP_TOOLS } from '../workshopRegistry'
import {
  PLAYGROUND_ROUTE_META,
  SANDBOX_COUNTERPART,
  playgroundToolMeta,
  routeKeyOfTool,
} from './toolMeta'

describe('Playground route facts', () => {
  const sandbox = WORKSHOP_TOOLS.filter((t) => t.sandbox)
  const routeKeys = [...Object.keys(PLAYGROUND_ROUTE_META), ...sandbox.map((t) => t.id)]

  it('covers all 61 routes under /playground', () => {
    expect(new Set(routeKeys).size).toBe(61)
  })

  it('has the archetype counts of the handoff (11, 13, 3, 3, 2, 5 and 24)', () => {
    const count = (a: string) =>
      routeKeys.filter((k) => playgroundToolMeta(k)?.archetype === a).length
    expect(count('cryptoLab')).toBe(11)
    expect(count('guidedFlow')).toBe(13)
    expect(count('protocolSimulator')).toBe(3)
    expect(count('randomnessAnalyser')).toBe(3)
    expect(count('calculator')).toBe(2)
    expect(count('fullPlayground')).toBe(5)
    expect(count('sandboxScenario')).toBe(24)
  })

  it('knows every registry tool and no extra browser tool', () => {
    for (const t of WORKSHOP_TOOLS)
      expect(playgroundToolMeta(routeKeyOfTool(t.id)), t.id).not.toBeNull()
    const browser = new Set(
      WORKSHOP_TOOLS.filter((t) => !t.sandbox).map((t) => routeKeyOfTool(t.id))
    )
    for (const key of Object.keys(PLAYGROUND_ROUTE_META)) {
      if (['interactive', 'hsm', 'docker'].includes(key)) continue
      expect(browser.has(key), key).toBe(true)
    }
  })

  it('maps sandbox counterparts only to valid browser tools and valid sandbox scenarios', () => {
    const sandboxIds = new Set(sandbox.map((t) => t.id))
    for (const [sbxId, target] of Object.entries(SANDBOX_COUNTERPART)) {
      expect(sandboxIds.has(sbxId), sbxId).toBe(true)
      expect(PLAYGROUND_ROUTE_META[target], target).toBeDefined()
    }
  })

  it('gives every route exactly one How-it-runs word', () => {
    for (const k of routeKeys) expect(playgroundToolMeta(k)?.howItRuns, k).toBeTruthy()
    for (const t of sandbox) expect(playgroundToolMeta(t.id)?.howItRuns).toBe('Sandbox only')
  })

  it('uses the slots each archetype names', () => {
    expect(ARCHETYPE_SLOTS.sandboxScenario).toEqual(['T1', 'B', 'T2', 'T11'])
    expect(ARCHETYPE_SLOTS.calculator).toContain('T12')
    expect(ARCHETYPE_SLOTS.fullPlayground).not.toContain('T10')
  })
})
