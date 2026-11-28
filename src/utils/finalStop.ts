// SPDX-License-Identifier: AGPL-3.0-only

/** The text with one closing full stop: kept if it already ends a sentence, added if not. */
export const withFinalStop = (text: string): string => (/[.!?]$/.test(text) ? text : `${text}.`)
