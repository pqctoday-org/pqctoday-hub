// SPDX-License-Identifier: AGPL-3.0-only
// /report's "Compliance Impact" section (REPORT_SECTION_ORDER:
// 'complianceImpact'). Extracted from ReportContent.tsx — see
// reportSectionToCswp39.ts.
import { roleButtonClass } from '@/components/grammar'
import { cn } from '@/lib/utils'
import { Link } from 'react-router'
import { CheckCircle, ArrowRight, BookOpen, Calendar } from 'lucide-react'
import clsx from 'clsx'
import type { ComplianceImpact } from '../../../hooks/assessmentTypes'
import {
  bindingDataPresent,
  complianceFrameworks,
  type ComplianceFramework,
} from '../../../data/complianceData'
import { BINDING_CHIP_CLASS, bindingChipFor, bindingChipMeta } from '../../../utils/bindingSplit'
import { applicableFrameworks } from '../../../utils/applicabilityEngine'
import { ApplicabilityPanel } from '../../applicability/ApplicabilityPanel'
import { AskAssistantButton } from '../../ui/AskAssistantButton'
import { complianceImpactQuestion } from './reportAssistantQuestions'
import { CollapsibleSection } from './reportContentShared'

/** True when the engine puts this framework in the reader's mandatory tier. */
function inReaderScope(fw: ComplianceFramework, industry: string, country: string): boolean {
  const [result] = applicableFrameworks({ industry: industry || null, country: country || null }, [
    fw,
  ])
  return result?.tier === 'mandatory'
}

export const ComplianceImpactSection = ({
  complianceImpacts,
  omitted = [],
  industry,
  country,
  defaultOpen,
  sample = false,
}: {
  complianceImpacts: ComplianceImpact[]
  /** Selected frameworks left out because they do not apply to this industry or country. */
  omitted?: string[]
  industry: string
  country: string
  defaultOpen: boolean
  sample?: boolean
}) => (
  <CollapsibleSection
    id="report-section-complianceImpact"
    title="Compliance Impact"
    icon={<CheckCircle className="text-primary" size={20} />}
    defaultOpen={defaultOpen}
    className="print:break-inside-auto"
    infoTip="complianceImpact"
    headerExtra={
      <AskAssistantButton
        question={complianceImpactQuestion(industry, country)}
        className="print:hidden"
      />
    }
  >
    <div className="space-y-3">
      {complianceImpacts.map((c) => (
        <div
          key={c.framework}
          className={clsx(
            'p-3 rounded-lg border text-sm',
            c.requiresPQC === true
              ? 'border-warning/30 bg-warning/5'
              : c.requiresPQC === null
                ? 'border-muted/50 bg-muted/5'
                : 'border-border'
          )}
        >
          <div className="flex items-center justify-between mb-1">
            {(() => {
              const fw = complianceFrameworks.find((f) => f.label === c.framework)
              return fw ? (
                <Link
                  to={`/compliance?framework=${encodeURIComponent(fw.id)}`}
                  className={cn(roleButtonClass('quiet', true))}
                >
                  {c.framework}
                </Link>
              ) : (
                <span className="font-semibold text-foreground">{c.framework}</span>
              )
            })()}
            <span className="flex flex-wrap items-center justify-end gap-1.5">
              {bindingDataPresent() &&
                (() => {
                  const fw = complianceFrameworks.find((f) => f.label === c.framework)
                  if (!fw) return null
                  const chip = bindingChipFor(
                    fw.bindingStatus,
                    inReaderScope(fw, industry, country)
                  )
                  const meta = bindingChipMeta(chip)
                  return (
                    <span
                      data-testid="binding-chip"
                      title={
                        fw.bindingBasis
                          ? `${meta.description}. Basis: ${fw.bindingBasis}`
                          : meta.description
                      }
                      className={clsx(
                        'type-small font-bold px-2 py-0.5 rounded-[4px]',
                        BINDING_CHIP_CLASS[chip]
                      )}
                    >
                      {meta.chip}
                    </span>
                  )
                })()}
              <span
                className={clsx(
                  'type-small font-bold px-2 py-0.5 rounded-[4px]',
                  c.requiresPQC === true
                    ? 'bg-warning/10 text-warning'
                    : c.requiresPQC === null
                      ? 'bg-muted/20 text-muted-foreground'
                      : 'bg-muted text-muted-foreground'
                )}
              >
                {c.requiresPQC === true
                  ? 'Source states PQC required'
                  : c.requiresPQC === null
                    ? 'Status unknown'
                    : 'No PQC mandate yet'}
              </span>
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            <strong>Deadline:</strong> {c.deadline}
          </p>
          <p className="text-xs text-muted-foreground">{c.notes}</p>
          {(() => {
            const fw = complianceFrameworks.find((f) => f.label === c.framework)
            if (!fw) return null
            const [applicability] = applicableFrameworks(
              { industry: industry || null, country: country || null },
              [fw]
            )
            if (!applicability) return null
            return (
              <div
                className="mt-2 rounded border border-border/70 bg-muted/20 px-2.5 py-2 text-xs text-muted-foreground"
                data-testid="compliance-applicability-explanation"
              >
                <p>
                  <strong className="text-foreground">Why this is shown:</strong>{' '}
                  {applicability.reason}
                </p>
                {applicability.sourceContext && (
                  <p className="mt-1">
                    Publisher relationship: {applicability.sourceContext.relationship}. Publisher
                    type: {applicability.sourceContext.organizationKind.replaceAll('_', ' ')}.
                  </p>
                )}
                <p className="mt-1">
                  This is educational context, not a legal applicability decision.
                </p>
              </div>
            )
          })()}
          {(() => {
            const fw = complianceFrameworks.find((f) => f.label === c.framework)
            if (!fw || !bindingDataPresent()) return null
            if (bindingChipFor(fw.bindingStatus, inReaderScope(fw, industry, country)) !== 'scoped')
              return null
            return (
              <p className="text-xs text-muted-foreground" data-testid="binding-scope-note">
                <strong>Binding for its scope:</strong>{' '}
                {fw.bindingScope ? (
                  <>
                    its text says it applies to &ldquo;{fw.bindingScope}&rdquo;
                    {fw.bindingScopeEn ? (
                      <> (our translation: &ldquo;{fw.bindingScopeEn}&rdquo;)</>
                    ) : null}
                    . Check whether yours are covered
                  </>
                ) : (
                  <>
                    it applies only to the systems or organizations its own text names. Check
                    whether yours are covered
                  </>
                )}
                {fw.bindingBasis ? ` — basis: ${fw.bindingBasis}` : ''}.
              </p>
            )
          })()}
          {(() => {
            const fullFw = complianceFrameworks.find((f) => f.label === c.framework)
            if (!fullFw) return null
            const hasRefs = fullFw.libraryRefs.length > 0 || fullFw.timelineRefs.length > 0
            if (!hasRefs) return null
            return (
              <div className="flex flex-wrap gap-1 mt-1.5 print:hidden">
                {fullFw.libraryRefs.map((ref) => (
                  <Link
                    to={`/library?ref=${encodeURIComponent(ref)}`}
                    key={ref}
                    className="inline-flex items-center gap-1 type-small px-1.5 py-0.5 rounded bg-primary/10 text-primary font-medium hover:bg-primary/20 transition-colors"
                    aria-label={`View ${ref} in Library`}
                  >
                    <BookOpen size={8} aria-hidden="true" />
                    {ref}
                  </Link>
                ))}
                {fullFw.timelineRefs.map((ref) => (
                  <Link
                    // timeline_refs are "Country:Org" — open that country's timeline.
                    to={`/timeline?country=${encodeURIComponent(ref.split(':')[0].trim())}`}
                    key={ref}
                    className="inline-flex items-center gap-1 type-small px-1.5 py-0.5 rounded bg-accent/10 text-accent font-medium hover:bg-accent/20 transition-colors"
                    aria-label={`${ref} in Timeline`}
                  >
                    <Calendar size={8} aria-hidden="true" />
                    {ref}
                  </Link>
                ))}
              </div>
            )
          })()}
        </div>
      ))}
      {omitted.length > 0 && (
        <p className="text-xs text-muted-foreground" data-testid="compliance-omitted">
          <span className="font-medium text-foreground">
            Left out because they do not apply to {sample ? 'the sample’s' : 'your'} country or
            industry:
          </span>{' '}
          {omitted.join(', ')}.
        </p>
      )}
      <Link
        to={`/compliance?tab=progress-landscape&pillar=comply${industry ? `&industry=${encodeURIComponent(industry)}` : ''}${country ? `&country=${encodeURIComponent(country)}` : ''}`}
        className={cn(roleButtonClass('quiet', true), 'mt-3 print:hidden')}
      >
        <ArrowRight size={12} />
        Explore all compliance frameworks
      </Link>
    </div>
    <div className="mt-4 pt-4 border-t border-border">
      <h4 className="type-block-title mb-2">Profile-driven applicability</h4>
      <p className="text-xs text-muted-foreground mb-3">
        Frameworks, threats, library docs, and milestones the engine identifies as applicable to
        {sample ? 'the sample organization’s' : 'your'} industry and country. This list does not
        depend on the frameworks {sample ? 'selected' : 'you selected'} above
        {bindingDataPresent() ? (
          <>
            {sample
              ? '. Binding means a law, regulation or enforceable rule that applies to organizations like the sample; guidance and drafts are issued by a body in its country but nobody is required to follow them. A selected framework that binds only within a scope its country and sector fall outside is marked Binding for others. A framework marked Binding for its scope binds only the systems or organizations its own text names. A framework marked Not yet classified has not been reviewed for this yet.'
              : '. Binding means a law, regulation or enforceable rule that applies to organizations like yours; guidance and drafts are issued by a body in your country but nobody is required to follow them. A framework you selected that binds only within a scope your country and sector fall outside is marked Binding for others. A framework marked Binding for its scope binds only the systems or organizations its own text names; check whether yours are covered. A framework marked Not yet classified has not been reviewed for this yet.'}
          </>
        ) : (
          <>
            , and &ldquo;mandatory&rdquo; here means issued or enforced by a body in
            {sample ? ' the sample’s' : ' your'} country, which includes guidance and drafts, so
            check each item&apos;s status.
          </>
        )}
      </p>
      {/* The report's own profile, not the assessment store: a sample or shared
          report carries its industry and country in the result, and the store can be
          empty (or hold someone else's run) while it is shown. */}
      <ApplicabilityPanel
        variant="report-section"
        profileOverride={{ industry: industry || null, country: country || null }}
      />
    </div>
  </CollapsibleSection>
)
