// SPDX-License-Identifier: AGPL-3.0-only
import * as React from 'react'
import { cn } from '../../lib/utils'
import { focusRing } from '../storybook/variants'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string
}

// The phone height is the grammar's touch size (`h-touch`, 44 px). The page's base text is 14 px,
// so a rem height such as `h-11` would draw 38.5 px.
const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, error, ...props }, ref) => {
    const errorId = error ? `${props.id ?? props.name ?? 'input'}-error` : undefined
    return (
      <div className="w-full">
        <input
          type={type}
          className={cn(
            `flex h-touch md:h-10 w-full rounded-[6px] border bg-card px-3 py-2 text-sm text-foreground transition-colors duration-120 file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`,
            error ? 'border-destructive' : 'border-input',
            className
          )}
          ref={ref}
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
          {...props}
        />
        {error && (
          <p
            id={errorId}
            role="alert"
            aria-live="polite"
            className="mt-1.5 text-xs text-status-error"
          >
            {error}
          </p>
        )}
      </div>
    )
  }
)
Input.displayName = 'Input'

export { Input }
