// SPDX-License-Identifier: AGPL-3.0-only
import { ExternalLink } from 'lucide-react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { useScrollToHash } from '@/hooks/useScrollToHash'
import { DATA_SUGGESTION_URL } from '@/components/About/aboutData'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import {
  NoticeLine,
  NumberedProse,
  NumberedSection,
  PageHeader,
  ReadingPage,
} from '@/components/grammar'
import { PILOT_SITE_PAGES } from '@/data/pilotGrammarCopy'

const EFFECTIVE_DATE = '9 May 2026'
const POLICY_VERSION = '1.0'

/** The numbered sections below; the header's count says it. */
export const EDITORIAL_SECTION_COUNT = 7

export function EditorialIndependenceView() {
  useScrollToHash({ focusTarget: true })
  const phoneGutter = usePhoneGutter()
  const forYou = usePersonaForYou('/editorial-independence')
  return (
    <ReadingPage
      className={cn('gap-6 md:gap-8', phoneGutter)}
      header={
        <PageHeader
          title="Editorial Independence"
          titleClassName="page-title"
          decision={PILOT_SITE_PAGES.editorial.decision}
          takeaway={PILOT_SITE_PAGES.editorial.takeaway}
          count={{
            value: EDITORIAL_SECTION_COUNT,
            unit: 'sections',
            title: `Version ${POLICY_VERSION} · Effective ${EFFECTIVE_DATE} · Last updated ${EFFECTIVE_DATE}`,
          }}
          forYou={forYou}
          summary={`Version ${POLICY_VERSION} · effective ${EFFECTIVE_DATE} · last updated ${EFFECTIVE_DATE}`}
        />
      }
      notice={
        <NoticeLine
          compact
          text="This policy is binding on PQC Today maintainers and supersedes any contrary representation made in sponsor agreements."
        />
      }
      body={
        <div className="flex flex-col gap-6 md:gap-8">
          <p className="type-body">
            PQC Today provides reference data, assessments, and educational content used by
            enterprises, consultants, and vendors to plan post-quantum cryptography migration. The
            credibility of that content depends on its independence from commercial influence. This
            page is the binding policy that governs how we operate.
          </p>

          <NumberedProse
            title="Editorial independence policy"
            oldAnchorPrefix="editorial-independence-"
          >
            <NumberedSection
              number={1}
              slug="what-sponsorship-buys"
              title="What sponsorship buys, and what it does not"
            >
              <p>
                <strong className="text-foreground">Sponsorship buys recognition.</strong> Sponsors
                receive named acknowledgment on a dedicated Sponsors page, in the site footer, and
                &mdash; where applicable to their tier &mdash; on the Landing page, the About page,
                and inside category landing sections. Sponsor placements are clearly labeled as
                sponsorship.
              </p>
              <p>
                <strong className="text-foreground">Sponsorship buys access.</strong> Higher tiers
                receive access to roadmap-input calls, early access to standards summaries, content
                collaboration slots, and direct support channels. These benefits affect the{' '}
                <em>platform</em>, not the <em>editorial content</em>.
              </p>
              <p>
                <strong className="text-foreground">
                  Sponsorship does not buy editorial outcomes.
                </strong>{' '}
                Specifically:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  Sponsorship does not affect whether a product, vendor, library, standard, or
                  certification appears in <code className="text-accent">/migrate</code>,{' '}
                  <code className="text-accent">/compliance</code>, the algorithm catalog, the
                  standards library, or any other reference dataset.
                </li>
                <li>
                  Sponsorship does not affect ordering, ranking, scoring, or filtering within those
                  datasets.
                </li>
                <li>
                  Sponsorship does not affect the substance of any assessment, including
                  certification status, feature coverage, security level, or migration
                  recommendations.
                </li>
                <li>
                  Sponsorship does not buy removal of competitors, suppression of negative
                  information, or modification of cited evidence.
                </li>
              </ul>
            </NumberedSection>

            <NumberedSection
              number={2}
              slug="inclusion-criteria"
              title="Inclusion and assessment criteria"
            >
              <p>Inclusion and assessment criteria are documented and applied uniformly:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  <strong className="text-foreground">Migration data</strong> &mdash; presence of
                  FIPS 203 / 204 / 205 certification, public product documentation, or observable
                  shipping support.
                </li>
                <li>
                  <strong className="text-foreground">Compliance data</strong> &mdash; scraped
                  directly from NIST CMVP, Common Criteria, ANSSI, ENISA, BSI, and other
                  certification authorities.
                </li>
                <li>
                  <strong className="text-foreground">Standards library</strong> &mdash; published
                  RFCs, NIST FIPS / SP, ETSI TS, ISO / IEC.
                </li>
              </ul>
              <p>
                Where a sponsor&apos;s product appears in this data, it appears on the same basis as
                any non-sponsor product, and is marked with a &ldquo;Sponsor&rdquo; badge on its
                listing in <code className="text-accent">/migrate</code> so readers can see the
                relationship.
              </p>
            </NumberedSection>

            <NumberedSection
              number={3}
              slug="coi-disclosure"
              title="Conflict-of-interest disclosure"
            >
              <p>
                When a sponsor&apos;s product appears in editorial content &mdash; a deep-dive, case
                study, webinar, or named example &mdash; that content carries a visible sponsorship
                disclosure.
              </p>
              <p>
                When PQC Today maintainers hold any other relationship with a vendor (consulting
                engagement, advisory role, or employment history within the last 24 months), that
                relationship is disclosed on the relevant page.
              </p>
            </NumberedSection>

            <NumberedSection
              number={4}
              slug="requests-to-modify"
              title="Requests to modify content"
            >
              <p>
                We will publicly disclose any vendor request to modify, remove, or re-rank a listing
                in our reference data. We will not act on such requests, except to:
              </p>
              <ol className="list-decimal pl-5 space-y-1">
                <li>
                  Correct a factual error supported by primary-source evidence (e.g., an updated
                  FIPS certificate, a corrected vendor name, a fixed version number). Corrections
                  are logged in the changelog with attribution.
                </li>
                <li>Update data that has changed in the underlying authoritative source.</li>
              </ol>
              <p>
                Disclosure is published in the{' '}
                <Link to="/changelog" className="text-accent hover:underline">
                  changelog
                </Link>{' '}
                and on the relevant data page.
              </p>
              <p>
                Anyone, vendor or not, can propose a correction or a new record with its source
                through a{' '}
                <a
                  href={DATA_SUGGESTION_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline inline-flex items-center gap-1"
                >
                  Data Suggestion issue
                  <ExternalLink size={12} aria-hidden="true" />
                </a>{' '}
                on GitHub. It is public, and the same evidence rule applies.
              </p>
            </NumberedSection>

            <NumberedSection number={5} slug="funding-sources" title="Funding sources">
              <p>PQC Today is funded by:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Vendor and enterprise sponsorship (custom direct agreements)</li>
                <li>
                  Community sponsorship via GitHub Sponsors &mdash; Supporter, Sponsor, and Patron
                  tiers (see{' '}
                  <Link to="/sponsor#sponsorship-tiers" className="text-accent underline">
                    sponsorship tiers
                  </Link>
                  )
                </li>
              </ul>
              <p>
                We do not accept funding from any source that requires editorial influence as a
                condition. We do not run advertising. We do not use affiliate links.
              </p>
            </NumberedSection>

            <NumberedSection number={6} slug="flag-a-violation" title="How to flag a violation">
              <p>
                If you believe this policy has been violated &mdash; that a listing, ranking,
                assessment, or content item has been influenced by sponsorship &mdash; please report
                it via a public issue on{' '}
                <a
                  href="https://github.com/pqctoday-org/pqctoday-hub/issues"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline inline-flex items-center gap-1"
                >
                  GitHub
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
                .
              </p>
              <p>
                We will investigate, respond publicly within 30 days, and publish findings in the
                changelog. An anonymous third-party tipline is planned but not yet built &mdash; no
                target date is committed yet, and this paragraph will be updated with a real link
                the day it ships. Until then, reports that need to stay anonymous from us can still
                be filed under a pseudonymous GitHub account via{' '}
                <a
                  href="https://github.com/pqctoday-org/pqctoday-hub/discussions/new/choose"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline inline-flex items-center gap-1"
                >
                  GitHub Discussions
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
                , which does not require disclosing your real identity to us.
              </p>
            </NumberedSection>

            <NumberedSection number={7} slug="policy-changes" title="Changes to this policy">
              <p>
                Changes to this policy are tracked in the changelog and require a 30-day notice
                period before taking effect. Material weakening of the policy &mdash; reducing
                transparency, narrowing disclosure, or adding sponsor influence &mdash; will trigger
                sponsor renewal opt-outs at no cost.
              </p>
            </NumberedSection>
          </NumberedProse>
        </div>
      }
    />
  )
}
