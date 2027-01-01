// SPDX-License-Identifier: AGPL-3.0-only
import { getAlgorithmStatusAssertions } from '@/data/algorithmStatusAssertions'

export function AlgorithmStatusDetails({ name }: { name: string }) {
  const assertions = getAlgorithmStatusAssertions(name)
  if (!assertions.length) return null
  return (
    <details className="type-small font-normal normal-case text-muted-foreground">
      <summary className="cursor-pointer">What standards bodies and agencies say</summary>
      <ul className="space-y-2 p-2 max-w-md">
        {assertions.map((a) => (
          <li key={`${a.authority}:${a.kind}`}>
            <strong>
              {a.authority}: {a.value}
            </strong>
            {a.document !== a.value && <p>{a.document}</p>}
            <p>{a.conditions}</p>
            {a.documentDate && (
              <p>
                Document: {a.documentDate}; published: {a.publishedAt ?? 'not established'}.
              </p>
            )}
            {a.evidenceState === 'needs-review' && (
              <p>
                The source does not settle which countries and parameter sets this covers; read it
                before relying on it.
              </p>
            )}
            <a className="underline" href={a.sourceUrl} target="_blank" rel="noopener noreferrer">
              Read the {a.authority} source
            </a>
          </li>
        ))}
      </ul>
    </details>
  )
}
