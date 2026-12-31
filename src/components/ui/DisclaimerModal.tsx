// SPDX-License-Identifier: AGPL-3.0-only
import {
  LEADER_COMMUNITY_PROVENANCE,
  LEADER_REMOVAL_REQUEST_URL,
} from '@/components/Leaders/leadersConstants'
import { useCallback, useState } from 'react'
import { Construction, ExternalLink, Mail, MessageSquare } from 'lucide-react'
import { Button } from './button'
import { RoleButton } from '@/components/grammar'
import { useDisclaimerStore } from '../../store/useDisclaimerStore'
import { useOverlayEscape } from '@/hooks/useOverlayEscape'

/**
 * The first-visit notice: one slim strip in normal document flow, the same on every
 * page and every screen size. It is never fixed over the page and never portalled, so
 * nothing is covered and the page stays fully usable until the reader acknowledges it.
 *
 * The caller decides where the strip sits in flow (above the page content on every page;
 * below the role choices on the phone's first-run picker, UX-17). Same text, same
 * "I Understand" acknowledgement and same storage (`useDisclaimerStore`) everywhere.
 *
 * Layout: one short sentence, with the full notice and its links behind More, so the page's
 * own content starts near the top of the screen on a first visit.
 */
export function DisclaimerModal() {
  const { hasAcknowledgedCurrentMajor, acknowledgeDisclaimer } = useDisclaimerStore()
  const [forceClosed, setForceClosed] = useState(false)
  const [showFull, setShowFull] = useState(false)
  const isOpen = !hasAcknowledgedCurrentMajor() && !forceClosed

  const handleDismiss = useCallback(() => {
    acknowledgeDisclaimer()
    setForceClosed(true)
  }, [acknowledgeDisclaimer])

  // Esc via the shared overlay stack: closes only the topmost overlay.
  useOverlayEscape(isOpen, handleDismiss)

  if (!isOpen) return null

  return (
    <div
      className="mx-auto w-full max-w-5xl px-4 pb-2 pt-1.5 print:hidden"
      role="alert"
      aria-labelledby="disclaimer-title"
    >
      <div className="glass-panel rounded-xl bg-card flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3.5 py-1.5">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2">
          <h2
            id="disclaimer-title"
            className="type-small font-semibold flex items-center gap-1.5 text-foreground"
          >
            <Construction size={14} className="shrink-0 text-primary" aria-hidden="true" />
            Welcome to PQC Today
          </h2>
          <p className="text-xs text-muted-foreground">
            Educational site, may contain inaccuracies.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="min-h-touch h-auto px-2 text-xs text-primary-legible"
            aria-expanded={showFull}
            aria-controls="disclaimer-full"
            onClick={() => setShowFull((open) => !open)}
          >
            {showFull ? 'Less' : 'More'}
          </Button>
          <RoleButton
            emphasis="primary"
            dense
            className="min-h-touch h-auto px-3 text-xs"
            onClick={handleDismiss}
          >
            I Understand
          </RoleButton>
        </div>
        <div id="disclaimer-full" hidden={!showFull} className="basis-full pb-1.5">
          <DisclaimerText className="text-xs" />
          <DisclaimerLinks className="mt-1.5" />
        </div>
      </div>
    </div>
  )
}

/** The notice text. */
function DisclaimerText({ className }: { className: string }) {
  return (
    <p className={`${className} text-muted-foreground leading-relaxed`}>
      PQC Today is a{' '}
      <span className="font-medium text-foreground">community-driven educational platform</span>.
      Content is sourced from publicly available resources and{' '}
      <span className="font-medium text-foreground">may contain inaccuracies</span>. This site has
      not received endorsement from organizations referenced in its content.{' '}
      {LEADER_COMMUNITY_PROVENANCE} Anyone listed can{' '}
      <a
        href={LEADER_REMOVAL_REQUEST_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-primary underline underline-offset-2"
      >
        ask for a correction or removal
      </a>
      .
    </p>
  )
}

function DisclaimerLinks({ className }: { className: string }) {
  return (
    <div className={`${className} flex flex-wrap items-center gap-x-3 gap-y-1`}>
      <a
        href="https://github.com/pqctoday-org/pqctoday-hub/discussions/108"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-xs text-primary-legible hover:underline"
      >
        <MessageSquare size={12} />
        GitHub Discussions
        <ExternalLink size={10} />
      </a>
      <a
        href="mailto:pqctoday@proton.me"
        className="inline-flex items-center gap-1.5 text-xs text-primary-legible hover:underline"
      >
        <Mail size={12} />
        pqctoday@proton.me
      </a>
    </div>
  )
}
