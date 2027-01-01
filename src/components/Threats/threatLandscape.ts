// SPDX-License-Identifier: AGPL-3.0-only
/**
 * What the Industry Landscape holds for a record's sector: its use cases, and the lesson most of
 * them name. Both sides of the Threats page and the Landscape use one list of sector names.
 */
import { MODULE_CATALOG } from '@/components/PKILearning/moduleData'
import { learnHref } from '@/components/Algorithms/learnHref'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { landscapeHref } from './threatsUrlParams'

export interface LandscapeUseCaseLink {
  id: string
  label: string
  href: string
}

/** The sector's use cases, each with the address that opens it in the Landscape. */
export function landscapeUseCases(industry: string): LandscapeUseCaseLink[] {
  return loadIndustryLandscape()
    .useCases.filter((u) => u.industry === industry)
    .map((u) => ({
      id: u.useCaseId,
      label: u.useCaseLabel,
      href: landscapeHref(industry, u.useCaseId),
    }))
}

/** The lesson most of the sector's use cases name, or null when they name none. */
export function sectorLesson(
  industry: string
): { slug: string; title: string; href: string } | null {
  const counts = new Map<string, number>()
  for (const u of loadIndustryLandscape().useCases)
    if (u.industry === industry && u.learnModuleId)
      counts.set(u.learnModuleId, (counts.get(u.learnModuleId) ?? 0) + 1)
  const [slug] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0] ?? []
  // eslint-disable-next-line security/detect-object-injection -- catalog lookup by id
  const mod = slug ? MODULE_CATALOG[slug] : undefined
  return slug && mod ? { slug, title: mod.title, href: learnHref(slug, industry) } : null
}
