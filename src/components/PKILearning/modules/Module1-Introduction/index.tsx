// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { CalendarClock, Hourglass, KeyRound, ListOrdered, ShieldCheck } from 'lucide-react'
import { useModuleStore } from '@/store/useModuleStore'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { HndlVsHnflDiagram } from './HndlVsHnflDiagram'
import { PQC101Module } from './PQC101Module'
import { ExposureStep } from './workshop/ExposureStep'
import { LocksStep } from './workshop/LocksStep'
import { ReplacementStep } from './workshop/ReplacementStep'
import { ClockStep } from './workshop/ClockStep'
import { ActionsStep } from './workshop/ActionsStep'
import { LESSON_TEXT } from './data/lessonText'
import { PQC101Exercises } from './PQC101Exercises'
import manifest from './manifest'
import { RoleButton } from '@/components/grammar'

const MODULE_ID = 'pqc-101'

const W = LESSON_TEXT.workshop

const PARTS: WorkshopPart[] = [
  {
    id: 'harvest-exposure',
    frame: {
      shows:
        "Mosca's inequality worked on three numbers you set (years the data must stay secret, years a migration takes, years until a large quantum computer exists), giving the years of exposure or none.",
      limits:
        'It is one subtraction, secrecy plus migration minus arrival, with no data about your systems. The arrival figure is your own assumption, not a forecast, and the result covers confidentiality only, not signatures.',
      withYourTools:
        'Pick one dataset you hold, note its retention period from your own records policy and your realistic migration time for the system that protects it, then run the sum with a few arrival values.',
    },
    title: `Step 1: ${W.exposure.title}`,
    description: W.exposure.description,
    icon: Hourglass,
  },
  {
    id: 'which-locks-break',
    frame: {
      shows:
        'Ten common algorithms sorted into replace, keep or adopt, with a reason for each: RSA, Diffie-Hellman, ECDH, ECDSA and Ed25519 against AES-256 and SHA-384 and the three NIST post-quantum standards.',
      limits:
        'It covers ten named algorithms against a large fault-tolerant quantum computer and nothing else, so it says nothing about key sizes, protocol use or other algorithms. The keep group follows NIST IR 8547 and CNSA 2.0 as cited in the lesson, and other regulators may differ.',
      withYourTools:
        "Run openssl x509 -in cert.pem -noout -text on a few of your certificates and sort each one's public-key and signature algorithm into the same three groups.",
    },
    title: `Step 2: ${W.locks.title}`,
    description: W.locks.description,
    icon: KeyRound,
  },
  {
    id: 'replacement-in-action',
    frame: {
      shows:
        'One real ML-KEM-768 key exchange, where both sides derive the same shared secret, and one real ML-DSA-65 signature on a short sample message that verifies and then fails after one byte is changed.',
      limits:
        'The algorithms run for real in the browser, but on one fixed sample message with throwaway keys, using one open-source JavaScript library and the middle parameter sets only. It does not show key storage, certificates, protocol use or performance.',
      withYourTools:
        'With OpenSSL 3.5 or later, create a key with openssl genpkey -algorithm ML-DSA-65, sign a file with openssl pkeyutl -sign -rawin, change one byte of the file, and verify again.',
    },
    title: `Step 3: ${W.replacement.title}`,
    description: W.replacement.description,
    icon: ShieldCheck,
  },
  {
    id: 'which-deadline',
    frame: {
      shows:
        'For seven profiles, from U.S. national security systems to Australian ASD guidance, the published post-quantum dates, who each one binds and the source document it comes from.',
      limits:
        "The dates are a fixed summary typed into the lesson from each document's edition and are not updated live, so check the source before you rely on one. A profile is a rough match, and none of the seven may bind your organization.",
      withYourTools:
        'Write down which regulator, contract or customer requirement actually covers your largest system, open the document it cites, and copy the date and the scope sentence into your plan.',
    },
    title: `Step 4: ${W.clock.title}`,
    description: W.clock.description,
    icon: CalendarClock,
  },
  {
    id: 'first-six-actions',
    frame: {
      shows:
        "Six immediate post-quantum actions from an NSA advisory (inventory, TLS 1.3, certificate authorities, certificates and code signing, software updates, non-upgradable systems) arranged in the advisory's order for a fictional regional utility.",
      limits:
        "The answer is the advisory's order, checked by counting items in place, not the right order for your organization, and the utility is a made-up example. The reasons are the lesson's reading of the advisory, so check the order against the document itself.",
      withYourTools:
        'Run openssl s_client -connect host:443 -tls1_3 against your public services and list which ones fail TLS 1.3, as a first pass at the second action.',
    },
    title: `Step 5: ${W.actions.title}`,
    description: W.actions.description,
    icon: ListOrdered,
  },
]

const STEPS = [ExposureStep, LocksStep, ReplacementStep, ClockStep, ActionsStep]

export const Module1: FC = () => {
  // Migrated onto ModuleShell (the shared stepper). The bespoke "curious mode"
  // tab/step filtering is dropped: the curious experience is owned by the
  // page-level CuriousModuleView (shown for every module), so this module no
  // longer needs to self-filter — it now behaves like every other lesson.
  const markStepComplete = useModuleStore((s) => s.markStepComplete)
  return (
    <ModuleShell
      manifest={manifest}
      title="PQC 101: Introduction"
      description="Understand the quantum threat, the new standards, the dates that apply, and the first actions to take."
      learn={(api) => (
        <>
          <PQC101Module />
          <div className="mt-6 flex justify-end">
            <RoleButton
              emphasis="primary"
              onClick={() => api.goToWorkshop()}
              className="px-6 py-2 font-bold rounded-lg transition-colors"
            >
              Go to Workshop &rarr;
            </RoleButton>
          </div>
        </>
      )}
      visual={<ModuleVisualTab moduleId={manifest.id} diagram={<HndlVsHnflDiagram />} />}
      exercises={(api) => (
        <PQC101Exercises
          onNavigateToWorkshop={() => api.goToWorkshop()}
          onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step)}
        />
      )}
      workshopParts={PARTS}
      renderWorkshopStep={(index, configKey) => {
        // eslint-disable-next-line security/detect-object-injection -- index is the shell's own step number
        const Step = STEPS[index]
        // eslint-disable-next-line security/detect-object-injection -- index is the shell's own step number
        const part = PARTS[index]
        if (!Step || !part) return null
        return (
          <Step
            key={`${part.id}-${configKey}`}
            onComplete={() => markStepComplete(MODULE_ID, part.id)}
          />
        )
      }}
    />
  )
}
