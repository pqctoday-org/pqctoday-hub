// SPDX-License-Identifier: AGPL-3.0-only
import { useEffect, useRef, useState } from 'react'
import { Check, Link2 } from 'lucide-react'
import { Chip, StoryButton } from '@/components/storybook'
import { cn } from '@/lib/utils'
import type { AssistantRow } from '@/services/assistant/contract'
import { useExerciseProgressStore } from '@/store/useExerciseProgressStore'
import { useModuleStore } from '@/store/useModuleStore'
import { copyToClipboard } from '@/utils/clipboard'
import { COPY } from './copy'
import { extractLearnModuleSlug, isExercisesRow } from './learnAccess'

/** Calm progress chip for Learn module rows ("Completed") and Exercises rows ("Practiced"). */
export function RowProgressChip({
  row,
  className,
}: {
  row: Pick<AssistantRow, 'tag' | 'link'>
  className?: string
}) {
  const modules = useModuleStore((s) => s.modules)
  const practicedAt = useExerciseProgressStore((s) => s.practicedAt)

  const slug = extractLearnModuleSlug(row.link)
  if (!slug) return null

  if (isExercisesRow(row)) {
    const practiced = Object.prototype.hasOwnProperty.call(practicedAt, slug)
    if (!practiced) return null
    return <Chip className={cn('bg-muted text-foreground', className)}>Practiced</Chip>
  }

  if (row.link.includes('tab=workshop') || row.tag.includes('/w:')) return null

  const mod = Object.entries(modules).find(([key]) => key === slug)?.[1]
  if (mod?.status !== 'completed') return null
  return <Chip className={cn('bg-highlight text-heading', className)}>Completed</Chip>
}

/** A short address is public and always `/go/<tag>`. Anything else is not copied. */
export function isPublicGoLink(link: string): boolean {
  return /^\/go\/[^\s]+$/.test(link)
}

export function CopyLinkButton({
  link,
  title,
  label,
  className,
}: {
  link: string
  title: string
  /** The accessible name, when it must say more than "Copy link: <title>". */
  label?: string
  className?: string
}) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    []
  )
  if (!isPublicGoLink(link)) return null
  const onCopy = async () => {
    // A link only: the shared helper also covers browsers that refuse the clipboard call.
    // When it cannot copy, the link still works from the address bar.
    if (!(await copyToClipboard(`${window.location.origin}${link}`))) return
    setCopied(true)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 2000)
  }
  return (
    <StoryButton
      variant="quiet"
      onClick={onCopy}
      aria-label={label ?? `${COPY.copyLink}: ${title}`}
      className={cn('gap-1', className)}
    >
      {copied ? <Check size={14} aria-hidden="true" /> : <Link2 size={14} aria-hidden="true" />}
      <span>{copied ? COPY.linkCopied : COPY.copyLink}</span>
    </StoryButton>
  )
}
