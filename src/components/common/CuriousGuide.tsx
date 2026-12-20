// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState } from 'react'
import { Link } from 'react-router'
import { ClosedSection } from '@/components/grammar'
import { useScrollToWhenOpen } from '@/hooks/useScrollToWhenOpen'
import {
  X,
  ChevronLeft,
  ChevronRight,
  Lock,
  Cpu,
  Clock,
  Compass,
  Scale,
  ArrowRight,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { usePersonaStore } from '@/store/usePersonaStore'
import { useRightPanelStore } from '@/store/useRightPanelStore'
import { logEvent, personaLabel } from '@/utils/analytics'

interface CuriousStep {
  icon: React.FC<{ size?: number; className?: string }>
  title: string
  body: string
  ctaLabel: string
  ctaPath: string
}

const STEPS: CuriousStep[] = [
  {
    icon: Lock,
    title: "Everything's encrypted",
    body: "Every bank transfer, email, and software update relies on cryptography quietly running in the background. Today's algorithms are decades old — and they're about to be replaced.",
    ctaLabel: 'See what changes',
    ctaPath: '/learn/pqc-101',
  },
  {
    icon: Cpu,
    title: 'Quantum changes the math',
    body: 'A powerful enough quantum computer would break the algorithms protecting that traffic. Some adversaries are already collecting encrypted data today to decrypt later.',
    ctaLabel: 'Explore the threats',
    ctaPath: '/threats',
  },
  {
    icon: Clock,
    title: 'The clock is already ticking',
    body: 'NIST published its first three post-quantum standards in 2024. For U.S. National Security Systems, new acquisitions must be CNSA 2.0-compliant from January 2027; other sectors and countries are on their own, mostly later, timelines.',
    ctaLabel: 'See the timeline',
    ctaPath: '/timeline',
  },
  {
    icon: Compass,
    title: 'Find your starting point',
    body: "You don't need a cryptography background. Pick a starting tile on the Explore page and follow the trail — at any depth that fits.",
    ctaLabel: 'Open the Explorer',
    ctaPath: '/explore',
  },
  // B+ remediation 1.5 (2026-08-10). "Why should I believe you" is the first
  // question a newcomer forms and the last one this guide answered — the
  // editorial-independence page is the site's strongest artifact and was
  // reachable only from the global footer, Sponsor and Revisions, none of
  // which a first-time reader visits. Added as the closing step, where the
  // suspicion actually forms.
  {
    icon: Scale,
    title: 'Why you can check us',
    body: 'Our sources, corrections and editorial rules are public, and we publish who funds the site and what that funding cannot buy. If something looks wrong, check the sources listed on that page.',
    ctaLabel: 'Read our independence policy',
    ctaPath: '/editorial-independence',
  },
]

/**
 * 4-step floating tour for the curious persona on first Landing visit.
 *
 * Renders only when:
 *   - selectedPersona === 'curious'
 *   - curiousGuideDismissed is false in usePersonaStore
 *
 * Dismiss is permanent per browser (Zustand persisted at version 7). The
 * "Finish" button on the last step also calls dismissCuriousGuide so the tour
 * doesn't reappear when the user navigates back to Landing.
 */
export const CuriousGuide: React.FC = () => {
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const curiousGuideDismissed = usePersonaStore((s) => s.curiousGuideDismissed)
  const dismissCuriousGuide = usePersonaStore((s) => s.dismissCuriousGuide)
  const isRightPanelOpen = useRightPanelStore((s) => s.isOpen)
  const [stepIndex, setStepIndex] = useState(0)
  // UX fix (B+ round 8, 2026-09-19): the tour no longer opens itself. A
  // first-time Curious visitor sees a one-line "Take the tour" offer instead
  // of a tour appearing unbidden over the page; the tour opens in the page on click.
  // Dismissing the offer is the same permanent dismiss as finishing the tour.
  const [opened, setOpened] = useState(false)
  useScrollToWhenOpen(opened, 'curious-guide')

  const eligible = selectedPersona === 'curious' && !curiousGuideDismissed
  const step = STEPS[stepIndex]
  const isLastStep = stepIndex === STEPS.length - 1

  if (!eligible || !step) return null

  if (!opened) {
    // Yield to any open right-hand drawer (Assistant, Guide, Glossary, FAQ, Bookmarks, Sources,
    // Workshop) so the floating tour pill never overlaps the Assistant Send button or drawer footer.
    if (isRightPanelOpen) return null
    return (
      <div
        className="fixed bottom-4 right-4 z-overlay flex items-center gap-1 rounded-[6px] border border-border bg-card py-1 pl-3 pr-1 shadow-sm"
        data-testid="curious-guide-offer"
      >
        <Button
          variant="ghost"
          size="sm"
          className="h-7 gap-1.5 px-2 text-xs font-medium text-primary"
          onClick={() => {
            logEvent('Curious Guide', 'Opened', personaLabel('from=offer'))
            setOpened(true)
          }}
        >
          <Compass size={14} aria-hidden="true" />
          Take the {STEPS.length}-step tour
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            logEvent('Curious Guide', 'Dismissed', personaLabel('step=0|reason=offer'))
            dismissCuriousGuide()
          }}
          aria-label="Dismiss tour offer"
          className="h-7 w-7 p-0"
        >
          <X size={14} aria-hidden="true" />
        </Button>
      </div>
    )
  }

  const handleDismiss = (reason: 'x' | 'finish' | 'cta') => {
    logEvent('Curious Guide', 'Dismissed', personaLabel(`step=${stepIndex + 1}|reason=${reason}`))
    dismissCuriousGuide()
  }

  const handleNext = () => {
    if (isLastStep) {
      handleDismiss('finish')
      return
    }
    logEvent('Curious Guide', 'Step Advance', personaLabel(`from=${stepIndex + 1}`))
    setStepIndex((i) => Math.min(i + 1, STEPS.length - 1))
  }

  const handlePrev = () => {
    if (stepIndex === 0) return
    setStepIndex((i) => Math.max(i - 1, 0))
  }

  const Icon = step.icon

  return (
    <ClosedSection
      id="curious-guide"
      title={`A ${STEPS.length}-step tour`}
      summary="Why post-quantum cryptography matters, in five short steps"
      open={opened}
      onOpenChange={setOpened}
      className="mt-6"
    >
      <div
        data-testid="curious-guide"
        aria-labelledby="curious-guide-title"
        aria-describedby="curious-guide-body"
        role="group"
      >
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary/15 text-primary">
              <Icon size={16} aria-hidden="true" />
            </span>
            <p className="type-eyebrow font-extrabold text-heading">
              Step {stepIndex + 1} of {STEPS.length}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDismiss('x')}
            aria-label="Dismiss tour"
            className="h-7 w-7 p-0 shrink-0 -mr-1"
          >
            <X size={14} aria-hidden="true" />
          </Button>
        </div>

        <h3 id="curious-guide-title" className="type-block-title mb-2">
          {step.title}
        </h3>
        <p id="curious-guide-body" className="text-sm text-muted-foreground leading-relaxed mb-4">
          {step.body}
        </p>

        <div className="flex items-center justify-between gap-2 flex-wrap">
          <Link
            to={step.ctaPath}
            onClick={() => {
              logEvent(
                'Curious Guide',
                'CTA Clicked',
                personaLabel(`step=${stepIndex + 1}|path=${step.ctaPath}`)
              )
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
          >
            {step.ctaLabel}
            <ArrowRight size={12} aria-hidden="true" />
          </Link>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={handlePrev}
              disabled={stepIndex === 0}
              aria-label="Previous step"
              className="h-7 w-7 p-0"
            >
              <ChevronLeft size={14} />
            </Button>
            <Button
              variant={isLastStep ? 'gradient' : 'outline'}
              size="sm"
              onClick={handleNext}
              className="h-7 px-3 text-xs"
            >
              {isLastStep ? 'Finish' : 'Next'}
              {!isLastStep && <ChevronRight size={14} className="ml-1" />}
            </Button>
          </div>
        </div>
      </div>
    </ClosedSection>
  )
}
