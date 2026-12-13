// SPDX-License-Identifier: AGPL-3.0-only
/**
 * LearningFrameBanner — Compliance coverage notice.
 *
 * Renders the slim top-of-page NoticeLine carrying page-specific catalogue
 * freshness and binding-basis coverage, with detailed coverage counts folded
 * behind More ›.
 */
import { NoticeLine } from '@/components/grammar'
import { complianceFrameworks } from '@/data/complianceData'
import { summarizeComplianceDataQuality } from './complianceDataQuality'

const DATA_QUALITY = summarizeComplianceDataQuality(complianceFrameworks)

/**
 * The page's notice band (decision 40, R-Header): one slim line with
 * catalogue freshness and detailed coverage folded behind More ›.
 */
export function LearningFrameBanner() {
  return (
    <div data-testid="compliance-learning-frame-banner">
      <NoticeLine
        text={`${DATA_QUALITY.sourceCheckRecorded} of ${DATA_QUALITY.total} active entries have a source check from the past year; ${DATA_QUALITY.bindingRows - DATA_QUALITY.bindingRowsMissingBasis} of ${DATA_QUALITY.bindingRows} binding-classified entries state a legal basis.`}
        more={
          <p data-testid="catalogue-coverage">
            <span className="font-semibold">Catalogue coverage:</span>{' '}
            {DATA_QUALITY.sourceCheckRecorded.toLocaleString()} of{' '}
            {DATA_QUALITY.total.toLocaleString()} active entries have a source check recorded
            within the last 12 months; {DATA_QUALITY.sourceCheckOlderThanYear.toLocaleString()}{' '}
            have an older check and {DATA_QUALITY.sourceCheckMissing.toLocaleString()} have no
            recorded check date. Missing freshness means “not tracked,” not “obsolete.”{' '}
            {DATA_QUALITY.bindingRows - DATA_QUALITY.bindingRowsMissingBasis} of{' '}
            {DATA_QUALITY.bindingRows} binding-classified entries include a stated basis.
          </p>
        }
      />
    </div>
  )
}
