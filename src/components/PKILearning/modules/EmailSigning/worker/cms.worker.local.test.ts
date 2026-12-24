// @vitest-environment node
// SPDX-License-Identifier: AGPL-3.0-only
// The worker's real command lines, captured from a stand-in OpenSSL module.
// No cryptography runs here.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

const calls: string[][] = []
const posted: { type: string; requestId?: string; error?: string }[] = []
let handler: (e: { data: unknown }) => void

function fakeModule() {
  const files = new Map<string, Uint8Array>()
  return {
    FS: {
      mkdir: () => {},
      writeFile: (path: string, data: Uint8Array) => void files.set(path, data),
      readFile: (path: string) => files.get(path) ?? new Uint8Array(),
      unlink: (path: string) => void files.delete(path),
      stat: (path: string) => {
        if (!files.has(path)) throw new Error('missing')
      },
      readdir: () => [],
    },
    callMain: (args: string[]) => {
      calls.push(args)
      const out = args.indexOf('-out')
      if (out >= 0) files.set(args[out + 1], new Uint8Array([1]))
      return 0
    },
  }
}

async function send(message: Record<string, unknown>) {
  const requestId = String(posted.length) + String(calls.length)
  handler({ data: { ...message, requestId } })
  await vi.waitFor(() => expect(posted.some((p) => p.requestId === requestId)).toBe(true))
  const reply = posted.find((p) => p.requestId === requestId)!
  expect(reply.error).toBeUndefined()
  return calls.at(-1)!
}
const after = (argv: string[], flag: string) => argv[argv.indexOf(flag) + 1]

beforeAll(async () => {
  vi.stubGlobal('self', {
    addEventListener: (_type: string, fn: typeof handler) => (handler = fn),
    postMessage: (message: (typeof posted)[number]) => posted.push(message),
  })
  vi.stubGlobal('importScripts', () => {})
  vi.stubGlobal('createOpenSSLModule', async () => fakeModule())
  await import('./cms.worker')
  for (const [keyId, alg] of [
    ['alice-pq', 'ML-DSA-65'],
    ['alice-cl', 'RSA-PSS'],
    ['bob', 'ML-KEM-768'],
  ]) {
    await send({ type: 'CMS_GENKEY', alg, keyId })
    await send({ type: 'CMS_MKCERT', keyId, certId: keyId, subject: '/CN=Fictional' })
  }
})
afterAll(() => vi.unstubAllGlobals())

describe('cms worker command lines', () => {
  it.each(['sha256', 'sha512'])('signs with the requested digest %s', async (digest) => {
    const argv = await send({
      type: 'CMS_SIGN',
      keyId: 'alice-pq',
      certId: 'alice-pq',
      payload: new Uint8Array([1]),
      alg: 'ML-DSA-65',
      digest,
    })
    expect(after(argv, '-md')).toBe(digest)
  })

  it('dual-signs with one digest and matching RSA-PSS parameters', async () => {
    const argv = await send({
      type: 'CMS_DUAL_SIGN',
      payload: new Uint8Array([1]),
      pqKeyId: 'alice-pq',
      pqCertId: 'alice-pq',
      classicalKeyId: 'alice-cl',
      classicalCertId: 'alice-cl',
      digest: 'sha512',
    })
    expect(after(argv, '-md')).toBe('sha512')
    expect(argv).toContain('rsa_mgf1_md:sha512')
    expect(argv).toContain('rsa_pss_saltlen:64')
  })

  it('adds AES-256 key wrap only when asked', async () => {
    const base = {
      type: 'CMS_ENCRYPT',
      recipientCertId: 'bob',
      payload: new Uint8Array([1]),
      cipher: 'aes-128-gcm',
    }
    expect(await send({ ...base, keyWrap: 'aes256' })).toContain('-aes256-wrap')
    expect(await send(base)).not.toContain('-aes256-wrap')
  })
})
