// SPDX-License-Identifier: AGPL-3.0-only
// The Industry Landscape's text search: every word must appear in the use case's name, industry,
// summary, protocols or algorithms.
import type { IndustryUseCase } from '../../data/industryLandscapeData'
import { PROTOCOL_MATRIX } from '../../data/pqcProtocolMatrix'

const PROTOCOL_NAMES = new Map(PROTOCOL_MATRIX.map((p) => [p.id, p.name]))

const cache = new WeakMap<IndustryUseCase, string>()

function searchText(u: IndustryUseCase): string {
  const known = cache.get(u)
  if (known !== undefined) return known
  const protocols = [...u.protocolsCurrent, ...u.protocolsTarget]
  const text = [
    u.useCaseLabel,
    u.industry,
    u.summary,
    ...protocols,
    ...protocols.map((id) => PROTOCOL_NAMES.get(id) ?? ''),
    ...u.classicalMechanisms,
    ...u.pqcMechanisms,
    ...u.classicalParameters,
    ...u.pqcParameters,
  ]
    .join('\n')
    .toLowerCase()
  cache.set(u, text)
  return text
}

export function searchUseCases(
  useCases: readonly IndustryUseCase[],
  query: string
): IndustryUseCase[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  return useCases.filter((u) => words.every((w) => searchText(u).includes(w)))
}
