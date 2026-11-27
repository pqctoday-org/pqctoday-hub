// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The one place an artifact leaves the browser. Used by the export bar of ExportableArtifact (the
 * preview and report panels) and by the Edit mode of ArtifactBuilder, so every Business tool offers
 * the same Download menu and every file carries the same education notice.
 */
import { useCallback } from 'react'
import { useInRouterContext, useNavigate } from 'react-router'
import { DOWNLOAD_FORMAT_LABELS } from '@/components/grammar'
import { markdownToPptx } from '@/services/export/pptxExport'
import { markdownToDocx } from '@/services/export/docxExport'
import { markdownToPdf } from '@/services/export/pdfExport'
import { withEducationNoticeCsv, withEducationNoticeMarkdown } from '@/data/educationNotice'

export type ExportFormat = 'markdown' | 'json' | 'csv' | 'pptx' | 'docx' | 'pdf'

/** The store the Save button of an artifact writes to, in the words of the saved-status line. */
export const ARTIFACT_STORE_NAME = 'Command Center'

/** Markdown, PDF and Word are offered on every tool; a tool adds CSV, PowerPoint or JSON. */
const CORE_FORMATS: ExportFormat[] = ['markdown', 'pdf', 'docx']

/** The formats of the Download menu: the three core ones first, then what the tool adds. */
export function downloadFormats(requested: readonly ExportFormat[] | undefined): ExportFormat[] {
  const extra = (requested ?? []).filter((f) => !CORE_FORMATS.includes(f))
  return [...CORE_FORMATS, ...extra]
}

export interface ArtifactFile {
  markdown: string
  /** The tool's structured CSV, when it has one (RFC 4180). Without it, no CSV is offered. */
  csv?: string
  filename: string
  title: string
  /** Render the PDF in A4 landscape for wide tables. */
  wideTable?: boolean
}

/** The menu entries for the formats a tool can produce right now; the caller adds `onSelect`. */
export function downloadMenuFormats(
  formats: readonly ExportFormat[] | undefined,
  file: Pick<ArtifactFile, 'csv'>
): { id: ExportFormat; label: string }[] {
  return downloadFormats(formats)
    .filter((f) => f !== 'csv' || file.csv != null)
    .map((f) => ({ id: f, label: DOWNLOAD_FORMAT_LABELS[f] }))
}

/** Writes one format of the artifact. Every format carries the status notice. */
export async function downloadArtifact(format: ExportFormat, file: ArtifactFile): Promise<void> {
  const noticed = withEducationNoticeMarkdown(file.markdown)
  if (format === 'pptx') return markdownToPptx(noticed, file.filename)
  if (format === 'docx') return markdownToDocx(noticed, file.filename, file.title)
  if (format === 'pdf')
    return markdownToPdf(noticed, file.filename, file.title, { wideTable: file.wideTable })
  const ext = format === 'markdown' ? 'md' : format
  const mime: Record<string, string> = {
    markdown: 'text/markdown',
    json: 'application/json',
    csv: 'text/csv',
  }
  // For `.csv`, prefer the tool's structured CSV; fall back to the markdown body only if the
  // tool did not provide one (avoids pipe-text-in-Excel).
  const payload = format === 'csv' && file.csv != null ? withEducationNoticeCsv(file.csv) : noticed
  // eslint-disable-next-line security/detect-object-injection -- closed format union
  const blob = new Blob([payload], { type: mime[format] || 'text/plain' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${file.filename}.${ext}`
  link.click()
  URL.revokeObjectURL(url)
}

/** What "Open ›" does after a save: go to the Command Center, where the saved artifact is listed. */
export function useOpenCommandCenter(): () => void {
  const inRouter = useInRouterContext()
  // The router context does not change while a component is mounted, so the hook order is stable.
  // eslint-disable-next-line react-hooks/rules-of-hooks -- see above
  const navigate = inRouter ? useNavigate() : null
  return useCallback(() => {
    if (navigate) navigate('/business')
    else window.location.assign('/business')
  }, [navigate])
}
