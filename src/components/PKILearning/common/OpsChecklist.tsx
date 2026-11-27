// SPDX-License-Identifier: AGPL-3.0-only
import { ScenarioComparison } from './executive/ScenarioComparison'
import React, { useState, useCallback, useMemo } from 'react'
import { Wrench, ChevronDown, ChevronRight } from 'lucide-react'
import { RecordExportBar } from '@/components/grammar'
import {
  ARTIFACT_STORE_NAME,
  downloadArtifact,
  downloadMenuFormats,
  useOpenCommandCenter,
  type ExportFormat,
} from './executive/artifactDownload'
import { Button } from '@/components/ui/button'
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
  onSave?: (payload: { markdown: string; checkedItems: string[] }) => void
  /** Restore-on-mount half of the save/restore pair — the caller's own
   *  `useSavedArtifactInputs('<type>')` read-back. Omit to start unchecked
   *  (the pre-existing behavior for callers with no persistence at all). */
  initialCheckedItems?: string[]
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
}) => {
  const { selectedPersona } = usePersonaStore()
  const isOps = selectedPersona === 'ops'

  const [checkedItems, setCheckedItems] = useState<Set<string>>(() => new Set(initialCheckedItems))
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(sections.map((s) => s.title))
  )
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
  const progress = totalItems > 0 ? (checkedCount / totalItems) * 100 : 0

  const toggleItem = useCallback((id: string) => {
    setCheckedItems((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const toggleSection = useCallback((sectionTitle: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev)
      if (next.has(sectionTitle)) next.delete(sectionTitle)
      else next.add(sectionTitle)
      return next
    })
  }, [])

  const buildMarkdown = useCallback(
    () => buildChecklistMarkdown(title, description, sections, checkedItems),
    [title, description, sections, checkedItems]
  )

  const handleCopyMarkdown = useCallback(async () => {
    const ok = await copyToClipboard(buildMarkdown())
    if (!ok) return
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [buildMarkdown])

  const currentKey = useMemo(() => Array.from(checkedItems).sort().join('|'), [checkedItems])
  const editedSince = wasSaved && lastSavedKey !== null && currentKey !== lastSavedKey

  const handleSave = useCallback(() => {
    if (!onSave || (lastSavedKey !== null && currentKey === lastSavedKey)) return
    onSave({ markdown: buildMarkdown(), checkedItems: Array.from(checkedItems) })
    setLastSavedKey(currentKey)
    setWasSaved(true)
    setSavedAt(Date.now())
  }, [onSave, buildMarkdown, checkedItems, currentKey, lastSavedKey])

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
        'glass-panel p-6 space-y-4',
        isOps && 'border-l-2 border-l-primary bg-primary/5'
      )}
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Wrench size={20} className="text-primary" aria-hidden="true" />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold text-foreground">{title}</h2>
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
            downloads={downloadMenuFormats(undefined, {}).map((d) => ({
              ...d,
              onSelect: () => handleDownload(d.id),
            }))}
          />
        </div>
      </div>

      <ScenarioComparison reportId={title} report={buildMarkdown()} />
      {/* Progress bar */}
      <div
        className="w-full bg-muted rounded-full h-2"
        role="progressbar"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Checklist progress: ${checkedCount} of ${totalItems} items complete`}
      >
        <div
          className="bg-primary h-2 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Sections */}
      {sections.map((section) => {
        const isExpanded = expandedSections.has(section.title)
        const sectionChecked = section.items.filter((i) => checkedItems.has(i.id)).length

        return (
          <div key={section.title} className="border border-border rounded-lg overflow-hidden">
            <Button
              variant="ghost"
              onClick={() => toggleSection(section.title)}
              className="w-full flex items-center justify-between p-3 h-auto rounded-none text-left"
              aria-expanded={isExpanded}
            >
              <div className="flex items-center gap-2">
                {isExpanded ? (
                  <ChevronDown size={16} className="text-muted-foreground" />
                ) : (
                  <ChevronRight size={16} className="text-muted-foreground" />
                )}
                <span className="font-medium text-foreground">{section.title}</span>
              </div>
              <span className="text-xs text-muted-foreground">
                {sectionChecked}/{section.items.length}
              </span>
            </Button>

            {isExpanded && (
              <div className="border-t border-border p-3 space-y-2">
                {section.items.map((item) => (
                  <label
                    key={item.id}
                    className={cn(
                      'flex items-start gap-3 p-2 rounded-md hover:bg-muted/30 cursor-pointer transition-colors',
                      item.critical && 'border border-destructive/30 bg-destructive/5'
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={checkedItems.has(item.id)}
                      onChange={() => toggleItem(item.id)}
                      className="mt-0.5 h-4 w-4 rounded border-border text-primary focus:ring-primary"
                    />
                    <div className="flex-1 min-w-0">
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
                ))}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
