// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  ClaimScopeLadder,
  DecisionGateTree,
  type ClaimLadderRung,
  type DecisionGate,
  type DecisionScenario,
} from '@/components/grammar/infographics'
import { formatBytes } from '@/lib/format/units'
import {
  CURRENT_ALGORITHM,
  NEW_ALGORITHMS,
  OPTIONS,
  VERIFIERS,
  compositeSpecified,
  rawRows,
  rawSum,
} from '../data/transitionData'
import { STATUS_GROUPS, STATUS_LABELS, type StatusLabel } from '../data/statusMapData'

function buildTransitionDecisionData(): {
  gates: DecisionGate[]
  scenarios: DecisionScenario[]
} {
  const romVerifier = VERIFIERS.find((v) => v.id === 'rom')?.label ?? 'Unchangeable (ROM)'
  const updatableVerifier = VERIFIERS.find((v) => v.id === 'updatable')?.label ?? 'Updatable'

  const secondBlockOpt =
    OPTIONS.find((o) => o.id === 'second-block')?.label ?? 'Second authentication block'
  const compositeOpt = OPTIONS.find((o) => o.id === 'composite')?.label ?? 'Composite signature'
  const replaceOpt = OPTIONS.find((o) => o.id === 'replace')?.label ?? 'Replace the algorithm'

  const mlDsa65 =
    NEW_ALGORITHMS.find((a) => a.registryId === 'ML-DSA-65')?.registryId ?? 'ML-DSA-65'
  const mlDsa87 =
    NEW_ALGORITHMS.find((a) => a.registryId === 'ML-DSA-87')?.registryId ?? 'ML-DSA-87'
  const lmsId =
    NEW_ALGORITHMS.find((a) => a.registryId.startsWith('LMS'))?.registryId ?? 'LMS-SHA256 (H20/W8)'

  const dual65 = rawSum(rawRows('second-block', mlDsa65))
  const comp65 = rawSum(rawRows('composite', mlDsa65))
  const replaceLms = rawSum(rawRows('replace', lmsId))

  const gates: DecisionGate[] = [
    {
      id: 'verifier',
      number: 1,
      question: 'Can the deployed verifier change?',
    },
    {
      id: 'option',
      number: 2,
      question: 'Which transition mechanism carries the new signature?',
    },
    {
      id: 'rules',
      number: 3,
      question: 'Composite pairing, raw size & ETSI/HSM rules',
    },
  ]

  const scenarios: DecisionScenario[] = [
    {
      id: 'rom-locked',
      label: `${romVerifier}`,
      answers: [
        { gateId: 'verifier', answer: romVerifier, tone: 'critical' },
        { gateId: 'option', answer: 'Cannot add new algorithm in field', tone: 'critical' },
        { gateId: 'rules', answer: 'Bound to shipped ROM trust anchor', tone: 'warn' },
      ],
      verdict: 'Hardware / ROM replacement required',
      verdictTone: 'critical',
      explanation:
        'A verifier stored in unchangeable ROM cannot be updated to accept a post-quantum algorithm after shipping; PQC readiness requires a hardware revision or pre-provisioned PQC verifier.',
    },
    {
      id: 'updatable-second-block',
      label: `Updatable → ${secondBlockOpt} (${mlDsa65})`,
      answers: [
        { gateId: 'verifier', answer: updatableVerifier, tone: 'ok' },
        { gateId: 'option', answer: secondBlockOpt, tone: 'info' },
        {
          gateId: 'rules',
          answer: `Raw pair: ${formatBytes(dual65.publicKeyBytes)} pubkey / ${formatBytes(dual65.signatureBytes)} sig`,
          tone: 'info',
        },
      ],
      verdict: 'Carry parallel signatures during rollover',
      verdictTone: 'ok',
      explanation: `Carries ${CURRENT_ALGORITHM} alongside ${mlDsa65} as two independent authentication blocks over the same digest (raw algorithm sizes only; envelope and certificate framing excluded).`,
    },
    {
      id: 'updatable-composite-65',
      label: `Updatable → ${compositeOpt} (${mlDsa65})`,
      answers: [
        { gateId: 'verifier', answer: updatableVerifier, tone: 'ok' },
        { gateId: 'option', answer: compositeOpt, tone: 'info' },
        {
          gateId: 'rules',
          answer: `RFC 10073 pairing: ${compositeSpecified(mlDsa65) ? 'Specified' : 'Not paired'} (${formatBytes(comp65.signatureBytes)} raw sig)`,
          tone: 'ok',
        },
      ],
      verdict: 'Single composite object (RFC 10073)',
      verdictTone: 'ok',
      explanation: `RFC 10073 specifies a composite pairing of ${CURRENT_ALGORITHM} with ${mlDsa65}. Raw key/signature sum excludes composite encoding overhead; check ETSI TS 119 312 V2.2.1 parameter guidance.`,
    },
    {
      id: 'updatable-composite-87',
      label: `Updatable → ${compositeOpt} (${mlDsa87})`,
      answers: [
        { gateId: 'verifier', answer: updatableVerifier, tone: 'ok' },
        { gateId: 'option', answer: compositeOpt, tone: 'warn' },
        {
          gateId: 'rules',
          answer: `RFC 10073 with ${CURRENT_ALGORITHM}: ${compositeSpecified(mlDsa87) ? 'Specified' : 'Not specified'}`,
          tone: 'critical',
        },
      ],
      verdict: 'Change pairing or use second block',
      verdictTone: 'warn',
      explanation: `RFC 10073 does not pair ${mlDsa87} with ${CURRENT_ALGORITHM} (it pairs ML-DSA-87 with higher-security traditional keys). Use a supported pairing or a second authentication block.`,
    },
    {
      id: 'updatable-replace-lms',
      label: `Updatable → ${replaceOpt} (${lmsId})`,
      answers: [
        { gateId: 'verifier', answer: updatableVerifier, tone: 'ok' },
        { gateId: 'option', answer: replaceOpt, tone: 'info' },
        {
          gateId: 'rules',
          answer: `Raw ${formatBytes(replaceLms.publicKeyBytes)} pubkey / ${formatBytes(replaceLms.signatureBytes)} sig · stateful HSM rules`,
          tone: 'warn',
        },
      ],
      verdict: 'Enforce strict HSM state protection',
      verdictTone: 'info',
      explanation: `Replacing ${CURRENT_ALGORITHM} with stateful hash-based ${lmsId} keeps raw public keys tiny (${formatBytes(replaceLms.publicKeyBytes)}), but requires strict HSM state-management controls and ETSI TS 119 312 V2.2.1 parameter compliance.`,
    },
  ]

  return { gates, scenarios }
}

function buildSupplyChainStatusRungs(): ClaimLadderRung[] {
  const countByLabel = (target: StatusLabel) =>
    STATUS_GROUPS.flatMap((g) => g.rows)
      .flatMap((r) => r.entries)
      .filter((e) => e.label === target).length

  const ecosystemsForLabel = (target: StatusLabel) =>
    STATUS_GROUPS.flatMap((g) => g.rows)
      .filter((r) => r.entries.some((e) => e.label === target))
      .map((r) => r.ecosystem)
      .join(', ')

  return [
    {
      id: 'ssc-rung-silent',
      rungNumber: 1,
      label: STATUS_LABELS.silent.text,
      badge: `${countByLabel('silent')} entries`,
      tone: 'mute',
      proves: `The held edition of the cited document (${ecosystemsForLabel('silent')}) contains none of the post-quantum terms listed in this lesson.`,
      doesNotProve:
        'Does not prove that the ecosystem opposes PQC, has no private roadmap, or will remain silent in a newer edition.',
      checkHow:
        'Confirm the exact edition date of the governing requirement before citing it in a compliance or migration plan.',
    },
    {
      id: 'ssc-rung-requirement',
      rungNumber: 2,
      label: STATUS_LABELS.requirement.text,
      badge: `${countByLabel('requirement')} entries`,
      tone: 'neutral',
      proves: `${STATUS_LABELS.requirement.meaning} Covers: ${ecosystemsForLabel('requirement')}.`,
      doesNotProve:
        'Classical key-size or HSM protection rules do not establish post-quantum algorithm support when that held edition is silent on PQC.',
      checkHow:
        'Read both the active key-protection rules and whether the same edition lists any post-quantum algorithm identifiers.',
    },
    {
      id: 'ssc-rung-experimental',
      rungNumber: 3,
      label: STATUS_LABELS.experimental.text,
      badge: `${countByLabel('experimental')} entry`,
      tone: 'warn',
      proves: `${STATUS_LABELS.experimental.meaning} Observed in: ${ecosystemsForLabel('experimental')}.`,
      doesNotProve:
        'Does not establish production signing or verification support, interoperability, or backwards-compatible wire stability.',
      checkHow:
        'Check release notes and algorithm registries for operational status before enabling admission policies that depend on the tool.',
    },
    {
      id: 'ssc-rung-draft',
      rungNumber: 4,
      label: 'Internet-Draft',
      badge: `${countByLabel('draft')} entries`,
      tone: 'info',
      proves: `${STATUS_LABELS.draft.meaning} Observed in: ${ecosystemsForLabel('draft')}.`,
      doesNotProve:
        'Codepoints, manifest structures, and signature fields can still change before RFC publication or expire without adoption.',
      checkHow:
        'Check the IETF Datatracker revision and working-group state before freezing a verifier or manifest format.',
    },
    {
      id: 'ssc-rung-rfc',
      rungNumber: 5,
      label: 'Published Encoding RFCs',
      badge: `${countByLabel('rfc')} entries`,
      tone: 'ok',
      proves: `${STATUS_LABELS.rfc.meaning} Covers: ${ecosystemsForLabel('rfc')}.`,
      doesNotProve:
        'An encoding RFC defines how a signature travels on the wire; it does not mean every signing CLI or verifier has shipped it.',
      checkHow:
        'Test actual sign-and-verify interop between your publisher tool and target verifier using the published RFC identifiers.',
    },
    {
      id: 'ssc-rung-recommended',
      rungNumber: 6,
      label: 'Standards-Body Recommendations',
      badge: `${countByLabel('recommended')} entry`,
      tone: 'ok',
      proves: `${STATUS_LABELS.recommended.meaning} Covers: ${ecosystemsForLabel('recommended')}.`,
      doesNotProve:
        'A standards-body recommendation does not by itself update deployed ROM verifiers or satisfy ecosystem-specific CA/B Forum or UEFI rules.',
      checkHow:
        'Map the recommended parameter sets against both your deployed verifier constraints and the governing program requirements.',
    },
  ]
}

export const VerifierTransitionDecisionTree: FC = () => {
  const { gates, scenarios } = useMemo(() => buildTransitionDecisionData(), [])
  return (
    <DecisionGateTree
      title="Deployed Verifier Algorithm Transition Decision Tree"
      description={`Trace how verifier updatability, transition option, and RFC 10073 composite pairing rules govern moving off ${CURRENT_ALGORITHM}.`}
      gates={gates}
      scenarios={scenarios}
      scenarioLabel="Trace a transition path"
      note="Sizes shown are raw algorithm public-key and signature bytes from the algorithm registry only (certificates, envelopes, timestamps, and composite encoding bytes are excluded)."
      source="SoftwareSupplyChainPQC transitionData, RFC 10073, and ETSI TS 119 312 V2.2.1"
    />
  )
}

export const SupplyChainStatusLadderVisual: FC = () => {
  const rungs = useMemo(() => buildSupplyChainStatusRungs(), [])
  return (
    <ClaimScopeLadder
      title="Supply-Chain Specification Maturity Ladder"
      description="Distinguishes what each document label in the status map actually states — from silent editions to published encoding RFCs and standards-body recommendations."
      rungs={rungs}
      defaultSelectedId="ssc-rung-rfc"
      note="Labels describe the held edition of each cited document only; they are never product roadmaps or compliance dates."
      source={`SoftwareSupplyChainPQC STATUS_LABELS & STATUS_GROUPS (${STATUS_GROUPS.length} groups)`}
    />
  )
}
