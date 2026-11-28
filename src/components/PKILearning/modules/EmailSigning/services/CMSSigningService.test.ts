// SPDX-License-Identifier: AGPL-3.0-only
import { afterEach, expect, it, vi } from 'vitest'
import { CMSSigningService } from './CMSSigningService'

class SigningWorker extends EventTarget {
  static instances: SigningWorker[] = []
  onerror: ((event: ErrorEvent) => void) | null = null
  postMessage = vi.fn()
  terminate = vi.fn()

  constructor() {
    super()
    SigningWorker.instances.push(this)
  }

  message(data: Record<string, unknown>) {
    this.dispatchEvent(new MessageEvent('message', { data }))
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
  SigningWorker.instances = []
})

it('rejects every pending operation after a worker crash and serves a retry with a fresh worker', async () => {
  vi.stubGlobal('Worker', SigningWorker)
  const service = new CMSSigningService()
  const first = SigningWorker.instances[0]
  first.message({ type: 'READY' })
  const calls = [service.initProvider(), service.initProvider()]
  await vi.waitFor(() => expect(first.postMessage).toHaveBeenCalledTimes(2))
  const results = Promise.allSettled(calls)
  first.onerror?.(new ErrorEvent('error', { message: 'Signing worker stopped' }))
  expect((await results).map((result) => result.status)).toEqual(['rejected', 'rejected'])
  expect(first.terminate).toHaveBeenCalledOnce()

  const retry = service.initProvider()
  const second = SigningWorker.instances[1]
  second.message({ type: 'READY' })
  await vi.waitFor(() => expect(second.postMessage).toHaveBeenCalledOnce())
  const { requestId } = second.postMessage.mock.calls[0][0]
  second.message({ type: 'INIT_DONE', requestId, status: 'ready' })
  await expect(retry).resolves.toMatchObject({ status: 'ready' })
  service.dispose()
})

it('reports a worker crash before readiness and restarts on a later request', async () => {
  vi.stubGlobal('Worker', SigningWorker)
  const service = new CMSSigningService()
  const started = service.waitReady()
  SigningWorker.instances[0].onerror?.(new ErrorEvent('error', { message: 'Could not start' }))
  await expect(started).rejects.toThrow('Could not start')
  const retry = service.waitReady()
  SigningWorker.instances[1].message({ type: 'READY' })
  await expect(retry).resolves.toBeUndefined()
  service.dispose()
})
