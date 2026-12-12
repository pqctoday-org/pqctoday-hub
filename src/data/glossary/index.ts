// SPDX-License-Identifier: AGPL-3.0-only
// Glossary data loader — lazy-loads category JSON files on demand.
//
// Usage:
//   import { loadGlossary, loadCuriousGlossary, loadPkcs11Glossary } from '@/data/glossary'
//   const terms = await loadGlossary()         // all terms
//   const curious = await loadCuriousGlossary() // simplified definitions
//   const pkcs11 = await loadPkcs11Glossary()   // PKCS#11 chip terms
//
// Each category is loaded individually and cached after first load.

import type { GlossaryTerm, GlossaryChipTerm } from './types'

export type { GlossaryTerm, GlossaryChipTerm }

// ── Cached promises — each category is fetched at most once ──────────────────

let _allTermsCache: GlossaryTerm[] | null = null
let _termsByIdCache: Map<string, GlossaryTerm> | null = null
let _curiousCache: Record<string, string> | null = null
let _pkcs11Cache: GlossaryChipTerm[] | null = null

// ── Category loaders ─────────────────────────────────────────────────────────

const loadCategory = async (category: string): Promise<GlossaryTerm[]> => {
  const loaders: Record<string, () => Promise<{ default: unknown }>> = {
    algorithms: () => import('./algorithms.json'),
    protocols: () => import('./protocols.json'),
    standards: () => import('./standards.json'),
    concepts: () => import('./concepts.json'),
    organizations: () => import('./organizations.json'),
  }
  const mod = await loaders[category]?.()
  return (mod?.default ?? []) as GlossaryTerm[]
}

/** Load all glossary terms from all categories. Cached after first call. */
export const loadGlossary = async (): Promise<GlossaryTerm[]> => {
  if (_allTermsCache) return _allTermsCache

  const [algorithms, protocols, standards, concepts, organizations] = await Promise.all([
    loadCategory('algorithms'),
    loadCategory('protocols'),
    loadCategory('standards'),
    loadCategory('concepts'),
    loadCategory('organizations'),
  ])

  _allTermsCache = [...algorithms, ...protocols, ...standards, ...concepts, ...organizations]
  return _allTermsCache
}

/**
 * Retired duplicate glossary IDs mapped to their canonical replacement ID so
 * existing deep links and external references continue to resolve cleanly.
 */
const RETIRED_GLOSSARY_ID_ALIASES = new Map<string, string>([
  ['cc', 'common-criteria'],
  ['digital-signature', 'digital-signatures'],
  ['ecc', 'elliptic-curve-cryptography'],
  ['eidas-2-0', 'eidas'],
  ['kem', 'key-encapsulation-mechanism'],
  ['lms-hss', 'lms'],
  ['nis2', 'nis2-directive'],
  ['oidc', 'openid-connect'],
  ['pki', 'public-key-infrastructure'],
  ['wots', 'winternitz-one-time-signature'],
])

/** Load one glossary term by its permanent id (or retired alias). */
export const loadGlossaryTermById = async (id: string): Promise<GlossaryTerm | undefined> => {
  if (!_termsByIdCache) {
    _termsByIdCache = new Map((await loadGlossary()).map((term) => [term.id, term]))
  }
  const canonicalId = RETIRED_GLOSSARY_ID_ALIASES.get(id) ?? id
  return _termsByIdCache.get(canonicalId)
}

/** Load a single category of glossary terms. */
export const loadGlossaryCategory = async (
  category: GlossaryTerm['category']
): Promise<GlossaryTerm[]> => {
  return loadCategory(category + 's')
}

/**
 * Load the simplified "Curious Explorer" glossary: plain-language definitions keyed by the name a
 * reader looks up (a term's name, or its acronym where that is worded differently). Built from the
 * `plainDefinition` and `plainDefinitionAcronym` fields of the main terms, so each definition is
 * stored once. Cached after first call.
 */
export const loadCuriousGlossary = async (): Promise<Record<string, string>> => {
  if (_curiousCache) return _curiousCache
  const curious: Record<string, string> = {}
  for (const term of await loadGlossary()) {
    if (term.plainDefinition) curious[term.term] = term.plainDefinition
    if (term.plainDefinitionAcronym && term.acronym)
      curious[term.acronym] = term.plainDefinitionAcronym
  }
  _curiousCache = curious
  return _curiousCache
}

/** Load the PKCS#11 chip term glossary. Cached after first call. */
export const loadPkcs11Glossary = async (): Promise<GlossaryChipTerm[]> => {
  if (_pkcs11Cache) return _pkcs11Cache
  const mod = await import('./pkcs11.json')
  _pkcs11Cache = (mod.default ?? []) as GlossaryChipTerm[]
  return _pkcs11Cache
}

// ── Synchronous access (for backward compatibility during migration) ─────────
// parseGlossary.tsx builds a regex at module load time, which requires synchronous
// access. We provide a sync getter that returns [] until the async load completes,
// then triggers a re-build.

let _syncTerms: GlossaryTerm[] = []
let _syncLoaded = false

/** Synchronous access to glossary terms. Returns [] until loadGlossary() resolves. */
export const getGlossaryTermsSync = (): GlossaryTerm[] => {
  if (!_syncLoaded) {
    _syncLoaded = true
    loadGlossary().then((terms) => {
      _syncTerms = terms
    })
  }
  return _syncTerms
}

/**
 * Initialize glossary synchronously — call this early in app startup.
 * Returns a promise that resolves when all terms are loaded.
 */
export const initGlossary = async (): Promise<GlossaryTerm[]> => {
  const terms = await loadGlossary()
  _syncTerms = terms
  _syncLoaded = true
  return terms
}
