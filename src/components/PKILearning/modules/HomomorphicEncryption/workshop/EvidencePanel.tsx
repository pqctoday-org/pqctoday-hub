// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { ExternalLink, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Expander } from '@/components/grammar'
import type { EvidenceRecord } from '@/data/fhe/fheEvidence'
import { evidencePanelModel } from '@/data/fhe/fheEvidencePanel'

interface EvidencePanelProps {
  open: boolean
  onClose: () => void
  record: EvidenceRecord
  /** The badge text for the step this was opened from. */
  label: string
}

const FILE_LINK = 'text-primary underline underline-offset-2 hover:text-primary-hover break-all'

/**
 * Results panel behind an evidence badge: a short summary, a small key-numbers table and,
 * last, the raw files. Portalled above the step-detail modal (which also shows badges), so
 * the stacking is 10000/10001 rather than the modal's 9998/9999.
 */
export const EvidencePanel: React.FC<EvidencePanelProps> = ({ open, onClose, record, label }) => {
  if (!open) return null
  const model = evidencePanelModel(record)
  const titleId = `fhe-evidence-title-${record.id}`

  // R-Depth: the results sit inline under the badge that opened them; a dialog only confirms actions.
  return (
    <section
      aria-labelledby={titleId}
      data-testid="fhe-evidence-panel"
      className="w-full rounded-lg border border-border bg-card p-4 sm:p-6 space-y-4 text-left"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="type-small text-status-success font-bold">Evidence available</p>
          <h3 id={titleId} className="type-block-title">
            {label}
          </h3>
          {model.headline && (
            <p className="text-sm text-foreground/90 mt-1 leading-relaxed">{model.headline}</p>
          )}
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close results">
          <X size={20} />
        </Button>
      </div>

      {model.keyNumbers.length > 0 && (
        <div>
          <h4 className="type-eyebrow mb-1">Key numbers</h4>
          <table className="w-full text-xs border border-border rounded-lg overflow-hidden">
            <tbody>
              {model.keyNumbers.map((k) => (
                <tr key={k.label} className="border-b border-border last:border-b-0">
                  <th
                    scope="row"
                    className="text-left font-normal text-muted-foreground p-2 align-top w-1/2"
                  >
                    {k.label}
                  </th>
                  <td className="p-2 font-mono font-bold text-foreground align-top">{k.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <dl className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-xs">
        {model.facts.map((f) => (
          <React.Fragment key={f.label}>
            <dt className="text-muted-foreground">{f.label}</dt>
            <dd className="text-foreground whitespace-pre-line mb-1.5 sm:mb-0">{f.value}</dd>
          </React.Fragment>
        ))}
      </dl>

      <p className="type-small text-muted-foreground leading-relaxed">{model.method}</p>

      {model.notes && (
        <Expander
          compact
          title="Notes on how this run was set up"
          className="type-small text-muted-foreground"
        >
          <p className="mt-1 leading-relaxed">{model.notes}</p>
        </Expander>
      )}

      <div className="border-t border-border pt-2 type-small text-muted-foreground space-y-1">
        <p>
          Raw files:{' '}
          <a
            href={model.primaryFile.url}
            target="_blank"
            rel="noopener noreferrer"
            className={FILE_LINK}
          >
            {model.primaryFile.name}
            <ExternalLink size={10} className="inline ml-1 -mt-0.5" aria-hidden="true" />
          </a>
          {model.files.length > 1 && ` and ${model.files.length - 1} more below`}
        </p>
        {model.files.length <= 1 && (
          <p className="font-mono break-all">sha256 {model.primaryFile.sha256}</p>
        )}
        {model.files.length > 1 && (
          <Expander compact title={`All ${model.files.length} files`}>
            <ul className="mt-1 space-y-0.5">
              {model.files.map((a) => (
                <li key={a.name}>
                  <a href={a.url} target="_blank" rel="noopener noreferrer" className={FILE_LINK}>
                    {a.name}
                  </a>
                  <span className="block font-mono break-all">sha256 {a.sha256}</span>
                </li>
              ))}
            </ul>
          </Expander>
        )}
      </div>
    </section>
  )
}
