// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Workflow, Boxes, GitCompare, ShieldOff, Compass, Globe } from 'lucide-react'
import { CandidatesIntroduction } from './components/CandidatesIntroduction'
import { PqcRollingTracksVisual } from './components/PqcRollingTracksVisual'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { CandidatesExercises } from './components/CandidatesExercises'
import { StandardizationLifecycle } from './workshop/StandardizationLifecycle'
import { FamilyMathExplainer } from './workshop/FamilyMathExplainer'
import { CandidateComparator } from './workshop/CandidateComparator'
import { CryptanalysisTimeline } from './workshop/CryptanalysisTimeline'
import { FutureRoundsForecaster } from './workshop/FutureRoundsForecaster'
import { WorldwideStandardizationMap } from './workshop/WorldwideStandardizationMap'
import type { FamilyId } from './data/families'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'lifecycle',
    title: 'Step 1: Standardization Lifecycle',
    description:
      'Pick a candidate and advance it through the NIST rounds; cryptanalysis events fire in context.',
    icon: Workflow,
    frame: {
      shows:
        'One NIST additional-signature candidate followed through the standardization rounds, with the cryptanalysis and reparameterization events dated inside each round that affected it.',
      limits:
        'The round descriptions and event dates are a fixed record kept in the lesson, and the length given for Round 3, about two years, is an illustrative figure NIST has not set. It does not update itself when NIST publishes news.',
      withYourTools:
        'Read the current NIST status page for the signature on-ramp and note which of your shortlisted schemes are still listed, so your plan rests on the live round and not this snapshot.',
    },
  },
  {
    id: 'family-math',
    title: 'Step 2: Family Math Explainer',
    description:
      'Illustrated explainers for MPCitH, multivariate, isogeny, and lattice constructions.',
    icon: Boxes,
    frame: {
      shows:
        'Illustrated diagrams of how the multiparty-computation-in-the-head, multivariate, isogeny and lattice constructions work, each with a plain-English analogy and its main catch.',
      limits:
        'The animations are simplified sketches with toy sizes, such as a small isogeny graph standing in for one of astronomical size. They explain the shape of an idea and do not run or measure any of the schemes.',
      withYourTools:
        "Pick the family behind the candidate you care about and write one sentence in your own words on what its security rests on, then compare it with the specification's own security argument.",
    },
  },
  {
    id: 'comparator',
    title: 'Step 3: Candidate Comparator',
    description: 'Sort, filter, and find the right candidate for a given use case across the nine.',
    icon: GitCompare,
    frame: {
      shows:
        'The nine signature candidates sorted by public key, signature or combined size at the NIST Category 1 level, with a pick for each of five use cases among the schemes not withdrawn.',
      limits:
        'Only sizes are compared, and archival use is scored by size too because verification cost is not modeled. Entries use one representative parameter set, so a different set of the same scheme changes the order.',
      withYourTools:
        "Take the largest signature your protocol or firmware format can carry, sort this table by signature size and rule out any row above that limit, then check the survivors' own specifications for signing time on your hardware.",
    },
  },
  {
    id: 'cryptanalysis',
    title: 'Step 4: Cryptanalysis Timeline',
    description:
      'Every attack and reparameterization event, with the affected schemes and their response.',
    icon: ShieldOff,
    frame: {
      shows:
        'The published attacks and parameter changes that cut the field of signature candidates, each opening to the schemes it hit and how the team responded.',
      limits:
        'It lists the events the lesson tracks, so a recent paper or a break on a scheme outside the nine may be missing. A listed attack does not by itself say whether a given parameter set is still safe today.',
      withYourTools:
        "Search the IACR ePrint archive for your shortlisted scheme's name once a quarter, and log any new attack with its date and the parameter sets it names against your own choice.",
    },
  },
  {
    id: 'future-rounds',
    title: 'Step 5: Future Rounds Forecaster',
    description: 'Where each candidate is likely to land, and what comes after the 9.',
    icon: Compass,
    frame: {
      shows:
        "The lesson's expectation for how each candidate may move after Round 3, set beside the earlier KEM selection history of ML-KEM, HQC, Classic McEliece, FrodoKEM and SIKE.",
      limits:
        "The buckets and the phase list are the lesson's own forecast and not a NIST schedule, as NIST has named no standardization year. The KEM history is a pattern to reason from, and signatures may not follow it.",
      withYourTools:
        'Do not plan around a forecast date. Standardize your own signature choice on the published FIPS schemes now, and add an agility review to your calendar when NIST announces a draft.',
    },
  },
  {
    id: 'worldwide-map',
    title: 'Step 6: Worldwide Standardization Map',
    description:
      'Parallel, aligned, and overlay tracks: KpqC, CACR, ISO/IEC, IETF, ETSI, CRYPTREC, BSI, ANSSI.',
    icon: Globe,
    frame: {
      shows:
        "Where standards bodies outside NIST sit relative to its process, as parallel, aligned or overlay tracks, with each body's role and national candidate schemes.",
      limits:
        "Each body is described in a summary of a few lines, and a competition's stage can change without notice. A relation label is a simplification of what is often a mix of adoption and national choice.",
      withYourTools:
        "For each country where you sell or run systems, look up that national agency's current PQC guidance on its own website and record whether it points to NIST algorithms or to its own.",
    },
  },
]

export const PQCCandidatesModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    title="PQC Candidates & Standardization Lifecycle"
    description="How NIST evaluates new post-quantum mechanisms, the nine third-round signature on-ramp candidates (NIST IR 8610, May 2026) across four math families, and the worldwide parallel tracks that decide what actually ships."
    learn={(api) => <CandidatesIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<PqcRollingTracksVisual />} />}
    exercises={(api) => (
      <CandidatesExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey, config) => {
      const c = config as { candidateId?: string; familyId?: string } | undefined
      switch (index) {
        case 0:
          return (
            <StandardizationLifecycle
              key={`lifecycle-${configKey}`}
              initialCandidateId={c?.candidateId}
            />
          )
        case 1:
          return (
            <FamilyMathExplainer
              key={`family-${configKey}`}
              initialFamilyId={c?.familyId as FamilyId | undefined}
            />
          )
        case 2:
          return (
            <CandidateComparator
              key={`comparator-${configKey}`}
              initialCandidateId={c?.candidateId}
            />
          )
        case 3:
          return <CryptanalysisTimeline />
        case 4:
          return <FutureRoundsForecaster />
        case 5:
          return <WorldwideStandardizationMap />
        default:
          return null
      }
    }}
  />
)
