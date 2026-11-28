// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { Chip, RecordList } from '@/components/grammar'
import { ALL_CHANGELOG_VERSIONS } from '@/utils/changelogParser'
import { formatDate } from '@/lib/format'

/** A release's first sentence, without markdown, for the one-line summary under its version. */
function firstLine(text: string): string {
  const plain = text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[`*_]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  const end = plain.search(/[.!?](\s|$)/)
  return end > 0 ? plain.slice(0, end + 1) : plain
}

/**
 * Updates, first block: the releases that changed Learn (the changelog entries that name a Learn
 * page), newest first, 25 at a time. The reader's own notices and the lesson comparison stay below.
 */
export function LearnReleasesBlock() {
  const navigate = useNavigate()
  const releases = useMemo(
    () =>
      ALL_CHANGELOG_VERSIONS.filter((v) =>
        v.sections.some((s) =>
          s.entries.some((e) => e.meta.views.some((p) => p.startsWith('/learn')))
        )
      ),
    []
  )
  return (
    <RecordList
      title="Updates"
      aside="releases that changed Learn"
      initialSize={8}
      rows={releases}
      emptyThing="releases that changed Learn"
      toRow={(v) => ({
        tag: `v${v.version}`,
        title: `PQC Today v${v.version}`,
        before: <Chip family="category" word="Release" />,
        chips: <Chip family="category" word={formatDate(v.date, 'day', { relative: false })} />,
        meta: [
          firstLine(
            v.sections
              .flatMap((s) => s.entries)
              .find((e) => e.meta.views.some((p) => p.startsWith('/learn')))?.title ||
              v.summary ||
              ''
          ),
        ],
      })}
      onOpen={(tag) => navigate(`/changelog#${tag}`)}
    />
  )
}
