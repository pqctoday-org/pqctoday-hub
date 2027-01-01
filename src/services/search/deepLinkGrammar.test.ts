// SPDX-License-Identifier: AGPL-3.0-only
import fs from 'node:fs'
import path from 'node:path'
import { describe, it, expect } from 'vitest'
import {
  GLOBAL_QUERY_KEYS,
  ROUTE_PATTERNS,
  sanitizeDeepLink,
  validateDeepLink,
} from './deepLinkGrammar'

describe('sanitizeDeepLink', () => {
  it('leaves a fully valid internal link unchanged', () => {
    expect(sanitizeDeepLink('/algorithms?tab=support&matrixView=detailed')).toEqual({
      url: '/algorithms?tab=support&matrixView=detailed',
      strippedKeys: [],
    })
  })

  it('strips an unrecognized query key while keeping valid ones and the target route', () => {
    const result = sanitizeDeepLink('/algorithms?tab=support&bogus=1')
    expect(result.url).toBe('/algorithms?tab=support')
    expect(result.strippedKeys).toEqual(['bogus'])
  })

  it('strips the dead subtab param specifically', () => {
    const result = sanitizeDeepLink('/algorithms?tab=detailed&subtab=performance')
    expect(result.url).toBe('/algorithms?tab=detailed')
    expect(result.strippedKeys).toEqual(['subtab'])
  })

  it('strips multiple unrecognized keys', () => {
    const result = sanitizeDeepLink('/algorithms?tab=support&foo=1&bar=2')
    expect(result.url).toBe('/algorithms?tab=support')
    expect(result.strippedKeys).toEqual(['foo', 'bar'])
  })

  it('leaves a path with no query string unchanged', () => {
    expect(sanitizeDeepLink('/algorithms')).toEqual({ url: '/algorithms', strippedKeys: [] })
  })

  it('leaves routes with a free-form (*) query grammar unchanged', () => {
    expect(sanitizeDeepLink('/report?anything=goes&here=too')).toEqual({
      url: '/report?anything=goes&here=too',
      strippedKeys: [],
    })
  })

  it('leaves an unmatched path unchanged rather than stripping everything', () => {
    const url = '/some-future-page?whatever=1'
    expect(sanitizeDeepLink(url)).toEqual({ url, strippedKeys: [] })
  })

  it('leaves external URLs unchanged', () => {
    const url = 'https://example.com/?utm_source=chat'
    expect(sanitizeDeepLink(url)).toEqual({ url, strippedKeys: [] })
  })

  it('preserves a hash fragment after stripping', () => {
    const result = sanitizeDeepLink('/algorithms?tab=support&bogus=1#section')
    expect(result.url).toBe('/algorithms?tab=support#section')
    expect(result.strippedKeys).toEqual(['bogus'])
  })
})

// ── Per-route key sets ──────────────────────────────────────────────────────
// Pins EXACTLY the params each page reads (canonical forms only). Changing a
// page's URL contract must change this table and the grammar together.
const EXPECTED_KEYS: Record<string, readonly string[]> = {
  '/timeline': [
    'event',
    'ev',
    'country',
    'region',
    'industry',
    'q',
    'cat',
    'tier',
    'prefs',
    'docview',
    'phase',
    'etype',
    'deadlines',
    'gsort',
    'gdir',
    'milestoneA',
    'milestoneB',
    'sort',
    'view',
  ],
  '/algorithms': [
    'tab',
    'algo',
    'highlight',
    'quickview',
    'compare',
    'family',
    'level',
    'fn',
    'q',
    'status',
    'region',
    'mode',
    'cnsa',
    'gap',
    'section',
    'attack',
    'engine',
    'case',
    'polarity',
    'kat',
    'transition',
    'standard',
    'protocol',
    'matrixView',
    'matrixQ',
    'matrixStatus',
    'matrixAvailability',
    'matrixSort',
    'matrixHighlight',
    'cmp',
    'industry',
    'mechanism',
    'construction',
    'usecase',
    'landscapeQ',
    'migration',
    'param',
  ],
  '/library': [
    'open',
    'type',
    'ref',
    'purpose',
    'cat',
    'org',
    'q',
    'lifecycle',
    'cswp39',
    'qv',
    'prefs',
    'view',
    'sort',
    'geo',
    'sector',
    'tier',
    'algo',
    'nice',
    'prof',
  ],
  '/threats': [
    'id',
    'industry',
    'country',
    'criticality',
    'class',
    'q',
    'sort',
    'dir',
    'mode',
    'tier',
    'prefs',
    'view',
    'protocol',
    'inferred',
    'threattab',
    'change',
    'type',
    'cross',
    'open',
    'severity',
    'nice',
    'prof',
    'side',
    'basis',
    'part',
    'kind',
  ],
  '/leaders': [
    'leader',
    'cat',
    'region',
    'country',
    'sector',
    'q',
    'sort',
    'mode',
    'curated',
    'layer',
    'open',
    'view',
  ],
  '/compliance': [
    'tab',
    'framework',
    'cert',
    'evref',
    'req',
    'rtab',
    'rstatus',
    'q',
    'pqc',
    'cat',
    'src',
    'vendor',
    'mcat',
    'sort',
    'dir',
    'org',
    'ind',
    'region',
    'country',
    'phase',
    'view',
    'reqfw',
    'prod',
    'cswpview',
    'step',
    'mtier',
    'dossier',
    'lsort',
    'lq',
    'open',
    'pillar',
    'list',
    'prefs',
  ],
  '/migrate': [
    'tab',
    'product',
    'productIds',
    'domain',
    'vendor',
    'open',
    'share',
    'rq',
    'facet',
    'support',
  ],
  '/patents': [
    'patent',
    'tab',
    'scope',
    'search',
    'assignee',
    'inventor',
    'patentIds',
    'agility',
    'domain',
    'impact',
    'quantumTech',
    'quantumRelevance',
    'region',
    'protocol',
    'classicalAlgorithm',
    'hardwareComponent',
    'nistStatus',
    'pqc',
    'fips',
    'filingYear',
    'sort',
    'dir',
    'open',
    'year',
    'view',
    'from',
    'sq',
  ],
  '/navigate': ['node', 'type', 'sub'],
  '/world': [
    'level',
    'building',
    'room',
    'usecase',
    'threat',
    'module',
    'tool',
    'product',
    'ref',
    'protocol',
    'mechanism',
    'industry',
    'mode',
    'focus',
    'sites',
    'country',
    'site',
    'near',
    'vendor',
    'layer',
    'role',
    'story',
    'step',
    'light',
    'tab',
    'stop',
  ],
}

function keysFor(path: string): readonly string[] {
  const pat = ROUTE_PATTERNS.find((p) => p.path.test(path))
  if (!pat || pat.queryKeys === '*') throw new Error(`no finite grammar for ${path}`)
  return pat.queryKeys
}

describe('deep-link grammar per-route key sets', () => {
  it.each(Object.keys(EXPECTED_KEYS))('%s allows exactly the pinned keys', (path) => {
    expect([...keysFor(path)].sort()).toEqual([...EXPECTED_KEYS[path]].sort())
  })

  it('has no duplicate keys on any route', () => {
    for (const pat of ROUTE_PATTERNS) {
      if (pat.queryKeys === '*') continue
      expect(new Set(pat.queryKeys).size, pat.description).toBe(pat.queryKeys.length)
    }
  })

  it('allows `glossary` on every internal route', () => {
    expect(GLOBAL_QUERY_KEYS).toContain('glossary')
    for (const url of [
      '/learn?glossary=ML-KEM',
      '/library?glossary=ML-KEM',
      '/compliance?glossary=X',
    ]) {
      expect(validateDeepLink(url), url).toBeNull()
    }
  })

  it('allows `spec` on every internal route', () => {
    expect(GLOBAL_QUERY_KEYS).toContain('spec')
    for (const url of [
      '/library?spec=FIPS-203',
      '/migrate?spec=X',
      '/learn/pqc-101?spec=RFC-9629',
    ]) {
      expect(validateDeepLink(url)).toBeNull()
      expect(sanitizeDeepLink(url).strippedKeys).toEqual([])
    }
  })

  it('rejects the dead / legacy params the Assistant must no longer emit', () => {
    const dead = [
      '/migrate?q=OpenSSL',
      '/migrate?layer=Libraries',
      '/migrate?industry=Finance',
      '/timeline?evref=FIPS-203',
      '/library?ind=Finance',
      '/leaders?tsort=name',
      '/compliance?page=2',
    ]
    for (const url of dead) expect(validateDeepLink(url), url).not.toBeNull()
  })

  it('accepts the canonical resource links', () => {
    const ok = [
      '/patents?patent=US12676741',
      '/migrate?product=openssl-3-5',
      '/migrate?tab=roadmaps&vendor=VND-001',
      '/compliance?framework=nist-ir-8547',
      '/timeline?event=US-NIST-2024-01',
      '/leaders?leader=Dustin%20Moody',
      '/algorithms?algo=ml-kem-768',
      '/navigate?node=std-fips-203',
      '/navigate?type=standard&sub=FIPS',
      '/learn/tls-basics?tab=exercises&exercise=hybrid-handshake',
      '/learn/pki-workshop?tab=visual&view=video',
    ]
    for (const url of ok) expect(validateDeepLink(url), url).toBeNull()
  })

  it('allows per-scenario exercise and companion video deep-linking on /learn/<slug>', () => {
    for (const url of [
      '/learn/tls-basics?tab=exercises&exercise=hybrid-handshake',
      '/learn/pki-workshop?tab=visual&view=video',
      '/learn/merkle-tree-certs?tab=visual&view=video',
      '/learn/cbom?tab=visual&view=video',
    ]) {
      expect(validateDeepLink(url)).toBeNull()
      expect(sanitizeDeepLink(url)).toEqual({ url, strippedKeys: [] })
    }
  })
})

// ── Static guard: every grammar key is referenced by the page ──────────────
// Cheap, deterministic drift check. For each page route, every allowed key
// must appear as a quoted string literal ('key', "key" or `key`) somewhere in
// that page's own source (non-test .ts/.tsx). Keys that legitimately live
// elsewhere, or that land with the page-side PR, are listed explicitly.
const ROOT = path.resolve(__dirname, '../../..')

const PAGE_SOURCES: Record<string, readonly string[]> = {
  // The Gantt view params (gsort/gdir/…) are parsed by helpers in timelineData.ts.
  '/timeline': ['src/components/Timeline', 'src/data/timelineData.ts'],
  '/algorithms': ['src/components/Algorithms'],
  '/library': ['src/components/Library'],
  // ?prefs=off is read by the shared persona-defaults hook ThreatsDashboard uses.
  '/threats': ['src/components/Threats', 'src/hooks/usePersonaDefaults.ts'],
  '/leaders': ['src/components/Leaders'],
  '/compliance': ['src/components/Compliance'],
  '/migrate': ['src/components/Migrate'],
  '/patents': ['src/components/Patents'],
  '/navigate': ['src/components/Navigate'],
  '/world': ['src/components/World'],
}

const PENDING_PAGE_KEYS: Record<string, readonly string[]> = {}

function collectSource(rel: string): string {
  const abs = path.join(ROOT, rel)
  const stat = fs.statSync(abs)
  if (stat.isFile()) return fs.readFileSync(abs, 'utf-8')
  let out = ''
  for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
    const child = path.join(rel, entry.name)
    if (entry.isDirectory()) out += collectSource(child)
    else if (/\.(ts|tsx)$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name))
      out += fs.readFileSync(path.join(ROOT, child), 'utf-8')
  }
  return out
}

function referencesKey(src: string, key: string): boolean {
  return src.includes(`'${key}'`) || src.includes(`"${key}"`) || src.includes(`\`${key}\``)
}

describe('deep-link grammar ↔ page source guard', () => {
  it.each(Object.keys(PAGE_SOURCES))('every %s grammar key is read by the page', (route) => {
    const src = PAGE_SOURCES[route].map(collectSource).join('\n')
    const pending = new Set(PENDING_PAGE_KEYS[route] ?? [])
    const missing = keysFor(route).filter((k) => !pending.has(k) && !referencesKey(src, k))
    expect(missing, `${route}: grammar keys the page never references`).toEqual([])
  })

  it('covers every pinned page route', () => {
    expect(Object.keys(PAGE_SOURCES).sort()).toEqual(Object.keys(EXPECTED_KEYS).sort())
  })
})

// ── Reverse guard: every URL param a page reads is in its grammar ──────────
// The forward guard above cannot see a page that starts reading a NEW param:
// the grammar would silently strip it from every Assistant link (and the
// phone role picker would never learn about it). This scans the page
// for direct URLSearchParams reads —
// `<x>.get('k')`, `.getAll('k')`, `.has('k')` on a params-like receiver — and
// requires each key to be in the grammar or listed below with a reason.
// Heuristic by design (reads through helper functions are not seen), but it
// catches the common case: a component calling searchParams.get('new-key').
/** Params a page reads on purpose but the Assistant must never emit. */
const READ_BUT_NOT_EMITTED: Record<string, readonly string[]> = {
  // Set by in-app search results to clear every filter once; not a share param.
  '/algorithms': ['from_search'],
  // Legacy alias of ?id=, kept so old links still open the threat.
  '/threats': ['threat'],
  // Legacy aliases of ?ind= / ?country= (canonical forms are in the grammar).
  '/compliance': ['industry', 'sector', 'geo'],
  // Alternative spelling of ?usecase=, which every Hub link uses.
  '/world': ['useCase'],
}

const URL_READ =
  /\b(?:searchParams|params|sp|urlParams|search|query|next)\.(?:get|getAll|has)\(\s*['"]([A-Za-z_][A-Za-z0-9_]*)['"]\s*\)/g

describe('deep-link grammar ↔ page reads (reverse guard)', () => {
  it.each(Object.keys(PAGE_SOURCES))('every param %s reads is in its grammar', (route) => {
    const src = PAGE_SOURCES[route].map(collectSource).join('\n')
    const allowed = new Set([
      ...keysFor(route),
      ...GLOBAL_QUERY_KEYS,
      ...(READ_BUT_NOT_EMITTED[route] ?? []),
    ])
    const read = new Set([...src.matchAll(URL_READ)].map((m) => m[1]))
    const unlisted = [...read].filter((k) => !allowed.has(k)).sort()
    expect(unlisted, `${route}: params the page reads that the grammar would strip`).toEqual([])
  })

  it('every listed exception is still read (no rotted entries)', () => {
    for (const [route, keys] of Object.entries(READ_BUT_NOT_EMITTED)) {
      const src = PAGE_SOURCES[route].map(collectSource).join('\n')
      const read = new Set([...src.matchAll(URL_READ)].map((m) => m[1]))
      for (const k of keys) expect(read.has(k), `${route} ${k}`).toBe(true)
    }
  })
})
