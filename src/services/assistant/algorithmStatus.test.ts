// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import core from '../../../public/data/knowledge-core.json'
import type { KnowledgeCore } from '@/services/knowledge/knowledgeTypes'
import { queryAlgorithmStatus } from './engine/algorithmStatusReader'

const ask = (q: string) => queryAlgorithmStatus(q, core as unknown as KnowledgeCore)

describe('quantum status of a classical algorithm', () => {
  it('is read from the record of the algorithm named', () => {
    expect(ask('Is RSA-2048 quantum-safe?')?.id).toBe('ALG:rsa-2048')
    expect(ask('Is RSA 2048 vulnerable to quantum computers?')?.id).toBe('ALG:rsa-2048')
    expect(ask('Is ECDSA P-256 quantum resistant?')?.value).toMatch(/vulnerable to quantum/i)
  })

  it('says nothing where no record states it', () => {
    expect(ask('Is ML-KEM-768 quantum-safe?')).toBeNull()
    expect(ask('Is my VPN quantum-safe?')).toBeNull()
    expect(ask('Why is RSA-2048 not quantum-safe?')).toBeNull()
  })
})
