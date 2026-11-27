// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { RelatedPanel, type RelatedItem } from './RelatedPanel'
import { relationApproved, relationSentence, type RelationTable } from './relationPhrase'

const relations: RelationTable = {
  replaced_by: { forward: '{a} was replaced by {b}', inverse: '{b} replaces {a}', approved: true },
  taught_in: { forward: '{a} is taught in {b}', inverse: '{b} teaches {a}', approved: false },
  cites: { forward: '{a} cites {b}', inverse: '{b} is cited by {a}' },
  odd: { forward: '{a} is odd', inverse: '{b} is odd', approved: 'yes' },
}

describe('relation sentences: only approved pairs', () => {
  it('builds both directions for an approved pair', () => {
    expect(relationSentence(relations, 'replaced_by', 'forward', 'RFC 1', 'RFC 2')).toBe(
      'RFC 1 was replaced by RFC 2'
    )
    expect(relationSentence(relations, 'replaced_by', 'inverse', 'RFC 1', 'RFC 2')).toBe(
      'RFC 2 replaces RFC 1'
    )
  })

  it('gives no sentence for a pair that is not approved, has no flag, or has a flag that is not true', () => {
    for (const rel of ['taught_in', 'cites', 'odd', 'unknown_relation', undefined]) {
      expect(relationApproved(relations, rel)).toBe(false)
      expect(relationSentence(relations, rel, 'forward', 'a', 'b')).toBeNull()
    }
    expect(relationSentence(undefined, 'replaced_by', 'forward', 'a', 'b')).toBeNull()
    expect(relationApproved(relations, 'constructor')).toBe(false)
  })

  it('gives no sentence for a wording that lacks one of its two places', () => {
    const broken: RelationTable = {
      x: { forward: 'no places', inverse: '{b} only', approved: true },
    }
    expect(relationSentence(broken, 'x', 'forward', 'a', 'b')).toBeNull()
    expect(relationSentence(broken, 'x', 'inverse', 'a', 'b')).toBeNull()
  })

  it('every relation of the priv-built knowledge file that has the flag has it as a boolean', () => {
    const core = JSON.parse(
      readFileSync(join(process.cwd(), 'public/data/knowledge-core.json'), 'utf8')
    ) as {
      relations: RelationTable
    }
    for (const [rel, spec] of Object.entries(core.relations)) {
      if (spec && 'approved' in spec) expect(typeof spec.approved, rel).toBe('boolean')
    }
  })
})

describe('the related panel shows a phrase only for an approved pair', () => {
  const items: RelatedItem[] = [
    {
      tag: 'LIB:2',
      title: 'Approved link',
      type: 'document',
      phrase: 'was replaced by',
      relation: 'replaced_by',
    },
    {
      tag: 'LIB:3',
      title: 'Unapproved link',
      type: 'document',
      phrase: 'is taught in',
      relation: 'taught_in',
    },
    { tag: 'LIB:4', title: 'No flag link', type: 'document', phrase: 'cites', relation: 'cites' },
    { tag: 'LIB:5', title: 'No relation named', type: 'document', phrase: 'is related to' },
  ]

  it('draws the approved phrase and no other', () => {
    render(<RelatedPanel items={items} relations={relations} onOpen={() => {}} />)
    expect(screen.getByText('was replaced by')).toBeInTheDocument()
    expect(screen.queryByText('is taught in')).toBeNull()
    expect(screen.queryByText('cites')).toBeNull()
    expect(screen.queryByText('is related to')).toBeNull()
    // every link still shows as a chip with its name
    for (const t of ['Approved link', 'Unapproved link', 'No flag link', 'No relation named']) {
      expect(screen.getByRole('button', { name: new RegExp(t) })).toBeInTheDocument()
    }
  })

  it('draws no phrase at all when it is not given the relations', () => {
    render(<RelatedPanel items={items} onOpen={() => {}} />)
    expect(screen.queryByText('was replaced by')).toBeNull()
  })
})
