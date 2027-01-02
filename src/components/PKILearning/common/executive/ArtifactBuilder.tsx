// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, useCallback, useEffect, useId, useMemo, useRef } from 'react'
import {
  AccordionGroup,
  BlockFrame,
  SeededFromLine,
  EvidenceChip,
  FramePanel,
  Heading,
  PickerField,
  RecordExportBar,
  SegmentedControl,
  StatTiles,
  StepStrip,
  WizardStep,
  useToolUrlParamOrLocal,
  verbLabel,
} from '@/components/grammar'
import { useToolStart, useToolStartFrame } from '@/components/BusinessCenter/lib/toolSeedContext'
import { useAssessmentStore } from '@/store/useAssessmentStore'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  ARTIFACT_AUTOSAVE_DELAY_MS,
  ExportableArtifact,
  setArtifactDirty,
  useHasUserInteracted,
} from './ExportableArtifact'
import {
  ARTIFACT_STORE_NAME,
  downloadArtifact,
  downloadMenuFormats,
  useOpenCommandCenter,
  type ExportFormat,
} from './artifactDownload'
import { isAutoRunFillActive } from '@/components/Simulation/autorun/autoRunFill'
import { MarkdownView } from '@/components/ui/MarkdownView'
import { DraftPreviewStamp } from './DraftPreviewStamp'
import { findUnresolvedPlaceholders } from '@/utils/unresolvedPlaceholders'
import { CitedText } from '@/components/common/CitedText'
import { formatDateStamp } from '@/lib/format'
import { copyToClipboard } from '@/utils/clipboard'
import { markSampleReport } from './toolSamples'
import { EmptyToolExport } from '@/components/BusinessCenter/widgets/EmptyToolExport'
import { PreFilledBanner } from '@/components/BusinessCenter/widgets/PreFilledBanner'
import { withEducationNoticeMarkdown } from '@/data/educationNotice'

export interface ArtifactField {
  id: string
  label: string
  type: 'text' | 'textarea' | 'select' | 'checklist' | 'date'
  placeholder?: string
  options?: { value: string; label: string }[]
  defaultValue?: string | string[]
  /** Short explanatory text rendered under the field — e.g. why a value is pre-filled. */
  helperText?: string
}

export interface ArtifactSection {
  id: string
  title: string
  description?: string
  fields: ArtifactField[]
}

export type ArtifactFormData = Record<string, Record<string, string | string[]>>
export interface ArtifactFieldEdit {
  sectionId: string
  fieldId: string
  /** Present only for an explicitly toggled checklist option. */
  optionValue?: string
}

interface ArtifactBuilderProps {
  title: string
  description?: string
  sections: ArtifactSection[]
  onExport?: (data: Record<string, Record<string, string | string[]>>) => void
  exportFilename?: string
  renderPreview?: (data: Record<string, Record<string, string | string[]>>) => string
  /** Structured CSV builder for the `.csv` export (RFC-4180 rows, not the markdown
   *  body). Mirrors `renderPreview` — called with the live form data whenever
   *  the `csv` format is offered. Audit C5. */
  renderCsv?: (data: Record<string, Record<string, string | string[]>>) => string
  /** Export formats offered on the preview action bar. Defaults to `['markdown']`.
   *  Artifacts with rich narrative structure (e.g., Board Pitch) can opt-in to
   *  `'pptx'` for a slide deck, or `'json'` for raw structured data. */
  exportFormats?: ('markdown' | 'json' | 'csv' | 'pptx' | 'docx' | 'pdf')[]
  /**
   * How the Edit lens lays out the sections. `panels` (default): every section in its own panel.
   * `groups`: an accordion of the sections, one open at a time (`?group=`). `steps`: a step strip
   * and one section at a time with Back and Next (`?step=`).
   */
  layout?: 'panels' | 'groups' | 'steps'
  /** Forward to ExportableArtifact — render PDF in A4 landscape for wide tables. Audit M4. */
  wideTable?: boolean
  /** Auto-run only: demo values overlaid on field defaults when a playthrough is active
   *  (keyed sectionId → fieldId). Ignored in normal manual use. */
  demoFill?: Record<string, Record<string, string | string[]>>
  /** Fictional form inputs used by a reader who explicitly chooses Load sample. */
  /** For routed document drafters, distinguishes an untouched template from a seeded document. */
  hasDocumentSeed?: boolean
  /** A routed guided planner stays blank until an edit, a real sample, or a restored plan. */
  guidedPlan?: boolean
  sampleFill?: ArtifactFormData
  /** Restore a previously-saved form snapshot (e.g. from `useSavedArtifactInputs`).
   *  Takes priority over `demoFill` and `field.defaultValue` in the lazy initializer. */
  initialData?: Record<string, Record<string, string | string[]>>
  /** Optional identity for caller-owned inputs (e.g. editable policy rules).
   *  Changes participate in Save/autosave without altering the form payload. */
  saveRevision?: string
  /** Opt-in caller-owned draft. Value and updater must be supplied together.
   *  Only actual edit handlers call onChange; initialization and exports do not. */
  controlledForm?: {
    value: ArtifactFormData
    onChange: (
      update: (previous: ArtifactFormData) => ArtifactFormData,
      edit: ArtifactFieldEdit
    ) => void
  }
}

const MODES = ['edit', 'preview'] as const

// Clearing an open plan keeps historical Command Center records. A tab-local flag prevents
// the last saved record from immediately reappearing after reload.
function rememberBlankPlan(key: string, blank: boolean) {
  try {
    if (blank) sessionStorage.setItem(key, '1')
    else sessionStorage.removeItem(key)
  } catch {
    // Storage can be unavailable in a private browser; the current form still works.
  }
}

export const ArtifactBuilder: React.FC<ArtifactBuilderProps> = ({
  title,
  description,
  sections,
  onExport,
  exportFilename = 'artifact',
  renderPreview,
  renderCsv,
  exportFormats = ['markdown'],
  wideTable = false,
  layout: requestedLayout = 'panels',
  demoFill,
  sampleFill = demoFill,
  hasDocumentSeed,
  guidedPlan = false,
  initialData,
  saveRevision,
  controlledForm,
}) => {
  const fieldNamespace = useId()
  // Inside the Business tool frame the lens, the open group and the step live in the address
  // (?mode=, ?group=, ?step=); elsewhere (a Learn module that embeds the tool) the part keeps them itself.
  const routed = useToolStartFrame()
  // Groups and steps are the Business tool layouts; a Learn module that embeds the tool keeps every section in its own panel.
  const showDocumentState = routed && hasDocumentSeed !== undefined
  const showPlanState = routed && guidedPlan
  const blankPlanKey = 'pqc-blank-plan:' + exportFilename
  const [ignoreSavedPlan] = useState(() => {
    try {
      return showPlanState && sessionStorage.getItem(blankPlanKey) === '1'
    } catch {
      return false
    }
  })
  const assessmentReady = useAssessmentStore((state) => state.assessmentStatus === 'complete')
  const [initialRevision, setInitialRevision] = useState(saveRevision)
  const [documentStarted, setDocumentStarted] = useState(() =>
    initialData?.__worksheet?.source === 'blank' || ignoreSavedPlan
      ? false
      : Boolean(initialData || hasDocumentSeed || isAutoRunFillActive())
  )
  const emptyDocument = showDocumentState && !documentStarted && initialRevision === saveRevision
  const emptyPlan = showPlanState && !documentStarted
  const layout = routed ? requestedLayout : 'panels'
  const [urlMode, setUrlMode] = useToolUrlParamOrLocal('mode', MODES, routed)
  const mode = urlMode ?? 'edit'
  const [urlGroup, setUrlGroup] = useToolUrlParamOrLocal('group', undefined, routed)
  const [urlStep, setUrlStep] = useToolUrlParamOrLocal('step', undefined, routed)
  const stepIndex = Math.min(
    Math.max((Number.parseInt(urlStep ?? '1', 10) || 1) - 1, 0),
    Math.max(sections.length - 1, 0)
  )
  // Persistent done-state keyed on the form snapshot (survives edits).
  const [wasSaved, setWasSaved] = useState(false)
  const [savedAt, setSavedAt] = useState<number | null>(null)
  const openCommandCenter = useOpenCommandCenter()
  const [lastSavedKey, setLastSavedKey] = useState<string | null>(null)
  const [internalFormData, setInternalFormData] = useState<
    Record<string, Record<string, string | string[]>>
  >(() => {
    // Auto-run: overlay demo values on the field defaults so the form opens filled.
    const fill = isAutoRunFillActive() ? demoFill : undefined
    const initial: Record<string, Record<string, string | string[]>> = {}
    for (const section of sections) {
      initial[section.id] = {}
      for (const field of section.fields) {
        const saved = ignoreSavedPlan ? undefined : initialData?.[section.id]?.[field.id]
        const demo = fill?.[section.id]?.[field.id]
        initial[section.id][field.id] =
          saved ??
          demo ??
          (emptyPlan ? undefined : field.defaultValue) ??
          (field.type === 'checklist' ? [] : '')
      }
    }
    if (!ignoreSavedPlan && initialData?.__worksheet?.source === 'sample')
      initial.__worksheet = { source: 'sample' }
    return initial
  })

  // A sample or an empty form owns its values. Never mix it with stored reader inputs.
  function replaceWithExample(example?: ArtifactFormData) {
    const next: ArtifactFormData = {}
    for (const section of sections) {
      next[section.id] = {}
      for (const field of section.fields) {
        next[section.id][field.id] =
          example?.[section.id]?.[field.id] ?? (field.type === 'checklist' ? [] : '')
      }
    }
    if (showPlanState) {
      rememberBlankPlan(blankPlanKey, !example)
      cancelPendingAutoSave()
      setWasSaved(false)
      setLastSavedKey(null)
      setUrlStep(null)
    }
    setDocumentStarted(Boolean(example))
    setInitialRevision(saveRevision)
    if (example) next.__worksheet = { source: 'sample' }
    else if (showDocumentState) next.__worksheet = { source: 'blank' }
    setInternalFormData(next)
  }

  // "Seed from my assessment": every field back at the default the sections now carry, which the
  // tool computes from the reader's own assessment. A tool that holds the draft itself
  // (`controlledForm`) offers its own action.
  const seedFromDefaults = useCallback(() => {
    setDocumentStarted(true)
    const next: Record<string, Record<string, string | string[]>> = {}
    for (const section of sections) {
      next[section.id] = {}
      for (const field of section.fields)
        next[section.id][field.id] = field.defaultValue ?? (field.type === 'checklist' ? [] : '')
    }
    setInternalFormData(next)
  }, [sections])
  useToolStart({
    loadSample:
      sampleFill && !controlledForm && !emptyDocument && !emptyPlan
        ? () => replaceWithExample(sampleFill)
        : undefined,
    seedFromAssessment:
      controlledForm || emptyDocument || showPlanState ? undefined : seedFromDefaults,
  })

  const formData = controlledForm?.value ?? internalFormData
  const mutateFormData = useCallback(
    (update: (previous: ArtifactFormData) => ArtifactFormData, edit: ArtifactFieldEdit) => {
      setDocumentStarted(true)
      if (showPlanState) rememberBlankPlan(blankPlanKey, false)
      if (controlledForm) controlledForm.onChange(update, edit)
      else
        setInternalFormData((previous) => {
          const next = update(previous)
          if (next.__worksheet?.source !== 'blank') return next
          const edited = { ...next }
          delete edited.__worksheet
          return edited
        })
    },
    [controlledForm, showPlanState, blankPlanKey]
  )

  const updateField = useCallback(
    (sectionId: string, fieldId: string, value: string | string[]) => {
      mutateFormData(
        (prev) => ({
          ...prev,
          [sectionId]: {
            ...prev[sectionId],
            [fieldId]: value,
          },
        }),
        { sectionId, fieldId }
      )
    },
    [mutateFormData]
  )

  const toggleChecklistItem = useCallback(
    (sectionId: string, fieldId: string, item: string) => {
      mutateFormData(
        (prev) => {
          const current = prev[sectionId]?.[fieldId]
          const arr = Array.isArray(current) ? current : []
          const updated = arr.includes(item) ? arr.filter((v) => v !== item) : [...arr, item]
          return {
            ...prev,
            [sectionId]: { ...prev[sectionId], [fieldId]: updated },
          }
        },
        { sectionId, fieldId, optionValue: item }
      )
    },
    [mutateFormData]
  )

  const currentKey = useMemo(
    () =>
      saveRevision === undefined
        ? JSON.stringify(formData)
        : JSON.stringify([formData, saveRevision]),
    [formData, saveRevision]
  )
  const editedSince = wasSaved && lastSavedKey !== null && currentKey !== lastSavedKey

  const handleSetMode = useCallback(
    (m: 'edit' | 'preview') => setUrlMode(m === 'edit' ? null : m),
    [setUrlMode]
  )

  // Save to Command Center — shared by the explicit button and every
  // export-format button. Saves only when the form changed since the last save,
  // which keeps the persistent done-state honest and avoids duplicate docs.
  const handleExport = useCallback(() => {
    if (!emptyPlan && onExport && (lastSavedKey === null || currentKey !== lastSavedKey)) {
      setLastSavedKey(currentKey)
      setWasSaved(true)
      setSavedAt(Date.now())
      if (emptyDocument) onExport({ ...formData, __worksheet: { source: 'blank' } })
      else if (formData.__worksheet?.source === 'blank') {
        const edited = { ...formData }
        delete edited.__worksheet
        onExport(edited)
      } else onExport(formData)
    }
  }, [onExport, formData, currentKey, lastSavedKey, emptyDocument, emptyPlan])

  // --- Debounced autosave (Edit mode) ---------------------------------------
  // ExportableArtifact's own autosave cannot cover this component: it is
  // unmounted for the entire time the user is in Edit mode, which is the
  // default. Watch `formData` directly and write through the SAME guarded
  // `handleExport()` the Save button calls, so the "unchanged since last save"
  // guard applies identically. (WS6 task 2.)
  const handleExportRef = useRef(handleExport)
  useEffect(() => {
    handleExportRef.current = handleExport
  }, [handleExport])

  const dirtyTokenRef = useRef({})
  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const autoSavePendingRef = useRef(false)
  const mountedOnceRef = useRef(false)
  const userInteracted = useHasUserInteracted()

  const cancelPendingAutoSave = useCallback(() => {
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current)
      autoSaveTimerRef.current = null
    }
    autoSavePendingRef.current = false
    setArtifactDirty(dirtyTokenRef.current, false)
  }, [])

  useEffect(() => {
    if (!mountedOnceRef.current) {
      mountedOnceRef.current = true
      return
    }
    if (!onExport || emptyPlan) return
    // Only a real edit — not a re-seed from freshly-resolved upstream data.
    if (!userInteracted.current) return
    autoSavePendingRef.current = true
    setArtifactDirty(dirtyTokenRef.current, true)
    autoSaveTimerRef.current = setTimeout(() => {
      autoSaveTimerRef.current = null
      autoSavePendingRef.current = false
      setArtifactDirty(dirtyTokenRef.current, false)
      handleExportRef.current()
    }, ARTIFACT_AUTOSAVE_DELAY_MS)
    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current)
        autoSaveTimerRef.current = null
      }
    }
  }, [currentKey, onExport, userInteracted, emptyPlan])

  // Flush a pending write when the builder unmounts — navigating away inside
  // the debounce window would otherwise lose the last edit.
  useEffect(() => {
    const token = dirtyTokenRef.current
    return () => {
      if (autoSavePendingRef.current) {
        autoSavePendingRef.current = false
        handleExportRef.current()
      }
      setArtifactDirty(token, false)
    }
  }, [])

  // An explicit Save cancels the pending timer's now-redundant fire.
  const handleSaveClick = useCallback(() => {
    cancelPendingAutoSave()
    handleExport()
  }, [cancelPendingAutoSave, handleExport])

  const exportMarkdown = useMemo(() => {
    if (renderPreview) return markSampleReport(formData, renderPreview(formData))

    let md = `# ${title}\n\n`
    if (description) md += `${description}\n\n`
    md += `Generated: ${formatDateStamp(new Date())}\n\n---\n\n`

    for (const section of sections) {
      md += `## ${section.title}\n\n`
      if (section.description) md += `${section.description}\n\n`
      const sectionData = formData[section.id] || {}
      for (const field of section.fields) {
        const value = sectionData[field.id]
        if (field.type === 'checklist' && Array.isArray(value)) {
          md += `### ${field.label}\n\n`
          for (const opt of field.options ?? []) {
            const checked = value.includes(opt.value) ? 'x' : ' '
            md += `- [${checked}] ${opt.label}\n`
          }
          md += '\n'
        } else {
          md += `**${field.label}:** ${value || '_Not specified_'}\n\n`
        }
      }
    }
    return markSampleReport(formData, md)
  }, [formData, title, description, sections, renderPreview])

  const exportCsv = useMemo(
    () => (renderCsv ? renderCsv(formData) : undefined),
    [formData, renderCsv]
  )

  const [editCopy, setEditCopy] = useState<{ key: string; ok: boolean } | null>(null)
  const printPreview = useRef(false)
  useEffect(() => {
    if (mode === 'preview' && printPreview.current) {
      printPreview.current = false
      window.print()
    }
  }, [mode])

  useEffect(() => {
    if (!editCopy?.ok) return
    const timer = setTimeout(() => setEditCopy(null), 2000)
    return () => clearTimeout(timer)
  }, [editCopy])

  async function handleEditCopy() {
    const ok = await copyToClipboard(withEducationNoticeMarkdown(exportMarkdown))
    setEditCopy({ key: currentKey, ok })
  }

  // Download from Edit mode: the same files as the preview panel, then the same guarded save.
  const handleEditDownload = useCallback(
    async (format: ExportFormat) => {
      await downloadArtifact(format, {
        markdown: exportMarkdown,
        csv: exportCsv,
        filename: exportFilename,
        title,
        wideTable,
      })
      cancelPendingAutoSave()
      handleExport()
    },
    [
      exportMarkdown,
      exportCsv,
      exportFilename,
      title,
      wideTable,
      cancelPendingAutoSave,
      handleExport,
    ]
  )

  // Unfilled template tokens reaching an exported document. These generators
  // produce things that get signed (a crypto policy) or that bind a vendor
  // (contract clauses), and nothing previously stopped "[Organization Name]"
  // or "[FREQUENCY]" going out in a PDF. A warning, not a block: circulating a
  // blank template for completion is legitimate — doing it by accident is not.
  // Lives here rather than in each generator so every ArtifactBuilder consumer
  // is covered. (Audit 2026-08-10, W6.)
  const unresolved = useMemo(() => findUnresolvedPlaceholders(exportMarkdown), [exportMarkdown])

  // Progress of a checklist: what the reader selected, group by group (the `groups` layout shows it as tiles).
  const progress = useMemo(() => {
    let items = 0
    let selected = 0
    let groups = 0
    let started = 0
    for (const section of sections) {
      let inGroup = 0
      let chosenInGroup = 0
      for (const field of section.fields) {
        if (field.type !== 'checklist') continue
        const chosen = formData[section.id]?.[field.id]
        const count = Array.isArray(chosen) ? chosen.length : 0
        inGroup += field.options?.length ?? 0
        chosenInGroup += count
      }
      if (inGroup === 0) continue
      items += inGroup
      selected += chosenInGroup
      groups += 1
      if (chosenInGroup > 0) started += 1
    }
    return { items, selected, groups, started }
  }, [sections, formData])

  const renderFields = (section: ArtifactSection, headed = false) => (
    <div className="space-y-4">
      {section.fields.map((field) => {
        // a11y (WS9, 2026-08-02): the label carried no `htmlFor` and no
        // control carried an `id`, so every text/date/textarea field in
        // every artifact builder was an unlabelled form control — a
        // critical axe violation, systemic across the Command Center
        // because all 37 business tools render through this component.
        const controlId = `${fieldNamespace}-${section.id}-${field.id}`
        if (field.type === 'checklist') {
          return (
            <fieldset
              key={field.id}
              className="min-w-0"
              aria-describedby={field.helperText ? `${controlId}-help` : undefined}
            >
              <legend className="block text-sm font-medium text-foreground mb-1.5">
                {field.label}
              </legend>
              <div className="space-y-2 mt-1">
                {field.options?.map((opt) => {
                  const checked = ((formData[section.id]?.[field.id] as string[]) || []).includes(
                    opt.value
                  )
                  return (
                    <div key={opt.value} className="flex items-start gap-2">
                      <label className="flex min-w-0 flex-1 items-center gap-2 cursor-pointer text-sm text-foreground">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleChecklistItem(section.id, field.id, opt.value)}
                          className="rounded border-input"
                        />
                        {/* Checklist labels are where most of this
                                    suite's standards citations live — folded
                                    into an interpolated string, so there was
                                    nowhere to hang a link. CitedText links the
                                    ones that resolve and leaves the rest as
                                    plain text. (Audit 2026-08-10, W3-3.) */}
                        <span>
                          <CitedText>{opt.label}</CitedText>
                        </span>
                      </label>
                      <EvidenceChip word={checked ? 'Planned' : 'Unknown'} />
                    </div>
                  )
                })}
              </div>
              {field.helperText && (
                <p id={`${controlId}-help`} className="text-xs text-muted-foreground mt-1">
                  {field.helperText}
                </p>
              )}
            </fieldset>
          )
        }
        return (
          <div key={field.id}>
            {/* A picker draws its own label (the picker rule), so only the other types do here. */}
            {field.type !== 'select' && (
              <label
                htmlFor={controlId}
                className={
                  // A lone field under its own section heading keeps its name for a screen reader only.
                  headed && section.fields.length === 1
                    ? 'sr-only'
                    : 'block text-sm font-medium text-foreground mb-1.5'
                }
              >
                {field.label}
              </label>
            )}
            {field.type === 'text' && (
              <Input
                id={controlId}
                placeholder={field.placeholder}
                value={(formData[section.id]?.[field.id] as string) || ''}
                onChange={(e) => updateField(section.id, field.id, e.target.value)}
              />
            )}
            {field.type === 'date' && (
              <Input
                id={controlId}
                type="date"
                placeholder={field.placeholder}
                value={(formData[section.id]?.[field.id] as string) || ''}
                onChange={(e) => updateField(section.id, field.id, e.target.value)}
              />
            )}
            {field.type === 'textarea' && (
              <Textarea
                id={controlId}
                className="min-h-[100px] resize-y"
                placeholder={field.placeholder}
                value={(formData[section.id]?.[field.id] as string) || ''}
                onChange={(e) => updateField(section.id, field.id, e.target.value)}
              />
            )}
            {field.type === 'select' && (
              <PickerField
                id={controlId}
                label={field.label}
                options={field.options ?? []}
                value={(formData[section.id]?.[field.id] as string) || ''}
                onChange={(v) => updateField(section.id, field.id, v)}
              />
            )}
            {field.helperText && (
              <p className="text-xs text-muted-foreground mt-1">{field.helperText}</p>
            )}
          </div>
        )
      })}
    </div>
  )

  const lensAndExports = (
    <div className="flex items-center gap-3 flex-wrap">
      {/* The Edit | Preview lens (slot T4): one joined segmented control named Document. */}
      <span id={`${fieldNamespace}-document-lens`} className="type-eyebrow">
        Document
      </span>
      <SegmentedControl
        labelledBy={`${fieldNamespace}-document-lens`}
        options={[
          { value: 'edit', label: 'Edit' },
          { value: 'preview', label: 'Preview' },
        ]}
        value={mode}
        onChange={(v) => handleSetMode(v as 'edit' | 'preview')}
      />
      {/* In preview mode, ExportableArtifact below renders the export bar — only show this one
            in edit mode so there is exactly one bar (T12) at a time. */}
      {mode === 'edit' && !emptyPlan && (
        <RecordExportBar
          className="ml-auto"
          onSave={onExport ? handleSaveClick : undefined}
          saveTarget="artifact-builder-save"
          saved={
            wasSaved && savedAt !== null
              ? { store: ARTIFACT_STORE_NAME, at: savedAt, onOpen: openCommandCenter }
              : undefined
          }
          editedSinceSave={editedSince}
          onCopy={handleEditCopy}
          copied={editCopy?.key === currentKey && editCopy.ok}
          onPrint={() => {
            printPreview.current = true
            handleSetMode('preview')
          }}
          downloads={downloadMenuFormats(exportFormats, { csv: exportCsv }).map((d) => ({
            ...d,
            onSelect: () => handleEditDownload(d.id),
          }))}
        />
      )}
    </div>
  )

  return (
    <div className="@container space-y-6">
      {formData.__worksheet?.source === 'sample' && (
        <PreFilledBanner summary="Sample data" onClear={() => replaceWithExample()} />
      )}
      {showPlanState && documentStarted && formData.__worksheet?.source !== 'sample' && (
        <SeededFromLine sources={[]} onStartBlank={() => replaceWithExample()} />
      )}
      {unresolved.length > 0 && (
        <div
          role="status"
          className="glass-panel p-3 border border-status-warning/30 bg-status-warning/5 text-xs text-status-warning leading-relaxed"
        >
          <strong>
            {unresolved.length} unfilled placeholder{unresolved.length !== 1 ? 's' : ''}
          </strong>{' '}
          still in this document and will appear in any export:{' '}
          <span className="font-mono">{unresolved.slice(0, 6).join(', ')}</span>
          {unresolved.length > 6 && ` +${unresolved.length - 6} more`}.
        </div>
      )}
      {(!showPlanState || mode === 'preview') && lensAndExports}

      {emptyDocument && (
        <div data-slot-part="empty-document">
          <BlockFrame
            title={title}
            hideTitle
            status="empty"
            emptyTitle="The document is empty."
            emptyNote="Load the sample, seed from your assessment, or start typing."
          />
          <SeededFromLine
            sources={[]}
            onLoadSample={sampleFill ? () => replaceWithExample(sampleFill) : undefined}
            onSeedFromAssessment={seedFromDefaults}
            assessmentReady={assessmentReady}
          />
        </div>
      )}
      {mode === 'edit' && editCopy?.key === currentKey && !editCopy.ok && (
        <p role="status" className="text-sm text-status-error">
          Clipboard access failed. You can download the report using a format button.
        </p>
      )}
      {mode === 'edit' ? (
        layout === 'groups' ? (
          <div className="space-y-4">
            <StatTiles
              title="Progress"
              tiles={[
                {
                  id: 'selected',
                  label: 'Selected',
                  value: `${progress.selected} of ${progress.items}`,
                  origin: { word: 'Yours' },
                },
                {
                  id: 'not-selected',
                  label: 'Not yet selected',
                  value: String(progress.items - progress.selected),
                  origin: { word: 'Yours' },
                },
                {
                  id: 'groups-started',
                  label: 'Groups started',
                  value: `${progress.started} of ${progress.groups}`,
                  origin: { word: 'Yours' },
                },
                {
                  id: 'groups-open',
                  label: 'Groups with no selection',
                  value: String(progress.groups - progress.started),
                  origin: { word: 'Yours' },
                },
              ]}
            />
            <AccordionGroup
              title={title}
              hideTitle
              openId={urlGroup ?? sections[0]?.id ?? null}
              onOpenChange={(id) => setUrlGroup(id === sections[0]?.id ? null : id)}
              items={sections.map((section) => ({
                id: section.id,
                title: section.title,
                content: (
                  <div className="space-y-4 pt-2">
                    {section.description && (
                      <p className="text-sm text-muted-foreground">{section.description}</p>
                    )}
                    {renderFields(section)}
                  </div>
                ),
              }))}
            />
          </div>
        ) : layout === 'steps' ? (
          // Guided planner: the step strip and one step at a time (block 9), with the document
          // taking shape beside the steps when the container itself is at least 960 px wide
          // (inside ToolPage's ~720 px column or on a phone, the preview is read via Preview).
          <div className="grid grid-cols-1 gap-4 @[960px]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <div className="min-w-0 space-y-4">
              <StepStrip
                label={`${title} steps`}
                steps={sections.map((section) => ({ id: section.id, label: section.title }))}
                currentId={sections[stepIndex]?.id ?? ''}
                doneIds={sections.slice(0, stepIndex).map((section) => section.id)}
                onSelect={(id) => {
                  const n = sections.findIndex((section) => section.id === id) + 1
                  setUrlStep(n <= 1 ? null : String(n))
                }}
              />
              {sections[stepIndex] && (
                <WizardStep
                  key={sections[stepIndex].id}
                  title={sections[stepIndex].title}
                  step={stepIndex + 1}
                  total={sections.length}
                  question={sections[stepIndex].description ?? sections[stepIndex].title}
                  body={renderFields(sections[stepIndex])}
                  canContinue
                  last={stepIndex >= sections.length - 1}
                  finishLabel={verbLabel('finish')}
                  onBack={() => setUrlStep(stepIndex - 1 <= 0 ? null : String(stepIndex))}
                  onContinue={() =>
                    stepIndex < sections.length - 1
                      ? setUrlStep(String(stepIndex + 2))
                      : handleSetMode('preview')
                  }
                />
              )}
            </div>
            {!emptyPlan && (
              <aside
                aria-label={`${title} document`}
                data-slot-part="document-panel"
                className="hidden min-w-0 @[960px]:block"
              >
                <div className="sticky top-4 rounded-2xl border border-border bg-card p-4">
                  <p className="type-eyebrow mb-2">{title}</p>
                  <div
                    className="max-h-[70vh] overflow-y-auto focus-visible:outline-2 focus-visible:outline-ring"
                    role="region"
                    aria-label={title + ' preview'}
                    // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- scrollable preview region needs keyboard focus
                    tabIndex={0}
                  >
                    <MarkdownView content={exportMarkdown} headingOffset={2} />
                  </div>
                </div>
              </aside>
            )}
          </div>
        ) : (
          // One document panel: every section a heading over its fields (not a card per section).
          <FramePanel label={title} as="section" className="gap-5">
            {sections.map((section) => (
              <div key={section.id} className="flex flex-col gap-3">
                <div>
                  <Heading className="type-block-title text-heading">{section.title}</Heading>
                  {section.description && (
                    <p className="type-small text-muted-foreground">{section.description}</p>
                  )}
                </div>
                {renderFields(section, true)}
              </div>
            ))}
          </FramePanel>
        )
      ) : emptyPlan ? null : (
        <ExportableArtifact
          title={title}
          exportData={exportMarkdown}
          filename={exportFilename}
          formats={exportFormats}
          onExport={handleSaveClick}
          wideTable={wideTable}
          csvData={exportCsv}
        >
          {!emptyDocument && <DraftPreviewStamp />}
          {!emptyDocument && (
            <div className="bg-muted/50 rounded-lg p-4 max-h-[600px] overflow-y-auto">
              <MarkdownView content={exportMarkdown} />
            </div>
          )}
        </ExportableArtifact>
      )}
      {showPlanState && mode === 'edit' && !emptyPlan && lensAndExports}
      {emptyPlan && (
        <>
          <BlockFrame
            title={title}
            hideTitle
            status="empty"
            emptyTitle="No plan yet."
            emptyNote="Load the sample or start typing."
            emptyActions={
              <SeededFromLine
                sources={[]}
                onLoadSample={sampleFill ? () => replaceWithExample(sampleFill) : undefined}
              />
            }
          />
          <EmptyToolExport title={title} />
        </>
      )}
    </div>
  )
}
