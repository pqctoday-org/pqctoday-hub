// SPDX-License-Identifier: AGPL-3.0-only
import { Link } from 'react-router'
import { NoticeLine } from '@/components/grammar'

/**
 * The Home page's notice band: what this resource is. The title is the line, the sentences under it
 * open behind More ›, with the link to the About page's transparency section.
 */
export function TransparencyBanner() {
  return (
    <div data-testid="transparency-banner">
      <NoticeLine
        text={<strong>Community-Driven Educational Resource</strong>}
        more={
          <p>
            PQC Today is built from publicly available information. Source links and recorded
            checking dates do not establish independent review of every claim. Content may contain
            inaccuracies, and inclusion of an organization or source does not imply endorsement.{' '}
            <Link to="/about#about-transparency" className="text-primary-legible hover:underline">
              Learn more &rarr;
            </Link>
          </p>
        }
      />
    </div>
  )
}
