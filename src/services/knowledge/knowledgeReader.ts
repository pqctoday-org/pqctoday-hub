// SPDX-License-Identifier: AGPL-3.0-only
import type {
  KnowledgeCore,
  KnowledgeCoreShard,
  KnowledgeLink,
  KnowledgeRecord,
} from './knowledgeTypes'

/**
 * A name as the generator keys its alias table: accents and case folded away, every run of other characters one space.
 * (The same rule as `norm_name` in the private generator; `knowledgeReader.test.ts` checks it against the table.)
 */
export function normName(text: string): string {
  return (
    text
      .normalize('NFKD')
      // eslint-disable-next-line no-control-regex
      .replace(/[^\x00-\x7f\u0370-\u052f\u4e00-\u9fff]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9\u0370-\u052f\u4e00-\u9fff]+/g, ' ')
      .trim()
  )
}

export type ResolveHow = 'tag' | 'alias' | 'link' | 'former-id'

export interface Resolution {
  record: KnowledgeRecord
  how: ResolveHow
}

export type Lookup =
  | { found: true; record: KnowledgeRecord; how: ResolveHow }
  | { found: false; reason: 'unknown' }
  | { found: false; reason: 'ambiguous'; candidates: KnowledgeRecord[] }

const IDENTITY = new Set(['former-id', 'navigate-node'])

/** One reader over the core file: look a tag, a former id, a name or a link up; walk parts and links. */
export class KnowledgeReader {
  readonly byTag = new Map<string, KnowledgeRecord>()
  private readonly byLink = new Map<string, KnowledgeRecord[]>()
  private readonly children = new Map<string, KnowledgeRecord[]>()
  private readonly linksFrom = new Map<string, KnowledgeLink[]>()
  private readonly linksTo = new Map<string, KnowledgeLink[]>()

  readonly core: KnowledgeCore
  readonly loadedShards = new Set<string>()

  constructor(core: KnowledgeCore) {
    this.core = core
    this.indexRecords(core.records)
    this.indexLinks(core.links)
  }

  private indexRecords(records: KnowledgeRecord[]): void {
    const touchedParents = new Set<string>()
    for (const r of records) {
      if (this.byTag.has(r.id)) continue
      this.byTag.set(r.id, r)
      const list = this.byLink.get(r.link) ?? []
      list.push(r)
      this.byLink.set(r.link, list)
      if (r.parent) {
        const kids = this.children.get(r.parent) ?? []
        kids.push(r)
        this.children.set(r.parent, kids)
        touchedParents.add(r.parent)
      }
    }
    for (const par of touchedParents) {
      this.children
        .get(par)
        ?.sort((a, b) => Number(a.pos ?? 0) - Number(b.pos ?? 0) || (a.id < b.id ? -1 : 1))
    }
  }

  private indexLinks(links: KnowledgeLink[]): void {
    for (const l of links) {
      const fromList = this.linksFrom.get(l[0]) ?? []
      fromList.push(l)
      this.linksFrom.set(l[0], fromList)
      const toList = this.linksTo.get(l[2]) ?? []
      toList.push(l)
      this.linksTo.set(l[2], toList)
    }
  }

  /** Merge a lazy-loaded family shard into this reader in place (idempotent). */
  mergeShard(name: string, shard: KnowledgeCoreShard): void {
    if (this.loadedShards.has(name)) return
    this.loadedShards.add(name)
    const addedRecords: KnowledgeRecord[] = []
    for (const r of shard.records) {
      if (!this.byTag.has(r.id)) {
        this.core.records.push(r)
        addedRecords.push(r)
      }
    }
    this.indexRecords(addedRecords)
    for (const [alias, entries] of Object.entries(shard.aliases)) {
      const existing = Object.hasOwn(this.core.aliases, alias) ? this.core.aliases[alias] : [] // eslint-disable-line security/detect-object-injection
      const seen = new Set(existing.map((e) => `${e[0]}|${e[1]}`))
      const merged = [...existing]
      for (const e of entries) {
        const key = `${e[0]}|${e[1]}`
        if (!seen.has(key)) {
          seen.add(key)
          merged.push(e)
        }
      }
      this.core.aliases[alias] = merged // eslint-disable-line security/detect-object-injection
    }
    if (shard.links.length) {
      this.core.links.push(...shard.links)
      this.indexLinks(shard.links)
    }
  }

  get(tag: string): KnowledgeRecord | undefined {
    return this.byTag.get(tag)
  }

  /** The Hub address a tag opens, or undefined for a tag the model does not have. */
  linkOf(tag: string): string | undefined {
    return this.byTag.get(tag)?.link
  }

  /** Records of the given tag's parts, in their order (a lesson's sections and steps, a stage's lessons). */
  partsOf(tag: string): KnowledgeRecord[] {
    return this.children.get(tag) ?? []
  }

  /** The chain of parents from the record up to the top of its tree, nearest first. */
  parentChain(tag: string): KnowledgeRecord[] {
    const out: KnowledgeRecord[] = []
    const seen = new Set<string>()
    let cur = this.byTag.get(tag)?.parent
    while (cur && !seen.has(cur)) {
      seen.add(cur)
      const r = this.byTag.get(cur)
      if (!r) break
      out.push(r)
      cur = r.parent
    }
    return out
  }

  linksOf(tag: string): { out: KnowledgeLink[]; in: KnowledgeLink[] } {
    return { out: this.linksFrom.get(tag) ?? [], in: this.linksTo.get(tag) ?? [] }
  }

  /**
   * The record a Hub address opens, by the address alone (never by a name): the one record that owns it, or the one top-level record
   * when several share it. Undefined when the address opens nothing the model has, or when it could mean several records.
   */
  recordAt(address: string): KnowledgeRecord | undefined {
    const list = this.byLink.get(address)
    if (!list) return undefined
    if (list.length === 1) return list[0]
    const top = list.filter((r) => !r.parent)
    if (top.length === 1) return top[0]
    const pages = top.filter((r) => r.type === 'page')
    if (pages.length === 1) return pages[0]
    const anyPages = list.filter((r) => r.type === 'page')
    return anyPages.length === 1 ? anyPages[0] : undefined
  }

  /**
   * What a visitor typed or followed: a tag (exact), then a former id or a name (the alias table), then an address.
   * A name that fits several records is `ambiguous`, never guessed; the same tag is never ambiguous.
   */
  lookup(input: string): Lookup {
    const text = input.trim()
    const exact = this.byTag.get(text)
    if (exact) return { found: true, record: exact, how: 'tag' }
    // `hasOwn`: a name such as "constructor" must not read the table's prototype.
    const key = normName(text)
    let entries = Object.hasOwn(this.core.aliases, key) ? this.core.aliases[key] : [] // eslint-disable-line security/detect-object-injection
    if (!entries.length && /[\u0370-\u052f\u4e00-\u9fff]/.test(key)) {
      const asciiKey = key
        .replace(/[\u0370-\u052f\u4e00-\u9fff]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
      if (asciiKey && Object.hasOwn(this.core.aliases, asciiKey)) {
        entries = this.core.aliases[asciiKey] // eslint-disable-line security/detect-object-injection
      }
    }
    const ids = [...new Set(entries.map((e) => e[0]))]
    if (ids.length === 1) {
      const how: ResolveHow = entries.some((e) => IDENTITY.has(e[1])) ? 'former-id' : 'alias'
      const record = this.byTag.get(ids[0])
      if (record) return { found: true, record, how }
    }
    if (ids.length > 1) {
      const idKinds = ids.filter((id) => entries.some((e) => e[0] === id && IDENTITY.has(e[1])))
      if (idKinds.length === 1) {
        const record = this.byTag.get(idKinds[0])
        if (record) return { found: true, record, how: 'former-id' }
      }
      return {
        found: false,
        reason: 'ambiguous',
        candidates: ids.flatMap((id) => this.byTag.get(id) ?? []),
      }
    }
    const byLink = this.byLink.get(text)
    if (byLink) {
      const top = byLink.filter((r) => !r.parent)
      const pick = byLink.length === 1 ? byLink[0] : top.length === 1 ? top[0] : undefined
      if (pick) return { found: true, record: pick, how: 'link' }
    }
    return { found: false, reason: 'unknown' }
  }
}

let corePromise: Promise<KnowledgeReader> | null = null
let loadedReader: KnowledgeReader | null = null
const shardPromises = new Map<string, Promise<void>>()

/** The reader if the core file has already loaded, else null: for a screen that can use it at once without waiting. */
export function loadedKnowledgeReader(): KnowledgeReader | null {
  return loadedReader
}

/** The core file, fetched once (it is served beside the other data files) and read as one reader. */
export function loadKnowledgeReader(url = '/data/knowledge-core.json'): Promise<KnowledgeReader> {
  corePromise ??= fetch(url).then(async (res) => {
    if (!res.ok) throw new Error(`knowledge core: ${res.status}`)
    loadedReader = new KnowledgeReader((await res.json()) as KnowledgeCore)
    return loadedReader
  })
  corePromise.catch(() => {
    corePromise = null
  })
  return corePromise
}

/** Map a record tag prefix to its on-demand shard name when sharded out of base `knowledge-core.json`. */
export function shardForTag(tag: string): string | null {
  if (tag.startsWith('PAT:')) return 'patents'
  if (tag.startsWith('QZ:')) return 'questions'
  if (tag.startsWith('CHG:')) return 'releases'
  return null
}

/** Load a single named family shard on demand and merge it into the shared reader (cached once loaded). */
export async function ensureKnowledgeShard(
  name: string,
  baseUrl = '/data/'
): Promise<KnowledgeReader> {
  const reader = await loadKnowledgeReader(`${baseUrl}knowledge-core.json`)
  const meta = reader.core.shards?.[name] // eslint-disable-line security/detect-object-injection
  if (!meta || reader.loadedShards.has(name)) return reader
  let pending = shardPromises.get(name)
  if (!pending) {
    pending = fetch(`${baseUrl}${meta.file}`)
      .then(async (res) => {
        if (!res.ok) throw new Error(`knowledge shard ${name}: ${res.status}`)
        reader.mergeShard(name, (await res.json()) as KnowledgeCoreShard)
      })
      .catch((err) => {
        shardPromises.delete(name)
        throw err
      })
    shardPromises.set(name, pending)
  }
  await pending
  return reader
}

/** Load every declared family shard (e.g. for `/go/<tag>` fallback lookup on a sharded alias or record). */
export async function ensureAllKnowledgeShards(baseUrl = '/data/'): Promise<KnowledgeReader> {
  const reader = await loadKnowledgeReader(`${baseUrl}knowledge-core.json`)
  const names = Object.keys(reader.core.shards ?? {})
  await Promise.all(names.map((name) => ensureKnowledgeShard(name, baseUrl)))
  return reader
}
