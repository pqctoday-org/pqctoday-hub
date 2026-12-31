// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-object-injection */
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import React, { useState, useCallback } from 'react'
import { Shield, Lock, Server } from 'lucide-react'
import { SuciFlow } from './SuciFlow'
import { AuthFlow } from './AuthFlow'
import { ProvisioningFlow } from './ProvisioningFlow'
import { FiveGIntroduction } from './components/FiveGIntroduction'
import { FiveGExercises } from './components/FiveGExercises'
import type { SimulationConfig } from './components/FiveGExercises'
import { useModuleStore } from '@/store/useModuleStore'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { FiveGKeyBoundaryVisual } from './components/FiveGVisuals'
import { LearningFrame } from '@/components/grammar'
import { WorkshopStepHeader } from '../../common/WorkshopStepHeader'
import { WorkshopStartOver, WorkshopStepFooter } from '../../common/WorkshopStepNav'
import { LessonStepBarHost } from '../../common/lessonStepBar'
import manifest from './manifest'
import { getModuleDeepLink } from '@/hooks/useModuleDeepLink'

const MODULE_ID = '5g-security'

const PARTS: WorkshopPart[] = [
  {
    id: 'suci',
    title: 'Part 1: SUCI Deconcealment',
    // "Profile C" is named here because the workshop walks through it, but it is NOT a
    // 3GPP profile — TS 33.501 Annex C defines null-scheme, Profile A and Profile B only,
    // both ECIES. The label carries the qualifier so a reader meeting it in the tab
    // strip is not misled before reaching the explanation.
    description: 'Subscriber Privacy: ECIES (Profile A/B) & KEM (proposed Profile C).',
    icon: Shield,
    frame: {
      shows:
        'How a subscriber identifier is concealed in a SUCI and recovered by the home network, step by step with real key exchange and encryption.',
      limits:
        'A fixed sample home network and subscriber are used. The key operations run in the in-browser SoftHSM engine with an OpenSSL cross-check, but Profile C is a proposal and not a 3GPP profile, and none of this tests a real SIM or core network.',
      withYourTools:
        "Ask your operator or SIM vendor which SUCI protection scheme is enabled, and check the SIM's configured home network public key against the operator's published value.",
    },
  },
  {
    id: 'auth',
    title: 'Part 2: 5G-AKA Authentication',
    description:
      'Local UE/network authentication checks with editable received values and a fictional next-sequence rule.',
    icon: Lock,
    frame: {
      shows:
        'The UE and network each checking the other in a 5G-AKA exchange, with editable received values and a sequence-number rule.',
      limits:
        'A fictional single subscriber uses MILENAGE and key derivation in browser software with a simple exact-next-sequence rule. There is no SQN window, resynchronization, NAS exchange or live network.',
      withYourTools:
        'Replay a captured challenge against a test core network or test USIM and confirm that the replay is rejected and the sequence number is not accepted twice.',
    },
  },
  {
    id: 'provisioning',
    title: 'Part 3: SIM Key Provisioning',
    description: 'Supply Chain Security & Key Lifecycle.',
    icon: Server,
    frame: {
      shows:
        'How an operator key and a subscriber key give a derived OPc, and how a sample key record is encrypted and accepted by a receiver.',
      limits:
        'Fictional keys are encrypted with browser AES-GCM and kept in memory only. No card is personalized, nothing reaches a subscriber database, and manufacturer identity and key distribution are not covered.',
      withYourTools:
        'Review how your SIM vendor delivers key files to you, and test your import path by sending one valid record and one with a changed byte to confirm the changed one is rejected.',
    },
  },
]

export const FiveGModule: React.FC = () => {
  // Inbound 5G-specific deep-link params (profile / pqcMode) still pre-configure
  // the SUCI flow; ModuleShell owns the tab/step URL after mount (the bespoke
  // outbound sync is dropped — see Phase 1 migration notes).
  const urlParams = new URLSearchParams(window.location.search)
  const profileParam = urlParams.get('profile')
  const pqcModeParam = urlParams.get('pqcMode')
  const parsedProfile =
    profileParam === 'A' || profileParam === 'B' || profileParam === 'C'
      ? (profileParam as 'A' | 'B' | 'C')
      : undefined
  const parsedPqcMode =
    pqcModeParam === 'hybrid' || pqcModeParam === 'pure'
      ? (pqcModeParam as 'hybrid' | 'pure')
      : undefined

  // `?step=N` opens that part, like the generic stepper does.
  const [currentPart, setCurrentPart] = useState(
    () => getModuleDeepLink({ maxStep: PARTS.length - 1 }).initialStep
  )
  const [initialProfile, setInitialProfile] = useState<'A' | 'B' | 'C' | undefined>(parsedProfile)
  const [initialPqcMode, setInitialPqcMode] = useState<'hybrid' | 'pure' | undefined>(parsedPqcMode)

  const [configKey, setConfigKey] = useState(0)
  const { updateModuleProgress, markStepComplete } = useModuleStore()

  // Exercise pre-configuration: set part, profile, and PQC mode
  const setSimulationConfig = useCallback((config: SimulationConfig) => {
    setCurrentPart(config.part)
    if (config.profile !== undefined) {
      setInitialProfile(config.profile)
    }
    if (config.pqcMode !== undefined) {
      setInitialPqcMode(config.pqcMode)
    }
    setConfigKey((prev) => prev + 1)
  }, [])

  // Part navigation within the workshop
  const handlePartChange = useCallback(
    (newPart: number) => {
      const partIds = ['suci', 'auth', 'provisioning']
      if (newPart > currentPart) {
        markStepComplete(MODULE_ID, partIds[currentPart], currentPart)
      }
      setCurrentPart(newPart)
    },
    [currentPart, markStepComplete]
  )

  const handleReset = () => {
    if (confirm('Restart 5G Security Module?')) {
      setCurrentPart(0)
      setInitialProfile(undefined)
      setInitialPqcMode(undefined)
      setConfigKey((prev) => prev + 1)
      updateModuleProgress(MODULE_ID, {
        status: 'in-progress',
        completedSteps: [],
        timeSpent: 0,
      })
    }
  }

  const workshopSteps = (
    <div className="max-w-7xl mx-auto space-y-6">
      <WorkshopStartOver onClick={handleReset} />

      {/* Content Area */}
      <div className="glass-panel p-4 sm:p-6 md:p-8 min-h-[400px] md:min-h-[600px]">
        <WorkshopStepHeader
          moduleId={MODULE_ID}
          stepId={PARTS[currentPart].id}
          stepTitle={PARTS[currentPart].title}
          stepDescription={PARTS[currentPart].description}
          stepIndex={currentPart}
          totalSteps={PARTS.length}
          steps={PARTS.map((p) => ({ id: p.id, label: p.title }))}
          onStepClick={setCurrentPart}
        />
        {currentPart === 0 && (
          <SuciFlow
            key={`suci-${configKey}`}
            onBack={() => {}}
            initialProfile={initialProfile}
            initialPqcMode={initialPqcMode}
          />
        )}
        {currentPart === 1 && <AuthFlow onBack={() => setCurrentPart(0)} />}
        {currentPart === 2 && <ProvisioningFlow onBack={() => setCurrentPart(1)} />}
        {PARTS[currentPart].frame ? (
          <LearningFrame
            key={`frame-${PARTS[currentPart].id}`}
            className="mt-6"
            shows={PARTS[currentPart].frame.shows}
            limits={PARTS[currentPart].frame.limits}
            withYourTools={PARTS[currentPart].frame.withYourTools}
          />
        ) : null}
      </div>

      {/* Part Navigation */}
      <WorkshopStepFooter
        position={currentPart}
        total={PARTS.length}
        onBack={() => handlePartChange(Math.max(0, currentPart - 1))}
        onSkip={() => setCurrentPart(currentPart + 1)}
        onNext={() => handlePartChange(currentPart + 1)}
        onFinish={() => markStepComplete(MODULE_ID, PARTS[currentPart].id)}
      />
    </div>
  )
  // The flows inside a part hand their own steps to the one step bar above.
  const workshopContent = <LessonStepBarHost>{workshopSteps}</LessonStepBarHost>

  return (
    <ModuleShell
      manifest={manifest}
      questions={SECTION_QUESTIONS}
      title="5G Security Architecture"
      description="Master 3GPP security: Privacy, Authentication, and Provisioning."
      learn={(api) => <FiveGIntroduction onNavigateToSimulate={() => api.goToWorkshop()} />}
      visual={(api) => (
        <ModuleVisualTab
          moduleId={manifest.id}
          diagram={<FiveGKeyBoundaryVisual />}
          onOpenWorkshop={() => api.goToWorkshop()}
        />
      )}
      workshop={workshopContent}
      exercises={(api) => (
        <FiveGExercises
          onNavigateToSimulate={() => api.goToWorkshop()}
          onSetSimulationConfig={(config) => setSimulationConfig(config)}
        />
      )}
    />
  )
}
