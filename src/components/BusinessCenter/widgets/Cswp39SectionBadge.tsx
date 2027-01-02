// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Hover-popover badge that shows the §-reference for an artifact and, on
 * hover/focus, expands to a small popover with the parent section's summary
 * pulled from `CSWP39_SECTIONS`. Reuses the existing static `CSWP39_SECTIONS`
 * data — no new content authored.
 *
 * The badge stops click propagation so a click on the badge does NOT trigger
 * the surrounding ArtifactPlaceholder's create-on-click handler.
 */
import { useState, useRef } from 'react'
import { Chip } from '@/components/grammar'
import { CSWP39_SECTIONS } from '@/components/Compliance/cswp39Data'
import { CSWP39_REAL_HEADINGS } from '@/data/cswp39Headings'

export interface Cswp39SectionBadgeProps {
  /** §-reference from the tool registry, e.g. "§5.4". */
  sectionRef: string
  /** Sub-section label, e.g. "Cryptographic architecture". */
  subSection?: string
}

interface ResolvedSectionSummary {
  ref: string
  title: string
  summary: string
}

const INTRO_SECTION_SUMMARIES: Record<string, string> = {
  '§1': 'Why organizations need cryptographic agility across protocols, applications, hardware, and operational processes before algorithms must be replaced under time pressure.',
  '§2': 'Lessons from prior cryptographic transitions (DES to AES, SHA-1 to SHA-2/3, RSA-1024 to 2048+): multi-year timelines, interoperability friction, recurring transition drivers (§2.3), and resource constraints.',
  '§7': 'Closing summary of cryptographic agility strategies across protocols, implementations, and organizational risk-management plans.',
}

/**
 * Find the parent CSWP.39-upd1 section summary for a sub-reference like "§5.4"
 * or "§2.3". Checks `CSWP39_SECTIONS` (§3–§6) first, then falls back to the
 * verbatim heading table (`CSWP39_REAL_HEADINGS`) for §1, §2 and §7 so badges
 * such as `§2.3` ("Constant Needs of Transition") still render a rich popover.
 */
function findParentSection(sectionRef: string): ResolvedSectionSummary | undefined {
  const m = sectionRef.match(/§(\d)/)
  if (!m) return undefined
  const topNum = m[1]
  const found = CSWP39_SECTIONS.find((s) => s.id === `section-${topNum}`)
  if (found) return { ref: found.ref, title: found.title, summary: found.summary }
  const topRef = `§${topNum}`
  const title = CSWP39_REAL_HEADINGS[topRef]
  const summary = INTRO_SECTION_SUMMARIES[topRef]
  if (!title || !summary) return undefined
  return { ref: topRef, title, summary }
}

export function Cswp39SectionBadge({ sectionRef, subSection }: Cswp39SectionBadgeProps) {
  const [open, setOpen] = useState(false)
  const wrapperRef = useRef<HTMLSpanElement>(null)

  const parent = findParentSection(sectionRef)

  const tooltipText = subSection
    ? `NIST CSWP.39 ${sectionRef} — ${subSection}`
    : `NIST CSWP.39 ${sectionRef}`

  return (
    <span
      ref={wrapperRef}
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {/* Tap-toggle (2026-08-24 audit R4.8): hover/focus alone leaves the
          popover unreachable on touch — a phone reader could see the bare
          §-ref but never the section summary the badge exists to surface.
          role="button" + tabIndex since this needs to be its own tap
          target, not just inherit the parent span's hover handlers.
          stopPropagation matches this file's own stated intent (a tap must
          not fall through to a surrounding create-on-click handler). */}
      <span
        role="button"
        tabIndex={0}
        aria-label={tooltipText}
        aria-expanded={open}
        title={tooltipText}
        onClick={(e) => {
          e.stopPropagation()
          setOpen((o) => !o)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            e.stopPropagation()
            setOpen((o) => !o)
          }
        }}
        className="inline-flex shrink-0 cursor-help rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
      >
        <Chip family="category" word={sectionRef} />
      </span>
      {open && parent && (
        <span
          role="tooltip"
          className="absolute left-0 top-full mt-1 z-50 w-72 p-3 bg-background text-left rounded-2xl border border-border bg-card rounded-2xl"
        >
          <span className="type-eyebrow block font-bold text-muted-foreground mb-1">
            NIST CSWP.39 {parent.ref}
          </span>
          <span className="block text-sm font-semibold text-foreground mb-1">{parent.title}</span>
          <span className="block text-xs text-muted-foreground leading-relaxed">
            {parent.summary}
          </span>
          {subSection && (
            <span className="block type-small text-foreground/80 mt-2 pt-2 border-t border-border/50">
              <span className="font-mono text-muted-foreground">{sectionRef}</span> {subSection}
            </span>
          )}
        </span>
      )}
    </span>
  )
}
