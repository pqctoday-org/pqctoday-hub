// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Opens one threat in the one record viewer. The dossier (what is particular to a threat) goes in
 * the viewer's type detail slot; the viewer supplies the header, the summary, the provenance line
 * and the actions. Shared by the Threats page and the For You tab of Compliance.
 */
import { useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router'
import { RecordViewer, goPath, useRelatedRecords } from '@/components/grammar'
import type { ThreatItem } from '@/data/threatsData'
import { useAskAssistant } from '@/hooks/useAskAssistant'
import { threatQuestion } from '@/utils/askAssistantQuestions'
import { useBookmarkStore } from '@/store/useBookmarkStore'
import { useEndorsementStore } from '@/store/useEndorsementStore'
import { buildEndorsementUrl, buildFlagUrl, logEndorsement } from '@/utils/endorsement'
import { candidateResponseMaturity } from '@/data/threatEducationalAssessment'
import { ThreatDetailBody, ThreatSourceAndTrust } from './ThreatDetailBody'
import { buildThreatViewerRecord } from './threatGrammar'
import { mergeRelated, relatedHref, threatOwnLinks } from './threatRelatedItems'
import type { ThreatDetailTab } from './threatsUrlParams'

interface ThreatViewerHostProps {
  threat: ThreatItem | null
  onClose: () => void
  detailTab?: ThreatDetailTab
  onDetailTabChange?: (tab: ThreatDetailTab) => void
  onJumpToHorizon?: () => void
}

const resourceDetails = (t: ThreatItem) =>
  [
    `**Threat ID:** ${t.threatId}`,
    `**Industry:** ${t.industry}`,
    `**Site teaching priority:** ${t.criticality}`,
    `**At-Risk Crypto:** ${t.cryptoAtRisk}`,
    `**Candidate response (${candidateResponseMaturity(t)}):** ${t.pqcReplacement}`,
  ].join('\n')

export function ThreatViewerHost({
  threat,
  onClose,
  detailTab,
  onDetailTabChange,
  onJumpToHorizon,
}: ThreatViewerHostProps) {
  const navigate = useNavigate()
  const askAssistant = useAskAssistant()
  const myThreats = useBookmarkStore((s) => s.myThreats)
  const toggleMyThreat = useBookmarkStore((s) => s.toggleMyThreat)
  const markEndorsed = useEndorsementStore((s) => s.markEndorsed)

  const adapted = useRelatedRecords(threat?.threatId ?? null)
  // The links the record shows itself need no waiting; links from other records join when loaded.
  const related = useMemo(
    () => (threat ? mergeRelated(threatOwnLinks(threat), adapted.items ?? []) : []),
    [threat, adapted.items]
  )
  // While the links of other records load and the record has none itself, the viewer shows it is loading.
  const relatedShown = related.length > 0 || adapted.items !== null ? related : undefined

  const record = useMemo(
    () =>
      threat
        ? {
            ...buildThreatViewerRecord(
              threat,
              <ThreatDetailBody
                key={threat.threatId}
                threat={threat}
                detailTab={detailTab}
                onDetailTabChange={onDetailTabChange}
                onJumpToHorizon={onJumpToHorizon}
              />,
              <ThreatSourceAndTrust threat={threat} />
            ),
            related: relatedShown,
          }
        : null,
    [threat, detailTab, onDetailTabChange, onJumpToHorizon, relatedShown]
  )

  const onAskAssistant = useCallback(() => {
    if (!threat) return
    askAssistant(threatQuestion(threat.threatId))
  }, [askAssistant, threat])

  const onCopyLink = useCallback((tag: string) => {
    try {
      void navigator.clipboard?.writeText(`${window.location.origin}${goPath(tag)}`)
    } catch {
      /* the clipboard can be blocked; the address bar still holds the link */
    }
  }, [])

  const onEndorse = useCallback(() => {
    if (!threat) return
    logEndorsement('Threat', threat.threatId)
    markEndorsed('Threat', threat.threatId)
    window.open(
      buildEndorsementUrl({
        category: 'threat-endorsement',
        title: `Endorse: ${threat.threatId} — ${threat.industry}`,
        resourceType: 'Threat Assessment',
        resourceId: threat.threatId,
        resourceDetails: resourceDetails(threat),
        pageUrl: `/threats?open=${encodeURIComponent(threat.threatId)}`,
      }),
      '_blank',
      'noopener,noreferrer'
    )
  }, [markEndorsed, threat])

  const onFlag = useCallback(() => {
    if (!threat) return
    window.open(
      buildFlagUrl({
        category: 'threat-endorsement',
        title: `Flag: ${threat.threatId} — ${threat.industry}`,
        resourceType: 'Threat Assessment',
        resourceId: threat.threatId,
        resourceDetails: resourceDetails(threat),
        pageUrl: `/threats?open=${encodeURIComponent(threat.threatId)}`,
      }),
      '_blank',
      'noopener,noreferrer'
    )
  }, [threat])

  const onOpenRelated = useCallback(
    (tag: string) => {
      navigate(relatedHref(related, tag) ?? goPath(tag))
    },
    [navigate, related]
  )

  // Always offered: a record for which we look for a stronger source says so in its trust line.
  const openSource = threat?.sourceUrl
    ? { href: threat.sourceUrl, label: 'Open cited source' }
    : undefined

  return (
    <RecordViewer
      record={record}
      relations={adapted.relations}
      onClose={onClose}
      onAskAssistant={onAskAssistant}
      onCopyLink={onCopyLink}
      onSave={toggleMyThreat}
      saved={Boolean(threat && myThreats.includes(threat.threatId))}
      onOpenRelated={onOpenRelated}
      openSource={openSource}
      onEndorse={onEndorse}
      onFlag={onFlag}
    />
  )
}
