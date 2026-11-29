// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { KnowledgeReader, shardForTag } from './knowledgeReader'
import type { KnowledgeCore, KnowledgeCoreShard } from './knowledgeTypes'

describe('KnowledgeReader on-demand family shards (Track 0A)', () => {
  it('maps sharded tag prefixes to their shard names', () => {
    expect(shardForTag('PAT:US123')).toBe('patents')
    expect(shardForTag('QZ:q1')).toBe('questions')
    expect(shardForTag('CHG:4.229.0')).toBe('releases')
    expect(shardForTag('ALG:ml-kem-768')).toBeNull()
  })

  it('merges a lazy-loaded family shard idempotently and exposes records, aliases, and links', () => {
    const base: KnowledgeCore = {
      schema: 'knowledge-core/1',
      meta: {
        counts: { records: 2, base_records: 1, links: 1, aliases: 2, by_kind: {} },
        inputs: [],
        input_patterns: [],
      },
      records: [
        {
          id: 'ALG:ml-kem',
          kind: 'algorithm',
          type: 'algorithm',
          family: 'algorithm',
          label: 'ML-KEM',
          link: '/algorithms',
          status: 'active',
        },
      ],
      aliases: { 'ml kem': [['ALG:ml-kem', 'label']] },
      links: [],
      shards: {
        patents: {
          file: 'knowledge-core-patents.json',
          types: ['patent'],
          records: 1,
          aliases: 1,
          links: 1,
        },
      },
      relations: {},
    }

    const shard: KnowledgeCoreShard = {
      schema: 'knowledge-core-shard/1',
      shard: 'patents',
      types: ['patent'],
      records: [
        {
          id: 'PAT:US123',
          kind: 'patent',
          type: 'patent',
          family: 'patent',
          label: 'Lattice Patent',
          link: '/patents?open=PAT:US123',
          status: 'active',
        },
      ],
      aliases: { 'lattice patent': [['PAT:US123', 'label']] },
      links: [['PAT:US123', 'uses', 'ALG:ml-kem', 'own', 's']],
    }

    const reader = new KnowledgeReader(base)
    expect(reader.get('PAT:US123')).toBeUndefined()

    reader.mergeShard('patents', shard)
    // Idempotent second call
    reader.mergeShard('patents', shard)

    expect(reader.get('PAT:US123')?.label).toBe('Lattice Patent')
    const found = reader.lookup('Lattice Patent')
    expect(found.found && found.record.id).toBe('PAT:US123')
    expect(reader.linksOf('PAT:US123').out).toHaveLength(1)
    expect(reader.linksOf('ALG:ml-kem').in).toHaveLength(1)
  })
})
