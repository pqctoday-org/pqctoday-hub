// SPDX-License-Identifier: AGPL-3.0-only
import { useState } from 'react'
import { ExternalLink, Quote } from 'lucide-react'
import { Expander } from '@/components/grammar'
import { useSourcePassages } from '@/hooks/useSourcePassages'
import { attributionLabel } from './attributionLabel'

interface SourcePassagesDrawerProps {
  /** Full corpus chunk id (e.g., `library-FIPS 203`). Caller builds the id. */
  chunkId: string | undefined
  className?: string
}

export function SourcePassagesDrawer({ chunkId, className = '' }: SourcePassagesDrawerProps) {
  const [open, setOpen] = useState(false)
  const { passages, sourceTitle, officialUrl, wasAttributedTo, isLoading } =
    useSourcePassages(chunkId)

  if (isLoading) return null
  if (passages.length === 0) return null

  const attribution = attributionLabel(wasAttributedTo)
  const summary = `${passages.length} passage${passages.length === 1 ? '' : 's'} from ${sourceTitle ?? 'the cited source'}`

  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events
    <div
      className={`border-t border-border pt-1 ${className}`}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <Expander
        open={open}
        onOpenChange={setOpen}
        className="border-b-0"
        title={
          <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 type-small font-normal text-muted-foreground break-words">
            <Quote size={11} aria-hidden="true" className="shrink-0" />
            <span>Source evidence</span>
            <span className="text-muted-foreground min-w-0 break-words">
              ({attribution} · {summary})
            </span>
          </span>
        }
      >
        {open && (
          <div className="space-y-1.5">
            {passages.map((passage, i) => (
              <div
                key={i}
                className="type-small text-muted-foreground bg-muted/20 border border-border rounded p-2 leading-relaxed italic"
              >
                &ldquo;{passage}&rdquo;
              </div>
            ))}
            {officialUrl && (
              <a
                href={officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 type-small text-primary hover:underline"
                onClick={(e) => e.stopPropagation()}
              >
                <ExternalLink size={10} aria-hidden="true" />
                Open official source
              </a>
            )}
          </div>
        )}
      </Expander>
    </div>
  )
}
