// SPDX-License-Identifier: AGPL-3.0-only
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { RecordExportBar, type RecordExportBarProps } from '@/components/grammar'
import { ScenarioComparison } from './ScenarioComparison'
import { copyToClipboard } from '@/utils/clipboard'
import { withEducationNoticeMarkdown } from '@/data/educationNotice'
import {
  ARTIFACT_STORE_NAME,
  downloadArtifact,
  downloadMenuFormats,
  useOpenCommandCenter,
  type ExportFormat,
} from './artifactDownload'

/** Debounce before an in-progress edit is auto-saved. Mirrors the KPI
 *  Dashboard's proven 500 ms `scheduleSave`, lengthened slightly because this
 *  path fires on free-text keystrokes as well as slider drags. */
export const ARTIFACT_AUTOSAVE_DELAY_MS = 800

// --- Unsaved-changes guard --------------------------------------------------
// Autosave shrinks the true data-loss window to "closed the tab within one
// debounce interval of the last keystroke". A `beforeunload` prompt covers
// exactly that case. In-app navigation needs no guard once autosave lands
// (the pending timer is flushed on unmount), so there is deliberately no
// react-router blocker here. (WS6 task 4.)
const dirtyArtifacts = new Set<object>()
let unloadListenerBound = false

function handleBeforeUnload(e: BeforeUnloadEvent): void {
  if (dirtyArtifacts.size === 0) return
  e.preventDefault()
  e.returnValue = ''
}

/**
 * Has the user physically interacted with the page since THIS artifact
 * mounted? Autosave must follow a real edit, never the artifact's own data
 * settling — several tools recompute `exportData` shortly after mount as
 * `useExecutiveModuleData` / catalog loaders resolve, and saving on that would
 * record artifacts the user never touched (and, where two workshop steps share
 * one `moduleId`+`type` store slot, let merely walking past step 1 overwrite
 * step 2's saved draft). A ref rather than state: this must not re-render.
 */
export function useHasUserInteracted(): React.RefObject<boolean> {
  const interacted = useRef(false)
  useEffect(() => {
    interacted.current = false
    const mark = () => {
      interacted.current = true
    }
    // `input`/`change` matter as well as pointer/key: a slider drag and a
    // paste both reach a field without a keystroke. None of these fire when
    // React writes a value from props, which is exactly the distinction.
    const EVENTS = ['pointerdown', 'keydown', 'input', 'change'] as const
    for (const evt of EVENTS) window.addEventListener(evt, mark, true)
    return () => {
      for (const evt of EVENTS) window.removeEventListener(evt, mark, true)
    }
  }, [])
  return interacted
}

/** Register (or clear) "this artifact has edits not yet written to the store".
 *  Shared with ArtifactBuilder, whose Edit mode keeps ExportableArtifact
 *  unmounted and so runs its own copy of the same debounce. */
export function setArtifactDirty(token: object, dirty: boolean): void {
  if (typeof window === 'undefined') return
  if (dirty) {
    dirtyArtifacts.add(token)
    if (!unloadListenerBound) {
      window.addEventListener('beforeunload', handleBeforeUnload)
      unloadListenerBound = true
    }
    return
  }
  dirtyArtifacts.delete(token)
  if (dirtyArtifacts.size === 0 && unloadListenerBound) {
    window.removeEventListener('beforeunload', handleBeforeUnload)
    unloadListenerBound = false
  }
}

export interface ExportableArtifactProps {
  title: string
  children: React.ReactNode
  exportData: string
  filename?: string
  formats?: ExportFormat[]
  onExport?: () => void
  /** A tool that runs its own save (and its own saved state) puts that Save in this bar, so the
   *  page has one bar. Takes the place of `onExport`. */
  ownSave?: Pick<RecordExportBarProps, 'onSave' | 'saveTarget' | 'saved' | 'editedSinceSave'>
  /** Render the PDF in A4 landscape for wide tables (RACI matrix, CBOM,
   *  supply-chain grid, framework checklist, contract clauses). Audit M4. */
  wideTable?: boolean
  /** Structured CSV for the `.csv` export, built by the tool from its own data
   *  model (RFC-4180). When the `csv` format is offered, the tool MUST pass this
   *  — otherwise the button would save the markdown body with a `.csv`
   *  extension, which opens as one column of pipe text. Audit C5. */
  csvData?: string
  /** Extra entries of the Download menu the tool owns (e.g. a CycloneDX CBOM). */
  extraDownloads?: { id: string; label: string; onSelect: () => void }[]
}

interface ArtifactRevision {
  markdown: string
  csv: string | undefined
}

function sameReport(previous: ArtifactRevision | null, current: ArtifactRevision): boolean {
  return previous?.markdown === current.markdown && previous?.csv === current.csv
}

export const ExportableArtifact: React.FC<ExportableArtifactProps> = ({
  title,
  children,
  exportData,
  filename = 'export',
  formats = ['markdown'],
  onExport,
  ownSave,
  wideTable = false,
  csvData,
  extraDownloads = [],
}) => {
  const revision = useMemo(() => ({ markdown: exportData, csv: csvData }), [exportData, csvData])
  const committed = useRef({ revision, onExport })
  useLayoutEffect(() => {
    committed.current = { revision, onExport }
  }, [revision, onExport])
  const mounted = useRef(false)
  useLayoutEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const [copyResult, setCopyResult] = React.useState<{
    revision: ArtifactRevision
    ok: boolean
  } | null>(null)
  const copyRequest = useRef(0)
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const currentCopyResult = copyResult?.revision === revision ? copyResult : null
  const copied = currentCopyResult?.ok === true

  useEffect(
    () => () => {
      if (copyTimer.current) clearTimeout(copyTimer.current)
    },
    []
  )

  const savedRef = useRef<ArtifactRevision | null>(null)
  const [savedRevision, setSavedRevision] = React.useState<ArtifactRevision | null>(null)
  const wasSaved = savedRevision !== null
  const editedSince = wasSaved && !sameReport(savedRevision, revision)
  const [savedAt, setSavedAt] = React.useState<number | null>(null)
  const openCommandCenter = useOpenCommandCenter()

  const triggerSave = useCallback((expected?: ArtifactRevision) => {
    const { revision: current, onExport: save } = committed.current
    if (!save || (expected && expected !== current) || sameReport(savedRef.current, current)) return

    save()
    savedRef.current = current
    if (mounted.current) {
      setSavedRevision(current)
      setSavedAt(Date.now())
    }
  }, [])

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
    // The first render is a mount, not an edit — saving here would record a
    // pristine artifact the user never touched.
    if (!mountedOnceRef.current) {
      mountedOnceRef.current = true
      return
    }
    if (!onExport || sameReport(savedRef.current, revision)) {
      cancelPendingAutoSave()
      return
    }
    // Only a real edit — not the artifact's own data settling after mount.
    if (!userInteracted.current) return
    autoSavePendingRef.current = true
    setArtifactDirty(dirtyTokenRef.current, true)
    autoSaveTimerRef.current = setTimeout(() => {
      autoSaveTimerRef.current = null
      autoSavePendingRef.current = false
      setArtifactDirty(dirtyTokenRef.current, false)
      triggerSave()
    }, ARTIFACT_AUTOSAVE_DELAY_MS)
    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current)
        autoSaveTimerRef.current = null
      }
    }
  }, [revision, onExport, userInteracted, triggerSave, cancelPendingAutoSave])

  // Navigating away inside the debounce window must not drop the last edit —
  // that is the exact failure this work stream exists to fix. The cleanup
  // above only clears the timer; this one flushes the pending write.
  useEffect(() => {
    const token = dirtyTokenRef.current
    return () => {
      if (autoSavePendingRef.current) {
        autoSavePendingRef.current = false
        triggerSave()
      }
      setArtifactDirty(token, false)
    }
  }, [triggerSave])

  // An explicit Save must cancel the pending timer's now-redundant fire.
  const handleSaveClick = useCallback(() => {
    cancelPendingAutoSave()
    triggerSave()
  }, [cancelPendingAutoSave, triggerSave])

  const handleCopy = useCallback(async () => {
    const request = ++copyRequest.current
    const ok = await copyToClipboard(withEducationNoticeMarkdown(revision.markdown))
    if (
      !mounted.current ||
      request !== copyRequest.current ||
      revision !== committed.current.revision
    )
      return

    if (copyTimer.current) clearTimeout(copyTimer.current)
    setCopyResult({ revision, ok })
    if (!ok) return
    copyTimer.current = setTimeout(() => setCopyResult(null), 2000)
    triggerSave(revision)
  }, [revision, triggerSave])

  const handleDownload = useCallback(
    async (format: ExportFormat) => {
      // Every format leaves the browser, so every format carries the status notice — not just the
      // markdown one. This component is the shared export engine for the Business tools, so
      // injecting here is what makes "covered" the default for all of them
      // (education-notice remediation 2026-09-26).
      await downloadArtifact(format, {
        markdown: revision.markdown,
        csv: revision.csv,
        filename,
        title,
        wideTable,
      })
      if (mounted.current || format === 'markdown' || format === 'json' || format === 'csv')
        triggerSave(revision)
    },
    [revision, filename, title, triggerSave, wideTable]
  )

  const handlePrint = useCallback(() => {
    window.print()
    triggerSave(revision)
  }, [revision, triggerSave])

  return (
    <div className="glass-panel p-6 space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <h2 className="type-section-title">{title}</h2>
        <RecordExportBar
          onSave={onExport ? handleSaveClick : undefined}
          saveTarget="executive-artifact-save"
          saved={
            wasSaved && savedAt !== null
              ? { store: ARTIFACT_STORE_NAME, at: savedAt, onOpen: openCommandCenter }
              : undefined
          }
          editedSinceSave={editedSince}
          {...ownSave}
          onCopy={handleCopy}
          copied={copied}
          downloads={[
            ...downloadMenuFormats(formats, { csv: revision.csv }).map((d) => ({
              ...d,
              onSelect: () => handleDownload(d.id),
            })),
            ...extraDownloads,
          ]}
          onPrint={handlePrint}
        />
      </div>
      <p
        role="status"
        aria-live="polite"
        className={currentCopyResult?.ok === false ? 'text-sm text-status-error' : 'sr-only'}
      >
        {currentCopyResult?.ok === false
          ? 'Clipboard access failed. You can download the report using a format button.'
          : copied
            ? 'Report copied to clipboard.'
            : ''}
      </p>
      <ScenarioComparison reportId={JSON.stringify([filename, title])} report={exportData} />
      <div className="border-t border-border pt-4">{children}</div>
    </div>
  )
}
