// SPDX-License-Identifier: AGPL-3.0-only
import { useState } from 'react'
import { Link } from 'react-router'
import { CheckCircle2 } from 'lucide-react'
import { EXAMPLE_REPORT_URL } from '@/data/exampleReport'
import { useScrollToHash } from '@/hooks/useScrollToHash'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { cn } from '@/lib/utils'
import { StickerCard } from '@/components/storybook'
import {
  CardGrid,
  Expander,
  NoticeLine,
  PageHeader,
  PageSection,
  PickerField,
  roleButtonClass,
  verbLabel,
} from '@/components/grammar'
import { SPONSOR_GRAMMAR_COPY } from '@/data/lessonGrammarCopy'

export const SPONSORSHIP_EMAIL = 'sponsor@pqctoday.com'
const GITHUB_SPONSORS_URL = 'https://github.com/sponsors/pqctoday-org'

/**
 * The link behind "Send enquiry": the reader's own email program opens with the sponsorship
 * address and, when a tier is chosen, its name in the subject. Nothing is collected or stored.
 */
export function sponsorEnquiryHref(tierName?: string): string {
  const subject = tierName ? `Sponsorship enquiry - ${tierName} tier` : 'Sponsorship enquiry'
  return `mailto:${SPONSORSHIP_EMAIL}?subject=${encodeURIComponent(subject)}`
}

type BillingMode = 'monthly' | 'one-time'

interface TierPrice {
  amount: string
  suffix: string
}

interface Tier {
  name: string
  pricing: Record<BillingMode, TierPrice>
  badge?: string
  description: string
  benefits: string[]
  highlight?: boolean
}

const TIERS: Tier[] = [
  {
    name: 'Supporter',
    pricing: {
      monthly: { amount: '$5', suffix: '/mo' },
      'one-time': { amount: '$25', suffix: 'one-time' },
    },
    description: 'Back the project and keep the lights on. Perfect for individuals and students.',
    benefits: [
      'Name on the public backers page',
      'Supporter badge in the GitHub Sponsors community',
      'Thank-you note in the monthly changelog',
    ],
  },
  {
    name: 'Sponsor',
    pricing: {
      monthly: { amount: '$25', suffix: '/mo' },
      'one-time': { amount: '$100', suffix: 'one-time' },
    },
    description:
      'Help fund standards summaries, vendor-mapping refreshes, and the planned compliance digest.',
    benefits: [
      'Everything in Supporter',
      'Logo (or name) linked on the Sponsors page',
      'Early access (1 week) to new standards summaries',
      'Access to the private sponsor discussion channel',
    ],
    highlight: true,
  },
  {
    name: 'Patron',
    pricing: {
      monthly: { amount: '$100', suffix: '/mo' },
      'one-time': { amount: '$500', suffix: 'one-time' },
    },
    description: 'Power-user or small-team backing — directly funds a meaningful slice of a month.',
    benefits: [
      'Everything in Sponsor',
      'Larger logo placement on the Sponsors page',
      'Quarterly briefing call on standards changes',
      'Priority response on questions and feedback',
    ],
  },
]

/**
 * A sponsor AUDIENCE — B+ remediation 4.1 (2026-08-10), renamed from
 * `SponsorPersona`/`PERSONAS`.
 *
 * This page defined its own list of "personas" (vendors, foundations,
 * individuals) with no relationship whatsoever to the six the rest of the hub
 * runs on (executive, developer, architect, researcher, ops, curious). Two
 * unrelated persona models sharing one word, in one codebase, is a real trap
 * for whoever edits next — a reader of `PERSONAS` in this file would
 * reasonably assume it meant `learningPersonas.PERSONAS`. Nothing about the
 * page's behaviour changes; the vocabulary stops colliding.
 */
interface SponsorAudience {
  title: string
  description: string
  bullets: string[]
  /** Optional link to a concrete deliverable so buyers can preview what they get. */
  cta?: { label: string; to: string }
}

const SPONSOR_AUDIENCES: SponsorAudience[] = [
  {
    title: 'Vendors',
    description: 'You sponsor for market access and credibility on a neutral platform.',
    bullets: [
      'Sponsor badge next to your existing listing',
      'Co-marketing slots and joint webinars',
      'Named recognition where buyers are evaluating',
      'Engagement reports on listing traffic — planned, not yet built',
    ],
  },
  {
    title: 'Enterprises',
    description: 'You sponsor educational planning resources for stakeholder discussion.',
    bullets: [
      'Illustrative assessment report with sample planning inputs',
      'Evaluate assumptions and supporting checks with your own production tools; the sample is not audited evidence',
      'Named in the compliance digest — planned, not yet built',
      'Vendor-mapping data refreshed monthly',
      'Priority support and onboarding calls',
    ],
    cta: { label: 'See a sample assessment report', to: EXAMPLE_REPORT_URL },
  },
  {
    title: 'Consultants',
    description: 'You sponsor for credibility, lead-gen, and standards intelligence.',
    bullets: [
      'Citation rights for PQC Today assets in client decks',
      'Listed in the public "Consultants Using PQC Today" directory',
      'Quarterly briefing call on standards changes',
      'Private consultants channel',
    ],
  },
]

interface FundedItem {
  label: string
  /** Link to a real, existing page a skeptical visitor can check today. Only
   *  set for items with something verifiable behind them — the two items
   *  that are purely aspirational (not yet built at any funding level) are
   *  left unlinked rather than pointed at a page that doesn't actually
   *  substantiate the claim. */
  to?: string
}

const FUNDED: FundedItem[] = [
  { label: 'Full-time PQC standards analyst — once fully funded' },
  { label: 'Monthly compliance digest — planned' },
  { label: 'Monthly vendor-mapping refresh', to: '/revisions' },
  { label: 'Protected editorial independence', to: '/editorial-independence' },
]

function Hero() {
  const forYou = usePersonaForYou('/sponsor')
  return (
    <section className="flex flex-col gap-3">
      <PageHeader
        title="Sponsor PQC Today"
        titleClassName="page-title"
        decision={SPONSOR_GRAMMAR_COPY.decision}
        takeaway={SPONSOR_GRAMMAR_COPY.takeaway}
        count={{ value: TIERS.length, unit: 'tiers' }}
        forYou={forYou}
      />
      <NoticeLine
        compact
        text="Sponsorship does not change catalogue positions or algorithm assessments."
        more={
          <>
            <p className="type-small max-w-3xl text-muted-foreground">
              Designed for security architects, compliance officers, vendors and consultants
              comparing PQC capabilities and planning against milestones that apply to their
              systems.
            </p>
            <nav aria-label="Sponsorship information" className="flex flex-wrap gap-3">
              <Link to="#sponsorship-tiers" className={roleButtonClass('quiet')}>
                Compare sponsorship tiers
              </Link>
              <Link
                to="/editorial-independence#1-what-sponsorship-buys-and-what-it-does-not"
                className={roleButtonClass('quiet')}
              >
                Editorial independence policy
              </Link>
            </nav>
            <MarketContext />
          </>
        }
      />
      <div className="flex flex-wrap items-center gap-3">
        <a
          href={GITHUB_SPONSORS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={roleButtonClass('primary')}
        >
          Sponsor on GitHub
        </a>
        <a href={sponsorEnquiryHref()} className={roleButtonClass('secondary')}>
          Contact us
        </a>
      </div>
    </section>
  )
}

function MarketContext() {
  return (
    <StickerCard as="section" className="flex flex-col gap-3">
      <h2 className="type-section-title">Why this matters now</h2>
      <p className="type-body text-muted-foreground">
        Government policies, technical recommendations and sector requirements create different PQC
        planning obligations. CNSA 2.0 applies to US National Security Systems; other organizations
        must identify their own authority, use case and milestone. Long-lived data also calls for a
        harvest-now-decrypt-later risk assessment alongside those requirements.
      </p>
      <p className="type-body text-muted-foreground">
        Sponsorship funds educational resources that help CISOs, architects, compliance officers and
        PKI engineers compare vendors, libraries, HSMs and migration capabilities. It does not
        purchase a favorable listing or prove a product capability. Readers can inspect sources in
        the Migrate catalogue and use the editorial-independence policy to understand this boundary.
      </p>
    </StickerCard>
  )
}

const Check = () => (
  <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
)

const benefitList = (items: string[]) => (
  <ul className="flex flex-col gap-2 type-small text-muted-foreground">
    {items.map((item) => (
      <li key={item} className="flex items-start gap-2">
        <Check />
        <span>{item}</span>
      </li>
    ))}
  </ul>
)

function SponsorAudiences() {
  return (
    <PageSection title="Who sponsors PQC Today" aside="three audiences">
      <CardGrid
        title="Who sponsors PQC Today"
        hideTitle
        cards={SPONSOR_AUDIENCES.map((audience) => ({
          id: audience.title,
          title: audience.title,
          body: (
            <>
              <p className="mb-3 text-muted-foreground">{audience.description}</p>
              <Expander compact title="Read more">
                {benefitList(audience.bullets)}
                {audience.cta && (
                  <Link className={roleButtonClass('quiet')} to={audience.cta.to}>
                    {audience.cta.label}
                  </Link>
                )}
              </Expander>
            </>
          ),
        }))}
      />
    </PageSection>
  )
}

function BillingToggle({
  mode,
  onChange,
}: {
  mode: BillingMode
  onChange: (next: BillingMode) => void
}) {
  return (
    <fieldset className="inline-flex rounded-full border border-border bg-muted/40 p-1">
      <legend className="sr-only">Billing frequency</legend>
      {(['monthly', 'one-time'] as const).map((option) => (
        <label key={option} className="cursor-pointer">
          <input
            type="radio"
            className="peer sr-only"
            name="sponsor-billing-frequency"
            checked={mode === option}
            onChange={() => onChange(option)}
          />
          <span className="inline-flex min-h-touch items-center rounded-[6px] px-4 type-button text-muted-foreground peer-checked:bg-highlight peer-checked:text-heading peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring peer-focus-visible:outline-solid">
            {option === 'monthly' ? 'Monthly' : 'One-time'}
          </span>
        </label>
      ))}
    </fieldset>
  )
}

function Tiers() {
  const [mode, setMode] = useState<BillingMode>('monthly')
  const ctaLabel = mode === 'monthly' ? 'Sponsor monthly' : 'Contribute once'

  return (
    <PageSection
      id="sponsorship-tiers"
      title="Sponsorship tiers"
      aside="Supporter · Sponsor · Patron"
      className="scroll-mt-20"
    >
      <p className="type-body text-muted-foreground">
        Billed through GitHub Sponsors. Pick a recurring monthly amount or a single contribution.
      </p>
      <div className="flex">
        <BillingToggle mode={mode} onChange={setMode} />
      </div>
      <CardGrid
        title="Sponsorship tiers"
        hideTitle
        cards={TIERS.map((tier) => {
          const price = tier.pricing[mode]
          return {
            id: tier.name,
            title: tier.name,
            emphasis: tier.highlight,
            body: (
              <>
                <p className="type-section-title mb-2">
                  {price.amount}
                  <span className="type-small ml-1 text-muted-foreground">{price.suffix}</span>
                </p>
                <p className="mb-3 text-muted-foreground">{tier.description}</p>
                {benefitList(tier.benefits)}
              </>
            ),
            action: {
              label: ctaLabel,
              ariaLabel: `${ctaLabel} as ${tier.name} on GitHub`,
              href: GITHUB_SPONSORS_URL,
              external: true,
            },
          }
        })}
      />
    </PageSection>
  )
}

function EditorialPromise() {
  return (
    <StickerCard as="section" className="flex flex-col items-start gap-3">
      <h2 className="type-section-title">The editorial-independence promise</h2>
      <p className="type-body text-muted-foreground">
        Sponsorship of PQC Today does <strong>not</strong> influence inclusion in, ordering of, or
        assessments within <code className="type-code">/migrate</code>,{' '}
        <code className="type-code">/compliance</code>, vendor-mapping data, or any other editorial
        content. Sponsors are clearly marked. We publicly disclose any vendor request to modify a
        listing. As the editorial-independence policy explains, requests may lead only to
        primary-source-backed factual corrections or updates reflecting a changed authoritative
        source; sponsorship does not buy a change to editorial outcomes.
      </p>
      <p className="type-small text-muted-foreground">
        This is the entire reason vendors and enterprises trust our data — and the entire reason
        sponsoring is worth what we charge.
      </p>
      <Link
        to="/editorial-independence#1-what-sponsorship-buys-and-what-it-does-not"
        className={roleButtonClass('secondary')}
      >
        Read the full policy
      </Link>
    </StickerCard>
  )
}

function Goal() {
  return (
    <StickerCard as="section" className="flex flex-col gap-3">
      <h2 className="type-section-title">Where your sponsorship goes</h2>
      <p className="type-body text-muted-foreground">
        Our goal is <strong className="text-foreground">$15,000/month</strong> in recurring GitHub
        Sponsors revenue, additive to any custom direct sponsorship agreements. Reaching it funds:
      </p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {FUNDED.map(({ label, to }) => (
          <li key={label}>
            {to ? (
              <Link
                to={to}
                className={roleButtonClass('secondary', false, 'w-full justify-between gap-3')}
              >
                <span>{label}</span>
                <span className="type-small">Verify →</span>
              </Link>
            ) : (
              <p className="type-body flex min-h-[44px] items-center">{label}</p>
            )}
          </li>
        ))}
      </ul>
    </StickerCard>
  )
}

function ContactCTA() {
  const [tier, setTier] = useState('')
  return (
    <PageSection title="Ready to sponsor?">
      <p className="type-body max-w-xl text-muted-foreground">
        Sponsor directly through GitHub for the Supporter, Sponsor, and Patron tiers, or reach out
        to discuss a custom vendor or enterprise sponsorship.
      </p>
      <PickerField
        id="sponsor-enquiry-tier"
        label="Tier"
        value={tier}
        onChange={setTier}
        options={TIERS.map((t) => ({ value: t.name, label: t.name }))}
      />
      <div className="flex flex-wrap gap-3">
        <a href={sponsorEnquiryHref(tier || undefined)} className={roleButtonClass('primary')}>
          {verbLabel('sendEnquiry')}
        </a>
        <a
          href={GITHUB_SPONSORS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={roleButtonClass('secondary')}
        >
          Sponsor on GitHub
        </a>
      </div>
      <p className="type-small text-muted-foreground">{SPONSORSHIP_EMAIL}</p>
    </PageSection>
  )
}

export function SponsorView() {
  useScrollToHash({ focusTarget: true })
  const phoneGutter = usePhoneGutter()
  return (
    <div className={cn('flex flex-col gap-5 md:gap-6', phoneGutter)}>
      <Hero />
      <SponsorAudiences />
      <Tiers />
      <EditorialPromise />
      <Goal />
      <ContactCTA />
    </div>
  )
}
