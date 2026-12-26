// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Which changelog entries a reader has not seen yet (their last seen version is kept in
 * useVersionStore). Moved here from the retired What's New pop-up (6 Dec 2026).
 */
import { getCurrentVersion } from '@/store/useVersionStore'
import type { PersonaId } from '@/data/learningPersonas'
import {
  ALL_CHANGELOG_VERSIONS,
  compareChangelogVersion,
  type ChangelogEntry,
  type ChangelogSection,
  type SectionType,
} from '@/utils/changelogParser'

/**
 * The changelog entries the reader has not seen yet, merged by section and filtered to a role.
 * Used by the mobile ⋯ unread dot (Mobile/shell/mobileWhatsNew.ts) and My Work's updates; the
 * Home page's "Updated to …" line opens the changelog itself.
 */
export function getUnseenChangelogSections(
  lastSeenVersion: string | null,
  personaId: PersonaId | null
): ChangelogSection[] {
  // Collect entries from all versions newer than lastSeenVersion, capped at
  // what's actually running. This repo's own workflow writes entries into a
  // numbered "provisional" heading progressively as features ship, then
  // bumps package.json later at release — so CHANGELOG.md routinely has a
  // top section ahead of the deployed app version for a while. Without the
  // cap, that section is permanently "newer" than lastSeenVersion can ever
  // be (markAllSeen can only set it to the CURRENT app version), so the
  // unread indicator becomes undismissable for every real visitor until the
  // version bump — a live bug this exact case caught. The literal
  // `Unreleased` marker is exempt from the cap: it is always treated as
  // newer than any released version, by design, so in-progress entries
  // under that literal heading still surface automatically.
  const currentVersion = getCurrentVersion()
  const isReleasable = (v: string) =>
    v === 'Unreleased' || compareChangelogVersion(v, currentVersion) <= 0
  const unseenVersions = lastSeenVersion
    ? ALL_CHANGELOG_VERSIONS.filter(
        (v) => compareChangelogVersion(v.version, lastSeenVersion) > 0 && isReleasable(v.version)
      )
    : ALL_CHANGELOG_VERSIONS.filter((v) => isReleasable(v.version)).slice(0, 1) // fallback: show latest releasable only

  // Merge all sections across unseen versions
  const mergedSections = new Map<SectionType, ChangelogEntry[]>()
  for (const v of unseenVersions) {
    for (const section of v.sections) {
      const existing = mergedSections.get(section.type) ?? []
      existing.push(...section.entries)
      mergedSections.set(section.type, existing)
    }
  }

  // Filter by persona if set
  const sections: ChangelogSection[] = []
  for (const [type, entries] of mergedSections) {
    const filtered = personaId
      ? entries.filter(
          (e) =>
            e.meta.personas.length === 0 ||
            e.meta.personas.includes('all') ||
            e.meta.personas.includes(personaId)
        )
      : entries
    if (filtered.length > 0) {
      sections.push({ type, entries: filtered })
    }
  }

  return sections
}
