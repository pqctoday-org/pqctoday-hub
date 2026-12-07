// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Each worker's network buffer holds one packet; the worker clears its "ready" flag once it has copied
 * the packet out. IKE fragments (an ML-DSA IKE_AUTH is split into several) go out back to back, so a
 * packet must wait until the previous one was taken: none may be overwritten, and order is kept.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { StrongSwanEngine } from './bridge'

const RESPONDER_IP = 0x0200a8c0 // 192.168.0.2, network-LE as the worker reports it
const INITIATOR_IP = 0x0100a8c0

class FakeWorker {
  static instances: FakeWorker[] = []
  onmessage: ((e: { data: unknown }) => void) | null = null
  onerror: (() => void) | null = null
  onmessageerror: (() => void) | null = null
  posted: { type: string; payload?: Record<string, unknown> }[] = []
  constructor() {
    FakeWorker.instances.push(this)
  }
  postMessage(m: { type: string; payload?: Record<string, unknown> }) {
    this.posted.push(m)
  }
  terminate() {}
  emit(data: unknown) {
    this.onmessage?.({ data })
  }
}

/** What the engine's receive does: wait for READY, copy the packet out, clear the flag, wake the writer. */
function take(sab: SharedArrayBuffer): { bytes: number[]; hdr: number[] } | null {
  const hdr = new Int32Array(sab, 0, 6)
  if (Atomics.load(hdr, 0) !== 1) return null
  const len = Atomics.load(hdr, 1)
  const out = { bytes: Array.from(new Uint8Array(sab, 24, len)), hdr: Array.from(hdr.slice(1, 6)) }
  Atomics.store(hdr, 0, 0)
  Atomics.notify(hdr, 0, 1)
  return out
}

const settle = () => new Promise((r) => setTimeout(r, 5))

describe('packets to a worker wait for its one-packet buffer', () => {
  let engine: StrongSwanEngine
  beforeEach(() => {
    FakeWorker.instances = []
    vi.stubGlobal('Worker', FakeWorker)
    engine = new StrongSwanEngine()
  })
  afterEach(() => {
    engine.destroy()
    vi.unstubAllGlobals()
  })

  const netSabOf = (w: FakeWorker) =>
    w.posted.find((m) => m.payload && 'netSab' in m.payload)!.payload!.netSab as SharedArrayBuffer
  const responderSab = () => netSabOf(FakeWorker.instances[1])
  const initiatorSab = () => netSabOf(FakeWorker.instances[0])
  const start = () =>
    void engine
      .init({}, {}, undefined, false, 0, { phase: 'spawn-only', authMode: 'dual' })
      .catch(() => {})

  const toResponder = (bytes: number[], destPort = 4500) =>
    FakeWorker.instances[0].emit({
      type: 'PACKET_OUT',
      payload: {
        srcIp: INITIATOR_IP,
        srcPort: 500,
        destIp: RESPONDER_IP,
        destPort,
        data: new Uint8Array(bytes).buffer,
      },
    })
  const toInitiator = (bytes: number[]) =>
    FakeWorker.instances[1].emit({
      type: 'PACKET_OUT',
      payload: {
        srcIp: RESPONDER_IP,
        srcPort: 4500,
        destIp: INITIATOR_IP,
        destPort: 500,
        data: new Uint8Array(bytes).buffer,
      },
    })

  /** Reads `n` packets the way the worker would, letting the relay run between reads. */
  async function drain(sab: SharedArrayBuffer, n: number) {
    const got: { bytes: number[]; hdr: number[] }[] = []
    for (let i = 0; i < n; i++) {
      let p = take(sab)
      for (let t = 0; t < 200 && !p; t++) {
        await settle()
        p = take(sab)
      }
      expect(p, `packet ${i + 1} was not waiting in the buffer`).not.toBeNull()
      got.push(p!)
    }
    await settle()
    expect(take(sab), 'an extra packet appeared').toBeNull()
    return got
  }

  const fragments = [
    [1, 1, 1, 1],
    [2, 2, 2],
    [3, 3, 3, 3, 3],
  ]

  it('back-to-back fragments to a buffer not yet read are all delivered, in order, with their addresses', async () => {
    start()
    const sab = responderSab()
    fragments.forEach((f, i) => toResponder(f, 4500 + i)) // all three before the worker reads any
    const got = await drain(sab, fragments.length)
    expect(got.map((g) => g.bytes)).toEqual(fragments)
    got.forEach((g, i) =>
      expect(g.hdr).toEqual([fragments[i].length, INITIATOR_IP, 500, RESPONDER_IP, 4500 + i])
    )
  })

  it('the same holds for packets to the initiator', async () => {
    start()
    const sab = initiatorSab()
    fragments.forEach((f) => toInitiator(f))
    expect((await drain(sab, fragments.length)).map((g) => g.bytes)).toEqual(fragments)
  })

  it('without Atomics.waitAsync the relay polls and still loses nothing', async () => {
    const saved = Object.getOwnPropertyDescriptor(Atomics, 'waitAsync')
    delete (Atomics as unknown as { waitAsync?: unknown }).waitAsync
    try {
      start()
      const sab = responderSab()
      fragments.forEach((f) => toResponder(f))
      expect((await drain(sab, fragments.length)).map((g) => g.bytes)).toEqual(fragments)
    } finally {
      if (saved) Object.defineProperty(Atomics, 'waitAsync', saved)
    }
  })

  it('a late wake-up from an old session neither delivers its packets nor disturbs the new one', async () => {
    start()
    const oldSab = responderSab()
    toResponder([9, 9])
    toResponder([8, 8]) // waits behind the unread first packet
    engine.destroy()
    FakeWorker.instances = []
    start()
    const newSab = responderSab()
    toResponder([7])
    toResponder([6]) // waits behind [7], like the old session's [8, 8]

    expect(take(oldSab)?.bytes).toEqual([9, 9]) // the old worker reads late: its writer must stay quiet
    await settle()
    expect(take(oldSab)).toBeNull()
    expect((await drain(newSab, 2)).map((g) => g.bytes)).toEqual([[7], [6]])
  })

  it('tearing down wakes a wait still pending on the old buffer', async () => {
    start()
    const oldSab = responderSab()
    toResponder([1])
    toResponder([2]) // now waiting on the old buffer
    const notify = vi.spyOn(Atomics, 'notify')
    try {
      engine.destroy()
      expect(notify.mock.calls.some(([a]) => a.buffer === oldSab)).toBe(true)
    } finally {
      notify.mockRestore()
    }
  })

  it('if the flag changes between the check and the wait, the relay retries and loses nothing', async () => {
    const waitAsync = vi
      .spyOn(Atomics as unknown as { waitAsync: () => unknown }, 'waitAsync')
      .mockImplementationOnce(() => ({ async: false, value: 'not-equal' }))
    try {
      start()
      const sab = responderSab()
      fragments.forEach((f) => toResponder(f))
      expect((await drain(sab, fragments.length)).map((g) => g.bytes)).toEqual(fragments)
      expect(waitAsync).toHaveBeenCalled()
    } finally {
      waitAsync.mockRestore()
    }
  })
})
