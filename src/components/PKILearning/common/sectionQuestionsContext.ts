// SPDX-License-Identifier: AGPL-3.0-only
/** The common questions of the lesson being shown, so a shared section renderer can show its own. */
import { createContext } from 'react'
import type { SectionQuestion } from './SectionQuestions'

export const SectionQuestionsContext = createContext<readonly SectionQuestion[]>([])

export const NO_SECTION_QUESTIONS: readonly SectionQuestion[] = []
