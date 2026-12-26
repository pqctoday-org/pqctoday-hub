// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The running conversation of the drawer: this visit only. Nothing here is persisted or synced.
 * Each answer keeps its own resources. Two things go beyond the visit: a count of questions asked
 * (a number in the achievement store, no text), and one usage event per answered question (the
 * question scrubbed of addresses and key-like strings, and the kind of answer shown).
 */
import { create } from 'zustand'
import type { AssistantAnswer, AssistantContext, AssistantRow } from '@/services/assistant/contract'
import { askAssistant } from '@/components/Assistant/assistantClient'
import { resolveFollowUp, type PriorTurnContext } from '@/services/assistant/followUp'
import { useAchievementStore } from '@/store/useAchievementStore'
import { logChatQuestion } from '@/utils/analytics'
import type { CardNav } from '@/components/Assistant/resourceTabs'

export type AssistantTurn =
  | {
      id: string
      question: string
      carriedSubject?: string | null
      rootSubject?: string
      status: 'loading'
    }
  | {
      id: string
      question: string
      carriedSubject?: string | null
      rootSubject?: string
      status: 'done'
      answer: Exclude<AssistantAnswer, { state: 'data-not-loaded' }>
    }

/** The record or tool opened in place from an answer's row ("Read here", "Try it here"). */
export interface AssistantViewer {
  row: AssistantRow
  mode: 'record' | 'tool'
  question: string
}

export interface AssistantLocalThread {
  id: string
  title: string
  turns: AssistantTurn[]
  openTurnId: string | null
}

const DEFAULT_THREAD_ID = 'thread-default'
const DEFAULT_THREAD_TITLE = 'Key essentials'

function deriveThreadTitle(question: string): string {
  const cleaned = question.replace(/[?!.]+$/, '').trim()
  if (!cleaned) return DEFAULT_THREAD_TITLE
  const words = cleaned.split(/\s+/).slice(0, 4).join(' ')
  return words.length < cleaned.length ? `${words}…` : words
}

function syncActiveThread(
  threads: AssistantLocalThread[],
  activeThreadId: string,
  turns: AssistantTurn[],
  openTurnId: string | null
): AssistantLocalThread[] {
  const firstQuestion = turns[0]?.question
  return threads.map((thread) =>
    thread.id === activeThreadId
      ? {
          ...thread,
          title:
            thread.title === DEFAULT_THREAD_TITLE && firstQuestion
              ? deriveThreadTitle(firstQuestion)
              : thread.title,
          turns,
          openTurnId,
        }
      : thread
  )
}

interface AssistantSessionState {
  turns: AssistantTurn[]
  threads: AssistantLocalThread[]
  activeThreadId: string
  startThread: (title?: string) => void
  switchThread: (id: string) => void
  /** The one answer card that is open; the others fold to one line. Null until a question is asked. */
  openTurnId: string | null
  setOpenTurn: (id: string) => void
  /** Each card's own tab and position, for this visit. A card without an entry opens on "Top 5", first resource. */
  cardNav: Record<string, CardNav>
  setCardNav: (id: string, nav: CardNav) => void
  /**
   * What is open in place in the drawer. Kept here, not in the view, so the drawer can show another
   * view (the Glossary, say) and come back to the answer and the record as they were.
   */
  viewer: AssistantViewer | null
  setViewer: (viewer: AssistantViewer | null) => void
  /** The text in the input box. Kept here so a failed question can be put back. */
  draft: string
  /** The question held after the data did not load. */
  failedQuestion: string | null
  setDraft: (text: string) => void
  ask: (
    question: string,
    context: AssistantContext,
    options?: { standalone?: boolean }
  ) => Promise<void>
  /** Send the held question again. */
  retry: (context: AssistantContext) => Promise<void>
  /** Remove one response from the conversation; if it was open, the newest remaining response opens. */
  removeTurn: (id: string) => void
  /** When true, the next asked question skips prior-turn carryover without clearing chat history. */
  contextReset: boolean
  /** Suppress carryover for the next turn only (triggered by "New topic ×"). */
  clearCarryover: () => void
  /** Clear all responses in the conversation while preserving any unsent draft text. */
  clearTurns: () => void
  reset: () => void
}

const PAIR_QUESTION_PATTERNS: readonly RegExp[] = [
  /^\s*compare\s+(.+?)\s+(?:and|with|to|against|vs\.?|versus)\s+(.+?)[?!.]*\s*$/i,
  /^\s*what(?:'s|\s+is)\s+the\s+difference\s+between\s+(.+?)\s+and\s+(.+?)[?!.]*\s*$/i,
  /^\s*(.+?)\s+(?:vs\.?|versus)\s+(.+?)[?!.]*\s*$/i,
]

function extractEntityListFromTurn(
  turn: Extract<AssistantTurn, { status: 'done' }>
): string[] | undefined {
  const ans = turn.answer
  if (
    ans.state === 'direct' &&
    ans.direct.comparison &&
    ans.direct.comparison.columns.length >= 2
  ) {
    return ans.direct.comparison.columns.map((c) => c.trim()).filter(Boolean)
  }
  for (const rx of PAIR_QUESTION_PATTERNS) {
    const m = rx.exec(turn.question)
    if (m && m[1] && m[2]) {
      const a = m[1].trim()
      const b = m[2].trim()
      if (
        a &&
        b &&
        a.toLowerCase() !== b.toLowerCase() &&
        a.split(/\s+/).length <= 5 &&
        b.split(/\s+/).length <= 5
      ) {
        return [a, b]
      }
    }
  }
  const named = (ans.namedTags ?? []).filter(
    (tag) => !tag.startsWith('PAGE:') && !tag.startsWith('CHG:')
  )
  if (named.length >= 2) {
    const titleByTag = new Map<string, string>()
    if (ans.state === 'name' && ans.nameCard) titleByTag.set(ans.nameCard.tag, ans.nameCard.title)
    if (ans.state === 'direct') titleByTag.set(ans.direct.tag, ans.direct.evidence.title)
    if ('source' in ans && ans.source) titleByTag.set(ans.source.tag, ans.source.title)
    for (const g of ans.groups) {
      for (const r of [...g.rows, ...g.more]) {
        if (!titleByTag.has(r.tag)) titleByTag.set(r.tag, r.title)
      }
    }
    const titles: string[] = []
    for (const tag of named) {
      const title = titleByTag.get(tag)?.trim()
      if (title && !titles.includes(title)) titles.push(title)
      if (titles.length >= 3) break
    }
    if (titles.length >= 2) return titles
  }
  return undefined
}

let counter = 0
let latestRequest = 0

export const useAssistantSessionStore = create<AssistantSessionState>()((set, get) => ({
  turns: [],
  threads: [{ id: DEFAULT_THREAD_ID, title: DEFAULT_THREAD_TITLE, turns: [], openTurnId: null }],
  activeThreadId: DEFAULT_THREAD_ID,
  startThread: (title) =>
    set((s) => {
      const saved = syncActiveThread(s.threads, s.activeThreadId, s.turns, s.openTurnId)
      const nextId = `thread-${Date.now()}-${++counter}`
      const nextThread: AssistantLocalThread = {
        id: nextId,
        title: title?.trim() || `Topic ${saved.length + 1}`,
        turns: [],
        openTurnId: null,
      }
      return {
        threads: [...saved, nextThread],
        activeThreadId: nextId,
        turns: [],
        openTurnId: null,
        viewer: null,
        failedQuestion: null,
        contextReset: false,
      }
    }),
  switchThread: (id) =>
    set((s) => {
      if (id === s.activeThreadId) return s
      const saved = syncActiveThread(s.threads, s.activeThreadId, s.turns, s.openTurnId)
      const target = saved.find((t) => t.id === id)
      if (!target) return s
      return {
        threads: saved,
        activeThreadId: target.id,
        turns: target.turns,
        openTurnId: target.openTurnId,
        viewer: null,
        failedQuestion: null,
        contextReset: false,
      }
    }),
  openTurnId: null,
  setOpenTurn: (id) =>
    set((s) => ({
      openTurnId: id,
      threads: syncActiveThread(s.threads, s.activeThreadId, s.turns, id),
    })),
  cardNav: {},
  setCardNav: (id, nav) => set((s) => ({ cardNav: { ...s.cardNav, [id]: nav } })),
  viewer: null,
  setViewer: (viewer) => set({ viewer }),
  draft: '',
  failedQuestion: null,
  contextReset: false,

  setDraft: (text) => set({ draft: text }),
  clearCarryover: () => set({ contextReset: true }),

  ask: async (rawQuestion, context, options) => {
    const question = rawQuestion.trim()
    if (!question) return
    // The one place every question passes through (typed, suggested, "more questions", handed over
    // by another page, a saved answer reopened). Counted once, as a number only. Sending again the
    // question that just failed to load ("Try again") is the same question: not counted again.
    if (question !== get().failedQuestion) {
      useAchievementStore.getState().recordAssistantQuestion()
    }
    const prevTurns = get().turns
    const suppressCarryover = Boolean(options?.standalone || get().contextReset)
    let prior: PriorTurnContext | null = null
    if (!suppressCarryover) {
      for (let i = prevTurns.length - 1; i >= 0; i--) {
        const t = prevTurns[i]
        if (t.status === 'done') {
          const isContainerTag = (tag: string | undefined) => !tag || /^(?:PAGE:|LM-|PL:)/.test(tag)
          const findRowTitle = (tag: string | undefined): string | undefined => {
            if (!tag) return undefined
            for (const g of t.answer.groups) {
              for (const r of [...g.rows, ...g.more]) {
                if (r.tag === tag) return r.title
              }
            }
            return undefined
          }
          const primaryNamedTag = t.answer.namedTags?.find((tag) => !isContainerTag(tag))
          const namedRowTitle = findRowTitle(primaryNamedTag)
          const entity =
            t.answer.state === 'name'
              ? t.answer.nameCard.title
              : t.answer.state === 'direct' && !isContainerTag(t.answer.direct.tag)
                ? t.answer.direct.evidence.title
                : namedRowTitle
                  ? namedRowTitle
                  : 'source' in t.answer && t.answer.source && !isContainerTag(t.answer.source.tag)
                    ? t.answer.source.title
                    : undefined
          const entityList = extractEntityListFromTurn(t)
          prior = {
            question: t.question,
            rootSubject: t.rootSubject,
            entity,
            ...(entityList ? { entityList } : {}),
            intent: t.answer.intent,
            state: t.answer.state,
          }
          break
        }
      }
    }
    const resolved = resolveFollowUp(question, prior)
    const id = `turn-${Date.now()}-${++counter}`
    const request = ++latestRequest
    set((s) => {
      const nextTurns: AssistantTurn[] = [
        ...s.turns,
        {
          id,
          question,
          carriedSubject: resolved.carriedSubject,
          rootSubject: resolved.rootSubject,
          status: 'loading',
        },
      ]
      return {
        turns: nextTurns,
        threads: syncActiveThread(s.threads, s.activeThreadId, nextTurns, id),
        openTurnId: id,
        draft: '',
        failedQuestion: null,
        contextReset: false,
      }
    })
    const answer = await askAssistant(resolved.effectiveQuestion, context)
    if (answer.state === 'data-not-loaded') {
      // Data did not load: no answer and no resources; the question goes back in the box, unless
      // a newer question has been asked since (its own outcome then decides what the box holds).
      set((s) => {
        const turns = s.turns.filter((t) => t.id !== id)
        const nextOpenId =
          s.openTurnId === id ? (turns[turns.length - 1]?.id ?? null) : s.openTurnId
        return {
          turns,
          openTurnId: nextOpenId,
          threads: syncActiveThread(s.threads, s.activeThreadId, turns, nextOpenId),
          ...(request === latestRequest ? { draft: question, failedQuestion: question } : {}),
        }
      })
      return
    }
    set((s) => {
      const nextTurns: AssistantTurn[] = s.turns.map((t) =>
        t.id === id
          ? {
              id,
              question,
              carriedSubject: resolved.carriedSubject,
              rootSubject: resolved.rootSubject,
              status: 'done',
              answer,
            }
          : t
      )
      return {
        turns: nextTurns,
        threads: syncActiveThread(s.threads, s.activeThreadId, nextTurns, s.openTurnId),
      }
    })
    // Recorded once per answered question, scrubbed; the answer itself is built on the device.
    logChatQuestion(question, answer.state)
  },

  retry: async (context) => {
    const held = get().failedQuestion
    if (!held) return
    await get().ask(held, context)
  },

  removeTurn: (id) =>
    set((s) => {
      const turns = s.turns.filter((t) => t.id !== id)
      const nextNav = { ...s.cardNav }
      delete nextNav[id]
      const nextOpenId = s.openTurnId === id ? (turns[turns.length - 1]?.id ?? null) : s.openTurnId
      return {
        turns,
        openTurnId: nextOpenId,
        threads: syncActiveThread(s.threads, s.activeThreadId, turns, nextOpenId),
        cardNav: nextNav,
        ...(turns.length === 0 ? { viewer: null } : {}),
      }
    }),

  clearTurns: () =>
    set((s) => ({
      turns: [],
      openTurnId: null,
      threads: syncActiveThread(s.threads, s.activeThreadId, [], null),
      cardNav: {},
      viewer: null,
      failedQuestion: null,
      contextReset: false,
    })),

  reset: () =>
    set({
      turns: [],
      threads: [
        { id: DEFAULT_THREAD_ID, title: DEFAULT_THREAD_TITLE, turns: [], openTurnId: null },
      ],
      activeThreadId: DEFAULT_THREAD_ID,
      openTurnId: null,
      cardNav: {},
      viewer: null,
      draft: '',
      failedQuestion: null,
      contextReset: false,
    }),
}))
