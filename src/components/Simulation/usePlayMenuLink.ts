// SPDX-License-Identifier: AGPL-3.0-only
import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'

/** Build a shareable URL that opens the Simulation "Choose how to play" menu directly. */
export function buildSimPlayModalUrl(): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  return `${origin}/simulation?play=menu`
}

/** Copies the play menu's link and says how it went. Shared by the board's menu and the phone's. */
export function usePlayMenuLink(): { copied: boolean; copy: () => void } {
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    },
    []
  )
  const copy = () => {
    const write = navigator.clipboard?.writeText(buildSimPlayModalUrl())
    if (!write) {
      toast.error('Could not copy the link')
      return
    }
    write
      .then(() => {
        setCopied(true)
        toast.success('Link copied')
        if (timerRef.current) clearTimeout(timerRef.current)
        timerRef.current = setTimeout(() => setCopied(false), 2000)
      })
      .catch(() => toast.error('Could not copy the link'))
  }
  return { copied, copy }
}
