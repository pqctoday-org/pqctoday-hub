// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Library's lens (part D) and its page-level filters that the pipeline does not own: the NICE
 * area, role and proficiency a document is read for (taken from the lessons that cite it), the
 * document type (the Type row), and the status behind each "At a glance" tile.
 *
 * A document with no lesson has no NICE area, role or proficiency: choosing one of those leaves it
 * out, never guesses it in.
 */
import type { LibraryItem } from '@/data/libraryData'
import { LEARN_MODULES } from '@/data/generated/learnModules.generated'
import { NICE_COMPETENCY_AREAS, NICE_WORK_ROLES } from '@/data/niceFramework'
import { slugify } from '@/components/grammar'

export type LensKey = 'nice' | 'role' | 'prof'
export const LENS_PARAMS: LensKey[] = ['nice', 'role', 'prof']

const PROFICIENCY_LABEL = { awareness: 'Awareness', practitioner: 'Practitioner', expert: 'Expert' }

const MODULE_BY_ID = new Map(LEARN_MODULES.map((m) => [m.id, m]))

const labelOf = {
  nice: (id: string) =>
    (NICE_COMPETENCY_AREAS as Record<string, { title: string }>)[id]?.title ?? id,
  role: (id: string) => (NICE_WORK_ROLES as Record<string, { title: string }>)[id]?.title ?? id,
  prof: (id: string) => (PROFICIENCY_LABEL as Record<string, string>)[id] ?? id,
}

/** The ids of one lens dimension for a document, from the lessons that cite it. */
export function lensIdsOf(item: LibraryItem, key: LensKey): string[] {
  const out = new Set<string>()
  for (const mid of item.moduleIds ?? []) {
    const m = MODULE_BY_ID.get(mid)
    if (!m) continue
    if (key === 'nice') for (const a of m.niceCompetencyAreas) out.add(a)
    else if (key === 'role') for (const r of m.niceWorkRoles) out.add(r)
    else if (m.niceTier) out.add(m.niceTier)
  }
  return [...out]
}

export interface LensOption {
  id: string
  label: string
}

/** The choices of a lens dimension: the values at least one document has, in label order. */
export function lensOptions(items: LibraryItem[], key: LensKey): LensOption[] {
  const seen = new Set<string>()
  for (const it of items) for (const id of lensIdsOf(it, key)) seen.add(id)
  const opts = [...seen].map((id) => ({ id, label: labelOf[key](id) }))
  return key === 'prof'
    ? opts.sort(
        (a, b) =>
          Object.keys(PROFICIENCY_LABEL).indexOf(a.id) -
          Object.keys(PROFICIENCY_LABEL).indexOf(b.id)
      )
    : opts.sort((a, b) => a.label.localeCompare(b.label))
}

export type LibraryStatusTile = 'published' | 'active' | 'unreviewed'
export const STATUS_TILES: { id: LibraryStatusTile; label: string }[] = [
  { id: 'published', label: 'published' },
  { id: 'active', label: 'active' },
  { id: 'unreviewed', label: 'not yet reviewed' },
]

/** The tile a document's catalogue status counts under, or null for any other status. */
export function statusTileOf(item: Pick<LibraryItem, 'documentStatus'>): LibraryStatusTile | null {
  const s = item.documentStatus.trim()
  if (s === 'Published') return 'published'
  if (s === 'Active') return 'active'
  if (s.startsWith('Unverified')) return 'unreviewed'
  return null
}

/** Document types by how many documents they hold, most first. */
export function documentTypeCounts(
  items: LibraryItem[]
): { name: string; slug: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const it of items) {
    const t = it.documentType?.trim()
    if (t) counts.set(t, (counts.get(t) ?? 0) + 1)
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, slug: slugify(name), count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

export interface PageFilters {
  docType: string | null
  status: LibraryStatusTile | null
  lens: Record<LensKey, string | null>
}

/** The page-level filters that exclude a document, as the URL keys that set them. */
export function pageFilterMisses(item: LibraryItem, f: PageFilters): string[] {
  const miss: string[] = []
  if (f.docType && item.documentType?.trim() !== f.docType) miss.push('type')
  if (f.status && statusTileOf(item) !== f.status) miss.push('status')
  for (const k of LENS_PARAMS) {
    const v = f.lens[k]
    if (v && !lensIdsOf(item, k).includes(v)) miss.push(k)
  }
  return miss
}
