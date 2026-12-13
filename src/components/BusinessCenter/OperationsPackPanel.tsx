// SPDX-License-Identifier: AGPL-3.0-only
//
// Command Center panel for IT operations: edit the pack's own artifacts
// (scope, test plan) and download every saved operations artifact as one
// document, with the missing ones listed and linked to the tool that produces
// each. Works with nothing saved — the pack is then a checklist of what to
// produce. The zip adds every table as a CSV.

import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { FileArchive, FileDown, FileText, Loader2, PackageCheck } from 'lucide-react'
import {
  AccordionGroup,
  Heading,
  RoleButton,
  TagChip,
  roleButtonClass,
} from '@/components/grammar'
import { Input } from '@/components/ui/input'
import { useModuleStore } from '@/store/useModuleStore'
import { buildZipBundle, bundleFilename, downloadBlob } from '@/services/exportBundle'
import {
  buildOperationsPack,
  OPERATIONS_PACK_MODULE_ID,
  OPERATIONS_PACK_PANEL_PATH,
  OPERATIONS_PACK_SECTIONS,
  OPERATIONS_PACK_TITLE,
  operationsPackFiles,
} from '@/services/operationsPack'
import { opsScopeSummary, type OpsScopeInputs } from '@/services/opsArtifacts'
import type { ExecutiveDocument } from '@/services/storage/types'
import { logBusinessToolExport } from '@/utils/analytics'
import { OpsScopeEditor } from './operationsPack/OpsScopeEditor'
import { TestPlanEditor } from './architecturePack/TestPlanEditor'

const EMPTY: ExecutiveDocument[] = []

type Editor = 'scope' | 'tests'

const EDITORS: { id: Editor; label: string }[] = [
  { id: 'scope', label: 'Scope' },
  { id: 'tests', label: 'Test plan' },
]

/** Which in-panel editor produces each of the pack's own artifact types. */
const EDITOR_FOR_TYPE: Partial<Record<ExecutiveDocument['type'], Editor>> = {
  'ops-scope': 'scope',
  'ops-test-plan': 'tests',
}

type Busy = 'md' | 'pdf' | 'zip' | null

export function OperationsPackPanel({ hideHeading = false }: { hideHeading?: boolean } = {}) {
  const documents = useModuleStore((s) => s.artifacts.executiveDocuments ?? EMPTY)
  const [open, setOpen] = useState<Editor | null>(null)
  const [author, setAuthor] = useState('')
  const [busy, setBusy] = useState<Busy>(null)
  const [error, setError] = useState<string | null>(null)
  const ref = useRef<HTMLElement>(null)
  const { hash } = useLocation()

  // Scroll on load and whenever a same-page link sets this panel's hash.
  useEffect(() => {
    if (hash === '#operations-pack') ref.current?.scrollIntoView({ block: 'start' })
  }, [hash])

  const preview = useMemo(() => buildOperationsPack({ documents }), [documents])
  const total = OPERATIONS_PACK_SECTIONS.length

  const build = () => {
    const scopeDoc = documents.find(
      (d) => d.type === 'ops-scope' && d.moduleId === OPERATIONS_PACK_MODULE_ID
    )
    return buildOperationsPack({
      documents,
      author,
      scope: scopeDoc?.inputs ? opsScopeSummary(scopeDoc.inputs as OpsScopeInputs) : undefined,
      origin: window.location.origin,
      appVersion: typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : null,
    })
  }

  const run = (kind: Exclude<Busy, null>) => async () => {
    setError(null)
    setBusy(kind)
    try {
      const { markdown } = build()
      if (kind === 'md') {
        downloadBlob(
          new Blob([markdown], { type: 'text/markdown' }),
          bundleFilename('operations-pack', 'md')
        )
      } else if (kind === 'zip') {
        const blob = await buildZipBundle(operationsPackFiles(markdown))
        downloadBlob(blob, bundleFilename('operations-pack', 'zip'))
      } else {
        const { markdownToPdf } = await import('@/services/export/pdfExport')
        const filename = bundleFilename('operations-pack', 'pdf').replace(/\.pdf$/, '')
        await markdownToPdf(markdown, filename, OPERATIONS_PACK_TITLE, { wideTable: true })
      }
      logBusinessToolExport('operations-pack', kind)
    } catch (e) {
      setError(`Download failed: ${e instanceof Error ? e.message : String(e)}`)
    } finally {
      setBusy(null)
    }
  }

  return (
    <section
      ref={ref}
      id="operations-pack"
      className="scroll-mt-20"
      data-testid="operations-pack"
      aria-labelledby="operations-pack-title"
    >
      <Heading
        id="operations-pack-title"
        className={`type-block-title flex items-center gap-2${hideHeading ? ' sr-only' : ''}`}
      >
        <PackageCheck size={16} aria-hidden="true" /> {OPERATIONS_PACK_TITLE}
      </Heading>
      <p className="mt-1 max-w-3xl text-xs text-muted-foreground">
        One document for a change board or an on-call team: your scope, renewal and refresh windows,
        capacity plans, configuration fragments, rollout playbook, rehearsal, test plan, thresholds
        and closure evidence, in a fixed order with their review status. Anything not yet produced
        is listed with the tool that produces it. It is built in your browser and nothing is
        uploaded.
      </p>

      <p className="mt-3 text-sm" data-testid="operations-pack-count">
        <span className="font-semibold">
          {preview.present.length} of {total}
        </span>{' '}
        sections saved
      </p>

      {preview.missing.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2" aria-label="Missing sections">
          {preview.missing.map((m) => (
            <li key={m.type}>
              {m.toolPath === OPERATIONS_PACK_PANEL_PATH && EDITOR_FOR_TYPE[m.type] ? (
                <RoleButton
                  emphasis="quiet"
                  dense
                  onClick={() => setOpen(EDITOR_FOR_TYPE[m.type] ?? null)}
                >
                  {m.label}
                </RoleButton>
              ) : m.toolPath ? (
                <Link to={m.toolPath} className={roleButtonClass('quiet', true)}>
                  {m.label}
                </Link>
              ) : (
                <TagChip label={m.label} />
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4">
        <AccordionGroup
          title="Pack sections"
          hideTitle
          openId={open}
          onOpenChange={(id) => setOpen(id as Editor | null)}
          mountClosed={false}
          items={EDITORS.map((ed) => ({
            id: ed.id,
            title: ed.label,
            dataAttrs: { 'data-testid': `operations-pack-open-${ed.id}` },
            content: (
              <>
                {ed.id === 'scope' && <OpsScopeEditor />}
                {ed.id === 'tests' && (
                  <TestPlanEditor
                    checklistRole="ops"
                    type="ops-test-plan"
                    moduleId={OPERATIONS_PACK_MODULE_ID}
                    title="Operations test plan"
                    testId="ops-test-plan"
                  />
                )}
              </>
            ),
          }))}
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 md:max-w-sm">
        <div className="space-y-1 type-small text-muted-foreground">
          <label htmlFor="operations-pack-author">Author (optional)</label>
          <Input
            id="operations-pack-author"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Your name"
            className="h-8 text-xs"
            data-testid="operations-pack-author"
          />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <RoleButton
          emphasis="secondary"
          dense
          onClick={run('zip')}
          disabled={busy !== null}
          data-testid="operations-pack-zip"
        >
          {busy === 'zip' ? (
            <Loader2 size={14} className="animate-spin" aria-hidden="true" />
          ) : (
            <FileArchive size={14} aria-hidden="true" />
          )}
          Download zip (Markdown + CSV tables)
        </RoleButton>
        <RoleButton
          emphasis="secondary"
          dense
          onClick={run('md')}
          disabled={busy !== null}
          data-testid="operations-pack-md"
        >
          {busy === 'md' ? (
            <Loader2 size={14} className="animate-spin" aria-hidden="true" />
          ) : (
            <FileText size={14} aria-hidden="true" />
          )}
          Download Markdown
        </RoleButton>
        <RoleButton
          emphasis="secondary"
          dense
          onClick={run('pdf')}
          disabled={busy !== null}
          data-testid="operations-pack-pdf"
        >
          {busy === 'pdf' ? (
            <Loader2 size={14} className="animate-spin" aria-hidden="true" />
          ) : (
            <FileDown size={14} aria-hidden="true" />
          )}
          Download PDF
        </RoleButton>
      </div>
      {error && <p className="mt-2 type-small text-status-error">{error}</p>}
    </section>
  )
}
