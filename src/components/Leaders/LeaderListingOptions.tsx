// SPDX-License-Identifier: AGPL-3.0-only
import { useCallback, useState } from 'react'
import {
  Award,
  BookOpen,
  Check,
  Copy,
  Cpu,
  ExternalLink,
  GraduationCap,
  Landmark,
  Megaphone,
  MessageSquare,
  Package,
  ShieldX,
} from 'lucide-react'
import { Heading, MonoBox, RoleButton, roleButtonClass } from '@/components/grammar'
import { LEADER_PROVENANCE_SENTENCE, LEADER_REMOVAL_REQUEST_URL } from './leadersConstants'

const LEADER_CRITERIA = [
  {
    icon: BookOpen,
    label: 'Standards contributions',
    detail: 'Author or contributor to PQC standards (NIST, IETF, ISO, ETSI, etc.)',
  },
  {
    icon: Package,
    label: 'Product development',
    detail: 'Building or shipping PQC-enabled products or services',
  },
  {
    icon: Cpu,
    label: 'Algorithm research',
    detail: 'Inventor or researcher of post-quantum cryptographic algorithms',
  },
  {
    icon: Megaphone,
    label: 'PQC advocacy',
    detail: 'Leading a PQC advocacy group, community, or educational initiative',
  },
  {
    icon: Landmark,
    label: 'Government / Policy',
    detail: 'Driving PQC regulatory mandates, government migration timelines, or policy frameworks',
  },
  {
    icon: GraduationCap,
    label: 'Education / Training',
    detail: 'Creating PQC training programs, courses, workshops, or educational content',
  },
]

const LEADER_TEMPLATE = `**Name:** [Your full name]
**Organization:** [Company / Institution]
**Contribution Type:** [Standards | Product | Research | Advocacy | Government | Education]
**Brief Description:** [1-2 sentences about your PQC contribution]
**Reference URL(s):** [Links to your PQC work — papers, products, standards, etc.]
**LinkedIn or Profile URL:** [Your public profile link]`

const DISCUSSION_NEW_URL = (() => {
  const base = 'https://github.com/pqctoday-org/pqctoday-hub/discussions/new'
  const params = new URLSearchParams({
    category: 'i-consent-to-be-added-as-a-pqc-leader',
    title: 'I consent to be listed in the PQC Community',
    body: LEADER_TEMPLATE,
  })
  return `${base}?${params.toString()}`
})()

const LINKEDIN_CONTACT_URL = 'https://www.linkedin.com/in/eric-amador-971850a'

/**
 * Listing consent and removal details, rendered inside a ClosedSection on the Community page
 * (R-Depth: replaces the legacy LeaderConsentModal and LeaderRemovalModal content dialogs).
 */
export function LeaderListingOptions() {
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(async () => {
    await navigator.clipboard?.writeText(LEADER_TEMPLATE)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [])

  const actionLinkCls = roleButtonClass('secondary', false)

  return (
    <div className="grid gap-4 md:grid-cols-2" data-testid="leader-consent-strip">
      <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4">
        <div className="flex items-center gap-2">
          <Award size={18} className="text-primary shrink-0" aria-hidden="true" />
          <Heading className="type-block-title">
            I consent to be listed in the PQC Community
          </Heading>
        </div>

        <p className="type-small text-muted-foreground">
          We feature people contributing to the advances of post-quantum cryptography.{' '}
          {LEADER_PROVENANCE_SENTENCE}
        </p>

        <div className="flex flex-col gap-2">
          <p className="type-small font-semibold text-foreground">
            You qualify for the PQC Community list if you contribute to:
          </p>
          <ul className="flex flex-col gap-2">
            {LEADER_CRITERIA.map((c) => (
              <li key={c.label} className="flex items-start gap-2.5">
                <c.icon size={15} className="text-primary mt-0.5 shrink-0" aria-hidden="true" />
                <div className="type-small">
                  <span className="font-semibold text-foreground">{c.label}</span>
                  <span className="text-muted-foreground"> — {c.detail}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <p className="type-small font-semibold text-foreground">Profile template</p>
            <RoleButton emphasis="quiet" dense onClick={handleCopy}>
              {copied ? (
                <>
                  <Check size={14} className="text-status-success" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy size={14} aria-hidden="true" />
                  Copy template
                </>
              )}
            </RoleButton>
          </div>
          <MonoBox as="pre" className="whitespace-pre-wrap select-all">
            {LEADER_TEMPLATE}
          </MonoBox>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={DISCUSSION_NEW_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={actionLinkCls}
          >
            <MessageSquare size={15} aria-hidden="true" />
            Submit on GitHub Discussions
            <ExternalLink size={13} aria-hidden="true" />
          </a>
          <a
            href={LINKEDIN_CONTACT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={actionLinkCls}
          >
            Message Eric Amador on LinkedIn
            <ExternalLink size={13} aria-hidden="true" />
          </a>
        </div>

        <p className="type-small text-muted-foreground">
          By requesting to be listed, you provide written consent to be referenced in the PQC
          Community on this platform.
        </p>
      </div>

      <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4">
        <div className="flex items-center gap-2">
          <ShieldX size={18} className="text-status-error shrink-0" aria-hidden="true" />
          <Heading className="type-block-title">Request correction or removal</Heading>
        </div>

        <p className="type-small text-muted-foreground">
          If you or your organization is listed on this page and you{' '}
          <span className="font-semibold text-foreground">do not wish to be referenced</span>, we
          will remove your entry <span className="font-semibold text-foreground">immediately</span>{' '}
          upon request.
        </p>

        <p className="type-small text-muted-foreground">
          We respect your right to control how your name and work are represented. No questions
          asked — reach out through either channel below and your listing will be corrected or taken
          down promptly.
        </p>

        <div className="flex flex-wrap gap-2">
          <a
            href={LEADER_REMOVAL_REQUEST_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={actionLinkCls}
          >
            <MessageSquare size={15} aria-hidden="true" />
            Request removal on GitHub Discussions
            <ExternalLink size={13} aria-hidden="true" />
          </a>
          <a
            href={LINKEDIN_CONTACT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={actionLinkCls}
          >
            Send a confidential LinkedIn message
            <ExternalLink size={13} aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  )
}
