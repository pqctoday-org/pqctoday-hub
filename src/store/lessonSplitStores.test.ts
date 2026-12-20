// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { useBookmarkStore } from './useBookmarkStore'
import { useExerciseProgressStore } from './useExerciseProgressStore'
import { useModuleStore } from './useModuleStore'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const migrate = (store: any, state: unknown, version: number): any =>
  store.persist.getOptions().migrate(state, version)

describe('what a learner saved for the former VPN/IPsec & SSH lesson', () => {
  it('keeps the bookmark, once, and leaves other lessons alone', () => {
    const out = migrate(
      useBookmarkStore,
      { myLearnModules: ['pqc-101', 'vpn-ssh-pqc', 'vpn-pqc'] },
      3
    )
    expect(out.myLearnModules).toEqual(['pqc-101', 'vpn-pqc'])
  })

  it('keeps the practised mark', () => {
    const out = migrate(useExerciseProgressStore, { practicedAt: { 'vpn-ssh-pqc': 5, x: 'no' } }, 1)
    expect(out.practicedAt).toEqual({ 'vpn-pqc': 5 })
  })

  it('moves progress and saved configurations that a not yet updated device syncs in', () => {
    const out = migrate(
      useModuleStore,
      {
        version: '21.0.0',
        modules: {
          'vpn-ssh-pqc': {
            status: 'in-progress',
            lastVisited: 1,
            timeSpent: 1,
            completedSteps: ['ikev2-handshake', 'protocol-comparison'],
            quizScores: {},
          },
        },
        artifacts: { executiveDocuments: [{ id: 'a', moduleId: 'vpn-ssh-pqc:ssh-config' }] },
      },
      21
    )
    expect(out.modules['vpn-ssh-pqc']).toBeUndefined()
    expect(out.modules['vpn-pqc'].status).toBe('completed')
    expect(out.artifacts.executiveDocuments[0].moduleId).toBe('ssh-pqc:ssh-config')
  })
})
