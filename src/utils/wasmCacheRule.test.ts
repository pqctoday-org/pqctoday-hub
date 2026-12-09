// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { isContentHashedWasm } from './wasmCacheRule'

const u = (path: string) => new URL(path, 'https://www.pqctoday.com')

describe('isContentHashedWasm', () => {
  it.each([
    '/assets/softhsmrustv3_bg-Bx8k2LmQ.wasm',
    '/assets/pqctoday_kmip_wasm_bg-a1B2c3D4.wasm',
    '/wasm/lms/lms.03281779ef438cfbe69583344285ff846bb728f538c56967745fbc539e09fc4e.wasm',
  ])('serves %s cache-first: the name identifies the bytes', (path) => {
    expect(isContentHashedWasm(u(path))).toBe(true)
  })

  it.each([
    '/wasm/openssl.wasm',
    '/wasm/strongswan.wasm',
    '/wasm/openssh-server.wasm',
    '/wasm/lms.wasm',
    '/wasm/entropy90b/ea_iid.wasm',
    '/wasm/softhsm.wasm?v=1a2b3c4d',
    '/wasm/pqctpm.wasm?v=20260724-v185-errata-fix',
    '/pyodide/pyodide.asm.wasm',
    // A short hex run is a version-like word, not a digest.
    '/wasm/engine.deadbeef.wasm',
  ])('sends %s network first: a fixed name or a hand-set version', (path) => {
    expect(isContentHashedWasm(u(path))).toBe(false)
  })
})
