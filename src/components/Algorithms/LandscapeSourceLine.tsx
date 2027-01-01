// SPDX-License-Identifier: AGPL-3.0-only
/**
 * A use case's source line. The named document opens its Library record; when the Library does not
 * hold it, the name links to the source's own page and says that it leaves the Hub. This is the one
 * outbound link of the Industry Landscape.
 */
import { Link } from 'react-router'
import { ExternalLink } from 'lucide-react'
import type { LandscapeSource } from './landscapeSource'

const linkClass = 'font-semibold text-primary-legible underline underline-offset-2'
const recordHref = (referenceId: string) => `/library?ref=${encodeURIComponent(referenceId)}`

export function LandscapeSourceLine({ source }: { source: LandscapeSource }) {
  if (source.kind === 'document')
    return (
      <Link
        to={recordHref(source.record.referenceId)}
        data-testid="row-source-link"
        className={linkClass}
        title={`Open the Library record: ${source.record.documentTitle}`}
      >
        {source.label}
      </Link>
    )
  return (
    <>
      {source.kind === 'external' ? (
        <a
          href={source.href}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="row-source-external"
          className={linkClass}
        >
          {source.label}
          <span className="whitespace-nowrap font-normal">
            {' '}
            (external site
            <ExternalLink size={10} className="ml-1 inline" aria-hidden="true" />)
          </span>
          <span className="sr-only"> opens in a new tab</span>
        </a>
      ) : (
        <span data-testid="row-source-text">{source.label} (not in the Library)</span>
      )}
      {source.related && (
        <Link
          to={recordHref(source.related.referenceId)}
          data-testid="row-source-related"
          className={linkClass}
        >
          Related Library record: {source.related.documentTitle}
        </Link>
      )}
    </>
  )
}
