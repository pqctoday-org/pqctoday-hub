// SPDX-License-Identifier: AGPL-3.0-only
import { cva } from 'class-variance-authority'
import { focusRing } from '../storybook/variants'

export const buttonVariants = cva(
  `inline-flex items-center justify-center whitespace-nowrap text-sm font-semibold transition-colors duration-120 disabled:pointer-events-none disabled:opacity-50 ${focusRing}`,
  {
    variants: {
      variant: {
        // Interference v4.0: 6 px structural corners, 1 px borders, solid teal primary, no offset shadows.
        default:
          'rounded-[6px] font-semibold border border-primary bg-primary text-primary-foreground shadow-none hover:bg-primary-hover max-md:min-h-touch [&.h-auto]:rounded-[6px] [&.h-auto]:whitespace-normal',
        destructive:
          'rounded-[6px] font-semibold border border-destructive bg-destructive text-destructive-foreground shadow-none hover:bg-destructive/90 max-md:min-h-touch [&.h-auto]:rounded-[6px] [&.h-auto]:whitespace-normal',
        outline:
          'rounded-[6px] font-semibold border border-border bg-card text-card-foreground shadow-none hover:bg-muted max-md:min-h-touch [&.h-auto]:rounded-[6px] [&.h-auto]:whitespace-normal',
        secondary:
          'rounded-[6px] font-semibold border border-border bg-chip text-chip-foreground shadow-none hover:bg-chip/90 max-md:min-h-touch [&.h-auto]:rounded-[6px] [&.h-auto]:whitespace-normal',
        // UX grammar roles: primary (solid teal), secondary (`outline` above), quiet (text action).
        primary:
          'rounded-[6px] font-semibold border border-primary bg-primary text-primary-foreground shadow-none hover:bg-primary-hover',
        quiet:
          'rounded-[6px] font-medium border border-transparent bg-transparent text-primary-legible hover:bg-muted hover:text-foreground',
        ghost: 'rounded-[6px] hover:bg-muted hover:text-foreground',
        link: 'rounded-[4px] text-primary-legible underline-offset-4 hover:underline',
        gradient:
          'rounded-[6px] font-semibold border border-primary bg-primary text-primary-foreground shadow-none hover:bg-primary-hover max-md:min-h-touch [&.h-auto]:rounded-[6px] [&.h-auto]:whitespace-normal',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 px-3',
        lg: 'h-touch px-6',
        icon: 'h-touch w-touch touch-manipulation',
        role: 'h-auto min-h-touch px-4 py-2 whitespace-normal text-center',
        dense: 'h-auto min-h-[36px] max-md:min-h-touch px-3 py-1.5 whitespace-normal text-center',
        tile: 'h-auto min-h-[76px] w-full px-4 py-3 flex-col items-start justify-start text-left whitespace-normal gap-1 rounded-[6px]!',
      },
    },
    compoundVariants: [
      { variant: 'quiet', size: ['role', 'dense'], className: 'px-2' },
      {
        variant: ['default', 'destructive', 'outline', 'secondary', 'gradient'],
        size: 'icon',
        className: 'max-md:min-w-touch',
      },
    ],
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)
