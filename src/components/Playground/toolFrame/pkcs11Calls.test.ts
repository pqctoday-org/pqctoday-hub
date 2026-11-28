// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { groupPkcs11Calls, pkcs11CallOrigin, pkcs11CallParams } from './pkcs11Calls'

describe('pkcs11CallOrigin', () => {
  it('reads the surface the HSM playground stamped, up to the colon', () => {
    expect(pkcs11CallOrigin({ fn: 'C_Sign', origin: 'operate:sign' })).toBe('operate')
    expect(pkcs11CallOrigin({ fn: 'C_Sign', origin: 'build:acvp' })).toBe('build')
    expect(pkcs11CallOrigin({ fn: 'C_Sign', origin: 'learn' })).toBe('learn')
    expect(pkcs11CallOrigin({ fn: 'C_Login', origin: 'setup' })).toBe('setup')
  })
  it('a stamp that is none of the four shows under All only', () => {
    expect(pkcs11CallOrigin({ fn: 'C_Sign', origin: 'inspect' })).toBeNull()
    expect(pkcs11CallOrigin({ fn: 'Dual-Engine Parity', origin: 'parity' })).toBeNull()
  })
  it('a call with no stamp is Operate, except the session and token set-up calls', () => {
    expect(pkcs11CallOrigin({ fn: 'C_GenerateKeyPair' })).toBe('operate')
    expect(pkcs11CallOrigin({ fn: 'C_GetAttributeValue' })).toBe('operate')
    for (const fn of ['C_Initialize', 'C_OpenSession', 'C_Login', 'C_GetSlotList', 'C_InitToken']) {
      expect(pkcs11CallOrigin({ fn })).toBe('setup')
    }
  })
})

describe('pkcs11CallParams', () => {
  it('lists the arguments, then each decoded section, the outputs and the spec section', () => {
    const rows = pkcs11CallParams({
      args: 'hSession=1, hKey=7',
      inspect: {
        inputs: [
          {
            label: 'Mechanism',
            mechanism: {
              typeHex: '0x0000001d',
              name: 'CKM_ML_DSA',
              description: 'ML-DSA signature',
              param: {
                hedgeName: 'CKH_HEDGE_PREFERRED',
                hedgeDescription: 'Hedged',
                contextLen: 0,
              },
            },
          },
          {
            label: 'Template',
            attributes: [
              {
                typeHex: '0x00000000',
                typeName: 'CKA_CLASS',
                value: { kind: 'constant', display: 'CKO_PUBLIC_KEY (0x02)' },
              },
            ],
          },
        ],
        outputs: [{ name: 'signature', value: 'ab12', note: '3,309 B' }],
        spec: '5.2',
      },
    })
    expect(rows.map((r) => `${r.section}/${r.name}`)).toEqual([
      'Call/Arguments',
      'Mechanism/Mechanism',
      'Mechanism/CK_SIGN_ADDITIONAL_CONTEXT',
      'Mechanism/contextLen',
      'Template/CKA_CLASS',
      'Output/signature',
      'Specification/Section',
    ])
    expect(rows.find((r) => r.name === 'CKA_CLASS')?.value).toBe('CKO_PUBLIC_KEY (0x02)')
  })
  it('says why a call has no decoded parameters when the engine gave a reason', () => {
    expect(pkcs11CallParams({ args: '', inspectNote: 'Ran in a worker.' })).toEqual([
      { section: 'Call', name: 'Not decoded', value: 'Ran in a worker.' },
    ])
    expect(pkcs11CallParams({ args: '' })).toEqual([])
  })
})

describe('groupPkcs11Calls with decoded runs', () => {
  it('keeps each run of a function with its own parameters', () => {
    const rows = groupPkcs11Calls([
      { id: 2, fn: 'C_Sign', rvName: 'CKR_OK', timestamp: '10:00:02', ms: 4, args: 'b' },
      { id: 1, fn: 'C_Sign', rvName: 'CKR_OK', timestamp: '10:00:01', ms: 3, args: 'a' },
    ])
    expect(rows).toHaveLength(1)
    expect(rows[0].count).toBe(2)
    expect(rows[0].details?.map((d) => d.params[0].value)).toEqual(['b', 'a'])
  })
})
