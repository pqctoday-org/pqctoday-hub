// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import type { ReactNode } from 'react'
import {
  ToolSessionProvider,
  ToolSessionStore,
  useToolOperation,
  useToolSessionState,
} from './toolSession'
import { buildToolRunManifest, pkcs11CallCases } from './toolRunRecord'

const wrap =
  (store: ToolSessionStore) =>
  ({ children }: { children: ReactNode }) => (
    <ToolSessionProvider value={store}>{children}</ToolSessionProvider>
  )

describe('tool session', () => {
  it('records an operation with its outcome', async () => {
    const store = new ToolSessionStore()
    const { result } = renderHook(() => ({ run: useToolOperation(), s: useToolSessionState() }), {
      wrapper: wrap(store),
    })
    await act(async () => {
      await result.current.run('Generate key pair', () => 1)
    })
    await act(async () => {
      await result.current.run('Sign', () => Promise.reject(new Error('x'))).catch(() => {})
    })
    const ops = result.current.s.operations
    expect(ops.map((o) => [o.label, o.status])).toEqual([
      ['Generate key pair', 'ok'],
      ['Sign', 'fail'],
    ])
  })

  it('does nothing outside a frame', async () => {
    const { result } = renderHook(() => useToolOperation())
    await expect(result.current('Sign', () => 7)).resolves.toBe(7)
  })

  it('builds a run record from the operations and the PKCS#11 calls', () => {
    const store = new ToolSessionStore()
    store.recordOperation({ label: 'Generate key pair', status: 'ok', durationMs: 4 })
    store.publishHsm('a', {
      log: [
        {
          id: 1,
          timestamp: '',
          fn: 'C_Sign',
          args: '',
          rvHex: '0x0',
          rvName: 'CKR_OK',
          ms: 1,
          ok: true,
        },
        {
          id: 2,
          timestamp: '',
          fn: 'C_Sign',
          args: '',
          rvHex: '0x0',
          rvName: 'CKR_OK',
          ms: 1,
          ok: true,
        },
      ],
      keys: [],
      phase: 'session_open',
      engine: 'rust',
      error: null,
    })
    const state = store.getState()
    expect(pkcs11CallCases(state.hsm)).toEqual([
      { id: 'PKCS#11 C_Sign', actual: '2 calls', pass: true },
    ])
    const m = buildToolRunManifest({
      toolId: 'slh-dsa',
      title: 'SLH-DSA Sign & Verify',
      howItRuns: 'Real cryptography',
      state,
      urlState: { alg: 'sha2-128s', step: '2' },
      startedAt: new Date('2026-11-26T10:00:00Z'),
      finishedAt: new Date('2026-11-26T10:00:05Z'),
    })
    expect(m.tool.id).toBe('slh-dsa')
    expect(m.inputs).toEqual({ alg: 'sha2-128s', step: '2' })
    expect(m.cases.map((c) => c.id)).toEqual(['Generate key pair', 'PKCS#11 C_Sign'])
    expect(m.limitations.length).toBeGreaterThan(0)
    expect(m.summary).toEqual({ passed: 2, failed: 0 })
  })
})
