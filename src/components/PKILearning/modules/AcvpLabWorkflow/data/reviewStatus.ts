// SPDX-License-Identifier: AGPL-3.0-only
import { MODULE_LAST_EDITED, MODULE_LAST_REVIEWED } from '@/data/moduleContentRegistry'
import {
  NOT_LAB_REVIEWED,
  ownerReviewStatusText,
} from '@/components/PKILearning/common/moduleReviewStatus'

/**
 * Review status of the acvp-lab-workflow module.
 *
 * Owner decisions: 22 October 2026 the owner reviewed the module (the earlier rule that a
 * validation-lab practitioner must review it first was replaced by owner review); the sign-off
 * was reset after the 23 October corrections to the statements about the ACVP specification's
 * revision history; 24 and 25 October 2026 the owner renewed it; facts were corrected again in release
 * 4.187.0 and later, and the owner renewed the sign-off on 1 November 2026 (`lastReviewed` in content.ts).
 * The notice reads signed off until the content is edited after `lastReviewed`; then it says that
 * the later changes are not covered by that review. The module is not presented as a lab training
 * resource, and the notice keeps the required validation disclaimers on every tab that teaches or
 * exercises. The sign-off and lab-review sentences are the ones the other four certification
 * modules show (common/moduleReviewStatus.ts).
 */
const reviewed = MODULE_LAST_REVIEWED['acvp-lab-workflow']

const edited = MODULE_LAST_EDITED['acvp-lab-workflow']

export const REVIEW_STATUS = {
  state: !reviewed
    ? 'awaiting-re-sign-off'
    : edited > reviewed
      ? 'updated-since-review'
      : 'owner-signed-off',
  // The lab-review sentence is shown in `detail`, so it is not repeated in the label.
  label: ownerReviewStatusText(reviewed, edited).replace(` ${NOT_LAB_REVIEWED}`, ''),
  detail: `${NOT_LAB_REVIEWED} It is not a laboratory training resource and not a substitute for an accredited testing laboratory. Every factual statement cites its primary source; where the Hub Library does not carry a source yet, the citation links the source directly.`,
} as const
