// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Standards Supersession Explorer.
 *
 * Shows the version pairs where a newer edition of the same standard added
 * post-quantum algorithms. This is the crypto-agility argument made from
 * primary documents rather than from principle — and a practical warning,
 * since the superseded editions are still widely cited.
 */
import { useState } from 'react'
import { GitCompareArrows, ExternalLink, AlertTriangle } from 'lucide-react'
import { Link } from 'react-router'
import { SUPERSESSION_PAIRS } from '../data/trustServicesData'
import { RoleButton } from '@/components/grammar'

export const SupersessionExplorer = () => {
  const [idx, setIdx] = useState(0)
  const pair = SUPERSESSION_PAIRS[idx] ?? SUPERSESSION_PAIRS[0]

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-card p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <GitCompareArrows size={20} className="text-primary" />
          </div>
          <div>
            <h3 className="type-section-title">Standards Supersession Explorer</h3>
            <p className="text-sm text-muted-foreground">
              The same standard before and after it added post-quantum algorithms.
            </p>
          </div>
        </div>
        <fieldset className="border-0 p-0 m-0">
          <legend className="type-eyebrow text-muted-foreground mb-1.5">Standard family</legend>
          <div className="flex flex-wrap gap-1.5">
            {SUPERSESSION_PAIRS.map((p, i) => (
              <RoleButton
                emphasis="primary"
                key={p.family}
                type="button"
                onClick={() => setIdx(i)}
                className="px-3 py-1 text-xs"
                aria-pressed={idx === i}
              >
                {p.family}
              </RoleButton>
            ))}
          </div>
        </fieldset>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-5 border border-border opacity-80">
          <p className="type-eyebrow text-muted-foreground">Superseded</p>
          <h4 className="type-block-title mt-1">{pair.older.label}</h4>
          <p className="text-xs text-muted-foreground">{pair.older.date}</p>
          <p className="mt-3 text-sm text-muted-foreground">{pair.older.algorithms}</p>
          <p className="mt-3 inline-flex items-center gap-1 text-xs text-status-warning">
            <AlertTriangle size={12} /> do not cite as current
          </p>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 border border-primary/30 bg-primary/5">
          <p className="type-eyebrow text-muted-foreground">Current</p>
          <h4 className="type-block-title mt-1">{pair.newer.label}</h4>
          <p className="text-xs text-muted-foreground">{pair.newer.date}</p>
          <p className="mt-3 text-sm text-foreground">{pair.newer.algorithms}</p>
          {pair.newer.libraryRef && (
            <Link
              to={`/library?ref=${encodeURIComponent(pair.newer.libraryRef)}`}
              className="mt-3 inline-flex items-center gap-1 text-xs text-primary hover:underline"
            >
              <ExternalLink size={12} /> {pair.newer.libraryLabel}
            </Link>
          )}
          {pair.newer.publisherUrl && (
            <a
              href={pair.newer.publisherUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 flex items-center gap-1 text-xs text-primary hover:underline"
            >
              <ExternalLink size={12} /> Read {pair.newer.label} at ETSI
            </a>
          )}
        </section>
      </div>

      <section className="rounded-2xl border border-border bg-card p-6">
        <p className="text-sm text-muted-foreground">{pair.lesson}</p>
      </section>
    </div>
  )
}
