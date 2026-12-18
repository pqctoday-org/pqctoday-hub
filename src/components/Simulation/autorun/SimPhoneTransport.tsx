// SPDX-License-Identifier: AGPL-3.0-only
import {
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Square,
  Volume2,
  VolumeX,
  X,
  type LucideIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { isWalkthroughMode, type SimAutoRunPlayer } from './useSimAutoRunPlayer'

const control =
  'h-auto min-h-touch min-w-touch shrink-0 rounded-md p-0 type-small font-bold text-background hover:bg-background/10 hover:text-background'

function IconControl({
  icon: Icon,
  label,
  onClick,
  disabled,
}: {
  icon: LucideIcon
  label: string
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={control}
    >
      <Icon size={20} aria-hidden="true" />
    </Button>
  )
}

/** The narrated run's controls on a phone: one row. The story itself is in SimPhoneChapter. */
export function SimPhoneTransport({ player }: { player: SimAutoRunPlayer }) {
  const unit = isWalkthroughMode(player.mode) ? 'chapter' : 'pass'
  return (
    <div
      role="group"
      aria-label="Tour controls"
      className="mx-auto flex w-full max-w-[420px] items-center justify-between"
    >
      {!player.done && (
        <>
          <IconControl
            icon={SkipBack}
            label={`Previous ${unit}`}
            onClick={player.prevPass}
            disabled={player.canPrevPass === false}
          />
          {player.paused ? (
            <IconControl icon={Play} label="Resume" onClick={player.resume} />
          ) : (
            <IconControl icon={Pause} label="Pause" onClick={player.pause} />
          )}
          <IconControl
            icon={SkipForward}
            label={`Next ${unit}`}
            onClick={player.nextPass}
            disabled={player.canNextPass === false}
          />
          <Button
            type="button"
            variant="ghost"
            aria-label={`Speed: ${player.speed}`}
            onClick={player.cycleSpeed}
            className={`${control} capitalize`}
          >
            {player.speed}
          </Button>
        </>
      )}
      <IconControl
        icon={player.voiceOn ? Volume2 : VolumeX}
        label={player.voiceOn ? 'Turn the voice off' : 'Turn the voice on'}
        onClick={player.toggleVoice}
      />
      <IconControl
        icon={player.done ? X : Square}
        label={player.done ? 'Close' : 'Stop'}
        onClick={player.stop}
      />
    </div>
  )
}
