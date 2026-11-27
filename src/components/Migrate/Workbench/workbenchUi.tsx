// SPDX-License-Identifier: AGPL-3.0-only
// Small presentational helpers shared across the workbench. Semantic tokens only.

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { Button, type ButtonProps } from '../../ui/button'

const ARM_MS = 3000

/** Arm-then-confirm destructive action: first click arms it (swapping to
 *  `confirmChildren` for a few seconds), second click within the window fires
 *  `onConfirm`. Cheaper than a dialog for low-stakes, reversible-by-redoing
 *  actions like clearing a plan. Auto-disarms if left untouched. */
export function ConfirmButton({
  children,
  confirmChildren,
  onConfirm,
  variant = 'ghost',
  confirmVariant = 'destructive',
  ...buttonProps
}: {
  children: ReactNode
  confirmChildren: ReactNode
  onConfirm: () => void
  confirmVariant?: ButtonProps['variant']
} & Omit<ButtonProps, 'onClick' | 'children'>) {
  const [armed, setArmed] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    },
    []
  )

  return (
    <Button
      {...buttonProps}
      variant={armed ? confirmVariant : variant}
      // A caller's resting text colour (e.g. text-muted-foreground) would
      // otherwise survive the switch and sit on the solid red fill.
      className={
        armed && confirmVariant === 'destructive'
          ? cn(
              buttonProps.className,
              'bg-destructive text-destructive-foreground hover:bg-destructive/90 hover:text-destructive-foreground'
            )
          : buttonProps.className
      }
      onClick={() => {
        if (!armed) {
          setArmed(true)
          timerRef.current = setTimeout(() => setArmed(false), ARM_MS)
          return
        }
        if (timerRef.current) clearTimeout(timerRef.current)
        setArmed(false)
        onConfirm()
      }}
    >
      {armed ? confirmChildren : children}
    </Button>
  )
}
