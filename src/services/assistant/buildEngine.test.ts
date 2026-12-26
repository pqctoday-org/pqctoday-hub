// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-non-literal-fs-filename -- reads the repo's own data files by fixed relative paths */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { KnowledgeCore, KnowledgeRecord } from '@/services/knowledge/knowledgeTypes'
import type { KnowledgeTextFile } from '@/services/knowledge/knowledgeText'
import { buildEngineInput, groupOf, stripRecordKey } from './buildEngine'
import { deduplicateGroupsByLink } from './engineHost'
import { assistantGoLink, type AssistantGroup, type AssistantRow } from './contract'

const ROOT = process.cwd()
const core = JSON.parse(
  readFileSync(join(ROOT, 'public/data/knowledge-core.json'), 'utf8')
) as KnowledgeCore
const text = JSON.parse(
  readFileSync(join(ROOT, 'public/data/knowledge-text.json'), 'utf8')
) as KnowledgeTextFile

const makeRow = (tag: string, link: string, over: Partial<AssistantRow> = {}): AssistantRow => ({
  kind: 'Tool',
  tag,
  title: `Title of ${tag}`,
  source: null,
  status: null,
  dims: null,
  extract: '',
  paidReferenceOnly: false,
  action: 'Go to page',
  link,
  goLink: assistantGoLink(tag),
  group: 'Tools',
  homeLesson: null,
  ...over,
})

describe('buildEngineInput record-id keying for shared routes', () => {
  const built = buildEngineInput(core, text)
  const byRecordId = new Map(
    built.catalogue.resources.filter((r) => r.record_ids.length).map((r) => [r.record_ids[0], r])
  )
  const byLink = new Map(built.catalogue.resources.map((r) => [r.link, r]))

  it('preserves every active KAT:*, CHK:*, PG:* and shared-link transition:* record individually', () => {
    const active = core.records.filter(
      (r) => (r.status ?? 'active') === 'active' && r.active !== false && Boolean(r.link)
    )

    const kats = active.filter((r) => r.id.startsWith('KAT:'))
    expect(kats.length).toBeGreaterThanOrEqual(200)
    for (const r of kats) {
      const res = byRecordId.get(r.id)
      expect(res, r.id).toBeDefined()
      expect(res?.record_ids).toEqual([r.id])
      expect(stripRecordKey(res!.link)).toBe(r.link)
    }

    const chks = active.filter((r) => r.id.startsWith('CHK:'))
    expect(chks.length).toBeGreaterThanOrEqual(14)
    expect(byLink.get('/migrate')?.record_ids).toEqual(['PAGE:migrate'])
    for (const r of chks) {
      const res = byRecordId.get(r.id)
      expect(res, r.id).toBeDefined()
      expect(res?.record_ids).toEqual([r.id])
      expect(res?.type).toBe('checklistitem')
      expect(stripRecordKey(res!.link)).toBe(r.link)
      expect(r.link.startsWith('/migrate')).toBe(true)
    }

    const pgs = active.filter((r) => r.id.startsWith('PG:'))
    expect(pgs.length).toBeGreaterThanOrEqual(6)
    expect(byLink.get('/playground')?.record_ids).toEqual(['PAGE:playground'])
    for (const r of pgs) {
      const res = byRecordId.get(r.id)
      expect(res, r.id).toBeDefined()
      expect(res?.record_ids).toEqual([r.id])
      expect(res?.type).toBe('playground')
      expect(stripRecordKey(res!.link)).toBe(r.link)
    }

    // Shared-link algorithm transition records each keep their own Resource entry
    const transitionsByLink = new Map<string, KnowledgeRecord[]>()
    for (const r of active) {
      if (!r.id.startsWith('transition:')) continue
      const arr = transitionsByLink.get(r.link) ?? []
      arr.push(r)
      transitionsByLink.set(r.link, arr)
    }
    const sharedTransitions = [...transitionsByLink.values()].filter((arr) => arr.length > 1)
    expect(sharedTransitions.length).toBeGreaterThan(0)
    for (const group of sharedTransitions) {
      const links = new Set<string>()
      for (const r of group) {
        const res = byRecordId.get(r.id)
        expect(res, r.id).toBeDefined()
        expect(res?.record_ids).toEqual([r.id])
        expect(stripRecordKey(res!.link)).toBe(r.link)
        links.add(res!.link)
      }
      expect(links.size).toBe(group.length)
      expect(links.has(group[0].link)).toBe(true)
    }
  })

  it('attaches passages to each sharing record independently without collapsing titles or extracts', () => {
    const rec = (id: string, type: string, label: string, link: string): KnowledgeRecord => ({
      id,
      kind: type,
      type,
      family: 'test',
      label,
      link,
      status: 'active',
      extract: `${label} extract`,
    })
    const miniCore: KnowledgeCore = {
      schema: 'knowledge-core/1',
      meta: {
        counts: { records: 4, links: 0, aliases: 0, by_kind: {} },
        inputs: [],
        input_patterns: [],
      },
      records: [
        rec('PAGE:playground', 'page', 'Playground', '/playground'),
        rec('PG:pkcs11', 'playground', 'PKCS#11 Lab', '/playground'),
        rec('PG:kmip3', 'playground', 'KMIP 3.0 Lab', '/playground'),
        rec('transition:dh-2048', 'transition', 'DH 2048-bit', '/algorithms?transition=dh'),
        rec('transition:dh-3072', 'transition', 'DH 3072-bit', '/algorithms?transition=dh'),
      ],
      aliases: {},
      links: [],
      relations: {},
    }
    const miniText: KnowledgeTextFile = {
      schema: 'knowledge-text/1',
      entries: {
        'PAGE:playground': { full: 'Interactive cryptography playground.' },
        'PG:pkcs11': { full: 'Test PKCS#11 v3.2 ML-KEM mechanisms.' },
        'PG:kmip3': { full: 'Test KMIP 3.0 key lifecycle operations.' },
        'transition:dh-2048': { full: 'Migrate DH 2048-bit key agreement to ML-KEM-768.' },
        'transition:dh-3072': { full: 'Migrate DH 3072-bit key agreement to ML-KEM-1024.' },
      },
    }
    const out = buildEngineInput(miniCore, miniText)
    expect(out.catalogue.resources).toHaveLength(5)
    expect(
      out.catalogue.resources.map((r) => [r.record_ids[0], r.link, r.passages.length])
    ).toEqual([
      ['PAGE:playground', '/playground', 1],
      ['PG:pkcs11', '/playground#rec=PG%3Apkcs11', 1],
      ['PG:kmip3', '/playground#rec=PG%3Akmip3', 1],
      ['transition:dh-2048', '/algorithms?transition=dh', 1],
      ['transition:dh-3072', '/algorithms?transition=dh#rec=transition%3Adh-3072', 1],
    ])
    expect(out.catalogue.passages.map((p) => p.link)).toEqual([
      '/playground',
      '/playground#rec=PG%3Apkcs11',
      '/playground#rec=PG%3Akmip3',
      '/algorithms?transition=dh',
      '/algorithms?transition=dh#rec=transition%3Adh-3072',
    ])
  })
})

describe('deduplicateGroupsByLink at card assembly', () => {
  it('deduplicates records sharing one canonical route, strips #rec= keys, and backfills visible rows from more', () => {
    const groups: AssistantGroup[] = [
      {
        name: 'Tools',
        rows: [
          makeRow('PAGE:playground', '/playground'),
          makeRow('PG:pkcs11', '/playground#rec=PG%3Apkcs11'),
          makeRow('PG:kmip3', '/playground'),
        ],
        more: [makeRow('PT-033', '/playground?tab=tls'), makeRow('BT:roi', '/business/tools')],
      },
      {
        name: 'Data pages',
        rows: [
          makeRow(
            'transition:dh-1900-2999-bit-key-agreement',
            '/algorithms?transition=key-agreement-dh',
            {
              group: 'Data pages',
            }
          ),
          makeRow(
            'transition:dh-2048-bit-key-agreement',
            '/algorithms?transition=key-agreement-dh#rec=transition%3Adh-2048-bit-key-agreement',
            { group: 'Data pages' }
          ),
          makeRow('CHK:cert-rollover', '/migrate#rec=CHK%3Acert-rollover', {
            group: 'Data pages',
          }),
        ],
        more: [makeRow('PAGE:migrate', '/migrate', { group: 'Data pages' })],
      },
    ]

    const deduped = deduplicateGroupsByLink(groups)
    expect(deduped[0].rows.map((r) => [r.tag, r.link])).toEqual([
      ['PAGE:playground', '/playground'],
      ['PT-033', '/playground?tab=tls'],
      ['BT:roi', '/business/tools'],
    ])
    expect(deduped[0].more).toEqual([])
    expect(deduped[1].rows.map((r) => [r.tag, r.link])).toEqual([
      ['transition:dh-1900-2999-bit-key-agreement', '/algorithms?transition=key-agreement-dh'],
      ['CHK:cert-rollover', '/migrate'],
    ])
    expect(deduped[1].more).toEqual([])
  })

  it('omits internal-step KAT rows without letting them claim a route ahead of the lesson, and honours excludeLinks', () => {
    const groups: AssistantGroup[] = [
      {
        name: 'Learn',
        rows: [
          makeRow('KAT:KAT-5G-1001', '/learn/5g-security#rec=KAT%3AKAT-5G-1001', {
            kind: 'Known-answer test',
            title: 'ML-KEM-768: MilenageAuthentication step_1_milenage_f1_mac_compute',
            group: 'Learn',
          }),
          makeRow('LM-046', '/learn/5g-security', {
            kind: 'Module',
            title: '5G Security',
            group: 'Learn',
          }),
          makeRow('ALG:ML-KEM', '/algorithms?highlight=ml-kem', {
            kind: 'Algorithm',
            group: 'Learn',
          }),
        ],
        more: [],
      },
    ]

    const deduped = deduplicateGroupsByLink(groups, new Set(['/algorithms?highlight=ml-kem']))
    expect(deduped[0].rows.map((r) => [r.tag, r.link])).toEqual([['LM-046', '/learn/5g-security']])
  })
})

describe('groupOf collection classification', () => {
  it('places AI and Quantum documents/standards in References while keeping collection pages in Data pages', () => {
    expect(groupOf('/ai?id=AI%3AAI-0001', 'document')).toBe('References')
    expect(groupOf('/quantum?id=QT%3AQT-0001', 'document')).toBe('References')
    expect(groupOf('/quantum?id=QT%3AETSI-GS-QKD-002', 'standard')).toBe('References')
    expect(groupOf('/ai', 'page')).toBe('Data pages')
    expect(groupOf('/quantum', 'page')).toBe('Data pages')
  })
})
