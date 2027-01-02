// SPDX-License-Identifier: AGPL-3.0-only
import { ScenarioComparison } from './executive/ScenarioComparison'
import React, { useState, useCallback, useMemo } from 'react'
import { Wrench } from 'lucide-react'
import {
  AccordionGroup,
  EvidenceChip,
  RecordExportBar,
  type RecordExportBarProps,
  StatTiles,
  slugify,
  useToolUrlParamOrLocal,
} from '@/components/grammar'
import { PreFilledBanner } from '@/components/BusinessCenter/widgets/PreFilledBanner'
import { useToolStart, useToolStartFrame } from '@/components/BusinessCenter/lib/toolSeedContext'
import {
  ARTIFACT_STORE_NAME,
  downloadArtifact,
  downloadMenuFormats,
  useOpenCommandCenter,
  type ExportFormat,
} from './executive/artifactDownload'
import { usePersonaStore } from '@/store/usePersonaStore'
import { cn } from '@/lib/utils'
import { copyToClipboard } from '@/utils/clipboard'

export interface ChecklistItem {
  id: string
  label: string
  detail?: string
  critical?: boolean
}

export interface ChecklistSection {
  title: string
  items: ChecklistItem[]
}

interface OpsChecklistProps {
  title: string
  description: string
  sections: ChecklistSection[]
  /** When provided, renders a "Save to Command Center" button that hands back the
   *  rendered markdown + the set of checked item ids so the caller can persist
   *  an executive artifact. Omit to hide the button (back-compat default). */
  onSave?: (payload: { markdown: string; checkedItems: string[]; sample?: boolean }) => void
  /** Restore-on-mount half of the save/restore pair — the caller's own
   *  `useSavedArtifactInputs('<type>')` read-back. Omit to start unchecked
   *  (the pre-existing behavior for callers with no persistence at all). */
  initialSample?: boolean
  sampleItems?: string[]
  initialCheckedItems?: string[]
  extraDownloads?: RecordExportBarProps['downloads']
  onPrint?: () => void
}

/** Extracted (07192026, Batch 3) so the simulation's real-tool doc generator
 *  renders THIS logic — the component's own buildMarkdown delegates here. */
export function buildChecklistMarkdown(
  title: string,
  description: string,
  sections: ChecklistSection[],
  checkedItems: Set<string>
): string {
  const lines = [`# ${title}`, '', description, '']
  for (const section of sections) {
    lines.push(`## ${section.title}`, '')
    for (const item of section.items) {
      const checked = checkedItems.has(item.id) ? 'x' : ' '
      lines.push(`- [${checked}] ${item.label}`)
      if (item.detail) lines.push(`  - ${item.detail}`)
    }
    lines.push('')
  }
  return lines.join('\n')
}

export const OpsChecklist: React.FC<OpsChecklistProps> = ({
  title,
  description,
  sections,
  onSave,
  initialCheckedItems,
  initialSample = false,
  sampleItems,
  extraDownloads = [],
  onPrint,
}) => {
  const { selectedPersona } = usePersonaStore()
  const isOps = selectedPersona === 'ops'

  const [checkedItems, setCheckedItems] = useState<Set<string>>(() => new Set(initialCheckedItems))
  const [sample, setSample] = useState(initialSample)
  useToolStart({
    loadSample: sampleItems
      ? () => {
          setCheckedItems(new Set(sampleItems))
          setSample(true)
        }
      : undefined,
  })
  // Inside the Business tool frame the open group is ?group=; elsewhere the part keeps it itself.
  const routed = useToolStartFrame()
  const [urlGroup, setUrlGroup] = useToolUrlParamOrLocal('group', undefined, routed)
  const [copied, setCopied] = useState(false)
  // Persistent done-state keyed on the checked items (survives further edits).
  // Seeded from a restored save so reopening this checklist right after
  // saving doesn't show "not yet saved" for state that already is.
  const initialKey = useMemo(
    () => (initialCheckedItems ? [...initialCheckedItems].sort().join('|') : null),
    [initialCheckedItems]
  )
  const [wasSaved, setWasSaved] = useState(initialKey !== null)
  const [savedAt, setSavedAt] = useState<number | undefined>(undefined)
  const openCommandCenter = useOpenCommandCenter()
  const [lastSavedKey, setLastSavedKey] = useState<string | null>(initialKey)

  const totalItems = useMemo(() => sections.reduce((sum, s) => sum + s.items.length, 0), [sections])
  const checkedCount = checkedItems.size

  const toggleItem = useCallback((id: string) => {
    setCheckedItems((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const buildMarkdown = useCallback(() => {
    const markdown = buildChecklistMarkdown(title, description, sections, checkedItems)
    return sample ? 'Sample data\n\n' + markdown : markdown
  }, [title, description, sections, checkedItems, sample])

  const handleCopyMarkdown = useCallback(async () => {
    const ok = await copyToClipboard(buildMarkdown())
    if (!ok) return
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [buildMarkdown])

  const currentKey = useMemo(
    () => JSON.stringify([sample, Array.from(checkedItems).sort()]),
    [checkedItems, sample]
  )
  const editedSince = wasSaved && lastSavedKey !== null && currentKey !== lastSavedKey

  const handleSave = useCallback(() => {
    // An unchanged checklist still saves: a Simulation run counts it as this quarter's review.
    if (!onSave) return
    onSave({
      markdown: buildMarkdown(),
      checkedItems: Array.from(checkedItems),
      ...(sample ? { sample: true } : {}),
    })
    setLastSavedKey(currentKey)
    setWasSaved(true)
    setSavedAt(Date.now())
  }, [onSave, buildMarkdown, checkedItems, currentKey, sample])

  const handleDownload = useCallback(
    (format: ExportFormat) => {
      const filename = title.replace(/[^A-Za-z0-9-_ ]/g, '').trim() || 'checklist'
      return downloadArtifact(format, { markdown: buildMarkdown(), filename, title })
    },
    [buildMarkdown, title]
  )

  return (
    <div
      className={cn(
        'glass-panel @container p-6 space-y-4',
        isOps && 'border-l-2 border-l-primary bg-primary/5'
      )}
    >
      {sample && (
        <PreFilledBanner
          summary="Sample data"
          onClear={() => {
            setCheckedItems(new Set())
            setSample(false)
          }}
        />
      )}
      <div className="flex flex-col @[840px]:flex-row items-start @[840px]:items-center justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <Wrench size={20} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="type-section-title">{title}</h2>
              {isOps && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/30">
                  Ops Guide
                </span>
              )}
            </div>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">
            {checkedCount}/{totalItems}
          </span>
          <RecordExportBar
            onSave={onSave ? handleSave : undefined}
            saved={
              wasSaved
                ? { store: ARTIFACT_STORE_NAME, at: savedAt, onOpen: openCommandCenter }
                : undefined
            }
            editedSinceSave={editedSince}
            onCopy={handleCopyMarkdown}
            copied={copied}
            downloads={[
              ...downloadMenuFormats(undefined, {}).map((d) => ({
                ...d,
                onSelect: () => handleDownload(d.id),
              })),
              ...extraDownloads,
            ]}
            onPrint={onPrint}
          />
        </div>
      </div>

      <ScenarioComparison reportId={title} report={buildMarkdown()} />
      <StatTiles
        title="Progress"
        tiles={[
          {
            id: 'done',
            label: 'Done',
            value: `${checkedCount} of ${totalItems}`,
            origin: { word: sample ? 'Sample' : 'Yours' },
          },
          {
            id: 'open',
            label: 'Still open',
            value: String(totalItems - checkedCount),
            origin: { word: sample ? 'Sample' : 'Yours' },
          },
          {
            id: 'groups-done',
            label: 'Groups finished',
            value: `${sections.filter((x) => x.items.every((i) => checkedItems.has(i.id))).length} of ${sections.length}`,
            origin: { word: sample ? 'Sample' : 'Yours' },
          },
          {
            id: 'critical-open',
            label: 'Critical items still open',
            value: String(
              sections.reduce(
                (n, x) => n + x.items.filter((i) => i.critical && !checkedItems.has(i.id)).length,
                0
              )
            ),
            origin: { word: sample ? 'Sample' : 'Yours' },
          },
        ]}
      />

      <AccordionGroup
        title={title}
        hideTitle
        openId={
          sections.map((x) => slugify(x.title)).find((id) => id === urlGroup) ??
          (sections[0] ? slugify(sections[0].title) : null)
        }
        onOpenChange={(id) =>
          setUrlGroup(id === null || (sections[0] && id === slugify(sections[0].title)) ? null : id)
        }
        items={sections.map((section) => {
          const sectionChecked = section.items.filter((i) => checkedItems.has(i.id)).length
          return {
            id: slugify(section.title),
            title: (
              <>
                <span>{section.title}</span>{' '}
                <span className="ml-2 type-small font-normal text-muted-foreground">
                  {sectionChecked}/{section.items.length}
                </span>
              </>
            ),
            content: (
              <div className="space-y-2 pt-2">
                {section.items.map((item) => (
                  <div
                    key={item.id}
                    className={cn(
                      'flex items-start gap-2 rounded-md p-2',
                      item.critical && 'border border-destructive/30 bg-destructive/5'
                    )}
                  >
                    <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={checkedItems.has(item.id)}
                        onChange={() => toggleItem(item.id)}
                        className="mt-0.5 h-4 w-4 rounded border-border text-primary focus:ring-primary"
                      />
                      <div className="min-w-0 flex-1">
                        <span
                          className={cn(
                            'text-sm text-foreground',
                            checkedItems.has(item.id) && 'line-through text-muted-foreground'
                          )}
                        >
                          {item.label}
                        </span>
                        {item.detail && (
                          <p className="text-xs text-muted-foreground mt-0.5">{item.detail}</p>
                        )}
                      </div>
                    </label>
                    <EvidenceChip word={checkedItems.has(item.id) ? 'Recorded' : 'Planned'} />
                  </div>
                ))}
              </div>
            ),
          }
        })}
      />
    </div>
  )
}
