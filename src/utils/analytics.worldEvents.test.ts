// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'

// The World, AI and Quantum events, against the real react-ga4 with only window.gtag watched.
type GtagCall = [command: string, name?: string, params?: Record<string, unknown>]

describe('World, AI and Quantum events', () => {
  let calls: GtagCall[]

  const load = async (hostname = 'example.com') => {
    Object.defineProperty(window, 'location', {
      value: { hostname, origin: `https://${hostname}`, pathname: '/world', search: '' },
      writable: true,
      configurable: true,
    })
    vi.resetModules()
    const analytics = await import('./analytics')
    const ga = (await import('react-ga4')).default
    Object.assign(ga as unknown as Record<string, unknown>, {
      isInitialized: false,
      _hasLoadedGA: false,
    })
    analytics.initGA()
    calls.length = 0
    return analytics
  }

  const events = () => calls.filter((c) => c[0] === 'event').map((c) => [c[1], c[2]])

  beforeEach(() => {
    calls = []
    vi.stubEnv('VITE_GA_MEASUREMENT_ID', 'G-TEST')
    ;(window as unknown as { dataLayer: unknown }).dataLayer = {
      push: (args: ArrayLike<unknown>) => calls.push(Array.from(args) as GtagCall),
    }
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('each opening carries its id as a parameter', async () => {
    const m = await load()
    m.logWorldBuildingOpened('pqc-today')
    m.logWorldRoomOpened('control-air-traffic')
    m.logWorldStoryOpened('power')
    m.logWorldGlobeSiteOpened('ai-aist-kashiwa-japan', 'ai')
    m.logSourceOpened('AI', 'NIST-AI-100-2', 'Report')
    m.logSourceOpened('Quantum', 'FIPS 203', 'Standard')

    expect(events()).toEqual([
      ['Building Open', expect.objectContaining({ building_id: 'pqc-today' })],
      ['Room Open', expect.objectContaining({ room_id: 'control-air-traffic' })],
      ['Story Open', expect.objectContaining({ story_id: 'power' })],
      [
        'Globe Site Open',
        expect.objectContaining({ site_id: 'ai-aist-kashiwa-japan', site_layer: 'ai' }),
      ],
      [
        'Source Open',
        expect.objectContaining({
          event_category: 'AI',
          reference_id: 'NIST-AI-100-2',
          reference_kind: 'Report',
        }),
      ],
      [
        'Source Open',
        expect.objectContaining({ event_category: 'Quantum', reference_id: 'FIPS 203' }),
      ],
    ])
  })

  it('sends nothing on localhost', async () => {
    const m = await load('localhost')
    m.logWorldBuildingOpened('pqc-today')
    m.logSourceOpened('AI', 'x', 'Report')
    expect(calls).toEqual([])
  })
})
