// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { KnowledgeCore } from '@/services/knowledge/knowledgeTypes'
import type { KnowledgeTextFile } from '@/services/knowledge/knowledgeText'
import { buildEngineInput } from './buildEngine'
import patternFile from './data/answer.generated.json'
import dataFile from './data/data.generated.json'
import { Answerer } from './engine/answerer'

/**
 * Release notes are not answers. The Changelog page keeps every release; the Assistant never offers a release
 * (a CHG: record, its notes or a passage from them) as a resource, or a link to the Changelog page.
 */

const ROOT = process.cwd()
const core = JSON.parse(
  readFileSync(join(ROOT, 'public/data/knowledge-core.json'), 'utf8')
) as KnowledgeCore
const releaseShard = core.shards?.releases?.file
  ? (JSON.parse(
      readFileSync(join(ROOT, 'public/data', core.shards.releases.file), 'utf8')
    ) as {
      records: KnowledgeCore['records']
    })
  : null
const text = JSON.parse(
  readFileSync(join(ROOT, 'public/data/knowledge-text.json'), 'utf8')
) as KnowledgeTextFile
const built = buildEngineInput(core, text)
const answerer = new Answerer(
  dataFile,
  built.catalogue,
  built.model,
  patternFile,
  built.statements,
  {}
)

const offered = (a: ReturnType<Answerer['ask']>): string[] =>
  (a.groups as { rows: { link: string }[]; more: { link: string }[] }[]).flatMap((g) => [
    ...g.rows.map((r) => r.link),
    ...g.more.map((r) => r.link),
  ])

describe('release notes are not offered by the Assistant', () => {
  it('the knowledge files do hold releases, so the check means something', () => {
    const allRecords = [...core.records, ...(releaseShard?.records ?? [])]
    expect(allRecords.filter((r) => r.family === 'changelog').length).toBeGreaterThan(100)
  })

  it('no release record, name or passage reaches the engine', () => {
    expect(
      built.model.records.some((r) => r.family === 'changelog' || r.id === 'PAGE:changelog')
    ).toBe(false)
    expect(
      Object.values(built.model.aliases).some((list) =>
        list.some((e) => e.id.startsWith('CHG:') || e.id === 'PAGE:changelog')
      )
    ).toBe(false)
    expect(built.catalogue.resources.some((r) => /^\/changelog(?:$|[/?#])/.test(r.link))).toBe(
      false
    )
    expect(built.catalogue.passages.some((p) => p.source === 'changelog')).toBe(false)
  })

  it.each([
    "What's new?",
    'What changed recently?',
    'Flag issue button',
    'What changed in version 2.45.0?',
    'stateful endorse and flag with discussion links',
    'ML-KEM',
  ])('never offers a release for %s', (q) => {
    expect(offered(answerer.ask(q)).filter((link) => /^\/changelog(?:$|[/?#])/.test(link))).toEqual(
      []
    )
  })
})
