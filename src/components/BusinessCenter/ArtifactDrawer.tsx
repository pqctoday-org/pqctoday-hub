// SPDX-License-Identifier: AGPL-3.0-only
import { useState, useCallback, useEffect, Suspense } from 'react'
import { Link } from 'react-router'
import { buttonVariants } from '@/components/ui/button-variants'
import { X, Download, Pencil, Eye, FileDown, Maximize2, Minimize2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { MarkdownView } from '@/components/ui/MarkdownView'
import { markdownToPdf } from '@/services/export/pdfExport'
import { logBusinessToolExport } from '@/utils/analytics'
import { useModuleStore } from '@/store/useModuleStore'
import { usePersonaStore } from '@/store/usePersonaStore'
import { TYPE_LABELS } from '@/data/artifactLabels'
import type {
  ExecutiveDocument,
  ExecutiveDocumentApprovalStatus,
  ExecutiveDocumentType,
} from '@/services/storage/types'
import { ApprovalStatusControl } from './widgets/ApprovalStatusControl'
import { useIsEmbedded } from '@/embed/EmbedProvider'
import { ARTIFACT_TYPE_TO_TOOL_ID, TOOL_LABELS_BY_ARTIFACT_TYPE } from './businessToolsRegistry'
import { BUSINESS_TOOL_COMPONENTS } from './businessToolComponents'
import { artifactProducerFor, producerHref, producerNote } from './lib/artifactProducers'
import { formatDateStamp } from '@/lib/format'

// Builders are sourced from the single registry in businessToolsRegistry.tsx,
// which also powers the /business/tools/:id route. One registry, one lazy
// import per builder — zero duplication with that route.

// Artifact types that emit wide tables / long prose and need A4 landscape in PDF
// to avoid column truncation. Audit M4: raci-builder, supply-chain-matrix,
// contract-clause, policy-generator framework table, crypto-cbom-builder.
const WIDE_TABLE_TYPES = new Set<ExecutiveDocumentType>([
  'raci-matrix',
  'supply-chain-matrix',
  'contract-clause',
  'policy-draft',
  'crypto-cbom',
  'cloud-responsibility-matrix',
  'vendor-scorecard',
  'migration-roadmap',
  'kpi-tracker',
  'mti-negotiator',
  'crypto-architecture',
  'management-tools-audit',
  'skills-team-plan',
  'team-sizing-plan',
  'crypto-champion-roster',
  'refresh-cycle-alignment',
  'data-at-rest-strategy',
  'migration-verification',
])

// ── Drawer component ────────────────────────────────────────────────────

export type DrawerMode = 'view' | 'edit' | 'create'

export interface ArtifactDrawerProps {
  /** Existing document for view/edit mode. Required when mode is 'view' | 'edit'. */
  document: ExecutiveDocument | null
  /** Artifact type to create. Required when mode is 'create' (document should be null). */
  createType?: ExecutiveDocumentType | null
  mode: DrawerMode
  onClose: () => void
  onModeChange: (mode: DrawerMode) => void
  /** Fires when the builder persists a new artifact while the drawer is in create mode.
   *  Parent may use this to switch to view mode on the newly created document. */
  onCreated?: (doc: ExecutiveDocument) => void
  /** View-only: hide the Edit affordance (the doc can be read + exported, not edited). */
  readOnly?: boolean
}

export function ArtifactDrawer({
  document,
  createType,
  mode,
  onClose,
  onModeChange,
  onCreated,
  readOnly,
}: ArtifactDrawerProps) {
  const isScopedClosure =
    mode !== 'create' &&
    document?.moduleId === 'verification-closure' &&
    document.type === 'migration-verification' &&
    typeof document.inputs === 'object' &&
    document.inputs !== null &&
    !Array.isArray(document.inputs) &&
    '__artifactScope' in document.inputs &&
    document.inputs.__artifactScope === 'verification-closure/handover'
  const [deleteConfirm, setDeleteConfirm] = useState(false)
  // Half/full toggle. Always starts at half — per design, no persistence.
  // On mobile (< sm) the drawer is already full-width via `w-full`, so the
  // toggle is hidden there.
  const [isFullPage, setIsFullPage] = useState(false)
  const [openedAt] = useState<number>(() => Date.now())
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const deleteExecutiveDocument = useModuleStore((s) => s.deleteExecutiveDocument)
  const updateExecutiveDocument = useModuleStore((s) => s.updateExecutiveDocument)

  const advanceApproval = useCallback(
    (next: ExecutiveDocumentApprovalStatus, reviewer?: string) => {
      if (!document) return
      const patch: Partial<Omit<ExecutiveDocument, 'id'>> = { approvalStatus: next }
      if (reviewer) patch.reviewer = reviewer
      if (next === 'approved') patch.approvedAt = Date.now()
      updateExecutiveDocument(document.id, patch)
    },
    [document, updateExecutiveDocument]
  )

  const resetApproval = useCallback(() => {
    if (!document) return
    updateExecutiveDocument(document.id, {
      approvalStatus: 'draft',
      reviewer: undefined,
      approvedAt: undefined,
    })
  }, [document, updateExecutiveDocument])
  const executiveDocuments = useModuleStore((s) => s.artifacts.executiveDocuments)
  const isEmbedded = useIsEmbedded()

  // In create mode, watch the store for a new document of `createType` produced
  // after the drawer opened and bubble it up so the parent can flip to view mode.
  useEffect(() => {
    if (mode !== 'create' || !createType || !onCreated) return
    const match = (executiveDocuments ?? [])
      .filter((d) => d.type === createType && d.createdAt >= openedAt)
      .sort((a, b) => b.createdAt - a.createdAt)[0]
    if (match) onCreated(match)
  }, [mode, createType, executiveDocuments, openedAt, onCreated])

  const handleExportMarkdown = useCallback(() => {
    if (!document) return
    const blob = new Blob([document.data], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const anchor = globalThis.document.createElement('a')
    anchor.href = url
    anchor.download = `${document.title.replace(/[^a-zA-Z0-9-_ ]/g, '')}.md`
    anchor.click()
    URL.revokeObjectURL(url)
    logBusinessToolExport(ARTIFACT_TYPE_TO_TOOL_ID[document.type] ?? document.type, 'md')
  }, [document])

  // PDF is generated directly from the artifact's markdown source via the
  // unified vector pipeline (markdownToPdf), not from the rendered DOM. This
  // produces selectable text, repeating table headers across page breaks,
  // and identical output regardless of theme/dark-mode at capture time.
  const [isExportingPdf, setIsExportingPdf] = useState(false)

  const handleExportPdf = useCallback(async () => {
    if (!document) return
    setIsExportingPdf(true)
    try {
      const wideTable = WIDE_TABLE_TYPES.has(document.type)
      await markdownToPdf(document.data, document.title, document.title, { wideTable })
      logBusinessToolExport(ARTIFACT_TYPE_TO_TOOL_ID[document.type] ?? document.type, 'pdf')
    } finally {
      setIsExportingPdf(false)
    }
  }, [document])

  const handleDelete = useCallback(() => {
    if (!document) return
    deleteExecutiveDocument(document.id)
    onClose()
  }, [document, deleteExecutiveDocument, onClose])

  // Determine which artifact type the drawer is operating on (for builder lookup
  // and header labels), regardless of whether it's a create or view/edit flow.
  const activeType: ExecutiveDocumentType | null =
    mode === 'create' ? (createType ?? null) : (document?.type ?? null)
  if (!activeType) return null

  // Stable lookup via two static maps (property access, not function call) so
  // React Compiler / react-hooks/static-components sees the same component
  // reference per type across renders.
  const toolId = ARTIFACT_TYPE_TO_TOOL_ID[activeType]
  // eslint-disable-next-line security/detect-object-injection
  const BuilderComponent = toolId ? BUSINESS_TOOL_COMPONENTS[toolId] : undefined
  const toolLabel = TOOL_LABELS_BY_ARTIFACT_TYPE[activeType]
  const producer = artifactProducerFor(activeType)
  const producerLink = producer ? producerHref(producer, selectedPersona) : null
  const headerTitle =
    mode === 'create'
      ? `New ${toolLabel?.name ?? TYPE_LABELS[activeType] ?? 'artifact'}`
      : (document?.title ?? '')
  const formatDate = (ts: number) => formatDateStamp(ts)
  const docUpdatedAt = document?.updatedAt ?? document?.createdAt ?? 0
  const docWasEdited = !!document && docUpdatedAt > document.createdAt
  const docRevisionCount = document?.revisions?.length ?? 0
  const headerSubtitle =
    mode === 'create'
      ? (toolLabel?.description ??
        (BuilderComponent ? 'Fill in the builder and save to add this artifact.' : ''))
      : document
        ? docWasEdited
          ? `Created ${formatDate(document.createdAt)} · Updated ${formatDate(docUpdatedAt)}` +
            (docRevisionCount > 0
              ? ` · ${docRevisionCount} revision${docRevisionCount !== 1 ? 's' : ''}`
              : '')
          : `Created ${formatDate(document.createdAt)}`
        : ''

  return (
    <>
      {/* Backdrop */}
      <div
        className={`${isEmbedded ? 'absolute' : 'fixed'} inset-0 bg-scrim/60 z-50`}
        onClick={onClose}
        onKeyDown={(e) => {
          if (e.key === 'Escape') onClose()
        }}
        role="button"
        tabIndex={-1}
        aria-label="Close drawer"
      />

      {/* Drawer panel — width is full on mobile; on >= sm it's 600/720 by
           default and toggles to the full viewport when isFullPage is true. */}
      <div
        className={`${isEmbedded ? 'absolute' : 'fixed'} inset-y-0 right-0 w-full ${
          isFullPage ? 'sm:w-screen lg:w-screen' : 'sm:w-[600px] lg:w-[720px]'
        } z-50 bg-background border-l border-border flex flex-col transition-[width] duration-200`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
          <div className="flex-1 min-w-0">
            <h2 className="type-section-title truncate">{headerTitle}</h2>
            <p className="text-xs text-muted-foreground">{headerSubtitle}</p>
          </div>
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {isScopedClosure && !readOnly && (
              <Link
                to="/learn/verification-closure?tab=workshop&step=2"
                onClick={onClose}
                aria-label="Reopen workshop: handover register"
                className={buttonVariants({ variant: 'outline', size: 'sm' })}
              >
                <Pencil size={14} />
                <span className="hidden sm:inline ml-1">Reopen workshop</span>
              </Link>
            )}
            {mode === 'view' && document && BuilderComponent && !readOnly && !isScopedClosure && (
              <Button variant="outline" size="sm" onClick={() => onModeChange('edit')}>
                <Pencil size={14} />
                <span className="hidden sm:inline ml-1">Edit</span>
              </Button>
            )}
            {mode === 'edit' && document && !isScopedClosure && (
              <Button variant="outline" size="sm" onClick={() => onModeChange('view')}>
                <Eye size={14} />
                <span className="hidden sm:inline ml-1">View</span>
              </Button>
            )}
            {document && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleExportMarkdown}
                  data-workshop-target="business-artifact-export-markdown"
                >
                  <Download size={14} />
                  <span className="hidden sm:inline ml-1">Markdown</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleExportPdf}
                  disabled={isExportingPdf || (mode !== 'view' && !isScopedClosure)}
                  title={
                    mode === 'view' ? 'Download as PDF' : 'Switch to view mode to download as PDF'
                  }
                  data-workshop-target="business-artifact-export-pdf"
                >
                  <FileDown size={14} />
                  <span className="hidden sm:inline ml-1">
                    {isExportingPdf ? 'Exporting…' : 'PDF'}
                  </span>
                </Button>
              </>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="hidden sm:inline-flex h-8 w-8 p-0"
              onClick={() => setIsFullPage((v) => !v)}
              aria-label={isFullPage ? 'Collapse to half page' : 'Expand to full page'}
              title={isFullPage ? 'Collapse to half page' : 'Expand to full page'}
              aria-pressed={isFullPage}
            >
              {isFullPage ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 max-md:h-touch max-md:w-touch"
              onClick={onClose}
              data-workshop-target="artifact-drawer-close"
            >
              <X size={16} />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {(mode === 'view' || isScopedClosure) && document ? (
            <div className="bg-background">
              <MarkdownView content={document.data} />
            </div>
          ) : BuilderComponent ? (
            <Suspense
              fallback={
                <div className="space-y-3">
                  <Skeleton className="h-8 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                  <Skeleton className="h-32 w-full" />
                </div>
              }
            >
              {mode === 'edit' && (
                <div className="mb-4 p-3 rounded-2xl bg-muted/30 border border-border">
                  <p className="text-xs text-muted-foreground">
                    Editing opens the original builder. Save inside the builder to overwrite the
                    current version — your existing version is shown in View mode.
                  </p>
                </div>
              )}
              <BuilderComponent />
            </Suspense>
          ) : (
            <div className="text-center py-12 space-y-3">
              {document ? (
                // Export actions are rendered in the header whenever a document exists.
                <p className="text-sm text-muted-foreground">
                  No editor available for this artifact type. Use the export button to download and
                  edit externally.
                </p>
              ) : producer ? (
                <p className="text-sm text-muted-foreground">
                  {producerNote(producer)}.
                  {producerLink && (
                    <>
                      {' '}
                      <Link to={producerLink} className="text-primary hover:underline">
                        Open it there →
                      </Link>
                    </>
                  )}
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No editor available for this artifact type.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-border shrink-0 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3 flex-wrap">
            {document && deleteConfirm ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-destructive">Delete this artifact?</span>
                <Button variant="destructive" size="sm" onClick={handleDelete}>
                  Confirm
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setDeleteConfirm(false)}>
                  Cancel
                </Button>
              </div>
            ) : document ? (
              <Button
                variant="ghost"
                size="sm"
                className="text-destructive hover:text-destructive"
                onClick={() => setDeleteConfirm(true)}
              >
                Delete
              </Button>
            ) : null}
            {document && !isScopedClosure && (
              <ApprovalStatusControl
                status={document.approvalStatus ?? 'draft'}
                reviewer={document.reviewer}
                approvedAt={document.approvedAt}
                onAdvance={advanceApproval}
                onReset={resetApproval}
              />
            )}
          </div>
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </>
  )
}
