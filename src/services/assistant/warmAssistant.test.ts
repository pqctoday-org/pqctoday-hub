// SPDX-License-Identifier: AGPL-3.0-only
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { answer, forgetAssistant, warmAssistant } from './adapter'
import { stubKnowledgeFetch } from './testSupport'

describe('Track 3: warmAssistant single-load deduplication and retry', () => {
  beforeEach(() => {
    forgetAssistant()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    forgetAssistant()
  })

  it('starts one load on warmAssistant(), shares it with an in-flight question, and allows retry after a failed load', async () => {
    // 1. First load fails -> warmAssistant returns false, failure is not cached
    let failAttempts = 0
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        failAttempts += 1
        throw new Error('simulated offline')
      })
    )
    expect(await warmAssistant()).toBe(false)
    expect(failAttempts).toBeGreaterThan(0)

    // 2. Retry succeeds -> stub real local knowledge files and count core fetches
    stubKnowledgeFetch()
    const realFetch = globalThis.fetch
    let coreFetchCount = 0
    let releaseCore!: () => void
    const coreGate = new Promise<void>((resolve) => {
      releaseCore = resolve
    })

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input)
        if (url.includes('knowledge-core.json')) {
          coreFetchCount += 1
          await coreGate
        }
        return realFetch(input, init)
      })
    )

    // Start warming and ask a question while warming is still in flight
    const warmPromise = warmAssistant()
    const askPromise = answer('What is ML-KEM?')

    // Let both calls reach the shared loader, then release the gate
    await Promise.resolve()
    releaseCore()

    const [warmed, res] = await Promise.all([warmPromise, askPromise])
    expect(warmed).toBe(true)
    expect(res.state).not.toBe('data-not-loaded')
    // Exactly one load of knowledge-core.json was started despite concurrent warm + ask
    expect(coreFetchCount).toBe(1)
  })
})
