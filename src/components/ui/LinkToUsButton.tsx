// SPDX-License-Identifier: AGPL-3.0-only
import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { ClosedSection, Expander } from '@/components/grammar'
import { Button } from './button'

const SITE_URL = 'https://www.pqctoday.com'
const SITE_NAME = 'PQC Today'

const EMBED_SNIPPETS = [
  {
    label: 'Text Link',
    code: `<a href="${SITE_URL}" target="_blank" rel="noopener noreferrer">${SITE_NAME} — Post-Quantum Cryptography Education &amp; Migration Planning</a>`,
  },
  {
    label: 'Badge (dark)',
    code: `<a href="${SITE_URL}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:8px;padding:8px 16px;background:darkslategray;color:lightcyan;border-radius:8px;font-family:system-ui,sans-serif;font-size:14px;font-weight:600;text-decoration:none;border:1px solid teal">🔐 ${SITE_NAME}</a>`,
  },
  {
    label: 'Badge (light)',
    code: `<a href="${SITE_URL}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:8px;padding:8px 16px;background:aliceblue;color:darkslategray;border-radius:8px;font-family:system-ui,sans-serif;font-size:14px;font-weight:600;text-decoration:none;border:1px solid lightblue">🔐 ${SITE_NAME}</a>`,
  },
  {
    label: 'Markdown',
    code: `[PQC Today — Post-Quantum Cryptography Education & Migration Planning](${SITE_URL})`,
  },
]

interface LinkToUsButtonProps {
  variant?: 'card' | 'inline'
}

export function LinkToUsButton({ variant = 'inline' }: LinkToUsButtonProps) {
  if (variant === 'card') {
    return (
      <ClosedSection
        id="link-to-us"
        title="Link to Us"
        summary="Get an embed code to link to PQC Today from your website, blog, or README."
      >
        <LinkToUsSnippets />
      </ClosedSection>
    )
  }

  // inline variant (for About page links list)
  return (
    <Expander compact title="Link to Us — Get Embed Code">
      <div className="mt-2 rounded-2xl border border-border bg-card p-4">
        <LinkToUsSnippets />
      </div>
    </Expander>
  )
}

function LinkToUsSnippets() {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

  const copySnippet = async (code: string, index: number) => {
    try {
      await navigator.clipboard.writeText(code)
      setCopiedIndex(index)
      setTimeout(() => setCopiedIndex(null), 2000)
    } catch {
      /* clipboard may fail in some contexts */
    }
  }

  return (
    <div className="space-y-4">
      <p className="type-small text-muted-foreground">
        Copy any snippet below to link to PQC Today from your website, blog, or README.
      </p>

      <div className="space-y-4">
        {EMBED_SNIPPETS.map((snippet, i) => (
          <div key={snippet.label}>
            <div className="mb-1 flex items-center justify-between">
              <span className="type-small font-semibold text-foreground">{snippet.label}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copySnippet(snippet.code, i)}
                className="h-7 gap-1 px-2 text-xs"
              >
                {copiedIndex === i ? (
                  <>
                    <Check size={12} className="text-status-success" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy size={12} aria-hidden="true" />
                    Copy
                  </>
                )}
              </Button>
            </div>
            <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded-2xl border border-border bg-muted/30 p-3 font-mono text-xs text-muted-foreground">
              {snippet.code}
            </pre>
            {snippet.label === 'Badge (dark)' && (
              <div className="mt-2 flex items-center gap-2">
                <span className="type-small text-muted-foreground">Preview:</span>
                <a
                  href={SITE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '8px 16px',
                    background: 'darkslategray',
                    color: 'lightcyan',
                    borderRadius: 8,
                    fontFamily: 'system-ui, sans-serif',
                    fontSize: 14,
                    fontWeight: 600,
                    textDecoration: 'none',
                    border: '1px solid teal',
                  }}
                >
                  🔐 {SITE_NAME}
                </a>
              </div>
            )}
            {snippet.label === 'Badge (light)' && (
              <div className="mt-2 flex items-center gap-2">
                <span className="type-small text-muted-foreground">Preview:</span>
                <a
                  href={SITE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '8px 16px',
                    background: 'aliceblue',
                    color: 'darkslategray',
                    borderRadius: 8,
                    fontFamily: 'system-ui, sans-serif',
                    fontSize: 14,
                    fontWeight: 600,
                    textDecoration: 'none',
                    border: '1px solid lightblue',
                  }}
                >
                  🔐 {SITE_NAME}
                </a>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
