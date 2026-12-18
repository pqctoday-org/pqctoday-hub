// SPDX-License-Identifier: AGPL-3.0-only
import { SimArtifactReveal } from './SimArtifactReveal'
import type { SimAutoRunPlayer } from './useSimAutoRunPlayer'

/**
 * What a phone shows while a narrated run plays: the current chapter, its exit gate, the words
 * being spoken and the document it just produced. The board tells this story on a larger screen
 * by opening each resource; the phone overview behind it did not change at all.
 */
export function SimPhoneChapter({
  player,
  className,
}: {
  player: SimAutoRunPlayer
  className?: string
}) {
  const focus = player.phaseFocus
  return (
    <section
      aria-label="Current chapter"
      data-testid="sim-phone-chapter"
      className={`space-y-3 text-left ${className ?? ''}`}
    >
      <div>
        <p className="type-small font-bold text-muted-foreground">
          {player.done
            ? 'Finished'
            : `Step ${Math.min(player.index + 1, player.total)} of ${player.total}`}
        </p>
        <h1 className="page-title">{focus?.name ?? 'Getting ready'}</h1>
      </div>
      {player.caption && (
        <p
          aria-live="polite"
          className="rounded-lg border-l-4 border-primary bg-primary/10 px-3 py-2 type-body text-foreground"
        >
          {player.caption}
        </p>
      )}
      {focus && <p className="type-body leading-relaxed text-foreground">{focus.summary}</p>}
      {focus?.gate && (
        <p className="type-small leading-relaxed text-muted-foreground">
          <span className="font-bold text-foreground">Exit gate:</span> {focus.gate}
        </p>
      )}
      <SimArtifactReveal type={player.reveal} variant="inline" onDismiss={player.dismissReveal} />
    </section>
  )
}
