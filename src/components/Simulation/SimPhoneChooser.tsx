// SPDX-License-Identifier: AGPL-3.0-only
import { Check, Link2 } from 'lucide-react'
import { RoleButton } from '@/components/grammar'
import { Button } from '@/components/ui/button'
import { SimPhoneDialog } from './SimPhoneDialog'
import { usePlayMenuLink } from './usePlayMenuLink'

function Choice({
  title,
  children,
  onClick,
}: {
  title: string
  children: string
  onClick: () => void
}) {
  return (
    <Button
      type="button"
      variant="outline"
      size="tile"
      onClick={onClick}
      className="w-full flex-col items-start gap-0.5 whitespace-normal rounded-xl bg-card p-3 text-left"
    >
      <span className="type-body font-bold text-foreground">{title}</span>
      <span className="type-small font-normal leading-snug text-muted-foreground">{children}</span>
    </Button>
  )
}

/**
 * The phone's "Choose how to play": the same runs as the board's SimPlayChoiceModal, in one
 * column. It fills the screen, so the choice a player asked for is what they see.
 */
export function SimPhoneChooser({
  phaseLabel,
  introMinutes,
  overviewMinutes,
  overview,
  covered,
  onIntro,
  onOverview,
  onRestartOverview,
  onFullJourney,
  onPlayPhase,
  onClose,
}: {
  phaseLabel: string
  introMinutes: number
  overviewMinutes: number
  /** A saved place in the overview: `saved` when there is one, `valid` when it still fits. */
  overview: { saved: boolean; valid: boolean }
  covered: boolean
  onIntro: () => void
  onOverview: () => void
  onRestartOverview: () => void
  onFullJourney: () => void
  onPlayPhase: () => void
  onClose: () => void
}) {
  const { copied, copy } = usePlayMenuLink()
  return (
    <SimPhoneDialog
      full
      title="Choose how to play"
      testId="sim-phone-chooser"
      covered={covered}
      onClose={onClose}
      headerAction={
        <RoleButton
          emphasis="quiet"
          dense
          className="min-h-touch shrink-0 gap-1.5"
          aria-label="Copy link to play menu"
          onClick={copy}
        >
          {copied ? <Check size={16} aria-hidden="true" /> : <Link2 size={16} aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy link'}
        </RoleButton>
      }
    >
      <h3 className="type-small font-bold text-muted-foreground">Watch</h3>
      <div className="mt-1.5 space-y-2">
        <Choice title={`${introMinutes}-minute intro`} onClick={onIntro}>
          The quantum threat and the first planning steps. No background needed.
        </Choice>
        <Choice
          title={
            overview.valid
              ? 'Resume Executive Overview chapter'
              : `Executive Overview, about ${overviewMinutes} minutes`
          }
          onClick={onOverview}
        >
          Every phase, chapter by chapter, with the main documents each one produces.
        </Choice>
        {overview.saved && (
          <div className="type-small text-muted-foreground">
            <p>
              {overview.valid
                ? 'Resume restarts the current chapter.'
                : 'The route has changed; the overview will start from the beginning.'}
            </p>
            <RoleButton emphasis="quiet" className="min-h-touch" onClick={onRestartOverview}>
              Restart overview from beginning
            </RoleButton>
          </div>
        )}
        <Choice title="Full Migration Journey" onClick={onFullJourney}>
          Every required step in every phase. For practitioners and technical evaluators.
        </Choice>
      </div>
      <h3 className="mt-4 type-small font-bold text-muted-foreground">Play</h3>
      <div className="mt-1.5">
        <Choice title={`Play This Phase — ${phaseLabel}`} onClick={onPlayPhase}>
          Go straight to this phase&apos;s decisions. You choose; nothing is narrated.
        </Choice>
      </div>
    </SimPhoneDialog>
  )
}
