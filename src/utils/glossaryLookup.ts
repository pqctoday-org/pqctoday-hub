// SPDX-License-Identifier: AGPL-3.0-only
import type { GlossaryTerm } from '@/data/glossary/types'
import { normalizeSearchKey } from './searchRanking'

/**
 * Normalize '.', '-', '_', '/' and whitespace runs into single spaces (lowercased)
 * so standard identifiers like "CSWP.39" match "CSWP 39" and "FIPS-203" matches "FIPS 203".
 */
export function normalizeGlossaryKey(value: string): string {
  return normalizeSearchKey(value)
}

/**
 * Preserve exact canonical names before considering acronym aliases. An alias
 * without its own canonical entry is usable only when it names one distinct
 * canonical term. Punctuation-normalized keys ('.', '-', '_', '/', whitespace)
 * are also indexed when unambiguous so queries like "CSWP.39" or "FIPS-203"
 * resolve cleanly. This resolves identity, not the intended domain of prose;
 * it does not merge, rank or review duplicate canonical definitions.
 */
export function buildGlossaryLookup(terms: readonly GlossaryTerm[]): Map<string, GlossaryTerm> {
  const canonical = new Map(terms.map((term) => [term.term.toLowerCase(), term]))
  const aliasOwners = new Map<string, Set<string>>()
  const registerAlias = (alias: string, ownerKey: string) => {
    if (!alias || canonical.has(alias)) return
    const owners = aliasOwners.get(alias) ?? new Set<string>()
    owners.add(ownerKey)
    aliasOwners.set(alias, owners)
  }

  for (const term of terms) {
    const ownerKey = term.term.toLowerCase()
    const normTerm = normalizeGlossaryKey(term.term)
    if (normTerm !== ownerKey) {
      registerAlias(normTerm, ownerKey)
    }
    if (!term.acronym) continue
    const alias = term.acronym.toLowerCase()
    registerAlias(alias, ownerKey)
    const normAlias = normalizeGlossaryKey(term.acronym)
    if (normAlias !== alias) {
      registerAlias(normAlias, ownerKey)
    }
  }
  const lookup = new Map(canonical)
  for (const [alias, owners] of aliasOwners) {
    if (owners.size !== 1) continue
    const owner = owners.values().next().value
    const entry = owner === undefined ? undefined : canonical.get(owner)
    if (entry) lookup.set(alias, entry)
  }
  return lookup
}

/**
 * Look up a glossary term by exact name/acronym first, falling back to
 * punctuation-normalized lookup (e.g. "CSWP.39" -> "CSWP 39", "FIPS-203" -> "FIPS 203").
 */
export function lookupGlossaryTerm(
  lookup: ReadonlyMap<string, GlossaryTerm>,
  query: string
): GlossaryTerm | undefined {
  const exact = query.trim().toLowerCase()
  if (!exact) return undefined
  const direct = lookup.get(exact)
  if (direct) return direct
  const normalized = normalizeGlossaryKey(query)
  return normalized ? lookup.get(normalized) : undefined
}
