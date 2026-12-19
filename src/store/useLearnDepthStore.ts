// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Persisted Learn depth preference (`plain-language` vs `technical`).
 *
 * Scoped to Learn workspaces: starts from the active role's default (`override: null`),
 * persists an explicit learner choice across reloads, offers a one-click reset to role
 * default, and lets Assistant follow the selected depth without local technical disclosures
 * mutating the global preference.
 */
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { PersonaId } from '@/data/learningPersonas'

export type LearnDepth = 'plain-language' | 'technical'

const TECHNICAL_ROLES = new Set<PersonaId>([
  'developer',
  'architect',
  'ops',
  'researcher',
  'cert-engineer',
])

export function roleDefaultLearnDepth(
  persona: PersonaId | null,
  experienceLevel?: string | null
): LearnDepth {
  if (experienceLevel === 'curious' || persona === 'curious') return 'plain-language'
  if (persona && TECHNICAL_ROLES.has(persona)) return 'technical'
  return 'plain-language'
}

interface LearnDepthState {
  override: LearnDepth | null
  setOverride: (depth: LearnDepth) => void
  resetOverride: () => void
}

export const useLearnDepthStore = create<LearnDepthState>()(
  persist(
    (set) => ({
      override: null,
      setOverride: (depth) => set({ override: depth }),
      resetOverride: () => set({ override: null }),
    }),
    {
      name: 'pqc-learn-depth-v1',
      version: 1,
    }
  )
)
