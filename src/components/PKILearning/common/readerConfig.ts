// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Settings of the Learn reader (UX grammar handoff v2.1, section 6.1; owner decisions D2 and D4).
 * One place, so a test and a page read the same number.
 */

/**
 * D2: a section fits about two screens, 1,800 px at 1440 x 900. A longer section shows its
 * subsections as steps inside the section, still under one id. No text is shortened.
 */
export const SECTION_BUDGET_PX = 1800

/**
 * D4: the "One section at a time" view is built and tested, and switched off. Learners get the
 * continuous page and the module map. A page or a test can turn it on with the `foldView` prop of
 * `LearnReader`; this constant is the default that ships.
 */
export const FOLD_VIEW_ENABLED = false

/**
 * Where a section lands when a link or the module map scrolls to it: under the sticky module map
 * (about 60 px tall, 8 px from the top of the page's own scroll area, which starts below the app
 * header). Used as a Tailwind class on every reader section.
 */
export const READER_SCROLL_MARGIN_CLASS = 'scroll-mt-24'

/** The same margin in pixels (`scroll-mt-24` is 6rem), for code that measures where a section lands. */
export const READER_SCROLL_MARGIN_PX = 96

/** The sticky module map sits at the top of the page's scroll area. */
export const READER_MAP_TOP_CLASS = 'top-2'

/** Attribute on the element that holds a lesson's reader: every heading inside it belongs to a section. */
export const READER_ATTR = 'data-learn-reader'

/** Attribute on a subsection: a heading and its text inside a section, with an anchor and no progress of its own. */
export const SUBSECTION_ATTR = 'data-subsection-id'

/** The one selector for a tracked section, as used by the progress code. */
export const SECTION_SELECTOR = '[data-section-id], section[id]'
