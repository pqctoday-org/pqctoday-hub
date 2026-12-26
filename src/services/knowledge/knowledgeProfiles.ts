// SPDX-License-Identifier: AGPL-3.0-only

/**
 * Sourced entity profiles (`public/data/knowledge-profiles.json`, schema `knowledge-profiles/1`).
 * Fetched lazily once on demand and cached. If the file is not yet present or fails to load,
 * loaders resolve cleanly to an empty map / null without throwing.
 */

export interface EntityProfileFact {
  text: string
  source_id: string
}

export interface EntityProfile {
  id: string
  type: string
  label: string
  summary: string
  facts: EntityProfileFact[]
  time_span?: string
  provenance?: string
}

export interface KnowledgeProfilesDoc {
  schema: string
  counts: Record<string, number>
  profiles: Record<string, EntityProfile>
}

let profilesPromise: Promise<Record<string, EntityProfile>> | null = null

/**
 * Fetch and cache the entity profiles map from `/data/knowledge-profiles.json`.
 * Never throws: returns `{}` if the file is absent, unreachable, or malformed.
 */
export function loadKnowledgeProfiles(
  url = '/data/knowledge-profiles.json'
): Promise<Record<string, EntityProfile>> {
  profilesPromise ??= (async () => {
    try {
      const res = await fetch(url)
      if (!res.ok) return {}
      const doc = (await res.json()) as Partial<KnowledgeProfilesDoc> | null
      if (!doc || typeof doc !== 'object' || !doc.profiles || typeof doc.profiles !== 'object') {
        return {}
      }
      return doc.profiles
    } catch {
      return {}
    }
  })()
  return profilesPromise
}

/** Look up a single entity profile by its canonical knowledge tag, or `null` when unavailable. */
export async function getEntityProfile(id: string): Promise<EntityProfile | null> {
  if (!id) return null
  const profiles = await loadKnowledgeProfiles()
  if (!Object.hasOwn(profiles, id)) return null
  return profiles[id] ?? null // eslint-disable-line security/detect-object-injection
}

/** Clear the cached profiles promise (for unit tests). */
export function forgetKnowledgeProfiles(): void {
  profilesPromise = null
}
