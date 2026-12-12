// SPDX-License-Identifier: AGPL-3.0-only
import { useState, type FC } from 'react'
import { Radar } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ResponsiveTable } from '@/components/ui/ResponsiveTable'
import { PROBE_GROUPS } from '../data/workshopData'
import { probeGroup, type ProbeResult, type Support } from './pqcPaths'

const WORD: Record<Support, { text: string; tone: string }> = {
  yes: { text: 'Offered', tone: 'text-status-success' },
  no: { text: 'Not offered', tone: 'text-muted-foreground' },
  unknown: { text: 'Unclear', tone: 'text-status-warning' },
}

const hasSupports = (): boolean =>
  typeof (globalThis as { SubtleCrypto?: { supports?: unknown } }).SubtleCrypto?.supports ===
  'function'

/** Step 1: ask this browser which of the draft's post-quantum algorithms it offers. */
export const FeatureDetection: FC = () => {
  const [results, setResults] = useState<{ group: string; r: ProbeResult }[] | null>(null)
  const [running, setRunning] = useState(false)

  const run = async () => {
    setRunning(true)
    const out: { group: string; r: ProbeResult }[] = []
    for (const g of PROBE_GROUPS)
      for (const r of await probeGroup(g)) out.push({ group: g.label, r })
    setResults(out)
    setRunning(false)
  }

  const offered = results?.filter((x) => x.r.support === 'yes').length ?? 0

  return (
    <section className="glass-panel p-6 space-y-4" data-testid="webcrypto-feature-detection">
      <p className="text-sm text-muted-foreground">
        The check runs in this page only. It asks{' '}
        {hasSupports() ? (
          <code className="type-code">SubtleCrypto.supports()</code>
        ) : (
          <>
            the runtime to generate a throwaway key for each algorithm (this browser has no{' '}
            <code className="type-code">SubtleCrypto.supports()</code>)
          </>
        )}{' '}
        and records the answer. Nothing is sent anywhere.
      </p>
      <Button type="button" variant="gradient" onClick={run} disabled={running}>
        <Radar size={16} className="mr-2" />
        {running ? 'Checking…' : results ? 'Check again' : 'Check this browser'}
      </Button>
      {results ? (
        <>
          <p className="text-sm text-foreground" data-testid="feature-detection-summary">
            {offered} of {results.length} algorithm names are offered natively here.
            {offered === 0
              ? ' A web app on this browser needs the JavaScript fallback for all of them.'
              : ''}
          </p>
          <ResponsiveTable
            caption="Post-quantum algorithms this browser offers"
            head={['Algorithm', 'Group', 'Native support', 'Checked with']}
            strongFirstColumn
            rows={results.map(({ group, r }) => [
              <code key="n" className="type-code">
                {r.name}
              </code>,
              group,
              <span key="s" className={`font-medium ${WORD[r.support].tone}`}>
                {WORD[r.support].text}
              </span>,
              r.how,
            ])}
            testId="feature-detection-table"
          />
        </>
      ) : null}
    </section>
  )
}
