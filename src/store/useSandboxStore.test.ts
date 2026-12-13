// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import {
  useSandboxStore,
  isSandboxAvailable,
  isLocalSandboxUrl,
  setLocalSandboxOptIn,
  filterToolsBySandboxAvailability,
  type SandboxStatus,
} from './useSandboxStore'
import { WORKSHOP_TOOLS, CATEGORIES } from '@/components/Playground/workshopRegistry'

describe('useSandboxStore', () => {
  const originalFetch = global.fetch

  beforeEach(() => {
    setLocalSandboxOptIn(false)
    useSandboxStore.setState({
      status: 'idle',
      lastChecked: null,
      error: null,
      baseUrl: 'http://localhost:4000',
      localSandboxEnabled: false,
    })
  })

  afterEach(() => {
    setLocalSandboxOptIn(false)
    global.fetch = originalFetch
    vi.restoreAllMocks()
  })

  it('skips background localhost probes with 0 fetch calls until explicitly opted in', async () => {
    const fetchMock = vi.fn()
    global.fetch = fetchMock
    const result = await useSandboxStore.getState().probe({ background: true })
    expect(result).toBe('offline')
    expect(fetchMock).not.toHaveBeenCalled()
    expect(isLocalSandboxUrl('http://localhost:4000')).toBe(true)
    expect(isLocalSandboxUrl('http://127.0.0.1:4000')).toBe(true)
    expect(isLocalSandboxUrl('https://sandbox.pqctoday.com')).toBe(false)
  })

  it('marks status online when /api/status responds', async () => {
    global.fetch = vi.fn().mockResolvedValue(new Response(null, { status: 200 }))
    const result = await useSandboxStore.getState().probe()
    expect(result).toBe('online')
    expect(useSandboxStore.getState().status).toBe('online')
    expect(useSandboxStore.getState().lastChecked).not.toBeNull()
  })

  it('marks status offline when /api/status responds non-2xx (upstream down)', async () => {
    global.fetch = vi.fn().mockResolvedValue(new Response(null, { status: 503 }))
    const result = await useSandboxStore.getState().probe()
    expect(result).toBe('offline')
    expect(useSandboxStore.getState().status).toBe('offline')
    expect(useSandboxStore.getState().error).toMatch(/503/)
  })

  it('cancels the unread response body so the request does not stay pending', async () => {
    const res = new Response('{"status":"ok"}', { status: 200 })
    const cancel = vi.spyOn(res.body!, 'cancel')
    global.fetch = vi.fn().mockResolvedValue(res)
    expect(await useSandboxStore.getState().probe()).toBe('online')
    expect(cancel).toHaveBeenCalledTimes(1)
  })

  it('cancels the body of a non-2xx answer too', async () => {
    const res = new Response('{"error":"upstream down"}', { status: 503 })
    const cancel = vi.spyOn(res.body!, 'cancel')
    global.fetch = vi.fn().mockResolvedValue(res)
    expect(await useSandboxStore.getState().probe()).toBe('offline')
    expect(cancel).toHaveBeenCalledTimes(1)
  })

  it('marks status offline when fetch rejects', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('ECONNREFUSED'))
    const result = await useSandboxStore.getState().probe()
    expect(result).toBe('offline')
    expect(useSandboxStore.getState().status).toBe('offline')
    expect(useSandboxStore.getState().error).toMatch(/ECONNREFUSED|aborted/i)
  })

  it('isSandboxAvailable only returns true for online status', () => {
    expect(isSandboxAvailable('online')).toBe(true)
    expect(isSandboxAvailable('offline')).toBe(false)
    expect(isSandboxAvailable('checking')).toBe(false)
    expect(isSandboxAvailable('idle')).toBe(false)
  })
})

describe('sandbox catalog gating — invariants against the real registry', () => {
  const NON_ONLINE: SandboxStatus[] = ['idle', 'checking', 'offline']

  it('precondition: registry contains sandbox-facet tools, all homed in real domain categories', () => {
    expect(WORKSHOP_TOOLS.some((t) => t.sandbox)).toBe(true)
    // 'Sandbox' is no longer a category — every sandbox tool lives in a real domain.
    expect(CATEGORIES).not.toContain('Sandbox')
    for (const t of WORKSHOP_TOOLS.filter((x) => x.sandbox)) {
      expect(CATEGORIES).toContain(t.category)
    }
  })

  it.each(NON_ONLINE)(
    'filterToolsBySandboxAvailability strips every sandbox tool when status=%s',
    (status) => {
      const filtered = filterToolsBySandboxAvailability(WORKSHOP_TOOLS, status)
      expect(filtered.some((t) => t.sandbox)).toBe(false)
      expect(filtered.length).toBeLessThan(WORKSHOP_TOOLS.length)
    }
  )

  it('filterToolsBySandboxAvailability returns the full catalog when online', () => {
    const filtered = filterToolsBySandboxAvailability(WORKSHOP_TOOLS, 'online')
    expect(filtered).toEqual(WORKSHOP_TOOLS)
  })
})
