// SPDX-License-Identifier: AGPL-3.0-only
import type { ReactNode } from 'react'
import { ResearcherFieldWatchCard } from '@/components/PersonaJourney/ResearcherFieldWatchCard'
import type { PersonaId } from '@/data/learningPersonas'
import { PERSONAS } from '@/data/learningPersonas'
import { RESEARCHER_FIELD_WATCH_VARIANT_ID, resolveRoleBoardVariant } from '@/data/personaConfig'
import {
  CardGrid,
  ListPage,
  PageHeader,
  RoleButton,
  verbLabel,
  type ShapeSection,
} from '@/components/grammar'
import { PILOT_HOME } from '@/data/pilotGrammarCopy'
import { PersonaBoardView } from '@/components/PersonaJourney/PersonaBoardView'
import { usePersonaStore } from '@/store/usePersonaStore'
import { REGION_LABELS } from '@/data/regionIndustryOptions'
import { MobileWorkshopEntry } from '../shell/MobileWorkshopEntry'

export interface MobileHomeBoardProps {
  persona: PersonaId | null
  variantId?: string
  onSelectVariant?: (variantId: string) => void
  onOpenRoleSwitch: () => void
  /** The page's notice band, and the closed sections the Home page adds after the board's own. */
  notice?: ReactNode
  extraSections?: ShapeSection[]
}

/**
 * The mobile Home screen: the role row (who the board is for, and Change), then the same board the
 * desktop shows. The board is one list page (PersonaBoardView) at every width, so switching a step
 * on a phone and opening a laptop later shows the identical board; the phone adds the role row on
 * top and the workshop entry under the board.
 *
 * The role row shows the real region and industry the reader set (the same stored fields the
 * persona switch writes).
 */
export function MobileHomeBoard({
  persona,
  variantId,
  onSelectVariant,
  onOpenRoleSwitch,
  notice,
  extraSections,
}: MobileHomeBoardProps) {
  const { selectedRegion, selectedIndustries } = usePersonaStore()

  if (!persona) {
    return <MobileHomeSkipped onOpenRoleSwitch={onOpenRoleSwitch} />
  }

  const active = resolveRoleBoardVariant(persona, variantId)
  const showFieldWatch = persona === 'researcher' && active.id === RESEARCHER_FIELD_WATCH_VARIANT_ID
  const regionLabel = selectedRegion ? REGION_LABELS[selectedRegion] : null
  const industryLabel = selectedIndustries.length > 0 ? selectedIndustries.join(', ') : null
  const roleContext = [regionLabel, industryLabel].filter(Boolean).join(' · ')

  return (
    <div className="px-4 pb-4 pt-4">
      <div className="mb-4 flex items-center justify-between">
        <span className="type-body font-semibold">
          {PERSONAS[persona].label}
          {roleContext && <span className="text-muted-foreground"> · {roleContext}</span>}
        </span>
        <RoleButton emphasis="quiet" dense onClick={onOpenRoleSwitch}>
          Change
        </RoleButton>
      </div>
      <PersonaBoardView
        personaId={persona}
        variantId={variantId}
        onSelectVariant={onSelectVariant}
        customSideCard={showFieldWatch ? <ResearcherFieldWatchCard /> : undefined}
        notice={notice}
        extraSections={extraSections}
      />
      <MobileWorkshopEntry />
    </div>
  )
}

function MobileHomeSkipped({ onOpenRoleSwitch }: { onOpenRoleSwitch: () => void }) {
  return (
    <div className="px-4 pb-4 pt-4">
      <ListPage
        header={
          <PageHeader
            eyebrow="PQC TODAY · INDEPENDENT REFERENCE"
            title="Post-quantum cryptography, explained and provable"
            editorialQuestion="Who's asking?"
            titleClassName="type-hero"
            decision={PILOT_HOME.decision}
            takeaway={PILOT_HOME.takeaway}
            summary="Browse every directory and lab directly, or choose your role to tailor recommendations."
            actions={
              <RoleButton emphasis="primary" onClick={onOpenRoleSwitch}>
                Pick a role
              </RoleButton>
            }
          />
        }
        main={
          <CardGrid
            title="Where would you like to start?"
            hideTitle
            cards={[
              {
                id: 'start-journey',
                title: 'Start Your Journey',
                body: 'Jump into the learning modules',
                action: {
                  label: verbLabel('open'),
                  ariaLabel: `${verbLabel('open')} Start Your Journey`,
                  href: '/learn',
                },
              },
              {
                id: 'explore-world',
                title: 'Explore PQC World',
                body: 'Interactive globe and city map of where cryptography lives across infrastructure',
                action: {
                  label: verbLabel('open'),
                  ariaLabel: `${verbLabel('open')} Explore PQC World`,
                  href: '/world',
                },
              },
            ]}
          />
        }
      />
    </div>
  )
}
