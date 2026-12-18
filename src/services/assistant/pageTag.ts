// SPDX-License-Identifier: AGPL-3.0-only
import type { KnowledgeRecord } from '@/services/knowledge/knowledgeTypes'

/** What the page tag needs from the knowledge reader. */
export interface PageLookup {
  get(tag: string): KnowledgeRecord | undefined
  recordAt(address: string): KnowledgeRecord | undefined
}

/**
 * The knowledge tag of the page the learner is on. `page` is a tag (`LM-008`, `LM-008/s:intro`, `CMP:CNSA-2`) or the page's Hub
 * address (`/learn/tls-basics`, `/learn/tls-basics?section=intro`, `/compliance`). An address is read by the records that own it,
 * never by a name: an `open=<tag>` the model knows first, then the full address, then the lesson with its section, then the path alone. Null when the page is not a
 * record of the model (the home page, a page the model does not list) or the tag is unknown.
 */
export function pageTagFor(page: string | null | undefined, reader: PageLookup): string | null {
  const text = (page ?? '').trim()
  if (!text) return null
  if (!text.startsWith('/')) return reader.get(text)?.id ?? null
  const [pathAndQuery] = text.split('#')
  const [rawPath, query = ''] = pathAndQuery.split('?')
  const path = rawPath.length > 1 ? rawPath.replace(/\/+$/, '') : rawPath
  const params = new URLSearchParams(query)
  // A page with an open record (`/library?open=LIB:<ref>`, `/ai?id=AI:<ref>`, `/quantum?id=QT:<ref>`)
  // is about that record when its value is a tag the model knows.
  const open = params.get('open')?.trim()
  const opened = open ? reader.get(open) : undefined
  if (opened) return opened.id
  const docId = params.get('id')?.trim()
  if (docId) {
    const bare = docId.startsWith('AI:') || docId.startsWith('QT:') ? docId.slice(3) : docId
    const byId = reader.get(docId) ?? (bare ? reader.get(`LIB:${bare}`) : undefined)
    if (byId) return byId.id
  }
  const ref = params.get('ref')?.trim()
  if (ref) {
    const byRef =
      reader.get(ref) ?? reader.get(`LIB:${ref}`) ?? reader.recordAt(`${path}?ref=${ref}`)
    if (byRef) return byRef.id
  }
  const protocol = params.get('protocol')?.trim()
  if (protocol) {
    const byProtocol = reader.get(protocol) ?? reader.get(`protocol:${protocol}`)
    if (byProtocol) return byProtocol.id
  }
  const framework = params.get('framework')?.trim()
  if (framework) {
    const byFramework =
      reader.get(framework) ??
      reader.get(`CMP:${framework}`) ??
      reader.recordAt(`${path}?framework=${framework}`)
    if (byFramework) return byFramework.id
  }
  const product = params.get('product')?.trim()
  if (product) {
    const byProduct =
      reader.get(product) ??
      reader.get(`PRD:${product}`) ??
      reader.recordAt(`${path}?product=${product}`)
    if (byProduct) return byProduct.id
  }
  if (path === '/world') {
    const threat = params.get('threat')?.trim()
    if (threat) {
      const byThreat =
        reader.get(threat) ??
        reader.get(`THR:${threat}`) ??
        reader.recordAt(`/threats?open=${threat}`)
      if (byThreat) return byThreat.id
    }
    const mod = params.get('module')?.trim()
    if (mod) {
      const byMod = reader.get(mod) ?? reader.recordAt(`/learn/${mod}`)
      if (byMod) return byMod.id
    }
    const tool = params.get('tool')?.trim()
    if (tool) {
      const byTool = reader.get(tool) ?? reader.recordAt(`/playground/${tool}`)
      if (byTool) return byTool.id
    }
    const vendor = params.get('vendor')?.trim()
    if (vendor) {
      const byVendor =
        reader.get(vendor) ??
        reader.get(`VND:${vendor}`) ??
        reader.recordAt(`/migrate?vendor=${vendor}`)
      if (byVendor) return byVendor.id
    }
  }
  const section = params.get('section')
  const tries = [
    query ? `${path}?${query}` : path,
    section ? `${path}?section=${section}` : '',
    path,
  ]
  for (const address of tries) {
    const record = address ? reader.recordAt(address) : undefined
    if (record) return record.id
  }
  return null
}
