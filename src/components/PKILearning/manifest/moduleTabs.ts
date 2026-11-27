// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The six module tabs, their fixed order and their address slugs (UX grammar v2.1, sections 3.2
 * and 6.2). A module may leave a tab out; it never reorders the rest. The address carries the
 * slug of the visible label, so Tools & Products is `?tab=tools-products`; the old `?tab=tools`
 * keeps working as an alias.
 */
import { slugify } from '@/components/grammar/url/recordUrl'

/** The tab values, in the fixed order. */
export const MODULE_TAB_ORDER = [
  'learn',
  'visual',
  'workshop',
  'exercises',
  'references',
  'tools',
] as const

export type ModuleTabValue = (typeof MODULE_TAB_ORDER)[number]

/** The visible label of each tab: the slug of this label is its address. */
export const MODULE_TAB_LABEL: Record<ModuleTabValue, string> = {
  learn: 'Learn',
  visual: 'Visual',
  workshop: 'Workshop',
  exercises: 'Exercises',
  references: 'References',
  tools: 'Tools & Products',
}

/** The slug a tab has in the address: the slug of its visible label. */
export function moduleTabSlug(value: string): string {
  const label = (MODULE_TAB_LABEL as Record<string, string | undefined>)[value] // eslint-disable-line security/detect-object-injection
  return label ? slugify(label) : value
}

/**
 * The tab value an address names: the slug of a tab's label (`tools-products`) or its older value
 * (`tools`). Null for anything else.
 */
export function moduleTabFromParam(param: string | null | undefined): ModuleTabValue | null {
  if (!param) return null
  const hit = MODULE_TAB_ORDER.find((v) => v === param || moduleTabSlug(v) === param)
  return hit ?? null
}

/** Puts tabs in the fixed order; a tab that is not one of the six keeps its place after them. */
export function orderModuleTabs<T extends { value: string }>(tabs: readonly T[]): T[] {
  const rank = (v: string) => {
    const i = (MODULE_TAB_ORDER as readonly string[]).indexOf(v)
    return i === -1 ? MODULE_TAB_ORDER.length : i
  }
  return [...tabs].sort((a, b) => rank(a.value) - rank(b.value))
}
