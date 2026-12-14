// SPDX-License-Identifier: AGPL-3.0-only
import { resolvePreviewRole } from '@/services/journey/previewRole'
import { learnModeParam } from '@/lib/learnModeParam'
import { parseFacets } from '@/data/learnFacets'

export const LEARN_TABS = [
  { slug: 'path', label: 'Your path' },
  { slug: 'role-map', label: 'Role map' },
  { slug: 'browse', label: 'All modules' },
  { slug: 'my-work', label: 'My work' },
  { slug: 'updates', label: 'Updates' },
] as const
export const LEARN_SUMMARY =
  'One guided path through post-quantum cryptography — tuned to your role.'

export type Tab = (typeof LEARN_TABS)[number]['slug']

export function tabFromParams(params: URLSearchParams, opening: Tab): Tab {
  const tabParam = params.get('tab')
  if (tabParam && LEARN_TABS.some((t) => t.slug === tabParam)) return tabParam as Tab
  const mode = learnModeParam(params)
  if (mode === 'browse') return 'browse'
  if (mode === 'journey' || params.get('view') === 'journey') {
    const view = params.get('jview')
    if (view) return view === 'role-map' || view === 'my-work' || view === 'updates' ? view : 'path'
    return resolvePreviewRole(params.get('role')) ? 'role-map' : 'path'
  }
  if (mode === 'mypath' || mode === 'guided') return 'path'
  const { stage, area } = parseFacets(params)
  if (
    params.get('view') === 'nice' ||
    params.has('track') ||
    params.has('q') ||
    stage !== null ||
    area !== null
  )
    return 'browse'
  return opening
}
