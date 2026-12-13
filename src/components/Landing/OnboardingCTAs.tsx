// SPDX-License-Identifier: AGPL-3.0-only
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import { CardGrid, verbLabel, type GridCard } from '@/components/grammar'
import type { PersonaId } from '@/data/learningPersonas'
import { homeFunnelFor } from '@/data/nextSteps'
import { useWorkshopStore } from '@/store/useWorkshopStore'
import { useRightPanelStore } from '@/store/useRightPanelStore'
import { usePersonaStore, type Region } from '@/store/usePersonaStore'
import type { WorkshopRegion } from '@/types/Workshop'
import { loadFlow, loadManifest } from '@/services/workshopFlowLoader'
import { pickFlowEntry, type FlowProfile } from './onboardingFlow'

interface OnboardingCTAsProps {
  persona: PersonaId | null
  region: Region | null
}

function personaRegionToWorkshop(r: Region | null): WorkshopRegion {
  switch (r) {
    case 'americas':
      return 'US'
    case 'apac':
      return 'AU'
    case 'eu':
      return 'EU'
    case 'mena':
      // WorkshopRegion has no MENA member; fall through to OTHER until workshop
      // flows add region-specific MENA chapters.
      return 'OTHER'
    default:
      return 'OTHER'
  }
}

interface FlowInfo {
  id: string
  firstStepId: string
  title: string
  minutes: number
  /** True when the tour is the catch-all overview, not one written for this role. */
  isGeneric: boolean
}

async function loadFlowInfo(profile: FlowProfile): Promise<FlowInfo | null> {
  try {
    const manifest = await loadManifest()
    const entry = pickFlowEntry(manifest, profile)
    if (!entry) return null

    const flow = await loadFlow(entry.file)
    const firstStepId: string = flow.intro?.steps?.[0]?.id ?? 'intro-01-welcome'

    return {
      id: entry.id,
      firstStepId,
      title: entry.title,
      minutes: entry.totalEstMinutes,
      isGeneric: entry.isGenericFallback === true,
    }
  } catch {
    return null
  }
}

export const OnboardingCTAs = ({ persona, region }: OnboardingCTAsProps) => {
  const navigate = useNavigate()
  const { startVideo } = useWorkshopStore()
  const { open: openPanel } = useRightPanelStore()

  const proficiency = usePersonaStore((st) => st.experienceLevel)
  const industry = usePersonaStore((st) => st.selectedIndustry)
  // A persona whose Home leads somewhere other than the learning modules
  // (the researcher: the Library's recent changes) gets that as its third CTA.
  const startCta = homeFunnelFor(persona)?.startCta ?? {
    label: 'Start Your Journey',
    sub: 'Jump into the learning modules',
    to: '/learn',
  }
  const [flowInfo, setFlowInfo] = useState<FlowInfo | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let cancelled = false
    // Async fetch in effect — synchronous setLoading kicks off the spinner
    // before the await resolves; pattern is intentional, not a cascade.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true)
    // Drop the previous profile's tour so the button cannot start it while the
    // new one loads.
    setFlowInfo(null)
    loadFlowInfo({ persona, proficiency, industry, region }).then((info) => {
      if (!cancelled) {
        setFlowInfo(info)
        setLoading(false)
      }
    })
    return () => {
      cancelled = true
    }
  }, [persona, proficiency, industry, region])

  const handleVideoTour = () => {
    if (!flowInfo) return
    startVideo(flowInfo.id, flowInfo.firstStepId, personaRegionToWorkshop(region))
    // RightPanel auto-opens via its useEffect when workshop mode becomes 'video'
  }

  // A role's own tour is named by its title; the catch-all overview keeps the
  // generic label.
  const videoLabel = flowInfo && !flowInfo.isGeneric ? flowInfo.title : 'Watch Quick Overview'
  const videoSub = flowInfo
    ? `${flowInfo.minutes} min guided tour`
    : loading
      ? 'Loading…'
      : 'Guided tour'

  const cards: GridCard[] = [
    // CTA 1: Video tour
    {
      id: 'video-tour',
      title: videoLabel,
      body: videoSub,
      action: {
        label: verbLabel('start'),
        ariaLabel: `${verbLabel('start')} ${videoLabel}`,
        disabled: !flowInfo,
        onClick: handleVideoTour,
      },
    },
    // CTA 2: Browse workshops
    {
      id: 'browse-workshops',
      title: 'Browse Workshops',
      body: 'Find the right guided tour',
      action: {
        label: verbLabel('open'),
        ariaLabel: `${verbLabel('open')} Browse Workshops`,
        onClick: () => openPanel('workshop'),
      },
    },
    // CTA 3: Start journey (or the persona's own first stop)
    {
      id: 'start-journey',
      title: startCta.label,
      body: startCta.sub,
      action: {
        label: verbLabel('open'),
        ariaLabel: `${verbLabel('open')} ${startCta.label}`,
        onClick: () => navigate(startCta.to),
      },
    },
    // CTA 4: Bridge to the interactive World view (/world)
    {
      id: 'explore-world',
      title: 'Explore PQC World',
      body: 'Interactive globe and city map of where cryptography lives across infrastructure',
      action: {
        label: verbLabel('open'),
        ariaLabel: `${verbLabel('open')} Explore PQC World`,
        onClick: () => navigate('/world'),
      },
    },
  ]

  return <CardGrid title="Where would you like to start?" hideTitle cards={cards} />
}
