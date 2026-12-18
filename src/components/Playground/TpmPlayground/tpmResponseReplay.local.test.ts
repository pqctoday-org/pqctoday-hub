// SPDX-License-Identifier: AGPL-3.0-only
//
// Layout re-verification of the captured TPM responses against the Rust engine
// that ships now. The responses in __fixtures__/response-captures.json were
// captured with the files named in provenance.files; they are not re-captured
// here. This test replays the captured requests on the unchanged TPM wasm (with the
// real ML-KEM / ML-DSA bridge on the shipped Rust engine) and asserts that each
// returns the captured response code and the captured response length.
//
// Not replayed: TPM2_VerifyDigestSignature (its request embeds the captured
// signature) and TPM2_NV_ReadPublic (needs the V2.7 provisioning of the NV index).
//
// Venue: `*.local.test.ts` — local gate only.
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import captures from './__fixtures__/response-captures.json'
import { registerPqcBridge } from '@/wasm/pqcCryptoBridge'

const WASM_DIR = join(process.cwd(), 'public', 'wasm')
const NOT_REPLAYED = new Set(['TPM2_VerifyDigestSignature', 'TPM2_NV_ReadPublic'])

interface TpmModule {
  cwrap: (name: string, ret: string | null, args: string[]) => (...a: unknown[]) => number
  HEAPU8: Uint8Array
  _malloc: (n: number) => number
  _free: (p: number) => void
}

describe('captured TPM request layouts, re-verified on the shipped Rust engine', () => {
  let exec: (cmd: Uint8Array) => Uint8Array

  beforeAll(async () => {
    const src = readFileSync(join(WASM_DIR, 'pqctpm.js'), 'utf-8')
    const m: { exports: unknown } = { exports: {} }
    const req = createRequire(`file://${join(process.cwd(), 'package.json')}`)
    new Function('module', 'exports', 'require', '__dirname', '__filename', src)(
      m,
      m.exports,
      req,
      WASM_DIR,
      join(WASM_DIR, 'pqctpm.js')
    )
    const mod = await (
      m.exports as (cfg: {
        locateFile: (p: string) => string
        print: () => void
        printErr: () => void
      }) => Promise<TpmModule>
    )({
      locateFile: (p) => (p.endsWith('.wasm') ? join(WASM_DIR, 'pqctpm.wasm') : p),
      print: () => {},
      printErr: () => {},
    })
    expect(mod.cwrap('tpm_wasm_startup', 'number', ['string'])('')).toBe(0)
    await registerPqcBridge(mod as unknown as Parameters<typeof registerPqcBridge>[0])
    const proc = mod.cwrap('tpm_wasm_process', 'number', ['number', 'number', 'number', 'number'])
    exec = (cmd) => {
      const i = mod._malloc(cmd.length)
      mod.HEAPU8.set(cmd, i)
      const o = mod._malloc(16384)
      const n = proc(i, cmd.length, o, 16384)
      const out = new Uint8Array(mod.HEAPU8.buffer, o, n).slice()
      mod._free(i)
      mod._free(o)
      return out
    }
  }, 120_000)

  it('runs on the Rust engine recorded as re-verified', () => {
    const sha = createHash('sha256')
      .update(readFileSync(join(WASM_DIR, 'rust', 'softhsmrustv3_bg.wasm')))
      .digest('hex')
    expect([
      captures.provenance.files['public/wasm/rust/softhsmrustv3_bg.wasm'],
      captures.provenance.layoutsReverified.rustEngineSha256,
    ]).toContain(sha)
  })

  it('returns the captured response code and length for every replayable request, in capture order', () => {
    const replayed: string[] = []
    for (const r of captures.records) {
      if (NOT_REPLAYED.has(r.name)) continue
      const resp = exec(Uint8Array.from(Buffer.from(r.request, 'hex')))
      const rc = new DataView(resp.buffer, resp.byteOffset).getUint32(6)
      expect({ name: r.name, algorithm: r.algorithm, rc, length: resp.length }).toEqual({
        name: r.name,
        algorithm: r.algorithm,
        rc: r.rc,
        length: r.response.length / 2,
      })
      replayed.push(`${r.name} ${r.algorithm}`)
    }
    expect(replayed).toHaveLength(captures.records.length - NOT_REPLAYED.size)
  })
})
