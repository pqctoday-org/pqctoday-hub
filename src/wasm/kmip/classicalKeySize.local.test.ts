// SPDX-License-Identifier: AGPL-3.0-only
//
// A classical key made in the KMIP playground must have the size its label says.
// Measures the key the real engine holds (RSA modulus or signature bytes), never
// the stored record alone: an RSA-3072 policy default used to make an RSA-2048
// key, and an ECDSA request that named P-384 only by curve made a P-256 key.
//
// Venue: `*.local.test.ts`, like the other suites that boot the wasm engine.
/* eslint-disable security/detect-non-literal-fs-filename -- reads fixed repo files */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { KmipEngine } from './kmipEngine'
import { CodepointTable } from './ttlv/codepointTable'
import { runOp } from './ttlv/runner'
import { find, leaf, struct, type KmipNode } from './ttlv/nodes'

const PUBLIC = join(__dirname, '../../../public')
const policy = (file: string) => readFileSync(join(PUBLIC, 'kmip-policies', file), 'utf8')

const EVERYTHING_ALLOWED = `
schema_version: 1
metadata: { name: open, description: open, authority: test, effective: "always" }
rules: []
`

describe('classical key sizes (real wasm engine)', () => {
  let engine: KmipEngine
  let table: CodepointTable

  beforeAll(async () => {
    engine = await KmipEngine.boot()
    table = CodepointTable.fromSpec(
      JSON.parse(readFileSync(join(PUBLIC, 'kmip-corpus/tags-enums.json'), 'utf8'))
    )
  })

  const create = (usage: string, ...attributes: KmipNode[]) => {
    const res = runOp(engine, table, 'CreateKeyPair', [
      struct('CommonAttributes', ...attributes, leaf('CryptographicUsageMask', 'Integer', usage)),
    ])
    const uid = (tag: string) => String(find(res.namedResponseTree, tag)?.value ?? '')
    return {
      ok: res.ok,
      priv: uid('PrivateKeyUniqueIdentifier'),
      pub: uid('PublicKeyUniqueIdentifier'),
    }
  }
  const recordedLength = (uid: string) => engine.listObjects().find((o) => o.uid === uid)?.length
  const ecdsa = leaf('CryptographicAlgorithm', 'Enumeration', 'ECDSA')
  const length = (bits: number) => leaf('CryptographicLength', 'Integer', bits)
  const curve = (name: string) =>
    struct('CryptographicDomainParameters', leaf('RecommendedCurve', 'Enumeration', name))

  const signatureBytes = (priv: string) => {
    expect(engine.runOp({ op: 'Activate', uid: priv }).ok).toBe(true)
    const signed = engine.runOp({ op: 'Sign', uid: priv, text: 'size check' })
    expect(signed.ok).toBe(true)
    return String(signed.summary.signatureHex).length / 2
  }

  it.each([
    ['P-256', 256, 64],
    ['P-384', 384, 96],
    ['P-521', 521, 132],
  ])('ECDSA %s is the same key by curve, by length or by both', (name, bits, signature) => {
    engine.loadPolicy(EVERYTHING_ALLOWED)
    for (const size of [[curve(name)], [length(bits)], [length(bits), curve(name)]]) {
      const key = create('Sign Verify', ecdsa, ...size)
      expect(key.ok).toBe(true)
      expect(signatureBytes(key.priv)).toBe(signature)
      expect(recordedLength(key.priv)).toBe(bits)
    }
  })

  it('refuses a length that contradicts the curve', () => {
    engine.loadPolicy(EVERYTHING_ALLOWED)
    expect(create('Sign Verify', ecdsa, length(256), curve('P-384')).ok).toBe(false)
  })

  it.each(['classical.yaml', 'classical-encryption.yaml'])(
    'the RSA-3072 default of %s makes a 3,072-bit key',
    (file) => {
      expect(engine.loadPolicy(policy(file)).ok).toBe(true)
      const key = create('Encrypt Decrypt')
      expect(key.ok).toBe(true)
      expect(recordedLength(key.pub)).toBe(3072)
      expect(engine.engineKeyAttributes(key.pub)).toMatchObject({
        sizeAttr: 'CKA_MODULUS_BITS',
        sizeValue: 3072,
      })
    }
  )
})
