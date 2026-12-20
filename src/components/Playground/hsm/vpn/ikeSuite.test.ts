// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { cnsaChecks, ESP_PROPOSAL, ikeProposal } from './ikeSuite'
import { randomPpk } from './ppk'

describe('ikeProposal', () => {
  it('keeps the workshop default proposals unchanged', () => {
    expect(ikeProposal('classical', 768)).toBe('aes256-sha256-ecp256')
    expect(ikeProposal('pure-pqc', 512)).toBe('aes256-sha256-mlkem512')
    expect(ikeProposal('hybrid', 768)).toBe('aes256-sha256-ecp256-ke1_mlkem768')
  })
  it('builds the CNSA 2.0 hybrid proposal', () => {
    expect(ikeProposal('hybrid', 1024, 'cnsa2')).toBe('aes256gcm16-prfsha384-ecp384-ke1_mlkem1024')
  })
})

describe('cnsaChecks', () => {
  const full = {
    mode: 'hybrid' as const,
    size: 1024 as const,
    suite: 'cnsa2' as const,
    initiatorAuth: 'ML-DSA-87',
    responderAuth: 'ML-DSA-87',
    fragmentation: true,
  }
  it('every choice matches for the full set, ESP included', () => {
    expect(ESP_PROPOSAL).toBe('aes256gcm16')
    expect(cnsaChecks(full).filter((c) => c.ok === false)).toEqual([])
  })
  it('flags authentication when one peer uses anything else', () => {
    const failed = cnsaChecks({ ...full, responderAuth: 'PSK' }).filter((c) => c.ok === false)
    expect(failed.map((c) => c.label)).toEqual(['Authentication, both peers'])
  })
  it('the workshop default does not pass as CNSA', () => {
    expect(cnsaChecks({ ...full, suite: 'default' }).filter((c) => c.ok === false)).toHaveLength(3)
  })
  it('asks for IKEv2 fragmentation, which carries ML-KEM-1024 in IKE_INTERMEDIATE', () => {
    const failed = cnsaChecks({ ...full, fragmentation: false }).filter((c) => c.ok === false)
    expect(failed.map((c) => c.label)).toEqual(['IKEv2 fragmentation'])
  })
  it('checks the pre-shared key only when one is used, and then asks for 256 bits', () => {
    const ppk = (bytes?: number) =>
      cnsaChecks({ ...full, ppkBytes: bytes }).find((c) => c.label.startsWith('Pre-shared key'))
    expect(ppk()).toBeUndefined()
    expect(ppk(32)?.ok).toBe(true)
    expect(ppk(31)?.ok).toBe(false)
  })
  it('says the certificate rules are not shown instead of passing them', () => {
    expect(cnsaChecks(full).find((c) => c.label === 'Certificates')?.ok).toBeNull()
  })
})

describe('randomPpk', () => {
  it('is 256 bits in hex and differs each time', () => {
    const a = randomPpk()
    expect(a).toMatch(/^[0-9a-f]{64}$/)
    expect(randomPpk()).not.toBe(a)
  })
})
