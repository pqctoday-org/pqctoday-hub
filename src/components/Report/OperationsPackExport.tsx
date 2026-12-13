// SPDX-License-Identifier: AGPL-3.0-only
import React, { useEffect, useRef, useState } from 'react'
import { Check, FileCode2, FileText } from 'lucide-react'
import { RoleButton } from '@/components/grammar'
import type { AssessmentResult } from '@/hooks/assessmentTypes'
import { downloadBlob } from '@/services/exportBundle'
import { buildOperationsPackData, buildOperationsPackMarkdown } from './operationsPackExportBuilder'
import { logEvent } from '@/utils/analytics'

interface Props {
  result: AssessmentResult
}

/**
 * Operations Pack export on `/report`: downloads an HSM / PKI / TLS operational
 * checklist and timeline summary derived purely from the current AssessmentResult,
 * as Markdown (.md) or machine-readable JSON (.json).
 */
export const OperationsPackExport: React.FC<Props> = ({ result }) => {
  const [doneKind, setDoneKind] = useState<'md' | 'json' | null>(null)
  const resetTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current)
      }
    }
  }, [])

  const handleDownload = (kind: 'md' | 'json') => {
    const stamp = new Date().toISOString().slice(0, 10)
    if (kind === 'md') {
      const md = buildOperationsPackMarkdown(result)
      downloadBlob(
        new Blob([md], { type: 'text/markdown;charset=utf-8' }),
        `pqc-operations-pack-${stamp}.md`
      )
    } else {
      const payload = JSON.stringify(buildOperationsPackData(result), null, 2)
      downloadBlob(
        new Blob([payload], { type: 'application/json;charset=utf-8' }),
        `pqc-operations-pack-${stamp}.json`
      )
    }
    logEvent('Report', 'Operations Pack Exported', kind)
    setDoneKind(kind)
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current)
    }
    resetTimerRef.current = window.setTimeout(() => {
      resetTimerRef.current = null
      setDoneKind((prev) => (prev === kind ? null : prev))
    }, 1800)
  }

  return (
    <>
      <RoleButton
        onClick={() => handleDownload('md')}
        aria-label="Download Operations Pack as Markdown"
        data-testid="report-ops-pack-md"
      >
        {doneKind === 'md' ? (
          <Check size={16} aria-hidden="true" />
        ) : (
          <FileText size={16} aria-hidden="true" />
        )}
        {doneKind === 'md' ? 'Operations Pack downloaded' : 'Operations Pack (MD)'}
      </RoleButton>
      <RoleButton
        onClick={() => handleDownload('json')}
        aria-label="Download Operations Pack as JSON"
        data-testid="report-ops-pack-json"
      >
        {doneKind === 'json' ? (
          <Check size={16} aria-hidden="true" />
        ) : (
          <FileCode2 size={16} aria-hidden="true" />
        )}
        {doneKind === 'json' ? 'Operations Pack JSON downloaded' : 'Operations Pack (JSON)'}
      </RoleButton>
    </>
  )
}
