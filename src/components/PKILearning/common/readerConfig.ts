// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Settings of the Learn reader. One place, so a test and a page read the same values.
 */

/**
 * A section fits about two screens, 1,800 px at 1440 x 900. A longer section shows its
 * subsections as steps inside the section, still under one id. No text is shortened.
 */
export const SECTION_BUDGET_PX = 1800

/**
 * Every Learn section folds under a heading and a one-line summary; only the first starts open,
 * with an Open all button. Closed sections stay in the DOM with `hidden="until-found"` so Find in
 * page reaches them where supported (Chromium/Firefox; Safari users can click Open all), and print
 * shows every section.
 */
export const FOLD_VIEW_ENABLED = true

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
