// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-object-injection -- every bracket access below is keyed by a
   typed union (Region / PersonaId) or a value drawn from AVAILABLE_INDUSTRIES itself, never
   free-form user input; RegionIndustryPill.tsx (folded into this modal) used the same
   file-level suppression for the identical pattern. */
import { useJourneyStore } from '@/store/useJourneyStore'
import React, { useState } from 'react'
import { createPortal } from 'react-dom'
import { X, Globe, Layers } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FilterDropdown, type FilterDropdownItem } from '@/components/common/FilterDropdown'
import { RoleOpticGraphic } from '@/components/Landing/RoleOpticGraphic'
import { PERSONAS } from '@/data/learningPersonas'
import { personaTradeSentence, describePersonaAdaptation } from '@/data/personaConfig'
import type { PersonaId } from '@/data/learningPersonas'
import { usePersonaStore } from '@/store/usePersonaStore'
import type { Region } from '@/store/usePersonaStore'
import { useAssessmentStore } from '@/store/useAssessmentStore'
import { PERSONA_TIMELINE_REGION, PERSONA_THREATS_DEFAULT_INDUSTRIES } from '@/data/personaConfig'
import { REGION_LEAD_JURISDICTION } from '@/data/jurisdictionsData'
import { REGIONS, INDUSTRY_ICONS } from '@/data/regionIndustryOptions'
import { AVAILABLE_INDUSTRIES } from '@/hooks/assessmentData'
import { logPersonaSelected, logRegionSelected } from '@/utils/analytics'
import { useOverlayEscape } from '@/hooks/useOverlayEscape'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { useScopeSector } from '@/hooks/useScopeSector'
import { cn } from '@/lib/utils'

const REGION_ITEMS: FilterDropdownItem[] = REGIONS.map((r) => ({
  id: r.id,
  label: r.label,
  icon: <r.Icon size={14} aria-hidden="true" />,
}))

const INDUSTRY_ITEMS: FilterDropdownItem[] = AVAILABLE_INDUSTRIES.map((industry) => {
  const Icon = INDUSTRY_ICONS[industry] ?? Layers
  return { id: industry, label: industry, icon: <Icon size={14} aria-hidden="true" /> }
})

/** Identical order to RoleHomeView ("Who's asking?") so top bar and home role lists always match. */
const PERSONA_ORDER: PersonaId[] = [
  'executive',
  'grc',
  'developer',
  'architect',
  'ops',
  'researcher',
  'cert-engineer',
  'curious',
]

interface Props {
  onClose: () => void
}

export const PersonaSwitchModal: React.FC<Props> = ({ onClose }) => {
  const {
    selectedPersona,
    setPersona,
    skipPersonalization,
    selectedRegion,
    selectedIndustries,
    setRegion,
  } = usePersonaStore()
  const { setCountry, assessmentStatus, editFromStep } = useAssessmentStore()
  const containerRef = useFocusTrap(true)

  const hasCustomRegion = selectedRegion !== null && selectedRegion !== 'global'
  const hasCustomIndustries = selectedIndustries.length > 0
  const effectiveRegion: Region | 'All' = hasCustomRegion
    ? selectedRegion
    : selectedPersona
      ? PERSONA_TIMELINE_REGION[selectedPersona]
      : 'global'
  const effectiveIndustries: string[] = hasCustomIndustries
    ? selectedIndustries
    : selectedPersona
      ? PERSONA_THREATS_DEFAULT_INDUSTRIES[selectedPersona]
      : []

  const handleRegionSelect = (id: string) => {
    const region: Region = id === 'All' ? 'global' : (id as Region)
    setRegion(region)
    setCountry(region === 'global' ? 'Global' : REGION_LEAD_JURISDICTION[region])
    logRegionSelected(region)
    if (assessmentStatus === 'complete') editFromStep(0)
  }

  const handleIndustrySelect = useScopeSector()

  useOverlayEscape(true, onClose)

  const [previewId, setPreviewId] = useState<PersonaId | null>(null)
  const shownId = previewId ?? selectedPersona ?? 'executive'
  const shownAdaptation = describePersonaAdaptation(shownId)

  const handleSelect = (id: PersonaId) => {
    if (id !== selectedPersona) {
      if (selectedPersona) useJourneyStore.getState().noteRoleSwitch(selectedPersona, id)
      setPersona(id)
      logPersonaSelected(id, 'switch')
    }
    onClose()
  }

  const handleShowEverything = () => {
    setPersona(null)
    skipPersonalization()
    onClose()
  }

  return createPortal(
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-overlay bg-scrim/60" onClick={onClose} aria-hidden="true" />

      {/* Modal — mirrors RoleHomeView's 1px-ruled role list + live optical preview */}
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="persona-switch-title"
        tabIndex={-1}
        className="fixed inset-0 z-overlay flex items-start justify-center overflow-y-auto p-4 pt-[6vh] pointer-events-none outline-none"
      >
        <div className="pointer-events-auto w-full max-w-3xl rounded-[6px] border border-border bg-card p-6 shadow-lg">
          <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
            <div>
              <p className="type-eyebrow">Role · Region · Industry</p>
              <h2 id="persona-switch-title" className="type-section-title mt-1">
                Switch your role
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Navigation, lessons and recommendations adapt to your role; nothing is locked.
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 shrink-0 p-0"
              onClick={onClose}
              aria-label="Close"
            >
              <X size={16} />
            </Button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] md:items-start">
            {/* Left: 1px-ruled 8-role list matching RoleHomeView */}
            <div>
              <p className="type-eyebrow mb-2">{PERSONA_ORDER.length} roles</p>
              <ul className="flex flex-col border-t border-border" aria-label="Roles">
                {PERSONA_ORDER.map((id) => {
                  const persona = PERSONAS[id]
                  const isActive = selectedPersona === id
                  const isPreviewed = shownId === id
                  return (
                    <li key={id} className="border-b border-border">
                      {/* eslint-disable-next-line no-restricted-syntax -- full-width 1px-ruled Swiss role row matching RoleHomeView */}
                      <button
                        type="button"
                        onClick={() => handleSelect(id)}
                        aria-pressed={isActive}
                        data-workshop-target={`persona-role-${id}`}
                        onMouseEnter={() => setPreviewId(id)}
                        onFocus={() => setPreviewId(id)}
                        className={cn(
                          'flex min-h-[42px] w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm transition-colors duration-120 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
                          isPreviewed
                            ? 'border-l-[3px] border-l-highlight-border bg-muted font-bold text-primary-legible'
                            : 'border-l-[3px] border-l-transparent font-normal text-foreground hover:bg-muted/50'
                        )}
                      >
                        <span className="truncate">{persona.label}</span>
                        <span className="flex shrink-0 items-center gap-2">
                          {isActive && (
                            <span className="rounded-[4px] bg-highlight px-1.5 py-0.5 font-mono text-xs text-primary-legible">
                              Current
                            </span>
                          )}
                          <span
                            aria-hidden="true"
                            className={cn(
                              'text-xs',
                              isPreviewed ? 'text-primary-legible' : 'text-muted-foreground'
                            )}
                          >
                            →
                          </span>
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>

            {/* Right: Live optical preview matching RoleHomeView */}
            <div
              className="flex min-h-[280px] flex-col rounded-[4px] bg-muted/55 p-4"
              aria-live="polite"
            >
              <RoleOpticGraphic
                personaId={shownId}
                className="mb-3 rounded-[4px] bg-card px-3 py-2"
              />
              <p className="text-base font-bold text-foreground">{PERSONAS[shownId].label}</p>
              <p className="text-xs text-muted-foreground">{PERSONAS[shownId].subtitle}</p>
              <p className="mt-2.5 text-xs leading-relaxed text-foreground">
                {personaTradeSentence(shownId)}
              </p>
              {shownAdaptation.reportOpenLabels.length > 0 && (
                <p className="mt-2 type-small leading-relaxed text-muted-foreground">
                  Report opens on {shownAdaptation.reportOpenLabels.slice(0, 3).join(', ')}
                  {shownAdaptation.reportOpenLabels.length > 3
                    ? ` and ${shownAdaptation.reportOpenLabels.length - 3} more`
                    : ''}
                  ; Algorithms lands on {shownAdaptation.algorithmsLanding.tab}.
                </p>
              )}
              {shownId === 'curious' && (
                <p className="mt-2 border-l-2 border-primary pl-2.5 type-small leading-relaxed text-foreground">
                  Starts in <strong>preview</strong>: deep technical views open in a simplified form
                  until you finish the assessment. Nothing is hidden.
                </p>
              )}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 border-t border-border pt-4 sm:grid-cols-2">
            <div data-workshop-target="persona-region-select">
              <p className="type-eyebrow mb-1 text-muted-foreground">Region</p>
              <FilterDropdown
                items={REGION_ITEMS}
                selectedId={effectiveRegion}
                onSelect={handleRegionSelect}
                defaultLabel="All regions"
                defaultIcon={<Globe size={14} className="text-primary" />}
                noContainer
                className="w-full"
              />
            </div>
            <div data-workshop-target="persona-industry-select">
              <p className="type-eyebrow mb-1 text-muted-foreground">Industry</p>
              <FilterDropdown
                items={INDUSTRY_ITEMS}
                selectedId={effectiveIndustries[0] ?? 'All'}
                onSelect={handleIndustrySelect}
                defaultLabel="All industries"
                defaultIcon={<Layers size={14} className="text-primary" />}
                noContainer
                className="w-full"
              />
            </div>
          </div>

          {selectedPersona && (
            <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
              <span className="type-small text-muted-foreground">
                Prefer to browse without a role lens?
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleShowEverything}
                className="text-primary-legible hover:text-foreground"
              >
                Show me everything →
              </Button>
            </div>
          )}
        </div>
      </div>
    </>,
    document.body
  )
}
