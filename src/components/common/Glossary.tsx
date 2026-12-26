// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, useMemo, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence, useIsPresent } from 'framer-motion'
import { BookOpenText, Search, X, ExternalLink } from 'lucide-react'
import { Link } from 'react-router'
import { loadGlossary, type GlossaryTerm } from '../../data/glossary'
import clsx from 'clsx'
import { CategoryBadge } from '../ui/category-badge'
import { Button } from '@/components/ui/button'
import { useIsEmbedded } from '@/embed/EmbedProvider'
import { useAchievementStore } from '@/store/useAchievementStore'
import { useOverlayEscape } from '@/hooks/useOverlayEscape'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock'
import { partialMatchFallback } from '@/utils/searchMatch'
import { matchesGlossaryQuery, rankGlossaryTerms, sortGlossaryDefault } from '@/utils/searchRanking'
import { usePersonaStore } from '@/store/usePersonaStore'

const categoryColors = {
  algorithm: 'text-primary',
  protocol: 'text-secondary',
  standard: 'text-accent',
  concept: 'text-foreground',
  organization: 'text-tertiary',
}

const TermCard = ({ term }: { term: GlossaryTerm }) => (
  <div className="glass-panel glass-panel-row p-4 hover:border-primary/30 transition-colors min-w-0">
    <div className="flex items-start justify-between gap-2 mb-2">
      <div className="flex items-center gap-2 flex-wrap">
        <h3 className="type-block-title">{term.term}</h3>
        {term.acronym && term.acronym.trim().toLowerCase() !== term.term.trim().toLowerCase() && (
          <span className="text-xs font-mono text-muted-foreground">({term.acronym})</span>
        )}
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <CategoryBadge category={term.complexity} />
      </div>
    </div>
    {term.plainIntuition && (
      <p
        data-glossary-intuition
        className="mb-2 rounded-[6px] border-l-2 border-primary bg-muted/40 px-3 py-2 text-sm leading-relaxed text-foreground break-words"
      >
        <span className="font-semibold text-primary">In plain English: </span>
        {term.plainIntuition}
      </p>
    )}
    <p className="text-sm text-muted-foreground leading-relaxed mb-2 break-words">
      {term.definition}
    </p>
    {term.technicalNote && (
      <p className="text-xs text-muted-foreground italic mb-2 break-words">
        💡 {term.technicalNote}
      </p>
    )}
    {term.relatedModule && (
      <Link
        to={term.relatedModule}
        className={clsx(
          'inline-flex items-center gap-1 text-xs hover:underline',

          categoryColors[term.category]
        )}
      >
        <ExternalLink size={10} />
        Related module →
      </Link>
    )}
  </div>
)

/**
 * The glossary itself: search box, category and letter filters, and the term cards. One component
 * for the drawer's Glossary view and for the modal panel (embedded mode), so there is one copy.
 * `active` loads the terms and puts the cursor in the search box.
 */
export const GlossaryContent: React.FC<{
  active: boolean
  /**
   * A term to open on (from `?glossary=<term>`): the search box starts with it, and the term whose
   * name or acronym is exactly it comes first. An unknown term leaves the normal "no match" state.
   */
  focusTerm?: string
}> = ({ active, focusTerm }) => {
  const [search, setSearch] = useState(focusTerm ?? '')
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [activeLetter, setActiveLetter] = useState<string | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const [glossaryTerms, setGlossaryTerms] = useState<GlossaryTerm[]>([])
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)

  useEffect(() => {
    if (active) {
      loadGlossary().then(setGlossaryTerms)
      // CC-15: drive the first-jargon-decoded achievement for curious users.
      // Idempotent — recordSectionVisit guards against duplicates.
      useAchievementStore.getState().recordSectionVisit('curious:glossary-opened')
    }
  }, [active])

  // While the modal slides out, AnimatePresence keeps showing the props it had when it began
  // to leave (`active` stays true). Without this check the pending focus move would still fire
  // and take focus back from the control that opened the glossary.
  const isPresent = useIsPresent()

  // Focus search on open
  useEffect(() => {
    if (active && isPresent && searchRef.current) {
      const timer = setTimeout(() => searchRef.current?.focus(), 200)
      return () => clearTimeout(timer)
    }
  }, [active, isPresent])

  const categories = ['all', 'algorithm', 'protocol', 'standard', 'concept', 'organization']

  const { filteredTerms, partialMissing } = useMemo(() => {
    const filtered = glossaryTerms.filter((t) => {
      if (activeCategory !== 'all' && t.category !== activeCategory) return false
      if (activeLetter && !t.term.toUpperCase().startsWith(activeLetter)) return false
      return true
    })
    if (!search.trim()) {
      return { filteredTerms: sortGlossaryDefault(filtered, selectedPersona), partialMissing: null }
    }
    const base = [...filtered].sort((a, b) => a.term.localeCompare(b.term))
    const haystack = (t: GlossaryTerm) => [
      t.term,
      t.acronym,
      t.definition,
      t.plainIntuition,
      t.technicalNote,
    ]
    // Every meaningful word must appear somewhere in term/acronym/definition,
    // supporting punctuated standard IDs like "CSWP.39" -> "CSWP 39".
    const strict = base.filter((t) => matchesGlossaryQuery(haystack(t), search))
    if (strict.length > 0) {
      return { filteredTerms: rankGlossaryTerms(strict, search, focusTerm), partialMissing: null }
    }
    // Nothing has every word: for a 3+ word query, fall back to terms that match
    // all but one word and say which word(s) were not matched.
    const partial = partialMatchFallback(base, haystack, search)
    if (!partial || partial.length === 0) return { filteredTerms: strict, partialMissing: null }
    return {
      filteredTerms: rankGlossaryTerms(
        partial.map((p) => p.item),
        search,
        focusTerm
      ),
      partialMissing: [...new Set(partial.flatMap((p) => p.missing))],
    }
  }, [glossaryTerms, search, activeCategory, activeLetter, focusTerm, selectedPersona])

  const availableLetters = useMemo(() => {
    const letters = new Set(glossaryTerms.map((t) => t.term[0].toUpperCase()))
    return Array.from(letters).sort()
  }, [glossaryTerms])

  return (
    <>
      <div className="p-4 border-b border-border shrink-0">
        {/* Search */}
        <div className="relative mb-3">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            ref={searchRef}
            type="text"
            placeholder="Search terms..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setActiveLetter(null)
            }}
            className="w-full bg-muted/30 border border-border rounded-lg pl-10 pr-4 py-2 min-h-touch text-sm focus:outline-none focus:border-primary/50 transition-colors text-foreground placeholder:text-muted-foreground"
            aria-label="Search glossary terms"
          />
        </div>

        {/* Category Tabs */}
        <div className="flex gap-1.5 flex-wrap mb-2">
          {categories.map((cat) => (
            <Button
              variant="ghost"
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={clsx(
                'px-2.5 py-1 min-h-[36px] rounded-full type-small font-semibold capitalize transition-colors border',
                activeCategory === cat
                  ? 'bg-primary/10 text-primary border-primary/30'
                  : 'text-muted-foreground border-border hover:border-primary/20'
              )}
            >
              {cat}
            </Button>
          ))}
        </div>

        {/* A-Z Index */}
        <div className="flex gap-0.5 flex-wrap">
          {availableLetters.map((letter) => (
            <Button
              variant="ghost"
              key={letter}
              onClick={() => setActiveLetter(activeLetter === letter ? null : letter)}
              className={clsx(
                'w-9 h-9 rounded text-xs font-bold transition-colors',
                activeLetter === letter
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted/50'
              )}
            >
              {letter}
            </Button>
          ))}
        </div>
      </div>

      {/* Terms List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        <p className="text-xs text-muted-foreground mb-2">
          {filteredTerms.length} term{filteredTerms.length !== 1 ? 's' : ''}
        </p>
        <div role="status" aria-live="polite">
          {partialMissing && (
            <p className="text-xs text-warning bg-warning/10 border border-warning/30 rounded-md px-3 py-2">
              No term contains every word. Showing terms that match all but one — not matched:{' '}
              {partialMissing.map((w) => `"${w}"`).join(', ')}.
            </p>
          )}
        </div>
        {filteredTerms.map((term) => (
          <TermCard key={term.term} term={term} />
        ))}
        {filteredTerms.length === 0 && (
          <div className="text-center py-12 text-muted-foreground italic">
            No terms match your search.
          </div>
        )}
      </div>
    </>
  )
}

export const Glossary: React.FC<{
  isOpen: boolean
  onClose: () => void
  focusTerm?: string
}> = ({ isOpen, onClose, focusTerm }) => {
  const isEmbedded = useIsEmbedded()
  const dialogRef = useFocusTrap(isOpen)
  useBodyScrollLock(isOpen && !isEmbedded)

  // Esc via the shared overlay stack: closes only the topmost overlay.
  useOverlayEscape(isOpen, onClose, { rootRef: dialogRef })

  // Not embedded (2026-08-01 bug fix — "clicking outside does not close the
  // glossary box"): rendered inline before, nested deep inside MainLayout's
  // top-bar button tree. A `fixed inset-0` backdrop only actually covers the
  // full viewport when nothing between it and the document root introduces a
  // new stacking/containing-block context (a CSS transform, filter, etc. on
  // any ancestor breaks this silently) — confirmed via elementFromPoint that
  // clicks in the page body were reaching page content, not this backdrop.
  // Portal to document.body instead, the same fix PersonaSwitchModal.tsx
  // already uses for the identical reason. Embedded mode is untouched — it
  // deliberately uses `absolute` positioning relative to the embed container,
  // which a body-level portal would break.
  const content = (
    <>
      {/* Modal */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={`${isEmbedded ? 'absolute' : 'fixed'} inset-0 z-overlay bg-scrim/60 backdrop-blur-sm`}
              onClick={onClose}
            />

            {/* Panel */}
            <motion.div
              initial={{ opacity: 0, x: 300 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 300 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className={`${isEmbedded ? 'absolute' : 'fixed'} right-0 top-0 bottom-0 z-dialog w-full max-w-lg bg-background border-l border-border shadow-2xl flex flex-col overflow-hidden`}
              ref={dialogRef}
              role="dialog"
              aria-label="PQC Glossary"
              aria-modal="true"
            >
              {/* Header */}
              <div className="p-4 border-b border-border shrink-0">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="type-section-title flex items-center gap-2">
                    <BookOpenText size={22} />
                    PQC Glossary
                  </h2>
                  <Button
                    variant="ghost"
                    onClick={onClose}
                    className="p-1.5 rounded-lg hover:bg-muted/50 transition-colors text-muted-foreground"
                    aria-label="Close glossary"
                  >
                    <X size={20} />
                  </Button>
                </div>
              </div>

              <GlossaryContent active={isOpen} focusTerm={focusTerm} />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )

  return isEmbedded ? content : createPortal(content, document.body)
}
