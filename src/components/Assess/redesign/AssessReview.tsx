// SPDX-License-Identifier: AGPL-3.0-only
//
// Review screen — every answer grouped by domain, editable, with recommended
// defaults flagged, before the report is generated.
import React from 'react'
import { ChevronLeft, ChevronRight, FileBarChart } from 'lucide-react'
import {
  Chip,
  DataTable,
  PageSection,
  RoleButton,
  StepPage,
  type DataColumn,
} from '@/components/grammar'
import { useAssessmentStore } from '../../../store/useAssessmentStore'
import { DOMAIN_META } from './tones'
import {
  hasAnswer,
  missingRequiredSteps,
  renderOrderFor,
  STEP_META,
  type AssessStepKey,
  type AssessTrack,
} from './assessFlowModel'
import { summarizeAnswer, type AssessReviewState } from './reviewModel'

interface AssessReviewProps {
  /** The page header and the notice band (the step shape's first two slots). */
  header?: React.ReactNode
  notice?: React.ReactNode
  mode: AssessTrack
  onEdit: (key: AssessStepKey) => void
  onBack: () => void
  onGenerate: () => void
}

interface ReviewRow {
  key: AssessStepKey
  question: string
  answer: string
  isDefault: boolean
}

export const AssessReview: React.FC<AssessReviewProps> = ({
  header,
  notice,
  mode,
  onEdit,
  onBack,
  onGenerate,
}) => {
  const store = useAssessmentStore()
  const reviewState = store as unknown as AssessReviewState
  const renderOrder = renderOrderFor(mode)
  const answeredTotal = renderOrder.filter((key) => hasAnswer(key, store)).length
  const totalSteps = renderOrder.length
  // Required questions still blank (neither a value nor "not sure"). A report
  // built without them would score on missing inputs, so Generate waits.
  const missing = missingRequiredSteps(mode, store)
  const firstMissing = missing[0]

  // Group the render order into its three contiguous domains.
  const groups: { domain: (typeof STEP_META)[AssessStepKey]['domain']; keys: AssessStepKey[] }[] =
    []
  renderOrder.forEach((key) => {
    const domain = STEP_META[key].domain
    const last = groups[groups.length - 1]
    if (last && last.domain === domain) last.keys.push(key)
    else groups.push({ domain, keys: [key] })
  })

  const columns: DataColumn<ReviewRow>[] = [
    { key: 'question', header: 'Question', phone: 'title', render: (r) => r.question },
    {
      key: 'answer',
      header: 'Your answer',
      phone: 'meta',
      render: (r) => (
        <span className="flex flex-wrap items-center gap-2">
          {r.answer}
          {r.isDefault && <Chip family="category" word="Recommended" />}
        </span>
      ),
      phoneText: (r) => r.answer,
    },
    {
      key: 'edit',
      header: 'Edit',
      phone: 'status',
      render: (r) => (
        <RoleButton
          emphasis="secondary"
          dense
          onClick={() => onEdit(r.key)}
          aria-label={`Edit ${STEP_META[r.key].label}`}
        >
          Edit
        </RoleButton>
      ),
      phoneText: () => '',
    },
  ]

  return (
    <StepPage
      header={header}
      notice={notice}
      step={
        <PageSection
          title="Review your answers"
          description={`Edit anything before we generate your ${mode === 'quick' ? 'fast-track' : 'full'} report. ${answeredTotal} of ${totalSteps} answered.`}
        >
          {firstMissing && (
            <p role="status" className="type-body font-semibold">
              {missing.length === 1
                ? '1 question still needs an answer'
                : `${missing.length} questions still need an answer`}{' '}
              before the report can be generated. Starting with{' '}
              <strong>{STEP_META[firstMissing].label}</strong>.
            </p>
          )}
          {groups.map((group) => (
            <DataTable<ReviewRow>
              key={group.domain}
              title={DOMAIN_META[group.domain].label}
              columns={columns}
              flowing
              cellControls
              getTag={(r) => r.key}
              rows={group.keys.map((key) => {
                const summary = summarizeAnswer(key, reviewState)
                return {
                  key,
                  question: STEP_META[key].question,
                  answer: summary.text,
                  isDefault: !!summary.isDefault,
                }
              })}
            />
          ))}
          <div className="flex flex-wrap items-center gap-3">
            <RoleButton emphasis="quiet" onClick={onBack}>
              <ChevronLeft size={15} aria-hidden="true" />
              Back
            </RoleButton>
            {firstMissing && (
              <RoleButton emphasis="secondary" onClick={() => onEdit(firstMissing)}>
                Answer {STEP_META[firstMissing].label}
                <ChevronRight size={15} aria-hidden="true" />
              </RoleButton>
            )}
            <RoleButton
              emphasis="primary"
              onClick={onGenerate}
              disabled={!!firstMissing}
              data-workshop-target="assess-generate"
              className="ml-auto"
            >
              <FileBarChart size={16} aria-hidden="true" />
              Generate my report
            </RoleButton>
          </div>
        </PageSection>
      }
    />
  )
}
