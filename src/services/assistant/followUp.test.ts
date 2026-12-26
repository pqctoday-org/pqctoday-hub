// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { isEllipticalFollowUp, resolveFollowUp, type PriorTurnContext } from './followUp'

interface TwoTurnDialogue {
  name: string
  turn1: PriorTurnContext
  turn2: string
  expectedEffective: string
  expectedCarried: string | null
  expectedRoot: string
}

interface ThreeTurnDialogue {
  name: string
  turn1: PriorTurnContext
  turn2: string
  turn2Effective: string
  turn3: string
  turn3Effective: string
  turn3Carried: string | null
  turn3Root: string
}

describe('resolveFollowUp (deterministic multi-turn carryover)', () => {
  describe('2-turn industry narrowing dialogues', () => {
    const dialogues: TwoTurnDialogue[] = [
      {
        name: 'EU PQC deadlines -> and for banks?',
        turn1: { question: 'What are the EU PQC deadlines?', state: 'resources' },
        turn2: 'and for banks?',
        expectedEffective: 'What are the EU PQC deadlines for banks',
        expectedCarried: 'What are the EU PQC deadlines?',
        expectedRoot: 'What are the EU PQC deadlines',
      },
      {
        name: 'EU PQC deadlines -> for banks?',
        turn1: { question: 'What are the EU PQC deadlines?', state: 'resources' },
        turn2: 'for banks?',
        expectedEffective: 'What are the EU PQC deadlines for banks',
        expectedCarried: 'What are the EU PQC deadlines?',
        expectedRoot: 'What are the EU PQC deadlines',
      },
      {
        name: 'PQC migration checklist -> in healthcare?',
        turn1: { question: 'What is the PQC migration checklist?', state: 'resources' },
        turn2: 'in healthcare?',
        expectedEffective: 'What is the PQC migration checklist in healthcare',
        expectedCarried: 'What is the PQC migration checklist?',
        expectedRoot: 'What is the PQC migration checklist',
      },
      {
        name: 'Quantum threat assessment -> for telecom?',
        turn1: { question: 'How should we plan a quantum threat assessment?', state: 'resources' },
        turn2: 'for telecom?',
        expectedEffective: 'How should we plan a quantum threat assessment for telecom',
        expectedCarried: 'How should we plan a quantum threat assessment?',
        expectedRoot: 'How should we plan a quantum threat assessment',
      },
      {
        name: 'EU PQC deadlines -> also for telecom?',
        turn1: { question: 'What are the EU PQC deadlines?', state: 'resources' },
        turn2: 'also for telecom?',
        expectedEffective: 'What are the EU PQC deadlines for telecom',
        expectedCarried: 'What are the EU PQC deadlines?',
        expectedRoot: 'What are the EU PQC deadlines',
      },
      {
        name: 'HSM PQC readiness -> same for government?',
        turn1: { question: 'Which HSM vendors support ML-KEM?', state: 'resources' },
        turn2: 'same for government?',
        expectedEffective: 'Which HSM vendors support ML-KEM for government',
        expectedCarried: 'Which HSM vendors support ML-KEM?',
        expectedRoot: 'Which HSM vendors support ML-KEM',
      },
      {
        name: 'CBOM requirements -> what about healthcare?',
        turn1: { question: 'What does a CBOM need to record?', state: 'resources' },
        turn2: 'what about healthcare?',
        expectedEffective: 'What does a CBOM need to record healthcare',
        expectedCarried: 'What does a CBOM need to record?',
        expectedRoot: 'What does a CBOM need to record',
      },
      {
        name: 'PQC compliance frameworks -> under NIS2?',
        turn1: { question: 'What are the EU PQC deadlines?', state: 'resources' },
        turn2: 'under NIS2?',
        expectedEffective: 'What are the EU PQC deadlines under NIS2',
        expectedCarried: 'What are the EU PQC deadlines?',
        expectedRoot: 'What are the EU PQC deadlines',
      },
    ]

    it.each(dialogues)(
      '$name',
      ({ turn1, turn2, expectedEffective, expectedCarried, expectedRoot }) => {
        const res = resolveFollowUp(turn2, turn1)
        expect(res.effectiveQuestion).toBe(expectedEffective)
        expect(res.carriedSubject).toBe(expectedCarried)
        expect(res.rootSubject).toBe(expectedRoot)
      }
    )
  })

  describe('2-turn geography pivot dialogues', () => {
    const dialogues: TwoTurnDialogue[] = [
      {
        name: 'CNSA 2.0 transition schedule -> what about Europe?',
        turn1: { question: 'When is the CNSA 2.0 deadline?', state: 'direct' },
        turn2: 'what about Europe?',
        expectedEffective: 'When is the CNSA 2.0 deadline Europe',
        expectedCarried: 'When is the CNSA 2.0 deadline?',
        expectedRoot: 'When is the CNSA 2.0 deadline',
      },
      {
        name: 'EU PQC deadlines -> and in the US?',
        turn1: { question: 'What are the EU PQC deadlines?', state: 'resources' },
        turn2: 'and in the US?',
        expectedEffective: 'What are the EU PQC deadlines in the US',
        expectedCarried: 'What are the EU PQC deadlines?',
        expectedRoot: 'What are the EU PQC deadlines',
      },
      {
        name: 'National PQC roadmaps -> how about Japan?',
        turn1: { question: 'What are the PQC migration timelines?', state: 'resources' },
        turn2: 'how about Japan?',
        expectedEffective: 'What are the PQC migration timelines Japan',
        expectedCarried: 'What are the PQC migration timelines?',
        expectedRoot: 'What are the PQC migration timelines',
      },
      {
        name: 'EU PQC deadlines -> how about France?',
        turn1: { question: 'What are the EU PQC deadlines?', state: 'resources' },
        turn2: 'how about France?',
        expectedEffective: 'What are the EU PQC deadlines France',
        expectedCarried: 'What are the EU PQC deadlines?',
        expectedRoot: 'What are the EU PQC deadlines',
      },
      {
        name: 'EU PQC deadlines -> in Germany?',
        turn1: { question: 'What are the EU PQC deadlines?', state: 'resources' },
        turn2: 'in Germany?',
        expectedEffective: 'What are the EU PQC deadlines in Germany',
        expectedCarried: 'What are the EU PQC deadlines?',
        expectedRoot: 'What are the EU PQC deadlines',
      },
      {
        name: 'EU PQC deadlines -> and what about Australia?',
        turn1: { question: 'What are the EU PQC deadlines?', state: 'resources' },
        turn2: 'and what about Australia?',
        expectedEffective: 'What are the EU PQC deadlines Australia',
        expectedCarried: 'What are the EU PQC deadlines?',
        expectedRoot: 'What are the EU PQC deadlines',
      },
      {
        name: 'Banking PQC guidance -> also in Singapore?',
        turn1: { question: 'What PQC rules apply to banking?', state: 'resources' },
        turn2: 'also in Singapore?',
        expectedEffective: 'What PQC rules apply to banking in Singapore',
        expectedCarried: 'What PQC rules apply to banking?',
        expectedRoot: 'What PQC rules apply to banking',
      },
    ]

    it.each(dialogues)(
      '$name',
      ({ turn1, turn2, expectedEffective, expectedCarried, expectedRoot }) => {
        const res = resolveFollowUp(turn2, turn1)
        expect(res.effectiveQuestion).toBe(expectedEffective)
        expect(res.carriedSubject).toBe(expectedCarried)
        expect(res.rootSubject).toBe(expectedRoot)
      }
    )
  })

  describe('2-turn role pivot dialogues', () => {
    const dialogues: TwoTurnDialogue[] = [
      {
        name: 'PQC learning path -> for developers?',
        turn1: { question: 'Where should I start learning PQC?', state: 'resources' },
        turn2: 'for developers?',
        expectedEffective: 'Where should I start learning PQC for developers',
        expectedCarried: 'Where should I start learning PQC?',
        expectedRoot: 'Where should I start learning PQC',
      },
      {
        name: 'PQC learning path -> and for executives?',
        turn1: { question: 'Where should I start learning PQC?', state: 'resources' },
        turn2: 'and for executives?',
        expectedEffective: 'Where should I start learning PQC for executives',
        expectedCarried: 'Where should I start learning PQC?',
        expectedRoot: 'Where should I start learning PQC',
      },
      {
        name: 'EU PQC deadlines -> now for developers?',
        turn1: { question: 'What are the EU PQC deadlines?', state: 'resources' },
        turn2: 'now for developers?',
        expectedEffective: 'What are the EU PQC deadlines for developers',
        expectedCarried: 'What are the EU PQC deadlines?',
        expectedRoot: 'What are the EU PQC deadlines',
      },
      {
        name: 'Crypto agility governance -> for security architects?',
        turn1: { question: 'What tools help with crypto agility?', state: 'resources' },
        turn2: 'for security architects?',
        expectedEffective: 'What tools help with crypto agility for security architects',
        expectedCarried: 'What tools help with crypto agility?',
        expectedRoot: 'What tools help with crypto agility',
      },
      {
        name: 'PQC risk register -> what about GRC teams?',
        turn1: { question: 'How do I build a PQC risk register?', state: 'resources' },
        turn2: 'what about GRC teams?',
        expectedEffective: 'How do I build a PQC risk register GRC teams',
        expectedCarried: 'How do I build a PQC risk register?',
        expectedRoot: 'How do I build a PQC risk register',
      },
    ]

    it.each(dialogues)(
      '$name',
      ({ turn1, turn2, expectedEffective, expectedCarried, expectedRoot }) => {
        const res = resolveFollowUp(turn2, turn1)
        expect(res.effectiveQuestion).toBe(expectedEffective)
        expect(res.carriedSubject).toBe(expectedCarried)
        expect(res.rootSubject).toBe(expectedRoot)
      }
    )
  })

  describe('2-turn comparison & protocol modifier dialogues (vs. / versus / with)', () => {
    const dialogues: TwoTurnDialogue[] = [
      {
        name: 'ML-KEM overview -> vs. ML-DSA?',
        turn1: { question: 'How does ML-KEM work?', state: 'name' },
        turn2: 'vs. ML-DSA?',
        expectedEffective: 'How does ML-KEM work vs. ML-DSA',
        expectedCarried: 'How does ML-KEM work?',
        expectedRoot: 'How does ML-KEM work',
      },
      {
        name: 'ML-DSA signing -> vs SLH-DSA?',
        turn1: { question: 'When should I use ML-DSA?', state: 'resources' },
        turn2: 'vs SLH-DSA?',
        expectedEffective: 'When should I use ML-DSA vs SLH-DSA',
        expectedCarried: 'When should I use ML-DSA?',
        expectedRoot: 'When should I use ML-DSA',
      },
      {
        name: 'ML-DSA signing -> versus SLH-DSA?',
        turn1: { question: 'When should I use ML-DSA?', state: 'resources' },
        turn2: 'versus SLH-DSA?',
        expectedEffective: 'When should I use ML-DSA versus SLH-DSA',
        expectedCarried: 'When should I use ML-DSA?',
        expectedRoot: 'When should I use ML-DSA',
      },
      {
        name: 'TLS 1.3 handshake -> with hybrid TLS?',
        turn1: { question: 'How does TLS 1.3 migrate to PQC?', state: 'resources' },
        turn2: 'with hybrid TLS?',
        expectedEffective: 'How does TLS 1.3 migrate to PQC with hybrid TLS',
        expectedCarried: 'How does TLS 1.3 migrate to PQC?',
        expectedRoot: 'How does TLS 1.3 migrate to PQC',
      },
    ]

    it.each(dialogues)(
      '$name',
      ({ turn1, turn2, expectedEffective, expectedCarried, expectedRoot }) => {
        const res = resolveFollowUp(turn2, turn1)
        expect(res.effectiveQuestion).toBe(expectedEffective)
        expect(res.carriedSubject).toBe(expectedCarried)
        expect(res.rootSubject).toBe(expectedRoot)
      }
    )
  })

  describe('3-turn chained dialogues preserving rootSubject without stale modifier buildup', () => {
    const chains: ThreeTurnDialogue[] = [
      {
        name: 'EU PQC deadlines -> and for banks? -> what about healthcare?',
        turn1: { question: 'What are the EU PQC deadlines?', state: 'resources' },
        turn2: 'and for banks?',
        turn2Effective: 'What are the EU PQC deadlines for banks',
        turn3: 'what about healthcare?',
        turn3Effective: 'What are the EU PQC deadlines healthcare',
        turn3Carried: 'What are the EU PQC deadlines',
        turn3Root: 'What are the EU PQC deadlines',
      },
      {
        name: 'PQC migration timelines -> what about Europe? -> and in the US?',
        turn1: { question: 'What are the PQC migration timelines?', state: 'resources' },
        turn2: 'what about Europe?',
        turn2Effective: 'What are the PQC migration timelines Europe',
        turn3: 'and in the US?',
        turn3Effective: 'What are the PQC migration timelines in the US',
        turn3Carried: 'What are the PQC migration timelines',
        turn3Root: 'What are the PQC migration timelines',
      },
      {
        name: 'Where to start learning PQC -> for developers? -> and for executives?',
        turn1: { question: 'Where should I start learning PQC?', state: 'resources' },
        turn2: 'for developers?',
        turn2Effective: 'Where should I start learning PQC for developers',
        turn3: 'and for executives?',
        turn3Effective: 'Where should I start learning PQC for executives',
        turn3Carried: 'Where should I start learning PQC',
        turn3Root: 'Where should I start learning PQC',
      },
      {
        name: 'PQC standards -> in telecom? -> how about Japan?',
        turn1: { question: 'Which PQC standards are finalized?', state: 'resources' },
        turn2: 'in telecom?',
        turn2Effective: 'Which PQC standards are finalized in telecom',
        turn3: 'how about Japan?',
        turn3Effective: 'Which PQC standards are finalized Japan',
        turn3Carried: 'Which PQC standards are finalized',
        turn3Root: 'Which PQC standards are finalized',
      },
      {
        name: 'ML-KEM parameter sets -> vs. ML-DSA? -> versus FN-DSA?',
        turn1: { question: 'What are the ML-KEM parameter sets?', state: 'resources' },
        turn2: 'vs. ML-DSA?',
        turn2Effective: 'What are the ML-KEM parameter sets vs. ML-DSA',
        turn3: 'versus FN-DSA?',
        turn3Effective: 'What are the ML-KEM parameter sets versus FN-DSA',
        turn3Carried: 'What are the ML-KEM parameter sets',
        turn3Root: 'What are the ML-KEM parameter sets',
      },
      {
        name: '3-turn reset: EU deadlines -> for banks? -> What is ML-KEM? (standalone resets root)',
        turn1: { question: 'What are the EU PQC deadlines?', state: 'resources' },
        turn2: 'for banks?',
        turn2Effective: 'What are the EU PQC deadlines for banks',
        turn3: 'What is ML-KEM?',
        turn3Effective: 'What is ML-KEM?',
        turn3Carried: null,
        turn3Root: 'What is ML-KEM',
      },
    ]

    it.each(chains)(
      '$name',
      ({ turn1, turn2, turn2Effective, turn3, turn3Effective, turn3Carried, turn3Root }) => {
        const res2 = resolveFollowUp(turn2, turn1)
        expect(res2.effectiveQuestion).toBe(turn2Effective)
        expect(res2.carriedSubject).toBe(turn1.question)

        const res3 = resolveFollowUp(turn3, {
          question: turn2,
          rootSubject: res2.rootSubject,
          state: 'resources',
        })
        expect(res3.effectiveQuestion).toBe(turn3Effective)
        expect(res3.carriedSubject).toBe(turn3Carried)
        expect(res3.rootSubject).toBe(turn3Root)
      }
    )
  })

  describe('automatic reset on standalone questions', () => {
    const prior: PriorTurnContext = {
      question: 'What are the EU PQC deadlines?',
      rootSubject: 'What are the EU PQC deadlines',
      state: 'resources',
    }

    it.each([
      'What is ML-KEM?',
      'When does CNSA 2.0 take effect?',
      'Explain FIPS 204',
      'Who created SPHINCS+?',
      'How does hybrid TLS work?',
      'Compare ML-KEM-768 and ML-KEM-1024',
      'Does DORA require PQC?',
      'List FIPS 203 products',
      'Show me the CBOM builder',
      'Where is the playground?',
      'Describe SLH-DSA stateless signatures',
      'Define harvest now decrypt later',
      'And what is ML-KEM?',
      'In what year does DORA apply?',
      'For which algorithms is FIPS 203 used?',
    ])('resets carryover for standalone question: %s', (standalone) => {
      const res = resolveFollowUp(standalone, prior)
      expect(res.carriedSubject).toBeNull()
      expect(res.effectiveQuestion).toBe(standalone)
      expect(isEllipticalFollowUp(standalone)).toBe(false)
    })
  })

  describe('non-carryover on not-held, data-not-loaded, and missing prior turns', () => {
    it('never carries over from a not-held prior turn', () => {
      const res = resolveFollowUp('and for banks?', {
        question: 'sourdough starter feeding schedule',
        state: 'not-held',
      })
      expect(res.carriedSubject).toBeNull()
      expect(res.effectiveQuestion).toBe('and for banks?')
    })

    it('never carries over from a data-not-loaded prior turn', () => {
      const res = resolveFollowUp('what about Europe?', {
        question: 'What are the EU PQC deadlines?',
        state: 'data-not-loaded',
      })
      expect(res.carriedSubject).toBeNull()
      expect(res.effectiveQuestion).toBe('what about Europe?')
    })

    it('never carries over when there is no prior turn', () => {
      const res = resolveFollowUp('and for banks?', null)
      expect(res.carriedSubject).toBeNull()
      expect(res.effectiveQuestion).toBe('and for banks?')
      expect(isEllipticalFollowUp('and for banks?')).toBe(true)
    })

    it('never carries over when prior question is blank or punctuation-only', () => {
      expect(
        resolveFollowUp('for banks?', { question: '   ', state: 'resources' }).carriedSubject
      ).toBeNull()
      expect(
        resolveFollowUp('for banks?', { question: '???', state: 'resources' }).carriedSubject
      ).toBeNull()
    })

    it('falls back to prior.question when prior.rootSubject is whitespace-only', () => {
      const res = resolveFollowUp('for banks?', {
        question: 'What are the EU PQC deadlines?',
        rootSubject: '   ',
        state: 'resources',
      })
      expect(res.carriedSubject).toBe('What are the EU PQC deadlines?')
      expect(res.effectiveQuestion).toBe('What are the EU PQC deadlines for banks')
    })
  })

  describe('edge cases (punctuation, empty strings, >7 words, bare connectors)', () => {
    const prior: PriorTurnContext = {
      question: 'What are the EU PQC deadlines?',
      state: 'resources',
    }

    it.each(['', '   ', '?', '...', '!!!'])(
      'rejects empty or punctuation-only input: %j',
      (input) => {
        expect(isEllipticalFollowUp(input)).toBe(false)
        const res = resolveFollowUp(input, prior)
        expect(res.carriedSubject).toBeNull()
      }
    )

    it.each([
      'and?',
      'what about?',
      'how about?',
      'for?',
      'in?',
      'under?',
      'with?',
      'also?',
      'same?',
      'now?',
      'vs?',
      'vs.?',
      'versus?',
      'and what about?',
    ])('rejects bare connector with no subject: %s', (bare) => {
      expect(isEllipticalFollowUp(bare)).toBe(false)
      const res = resolveFollowUp(bare, prior)
      expect(res.carriedSubject).toBeNull()
      expect(res.effectiveQuestion).toBe(bare)
    })

    it('rejects queries exceeding 7 words even with a follow-up lead', () => {
      const longQuery =
        'and for banks in the EU what are all the specific compliance timelines and tools'
      expect(isEllipticalFollowUp(longQuery)).toBe(false)
      const res = resolveFollowUp(longQuery, prior)
      expect(res.carriedSubject).toBeNull()
      expect(res.effectiveQuestion).toBe(longQuery)
    })

    it('accepts an exact 7-word elliptical follow-up', () => {
      const sevenWords = 'and for tier one retail banks today?'
      expect(isEllipticalFollowUp(sevenWords)).toBe(true)
      const res = resolveFollowUp(sevenWords, prior)
      expect(res.carriedSubject).toBe('What are the EU PQC deadlines?')
      expect(res.effectiveQuestion).toBe(
        'What are the EU PQC deadlines for tier one retail banks today'
      )
    })

    it('normalizes extra surrounding whitespace and repeated trailing punctuation', () => {
      const res = resolveFollowUp('   and for banks?!..  ', {
        question: '  What are the EU PQC deadlines?!  ',
        state: 'resources',
      })
      expect(res.carriedSubject).toBe('What are the EU PQC deadlines?!')
      expect(res.rootSubject).toBe('What are the EU PQC deadlines')
      expect(res.effectiveQuestion).toBe('What are the EU PQC deadlines for banks')
    })
  })

  describe('plural pronoun follow-ups (they / them / their)', () => {
    it.each([
      [
        {
          question: 'Which PQC standards are finalized?',
          entityList: ['ML-KEM', 'ML-DSA'],
          state: 'resources',
        },
        'Are they mandatory for banks?',
        'Are ML-KEM and ML-DSA mandatory for banks',
        'ML-KEM and ML-DSA',
      ],
      [
        {
          question: 'Which PQC standards are finalized?',
          entityList: ['FIPS 203', 'FIPS 204', 'FIPS 205'],
          state: 'resources',
        },
        'Who enforces them?',
        'Who enforces FIPS 203, FIPS 204, FIPS 205',
        'FIPS 203, FIPS 204, FIPS 205',
      ],
      [
        {
          question: 'What are the EU PQC deadlines?',
          entity: 'EU PQC deadlines',
          state: 'resources',
        },
        'When do they take effect?',
        'When do EU PQC deadlines take effect',
        'EU PQC deadlines',
      ],
      [
        {
          question: 'What are ML-KEM and ML-DSA?',
          entityList: ['ML-KEM', 'ML-DSA'],
          state: 'resources',
        },
        'What are their key sizes?',
        'What are the ML-KEM and ML-DSA key sizes',
        'ML-KEM and ML-DSA',
      ],
      [
        {
          question: 'Which HSM vendors support ML-KEM?',
          state: 'resources',
        },
        'Where can I learn about them?',
        'Where can I learn about HSM vendors',
        'HSM vendors',
      ],
      [
        {
          question: 'What is CNSA 2.0?',
          entity: 'CNSA 2.0',
          state: 'direct',
        },
        'How do they compare to DORA?',
        'How do CNSA 2.0 compare to DORA',
        'CNSA 2.0',
      ],
    ])('resolves plural pronoun: %j + "%s"', (prior, q, wantEffective, wantCarried) => {
      const res = resolveFollowUp(q, prior)
      expect(res.effectiveQuestion).toBe(wantEffective)
      expect(res.carriedSubject).toBe(wantCarried)
    })

    it.each([
      'Why do they say quantum is coming?',
      'When do they expect Q-Day?',
      'What do they mean by harvest now decrypt later?',
      'They claim RSA will be broken soon',
      'Do banks have to update their HSMs?',
      'How do vendors certify their products?',
      'Why do organizations migrate their keys?',
    ])('does not misfire on generic or local-subject plural pronoun: %s', (q) => {
      const res = resolveFollowUp(q, {
        question: 'What is ML-KEM?',
        entity: 'ML-KEM',
        entityList: ['ML-KEM', 'ML-DSA'],
        state: 'resources',
      })
      expect(res.carriedSubject).toBeNull()
      expect(res.effectiveQuestion).toBe(q)
    })
  })

  describe('demonstrative follow-ups (this / that / these / those)', () => {
    const mlKemPrior: PriorTurnContext = {
      question: 'What is ML-KEM?',
      entity: 'ML-KEM',
      state: 'resources',
    }
    const multiPrior: PriorTurnContext = {
      question: 'Which PQC standards are finalized?',
      entity: 'FIPS 203',
      entityList: ['FIPS 203', 'FIPS 204'],
      state: 'resources',
    }

    it.each([
      [mlKemPrior, 'What is that?', 'What is ML-KEM', 'ML-KEM'],
      [mlKemPrior, 'Explain this', 'Explain ML-KEM', 'ML-KEM'],
      [mlKemPrior, 'How does that work?', 'How does ML-KEM work', 'ML-KEM'],
      [mlKemPrior, 'Is that mandatory?', 'Is ML-KEM mandatory', 'ML-KEM'],
      [mlKemPrior, 'Compare that with RSA', 'Compare ML-KEM and RSA', 'ML-KEM'],
      [mlKemPrior, 'Can I try this locally?', 'Can I try ML-KEM locally', 'ML-KEM'],
      [mlKemPrior, 'Who published that standard?', 'Who published ML-KEM', 'ML-KEM'],
      [mlKemPrior, 'Is that algorithm quantum-safe?', 'Is ML-KEM quantum-safe', 'ML-KEM'],
      [mlKemPrior, 'Tell me more about this topic', 'Tell me more about ML-KEM', 'ML-KEM'],
      [mlKemPrior, 'Which products support that one?', 'Which products support ML-KEM', 'ML-KEM'],
      [mlKemPrior, 'Compare this one with ML-DSA', 'Compare ML-KEM and ML-DSA', 'ML-KEM'],
      [
        { question: 'What is TLS Basics?', entity: 'TLS Basics', state: 'resources' },
        'How long is that module?',
        'How long is TLS Basics',
        'TLS Basics',
      ],
      [
        { question: 'What is TLS simulator?', entity: 'TLS simulator', state: 'resources' },
        'Can I run that tool?',
        'Can I run TLS simulator',
        'TLS simulator',
      ],
      [
        { question: 'What is DORA?', entity: 'DORA', state: 'direct' },
        'When does that framework apply?',
        'When does DORA apply',
        'DORA',
      ],
      [
        multiPrior,
        'Are those algorithms standardized?',
        'Are FIPS 203 and FIPS 204 standardized',
        'FIPS 203 and FIPS 204',
      ],
      [
        multiPrior,
        'Are those finalized?',
        'Are FIPS 203 and FIPS 204 finalized',
        'FIPS 203 and FIPS 204',
      ],
    ])('resolves demonstrative: "%s"', (prior, q, wantEffective, wantCarried) => {
      const res = resolveFollowUp(q, prior)
      expect(res.effectiveQuestion).toBe(wantEffective)
      expect(res.carriedSubject).toBe(wantCarried)
    })

    it.each([
      'Show me tools that support ML-KEM',
      'Which standards that require PQC apply to banks?',
      'Is there a framework that is mandatory?',
      'What is a standard that requires PQC?',
      'What deadlines apply this year?',
      'Is this bank subject to DORA?',
    ])('does not misfire on relative clause or non-entity determiner: %s', (q) => {
      const res = resolveFollowUp(q, mlKemPrior)
      expect(res.carriedSubject).toBeNull()
      expect(res.effectiveQuestion).toBe(q)
    })
  })

  describe('short intent-only pivot follow-ups', () => {
    const mlKemPrior: PriorTurnContext = {
      question: 'What is ML-KEM?',
      entity: 'ML-KEM',
      intent: 'concept',
      state: 'resources',
    }

    it.each([
      ['hands-on workshop?', 'ML-KEM hands-on workshop', 'ML-KEM'],
      ['deadlines?', 'ML-KEM deadlines', 'ML-KEM'],
      ['any quiz?', 'ML-KEM quiz', 'ML-KEM'],
      ['test my knowledge', 'ML-KEM test my knowledge', 'ML-KEM'],
      ['HSM support?', 'ML-KEM HSM support', 'ML-KEM'],
      ['vendors?', 'ML-KEM vendors', 'ML-KEM'],
      ['products?', 'ML-KEM products', 'ML-KEM'],
      ['go deeper', 'ML-KEM go deeper', 'ML-KEM'],
      ['reading?', 'ML-KEM reading', 'ML-KEM'],
      ['mandatory?', 'ML-KEM mandatory', 'ML-KEM'],
      ['is there a workshop?', 'ML-KEM workshop', 'ML-KEM'],
      ['compare?', 'ML-KEM compare', 'ML-KEM'],
    ])('pivots "%s" -> "%s"', (q, wantEffective, wantCarried) => {
      const res = resolveFollowUp(q, mlKemPrior)
      expect(res.effectiveQuestion).toBe(wantEffective)
      expect(res.carriedSubject).toBe(wantCarried)
    })

    it.each([
      'FIPS 203 deadlines?',
      'ML-DSA workshop?',
      'OpenSSL support?',
      'CNSA 2.0 mandatory?',
      'hands-on workshop lab practice quiz deadlines vendors products',
    ])('does not pivot when a new named entity or >7 words is present: %s', (q) => {
      const res = resolveFollowUp(q, mlKemPrior)
      expect(res.carriedSubject).toBeNull()
      expect(res.effectiveQuestion).toBe(q)
    })
  })

  describe('chained 3-turn follow-ups across pronouns, demonstratives, intent pivots, and reset', () => {
    it('chains definition -> intent pivot -> demonstrative without stale modifier buildup', () => {
      const turn1: PriorTurnContext = {
        question: 'What is ML-KEM?',
        entity: 'ML-KEM',
        intent: 'concept',
        state: 'resources',
      }
      const res2 = resolveFollowUp('hands-on workshop?', turn1)
      expect(res2.effectiveQuestion).toBe('ML-KEM hands-on workshop')
      expect(res2.carriedSubject).toBe('ML-KEM')
      expect(res2.rootSubject).toBe('ML-KEM')

      const res3 = resolveFollowUp('Is that algorithm mandatory?', {
        question: 'hands-on workshop?',
        rootSubject: res2.rootSubject,
        state: 'resources',
      })
      expect(res3.effectiveQuestion).toBe('Is ML-KEM mandatory')
      expect(res3.carriedSubject).toBe('ML-KEM')
    })

    it('chains definition -> intent pivot -> standalone reset', () => {
      const turn1: PriorTurnContext = {
        question: 'What is ML-KEM?',
        entity: 'ML-KEM',
        state: 'resources',
      }
      const res2 = resolveFollowUp('deadlines?', turn1)
      expect(res2.effectiveQuestion).toBe('ML-KEM deadlines')

      const res3 = resolveFollowUp('What is DORA?', {
        question: 'deadlines?',
        rootSubject: res2.rootSubject,
        state: 'resources',
      })
      expect(res3.carriedSubject).toBeNull()
      expect(res3.effectiveQuestion).toBe('What is DORA?')
      expect(res3.rootSubject).toBe('What is DORA')
    })
  })

  describe('multi-turn comparison follow-ups (G4)', () => {
    const mlKemPrior: PriorTurnContext = {
      question: 'What is ML-KEM?',
      entity: 'ML-KEM',
      state: 'resources',
    }

    it.each([
      ['Compare it with ML-DSA', 'Compare ML-KEM and ML-DSA'],
      ['Compare that to SLH-DSA', 'Compare ML-KEM and SLH-DSA'],
      ['Compare this against RSA-2048!', 'Compare ML-KEM and RSA-2048'],
      ['How does it differ from RSA-2048?', 'Compare ML-KEM and RSA-2048'],
      ['How does that compare against AES-256?', 'Compare ML-KEM and AES-256'],
      ['How does it stack up against FIPS 204?', 'Compare ML-KEM and FIPS 204'],
      ['How is it different from X25519?', 'Compare ML-KEM and X25519'],
      ['What is the difference between it and ML-DSA?', 'Compare ML-KEM and ML-DSA'],
      ["What's the difference between that and SLH-DSA?", 'Compare ML-KEM and SLH-DSA'],
      ['it vs ML-DSA', 'Compare ML-KEM and ML-DSA'],
      ['it vs. ML-DSA?', 'Compare ML-KEM and ML-DSA'],
      ['that versus FIPS 204', 'Compare ML-KEM and FIPS 204'],
      ['what about ML-DSA instead?', 'Compare ML-KEM and ML-DSA'],
      ['and what about SLH-DSA instead?!', 'Compare ML-KEM and SLH-DSA'],
    ])('rewrites "%s" -> "%s"', (followUp, wantEffective) => {
      const res = resolveFollowUp(followUp, mlKemPrior)
      expect(res.effectiveQuestion).toBe(wantEffective)
      expect(res.carriedSubject).toBe('ML-KEM')
      expect(res.rootSubject).toBe('ML-KEM')
    })

    it('never fires when there is no prior turn or no extractable prior entity', () => {
      const noPrior = resolveFollowUp('Compare it with ML-DSA', null)
      expect(noPrior.carriedSubject).toBeNull()
      expect(noPrior.effectiveQuestion).toBe('Compare it with ML-DSA')

      const noEntity = resolveFollowUp('Compare it with ML-DSA', {
        question: 'How does TLS 1.3 migrate to PQC?',
        state: 'resources',
      })
      expect(noEntity.carriedSubject).toBeNull()
      expect(noEntity.effectiveQuestion).toBe('Compare it with ML-DSA')
    })

    it.each([
      'Compare ML-KEM and ML-DSA',
      'Compare ML-KEM with RSA-2048',
      'ML-KEM vs SLH-DSA',
      'How does ML-KEM differ from RSA-2048?',
    ])('does not fire when the user already named two entities: %s', (standalone) => {
      const res = resolveFollowUp(standalone, mlKemPrior)
      expect(res.carriedSubject).toBeNull()
      expect(res.effectiveQuestion).toBe(standalone)
    })

    it('chains multi-turn comparisons without losing the original entity', () => {
      const res2 = resolveFollowUp('Compare it with ML-DSA', mlKemPrior)
      expect(res2.effectiveQuestion).toBe('Compare ML-KEM and ML-DSA')
      expect(res2.rootSubject).toBe('ML-KEM')

      const res3 = resolveFollowUp('How does that compare against SLH-DSA?', {
        question: 'Compare it with ML-DSA',
        rootSubject: res2.rootSubject,
        state: 'resources',
      })
      expect(res3.effectiveQuestion).toBe('Compare ML-KEM and SLH-DSA')
      expect(res3.carriedSubject).toBe('ML-KEM')
      expect(res3.rootSubject).toBe('ML-KEM')
    })
  })
})
