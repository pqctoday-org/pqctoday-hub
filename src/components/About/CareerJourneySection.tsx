// SPDX-License-Identifier: AGPL-3.0-only
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { ClosedSection } from '@/components/grammar'
import { useScrollToWhenOpen } from '@/hooks/useScrollToWhenOpen'
import { Button } from '@/components/ui/button'

interface CareerJourneySectionProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const PANELS = [
  {
    src: '/journey/panel1.png',
    title: 'The Foundation (Marseille)',
    caption: 'Where it all began... Marseille: Physics.',
  },
  {
    src: '/journey/panel2.png',
    title: "The Master's Journey (Birmingham & Paris)",
    caption: 'Birmingham & Paris: Master in Software Engineering.',
  },
  {
    src: '/journey/panel3.png',
    title: 'Building the Vaults (Paris/Montrouge)',
    caption: 'Paris: Architecting the world’s digital vaults.',
  },
  {
    src: '/journey/panel4.png',
    title: 'The Atlantic Leap (Philadelphia & Atlanta)',
    caption: 'Crossing the Pond: Leading the EMV revolution & Digital Banking.',
  },
  {
    src: '/journey/panel5.png',
    title: 'The High-Tech Frontier (Austin)',
    caption: 'Austin: Protecting the Future (5G, PQC, and the Cloud).',
  },
  {
    src: '/journey/panel6.png',
    title: 'The Grand Finale (Panama City Beach)',
    caption: 'Work hard, Tri harder. Eric Amador: An Ironman Root of Trust!',
  },
]

export function CareerJourneySection({ open, onOpenChange }: CareerJourneySectionProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [wasOpen, setWasOpen] = useState(open)
  // Each opening starts at the first panel (render-time reset, as the pop-up did).
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setCurrentIndex(0)
  }
  useScrollToWhenOpen(open, 'career-journey')

  const next = () => setCurrentIndex((prev) => (prev + 1) % PANELS.length)
  const prev = () => setCurrentIndex((prev) => (prev - 1 + PANELS.length) % PANELS.length)

  return (
    <ClosedSection
      id="career-journey"
      title="My Career Journey"
      summary="Six panels, from Marseille to Panama City Beach"
      open={open}
      onOpenChange={onOpenChange}
      className="mt-5"
    >
      <div className="flex flex-col overflow-hidden">
        {/* Content Area */}
        <div className="relative flex-1 bg-muted/40 overflow-hidden flex items-center justify-center">
          <div
            key={currentIndex}
            className="w-full h-full flex flex-col items-center justify-center p-4 md:p-6 lg:p-8"
          >
            <div className="relative w-full max-w-lg aspect-square mb-4 md:mb-6 overflow-hidden rounded-lg border border-border bg-muted/20">
              <img
                src={PANELS[currentIndex].src}
                alt={PANELS[currentIndex].title}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="text-center max-w-2xl px-2">
              <h3 className="type-block-title mb-1 md:mb-2 text-heading">
                {PANELS[currentIndex].title}
              </h3>
              <p className="text-xs md:text-sm text-muted-foreground italic leading-relaxed">
                {PANELS[currentIndex].caption}
              </p>
            </div>
          </div>

          {/* Navigation Controls */}
          <Button
            variant="ghost"
            onClick={prev}
            className="absolute left-2 top-1/2 -translate-y-1/2 p-2 md:p-3 bg-muted/80 hover:bg-muted text-foreground rounded-full transition-all border border-border"
            aria-label="Previous panel"
          >
            <ChevronLeft size={20} className="md:w-6 md:h-6" />
          </Button>
          <Button
            variant="ghost"
            onClick={next}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 md:p-3 bg-muted/80 hover:bg-muted text-foreground rounded-full transition-all border border-border"
            aria-label="Next panel"
          >
            <ChevronRight size={20} className="md:w-6 md:h-6" />
          </Button>
        </div>

        {/* Footer / Progress */}
        <div className="p-4 border-t border-border flex items-center justify-between">
          <div className="flex gap-2">
            {PANELS.map((_, i) => (
              <Button
                variant="ghost"
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={`h-1.5 rounded-full transition-all ${
                  i === currentIndex
                    ? 'w-8 bg-primary'
                    : 'w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50'
                }`}
                aria-label={`Go to panel ${i + 1}`}
              />
            ))}
          </div>
          <p className="text-xs text-muted-foreground font-mono">
            {currentIndex + 1} / {PANELS.length}
          </p>
        </div>
      </div>
    </ClosedSection>
  )
}
