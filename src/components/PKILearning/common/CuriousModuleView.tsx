import React, { useMemo, useCallback, useState } from 'react'
import { PersonaBlock } from '@/components/shared/PersonaBlock'
import { useNavigate } from 'react-router'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { MODULE_CATALOG } from '../moduleData'
import { ModuleVisualTab } from './ModuleVisualTab'
import { useModuleStore } from '@/store/useModuleStore'
import { usePersonaStore } from '@/store/usePersonaStore'
import { PERSONAS } from '@/data/learningPersonas'
import { CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { cn } from '@/lib/utils'
import { ModuleJourneyHeader } from '@/components/Journey/ModuleJourneyHeader'

interface CuriousModuleViewProps {
  moduleId: string
}

function InlineMoscaCheck() {
  const [shelfLife, setShelfLife] = useState(10)
  const [migrationYears, setMigrationYears] = useState(4)
  const [quantumHorizon, setQuantumHorizon] = useState(10)
  const total = shelfLife + migrationYears
  const urgent = total > quantumHorizon

  return (
    <section
      aria-label="Interactive Mosca timeline check"
      className="rounded-[6px] border border-border bg-card p-5 space-y-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="type-eyebrow font-mono text-muted-foreground">
            Try it yourself · Mosca check
          </p>
          <h2 className="type-section-title mt-0.5 text-foreground">
            Does your data outlive the quantum timeline?
          </h2>
        </div>
        <span
          className={cn(
            'rounded-[4px] border px-2.5 py-1 text-xs font-semibold',
            urgent
              ? 'border-chip-critical-border bg-chip-critical-bg text-chip-critical-fg'
              : 'border-chip-ok-border bg-chip-ok-bg text-chip-ok-fg'
          )}
        >
          {urgent
            ? `Action needed now (${total}y > ${quantumHorizon}y)`
            : `Window still open (${total}y ≤ ${quantumHorizon}y)`}
        </span>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <label className="space-y-1.5 text-xs text-muted-foreground">
          <span className="flex justify-between font-medium text-foreground">
            <span>Data shelf-life (X)</span>
            <span className="font-mono">{shelfLife} yrs</span>
          </span>
          <input
            type="range"
            min={1}
            max={30}
            aria-label="Data shelf-life (X), years"
            value={shelfLife}
            onChange={(e) => setShelfLife(Number(e.target.value))}
            className="w-full accent-primary"
          />
        </label>
        <label className="space-y-1.5 text-xs text-muted-foreground">
          <span className="flex justify-between font-medium text-foreground">
            <span>Migration time (Y)</span>
            <span className="font-mono">{migrationYears} yrs</span>
          </span>
          <input
            type="range"
            min={1}
            max={15}
            aria-label="Migration time (Y), years"
            value={migrationYears}
            onChange={(e) => setMigrationYears(Number(e.target.value))}
            className="w-full accent-primary"
          />
        </label>
        <label className="space-y-1.5 text-xs text-muted-foreground">
          <span className="flex justify-between font-medium text-foreground">
            <span>Quantum horizon (Z)</span>
            <span className="font-mono">{quantumHorizon} yrs</span>
          </span>
          <input
            type="range"
            min={5}
            max={25}
            aria-label="Quantum horizon (Z), years"
            value={quantumHorizon}
            onChange={(e) => setQuantumHorizon(Number(e.target.value))}
            className="w-full accent-primary"
          />
        </label>
      </div>
      <p className="type-small text-muted-foreground">
        Illustrative rule of thumb (Mosca&apos;s inequality: X + Y &gt; Z). If confidentiality life
        ({shelfLife}y) plus migration time ({migrationYears}y) exceeds your planning horizon (
        {quantumHorizon}y), data encrypted today is already exposed to Harvest Now, Decrypt Later.
      </p>
    </section>
  )
}

export const CuriousModuleView: React.FC<CuriousModuleViewProps> = ({ moduleId }) => {
  const navigate = useNavigate()
  const moduleMeta = MODULE_CATALOG[moduleId] // eslint-disable-line security/detect-object-injection
  const { updateModuleProgress, modules } = useModuleStore()
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const isCompleted = modules[moduleId]?.status === 'completed'
  // MainLayout deliberately contributes no horizontal padding when isMobileShell
  // (mobile-ux-layer, 2026-08-24) — every Mobile/* screen owns its own px-4
  // instead. This view predates that rollout and was never updated, so curious
  // mode rendered every module's text flush against the screen edges on mobile.
  const isMobileShell = useIsMobileShell()

  // Mark the module as reviewed — curious mode is intentionally low-friction, so
  // "I read the summary" is fine to credit on a click. Workshop-step credit is
  // deliberately NOT granted here: those steps require actually interacting with
  // the real workshop (via "Dive Deeper"), same discipline as the non-curious
  // module view (ModuleShell), where completedSteps only advance through
  // markStepComplete calls made from inside each interactive step, never as a
  // side effect of finishing the Learn tab.
  const markModuleReviewed = useCallback(
    (id: string) => {
      updateModuleProgress(id, { status: 'completed' })
    },
    [updateModuleProgress]
  )

  const handleMarkReviewed = () => {
    markModuleReviewed(moduleId)
  }

  // Find next/prev using persona path ordering (fall back to curious path)
  const { prevModuleId, nextModuleId, isOffPath } = useMemo(() => {
    const personaKey = selectedPersona ?? 'curious'
    const persona = PERSONAS[personaKey] // eslint-disable-line security/detect-object-injection
    const path = persona?.recommendedPath ?? PERSONAS.curious.recommendedPath
    const idx = path.indexOf(moduleId)
    if (idx === -1) return { prevModuleId: null, nextModuleId: null, isOffPath: true }
    return {
      prevModuleId: idx > 0 ? path[idx - 1] : null,
      nextModuleId: idx < path.length - 1 ? path[idx + 1] : null,
      isOffPath: false,
    }
  }, [moduleId, selectedPersona])

  // Mark this module as completed when they click Next.
  // For Curious persona, we just view the summary.
  const handleNext = () => {
    markModuleReviewed(moduleId)
    if (nextModuleId) {
      navigate(`/learn/${nextModuleId}`)
    } else {
      navigate('/learn')
    }
  }

  if (!moduleMeta) return null

  return (
    <div className={cn('space-y-6 w-full pb-12 mt-4', isMobileShell && 'px-4')}>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="w-full">
          {/* Back link (2026-08-02): PKILearningView's utility row above every
              module was removed as a duplicate of the global top bar, and it
              owned this link. ModuleShell picked it up for standard modules;
              curious mode renders its own header instead, so it needs its own. */}
          <Button
            variant="ghost"
            onClick={() => navigate('/learn')}
            className="mb-2 -ml-2 flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to Dashboard
          </Button>
          <h1 className="page-title">{moduleMeta.title}</h1>
          {/* Release 5: step bar of the objective in focus, other-role lens, resume line. */}
          <div className="mt-3">
            <ModuleJourneyHeader moduleId={moduleId} compact={isMobileShell} />
          </div>
          <p className="text-muted-foreground mt-2 text-lg">{moduleMeta.description}</p>
          {/* Round 9, wave 2 — "For your role" (the curious persona's paragraph; src/data/personaBlocks.ts). */}
          <PersonaBlock route={`/learn/${moduleId}`} className="mt-3" />
          {/* Endorse/Flag used to sit here as a pair of icons. PKILearningView
              now registers this module's Endorse/Flag into the global top bar
              for every /learn/<module-id> route, curious mode included, so a
              second pair here is the same duplication the 2026-08-02 header
              cleanup removed everywhere else. "Mark as Reviewed" stays: it's
              progress, not provenance, and has no top-bar equivalent. */}
          <div className="flex flex-wrap items-center gap-4 mt-6">
            <Button
              variant="ghost"
              onClick={handleMarkReviewed}
              disabled={isCompleted}
              className={`px-3 py-1.5 rounded-md font-medium text-sm transition-colors flex items-center gap-2 ${
                isCompleted
                  ? 'bg-status-success/20 text-status-success cursor-default border border-status-success/30'
                  : 'bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20 cursor-pointer'
              }`}
            >
              <CheckCircle size={16} />
              {isCompleted ? 'Reviewed ✓' : 'Mark as Reviewed'}
            </Button>
          </div>
        </div>
      </div>

      <ModuleVisualTab moduleId={moduleId} />

      {moduleId === 'pqc-101' && <InlineMoscaCheck />}

      {isOffPath && (
        <p className="text-xs text-muted-foreground text-center px-4 mt-8">
          This module isn&apos;t on your Curious Explorer path. Head back to the dashboard to stay
          on track.
        </p>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-4 pt-6 border-t border-border">
        {prevModuleId ? (
          <Button
            variant="ghost"
            type="button"
            onClick={() => navigate(`/learn/${prevModuleId}`)}
            className="flex items-center justify-center w-full sm:w-auto gap-2 px-5 py-2.5 rounded-lg border border-border hover:bg-muted text-muted-foreground transition-colors"
          >
            <ArrowLeft size={16} />
            Previous Module
          </Button>
        ) : (
          <div className="hidden sm:block" />
        )}

        {nextModuleId ? (
          <Button
            variant="gradient"
            type="button"
            onClick={handleNext}
            className="flex items-center justify-center w-full sm:w-auto gap-2 px-8 py-2.5 font-semibold rounded-lg transition-colors"
          >
            Next Module
            <ArrowRight size={16} />
          </Button>
        ) : (
          <Button
            variant="gradient"
            type="button"
            onClick={handleNext}
            className="flex items-center justify-center w-full sm:w-auto gap-2 px-8 py-2.5 font-semibold rounded-lg transition-colors shadow-lg shadow-accent/20"
          >
            {isOffPath ? 'Back to Learning Dashboard' : 'Finish Path'}
          </Button>
        )}
      </div>

      {PERSONAS.curious.recommendedPath.includes(moduleId) && (
        <div className="mt-8 p-6 glass-panel border border-primary/20 bg-primary/5 rounded-xl text-center">
          <h3 className="type-block-title mb-2">Want to learn more?</h3>
          <p className="text-muted-foreground mb-4">
            Explore the full lesson and interactive workshop for this module.
          </p>
          <Button
            variant="ghost"
            onClick={() => navigate(`/learn/${moduleId}?diveDeeper=true&tab=learn`)}
            className="px-6 py-2.5 bg-background border border-border hover:border-primary hover:text-primary transition-all rounded-lg font-medium shadow-sm"
          >
            Dive Deeper
          </Button>
        </div>
      )}
    </div>
  )
}
