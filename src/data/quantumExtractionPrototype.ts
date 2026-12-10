// SPDX-License-Identifier: AGPL-3.0-only
// PROTOTYPE: proposed findings, not approved. Local only.
import type { QuantumDocExtraction } from './quantumPrototype'

export const QUANTUM_EXTRACTIONS: QuantumDocExtraction[] = [
  {
    docId: 'A-Polynomial-Time-Quantum-Algorithm-for-the-Dihedral-Coset-P',
    summary:
      'The preprint presents a claimed polynomial-time quantum algorithm for the Dihedral Coset Problem that erases sample bits without a subset sum oracle and, combined with known reductions, would solve lattice problems such as approximate SVP and LWE. The page notes a later preprint claiming the algorithm cannot work, which the author is evaluating.',
    date: '2026-08',
    topics: ['algorithms'],
    findings: [
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          "A claimed polynomial-time quantum algorithm for the Dihedral Coset Problem which, combined with Regev's reduction improved by Brakerski, Kirshanova, Stehlé and Wen, would give polynomial-time quantum algorithms for lattice problems such as approximate SVP and LWE, tolerating a faulty sample rate as high as 1/O(log n).",
        when: '2026-08',
        organisation: 'Amazon Web Services',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'We present a polynomial-time quantum algorithm for the Dihedral Coset Problem (DCP).',
          "The algorithm can thus combine with Regev's reduction of lattice problems to DCP, improved by Brakerski, Kirshanova, Stehl{\\'e} and Wen, to yield polynomial-time quantum algorithms for various lattice problems, such as finding a polynomial-factor approximation to the shortest vector in an $n$-dimensional lattice (SVP), and the ``learning with errors'' problem (LWE).",
          'The algorithm can tolerate a faulty sample rate as high as $1/O(\\log{n})$, allowing the algorithm-reduction combination to  efficiently solve, for example, SVP with a $\\sqrt{n}$ polylog($n$) approximation factor, or LWE instances with $\\alpha=\\sqrt{n}$ polylog($n$).',
        ],
        answers: [
          {
            question: 6,
            choice: 'other',
            answer:
              'A theoretical algorithm with a proof; it has not been run, and a later preprint claims it cannot work.',
            quotes: [
              "Additional note:  A new preprint, https://eprint.iacr.org/2026/1693, has been posted claiming to prove that the algorithm in this paper can't possibly work.",
            ],
          },
          {
            question: 7,
            choice: 'other',
            answer:
              'Lattice problems (approximate SVP, LWE), not a named public-key algorithm such as RSA or elliptic curves.',
            quotes: [
              "The algorithm can thus combine with Regev's reduction of lattice problems to DCP, improved by Brakerski, Kirshanova, Stehl{\\'e} and Wen, to yield polynomial-time quantum algorithms for various lattice problems, such as finding a polynomial-factor approximation to the shortest vector in an $n$-dimensional lattice (SVP), and the ``learning with errors'' problem (LWE).",
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'Daniel R. Simon, Amazon Web Services.',
            quotes: [
              'Paper 2026/1591 A Polynomial-Time Quantum Algorithm for the Dihedral Coset Problem Daniel R. Simon , Amazon Web Services Abstract We present a polynomial-time quantum algorithm for the Dihedral Coset Problem (DCP).',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'limitation',
        shown:
          'A first-draft proof error (Lemma 3 conflated pairwise independence over the uniform versus actual distribution on D) was corrected, and a separate preprint now claims the algorithm cannot work, which is under evaluation.',
        when: '2026-08',
        organisation: 'Amazon Web Services',
        status: 'assessment',
        claimSource:
          "relayed from the later preprint https://eprint.iacr.org/2026/1693 and the author's revision notes",
        quotes: [
          'Note:  The proof of Lemma 3 in the first draft incorrectly conflated pairwise independence over the uniform vs. actual distribution on D.',
          "Additional note:  A new preprint, https://eprint.iacr.org/2026/1693, has been posted claiming to prove that the algorithm in this paper can't possibly work.  We're in the process of evaluating it.",
        ],
        answers: [
          {
            question: 15,
            choice: 'unvalidated-claim',
            answer:
              'The proof of Lemma 3 was flawed in the first draft and the whole algorithm is disputed by a later preprint that claims it cannot work.',
            quotes: [
              "Additional note:  A new preprint, https://eprint.iacr.org/2026/1693, has been posted claiming to prove that the algorithm in this paper can't possibly work.",
            ],
          },
          {
            question: 16,
            choice: '',
            answer: 'The claim is a preprint, and an independent preprint disputes it.',
            quotes: [
              "Additional note:  A new preprint, https://eprint.iacr.org/2026/1693, has been posted claiming to prove that the algorithm in this paper can't possibly work.  We're in the process of evaluating it.",
            ],
          },
        ],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 1,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 1,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 1,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 1,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 1,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'A-fast-quantum-mechanical-algorithm-for-database-search',
    summary:
      'The paper presents a quantum algorithm that finds one marked item among N unsorted items in O(sqrt N) steps, versus about N/2 for any classical algorithm. It proves the algorithm correct and states that it is within a constant factor of the fastest possible quantum search, given a matching lower bound.',
    date: 'not stated',
    topics: ['algorithms'],
    findings: [
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'A quantum search algorithm finds the unique marked item among N unsorted items in O(sqrt N) steps, whereas any classical algorithm needs at least N/2 looks to succeed with probability 1/2.',
        when: 'not stated',
        organisation: 'Bell Labs (Lov K. Grover)',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Imagine a phone directory containing N names arranged in completely random order.',
          'This paper presents an O ( N ) step algorithm for the search problem.',
        ],
        answers: [
          {
            question: 1,
            choice: 'algorithm-run',
            answer:
              'A new quantum algorithm for unstructured database search, presented and proved correct analytically; nothing is built in hardware.',
            quotes: ['This paper presents an O ( N ) step algorithm for the search problem.'],
          },
          {
            question: 6,
            choice: 'other',
            answer:
              'The algorithm is presented and proved analytically (theorems 1-3), not run on hardware.',
            quotes: [
              'The following section proves that the system discussed in section 3 is indeed a valid quantum mechanical system and that it converges to the desired state with a probability Ω ( 1 ).',
            ],
          },
          {
            question: 7,
            choice: 'none-named',
            answer:
              "None named; the paper notes that a polynomial-time search would solve NP-complete problems and mentions Shor's factoring algorithm only as background.",
            quotes: [
              'Thus if it were possible to reduce the number of steps to a finite power of O ( log N ) (instead of O ( N ) as in this paper), it would yield a polynomial time algorithm for NP-complete problems.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'limitation',
        shown:
          'A matching lower bound of Omega(sqrt N) steps shows that quantum search without structural information cannot be much faster, so the algorithm is within a constant factor of optimal.',
        when: 'not stated',
        organisation: 'Bennett, Bernstein, Brassard and Vazirani ([BBBV96]), as cited',
        status: 'assessment',
        claimSource: 'relayed from [BBBV96]',
        quotes: [
          'There is a matching lower bound from the paper [BBBV96] that suggests that it is not possible to identify the desired element in fewer than Ω ( N ) steps.',
          'The algorithm is within a small constant factor of the fastest possible quantum mechanical algorithm.',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'Any quantum algorithm needs at least Omega(sqrt N) steps to identify the item when nothing is known about the database structure.',
            quotes: [
              'There is a matching lower bound from the paper [BBBV96] that suggests that it is not possible to identify the desired element in fewer than Ω ( N ) steps.',
            ],
          },
          {
            question: 16,
            choice: '',
            answer:
              'The lower-bound argument is attributed to [BBBV96] (Bernstein supplied the argument), and [BBHT96] gives a direct proof with tight bounds.',
            quotes: [
              '[BBHT96] gives a direct proof of this result along with tight bounds showing the algorithm of this paper is within a few percent of the fastest possible quantum mechanical algorithm.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'The search algorithm can be extended to handle several states satisfying the condition, by checking ranges of degeneracy within log N repetitions or by random perturbation.',
        when: 'not stated',
        organisation: 'Bell Labs (Lov K. Grover), citing [BBHT96] and [MVV87]',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'It can be easily modified to take care of the case when there are multiple states satisfying the condition C ( S ) = 1 and it is required to find one of these.',
          'Then within log N repetitions of this procedure, one can ascertain whether or not there exists at least one out of the N states that satisfies the condition.',
        ],
        answers: [],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 1,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 1,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 1,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 1,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 1,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'A-tweezer-array-with-6100-highly-coherent-atomic-qubits',
    summary:
      'The paper reports an optical tweezer array of 11,998 sites trapping over 6,100 cesium-133 atomic qubits, with a hyperfine coherence time of 12.6 s, imaging survival of 99.98952%, imaging fidelity above 99.99%, and a single-qubit gate fidelity of 99.9834%. It also shows coherence-preserving atom transport over 610 µm and static-to-dynamic trap transfer, and lays out a zone-based plan for quantum error correction with thousands of physical qubits.',
    date: '2024-03-18',
    topics: ['algorithms', 'scalability', 'qubit-quality', 'speed', 'stability', 'timeline'],
    findings: [
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'progress',
        shown:
          'An optical tweezer array with 11,998 sites trapped over 6,100 neutral cesium atoms, with 6,139 single atoms loaded on average per experimental iteration (51.2% of the array).',
        when: 'not stated',
        organisation: 'California Institute of Technology',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'Here, we experimentally realize an array of optical tweezers trapping over 6,100 neutral atoms in around 12,000 sites, simultaneously surpassing state-of-the-art performance for several metrics that underpin the success of the platform.',
          'We load 6,139 single atoms on average per experimental iteration (51.2% of the array on average), with a relative standard deviation of 1.13% over 16,000 iterations.',
        ],
        answers: [
          {
            question: 1,
            choice: 'processor',
            answer:
              'A tweezer array with 11,998 sites that traps over 6,100 atomic qubits of single cesium-133 atoms.',
            quotes: [
              'Here, we demonstrate a tweezer array with 11,998 sites, that traps over 6,100 atomic qubits, simultaneously matching or surpassing state-of-the-art values for metrics underpinning the usefulness of the platform, including hyperfine qubit coherence time, trapping lifetime in a room-temperature apparatus, coherent transport distance and fidelity, trap transfer fidelity, as well as combined imaging fidelity and survival (Fig. 1).',
            ],
          },
          {
            question: 2,
            choice: 'neutral-atom',
            answer: 'Neutral cesium-133 atoms in optical tweezers, encoded as hyperfine qubits.',
            quotes: [
              'Our approach leverages high-power trapping of single cesium-133 atoms at far-off-resonant wavelengths in a specially designed, room-temperature vacuum chamber (Methods, Ext. Data Fig. 1a), enabling low-loss, highfidelity imaging in combination with long hyperfine coherence times at the scale of 6,100 qubits (Fig. 1e).',
            ],
          },
          {
            question: 3,
            choice: '',
            answer: 'Over 6,100 atomic qubits are trapped in 11,998 usable tweezer sites.',
            quotes: [
              'Here, we demonstrate a tweezer array with 11,998 sites, that traps over 6,100 atomic qubits, simultaneously matching or surpassing state-of-the-art values for metrics underpinning the usefulness of the platform, including hyperfine qubit coherence time, trapping lifetime in a room-temperature apparatus, coherent transport distance and fidelity, trap transfer fidelity, as well as combined imaging fidelity and survival (Fig. 1).',
            ],
          },
          {
            question: 6,
            choice: 'demonstrated',
            answer: 'Demonstrated experimentally.',
            quotes: [
              'Here, we experimentally realize an array of optical tweezers trapping over 6,100 neutral atoms in around 12,000 sites, simultaneously surpassing state-of-the-art performance for several metrics that underpin the success of the platform.',
            ],
          },
        ],
      },
      {
        topic: 'qubit-quality',
        side: 'threat',
        direction: 'progress',
        shown:
          'A hyperfine qubit coherence time of T2 = 12.6(1) s with dynamical decoupling was measured in the large array, a record for hyperfine qubits in an optical tweezer array, and T2 = 3.19(5) s at full trap depth.',
        when: 'not stated',
        organisation: 'California Institute of Technology',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'Specifically, while scaling to such a large number of atoms, we demonstrate a coherence time of 12.6(1) seconds, a record for hyperfine qubits in an optical tweezer array5,6 .',
          'At the full trap depth, we measure a coherence time of 3.19(5) s, which still constitutes a record for hyperfine qubits in a tweezer array.',
        ],
        answers: [
          {
            question: 1,
            choice: 'other',
            answer:
              'Hyperfine cesium qubits whose coherence time was measured across a large tweezer array.',
            quotes: [
              'We demonstrate the storage and manipulation of quantum information in a large-scale atom array by measuring the coherence time and global single-qubit gate fidelity using a microwave horn to drive the hyperfine transition (Fig. 4a).',
            ],
          },
          {
            question: 2,
            choice: 'neutral-atom',
            answer: 'Hyperfine qubits in cesium atoms held in optical tweezers.',
            quotes: [
              'In cesium atoms, the hyperfine ground states (|F = 3, mF = 0⟩ ≡ |0⟩ and |F = 4, mF = 0⟩ ≡ |1⟩) provide such a subspace for storing quantum information (see Methods for state preparation and readout procedures).',
            ],
          },
          {
            question: 6,
            choice: 'demonstrated',
            answer: 'Demonstrated by measurement.',
            quotes: [
              'By applying cycles of XY16 sequences65 with a period of 12.5 ms between π pulses, the measured dephasing time is T2 = 12.6(1) s, a new benchmark for the coherence time of an array of hyperfine qubits in optical tweezers5,6 (Fig. 4c).',
            ],
          },
        ],
      },
      {
        topic: 'qubit-quality',
        side: 'threat',
        direction: 'progress',
        shown:
          'Single-atom imaging reached 99.99374(8)% fidelity and 99.98952(1)% steady-state survival, with a room-temperature vacuum-limited lifetime of 22.9(1) minutes.',
        when: 'not stated',
        organisation: 'California Institute of Technology',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'We show room-temperature trapping lifetimes of ∼23 minutes, enabling record-high imaging survival25,26 of 99.98952(1)% with an imaging fidelity of over 99.99%.',
          'From the fit, we find a steady-state imaging survival probability of p1 = 0.9998952(1).',
        ],
        answers: [],
      },
      {
        topic: 'stability',
        side: 'threat',
        direction: 'progress',
        shown:
          'The vacuum-limited trapping lifetime in a room-temperature apparatus was 22.9(1) min, so the probability of losing any single atom across the whole array stays under 50% during 100 ms.',
        when: 'not stated',
        organisation: 'California Institute of Technology',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'By fitting the exponential decay of the atom survival, we find a 1/e lifetime of 22.9(1) min (Fig. 3a).',
          'The result indicates that the probability of losing a single atom across the entire array remains under 50% during 100 ms, a relevant timescale for dynamical array reconfiguration and quantum processor operation.',
        ],
        answers: [
          {
            question: 6,
            choice: 'demonstrated',
            answer: 'Demonstrated by measuring survival as a function of hold time.',
            quotes: [
              'By fitting the exponential decay of the atom survival, we find a 1/e lifetime of 22.9(1) min (Fig. 3a).',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'progress',
        shown:
          'Coherent atom transport over 610 µm in 1.6 ms was demonstrated with an instantaneous fidelity of 99.953(2)% for up to about 30 one-way moves, measured by interleaved randomized benchmarking.',
        when: 'not stated',
        organisation: 'California Institute of Technology',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'Finally, we demonstrate coherent atomic transport across 610 µm with a fidelity of ∼99.95% and coherent transfer between static and dynamic traps with a fidelity of 99.81(3)%.',
          'The instantaneous fidelity approaches a constant value of 99.953(2)% for small numbers of one-way moves (≲ 30), where losses are the sub-dominant error.',
        ],
        answers: [
          {
            question: 1,
            choice: 'other',
            answer:
              'Coherence-preserving transport of atoms over 610 µm, characterized by interleaved randomized benchmarking.',
            quotes: [
              'With diagonal moves, we first demonstrate in Fig. 5b negligible loss of coherence for atoms transported by 610 µm in 1.6 ms.',
            ],
          },
          {
            question: 5,
            choice: '',
            answer:
              'An instantaneous transport fidelity of 99.953(2)% for the first ~30 one-way moves of 610 µm.',
            quotes: [
              'The instantaneous fidelity approaches a constant value of 99.953(2)% for small numbers of one-way moves (≲ 30), where losses are the sub-dominant error.',
            ],
          },
          {
            question: 6,
            choice: 'demonstrated',
            answer: 'Demonstrated.',
            quotes: [
              'We perform this benchmarking technique for a distance of 610 µm (Fig. 5d), with diagonal moves.',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'progress',
        shown:
          'Parallel transfer of atoms between static SLM and dynamic AOD tweezers, using 195 AOD tweezers over 504 µm × 468 µm, achieved a one-way transfer fidelity of 99.81(3)% for about 12 or fewer transfers, using machine-learning-optimized trajectories.',
        when: 'not stated',
        organisation: 'California Institute of Technology',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'We use 195 AOD tweezers spread across 504 µm × 468 µm (Fig. 6a) to perform and characterize the repeated transfer procedure, post-selected on initially filled SLM sites.',
          'Compared with our manually optimized trajectory (Fig. 6b), this technique yields significantly higher atomic survival, and enables a one-way transfer fidelity of 99.81(3)% for ≲ 12 transfers (compare blue and gray data in Fig. 6d, top panel).',
        ],
        answers: [
          {
            question: 1,
            choice: 'other',
            answer:
              'Large-scale parallel coherent transfer between static and dynamic tweezers across the full AOD field of view.',
            quotes: [
              'We demonstrate that these operations proceed without the emergence of unexpected technical challenges by performing highfidelity parallel AOD-SLM transfer across the full field of view of the AOD (Fig. 6).',
            ],
          },
          {
            question: 5,
            choice: '',
            answer: 'One-way transfer fidelity of 99.81(3)% for about 12 or fewer transfers.',
            quotes: [
              'Compared with our manually optimized trajectory (Fig. 6b), this technique yields significantly higher atomic survival, and enables a one-way transfer fidelity of 99.81(3)% for ≲ 12 transfers (compare blue and gray data in Fig. 6d, top panel).',
            ],
          },
          {
            question: 6,
            choice: 'demonstrated',
            answer: 'Demonstrated.',
            quotes: [
              'We use 195 AOD tweezers spread across 504 µm × 468 µm (Fig. 6a) to perform and characterize the repeated transfer procedure, post-selected on initially filled SLM sites.',
            ],
          },
        ],
      },
      {
        topic: 'speed',
        side: 'threat',
        direction: 'limitation',
        shown:
          'The speed of long-distance atom transport is strongly constrained by cylindrical lensing from rapidly swept AOD frequencies, which worsens as the AOD field of view grows; straight moves must run more slowly than diagonal ones.',
        when: 'not stated',
        organisation: 'California Institute of Technology',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'In probing atom survival as a function of long-distance movement speeds, we find that the speed of transport is strongly constrained by cylindrical lensing—an effect that occurs when the AOD frequency is rapidly swept72 —which becomes increasingly deleterious as the AOD field of view is increased (SI III.A).',
          'Despite being shorter, a straight move needs to be executed more slowly than a diagonal one due to cylindrical lensing.',
        ],
        answers: [
          {
            question: 15,
            choice: 'scaling',
            answer:
              'Transport speed is strongly constrained by cylindrical lensing, which becomes increasingly deleterious as the AOD field of view increases.',
            quotes: [
              'In probing atom survival as a function of long-distance movement speeds, we find that the speed of transport is strongly constrained by cylindrical lensing—an effect that occurs when the AOD frequency is rapidly swept72 —which becomes increasingly deleterious as the AOD field of view is increased (SI III.A).',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Several factors limit the number of sites: finite SLM pixel count and reduced diffraction efficiency at higher power, and worsening optical aberrations from thermal heating of the objective at higher tweezer power, which is the main limit on atom number here.',
        when: 'not stated',
        organisation: 'California Institute of Technology',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'In our present apparatus, several factors limit the number of sites.',
          'Furthermore, we observe worsening optical aberrations at tweezer powers greater than that in the present study due to thermal heating of the objective.',
        ],
        answers: [
          {
            question: 15,
            choice: 'scaling',
            answer:
              'The array size is limited by SLM pixel number and diffraction efficiency at high power, and by objective heating that worsens aberrations at higher tweezer power; objective heating is the main limit on atom number in this work.',
            quotes: [
              'This is the main limitation on atom number for the results in this work, even after aberrations were mitigated using the SLM (Methods).',
            ],
          },
        ],
      },
      {
        topic: 'timeline',
        side: 'threat',
        direction: 'progress',
        shown:
          'The authors say universal quantum computing and quantum error correction with thousands to tens of thousands of physical qubits could be a near-term prospect, and expect to exceed ten thousand atomic qubits with the current system using a subset of upgrades.',
        when: 'not stated',
        organisation: 'California Institute of Technology',
        status: 'forecast',
        claimSource: 'own work',
        quotes: [
          'Our results, along with recent developments8,27–29 , indicate that universal quantum computing5–8 and quantum error correction23,24 with thousands to tens of thousands of physical qubits could be a near-term prospect.',
          'Already in the near term, we expect to increase the number of atomic qubits to over ten thousand with the current system using a subset of these techniques.',
        ],
        answers: [
          {
            question: 6,
            choice: 'forecast',
            answer:
              'A near-term expectation of over ten thousand atomic qubits with the current system, and of QEC with thousands to tens of thousands of physical qubits.',
            quotes: [
              'Already in the near term, we expect to increase the number of atomic qubits to over ten thousand with the current system using a subset of these techniques.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'A time budget for rearranging each quadrant of the array, using a row-by-row Tetris algorithm with real-time waveform generation, estimates about 137 ms for parallel sorting or about 522 ms for sequential quadrant-by-quadrant sorting.',
        when: 'not stated',
        organisation: 'California Institute of Technology',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'For example, by implementing a parallel assembly algorithm75,76 in four quadrants (SI §II), with estimates for relevant timings based on simulation, data, and previous experiments (SI Table I), we expect that we can sort the array in parallel in ∼137 ms or sequentially quadrant-by-quadrant in ∼522 ms.',
        ],
        answers: [],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 4,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 2,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 1,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 2,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 6,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 2,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'AU-National-Quantum-Strategy-2023',
    summary:
      "Australia's National Quantum Strategy (2023) sets a vision for Australia to be a global quantum leader by 2030, with five themes and a set of government actions over seven years covering investment, infrastructure, workforce, standards and ethics. It includes economic forecasts, an estimated horizon for different quantum technologies, and case studies of Australian quantum sensing, random number generation and computing applications.",
    date: '2023',
    topics: ['availability', 'policy'],
    findings: [
      {
        topic: 'availability',
        side: 'protection',
        direction: 'progress',
        shown:
          "Quintessence Labs QRNG network appliances were deployed in all of a major global bank's data centres, improving response times by up to 100 times and cutting duplicate-key instances in virtual machines from 2.5% to none.",
        when: 'not stated',
        organisation: 'Quintessence Labs',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'The QRNG network appliances were deployed in all of the bank’s data centres around the world, delivering entropy as a service.',
          'After the QRNG solution, response times improved by up to 100 times. QRNG lowered the virtual machine instances of duplicate keys from 2.5% to none.',
        ],
        answers: [
          {
            question: 11,
            choice: 'deployed',
            answer:
              "QRNG network appliances were deployed in all of a global bank's data centres worldwide by Quintessence Labs, delivering entropy as a service.",
            quotes: [
              'The QRNG network appliances were deployed in all of the bank’s data centres around the world, delivering entropy as a service.',
            ],
          },
          {
            question: 12,
            choice: '',
            answer:
              'Response times improved by up to 100 times, and duplicate-key instances fell from 2.5% to none.',
            quotes: [
              'After the QRNG solution, response times improved by up to 100 times. QRNG lowered the virtual machine instances of duplicate keys from 2.5% to none.',
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer:
              'Quintessence Labs, working with a major global bank, as reported in the Australian Government strategy case study.',
            quotes: [
              'Working with Quintessence Labs, a quantum random number generation (QRNG) solution was explored to ensure the timely delivery of high‑quality randomness consumed by the cryptographic processes running in the virtual machines.',
            ],
          },
        ],
        technology: 'qrng',
      },
      {
        topic: 'policy',
        side: 'general',
        direction: 'progress',
        shown:
          'The strategy commits the Australian Government to a $15 billion National Reconstruction Fund with at least $1 billion earmarked for critical technologies such as quantum computing.',
        when: '2023',
        organisation: 'Australian Government',
        status: 'roadmap',
        claimSource: 'own work',
        quotes: [
          'Grow a pipeline of quantum companies and technologies for potential future investment through the $15 billion National Reconstruction Fund, with a minimum of $1 billion earmarked for investment in critical technologies.',
          'The NRF will commence operation in 2023.',
        ],
        answers: [
          {
            question: 6,
            choice: 'roadmap',
            answer:
              'A funding roadmap: a $15 billion fund commencing in 2023, with at least $1 billion earmarked for critical technologies.',
            quotes: [
              'Grow a pipeline of quantum companies and technologies for potential future investment through the $15 billion National Reconstruction Fund, with a minimum of $1 billion earmarked for investment in critical technologies.',
            ],
          },
          {
            question: 17,
            choice: 'government-body',
            answer: 'The Australian Government.',
            quotes: [
              'The Australian Government is establishing the $15 billion National Reconstruction Fund (NRF) to support, diversify and transform Australia’s industry.',
            ],
          },
        ],
      },
      {
        topic: 'policy',
        side: 'general',
        direction: 'progress',
        shown:
          'Forecasts estimate an Australian quantum industry of $2.2 billion directly employing 8,700 people by 2030, rising to about $6 billion and 19,400 jobs by 2045.',
        when: '2030 to 2045',
        organisation: 'The Centre for International Economics',
        status: 'forecast',
        claimSource: 'relayed from The Centre for International Economics',
        quotes: [
          'Commercialising quantum technologies could create an Australian quantum industry worth $2.2 billion and directly employing 8,700 people by 2030. This could reach approximately $6 billion and 19,400 jobs by 2045.',
          'The quantum technology industry could directly employ 19,400 people.',
        ],
        answers: [
          {
            question: 6,
            choice: 'forecast',
            answer:
              'An economic forecast: $2.2 billion and 8,700 jobs by 2030, rising to about $6 billion and 19,400 jobs by 2045.',
            quotes: [
              'Commercialising quantum technologies could create an Australian quantum industry worth $2.2 billion and directly employing 8,700 people by 2030. This could reach approximately $6 billion and 19,400 jobs by 2045.',
            ],
          },
        ],
      },
      {
        topic: 'availability',
        side: 'general',
        direction: 'progress',
        shown:
          "CSIRO's LANDTEM quantum sensor has helped discover more than $10 billion of ore deposits worldwide, $4 billion of them in Australia, and reduced clients' exploration operating costs by up to 30%.",
        when: 'not stated',
        organisation: 'CSIRO',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'LANDTEM improves mineral exploration outcomes. It has helped discover more than $10 billion of ore deposits around the world with $4 billion of these discoveries located in Australia.',
          'Clients have seen LANDTEM reduce their operational costs of exploration by up to 30%.',
        ],
        answers: [
          {
            question: 1,
            choice: 'other',
            answer:
              'LANDTEM, a CSIRO quantum-sensor technology that detects deep conducting ore bodies via very weak magnetic fields.',
            quotes: [
              'LANDTEM is an Australian technology developed by CSIRO that uses quantum sensors to detect magnetic fields that are 100 millionth of the size of earth’s magnetic fields.',
            ],
          },
          {
            question: 6,
            choice: 'demonstrated',
            answer:
              'Demonstrated in commercial use: it has helped discover more than $10 billion of ore deposits.',
            quotes: [
              'It has helped discover more than $10 billion of ore deposits around the world with $4 billion of these discoveries located in Australia.',
            ],
          },
          {
            question: 17,
            choice: 'government-body',
            answer: 'CSIRO and its clients, as reported in the government strategy.',
            quotes: [
              'LANDTEM is an Australian technology developed by CSIRO that uses quantum sensors to detect magnetic fields that are 100 millionth of the size of earth’s magnetic fields.',
            ],
          },
        ],
      },
      {
        topic: 'policy',
        side: 'general',
        direction: 'limitation',
        shown:
          'The strategy identifies commercialisation hurdles: difficulty attracting early-stage long-term capital, investor uncertainty about development timelines and which technologies will succeed, and a small domestic market.',
        when: 'not stated',
        organisation: 'Australian Government Department of Industry, Science and Resources',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Attracting early‑stage long‑term capital is becoming difficult in the current global investment climate.',
          'Investors are uncertain about development timelines and which technologies to support.',
        ],
        answers: [
          {
            question: 15,
            choice: 'cost',
            answer:
              'Attracting early-stage long-term capital is becoming difficult, and investors are uncertain about development timelines and which technologies to support.',
            quotes: [
              'Attracting early‑stage long‑term capital is becoming difficult in the current global investment climate.',
              'Investors are uncertain about development timelines and which technologies to support.',
            ],
          },
          {
            question: 17,
            choice: 'government-body',
            answer: 'Australian Government Department of Industry, Science and Resources.',
            quotes: [
              'The quantum industry has highlighted the opportunities and challenges that Australia faces to maximise the benefits of quantum technology.',
            ],
          },
        ],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 1,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 3,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 1,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 1,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 1,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 4,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'Active-volume-An-architecture-for-efficient-fault-tolerant-q',
    summary:
      "The paper introduces an 'active-volume' surface-code architecture that uses limited non-local connections (each logical qubit linked to O(log N) others) so that the cost of a fault-tolerant computation scales with the active volume of logical operations rather than circuit volume. For 2048-bit factoring it estimates a 44x speed-up over a baseline 2D-local architecture with the same logical qubits, and shows a photonic fusion-based implementation.",
    date: '2022-11-28',
    topics: ['error-correction', 'algorithms', 'scalability', 'speed'],
    findings: [
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Active-volume compilation reduces the spacetime cost of the 2048-bit factoring algorithm of Gidney and Ekerå by a factor of 44 relative to circuit volume (about 8.7×10^11 blocks vs a circuit volume of 3.8×10^13), so 19 million ion-trap qubits finish in 37 days instead of 5.4 years.',
        when: '2022-11',
        organisation: 'PsiQuantum',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'This can significantly reduce the cost of quantum computations, as, e.g., the active volume of the aforementioned 2048-bit factoring algorithm is 44 times lower than the circuit volume.',
          'This enables a much faster execution of this computation, such that 19 million physical ion-trap qubits now finish the computation in 37 days instead of 5.4 years.',
        ],
        answers: [
          {
            question: 6,
            choice: 'simulated',
            answer: 'A resource estimate for an architecture design, not a hardware demonstration.',
            quotes: [
              'Figure 1: Resource estimates for the 2048-bit factoring algorithm described in Ref. [1] in a baseline architectures [2–6] and in the active-volume architecture described in this paper.',
            ],
          },
          {
            question: 7,
            choice: 'rsa',
            answer: 'The 2048-bit factoring algorithm of Ref. [1], i.e. RSA-2048 sized integers.',
            quotes: [
              'For example, the 2048-bit factoring algorithm described in Ref. [1] consists of ≈ 6.1 × 109 T gates on 6200 logical qubits, so the circuit volume is 3.8 × 1013 .',
            ],
          },
          {
            question: 8,
            choice: '',
            answer:
              '6200 logical qubits, about 6.1×10^9 T gates, an active volume of about 8.7×10^11 blocks, and 19 million physical qubits at code distance 28 for the baseline estimate.',
            quotes: [
              'With a code distance of d = 28, this corresponds to a grid of 19 million physical qubits and a logical cycle of 28 code cycles.',
              'Therefore, the total circuit volume is 6200 · 6.1 × 109 = 3.8 × 1013 and the active volume is 8.7 × 1011 blocks.',
            ],
          },
          {
            question: 9,
            choice: '',
            answer:
              'Baseline run time of 48 hours (1 µs code cycle) or 5.4 years (1 ms code cycle) becomes about 54 minutes or 37 days in the active-volume architecture, a 44x reduction in volume.',
            quotes: [
              'This enables a much faster execution of this computation, such that 19 million physical ion-trap qubits now finish the computation in 37 days instead of 5.4 years.',
            ],
          },
        ],
      },
      {
        topic: 'speed',
        side: 'threat',
        direction: 'progress',
        shown:
          'In a photonic active-volume implementation, 970 resource-state generators with 2 km fiber delays finish 2048-bit factoring in 8.9 hours instead of 20 days, and 10 RSGs with 300 km free-space delays in 35 days instead of 5.4 years.',
        when: '2022-11',
        organisation: 'PsiQuantum',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          '970 RSGs with 2-kmlong fiber delays finish the computation in 8.9 hours instead of 20 days.',
          'And even a small network of only 10 RSGs with long 300 km free-space delays can finish the computation in 35 days instead of 5.4 years.',
        ],
        answers: [
          {
            question: 7,
            choice: 'rsa',
            answer: '2048-bit factoring algorithm.',
            quotes: [
              'For example, the 2048-bit factoring algorithm described in Ref. [1] consists of ≈ 6.1 × 109 T gates on 6200 logical qubits, so the circuit volume is 3.8 × 1013 .',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'The active volume of an n-qubit Gidney ripple-carry adder is (n−1)(22+C_CCZ)−3 blocks; in the factoring example an adder has an active volume of about 1.2×10^5 blocks and the 1024-entry QROM about 1.62×10^6 blocks per lookup addition.',
        when: '2022-11',
        organisation: 'PsiQuantum',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Each adder consists of 8192 T gates and has an active volume of around 1.2 × 105 blocks.',
          'The QROM consists of 4096 T gates and has an active volume around 1.62 × 106 blocks.',
        ],
        answers: [
          {
            question: 8,
            choice: '',
            answer:
              'Adder active volume about 1.2×10^5 blocks and QROM about 1.62×10^6 blocks per lookup addition.',
            quotes: [
              'Each adder consists of 8192 T gates and has an active volume of around 1.2 × 105 blocks.',
              'The QROM consists of 4096 T gates and has an active volume around 1.62 × 106 blocks.',
            ],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'progress',
        shown:
          'A rough estimate suggests a two-stage distillation (15-to-1 then 8-to-CCZ) with an active volume of 30 blocks yields CCZ states with error about 2.8×10^-11 from injected T states of error 10^-3, at d = 28.',
        when: '2022-11',
        organisation: 'PsiQuantum',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'With an injection error rate of pin = 10−3 , the first-stage 15-to-1 protocol produces T states with an error rate of 6 × 10−7 according to our rough estimate.',
          'The second-stage 8-to-CCZ protocol then produces CCZ states of 2.8 × 10−11 , which is close to the target error rate.',
          'Therefore, the active volume of a (15-to-1)d/2,d/4,d/4 × (8-to-CCZ)d,d,d/2 protocol is 30 blocks.',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'The authors call this a very inaccurate estimate requiring detailed numerical study.',
            quotes: [
              'We emphasize again that this is a very inaccurate estimate, and a detailed numerical study is required to obtain more accurate estimates.',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'limitation',
        shown:
          'The architecture requires non-2D-local connections; implementing them may be challenging for matter-based qubits, and large memories may run out of memory because about 20% of stored qubits are non-data qubits, slowing computation.',
        when: '2022-11',
        organisation: 'PsiQuantum',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'However, the architecture relies on non-local connections between physical components.',
          'While the implementation of such non-local connections may be challenging for some types of qubits, they can be implemented in a fusion-based photonic interleaving architecture with remarkably small modifications.',
          'Therefore, quantum computations with memory requirements close to the maximum capacity of N/2 qubits may run more slowly than quantum computations using less memory.',
        ],
        answers: [
          {
            question: 15,
            choice: 'scaling',
            answer:
              'Non-local connectivity is hard for some qubit types, and memory near maximum capacity slows computation.',
            quotes: [
              'While the implementation of such non-local connections may be challenging for some types of qubits, they can be implemented in a fusion-based photonic interleaving architecture with remarkably small modifications.',
            ],
          },
        ],
      },
      {
        topic: 'speed',
        side: 'threat',
        direction: 'limitation',
        shown:
          'The reaction time bounds run time: a computation cannot finish faster than its reaction depth times the reaction time, and reaction time scales with delay length in the photonic construction.',
        when: '2022-11',
        organisation: 'PsiQuantum',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Therefore, it is impossible to execute a quantum computation with a reaction depth of δr faster than in a time δr · τr .',
          'However, because it takes λ · τRSG to perform a layer of reactive single-qubit or two-qubit measurements, the reaction time will scale with λ in this architecture, although the reaction time may still be dominated by the time required for classical processing and feed-forward.',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'Reaction depth times reaction time sets a minimum run time; reaction time grows with photonic delay length.',
            quotes: [
              'Therefore, it is impossible to execute a quantum computation with a reaction depth of δr faster than in a time δr · τr .',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'limitation',
        shown:
          'QROM reads are far more expensive per Toffoli than adders in the active-volume model (per-Toffoli cost of a 1000-bit QROM read about 800 blocks versus about 57 for an adder), and the factoring cost is dominated by QROMs.',
        when: '2022-11',
        organisation: 'PsiQuantum',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'For example, for C|CCZi = 35, the per-Toffoli cost of an adder is 57 blocks, whereas the per-Toffoli cost of a 1000-bit QROM read is 800.',
          'However, since the cost of the computation is dominated by the cost of QROMs, doubling the cost of adders to 2.4 × 105 blocks only increases the total volume by around 6% to 9.2 × 1011 blocks.',
        ],
        answers: [
          {
            question: 15,
            choice: 'cost',
            answer:
              'QROM data loading carries a large active-volume cost: about 800 blocks per Toffoli for a 1000-bit read versus 57 for an adder.',
            quotes: [
              'For example, for C|CCZi = 35, the per-Toffoli cost of an adder is 57 blocks, whereas the per-Toffoli cost of a 1000-bit QROM read is 800.',
            ],
          },
        ],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 1,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 2,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 2,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 1,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 4,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'Architectural-mechanisms-of-a-universal-fault-tolerant-quant',
    summary:
      'Harvard/MIT/QuEra researchers use reconfigurable arrays of up to 448 neutral 87Rb atoms to demonstrate below-threshold surface-code error correction with loss detection and machine-learning decoding, transversal logic versus lattice surgery, universal arbitrary-angle synthesis via teleportation with 3D codes, and mid-circuit qubit re-use enabling deep logical circuits at constant entropy. The paper also states limitations (error rates only ~2x below threshold, slower cycle times than planar architectures, a depleting atom reservoir, decoder scalability) and estimates a 3-5x physical error reduction is achievable.',
    date: '2025-06-25',
    topics: ['error-correction', 'algorithms', 'scalability', 'qubit-quality', 'speed'],
    findings: [
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'progress',
        shown:
          'Repeated QEC on a d=5 surface code with loss detection and machine-learning decoding gave 2.14(13)x lower logical error per round than d=3 in a four-round circuit (below threshold); error per round was 0.62(3)% for d=5, and loss information plus ML improved performance by 1.73(13)x over conventional decoding.',
        when: '2025',
        organisation: 'Harvard University, MIT, QuEra Computing (Lukin group)',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'We find that d=5 has a 2.14(13)x lower error per round than d=3, indicating below-threshold behavior for this four-round characterization circuit (Fig. 2d).',
          'In particular, we find that the loss information and machine learning decoding together improve the QEC performance by a factor of 1.73(13)x compared to conventional methods.',
          'The error per round is 0.62(3)% for d = 5, and reduces toward 0.1% per round on shots with no qubit loss (Fig. 2e), consistent with a p3 scaling and roughly half of our errors being loss.',
        ],
        answers: [
          {
            question: 1,
            choice: 'logical-qubits',
            answer:
              'A distance-5 surface-code logical qubit (and distance-3 comparisons) with up to five rounds of repeated stabilizer measurement on neutral-atom arrays.',
            quotes: [
              'To probe this function of QEC, we use a distance-5 surface code logical qubit [6, 7] with up to five rounds of stabilizer measurement (Figs. 1c,d).',
            ],
          },
          {
            question: 2,
            choice: 'neutral-atom',
            answer: 'Neutral atoms: hyperfine clock states of 87Rb atoms in optical tweezers.',
            quotes: [
              'Qubits are stored in the hyperfine clock states of 87 Rb atoms trapped in optical tweezers generated by a spatial light modulator (SLM) in storage, entangling, readout, and reservoir zones (Fig. 1a).',
            ],
          },
          {
            question: 6,
            choice: 'demonstrated',
            answer: 'Demonstrated experimentally.',
            quotes: [
              'We find that d=5 has a 2.14(13)x lower error per round than d=3, indicating below-threshold behavior for this four-round characterization circuit (Fig. 2d).',
            ],
          },
          {
            question: 16,
            choice: '',
            answer:
              'Results are consistent with numerical simulations using an empirical error model.',
            quotes: [
              'These observations are consistent with numerical simulations using a simple empirical error model based on separately characterized error rates (see error budget in Fig. 2f and Supplementary Information).',
            ],
          },
          {
            question: 17,
            choice: 'academic-group',
            answer: 'Harvard-led academic group with MIT and QuEra co-authors.',
            quotes: [
              'Here we utilize reconfigurable arrays of up to 448 neutral atoms to implement all key elements of a universal, fault-tolerant quantum processing architecture and experimentally explore their underlying working mechanisms.',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'progress',
        shown:
          'A logical processor with up to 448 neutral atoms ran deep logical circuits with 32 [[7,1,3]] blocks per layer for up to 27 layers, with up to 96 d=4 logical qubits active simultaneously and hundreds of logical teleportations.',
        when: '2025',
        organisation: 'Harvard University, MIT, QuEra Computing (Lukin group)',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'To implement these core building blocks, our experiments utilize a logical processor [11] with up to 448 atoms.',
          'We first study repeated state preparation of 32 blocks of [[7,1,3]] (Steane) codes (16 blocks per alternating group) for up to 27 layers (Fig. 6a), and find that the stabilizer expectation value remains constant as a function of the cycle number (Fig. 6b), indicating a steady-state internal entropy.',
          'Entanglement structure in space and time, with up to 96 d = 4 logical qubits active simultaneously.',
        ],
        answers: [
          {
            question: 1,
            choice: 'processor',
            answer:
              'A logical processor of up to 448 atoms running 27-layer logical cluster-state circuits with mid-circuit qubit re-use.',
            quotes: [
              'To implement these core building blocks, our experiments utilize a logical processor [11] with up to 448 atoms.',
            ],
          },
          {
            question: 2,
            choice: 'neutral-atom',
            answer: 'Neutral 87Rb atoms in optical tweezers.',
            quotes: [
              'Qubits are stored in the hyperfine clock states of 87 Rb atoms trapped in optical tweezers generated by a spatial light modulator (SLM) in storage, entangling, readout, and reservoir zones (Fig. 1a).',
            ],
          },
          {
            question: 3,
            choice: '',
            answer: 'Up to 448 atoms.',
            quotes: [
              'To implement these core building blocks, our experiments utilize a logical processor [11] with up to 448 atoms.',
            ],
          },
          {
            question: 4,
            choice: '',
            answer:
              'Up to 96 d=4 logical qubits active simultaneously (16 [[16,6,4]] blocks); error rate figures per logical qubit not stated here.',
            quotes: [
              'Entanglement structure in space and time, with up to 96 d = 4 logical qubits active simultaneously.',
            ],
          },
          {
            question: 6,
            choice: 'demonstrated',
            answer: 'Demonstrated.',
            quotes: [
              'We first study repeated state preparation of 32 blocks of [[7,1,3]] (Steane) codes (16 blocks per alternating group) for up to 27 layers (Fig. 6a), and find that the stabilizer expectation value remains constant as a function of the cycle number (Fig. 6b), indicating a steady-state internal entropy.',
            ],
          },
        ],
      },
      {
        topic: 'speed',
        side: 'threat',
        direction: 'progress',
        shown:
          'Mid-circuit non-destructive readout and qubit re-use increased experimental cycle rates by two orders of magnitude, with Rabi calibrations at a 4-ms cycle time over 150 cycles.',
        when: '2025',
        organisation: 'Harvard University, MIT, QuEra Computing (Lukin group)',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'Finally, we develop mid-circuit qubit re-use [16], increasing experimental cycle rates by two orders of magnitude and enabling deep-circuit protocols with dozens of logical qubits and hundreds of logical teleportations [17–20] with [[7,1,3]] and high-rate [[16,6,4]] codes while maintaining constant internal entropy.',
          'Repeated operation also allows for fast cycle rates; as an example, Fig. 5b shows Rabi calibrations with a 4-ms cycle time.',
        ],
        answers: [
          {
            question: 1,
            choice: 'other',
            answer:
              'A mid-circuit qubit re-use scheme with non-destructive spin-to-position readout, re-cooling, re-initialization and reservoir refilling.',
            quotes: [
              'Combined with techniques for mid-circuit reinitialization, this enables qubit re-use for extended computation as well as a two orders of magnitude increase to the experimental cycle rate, as described below.',
            ],
          },
          {
            question: 6,
            choice: 'demonstrated',
            answer: 'Demonstrated.',
            quotes: [
              'Repeated operation also allows for fast cycle rates; as an example, Fig. 5b shows Rabi calibrations with a 4-ms cycle time.',
            ],
          },
        ],
      },
      {
        topic: 'qubit-quality',
        side: 'threat',
        direction: 'progress',
        shown:
          'Non-destructive spin-resolved readout showed 0.46(4)% bit-flip error and 0.24(2)% loss; Methods report 0.87(7)% dark-state error, 0.05(5)% bright-state error and 0.24(2)% loss; local single-qubit gates are about 99.9% and CZ fidelity about 99.6%.',
        when: '2025',
        organisation: 'Harvard University, MIT, QuEra Computing (Lukin group)',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'This non-destructive readout has 0.46(4)% bit-flip error and 0.24(2)% loss (Methods).',
          'Using the data in Fig. 1b, we measure an error probability of 0.87(7)% for the dark state, 0.05(5)% for the bright state, and a 0.24(2)% probability of loss.',
          'Although we achieve CZ fidelities of 99.6%, drifts since the last calibration (several days in the context of the surface code benchmarking) often contribute 0.05 − 0.1% error during final data taking.',
        ],
        answers: [
          {
            question: 5,
            choice: '',
            answer:
              'Local single-qubit gates are approximately 99.9% fidelity; CZ gate fidelity is 99.6%.',
            quotes: [
              'Local single-qubit gates are approximately 99.9% fidelity, arising from a 0.05% scattering error and residual miscalibrations.',
              'Although we achieve CZ fidelities of 99.6%, drifts since the last calibration (several days in the context of the surface code benchmarking) often contribute 0.05 − 0.1% error during final data taking.',
            ],
          },
          {
            question: 15,
            choice: 'error-rates',
            answer:
              'Readout error is asymmetric and tied to pumping fidelity; the dark-state error is at least ~0.3% higher than the bright-state error.',
            quotes: [
              'The asymmetric error arises from trade-offs when simultaneously optimizing for loss and readout fidelity and can be tuned to be more balanced; typically, due to the pumping fidelity, the dark state error is at least ∼ 0.3% higher than the bright state.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Arbitrary-angle rotations were synthesized with a universal fault-tolerant gate set using transversal teleportation with 3D [[15,1,3]] Reed-Muller codes, with up to three T gates, and the angular spacing of accessible states shrank exponentially with the number of T gates, consistent with logarithmic overhead.',
        when: '2025',
        organisation: 'Harvard University, MIT, QuEra Computing (Lukin group)',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'The resulting logical states span a range of points on the Bloch sphere and match the expected angles with high precision (consistent with statistical uncertainty).',
          'We observe that the angular spacing between accessible states shrinks exponentially with the number of T gates.',
          'This enables precise synthesis of rotation angles with a logarithmic number of steps (Fig. 4d inset), as expected by the Solovay-Kitaev theorem [5, 24, 46].',
        ],
        answers: [
          {
            question: 1,
            choice: 'algorithm-run',
            answer:
              'A circuit of alternating H (via transversal teleportation) and T (via |T_L> state preparation) gates on [[15,1,3]] Reed-Muller codes generating programmable rotation angles.',
            quotes: [
              'Figure 4c shows the set of angles generated by the circuit in Fig. 4b using up to three T gates.',
            ],
          },
          {
            question: 6,
            choice: 'demonstrated',
            answer: 'Demonstrated for up to three T gates, with feedforward applied in software.',
            quotes: [
              'Specifically, we create multiple Reed-Muller codes in the |TL ⟩ state, and by applying logical CZ gates followed by X-basis measurements (with feedforwards applied in-software here), the logical information is teleported with an H gate [13].',
            ],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'progress',
        shown:
          'Transversal CNOTs outperform lattice surgery in sensitivity to ancilla measurement errors, and roughly three CNOTs per QEC round was optimal, indicating O(1) rounds per logic gate rather than d rounds.',
        when: '2025',
        organisation: 'Harvard University, MIT, QuEra Computing (Lukin group)',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'We observe a lower logical error for transversal gates, and that the lattice surgery is significantly more sensitive to injected measurement errors.',
          'We find optimal performance for several CNOTs per QEC round, and using postselection on decoding confidence (see Methods), observe that approximately three CNOTs per round is optimal at low error rates (Fig. 3d).',
        ],
        answers: [
          {
            question: 1,
            choice: 'logical-qubits',
            answer:
              'Logical Bell states between two surface-code blocks via transversal CNOTs and via lattice surgery, with repeated gates interleaved with QEC rounds.',
            quotes: [
              'In the transversal method, a logical gate is realized by physically transporting and interlacing the data qubits of two surface code blocks, and then applying pairwise entangling gates [1, 6, 11].',
            ],
          },
          {
            question: 6,
            choice: 'demonstrated',
            answer: 'Demonstrated.',
            quotes: [
              'We find optimal performance for several CNOTs per QEC round, and using postselection on decoding confidence (see Methods), observe that approximately three CNOTs per round is optimal at low error rates (Fig. 3d).',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'progress',
        shown:
          'In a complementary experiment in a separate apparatus, coherent continuous operation on over 3000 atomic qubits was demonstrated via continuous atom reloading, with techniques stated to be compatible with these methods.',
        when: '2025',
        organisation: 'Harvard University / MIT (Chiu et al.)',
        status: 'demonstrated',
        claimSource:
          'relayed from Chiu, N.-C., et al. Continuous operation of a coherent 3,000-qubit system (2025)',
        quotes: [
          'Moreover, although the maximum circuit depth here is limited by a depleting atomic reservoir, in a complementary experiment conducted in a separate apparatus, coherent continuous operation on over 3000 atomic qubits [53] is demonstrated via continuous atom reloading [54, 55], with techniques fully compatible with the methods presented here.',
        ],
        answers: [
          {
            question: 1,
            choice: 'processor',
            answer: 'A continuously operated coherent system of over 3000 atomic qubits.',
            quotes: [
              'Moreover, although the maximum circuit depth here is limited by a depleting atomic reservoir, in a complementary experiment conducted in a separate apparatus, coherent continuous operation on over 3000 atomic qubits [53] is demonstrated via continuous atom reloading [54, 55], with techniques fully compatible with the methods presented here.',
            ],
          },
          {
            question: 3,
            choice: '',
            answer: 'Over 3000 atomic qubits.',
            quotes: [
              'Moreover, although the maximum circuit depth here is limited by a depleting atomic reservoir, in a complementary experiment conducted in a separate apparatus, coherent continuous operation on over 3000 atomic qubits [53] is demonstrated via continuous atom reloading [54, 55], with techniques fully compatible with the methods presented here.',
            ],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'limitation',
        shown:
          'The below-threshold margin is only about a factor of 2; the threshold can worsen by about 1.15x in the many-round limit and about 1.1x with one transversal gate per QEC round, and the authors estimate a further 3-5x physical error reduction is needed and achievable.',
        when: '2025',
        organisation: 'Harvard University, MIT, QuEra Computing (Lukin group)',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Note that while our observations show below-threshold behavior for repeated QEC rounds, theoretically the threshold can get worse by ≈ 1.15x in the limit of many repeated rounds and by ≈ 1.1x when incorporating ≈ 1 transversal gate per QEC round (see Methods).',
          'While the current experiments demonstrate QEC performance a factor of ≈ 2 below key thresholds, large-scale computation will greatly benefit from reducing physical errors (tabulated in Fig. 2f).',
          'Based on our observations, we estimate that an additional 3-5 fold physical error reduction can be achieved by direct improvements in single-qubit operations, improved calibration (Fig. 5b), and a 4x increase in entangling laser power [36] (Methods).',
        ],
        answers: [
          {
            question: 6,
            choice: 'assessment',
            answer: 'Assessment/projection of achievable error reduction.',
            quotes: [
              'Based on our observations, we estimate that an additional 3-5 fold physical error reduction can be achieved by direct improvements in single-qubit operations, improved calibration (Fig. 5b), and a 4x increase in entangling laser power [36] (Methods).',
            ],
          },
          {
            question: 15,
            choice: 'error-rates',
            answer:
              'Performance is only ~2x below threshold; threshold degrades by ~1.15x with many rounds and ~1.1x with one transversal gate per round; large-scale computation needs lower physical errors.',
            quotes: [
              'While the current experiments demonstrate QEC performance a factor of ≈ 2 below key thresholds, large-scale computation will greatly benefit from reducing physical errors (tabulated in Fig. 2f).',
            ],
          },
        ],
      },
      {
        topic: 'speed',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Cycle times are far slower than superconducting planar architectures: surface-code QEC round 4.45 ms, 41.9 ms per logical teleportation layer in deep circuits, and the authors estimate the present methods are slower by a factor of ~10-20 than a planar architecture with 1 µs stabilizer cycles.',
        when: '2025',
        organisation: 'Harvard University, MIT, QuEra Computing (Lukin group)',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'In the repeated surface code experiments in Figure 2, each QEC round was 4.45 ms.',
          'For this reason each logical teleportation layer was 41.9 ms.',
          'As such, we estimate the present methods are slower by a factor of ∼ 10 − 20 relative to a conventional planar architecture with 1 µs speed per stabilizer measurement cycle [7, 97].',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'Clock speed: 4.45 ms per QEC round and 41.9 ms per teleportation layer, estimated ~10-20x slower than a planar 1 µs-cycle architecture.',
            quotes: [
              'As such, we estimate the present methods are slower by a factor of ∼ 10 − 20 relative to a conventional planar architecture with 1 µs speed per stabilizer measurement cycle [7, 97].',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Maximum circuit depth is limited to 27 layers by a depleting atomic reservoir and by AWG memory, and machine-learning decoding needs more work to ensure scalability.',
        when: '2025',
        organisation: 'Harvard University, MIT, QuEra Computing (Lukin group)',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'We fill the entire memory of the Spectrum AWG and this is what limits our experiments to 27 layers here (and then we choose an appropriately sized reservoir to have atoms for that many layers).',
          'While machine learning decoding is found to be both effective for entropy removal performance (Fig. 2) and simple algorithms (Fig. 6), and fast (∼ 1 µs per shot, batched on a GPU (Methods)), more work is required to ensure scalability of this powerful method [32].',
        ],
        answers: [
          {
            question: 15,
            choice: 'scaling',
            answer:
              'Circuit depth limited to 27 layers by AWG memory and a depleting atom reservoir; decoder scalability unresolved.',
            quotes: [
              'We fill the entire memory of the Spectrum AWG and this is what limits our experiments to 27 layers here (and then we choose an appropriately sized reservoir to have atoms for that many layers).',
            ],
          },
        ],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 6,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 2,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 2,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 1,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 1,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 6,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 4,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 1,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 1,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'BSI-ANSSI-QKD-Position-2024',
    summary:
      'A joint position paper by four European security agencies (ANSSI, BSI, NLNCSA and the Swedish NCSA) assessing quantum key distribution (QKD). They conclude QKD is limited to niche use cases and not yet mature, so migration to post-quantum cryptography and/or symmetric keying should be the priority.',
    date: 'not stated',
    topics: ['algorithms', 'scalability', 'speed', 'stability', 'cost', 'availability'],
    findings: [
      {
        topic: 'scalability',
        side: 'protection',
        direction: 'limitation',
        shown:
          'Fibre signal loss grows exponentially with distance, so QKD demonstrations reach at most a few hundred kilometres and commercial systems typically about one hundred kilometres, and longer links need trusted nodes, so end-to-end security is not achieved over long distances.',
        when: 'not stated',
        organisation: 'ANSSI, BSI, NLNCSA, Swedish NCSA',
        status: 'assessment',
        claimSource: 'relayed from Huttner et al., npj Quantum Information 8, 108 (2022)',
        quotes: [
          'QKD demonstrations at present can reach at most a few hundred kilometres and commercial QKD systems typically reach about one hundred kilometres [8].',
          'Over longer distances, trusted nodes must be introduced so that a key is agreed between each pair of neighbouring nodes at a time.',
        ],
        answers: [
          {
            question: 15,
            choice: 'distance',
            answer:
              'Fibre loss grows exponentially with distance, so trusted nodes are needed and end-to-end security cannot be achieved over long distances with fibre-based QKD.',
            quotes: [
              'Signal losses in fibre-optic cables grow exponentially as a function of distance.',
              'Thus, at present, end-to-end security cannot be achieved over long distances using fibre-based QKD.',
            ],
          },
          {
            question: 17,
            choice: 'government-body',
            answer: 'ANSSI, BSI, NLNCSA and the Swedish NCSA, citing Huttner et al.',
            quotes: [
              'QKD demonstrations at present can reach at most a few hundred kilometres and commercial QKD systems typically reach about one hundred kilometres [8].',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'scalability',
        side: 'protection',
        direction: 'limitation',
        shown:
          'Quantum repeaters based on entanglement are still fundamental research and not practical, and satellite QKD is limited to a short timeframe per day, weather-sensitive, costly and mostly uses satellites as trusted nodes.',
        when: 'not stated',
        organisation: 'ANSSI, BSI, NLNCSA, Swedish NCSA',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Quantum repeaters are still the subject of fundamental research and not practical at present.',
          'Furthermore, the satellites themselves constitute trusted nodes in most current implementations.',
        ],
        answers: [
          {
            question: 15,
            choice: 'dependency',
            answer:
              'Quantum repeaters are not practical, and satellite QKD is availability-limited, weather-sensitive, costly and relies on trusted-node satellites.',
            quotes: [
              'Quantum repeaters are still the subject of fundamental research and not practical at present.',
              'A satellite infrastructure for QKD naturally adds very significant costs.',
            ],
          },
          {
            question: 17,
            choice: 'government-body',
            answer: 'ANSSI, BSI, NLNCSA and the Swedish NCSA.',
            quotes: [
              'Furthermore, the satellites themselves constitute trusted nodes in most current implementations.',
            ],
          },
        ],
        technology: 'network',
      },
      {
        topic: 'cost',
        side: 'protection',
        direction: 'limitation',
        shown:
          'QKD needs specialised hardware such as single-photon sources and detectors, with very large acquisition and life-cycle maintenance costs, and cannot be deployed to every user or on mobile devices.',
        when: 'not stated',
        organisation: 'ANSSI, BSI, NLNCSA, Swedish NCSA',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Currently, the acquisition of this equipment as well as the maintenance of a QKD system or network over its entire life cycle is associated with very large costs.',
        ],
        answers: [
          {
            question: 15,
            choice: 'cost',
            answer:
              'Specialised hardware makes acquisition and life-cycle maintenance very costly, and it cannot be deployed to every individual user or on mobile devices.',
            quotes: [
              'Currently, the acquisition of this equipment as well as the maintenance of a QKD system or network over its entire life cycle is associated with very large costs.',
              'Needless to say, such equipment cannot be deployed to every individual user that needs secure communication, nor is it suitable for use with mobile devices.',
            ],
          },
          {
            question: 17,
            choice: 'government-body',
            answer: 'ANSSI, BSI, NLNCSA and the Swedish NCSA.',
            quotes: [
              'Currently, the acquisition of this equipment as well as the maintenance of a QKD system or network over its entire life cycle is associated with very large costs.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'stability',
        side: 'protection',
        direction: 'limitation',
        shown:
          'Because eavesdropping is detected, any attempt or any interference with the channel leads in practice to denial of service, and the costs of protecting quantum channels against this are unknown.',
        when: 'not stated',
        organisation: 'ANSSI, BSI, NLNCSA, Swedish NCSA',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Moreover, the basic claim of QKD, namely that any attempt at eavesdropping is detected, turns each such attempt into a denial-of-service attack.',
          'This threat has not been thoroughly studied yet and the costs of protecting quantum channels against such attacks are still unknown.',
        ],
        answers: [
          {
            question: 15,
            choice: 'security-weakness',
            answer:
              'Any interference with the channel leads in practice to denial of service; this threat has not been thoroughly studied and protection costs are unknown.',
            quotes: [
              'More generally, any interference with the communication channel (even if not explicitly measured by an adversary) will lead in practice to denial of service.',
              'This threat has not been thoroughly studied yet and the costs of protecting quantum channels against such attacks are still unknown.',
            ],
          },
          {
            question: 17,
            choice: 'government-body',
            answer: 'ANSSI, BSI, NLNCSA and the Swedish NCSA.',
            quotes: [
              'Moreover, the basic claim of QKD, namely that any attempt at eavesdropping is detected, turns each such attempt into a denial-of-service attack.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'algorithms',
        side: 'protection',
        direction: 'limitation',
        shown:
          'Several QKD systems have been demonstrated insecure through attacks on the physical properties of devices, so claims of absolute or unconditional security cannot apply to actual implementations.',
        when: '2010',
        organisation: 'Lydersen et al. (cited)',
        status: 'demonstrated',
        claimSource: 'relayed from Lydersen et al., Nature Photonics 4, 686–689 (2010)',
        quotes: [
          'In fact, several QKD systems have been demonstrated to be insecure due to attacks depending on the physical properties of the concrete devices used to implement QKD protocols, see for example [11].',
          'Claims about "absolute" or "unconditional" security allegedly offered by QKD can never apply to actual implementations.',
        ],
        answers: [
          {
            question: 13,
            choice: '',
            answer:
              'Several QKD systems were shown insecure by attacks exploiting the physical properties of the devices; the paper cites hacking of commercial systems by tailored bright illumination.',
            quotes: [
              'In fact, several QKD systems have been demonstrated to be insecure due to attacks depending on the physical properties of the concrete devices used to implement QKD protocols, see for example [11].',
            ],
          },
          {
            question: 15,
            choice: 'security-weakness',
            answer:
              'Practical implementations deviate from the theoretical model, so absolute security claims cannot apply to them.',
            quotes: [
              'Any practical implementation of a QKD protocol, just like any other cryptographic implementation, will have imperfections and deviate from the theoretical model.',
            ],
          },
          {
            question: 17,
            choice: 'academic-group',
            answer: 'Lydersen et al., academic authors cited by the agencies.',
            quotes: [
              'In fact, several QKD systems have been demonstrated to be insecure due to attacks depending on the physical properties of the concrete devices used to implement QKD protocols, see for example [11].',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'algorithms',
        side: 'protection',
        direction: 'limitation',
        shown:
          'No QKD protocol has been standardised, and no security proof for a practically relevant protocol meets the stated requirements, while commercially used protocols lacking sufficient proofs later turned out to be insecure.',
        when: 'not stated',
        organisation: 'ANSSI, BSI, NLNCSA, Swedish NCSA',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'However, to the best of our knowledge, no QKD protocol has undergone such a standardisation process.',
          'There have in fact been commercially used QKD protocols which lacked a sufficient security proof and later turned out to be insecure [7].',
        ],
        answers: [
          {
            question: 15,
            choice: 'unvalidated-claim',
            answer:
              'No QKD protocol has been standardised and no comprehensive security proof exists for a practically relevant protocol.',
            quotes: [
              'However, to the best of our knowledge, no security proof for a practically relevant protocol has been written up in a cohesive and comprehensive way that satisfies the requirements outlined above.',
            ],
          },
          {
            question: 17,
            choice: 'government-body',
            answer: 'ANSSI, BSI, NLNCSA and the Swedish NCSA.',
            quotes: [
              'However, to the best of our knowledge, no QKD protocol has undergone such a standardisation process.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'availability',
        side: 'protection',
        direction: 'limitation',
        shown:
          'Some evaluation work exists (a BSI-funded Common Criteria Protection Profile developed with ETSI for prepare-and-measure QKD and a published ISO/IEC 23837 standard), but QKD-related standards and an evaluation methodology for physical attacks still need to be developed.',
        when: '2023',
        organisation: 'BSI, ETSI, ISO/IEC',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'A Common Criteria Protection Profile for one important class of QKD protocols, socalled prepare-and-measure QKD, was funded by the BSI and developed in collaboration with ETSI.',
          'However, a lot of work remains.',
        ],
        answers: [
          {
            question: 14,
            choice: 'other',
            answer:
              'A Common Criteria Protection Profile for prepare-and-measure QKD (BSI-funded, with ETSI) and the ISO/IEC 23837 standard exist; but further standards and an evaluation methodology for physical attacks are still needed.',
            quotes: [
              'Additionally an ISO/IEC standard on security requirements and test and evaluation methods for QKD [9, 10] has been published.',
              'For example, QKD-related standards as well as an evaluation methodology for physical attacks against QKD systems still need to be developed.',
            ],
          },
          {
            question: 17,
            choice: 'government-body',
            answer: 'BSI, ETSI and ISO/IEC.',
            quotes: [
              'A Common Criteria Protection Profile for one important class of QKD protocols, socalled prepare-and-measure QKD, was funded by the BSI and developed in collaboration with ETSI.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'speed',
        side: 'protection',
        direction: 'limitation',
        shown:
          'Protecting data with the one-time pad needs a QKD channel with a bandwidth equal to the data channel, far beyond what QKD achieves today, so QKD keys are used with schemes like AES, which invalidates the absolute-security claim.',
        when: 'not stated',
        organisation: 'ANSSI, BSI, NLNCSA, Swedish NCSA',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'For most realistic applications, such bit-rates are far from what QKD can achieve today.',
          'Such a scheme would invalidate the claim of absolute security against computationally unbounded adversaries.',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'QKD bit-rates are far below what a one-time pad would require, so QKD keys feed schemes such as AES without absolute security.',
            quotes: [
              'For most realistic applications, such bit-rates are far from what QKD can achieve today.',
            ],
          },
          {
            question: 17,
            choice: 'government-body',
            answer: 'ANSSI, BSI, NLNCSA and the Swedish NCSA.',
            quotes: [
              'For most realistic applications, such bit-rates are far from what QKD can achieve today.',
            ],
          },
        ],
        technology: 'qkd',
      },
    ],
    guidance: [
      {
        issuer: 'ANSSI, BSI, NLNCSA, Swedish NCSA',
        whatToDo:
          'Prioritise migration to post-quantum cryptography, in hybrid solutions with traditional symmetric keying or classically secure public-key cryptography, rather than relying on QKD.',
        deadline: 'not stated',
        quotes: [
          'In light of the urgent need to stop relying only on quantum-vulnerable public-key cryptography for key establishment, the clear priority should therefore be the migration to post-quantum cryptography in hybrid solutions with traditional symmetric keying or classically secure public-key cryptography.',
        ],
      },
      {
        issuer: 'ANSSI, BSI, NLNCSA, Swedish NCSA',
        whatToDo:
          'Consider QKD only for niche cases where specific security requirements justify its high cost and cheaper options are not feasible.',
        deadline: 'not stated',
        quotes: [
          'Due to the high costs of current QKD technology, it would only be relevant to implement in situations where the specific security requirements can justify such costs and where, at the same time, less expensive options would not be feasible.',
        ],
      },
      {
        issuer: 'ANSSI, BSI, NLNCSA, Swedish NCSA',
        whatToDo:
          'Continue research on QKD and develop protocol standards, other QKD-related standards, security proofs and evaluation methodologies to build confidence in QKD devices.',
        deadline: 'not stated',
        quotes: [
          'A lot more work is required to build sufficient confidence in QKD protocols and in QKD devices that implement such protocols – including but not limited to work on protocol standards, on other QKDrelated standards, on security proofs, and on evaluation methodologies.',
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 1,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 1,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 7,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 8,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 3,
      },
    ],
  },
  {
    docId: 'Benchmarking-the-quantum-cryptanalysis-of-symmetric-public-k',
    summary:
      'The paper benchmarks the physical resources (physical qubits, surface code cycles, wall time) a fault-tolerant quantum adversary would need to attack AES, SHA-2/SHA-3, Bitcoin proof-of-work, RSA and elliptic curve schemes, assuming surface code error correction. It finds that parallelized Grover attacks degrade symmetric security only gradually, while RSA and ECC estimates run from tens of millions to trillions of physical qubits depending on key size and error rate.',
    date: '2019-02-06',
    topics: ['algorithms'],
    findings: [
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Using surface-code lattice surgery, breaking RSA-2048 in 24 hours at physical error rate 10^-3 is estimated to need about 1.72 × 10^8 physical qubits, 4098 logical qubits and 2.41 × 10^12 T gates.',
        when: 'not stated',
        organisation: 'Gheorghiu and Mosca (University of Waterloo / evolutionQ)',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'FIG. 45. RSA-2048 space/time tradeoffs with physical error rate per gate pg = 10−3 . The scale is logarithmic (base 2). Approximately y(16.3987) ≈ 1.72 × 108 physical qubits are required to break the scheme in one day (24 hours). The number of T gates in the circuit is 2.41 × 1012 , the corresponding number of logical qubits is 4098, and the total number of surface code cycles is 4.69 × 1014 . The classical security parameter is approximately 112 bits.',
        ],
        answers: [
          {
            question: 6,
            choice: 'simulated',
            answer:
              'A resource estimate from a space/time tradeoff analysis, not a machine or demonstration.',
            quotes: [
              'This analysis provides state-of-the art snap-shot estimates of the realistic costs of implementing quantum attacks on these important cryptographic algorithms, assuming quantum fault-tolerance is achieved using surface code methods, and spanning a range of potential error rates.',
            ],
          },
          {
            question: 7,
            choice: 'rsa',
            answer: 'RSA-2048, with a classical security parameter of about 112 bits.',
            quotes: [
              'FIG. 45. RSA-2048 space/time tradeoffs with physical error rate per gate pg = 10−3 . The scale is logarithmic (base 2). Approximately y(16.3987) ≈ 1.72 × 108 physical qubits are required to break the scheme in one day (24 hours). The number of T gates in the circuit is 2.41 × 1012 , the corresponding number of logical qubits is 4098, and the total number of surface code cycles is 4.69 × 1014 . The classical security parameter is approximately 112 bits.',
            ],
          },
          {
            question: 8,
            choice: '',
            answer:
              'About 1.72 × 10^8 physical qubits, 4098 logical qubits, 2.41 × 10^12 T gates and 4.69 × 10^14 surface code cycles to break RSA-2048 in 24 hours at pg = 10^-3.',
            quotes: [
              'FIG. 45. RSA-2048 space/time tradeoffs with physical error rate per gate pg = 10−3 . The scale is logarithmic (base 2). Approximately y(16.3987) ≈ 1.72 × 108 physical qubits are required to break the scheme in one day (24 hours). The number of T gates in the circuit is 2.41 × 1012 , the corresponding number of logical qubits is 4098, and the total number of surface code cycles is 4.69 × 1014 . The classical security parameter is approximately 112 bits.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'At the more optimistic physical error rate 10^-5, breaking RSA-2048 in 24 hours is estimated to need about 9.78 × 10^6 physical qubits, roughly 18 times fewer than at 10^-3.',
        when: 'not stated',
        organisation: 'Gheorghiu and Mosca (University of Waterloo / evolutionQ)',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'FIG. 46. RSA-2048 space/time tradeoffs with physical error rate per gate pg = 10−5 . The scale is logarithmic (base 2). Approximately y(16.3987) ≈ 9.78 × 106 physical qubits are required to break the scheme in one day (24 hours).',
        ],
        answers: [
          {
            question: 8,
            choice: '',
            answer:
              'About 9.78 × 10^6 physical qubits to break RSA-2048 in 24 hours at pg = 10^-5, with 2.35 × 10^14 surface code cycles.',
            quotes: [
              'FIG. 46. RSA-2048 space/time tradeoffs with physical error rate per gate pg = 10−5 . The scale is logarithmic (base 2). Approximately y(16.3987) ≈ 9.78 × 106 physical qubits are required to break the scheme in one day (24 hours). The number of T gates in the circuit is 2.41 × 1012 , the corresponding number of logical qubits is 4098, and the total number of surface code cycles is 2.35 × 1014 . The classical security parameter is approximately 112 bits.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Breaking RSA-15360 (256-bit classical security) in 24 hours at pg = 10^-3 is estimated to need about 4.85 × 10^12 physical qubits and 30722 logical qubits.',
        when: 'not stated',
        organisation: 'Gheorghiu and Mosca (University of Waterloo / evolutionQ)',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'FIG. 53. RSA-15360 space/time tradeoffs with physical error rate per gate pg = 10−3 . The scale is logarithmic (base 2). Approximately y(16.3987) ≈ 4.85 × 1012 physical qubits are required to break the scheme in one day (24 hours).',
        ],
        answers: [
          {
            question: 7,
            choice: 'rsa',
            answer: 'RSA-15360, with a classical security parameter of approximately 256 bits.',
            quotes: [
              'FIG. 53. RSA-15360 space/time tradeoffs with physical error rate per gate pg = 10−3 . The scale is logarithmic (base 2). Approximately y(16.3987) ≈ 4.85 × 1012 physical qubits are required to break the scheme in one day (24 hours). The number of T gates in the circuit is 1.01 × 1015 , the corresponding number of logical qubits is 30722, and the total number of surface code cycles is 2.24 × 1017 . The classical security parameter is approximately 256 bits.',
            ],
          },
          {
            question: 8,
            choice: '',
            answer:
              'About 4.85 × 10^12 physical qubits, 30722 logical qubits and 1.01 × 10^15 T gates for RSA-15360 at pg = 10^-3.',
            quotes: [
              'FIG. 53. RSA-15360 space/time tradeoffs with physical error rate per gate pg = 10−3 . The scale is logarithmic (base 2). Approximately y(16.3987) ≈ 4.85 × 1012 physical qubits are required to break the scheme in one day (24 hours). The number of T gates in the circuit is 1.01 × 1015 , the corresponding number of logical qubits is 30722, and the total number of surface code cycles is 2.24 × 1017 . The classical security parameter is approximately 256 bits.',
            ],
          },
          {
            question: 15,
            choice: 'scaling',
            answer:
              'Large RSA keys demand very large machines: about 4.85 × 10^12 physical qubits to break RSA-15360 in a day at pg = 10^-3.',
            quotes: [
              'FIG. 53. RSA-15360 space/time tradeoffs with physical error rate per gate pg = 10−3 . The scale is logarithmic (base 2). Approximately y(16.3987) ≈ 4.85 × 1012 physical qubits are required to break the scheme in one day (24 hours).',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Parallelized Grover search against AES-128 yields a quantum security parameter of 106 at pg = 10^-4, and AES-256 yields 172, so symmetric security degrades only gradually.',
        when: 'not stated',
        organisation: 'Gheorghiu and Mosca (University of Waterloo / evolutionQ)',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Name qs AES-128 106 AES-192 139 AES-256 172 SHA-256 166 SHA3-256 167 Bitcoin’s PoW 75 TABLE I. Quantum security parameter (qs) for the AES family of ciphers, SHA family of hash functions, and Bitcoin, assuming a conservative physical error rate per gate pg = 10−4 .',
        ],
        answers: [
          {
            question: 7,
            choice: 'symmetric-or-hash',
            answer:
              "AES-128, AES-192, AES-256, SHA-256, SHA3-256 and Bitcoin's double SHA-256 proof of work, via parallelized Grover search.",
            quotes: [
              'Name qs AES-128 106 AES-192 139 AES-256 172 SHA-256 166 SHA3-256 167 Bitcoin’s PoW 75 TABLE I. Quantum security parameter (qs) for the AES family of ciphers, SHA family of hash functions, and Bitcoin, assuming a conservative physical error rate per gate pg = 10−4 .',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          "Bitcoin's proof of work, which takes about 2^75 classical hashing operations, has a quantum security parameter of 75 at pg = 10^-4 under parallelized Grover search.",
        when: 'not stated',
        organisation: 'Gheorghiu and Mosca (University of Waterloo / evolutionQ)',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Currently, it takes around 275 classical hashing operations [21] for finding a desired hash pre-image successfully via brute-force search with specialized hardware.',
          'Name qs AES-128 106 AES-192 139 AES-256 172 SHA-256 166 SHA3-256 167 Bitcoin’s PoW 75 TABLE I. Quantum security parameter (qs) for the AES family of ciphers, SHA family of hash functions, and Bitcoin, assuming a conservative physical error rate per gate pg = 10−4 .',
        ],
        answers: [
          {
            question: 7,
            choice: 'symmetric-or-hash',
            answer:
              "Bitcoin's proof-of-work hash H(x) = SHA-256(SHA-256(x)), attacked by Grover search for a hash pre-image.",
            quotes: [
              'In this section we analyze the security of Bitcoin’s [11] proof-of-work protocol, which is based on finding a hash5 pre-image which that starts with a certain number of zeros.',
            ],
          },
        ],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 1,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 4,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 3,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 1,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'China GB/T 42829-2023',
    summary:
      'This is the catalogue record page for China\'s national standard GB/T 42829-2023, "Basic requirements of quantum secure communication applications" (量子保密通信应用基本要求), published 2023-08-06 and in force from 2024-03-01. The page gives only administrative metadata (classification codes, issuing bodies, status) and does not reproduce the standard\'s technical content.',
    date: '2023-08-06',
    topics: [],
    findings: [],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'China GB/T 43692-2024',
    summary:
      'This is the catalogue web page for the Chinese national standard GB/T 43692-2024, titled "Quantum communication terminology and definition", giving its status, dates, classification and issuing bodies. The page does not reproduce the standard\'s text or any technical content.',
    date: '2024-03-15',
    topics: [],
    findings: [],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'China OSCCA GM/T 0108-2021',
    summary:
      "This is a catalogue record on China's national standards platform for the industry standard GM/T 0108-2021, the technical specification for decoy-state BB84 quantum key distribution products. It gives the issuing body, drafting organisation, publication and implementation dates, and lists related QKD standards, but not the text of the standard.",
    date: '2021-10-19',
    topics: [],
    findings: [],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'EO-14413',
    summary:
      'Executive Order 14413 sets out a whole-of-government US strategy to accelerate commercialization and deployment of quantum computing, sensing and networking, including a national effort (QC-ADDS) to deliver a scientific quantum computer to a Department of Energy facility. It also directs supply-chain, workforce, security and international-alignment actions, and calls for study of the national security implications of commercial quantum computers, including post-quantum cryptography migration.',
    date: '2026-06-22',
    topics: ['availability', 'policy'],
    findings: [
      {
        topic: 'policy',
        side: 'general',
        direction: 'progress',
        shown:
          'The order establishes the QC-ADDS Effort to pursue a quantum computer at a scale intended to initiate quantum-enabled scientific discovery, with the intent to deliver at least one to a Department of Energy facility.',
        when: '2026-06-22',
        organisation: 'Executive Office of the President (United States)',
        status: 'roadmap',
        claimSource: 'own work',
        quotes: [
          'There is hereby established the Quantum Computer for Application Development and Discovery Science (QC-ADDS) Effort, which shall be coordinated by the APST.',
          'This national effort shall pursue development of a quantum computer at a scale intended to initiate the era of quantum-enabled scientific discovery, with the intent to deliver at least one such computer to a Department of Energy facility and, to the extent possible, make it available to the scientific community.',
        ],
        answers: [
          {
            question: 6,
            choice: 'roadmap',
            answer:
              'It is a government target: develop and deliver at least one QC-ADDS computer to a Department of Energy facility. Technical specifications are due within 90 days and delivery partnership models within 180 days.',
            quotes: [
              'This national effort shall pursue development of a quantum computer at a scale intended to initiate the era of quantum-enabled scientific discovery, with the intent to deliver at least one such computer to a Department of Energy facility and, to the extent possible, make it available to the scientific community.',
            ],
          },
        ],
      },
      {
        topic: 'policy',
        side: 'general',
        direction: 'progress',
        shown:
          'The order directs an update of the National Quantum Strategy within 180 days to promote commercialization and deployment of QIST and industry partnerships.',
        when: '2026-06-22',
        organisation: 'Executive Office of the President (United States)',
        status: 'roadmap',
        claimSource: 'own work',
        quotes: [
          '(a)  Within 180 days of the date of this order, the Assistant to the President for Science and Technology (APST), in coordination with the Secretary of War, the Secretary of Commerce, the Secretary of Energy, the Director of National Intelligence (DNI), and the Director of the National Science Foundation (NSF), and in consultation with the Co-Chairs of the National Science and Technology Council Subcommittees on Quantum Information Science (SCQIS) and Economic and Security Implications of Quantum Information Science (ESIX), shall update the National Quantum Strategy (Strategy) with policies intended to support the maturing QIST ecosystem, including promoting commercialization and deployment of QIST, supporting the quantum-enabling technology ecosystem, and encouraging partnerships with United States industry.',
        ],
        answers: [
          {
            question: 6,
            choice: 'roadmap',
            answer:
              'It is a roadmap: the updated strategy is due within 180 days of the order, with agency alignment summaries 30 days after its publication.',
            quotes: [
              '(b)  Within 30 days of the date of the publication of the updated Strategy, relevant executive departments and agencies (agencies) shall each submit to the APST and the Director of the Office of Management and Budget (OMB) a summary of steps taken to align their processes, policies, and programs with the Strategy.',
            ],
          },
        ],
      },
      {
        topic: 'availability',
        side: 'general',
        direction: 'progress',
        shown:
          'The Secretary of War must identify at least three next-generation quantum sensor projects within 60 days to field those sensors by September 30, 2028.',
        when: '2026-06-22',
        organisation: 'Department of War (United States)',
        status: 'roadmap',
        claimSource: 'own work',
        quotes: [
          '(a)  Within 60 days of the date of this order, the Secretary of War shall identify at least three next-generation quantum sensor projects to prioritize in order to field these sensors by September 30, 2028.',
        ],
        answers: [
          {
            question: 6,
            choice: 'roadmap',
            answer:
              'It is a roadmap target: at least three quantum sensor projects identified within 60 days, with fielding by September 30, 2028.',
            quotes: [
              '(a)  Within 60 days of the date of this order, the Secretary of War shall identify at least three next-generation quantum sensor projects to prioritize in order to field these sensors by September 30, 2028.',
            ],
          },
        ],
      },
      {
        topic: 'policy',
        side: 'general',
        direction: 'progress',
        shown:
          'Commerce, Energy, NSF and NASA are each directed to develop a 5-year plan for advancing quantum sensing and networking, including quantum networking to enable distributed quantum computing.',
        when: '2026-06-22',
        organisation: 'Executive Office of the President (United States)',
        status: 'roadmap',
        claimSource: 'own work',
        quotes: [
          '(b)  Each of the following heads of relevant agencies shall develop a 5-year plan for advancing quantum sensing and networking as follows: (i)    the Secretary of Commerce shall develop a plan for advancing commercial readiness of quantum sensing, quantum-sensor manufacturing technology, and quantum-network-enhanced timing; (ii)   the Secretary of Energy shall develop a plan for using quantum sensing and imaging to measure and characterize complex systems, and for using quantum networking to enable distributed quantum computing; (iii)  the Director of NSF shall develop a plan for basic science research to identify applications of quantum sensing and networking, develop novel systems-level concepts, and improve QIST manufacturing science; and (iv)   the Administrator of NASA shall develop a plan for developing and extending civilian quantum sensing and networking for space applications.',
        ],
        answers: [
          {
            question: 6,
            choice: 'roadmap',
            answer:
              'It is a roadmap: four agency heads must each develop a 5-year plan, with reports due within 120 days of the order.',
            quotes: ['(ii)  section 5(b) of this order within 120 days of the date of this order.'],
          },
        ],
      },
      {
        topic: 'policy',
        side: 'threat',
        direction: 'progress',
        shown:
          'The DNI and Secretary of War are directed to identify the national security implications of the increasing scale and performance of commercial quantum computers, such as for migration to post-quantum cryptography, reporting within 1 year and annually thereafter.',
        when: '2026-06-22',
        organisation: 'Executive Office of the President (United States)',
        status: 'roadmap',
        claimSource: 'own work',
        quotes: [
          '(f)  The DNI and the Secretary of War, in coordination with the Co-Chairs of the ESIX Subcommittee and in consultation with the Secretary of State, the Secretary of Commerce, and the Secretary of Energy, shall identify the national security implications of the increasing scale and performance of commercial quantum computers, such as the implications for the migration to post-quantum cryptography.',
          '(c)  Reports shall be submitted to the President, through the APST, the APNSA, and the National Cyber Director, regarding the actions directed in section 4(f) of this order within 1 year of the date of this order, and annually thereafter.',
        ],
        answers: [
          {
            question: 6,
            choice: 'roadmap',
            answer:
              'It is a roadmap: an assessment of national security implications, reported within 1 year and annually thereafter.',
            quotes: [
              '(c)  Reports shall be submitted to the President, through the APST, the APNSA, and the National Cyber Director, regarding the actions directed in section 4(f) of this order within 1 year of the date of this order, and annually thereafter.',
            ],
          },
        ],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 5,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'ETSI-GR-QKD-007',
    summary:
      "ETSI GR QKD 007 V1.2.1 is a Group Report from the ETSI Industry Specification Group on Quantum Key Distribution that collects definitions and abbreviations used in QKD documents, to make terminology consistent and reduce confusion. It also explains preferred usage of terms (for example 'key agreement', 'send-and-return', and avoiding 'unconditional security') and describes the entities and channels in a QKD system.",
    date: '2026-01',
    topics: [],
    findings: [],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'ETSI-GS-QKD-002',
    summary:
      'This ETSI Group Specification (first edition) classifies quantum key distribution as a cryptographic primitive, outlines the ISG-QKD work plan toward security certification and infrastructure integration, and describes six point-to-point QKD use cases (offsite backup, enterprise MAN, critical infrastructure SCADA, backbone protection, passive optical access network, long-haul via satellite or aircraft). It leaves the functional characteristics and requirements clauses blank for this edition, pending a scenario workshop and a November 2010 revision.',
    date: '2010-06',
    topics: ['scalability', 'speed', 'stability', 'availability'],
    findings: [
      {
        topic: 'availability',
        side: 'protection',
        direction: 'progress',
        shown:
          'QKD systems were commercially available in 2010 from a handful of small enterprises, each consisting of two units linked by a quantum channel of up to 100 km (optical fiber or free space).',
        when: '2010',
        organisation: 'not named',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'QKD systems are commercially available today - there are a handful of small enterprises producing and selling QKD systems.',
          'All these systems have in common, that they consist of two units, usually for 19" rack mount, connected by a quantum channel of up to 100 km - either optical telecom fiber, or a free space channel through-the-air between two telescopes.',
        ],
        answers: [
          {
            question: 1,
            choice: 'other',
            answer:
              'Commercial QKD systems made of two rack-mount units connected by a quantum channel, either telecom fiber or a free-space link between two telescopes.',
            quotes: [
              'All these systems have in common, that they consist of two units, usually for 19" rack mount, connected by a quantum channel of up to 100 km - either optical telecom fiber, or a free space channel through-the-air between two telescopes.',
            ],
          },
          {
            question: 6,
            choice: 'assessment',
            answer: 'Described as commercially available today.',
            quotes: [
              'QKD systems are commercially available today - there are a handful of small enterprises producing and selling QKD systems.',
            ],
          },
          {
            question: 12,
            choice: '',
            answer: 'The quantum channel spans up to 100 km.',
            quotes: [
              'All these systems have in common, that they consist of two units, usually for 19" rack mount, connected by a quantum channel of up to 100 km - either optical telecom fiber, or a free space channel through-the-air between two telescopes.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'scalability',
        side: 'protection',
        direction: 'limitation',
        shown:
          'QKD quantum links are limited in length, so critical-infrastructure WAN nodes must be spaced within the typical span of a QKD link, and QKD networks rely on trusted repeater nodes.',
        when: 'not stated',
        organisation: 'ETSI ISG-QKD',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'The key distribution shall either be carried out on the link layer, Figure 4, or by using a dedicated trusted repeater type QKD network, Figure 5.',
          'Because of the distance limitations of quantum links, both approaches require that the links between the single WAN network nodes shall not exceed the typical length which can be spanned by a QKD link.',
        ],
        answers: [
          {
            question: 15,
            choice: 'distance',
            answer:
              'Distance limitations of quantum links require that links between WAN nodes not exceed the typical QKD link length, with trusted repeater nodes used in a network.',
            quotes: [
              'Because of the distance limitations of quantum links, both approaches require that the links between the single WAN network nodes shall not exceed the typical length which can be spanned by a QKD link.',
            ],
          },
          {
            question: 17,
            choice: 'other',
            answer: 'ETSI Industry Specification Group QKD.',
            quotes: [
              'This Group Specification (GS) has been produced by ETSI Industry Specification (ISG) Group Quantum Key Distribution (QKD).',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'stability',
        side: 'protection',
        direction: 'limitation',
        shown:
          'Operating a QKD link encryptor for continuous data transfer requires a mechanism providing recalibration sequences, and critical infrastructure needs special precautions for recalibration phases and for outage of single QKD links.',
        when: 'not stated',
        organisation: 'ETSI ISG-QKD',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'If the top level application requires continuous data transfer, the QKD link encryptor requires a mechanism for providing recalibration sequences.',
          'The required high availability of the critical infrastructure requires special precautions to provide recalibration phases of the employed QKD links.',
          'The mandatory high availability of the critical infrastructure requires special precautions to cope with outage of single QKD links due to malfunction, denial of service attack or any other reason.',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'QKD links need recalibration phases and are vulnerable to outage from malfunction or denial-of-service, so redundancy and precautions are required for high availability.',
            quotes: [
              'If the top level application requires continuous data transfer, the QKD link encryptor requires a mechanism for providing recalibration sequences.',
              'The mandatory high availability of the critical infrastructure requires special precautions to cope with outage of single QKD links due to malfunction, denial of service attack or any other reason.',
            ],
          },
          {
            question: 17,
            choice: 'other',
            answer: 'ETSI Industry Specification Group QKD.',
            quotes: [
              'This Group Specification (GS) has been produced by ETSI Industry Specification (ISG) Group Quantum Key Distribution (QKD).',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'scalability',
        side: 'protection',
        direction: 'limitation',
        shown:
          'QKD still depends on a pre-distributed initial secret to authenticate the classical channel before the first quantum keys are available, and QKD alone is not a replacement for classical cryptography but a supplement for specific cryptographic requirements.',
        when: 'not stated',
        organisation: 'ETSI ISG-QKD',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'In QKD, a small fraction of the continuously generated key can be used for information theoretically secure message authentication, but when a link is taken into operation, a pre-distributed initial secret is necessary to authenticate the public channel before the first quantum keys become available.',
          "The common notion 'quantum cryptography' for quantum key distribution is unfortunately misleading and it shall be clearly noted that QKD is not a replacement for 'classical cryptography' but a supplement for specific cryptographic requirements.",
        ],
        answers: [
          {
            question: 15,
            choice: 'dependency',
            answer:
              'A pre-distributed initial secret is needed to authenticate the public channel before QKD keys exist, and QKD only covers the key distribution part of a secure system.',
            quotes: [
              'In QKD, a small fraction of the continuously generated key can be used for information theoretically secure message authentication, but when a link is taken into operation, a pre-distributed initial secret is necessary to authenticate the public channel before the first quantum keys become available.',
            ],
          },
          {
            question: 17,
            choice: 'other',
            answer: 'ETSI Industry Specification Group QKD.',
            quotes: [
              'This Group Specification (GS) has been produced by ETSI Industry Specification (ISG) Group Quantum Key Distribution (QKD).',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'scalability',
        side: 'protection',
        direction: 'limitation',
        shown:
          'Free-space QKD for the long-haul satellite/aircraft use case is susceptible to atmospheric attenuation and refractive-index variation that can make QKD impossible or cut the key rate, the window of opportunity is very small, and geosynchronous satellites are not viable because they would need telescopes with apertures of about 10 meters.',
        when: 'not stated',
        organisation: 'ETSI ISG-QKD',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Free space QKD is susceptible to attenuation by atmospheric conditions, caused by weather and pollution for example.',
          'These phenomena can make QKD entirely impossible at adverse conditions, or significantly reduce the achievable key generation rate.',
          'Geosynchronous or geostationary satellites are not a viable option as their altitude of orbit of between 36 000 km (circular orbit) and 42 000 km (inclined orbit) requires optical telescopes with infeasible apertures of about 10 meters.',
        ],
        answers: [
          {
            question: 12,
            choice: '',
            answer:
              'Low orbiting satellites at about 300 to 800 km altitude are considered; geostationary altitudes of 36 000 to 42 000 km are ruled out.',
            quotes: [
              'Contrary to the cases where communicating parties are either directly connected by QKD links, or are relying on an intermediary network infrastructure for quantum key distribution, we consider here the case of a long-haul connection between remote sites which are served, one after the other, via a free space QKD link by an aircraft or by a low orbiting space satellite (at about 300 to 800 kilometers altitude).',
              'Geosynchronous or geostationary satellites are not a viable option as their altitude of orbit of between 36 000 km (circular orbit) and 42 000 km (inclined orbit) requires optical telescopes with infeasible apertures of about 10 meters.',
            ],
          },
          {
            question: 15,
            choice: 'other',
            answer:
              'Atmospheric attenuation and refractive-index variation can make free-space QKD impossible or reduce the key rate, and geostationary orbits would need telescope apertures of about 10 meters.',
            quotes: [
              'These phenomena can make QKD entirely impossible at adverse conditions, or significantly reduce the achievable key generation rate.',
              'Geosynchronous or geostationary satellites are not a viable option as their altitude of orbit of between 36 000 km (circular orbit) and 42 000 km (inclined orbit) requires optical telescopes with infeasible apertures of about 10 meters.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'speed',
        side: 'protection',
        direction: 'limitation',
        shown:
          'The key refresh rate of a QKD link encryptor is limited by the secret key rate of the QKD link, which depends on the key generation rate of the technology and on the attenuation of the quantum channel; in a passive optical network the entire key generation capacity is shared by all end nodes.',
        when: 'not stated',
        organisation: 'ETSI ISG-QKD',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'The achievable key refresh rate of the link encryptor depends on the secret key rate of the QKD link, which again depends on the typical key generation rate of the QKD technology used as well as on the overall attenuation and other properties of the quantum channel.',
          'The relatively short distances in PON structures allow QKD with high key rates.',
          'This is of importance, as the entire key generation capacity is shared by all end nodes in the PON.',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'Key refresh rate is bounded by the QKD secret key rate, which depends on the technology and channel attenuation, and the key generation capacity in a PON is shared by all end nodes.',
            quotes: [
              'The achievable key refresh rate of the link encryptor depends on the secret key rate of the QKD link, which again depends on the typical key generation rate of the QKD technology used as well as on the overall attenuation and other properties of the quantum channel.',
              'This is of importance, as the entire key generation capacity is shared by all end nodes in the PON.',
            ],
          },
          {
            question: 17,
            choice: 'other',
            answer: 'ETSI Industry Specification Group QKD.',
            quotes: [
              'This Group Specification (GS) has been produced by ETSI Industry Specification (ISG) Group Quantum Key Distribution (QKD).',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'availability',
        side: 'protection',
        direction: 'progress',
        shown:
          'The SECOQC project of the 6th EU Framework Programme built a network combining QKD with universal-2 hashing authentication and either one time pad or AES with frequent key change for payload encryption.',
        when: 'not stated',
        organisation: 'SECOQC project of the 6th Framework Programme of the European Community',
        status: 'demonstrated',
        claimSource:
          'relayed from the SECOQC project of the 6th Framework Programme of the European Community',
        quotes: [
          'The combination of the three listed information theoretically secure cryptographic building blocks in a network for highly secure communication was also one of the major achievements of the SECOQC project of the 6th Framework Programme of the European Community.',
          'The SECOQC network combines QKD with an efficient implementation of universal-2 hashing authentication ([i.22]) and alternatively one time pad or AES with frequent key change for payload encryption.',
        ],
        answers: [
          {
            question: 11,
            choice: 'other',
            answer:
              'The SECOQC network combining QKD, universal-2 hashing authentication and one time pad or AES payload encryption, produced by the SECOQC project.',
            quotes: [
              'The SECOQC network combines QKD with an efficient implementation of universal-2 hashing authentication ([i.22]) and alternatively one time pad or AES with frequent key change for payload encryption.',
            ],
          },
          {
            question: 17,
            choice: 'other',
            answer:
              'SECOQC project of the 6th Framework Programme of the European Community, as relayed by ETSI.',
            quotes: [
              'The combination of the three listed information theoretically secure cryptographic building blocks in a network for highly secure communication was also one of the major achievements of the SECOQC project of the 6th Framework Programme of the European Community.',
            ],
          },
        ],
        technology: 'network',
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 1,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 1,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 1,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 2,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 5,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 5,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
    standard: {
      specifies:
        'It specifies use cases for Quantum Key Distribution systems as building blocks of high-security ICT systems, from which functional and security requirements are to be derived in later editions.',
      version: 'V1.1.1',
      status: 'published',
      quotes: [
        'The Use Cases Document shall provide an overview of possible application scenarios in which Quantum Key Distribution (QKD) systems ([i.1]) can be used as building blocks for high security Information and communication technology (ICT) systems.',
        "This is the first edition of the 'Quantum Key Distribution; Use Cases' Group Specification.",
      ],
    },
  },
  {
    docId: 'ETSI-GS-QKD-003',
    summary:
      'ETSI GS QKD 003 is a 2010 group specification that identifies the components common to QKD systems (photon detectors, photon sources, modulators, CV-QKD optics) and defines parameters and test measurements to characterise them. It is a preparatory step toward standardising component properties and internal interfaces, and includes typical performance figures for InGaAs avalanche photodiode detectors.',
    date: '2010-12',
    topics: ['algorithms', 'qubit-quality', 'speed', 'stability'],
    findings: [
      {
        topic: 'speed',
        side: 'protection',
        direction: 'progress',
        shown:
          'A self-differencing InGaAs APD detector reached 1.25 GHz gating frequency, 10.9 % photon detection probability, 55 ps jitter and 497 MHz maximum count rate (at 1 GHz gating), versus 7.1 MHz gating and 200 kHz maximum count rate for a conventional Geiger-mode InGaAs APD.',
        when: '2007',
        organisation: 'not named',
        status: 'demonstrated',
        claimSource: 'relayed from Appl. Phys. Lett. 91, 041114 (2007)',
        quotes: [
          'Higher gate frequencies may be achieved using techniques to detect weaker avalanches.',
          'The lower avalanche charge reduces the afterpulse probability at high gating frequencies dramatically and to a level that is tolerable for QKD.',
        ],
        answers: [],
        technology: 'qkd',
      },
      {
        topic: 'speed',
        side: 'protection',
        direction: 'limitation',
        shown:
          'Conventional gated InGaAs APDs are limited to a maximum gating frequency of about 10 MHz (with dead time up to 10 µs) to keep afterpulse probability to a few percent, which limits QKD bit rate.',
        when: 'not stated',
        organisation: 'not named',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'One of the main limitations of the InGaAs APD is the low maximum gating frequency of 10 MHz, which has a detrimental effect upon the bit rate of a QKD system.',
          'Even operating at a gating frequency to around 10 MHz, a dead time of up to 10 µs is often required to suppress the total afterpulse probability.',
        ],
        answers: [
          {
            question: 12,
            choice: '',
            answer:
              'Maximum gating frequency of 10 MHz and dead time of up to 10 µs for conventional gated InGaAs APDs.',
            quotes: [
              'One of the main limitations of the InGaAs APD is the low maximum gating frequency of 10 MHz, which has a detrimental effect upon the bit rate of a QKD system.',
              'Even operating at a gating frequency to around 10 MHz, a dead time of up to 10 µs is often required to suppress the total afterpulse probability.',
            ],
          },
          {
            question: 15,
            choice: 'other',
            answer:
              'The low maximum gating frequency of 10 MHz harms QKD bit rate; a dead time of up to 10 µs is often required to suppress afterpulsing.',
            quotes: [
              'One of the main limitations of the InGaAs APD is the low maximum gating frequency of 10 MHz, which has a detrimental effect upon the bit rate of a QKD system.',
              'Even operating at a gating frequency to around 10 MHz, a dead time of up to 10 µs is often required to suppress the total afterpulse probability.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'speed',
        side: 'protection',
        direction: 'progress',
        shown:
          'A one-way weak-laser-pulse decoy-state QKD system used a transmitter repetition rate of 7,143 MHz with a 1 550 nm laser and gated InGaAs APDs to obtain higher secure bit rates than otherwise possible with weak pulses.',
        when: '2007',
        organisation: 'J. F. Dynes et al.',
        status: 'demonstrated',
        claimSource: 'relayed from J. F. Dynes et al, Opt. Express 15, 8465 (2007)',
        quotes: [
          'The system shown uses the decoy pulse protocol to obtain higher secure bit rates than are otherwise possible using weak laser pulses.',
          'In one implementation, the transmitter source is a distributed feedback laser and emits a fixed intensity train of pulses at a repetition rate of 7,143 MHz.',
        ],
        answers: [
          {
            question: 1,
            choice: 'other',
            answer:
              'A one-way weak-laser-pulse QKD system using asymmetric Mach-Zehnder interferometers and the decoy pulse protocol.',
            quotes: [
              'Figure 4.2 shows an example of a QKD system using weak laser pulses as the signal carriers and Asymmetric Mach-Zehnder Interferometers (AMZI) to encode the quantum states, based on the paper by J. F. Dynes et al, Opt. Express 15, 8465 (2007) [i.1].',
            ],
          },
          {
            question: 11,
            choice: 'lab',
            answer:
              'A laboratory-described weak-laser-pulse decoy-state QKD system based on the Dynes et al. paper.',
            quotes: [
              'Figure 4.2 shows an example of a QKD system using weak laser pulses as the signal carriers and Asymmetric Mach-Zehnder Interferometers (AMZI) to encode the quantum states, based on the paper by J. F. Dynes et al, Opt. Express 15, 8465 (2007) [i.1].',
            ],
          },
          {
            question: 12,
            choice: '',
            answer: 'Transmitter repetition rate of 7,143 MHz.',
            quotes: [
              'In one implementation, the transmitter source is a distributed feedback laser and emits a fixed intensity train of pulses at a repetition rate of 7,143 MHz.',
            ],
          },
          {
            question: 17,
            choice: 'academic-group',
            answer: 'J. F. Dynes et al., as cited.',
            quotes: [
              'Figure 4.2 shows an example of a QKD system using weak laser pulses as the signal carriers and Asymmetric Mach-Zehnder Interferometers (AMZI) to encode the quantum states, based on the paper by J. F. Dynes et al, Opt. Express 15, 8465 (2007) [i.1].',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'speed',
        side: 'protection',
        direction: 'progress',
        shown:
          'A coherent-state CV-QKD set-up used a 1 550 nm pulsed laser with 100 ns pulses at a 500 kHz repetition rate, shot-noise-limited homodyne detection, and time and polarization multiplexing of signal and local oscillator in one fibre.',
        when: '2009',
        organisation: 'Fossier et al.',
        status: 'demonstrated',
        claimSource: 'relayed from Fossier et al., New J. Phys. 11 045023 (2009)',
        quotes: [
          'As presented in detail in Fossier et al., New J. Phys. 11 045023 (2009) [i.7], Alice uses a pulsed 1 550 nm telecom laser diode to generate coherent light pulses with a duration of 100 ns and a repetition rate of 500 kHz (see figure 4.5).',
        ],
        answers: [
          {
            question: 1,
            choice: 'other',
            answer: 'A coherent-state continuous-variable QKD set-up with homodyne detection.',
            quotes: [
              'As presented in detail in Fossier et al., New J. Phys. 11 045023 (2009) [i.7], Alice uses a pulsed 1 550 nm telecom laser diode to generate coherent light pulses with a duration of 100 ns and a repetition rate of 500 kHz (see figure 4.5).',
            ],
          },
          {
            question: 11,
            choice: 'lab',
            answer: 'A laboratory CV-QKD implementation by Fossier et al.',
            quotes: [
              'As presented in detail in Fossier et al., New J. Phys. 11 045023 (2009) [i.7], Alice uses a pulsed 1 550 nm telecom laser diode to generate coherent light pulses with a duration of 100 ns and a repetition rate of 500 kHz (see figure 4.5).',
            ],
          },
          {
            question: 12,
            choice: '',
            answer: 'Pulse repetition rate of 500 kHz with 100 ns pulses.',
            quotes: [
              'As presented in detail in Fossier et al., New J. Phys. 11 045023 (2009) [i.7], Alice uses a pulsed 1 550 nm telecom laser diode to generate coherent light pulses with a duration of 100 ns and a repetition rate of 500 kHz (see figure 4.5).',
            ],
          },
          {
            question: 17,
            choice: 'academic-group',
            answer: 'Fossier et al., as cited.',
            quotes: [
              'As presented in detail in Fossier et al., New J. Phys. 11 045023 (2009) [i.7], Alice uses a pulsed 1 550 nm telecom laser diode to generate coherent light pulses with a duration of 100 ns and a repetition rate of 500 kHz (see figure 4.5).',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'qubit-quality',
        side: 'protection',
        direction: 'limitation',
        shown:
          'Real single-photon sources have single-photon efficiency below unity and a finite probability of emitting two or more photons; currently available sources are sub-Poissonian with µ < 1 and g(2)(0) < 1.',
        when: 'not stated',
        organisation: 'not named',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'In practice, however, single photon source have a single photon efficiency less than unity and a finite probability of generating two or more photons.',
          'Currently available single-photon sources are sub-Poissonian sources which have µ < 1 and g(2)(0) < 1.',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'Practical single-photon sources have efficiency below unity and a finite multi-photon probability.',
            quotes: [
              'In practice, however, single photon source have a single photon efficiency less than unity and a finite probability of generating two or more photons.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'qubit-quality',
        side: 'protection',
        direction: 'progress',
        shown:
          'A semiconductor quantum dot photon source shows suppressed correlation coincidence at zero time delay, reducing the rate of photon pairs and enhancing QKD security.',
        when: '2009',
        organisation: 'Intallura et al.',
        status: 'demonstrated',
        claimSource: 'relayed from Intallura et al., J. Opt.: Pure Appl. Opt. 11, 054005 (2009)',
        quotes: [
          'One example is the semiconductor quantum dot based quantum photon source.',
          'Figure 6.7 shows a quantum dot source that has suppressed correlation coincidence at zero time delay.',
          'A reduced rate of photon pairs can enhance the security of QKD.',
        ],
        answers: [
          {
            question: 17,
            choice: 'academic-group',
            answer: 'Intallura et al., as cited.',
            quotes: [
              'Figure 6.7 shows a quantum dot source that has suppressed correlation coincidence at zero time delay.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'qubit-quality',
        side: 'protection',
        direction: 'limitation',
        shown:
          'Semiconductor lasers used as weak sources can deviate severely from Poissonian photon statistics when biased close to the lasing threshold, so statistics must be measured before use in security analysis.',
        when: '2009',
        organisation: 'Dixon et al.',
        status: 'demonstrated',
        claimSource: 'relayed from Dixon et al, Appl. Phys. Lett. 94, 231113 (2009)',
        quotes: [
          'However, photon number statistics shall be examined experimentally before application into security analysis.',
          'For example, semiconductor lasers can severely deviate from the Poissonian statistics when the diode is biased close to its lasing threshold [Dixon et al, Appl. Phys. Lett. 94, 231113 (2009)].',
        ],
        answers: [
          {
            question: 15,
            choice: 'security-weakness',
            answer:
              'Semiconductor lasers can severely deviate from Poissonian statistics near the lasing threshold, undermining security analyses that assume them.',
            quotes: [
              'For example, semiconductor lasers can severely deviate from the Poissonian statistics when the diode is biased close to its lasing threshold [Dixon et al, Appl. Phys. Lett. 94, 231113 (2009)].',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'qubit-quality',
        side: 'protection',
        direction: 'limitation',
        shown:
          'Detectors in QKD are exposed to blinding attacks with bright light; the specification requires monitoring APD photocurrent and halting key acquisition when it is anomalously high.',
        when: 'not stated',
        organisation: 'not named',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'To detect blinding attacks using bright light illumination, the photocurrent flowing through the APD shall be monitored constantly.',
          'A photocurrent with an anomalously high values shall be treated as an indication of a possible detector blinding attack and the system must not be used to acquire secure key until the photocurrent returns to the expected value.',
        ],
        answers: [
          {
            question: 13,
            choice: '',
            answer:
              'Blinding attacks using bright light illumination of the APD are identified as a threat and countered by photocurrent monitoring.',
            quotes: [
              'To detect blinding attacks using bright light illumination, the photocurrent flowing through the APD shall be monitored constantly.',
            ],
          },
          {
            question: 15,
            choice: 'security-weakness',
            answer:
              'Detector blinding by bright light is a security weakness that requires constant photocurrent monitoring.',
            quotes: [
              'A photocurrent with an anomalously high values shall be treated as an indication of a possible detector blinding attack and the system must not be used to acquire secure key until the photocurrent returns to the expected value.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'stability',
        side: 'protection',
        direction: 'limitation',
        shown:
          'Weak-pulse QKD sources must be calibrated for stability, with the worst case used in privacy amplification if the source is unstable, and source stability must be tested continuously for at least 24 hours.',
        when: 'not stated',
        organisation: 'not named',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'In the case that the source is instable, the worst case scenario shall be considered in the privacy amplification process.',
          'Source stability shall be tested continuously at least for a 24-hour period under ambient conditions that are specified by the QKD system.',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'Source instability forces worst-case assumptions in privacy amplification; stability must be tested for at least 24 hours.',
            quotes: [
              'In the case that the source is instable, the worst case scenario shall be considered in the privacy amplification process.',
              'Source stability shall be tested continuously at least for a 24-hour period under ambient conditions that are specified by the QKD system.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'algorithms',
        side: 'protection',
        direction: 'limitation',
        shown:
          'CV-QKD requires intensive data processing (classical error correction and privacy amplification) because Alice and Bob share only correlated, not identical, data, and it must guard against quantum non-demolition attacks.',
        when: 'not stated',
        organisation: 'not named',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Thus, CV QKD requires an intensive data treatment to extract the secret keys from those correlated data.',
          'It is particularly important to keep the symmetry between those to quadratures in order to prevent QND attacks (Quantum Non Demolition) where the eavesdropper, Eve, would not introduce any noise on the quadrature to be measured and would transfer all the noise on the quadrature that is not measured by Alice and Bob.',
        ],
        answers: [
          {
            question: 13,
            choice: '',
            answer:
              'QND attacks are described as a threat to CV-QKD if quadrature symmetry is not kept.',
            quotes: [
              'It is particularly important to keep the symmetry between those to quadratures in order to prevent QND attacks (Quantum Non Demolition) where the eavesdropper, Eve, would not introduce any noise on the quadrature to be measured and would transfer all the noise on the quadrature that is not measured by Alice and Bob.',
            ],
          },
          {
            question: 15,
            choice: 'other',
            answer:
              'CV-QKD needs intensive data treatment to extract keys from correlated data, unlike discrete-variable QKD.',
            quotes: [
              'Thus, CV QKD requires an intensive data treatment to extract the secret keys from those correlated data.',
            ],
          },
        ],
        technology: 'qkd',
      },
    ],
    guidance: [
      {
        issuer: 'ETSI ISG QKD',
        whatToDo:
          'Monitor the APD photocurrent constantly and do not acquire secure key until an anomalously high photocurrent (possible blinding attack) returns to the expected value.',
        deadline: 'not stated',
        quotes: [
          'A photocurrent with an anomalously high values shall be treated as an indication of a possible detector blinding attack and the system must not be used to acquire secure key until the photocurrent returns to the expected value.',
        ],
      },
      {
        issuer: 'ETSI ISG QKD',
        whatToDo:
          'Calibrate the intensity and photon number statistics of each weak laser source and include the photon number splitting attack in privacy amplification.',
        deadline: 'not stated',
        quotes: [
          'The photon number splitting attack must be appropriately included in the privacy amplification process in a QKD session.',
          'To achieve this, the intensity and photon number statistics of each weak laser source shall be carefully calibrated.',
        ],
      },
      {
        issuer: 'ETSI ISG QKD',
        whatToDo:
          'Test source stability continuously for at least 24 hours and use the worst-case intensity bounds in the security analysis.',
        deadline: 'not stated',
        quotes: [
          'Source stability shall be tested continuously at least for a 24-hour period under ambient conditions that are specified by the QKD system.',
          'Source intensity bounds shall be given through this test, and the worst-case scenario shall be considered in the QKD security analysis.',
        ],
      },
      {
        issuer: 'ETSI ISG QKD',
        whatToDo:
          'Keep all qubit states indistinguishable in every degree of freedom except the encoded one to prevent side-channel leakage.',
        deadline: 'not stated',
        quotes: [
          'A QKD light source shall maintain indistinguishability for qubits in all degrees of freedom except that of the encoding.',
          'Indistinguishability is a necessary requirement to prevent information leakage through auxiliary measurements by an eavesdropper.',
        ],
      },
      {
        issuer: 'ETSI ISG QKD',
        whatToDo:
          'Place the encoding optics before the attenuator so the attenuator defends against the large pulse attack, and use a monitor detector against Trojan horse attacks.',
        deadline: 'not stated',
        quotes: [
          'In a QKD system, the encoding optics shall be placed between the laser and the attenuator so that the attenuator can act as a defence against the so-called large pulse attack.',
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 2,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 2,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 3,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 2,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 6,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 3,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 5,
      },
    ],
    standard: {
      specifies:
        'Properties, parameters, operating conditions and test measurements for QKD system components (single-photon detectors, CV-QKD coherent detectors, QKD sources, modulators) and requirements to support later definition of internal interfaces.',
      version: 'V1.1.1',
      status: 'published',
      quotes: [
        'The present document is a preparatory action for the definition of properties of components and internal interfaces of QKD Systems.',
        'For these components, relevant properties must be identified that will subsequently be subject to standardisation.',
      ],
    },
  },
  {
    docId: 'ETSI-GS-QKD-004',
    summary:
      'ETSI GS QKD 004 V2.1.1 specifies an application programming interface between a QKD key manager and applications, defining OPEN_CONNECT, GET_KEY and CLOSE functions, QoS parameters, metadata and five sequence cases covering single-link and network scenarios. It standardises key delivery from the key management layer rather than reporting any quantum hardware or performance results.',
    date: '2020-08',
    topics: [],
    findings: [],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
    standard: {
      specifies:
        'An Application Programming Interface between a QKD key manager and applications, through which the key manager delivers identical sets of QKD-produced keys to applications at the communication end points.',
      version: 'V2.1.1',
      status: 'published',
      quotes: [
        'The present document is intended to specify an Application Programming Interface (API) between a QKD key manager and applications.',
        'The function of a QKD key manager is to manage the secure keys produced by an implementation of a QKD protocol and to deliver the identical set of keys, via this API, to the associated applications at the communication end points.',
      ],
    },
  },
  {
    docId: 'ETSI-GS-QKD-005',
    summary:
      'This ETSI Group Specification defines generic requirements for information-theoretic security proofs of quantum key distribution, covering the probabilistic security statement, device and adversary assumptions, side channels and the classical post-processing protocol. It serves as a reference for security evaluation of practical QKD systems and does not give specific parameters or endorse particular proofs.',
    date: '2010-12',
    topics: ['algorithms'],
    findings: [
      {
        topic: 'algorithms',
        side: 'protection',
        direction: 'limitation',
        shown:
          'The document states that device-independent QKD security proofs cannot cope with more than 3 dB combined channel and detection loss in current implementations.',
        when: '2010-12',
        organisation: 'ETSI QKD ISG',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Note also that these protocols cannot cope with more than 3 dB combined channel and detection loss in current implementations.',
        ],
        answers: [
          {
            question: 15,
            choice: 'distance',
            answer:
              'Device-independent security proofs tolerate no more than 3 dB combined channel and detection loss in current implementations.',
            quotes: [
              'Note also that these protocols cannot cope with more than 3 dB combined channel and detection loss in current implementations.',
            ],
          },
          {
            question: 17,
            choice: 'other',
            answer: 'ETSI Quantum Key Distribution Industry Specification Group.',
            quotes: [
              'This document has been produced and approved by the Quantum Key Distribution (QKD) ETSI Industry Specification Group (ISG) and represents the views of those members who participated in this ISG.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'algorithms',
        side: 'protection',
        direction: 'limitation',
        shown:
          'The document states there is still a big gap between the theory and practice of QKD, because a rigorous proof gives no guarantee if the model of the practical system is incorrect.',
        when: '2010-12',
        organisation: 'ETSI QKD ISG',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Despite significant progress in the field, currently there is still a big gap between the theory and practice of QKD.',
          "One may well have a rigorous security proof of a QKD protocol. But, if one's model of a practical QKD system is incorrect, then there is no guarantee that the QKD system is secure.",
        ],
        answers: [
          {
            question: 15,
            choice: 'security-weakness',
            answer:
              'Security proofs depend on models of the devices; deviations between model and real system, and implementation loopholes, can allow an eavesdropper to break the system.',
            quotes: [
              'Moreover, implementation loopholes may exist in the system that may allow an eavesdropper to break/hack it.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'algorithms',
        side: 'protection',
        direction: 'limitation',
        shown:
          'The document states that the security of the calibration phase and the software layer of QKD systems remain largely unexplored.',
        when: '2010-12',
        organisation: 'ETSI QKD ISG',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          '(At the time of writing, the issues of security in the calibration phase and the software layer remain largely unexplored.)',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'Security in the calibration phase and the software layer remains largely unexplored.',
            quotes: [
              '(At the time of writing, the issues of security in the calibration phase and the software layer remain largely unexplored.)',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'algorithms',
        side: 'protection',
        direction: 'limitation',
        shown:
          'The document states that QKD security is probabilistic, with total failure probability growing as N times epsilon over N runs, so epsilon must be quoted and kept small.',
        when: '2010-12',
        organisation: 'ETSI QKD ISG',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'The final key can be claimed to be completely random and completely private, except with a probability ε.',
          'If during the lifetime of a QKD system, a QKD protocol with a failure probability ε is run N times, then the total failure probability for the combined N runs shall be given by N ε.',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'The key is secure only except with probability epsilon, and the total failure probability over N runs is N times epsilon, so it is not enough that epsilon is small.',
            quotes: [
              'If during the lifetime of a QKD system, a QKD protocol with a failure probability ε is run N times, then the total failure probability for the combined N runs shall be given by N ε.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'algorithms',
        side: 'protection',
        direction: 'limitation',
        shown:
          'The document states that QKD relies on an authenticated classical channel and that without authentication a man-in-the-middle attack lets Eve impersonate both parties.',
        when: '2010-12',
        organisation: 'ETSI QKD ISG',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Authentication is crucial. Without authentication, Bob has no advantage over Eve.',
          'In fact, Eve can simply launch a man-in-the-middle attack by impersonating as Bob to Alice and Alice to Bob by tapping in to both classical and quantum channels.',
        ],
        answers: [
          {
            question: 13,
            choice: '',
            answer:
              'Without authentication Eve can mount a man-in-the-middle attack by impersonating each party to the other.',
            quotes: [
              'In fact, Eve can simply launch a man-in-the-middle attack by impersonating as Bob to Alice and Alice to Bob by tapping in to both classical and quantum channels.',
            ],
          },
          {
            question: 15,
            choice: 'dependency',
            answer:
              'QKD depends on an authenticated classical channel, which in turn requires an initial shared secret for information-theoretic authentication.',
            quotes: [
              'This method requires a shared random secret for the first round of QKD, otherwise the problem of distribution of an initial secret key needs to be solved.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'algorithms',
        side: 'protection',
        direction: 'limitation',
        shown:
          'The document states that finite-size effects must be considered because many key rate formulas assume infinitely many signals, whereas practical QKD uses a finite number.',
        when: '2010-12',
        organisation: 'ETSI QKD ISG',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Many key rate formulas refer to the asymptotic key rate of infinitely many signals.',
          'In practice, any QKD protocol is done with a finite number of signals.',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'Asymptotic key rate formulas do not apply to practical QKD with finitely many signals, so proofs must account for finite size effects such as the block size for privacy amplification.',
            quotes: [
              'It is important to use a security proof and a key rate formula that consider the finite size effects.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'algorithms',
        side: 'protection',
        direction: 'limitation',
        shown:
          'The document states that QKD protocols can abort, for example when the error rate is too high, and that cutting the quantum channel is a denial-of-service attack.',
        when: '2010-12',
        organisation: 'ETSI QKD ISG',
        status: 'assessment',
        claimSource: 'own work',
        quotes: ['Eve can simply cut a quantum channel and perform a denial-of-service attack.'],
        answers: [
          {
            question: 13,
            choice: '',
            answer:
              'Eve can cut the quantum channel and perform a denial-of-service attack, which the document notes can also happen to a classical channel.',
            quotes: [
              'Eve can simply cut a quantum channel and perform a denial-of-service attack.',
              'Note that the same type of attack can also happen to a classical communication channel.',
            ],
          },
        ],
        technology: 'qkd',
      },
    ],
    guidance: [
      {
        issuer: 'ETSI GS QKD 005',
        whatToDo:
          'Authenticate all communication exchanges on the public classical channel by default, including sender, receiver, message text and a time-stamp.',
        deadline: 'not stated',
        quotes: [
          'Unless otherwise instructed, we think Alice and Bob should authenticate everything (including e.g. who the sender and the intended receiver of the message are, the main text of the message, and a time-stamp for a whole message).',
        ],
      },
      {
        issuer: 'ETSI GS QKD 005',
        whatToDo:
          'Quote the parameter epsilon, together with the key length and distance, for any QKD device.',
        deadline: 'not stated',
        quotes: [
          'Any QKD device therefore shall have to quote not only the length of key that it creates in a given time over specified distances, but also the parameter ε associated with this key.',
        ],
      },
      {
        issuer: 'ETSI GS QKD 005',
        whatToDo:
          'Require monitored optical isolators as a minimal security measure on the optical channel of the sending and receiving units.',
        deadline: 'not stated',
        quotes: [
          'As a usual minimal security measure, monitored optical isolators shall be required.',
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 2,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 6,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 1,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 3,
      },
    ],
    standard: {
      specifies:
        'It specifies generic requirements for quantum information-theoretic security proofs of QKD and how they relate to verification of practical implementations.',
      version: 'V1.1.1',
      status: 'published',
      quotes: [
        'The present document shall define the generic requirements for quantum information theoretic security proofs of quantum cryptography.',
        'It shall serve as a reference for the construction of requirements and evaluation criteria for practical security evaluation of quantum key distribution (QKD) systems.',
      ],
    },
  },
  {
    docId: 'ETSI-GS-QKD-008',
    summary:
      'ETSI GS QKD 008 V1.1.1 specifies security requirements for QKD modules, covering the module boundary, roles and authentication, software security, physical and non-invasive-attack protection, SSP management, self-tests and life-cycle assurance. It also gives the required content of a module Security Policy and an informative BB84 example of an Approved security function.',
    date: '2010-12',
    topics: ['availability'],
    findings: [
      {
        topic: 'availability',
        side: 'protection',
        direction: 'limitation',
        shown:
          'The specification states that conformance to its requirements is necessary but not sufficient to ensure a particular QKD module is secure, and that using a validated module does not ensure overall system security.',
        when: '2010-12',
        organisation: 'ETSI QKD Industry Specification Group',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'While the security requirements specified in the present document are intended to maintain the security provided by a QKD module, conformance to them is necessary but not sufficient to ensure that a particular module is secure.',
          'Similarly, the use of a validated QKD module in a computer or telecommunications system is not sufficient to ensure the security of the overall system.',
        ],
        answers: [
          {
            question: 14,
            choice: 'conforms-to-standard',
            answer:
              'Modules are to be validated by a validation authority against the present document; but conformance is stated to be necessary yet not sufficient for security.',
            quotes: [
              'While the security requirements specified in the present document are intended to maintain the security provided by a QKD module, conformance to them is necessary but not sufficient to ensure that a particular module is secure.',
            ],
          },
          {
            question: 15,
            choice: 'other',
            answer:
              'Conformance and validation do not by themselves guarantee module or system security; the operator remains responsible for sufficiency and residual risk.',
            quotes: [
              'Similarly, the use of a validated QKD module in a computer or telecommunications system is not sufficient to ensure the security of the overall system.',
            ],
          },
          {
            question: 17,
            choice: 'other',
            answer:
              'ETSI Quantum Key Distribution Industry Specification Group, composed of operators and vendors.',
            quotes: [
              'The present document has been developed by the ETSI Quantum Key Distribution Industry Specification Group (QKD-ISG) composed of both operators and vendors.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'availability',
        side: 'protection',
        direction: 'progress',
        shown:
          'The specification requires QKD modules to be tested and independently validated in each security area, with the overall validation being the minimum of the area validations.',
        when: '2010-12',
        organisation: 'ETSI QKD Industry Specification Group',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'A QKD module shall be tested against the requirements of each area addressed in this clause.',
          'The QKD module shall be independently validated in each area.',
          'The overall validation will indicate the minimum of the independent validations received in the areas.',
        ],
        answers: [
          {
            question: 14,
            choice: 'validated',
            answer:
              'Modules are tested and independently validated in each area, and the overall validation is the minimum of the independent validations.',
            quotes: [
              'The QKD module shall be independently validated in each area.',
              'The overall validation will indicate the minimum of the independent validations received in the areas.',
            ],
          },
          {
            question: 17,
            choice: 'other',
            answer: 'ETSI QKD Industry Specification Group.',
            quotes: [
              'This Group Specification (GS) has been produced by ETSI Industry Specification Group on Quantum Key Distribution systems (QKD - ISG).',
            ],
          },
        ],
        technology: 'qkd',
      },
    ],
    guidance: [
      {
        issuer: 'ETSI QKD ISG (GS QKD 008)',
        whatToDo:
          'Equip QKD modules with tamper evidence, tamper response and zeroization of all critical security parameters, and protect them against environmental fluctuations in temperature and voltage.',
        deadline: 'not stated',
        quotes: [
          'The principal objective is to detect any possible penetration with high probability, and resulting in the immediate zeroization of all Critical Security Parameters in plain text.',
        ],
      },
      {
        issuer: 'ETSI QKD ISG (GS QKD 008)',
        whatToDo:
          'Require two-factor identity-based authentication for operators, with authentication strength of at most one in 2^27 false acceptance per attempt.',
        deadline: 'not stated',
        quotes: ['The QKD module shall enforce two-factor identity-based authentication.'],
      },
      {
        issuer: 'ETSI QKD ISG (GS QKD 008)',
        whatToDo:
          'Protect module software with an approved integrity technique and perform pre-operational and conditional self-tests, entering an error state on any failure.',
        deadline: 'not stated',
        quotes: [
          'If a QKD module fails a self-test, the module shall enter an error state and shall output an error indicator via the status output interface.',
        ],
      },
      {
        issuer: 'ETSI QKD ISG (GS QKD 008)',
        whatToDo:
          'Protect critical security parameters against timing analysis, simple and differential power analysis and electromagnetic emanation attacks and document the mitigations.',
        deadline: 'not stated',
        quotes: [
          "The QKD module shall protect the module's CSPs against EME. Documentation shall specify the mitigation techniques against applicable EME attacks.",
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 2,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 1,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 2,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 4,
      },
    ],
    standard: {
      specifies:
        'Minimum security requirements for QKD modules used in security systems to protect sensitive information in telecommunication systems, across eleven security aspects.',
      version: 'V1.1.1',
      status: 'published',
      quotes: [
        'The present document specifies the security requirements for QKD modules utilized within security systems to protect sensitive information in telecommunication systems.',
      ],
    },
  },
  {
    docId: 'ETSI-GS-QKD-011',
    summary:
      'This ETSI Group Specification defines measurement procedures for characterizing optical components of weak-laser-pulse QKD systems (one-way Mach-Zehnder implementation), covering transmitter properties such as pulse repetition rate, mean photon number, power stability, Poissonian nature, temporal profile, jitter and spectrum, and single-photon detector properties such as dark counts, after-pulsing, detection efficiency, linearity, polarization dependence, dead and recovery times, jitter and spectral responsivity. It also prescribes how measurement conditions and results shall be reported and how uncertainties are evaluated (GUM-based).',
    date: '2016-05',
    topics: [],
    findings: [],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
    standard: {
      specifies:
        'Specifications and measurement procedures for characterizing optical components (sources/transmitters and single-photon detectors/receivers) used in QKD systems, with emphasis on active components that matter for QKD security.',
      version: 'V1.1.1',
      status: 'published',
      quotes: [
        'The present document gives specifications and procedures for the characterization of optical components for use in QKD systems.',
        'Due to their importance in the security of a QKD system, particular attention is given to active optical components such as optical sources and single photon detectors.',
      ],
    },
  },
  {
    docId: 'ETSI-GS-QKD-012',
    summary:
      'ETSI GS QKD 012 V1.1.1 describes the communication channels of a QKD system (quantum, synchronization, distillation) and the point-to-point fibre deployment architectures (dedicated-link, dedicated-to-quantum, QKD-only multiplexed, fully multiplexed). It also defines the roles of QKD operator, network operator and user, and provides prioritised templates for the network and QKD parameters they must exchange when planning a deployment.',
    date: '2019-02',
    topics: ['scalability', 'stability', 'availability'],
    findings: [
      {
        topic: 'scalability',
        side: 'protection',
        direction: 'limitation',
        shown:
          'Dedicated quantum channel QKD architectures isolate the quantum channel from classical noise but require allocation of dark fibre.',
        when: '2019-02',
        organisation: 'ETSI ISG QKD',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Such architectures have the advantage of providing a good isolation for the QKD channel, against noise induced by the QKD Distillation channel (as well as other external classical channels).',
          'On the other hand, they require to allocate dark fibre in order to deploy the quantum communication channel(s).',
        ],
        answers: [
          {
            question: 11,
            choice: 'other',
            answer:
              'Dedicated-link and dedicated-to-quantum architectures place the quantum channel on dedicated fibre.',
            quotes: [
              'Dedicated quantum channel QKD deployments correspond to architectures where QKD and Synchronization channels are deployed on a dedicated link.',
            ],
          },
          {
            question: 15,
            choice: 'cost',
            answer:
              'Dedicated architectures require allocation of dark fibre for the quantum channel.',
            quotes: [
              'On the other hand, they require to allocate dark fibre in order to deploy the quantum communication channel(s).',
            ],
          },
          {
            question: 17,
            choice: 'other',
            answer: 'ETSI Industry Specification Group QKD.',
            quotes: [
              'This Group Specification (GS) has been produced by ETSI Industry Specification Group (ISG) Group Quantum Key Distribution (QKD).',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'scalability',
        side: 'protection',
        direction: 'limitation',
        shown:
          'Multiplexed QKD architectures reduce the fibre needed but require efficient filtering of noise from classical channels and can add losses from multiplexers and splitters.',
        when: '2019-02',
        organisation: 'ETSI ISG QKD',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Such architectures have the advantage of reducing the physical resources (e.g. optical fibre) required to implement the communication channels.',
          'On the other hand, multiplexed architectures introduce the need to efficiently filter out the noise induced by QKD Distillation or other multiplexed channels.',
          'It can also introduce additional losses due to additional devices in the fibre, e.g. multiplexers, splitters, etc.',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'Multiplexing requires efficient noise filtering and can introduce additional losses from devices such as multiplexers and splitters.',
            quotes: [
              'On the other hand, multiplexed architectures introduce the need to efficiently filter out the noise induced by QKD Distillation or other multiplexed channels.',
              'It can also introduce additional losses due to additional devices in the fibre, e.g. multiplexers, splitters, etc.',
            ],
          },
          {
            question: 17,
            choice: 'other',
            answer: 'ETSI Industry Specification Group QKD.',
            quotes: [
              'This Group Specification (GS) has been produced by ETSI Industry Specification Group (ISG) Group Quantum Key Distribution (QKD).',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'scalability',
        side: 'protection',
        direction: 'progress',
        shown:
          'In a fully multiplexed architecture QKD can be co-deployed with standard WDM communication on the same fibre, at the cost of more demanding Raman-noise filtering against external channels with launch power around 0 dBm or more.',
        when: '2019-02',
        organisation: 'ETSI ISG QKD',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'In this architecture, the optical launch power of external classical channel is not controlled by the QKD operator, and QKD fully multiplexed architecture thus allows co-deployment of QKD and standard WDM communication on the same fibre.',
          'Conversely, the noise control procedures (in particular filtering of noise induced by classical external channels onto QKD channel, due to Raman scattering) are more demanding than in the QKD-only multiplexed architecture as they have to cope with external classical channel launch power around 0 dBm or more.',
        ],
        answers: [
          {
            question: 11,
            choice: 'other',
            answer:
              'Fully multiplexed architecture carries quantum, synchronization, distillation and external classical channels on one link, as in WDM schemes.',
            quotes: [
              'Fully multiplexed architecture stands for the channel allocation depicted in Figure 4, where the three QKD-related communication channels as well as some external channels are multiplexed on a single link (for example different wavelengths in a single strand of optical fibre, as in WDM schemes).',
            ],
          },
          {
            question: 12,
            choice: '',
            answer: 'External classical channel launch power is around 0 dBm or more.',
            quotes: [
              'Conversely, the noise control procedures (in particular filtering of noise induced by classical external channels onto QKD channel, due to Raman scattering) are more demanding than in the QKD-only multiplexed architecture as they have to cope with external classical channel launch power around 0 dBm or more.',
            ],
          },
          {
            question: 15,
            choice: 'other',
            answer:
              'Raman-scattering noise filtering is more demanding than in the QKD-only multiplexed architecture.',
            quotes: [
              'Conversely, the noise control procedures (in particular filtering of noise induced by classical external channels onto QKD channel, due to Raman scattering) are more demanding than in the QKD-only multiplexed architecture as they have to cope with external classical channel launch power around 0 dBm or more.',
            ],
          },
          {
            question: 17,
            choice: 'other',
            answer: 'ETSI Industry Specification Group QKD.',
            quotes: [
              'This Group Specification (GS) has been produced by ETSI Industry Specification Group (ISG) Group Quantum Key Distribution (QKD).',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'scalability',
        side: 'protection',
        direction: 'limitation',
        shown:
          'QKD practicality depends on quantum-channel optical losses and noise, and the link must in general be transparent, containing no amplifier elements.',
        when: '2019-02',
        organisation: 'ETSI ISG QKD',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Quantum channel parameters, in particular optical losses and noise sources (such as optical attenuation, imperfect optical encoding at A, reference frame stability between A and B, imperfect detection at B, external optical signals, etc.), play a crucial role in determining the practicality of distributing secure keys using QKD.',
          'The optical link on which the quantum channel is implemented is in general required to be transparent, i.e. it cannot contain any amplifier elements.',
        ],
        answers: [
          {
            question: 15,
            choice: 'distance',
            answer:
              'Optical losses and noise determine the practicality of QKD, and the quantum link in general cannot contain amplifier elements.',
            quotes: [
              'Quantum channel parameters, in particular optical losses and noise sources (such as optical attenuation, imperfect optical encoding at A, reference frame stability between A and B, imperfect detection at B, external optical signals, etc.), play a crucial role in determining the practicality of distributing secure keys using QKD.',
              'The optical link on which the quantum channel is implemented is in general required to be transparent, i.e. it cannot contain any amplifier elements.',
            ],
          },
          {
            question: 17,
            choice: 'other',
            answer: 'ETSI Industry Specification Group QKD.',
            quotes: [
              'This Group Specification (GS) has been produced by ETSI Industry Specification Group (ISG) Group Quantum Key Distribution (QKD).',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'stability',
        side: 'protection',
        direction: 'limitation',
        shown:
          'If disturbance on the quantum channel is too high, the QKD system assumes an adversary and cannot distil secure keys, and the synchronization channel must have propagation characteristics close to or well correlated with the quantum channel.',
        when: '2019-02',
        organisation: 'ETSI ISG QKD',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'If the disturbance is too high the QKD system assumes the disturbance could be due to an adversary and is unable to distil secure keys.',
          'The Synchronization channel shall be implemented on an optical path whose propagation characteristics (duration, dispersion, polarization drift, etc.) are close to (or well correlated with) the propagation characteristics on the quantum channel.',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              "Secure keys cannot be distilled when quantum-channel disturbance is too high, and synchronization must track the quantum channel's propagation characteristics.",
            quotes: [
              'If the disturbance is too high the QKD system assumes the disturbance could be due to an adversary and is unable to distil secure keys.',
              'The Synchronization channel shall be implemented on an optical path whose propagation characteristics (duration, dispersion, polarization drift, etc.) are close to (or well correlated with) the propagation characteristics on the quantum channel.',
            ],
          },
          {
            question: 17,
            choice: 'other',
            answer: 'ETSI Industry Specification Group QKD.',
            quotes: [
              'This Group Specification (GS) has been produced by ETSI Industry Specification Group (ISG) Group Quantum Key Distribution (QKD).',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'availability',
        side: 'protection',
        direction: 'progress',
        shown:
          "The standard provides prioritised template tables of network parameters (NET_O) and QKD parameters (QKD_O) to be exchanged when planning a QKD deployment over an operator's optical network.",
        when: '2019-02',
        organisation: 'ETSI ISG QKD',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'The list of information (with priority levels) to be exchanged between a QKD Operator (QKD_O) and a Network Operator (NET_O) is specified in tables 2 and 3.',
          'These tables may be used as a standard template for the exchange of information between QKD_O entities and NET_O entities involved in the QKD deployment.',
        ],
        answers: [
          {
            question: 11,
            choice: 'other',
            answer:
              'Information-exchange templates for planning QKD deployment over fibre networks, in a context where QKD_O and USER are one entity.',
            quotes: [
              'These tables may be used as a standard template for the exchange of information between QKD_O entities and NET_O entities involved in the QKD deployment.',
            ],
          },
          {
            question: 17,
            choice: 'other',
            answer: 'ETSI Industry Specification Group QKD.',
            quotes: [
              'This Group Specification (GS) has been produced by ETSI Industry Specification Group (ISG) Group Quantum Key Distribution (QKD).',
            ],
          },
        ],
        technology: 'qkd',
      },
    ],
    guidance: [
      {
        issuer: 'ETSI ISG QKD',
        whatToDo:
          'Network operators shall communicate the priority-3 network parameters (such as channel availability and type, centre wavelength, path length and channel loss) to the QKD operator when a QKD deployment is planned.',
        deadline: 'not stated',
        quotes: [
          '3: information is necessary and shall be communicated.',
          'Necessary information (priority level 3) shall in general remain present.',
        ],
      },
      {
        issuer: 'ETSI ISG QKD',
        whatToDo:
          'QKD operators shall communicate priority-3 QKD parameters (accepted wavelength range, interface type, mean/peak optical power, tolerable noise, size and weight, operating conditions) to the network operator.',
        deadline: 'not stated',
        quotes: [
          '3: information is necessary and shall be communicated.',
          'The list of information (with priority levels) to be exchanged between a QKD Operator (QKD_O) and a Network Operator (NET_O) is specified in tables 2 and 3.',
        ],
      },
      {
        issuer: 'ETSI ISG QKD',
        whatToDo:
          'Deployment and initialization of matched QKD modules should be done in accordance with an approved security policy.',
        deadline: 'not stated',
        quotes: [
          'Deployment and initialization of matched QKD modules should be done in accordance with an approved security policy.',
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 3,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 1,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 5,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 6,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 3,
      },
    ],
    standard: {
      specifies:
        'It specifies the QKD communication channels, fibre-based point-to-point deployment architectures and the information-exchange templates between a QKD operator and a network operator for QKD deployment.',
      version: 'V1.1.1',
      status: 'published',
      quotes: [
        'The present document describes the main communication resources involved in a QKD system and the possible architectures that can be adopted when performing a QKD deployment over an optical network infrastructure.',
        'The information regarding the QKD system parameters and the network parameters to be exchanged (in context1) are listed and prioritized.',
      ],
    },
  },
  {
    docId: 'ETSI-GS-QKD-014',
    summary:
      'ETSI GS QKD 014 V1.1.1 specifies a REST-based key delivery API, using HTTPS and JSON, through which a QKD network supplies cryptographic keys to applications. It is intended to let equipment from different vendors interoperate, and it leaves out how the QKD network generates and relays keys.',
    date: '2019-02',
    topics: ['availability'],
    findings: [
      {
        topic: 'availability',
        side: 'protection',
        direction: 'progress',
        shown:
          'The group specification defines a vendor-neutral REST key delivery API (Get status, Get key, Get key with key IDs) so QKD networks, equipment and applications from different vendors can interoperate.',
        when: '2019-02',
        organisation: 'ETSI Industry Specification Group QKD',
        status: 'other',
        claimSource: 'own work',
        quotes: [
          'In order to ensure the interoperability of QKD networks, QKD equipment, and applications from different vendors, a specification for a key delivery API from QKD networks to applications is important.',
          'The present document specifies a communication protocol and data format for a quantum key distribution (QKD) network to supply cryptographic keys to an application.',
        ],
        answers: [
          {
            question: 14,
            choice: 'conforms-to-standard',
            answer:
              'The document is an ETSI Industry Specification Group group specification defining the key delivery API, to enable interoperability.',
            quotes: [
              'It is intended to allow interoperability of equipment from different vendors.',
            ],
          },
          {
            question: 17,
            choice: 'other',
            answer:
              'The ETSI Industry Specification Group Quantum Key Distribution produced and approved the document.',
            quotes: [
              'This Group Specification (GS) has been produced by ETSI Industry Specification Group (ISG) Quantum Key Distribution (QKD).',
            ],
          },
        ],
        technology: 'qkd',
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 1,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 1,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
    standard: {
      specifies:
        "A communication protocol and data format (REST API over HTTPS with JSON) for a QKD network's key management entities to deliver keys with key IDs to secure application entities.",
      version: 'V1.1.1',
      status: 'published',
      quotes: [
        'The present document specifies a communication protocol and data format for a quantum key distribution (QKD) network to supply cryptographic keys to an application.',
        'It is intended to allow interoperability of equipment from different vendors.',
      ],
    },
  },
  {
    docId: 'ETSI-GS-QKD-015',
    summary:
      'ETSI GS QKD 015 V2.1.1 specifies a vendor-agnostic YANG information model and workflows for the control interface between an SDN-enabled QKD node (SD-QKD node) and an SDN controller, covering node capabilities, QKD interfaces, key association links, applications and notifications. It also notes that quantum signals cannot be amplified or regenerated without quantum repeaters, so trusted repeaters are needed to extend reach.',
    date: '2022-04',
    topics: ['scalability', 'availability'],
    findings: [
      {
        topic: 'scalability',
        side: 'protection',
        direction: 'limitation',
        shown:
          'The document states that quantum transmission cannot be amplified or regenerated without quantum repeaters, which are not feasible with current technology, so QKD reach is limited and trusted repeaters are needed to increase distance.',
        when: '2022-04',
        organisation: 'ETSI ISG QKD',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'On the other hand, the quantum transmission can be neither amplified nor regenerated - at least without quantum repeaters, which are not feasible with current technology - implying a limited reach for quantum communications and the need to resort to trusted repeaters to increase the distance.',
        ],
        answers: [
          {
            question: 15,
            choice: 'distance',
            answer:
              'Quantum signals cannot be amplified or regenerated, as quantum repeaters are not feasible with current technology, which limits reach and requires trusted repeaters to extend distance.',
            quotes: [
              'On the other hand, the quantum transmission can be neither amplified nor regenerated - at least without quantum repeaters, which are not feasible with current technology - implying a limited reach for quantum communications and the need to resort to trusted repeaters to increase the distance.',
            ],
          },
          {
            question: 17,
            choice: 'other',
            answer: 'ETSI Industry Specification Group Quantum Key Distribution (QKD).',
            quotes: [
              'This Group Specification (GS) has been produced by ETSI Industry Specification Group (ISG) Quantum Key Distribution (QKD).',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'scalability',
        side: 'protection',
        direction: 'limitation',
        shown:
          'Virtual (multi-hop) QKD links depend on key relay through trusted SD-QKD nodes, because no direct quantum channel connects the endpoints.',
        when: '2022-04',
        organisation: 'ETSI ISG QKD',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'These links associations can be of two different types: direct (also called physical), if there is a direct quantum channel through which keys are generated, i.e. a physical QKD link connecting the pair of QKD modules, or virtual if keys are forwarded (key relay) through several SD-QKD -trusted- nodes to form an end-to-end key association.',
        ],
        answers: [
          {
            question: 15,
            choice: 'dependency',
            answer:
              'Virtual key associations rely on trusted SD-QKD nodes that relay keys hop by hop when no direct quantum channel connects the endpoints.',
            quotes: [
              'These links associations can be of two different types: direct (also called physical), if there is a direct quantum channel through which keys are generated, i.e. a physical QKD link connecting the pair of QKD modules, or virtual if keys are forwarded (key relay) through several SD-QKD -trusted- nodes to form an end-to-end key association.',
            ],
          },
          {
            question: 17,
            choice: 'other',
            answer: 'ETSI Industry Specification Group Quantum Key Distribution (QKD).',
            quotes: [
              'This Group Specification (GS) has been produced by ETSI Industry Specification Group (ISG) Quantum Key Distribution (QKD).',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'availability',
        side: 'protection',
        direction: 'limitation',
        shown:
          'Interoperability between QKD modules from different vendors or technologies is currently not possible, so the model must specify technology, vendor and model, since mixed modules lead to inoperative links with no key generation.',
        when: '2022-04',
        organisation: 'ETSI ISG QKD',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Due to interoperability issues, the current version of the model shall specify the QKD technology implemented by the device and the vendor and model, as mix-matching different QKD modules in the current state of development will lead to inoperative links with no key generation.',
        ],
        answers: [
          {
            question: 15,
            choice: 'dependency',
            answer:
              'Mixing different QKD modules in the current state of development leads to inoperative links with no key generation, so the model must specify technology, vendor and model.',
            quotes: [
              'Due to interoperability issues, the current version of the model shall specify the QKD technology implemented by the device and the vendor and model, as mix-matching different QKD modules in the current state of development will lead to inoperative links with no key generation.',
            ],
          },
          {
            question: 17,
            choice: 'other',
            answer: 'ETSI Industry Specification Group Quantum Key Distribution (QKD).',
            quotes: [
              'This Group Specification (GS) has been produced by ETSI Industry Specification Group (ISG) Quantum Key Distribution (QKD).',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'availability',
        side: 'protection',
        direction: 'limitation',
        shown:
          'Integrating existing QKD systems into communications networks is described as complex, with new systems manually installed, usually over an exclusive dark fibre forming a fixed link.',
        when: '2022-04',
        organisation: 'ETSI ISG QKD',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'The integration of existing QKD systems in communications networks is currently a complex task.',
          'New QKD systems require to be manually installed, usually over an exclusive dark fibre connecting two sites and thus forming a fixed QKD link.',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'Integrating QKD systems into networks is currently complex, with manual installation usually over exclusive dark fibre forming a fixed link.',
            quotes: [
              'The integration of existing QKD systems in communications networks is currently a complex task.',
              'New QKD systems require to be manually installed, usually over an exclusive dark fibre connecting two sites and thus forming a fixed QKD link.',
            ],
          },
          {
            question: 17,
            choice: 'other',
            answer: 'ETSI Industry Specification Group Quantum Key Distribution (QKD).',
            quotes: [
              'This Group Specification (GS) has been produced by ETSI Industry Specification Group (ISG) Quantum Key Distribution (QKD).',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'availability',
        side: 'protection',
        direction: 'progress',
        shown:
          'The document defines a vendor-agnostic YANG abstraction layer so an SDN controller can manage QKD systems and QKD-derived key delivery together with the classical network.',
        when: '2022-04',
        organisation: 'ETSI ISG QKD',
        status: 'other',
        claimSource: 'own work',
        quotes: [
          'The information model is agnostic from the vendor and the implementation, permitting to control any type of QKD systems whilst also enabling the centralized SDN controller to build an end-to-end view of the network for managing and optimizing the transmission of quantum signals and also to deliver the QKD-derived keys.',
        ],
        answers: [
          {
            question: 17,
            choice: 'other',
            answer: 'ETSI Industry Specification Group Quantum Key Distribution (QKD).',
            quotes: [
              'This Group Specification (GS) has been produced by ETSI Industry Specification Group (ISG) Quantum Key Distribution (QKD).',
            ],
          },
        ],
        technology: 'qkd',
      },
    ],
    guidance: [
      {
        issuer: 'ETSI ISG QKD',
        whatToDo:
          'Authenticate a new QKD system or secure location with standard security procedures (e.g. a trusted identity or short-lived pre-shared secret) at installation, then use QKD-derived keys for further authentication and encryption.',
        deadline: 'not stated',
        quotes: [
          'The process of installing new QKD systems, regardless of having an SDN management layer or not, requires some initial steps to be taken for authenticating and have initial security schemes guaranteeing that the introduction of the new systems does not break the security (e.g. a trusted identity, pre-shared secret key, and used for a short period and just during installation).',
          'Once a first authentication has been performed, QKD-derived keys can be used for further authentication and encryption.',
        ],
      },
      {
        issuer: 'ETSI ISG QKD',
        whatToDo:
          'Keep QKD-derived keys within the SD-QKD node security perimeter and export only minimal information to the SDN controller.',
        deadline: 'not stated',
        quotes: [
          'The information exported to the SDN controller should be kept minimal but sufficient to allow analysis and optimization of the deployed links and applications.',
          'In contrast, other crucial information (e.g. the QKD-derived keys) shall be kept within the SD-QKD node security perimeter.',
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 4,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 5,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 2,
      },
    ],
    standard: {
      specifies:
        'A YANG information model and workflows for managing QKD systems through an SDN controller, including resource discovery, capability dissemination and configuration of QKD interfaces, key association links and applications.',
      version: 'V2.1.1',
      status: 'published',
      quotes: [
        'The present document provides a definition of management interfaces for the integration of QKD in disaggregated network control plane architectures, in particular with Software-Defined Networking (SDN).',
        'It defines abstraction models and workflows between an SDN-enabled QKD node and the SDN controller, including resource discovery, capabilities dissemination and system configuration operations.',
      ],
    },
  },
  {
    docId: 'ETSI-GS-QKD-016-V2',
    summary:
      'ETSI GS QKD 016 V2.1.1 specifies a Common Criteria (CC:2022 Rev.1) Protection Profile for the security evaluation of a pair of prepare-and-measure QKD modules, covering threats, security objectives and functional requirements from the physical implementation through to output of final secret keys. It adds optional packages for trusted user interfaces, local authentication, TOE self-protection and post-delivery personalization, and requires EAL4 augmented with AVA_VAN.5 and ALC_DVS.2.',
    date: '2024-01',
    topics: ['error-correction', 'qubit-quality', 'availability', 'policy'],
    findings: [
      {
        topic: 'policy',
        side: 'protection',
        direction: 'progress',
        shown:
          'ETSI QKD ISG published Protection Profile V2.1.1 for Common Criteria evaluation of prepare-and-measure QKD module pairs, requiring EAL4 augmented with AVA_VAN.5 and ALC_DVS.2 (resistance to attackers with high attack potential).',
        when: '2024-01',
        organisation: 'ETSI ISG QKD',
        status: 'other',
        claimSource: 'own work',
        quotes: [
          'The present document specifies a Protection Profile (PP) for the security evaluation of pairs of Quantum Key Distribution (QKD) modules under the Common Criteria for Information Technology Security Evaluation (CC:2022 Revision 1).',
          'The minimum assurance level for this PP is EAL4 augmented with AVA_VAN.5 and ALC_DVS.2.',
        ],
        answers: [
          {
            question: 6,
            choice: 'assessment',
            answer: 'It is a specification of requirements for evaluation, not a demonstration.',
            quotes: [
              'The present document specifies a Protection Profile (PP) for the security evaluation of pairs of Quantum Key Distribution (QKD) modules under the Common Criteria for Information Technology Security Evaluation (CC:2022 Revision 1).',
            ],
          },
          {
            question: 17,
            choice: 'other',
            answer: 'ETSI Industry Specification Group QKD.',
            quotes: [
              'This Group Specification (GS) has been produced by ETSI Industry Specification Group (ISG) Quantum Key Distribution (QKD).',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'availability',
        side: 'protection',
        direction: 'limitation',
        shown:
          'The PP requires the authenticated classical channel to be authenticated using a pre-shared QAK; if no new QAK is available at the end of a QKD transaction, the TOE enters Failure state and denies key distribution, and the base PP delivers the initial QAK pre-provisioned by the manufacturer.',
        when: '2024-01',
        organisation: 'ETSI ISG QKD',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'If no new QAK is available at the end of a QKD transaction, the TSF denies any further access to the key distribution services and sets the operational state to Failure state.',
          'The QKD authentication keys have to be available to the QKD modules before any communication using the QKD link can be established.',
        ],
        answers: [
          {
            question: 15,
            choice: 'dependency',
            answer:
              'QKD security depends on an authenticated classical channel based on a shared secret (QAK) that must be pre-installed and continually replenished; exhaustion leads to Failure state.',
            quotes: [
              'The authentication is required to ensure the proper functionality of the prepare and measure QKD protocol.',
              'If no new QAK is available at the end of a QKD transaction, the TSF denies any further access to the key distribution services and sets the operational state to Failure state.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'error-correction',
        side: 'protection',
        direction: 'progress',
        shown:
          'The PP requires a formally composed security proof for the QKD protocol, bounding the joint probability that the protocol does not abort and the key is not confidential, shared and random, via a stated security parameter threshold, with post-processing (error correction, privacy amplification) specified in the Security Target.',
        when: '2024-01',
        organisation: 'ETSI ISG QKD',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'FCS_QKD.1 requires that there is a valid security proof for the QKD protocol.',
          'This proof shall formally establish an upper bound for the joint probability that the QKD protocol does not abort and at least one of the properties "confidential", "shared", "random" cannot be assured, for all relevant attackers.',
        ],
        answers: [
          {
            question: 14,
            choice: 'conforms-to-standard',
            answer: 'The security proof must be approved by the responsible certification body.',
            quotes: ['The security proof shall be approved by the responsible certification body.'],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'qubit-quality',
        side: 'protection',
        direction: 'limitation',
        shown:
          'The PP treats side-channels and active probing via the QKD link as threats: the TOE must suppress timing/signal-strength/quantum-state leakage, detect active probing, and enter Failure or End of Life state when probing is detected.',
        when: '2024-01',
        organisation: 'ETSI ISG QKD',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'An attacker observes emanations, including signals on intended interfaces, or injects probe signals through accessible interfaces of the TOE, or applies other non-destructive inspection methods (e.g. X-ray or radar imaging) in order to obtain intelligence concerning the internal state of the TSF suitable to compromise the confidentiality of the QKD key.',
          'The TSF supresses or detects signals on the QKD link, which are suitable to probe internal states of the TSF.',
        ],
        answers: [
          {
            question: 13,
            choice: '',
            answer:
              'The PP models eavesdropping, manipulation, active probing and side-channel observation of the QKD link as threats (T.QKDEave, T.QKDMani, T.Observe), without reporting an actual demonstrated attack.',
            quotes: [
              'An attacker can eavesdrop on the communication sent through the QKD link in order to compromise the confidentiality of the QKD key.',
              'An attacker generates or manipulates data on the QKD link in order to compromise the confidentiality of the QKD key.',
            ],
          },
          {
            question: 15,
            choice: 'security-weakness',
            answer:
              'Implementation imperfections and limits of the security-proof model must be assessed in vulnerability analysis at high attack potential.',
            quotes: [
              'The evaluation of Class AVA shall determine whether and how any limitations of the model underlying the security proof, or any imperfections of its implementation impact the claimed properties of the confidential, shared, random bit strings.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'availability',
        side: 'protection',
        direction: 'limitation',
        shown:
          'The PP requires a physical or hybrid physical random number generator (FCS_RNG.1) evaluated by a recognized methodology, with guidance pointing to AIS 31 class PTG.3 and NIST SP 800-90B; the quality of random numbers is stated as essential to QKD security claims.',
        when: '2024-01',
        organisation: 'ETSI ISG QKD',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'The quality of the random numbers produced by the random number generator FCS_RNG.1 is essential for the security claims of FCS_QKD.1.',
          'The evaluation of the random number generator shall follow a recognized methodology, e.g. AIS 31 [i.3].',
        ],
        answers: [
          {
            question: 14,
            choice: 'conforms-to-standard',
            answer:
              'RNG evaluation follows a recognized methodology such as AIS 31 (class PTG.3) or NIST SP 800-90B entropy source requirements.',
            quotes: [
              'These documents describe predefined classes of random number generators (see [i.3]). The Class PTG.3 is appropriate for the TOE of this PP.',
            ],
          },
          {
            question: 15,
            choice: 'dependency',
            answer:
              'RNG quality is a dependency of the QKD security proof; the proofs assume ideal or well-characterised randomness.',
            quotes: [
              'The quality of the random numbers produced by the random number generator FCS_RNG.1 is essential for the security claims of FCS_QKD.1.',
            ],
          },
        ],
        technology: 'qrng',
      },
    ],
    guidance: [
      {
        issuer: 'ETSI ISG QKD (Protection Profile)',
        whatToDo:
          'Developers and ST authors should contact their Certification Body before and during development to agree a common interpretation of the PP and the Security Target.',
        deadline: 'not stated',
        quotes: [
          'The developers and ST authors are advised to contact their Certification Body (CB) before and during development to establish a common interpretation.',
        ],
      },
      {
        issuer: 'ETSI ISG QKD (Protection Profile)',
        whatToDo:
          'Operate the TOE inside an access-controlled area designed against attackers with high attack potential, and remove it from operation (treating keys as compromised) if unauthorized access cannot be excluded.',
        deadline: 'not stated',
        quotes: [
          'If access to the TOE by unauthorized personnel cannot be excluded, the TOE shall be removed from operation and all QKD keys created since it was last assured to have been continuously inaccessible to unauthorized personnel shall be considered as compromised.',
        ],
      },
      {
        issuer: 'ETSI ISG QKD (Protection Profile)',
        whatToDo:
          'Change the credentials of any pre-defined accounts before commencing operational use of the TOE.',
        deadline: 'not stated',
        quotes: [
          'The user shall change the credentials of any pre-defined accounts before commencing operational use of the TOE.',
        ],
      },
      {
        issuer: 'ETSI ISG QKD (Protection Profile)',
        whatToDo:
          'ST authors should choose a random number generator as close as possible to an ideal source and compatible with the security proof, consulting the responsible certification body.',
        deadline: 'not stated',
        quotes: [
          'ST authors shall choose the random number generator as close as possible to an ideal source and compatible with the assumed sources of randomness in the security proof relevant for FCS_QKD.1.',
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 1,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 1,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 2,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 3,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 1,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 4,
      },
    ],
    standard: {
      specifies:
        'A Common Criteria Protection Profile defining security problem, objectives and functional/assurance requirements for evaluating a pair of prepare-and-measure QKD modules operating over a point-to-point QKD link.',
      version: 'V2.1.1',
      status: 'published',
      quotes: [
        'The present document specifies a Protection Profile (PP) for the security evaluation of pairs of Quantum Key Distribution (QKD) modules under the Common Criteria for Information Technology Security Evaluation (CC:2022 Revision 1).',
        'The PP specifies high-level requirements for the physical implementation through to the output of final secret keys.',
      ],
    },
  },
  {
    docId: 'ETSI-GS-QKD-018',
    summary:
      'ETSI GS QKD 018 V1.1.1 defines the orchestration interface between an SDN orchestrator and the SDN controller of a QKD network, with a vendor-agnostic YANG information model for topology discovery, status and inventory monitoring, end-to-end QKD service provisioning with path calculation, and notifications. It also gives workflows for multi-domain provisioning across a QKD network and an optical transport network, security considerations, and protocol options (NETCONF, RESTCONF).',
    date: '2022-04',
    topics: [],
    findings: [],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
    standard: {
      specifies:
        'An orchestration interface (abstract information models and workflows, expressed in YANG) between an SDN orchestrator and the SDN controller of a QKD network, covering resource, configuration and performance management, service provisioning, notifications and multi-domain QKD networks.',
      version: 'V1.1.1',
      status: 'published',
      quotes: [
        'The present document provides a definition of an orchestration interface between an SDN orchestrator and an SDN controller of a QKD network.',
        'This orchestration interface defines the abstract information models and workflows for QKD network resource management, configuration management, performance management, service provisioning, notifications and management of multi-domain QKD networks.',
      ],
    },
  },
  {
    docId: 'Entanglement-based-secure-quantum-cryptography-over-1-120-ki',
    summary:
      'The paper reports entanglement-based quantum key distribution between two ground stations 1,120 km apart, using entangled photon pairs sent from the Micius satellite, at a finite secret-key rate of 0.12 bits per second without trusted relays. A high-efficiency telescope and follow-up optics improved the link efficiency, and the ground receivers were designed for fair sampling and immunity to known side channels.',
    date: '2020-06-15',
    topics: ['scalability', 'qubit-quality', 'stability'],
    findings: [
      {
        topic: 'scalability',
        side: 'protection',
        direction: 'progress',
        shown:
          'Entanglement-based QKD was achieved between two ground stations 1,120 km apart at a finite secret-key rate of 0.12 bits per second, without trusted relays, increasing the secure ground distance tenfold.',
        when: '2020',
        organisation: 'University of Science and Technology of China (Pan Jian-Wei group)',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'Here we demonstrate entanglement-based QKD between two ground stations separated by 1,120 kilometres at a finite secret-key rate of 0.12 bits per second, without the need for trusted relays.',
          'Our method not only increases the secure distance on the ground tenfold but also increases the practical security of QKD to an unprecedented level.',
        ],
        answers: [
          {
            question: 1,
            choice: 'network-link',
            answer:
              'Entanglement-based QKD between two ground observatories (Delingha and Nanshan) using entangled photon pairs distributed by the Micius satellite via two bidirectional downlinks.',
            quotes: [
              'Entangled photon pairs were distributed via two bidirectional downlinks from the Micius satellite to two ground observatories in Delingha and Nanshan in China.',
            ],
          },
          {
            question: 6,
            choice: 'demonstrated',
            answer: 'Demonstrated experimentally between two ground stations over 1,120 km.',
            quotes: [
              'Here we demonstrate entanglement-based QKD between two ground stations separated by 1,120 kilometres at a finite secret-key rate of 0.12 bits per second, without the need for trusted relays.',
            ],
          },
          {
            question: 12,
            choice: '',
            answer:
              '1,120 km between ground stations at a finite secret-key rate of 0.12 bits per second.',
            quotes: [
              'Here we demonstrate entanglement-based QKD between two ground stations separated by 1,120 kilometres at a finite secret-key rate of 0.12 bits per second, without the need for trusted relays.',
            ],
          },
          {
            question: 17,
            choice: 'academic-group',
            answer:
              'The authors, from University of Science and Technology of China and affiliated institutes.',
            quotes: [
              'Here we demonstrate entanglement-based QKD between two ground stations separated by 1,120 kilometres at a finite secret-key rate of 0.12 bits per second, without the need for trusted relays.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'qubit-quality',
        side: 'protection',
        direction: 'progress',
        shown:
          "Improved satellite-to-ground link efficiency (about 3 dB average gain in collection efficiency over the earlier work) cut the QBER to 4.5%, below the roughly 6.0% needed for a positive finite-key secret key, whereas the earlier work's 8.1% was insufficient.",
        when: '2018-09 to 2019-04',
        organisation: 'University of Science and Technology of China (Pan Jian-Wei group)',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'The development of a high-efficiency telescope and follow-up optics crucially improved the link efficiency.',
          'After improving the link efficiency with high-efficiency telescopes and follow-up optics, on average, the current work shows a 3-dB enhancement in the collection efficiency over that of ref. 23 .',
          'For the 3,100 s of data collected in our experiment, a QBER of below about 6.0% is required to produce a positive key.',
          'The previous work 23 demonstrated a QBER of 8.1%, which is not sufficient to generate a secret key.',
          'In this work, a QBER of 4.5% and a secret key rate of 0.12 bits per second are demonstrated over 1,120 km.',
        ],
        answers: [
          {
            question: 12,
            choice: '',
            answer:
              'A QBER of 4.5% and a secret key rate of 0.12 bits per second were achieved over 1,120 km.',
            quotes: [
              'In this work, a QBER of 4.5% and a secret key rate of 0.12 bits per second are demonstrated over 1,120 km.',
              'After improving the link efficiency with high-efficiency telescopes and follow-up optics, on average, the current work shows a 3-dB enhancement in the collection efficiency over that of ref. 23 .',
            ],
          },
          {
            question: 15,
            choice: 'error-rates',
            answer:
              "The previous experiment's QBER of 8.1% exceeded the roughly 6.0% needed for a positive finite-key rate, so it could not generate a secret key.",
            quotes: [
              'For the 3,100 s of data collected in our experiment, a QBER of below about 6.0% is required to produce a positive key.',
              'The previous work 23 demonstrated a QBER of 8.1%, which is not sufficient to generate a secret key.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'stability',
        side: 'protection',
        direction: 'progress',
        shown:
          'Stable and high satellite-to-Delingha collection efficiencies were observed over multiple orbits under good weather between October 2018 and April 2019, while efficiencies varied from day to day with weather conditions.',
        when: '2018-10 to 2019-04',
        organisation: 'University of Science and Technology of China (Pan Jian-Wei group)',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'Stable and high collection efficiencies were observed during the period of October 2018 to April 2019.',
          'Here the change of link efficiencies on different days was caused by the weather conditions.',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer: 'Link efficiency changed from day to day because of weather conditions.',
            quotes: [
              'Here the change of link efficiencies on different days was caused by the weather conditions.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'qubit-quality',
        side: 'protection',
        direction: 'progress',
        shown:
          'The ground receivers were designed to guarantee fair sampling and immunity to all known side channels, with monitoring against detector blinding attacks, so the generated keys are secure for realistic devices.',
        when: '2020',
        organisation: 'University of Science and Technology of China (Pan Jian-Wei group)',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'The generated keys are secure for realistic devices, because our ground receivers were carefully designed to guarantee fair sampling and immunity to all known side channels 24 , 25 .',
        ],
        answers: [
          {
            question: 13,
            choice: '',
            answer:
              'The receivers were built with countermeasures and a blinding-attack monitoring circuit against known quantum attacks, so the keys are claimed immune to all known side channels.',
            quotes: [
              'The generated keys are secure for realistic devices, because our ground receivers were carefully designed to guarantee fair sampling and immunity to all known side channels 24 , 25 .',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'scalability',
        side: 'protection',
        direction: 'limitation',
        shown:
          'Before this work, real-world QKD between physically separated ground users reached only about 100 km; trusted relays extend range but pose security risks, quantum repeaters are still immature, and satellite entanglement distribution had not been efficient enough to support QKD.',
        when: 'not stated',
        organisation: 'not named',
        status: 'assessment',
        claimSource: 'relayed from prior literature cited in the document',
        quotes: [
          'However, real-world QKD-based cryptography targets physically separated users on the Earth, for which the maximum distance has been about 100 kilometres 11 , 12 .',
          'However, relays pose security risks, which can be avoided by using entanglement-based QKD, which has inherent source-independent security 19 , 20 .',
          'Long-distance entanglement distribution can be realized using quantum repeaters 21 , but the related technology is still immature for practical implementations 22 .',
          'The obvious alternative for extending the range of quantum communication without compromising its security is satellite-based QKD, but so far satellite-based entanglement distribution has not been efficient 23 enough to support QKD.',
        ],
        answers: [
          {
            question: 15,
            choice: 'distance',
            answer:
              'Ground QKD was limited to about 100 km; trusted relays pose security risks and quantum repeaters are still immature for practical implementations.',
            quotes: [
              'However, real-world QKD-based cryptography targets physically separated users on the Earth, for which the maximum distance has been about 100 kilometres 11 , 12 .',
              'However, relays pose security risks, which can be avoided by using entanglement-based QKD, which has inherent source-independent security 19 , 20 .',
              'Long-distance entanglement distribution can be realized using quantum repeaters 21 , but the related technology is still immature for practical implementations 22 .',
            ],
          },
        ],
        technology: 'qkd',
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 1,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 1,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 2,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 1,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 3,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 1,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'Factoring-using-2n-2-qubits-with-Toffoli-based-modular-multi',
    summary:
      "The paper presents an implementation of Shor's factoring algorithm using 2n+2 qubits with a purely Toffoli-based modular multiplication circuit and a new in-place constant adder that borrows only dirty ancilla qubits. It gives gate-count and depth scalings and argues that Toffoli-based circuits avoid rotation-synthesis overhead and allow classical simulation and fault localisation.",
    date: '2016-11-23',
    topics: ['algorithms'],
    findings: [
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          "A Shor's-algorithm implementation for n-bit integers using 2n+2 qubits with a purely Toffoli-based modular multiplier, with circuit depth O(n^3) and overall gate count O(n^3 log n), matching the space and time costs of Takahashi et al.",
        when: 'not stated',
        organisation: 'Häner, Roetteler and Svore (Microsoft Research Station Q, ETH Zurich)',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'We describe an implementation of Shor’s quantum algorithm to factor n-bit integers using only 2n+2 qubits.',
          'We thus achieve the same space and time costs as Takahashi et al. [1], while using a purely classical modular multiplication circuit.',
        ],
        answers: [
          {
            question: 1,
            choice: 'algorithm-run',
            answer:
              "A circuit implementation of Shor's algorithm using only 2n+2 qubits with a purely Toffoli-based modular multiplication circuit.",
            quotes: [
              'We describe an implementation of Shor’s quantum algorithm to factor n-bit integers using only 2n+2 qubits.',
            ],
          },
          {
            question: 6,
            choice: 'simulated',
            answer:
              'The circuits were verified by classical reversible simulation for inputs up to 8,192-bit numbers.',
            quotes: [
              'To test our circuit designs and gate estimates, we simulated our circuits on input sizes of up to 8, 192-bit numbers.',
            ],
          },
          {
            question: 7,
            choice: 'rsa',
            answer: "Shor's algorithm for factoring, which enables breaking of RSA.",
            quotes: [
              'Quantum computers offer an exponential speedup over their classical counterparts for solving certain problems, the most famous of which is Shor’s algorithm [2] for factoring a large number N — an algorithm that enables the breaking of many popular encryption schemes including RSA.',
            ],
          },
          {
            question: 8,
            choice: '',
            answer:
              'Factoring an n-bit integer needs 2n+2 qubits, circuit size O(n^3 log n), depth O(n^3), and a Toffoli count of 64n^3 log2 n + O(n^3).',
            quotes: [
              'Since 2n modular multiplications have to be carried out for an entire run of Shor’s algorithm, the overall Toffoli count is TShor (n) = 64n3 log2 n + O(n3 ) .',
              'Our implementation features a size in O(n3 log n), and a depth in O(n3 ).',
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'Häner, Roetteler and Svore of Microsoft Research Station Q.',
            quotes: [
              'We describe an implementation of Shor’s quantum algorithm to factor n-bit integers using only 2n+2 qubits.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          "A new Toffoli-based in-place constant adder using only dirty ancillas reaches size O(n log n) and depth O(n) with between 1 and n dirty ancillas, versus Θ(n^2) size for Draper's adder.",
        when: 'not stated',
        organisation: 'Häner, Roetteler and Svore',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Our new (in-place) constant-adder, which is used to construct the modular multiplication circuit, uses only dirty ancilla qubits and features a circuit size and depth in O(n log n) and O(n), respectively.',
        ],
        answers: [],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Because the circuit is purely Toffoli/Clifford, it avoids single-qubit rotation synthesis overhead under quantum error correction, improving size and depth scaling by a factor Θ(log n) over previous space-efficient implementations.',
        when: 'not stated',
        organisation: 'Häner, Roetteler and Svore',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Toffoli based networks, on the other hand, do not suffer from synthesis overhead.',
          'This results in a better scaling of both size and depth by a factor in Θ(log n).',
        ],
        answers: [
          {
            question: 9,
            choice: '',
            answer:
              'Earlier circuits by Takahashi et al. and Beauregard have gate count Θ(n^3 log^2 n) and depth Θ(n^3 log n); this circuit has Θ(n^3 log n) and Θ(n^3), an improvement by a factor Θ(log n).',
            quotes: [
              'Hence, the target precision of the synthesis can be estimated to be in ω( n1 ) and, thus, the overall gate count and depth of the previous circuits by Takahashi et al. and Beauregard are in Θ(n3 log2 n) and Θ(n3 log n), respectively.',
              'Therefore, the overall gate count and depth of our circuit remain in Θ(n3 log n) and Θ(n3 ), respectively.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'limitation',
        shown:
          'The qubit count of 2n+2 comes with a depth of O(n^3); reducing the size to the O(n^3) depth would need a linear-time constant adder without Θ(n) clean ancillas, otherwise qubits rise to 3n+2.',
        when: 'not stated',
        organisation: 'Häner, Roetteler and Svore',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'This would allow to decrease the size of our circuit to its current depth of O(n3 ) without having to increase the total number of qubits to 3n + 2.',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'A linear-time constant adder that does not require Θ(n) clean ancilla qubits is not known, so size cannot be reduced to O(n^3) without raising the qubit count to 3n+2.',
            quotes: [
              'As mentioned in [1], it would be interesting to see whether one can find a linear-time constant-adder which does not require Θ(n) clean ancilla qubits.',
              'This would allow to decrease the size of our circuit to its current depth of O(n3 ) without having to increase the total number of qubits to 3n + 2.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Simulations of the controlled modular multiplier for 2^m-bit sizes (m from 3 to 13, up to 8,192 bits) confirm the Toffoli scaling Tmult(n) = 32n^2 log2 n + O(n^2), with a fit of 32.01n^2(log(n) − 2) + 14.73n^2.',
        when: 'not stated',
        organisation: 'Häner, Roetteler and Svore',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'The experimental data and the fit confirm this expected scaling, as shown in Fig. 7.',
          'Thus we have Tmult (n) = 2n(2Tadd (n) + O(n)) = 32n2 log2 n + O(n2 ) .',
        ],
        answers: [],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 1,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 1,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 1,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 1,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 1,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 1,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 1,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'GRI-Quantum-Threat-Timeline-2025',
    summary:
      'This is the 7th annual expert survey (26 experts) on when a cryptographically relevant quantum computer (CRQC) able to break RSA-2048 in 24 hours might be built, with commentary on platforms, error-correction schemes, funding and the global race. Half of respondents (13/26) now rate a CRQC within 10 years at about 50% or more, and the report urges prompt migration to post-quantum cryptography.',
    date: '2026-03',
    topics: ['error-correction', 'algorithms', 'scalability', 'timeline'],
    findings: [
      {
        topic: 'timeline',
        side: 'threat',
        direction: 'progress',
        shown:
          'Expert survey: 19/26 (73%) rate a CRQC more than 5% likely within 10 years and 13/26 rate it about 50% or more; averaged estimates are ~28% (pessimistic) to ~49% (optimistic) within 10 years and ~15% (optimistic) within 5 years.',
        when: '2025',
        organisation: 'evolutionQ Inc. (survey of 26 experts)',
        status: 'forecast',
        claimSource: 'own work',
        quotes: [
          'This year, a substantial majority of respondents (19/26, or 73%) felt a CRQC was more than 5%-likely already within a 10-year timeframe, with half of the respondents (13/26) indicating a likelihood of about 50% or more.',
          'Even when interpreting the likelihood estimates “pessimistically” as the lowest compatible probability for each likelihood bin, the average probability of the disruptive quantum threat over the next 10 years is already around 28%.',
        ],
        answers: [
          {
            question: 6,
            choice: 'forecast',
            answer: 'Expert forecast of when a CRQC may exist.',
            quotes: [
              'Q: Please indicate how likely you estimate it is that a quantum computer able to factorize a 2048-bit number in less than 24 hours will be built within the next 5 years, 10 years, 15 years, 20 years, and 30 years.',
            ],
          },
          {
            question: 7,
            choice: 'rsa',
            answer: 'RSA-2048, factored in less than 24 hours.',
            quotes: [
              'Consequently, the main question directly addresses breaking RSA-2048, whose security depends on the difficulty of factoring a 2048-bit number.',
            ],
          },
          {
            question: 10,
            choice: '',
            answer:
              "Experts give an average ~28% to ~49% likelihood of a CRQC within 10 years (roughly by 2035); this is the survey respondents' own forecast.",
            quotes: [
              'By coarse-graining all the experts’ responses, one arrives at an average likelihood of between 28% and 49% within 10 years, that is, by roughly 2035 (see Figure 30 for reference).',
            ],
          },
        ],
      },
      {
        topic: 'timeline',
        side: 'threat',
        direction: 'progress',
        shown:
          'Longer horizons: 18/26 (69%) rate a CRQC about 50% or more likely within 15 years, 24/26 (92%) within 20 years, and 22/26 (85%) rate it likely or better within 30 years.',
        when: '2025',
        organisation: 'evolutionQ Inc. (survey of 26 experts)',
        status: 'forecast',
        claimSource: 'own work',
        quotes: [
          'The balance shifts: 18/26 (69%) assess the likelihood of a CRQC at ~50% or higher, and 15/26 (58%) call it “likely” or better (>70%), including two “extremely likely.”',
          'Expectations become strong: 24/26 (92%) put the probability at ~50% or higher; 18/26 (69%) rate it “likely” or better, and 12/26 (46%) judge it ≥95% likely (eight “extremely likely”).',
        ],
        answers: [
          {
            question: 10,
            choice: '',
            answer:
              'A clear majority sees a CRQC as at least as likely as not within 15 years, and as near-certain by 30 years; forecast of the 26 surveyed experts.',
            quotes: [
              'Consensus approaches inevitability: 22/26 (85%) judge the outcome “likely” or better, including 17/26 (65%) at ≥95% likely and 12/26 (46%) “extremely likely.”',
            ],
          },
        ],
      },
      {
        topic: 'timeline',
        side: 'threat',
        direction: 'limitation',
        shown:
          'In the short term most experts see low risk: only 13/26 rate a CRQC within 5 years at 1% or more and 8/26 at 5% or more.',
        when: '2025',
        organisation: 'evolutionQ Inc. (survey of 26 experts)',
        status: 'forecast',
        claimSource: 'own work',
        quotes: [
          'Half of the respondents (13/26) rate the emergence of a CRQC as ≥1%.',
          'Over 30% (8/26) see a ≥5% chance in this horizon—including one at “~50%” and one at “likely” (>70%).',
        ],
        answers: [
          {
            question: 10,
            choice: '',
            answer:
              'Within 5 years the majority view the short-term risk as low, though a substantial fraction see a non-negligible tail risk.',
            quotes: [
              'Overall, the majority view the short‑term risk as low, though a substantial fraction view this tail risk as non-negligible.',
            ],
          },
        ],
      },
      {
        topic: 'timeline',
        side: 'threat',
        direction: 'progress',
        shown:
          "This year's likelihood estimates for a CRQC by the mid-2030s are significantly higher than in the previous three years' surveys.",
        when: '2025',
        organisation: 'evolutionQ Inc. (survey of 26 experts)',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Having made this observation, we stress that this year’s results show a significant increase in the overall belief that a CRQC might be built by the mid-2030s, compared with surveys from the past three years.',
        ],
        answers: [
          {
            question: 10,
            choice: '',
            answer:
              'Belief in a CRQC by the mid-2030s has risen compared with the surveys of the past three years.',
            quotes: [
              'Having made this observation, we stress that this year’s results show a significant increase in the overall belief that a CRQC might be built by the mid-2030s, compared with surveys from the past three years.',
            ],
          },
        ],
      },
      {
        topic: 'timeline',
        side: 'threat',
        direction: 'progress',
        shown:
          "Germany's BSI conservatively estimates CRQCs likely within 15 years, possibly about 10 years if qLDPC demonstrators perform well, and below a decade if disruptive results appear.",
        when: '2025',
        organisation: "BSI (Germany's Federal Office for Information Security)",
        status: 'forecast',
        claimSource:
          "relayed from Wilhelm et al. 2025, BSI 'Status of quantum computer development'",
        quotes: [
          'Our conservative estimate is that cryptographically relevant quantum computers are likely to be available within 15 years.',
          'If the [quantum-Low-Density-Parity-Check-code] demonstrators that are currently being developed perform well, this could even go down to about 10 years.',
          'A lot more can move and surprise, and [disruptive results] could accelerate the development [of a CRQC] to below a decade.',
        ],
        answers: [
          {
            question: 10,
            choice: '',
            answer:
              "BSI's conservative estimate is within 15 years, about 10 years if qLDPC demonstrators perform well, and possibly below a decade.",
            quotes: [
              'Our conservative estimate is that cryptographically relevant quantum computers are likely to be available within 15 years.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'A recent work claims a fault-tolerant quantum computer with fewer than one million physical qubits could factor a 2048-bit RSA key in less than a week, a 20-fold reduction in required physical qubits versus the 2021 estimate of 20 million qubits.',
        when: '2025',
        organisation: 'Gidney (2025)',
        status: 'simulated',
        claimSource: 'relayed from Gidney 2025 (arXiv:2505.15917)',
        quotes: [
          'A recent work claims that a fault-tolerant quantum computer using fewer than one million physical qubits could factor a 2048-bit RSA key in less than a week5 (Gidney 2025).',
          'These differences in computation time are relatively immaterial in comparison to the 20-fold reduction in the number of required physical qubits achieved in (Gidney 2025) compared to (Gidney and Ekerå 2021).',
        ],
        answers: [
          {
            question: 6,
            choice: 'simulated',
            answer: 'A resource estimate for a hypothetical machine, not a demonstration.',
            quotes: [
              'A recent work claims that a fault-tolerant quantum computer using fewer than one million physical qubits could factor a 2048-bit RSA key in less than a week5 (Gidney 2025).',
            ],
          },
          {
            question: 7,
            choice: 'rsa',
            answer: 'RSA with a 2048-bit key.',
            quotes: [
              'A recent work claims that a fault-tolerant quantum computer using fewer than one million physical qubits could factor a 2048-bit RSA key in less than a week5 (Gidney 2025).',
            ],
          },
          {
            question: 9,
            choice: '',
            answer:
              'The earlier 2021 estimate was 20 million noisy qubits in 8 hours; the new estimate achieves a 20-fold reduction in physical qubits.',
            quotes: [
              'These differences in computation time are relatively immaterial in comparison to the 20-fold reduction in the number of required physical qubits achieved in (Gidney 2025) compared to (Gidney and Ekerå 2021).',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'progress',
        shown:
          "Experts called progress in neutral-atom Rydberg arrays 'truly spectacular', citing a tweezer array with 6,100 highly coherent atomic qubits, while noting the platform's very small clock rate.",
        when: '2025',
        organisation: 'Manetsch et al. 2025; Bluvstein et al. 2025',
        status: 'demonstrated',
        claimSource:
          'relayed from Manetsch et al. 2025 and Bluvstein et al. 2025, as highlighted by survey respondents',
        quotes: [
          'Experts described progress in neutral atoms as "truly spectacular," particularly the activities surrounding Rydberg atom arrays (see, for example, (Bluvstein et al. 2025; Manetsch et al. 2025)).',
          'However, it was noted that the "very small clock rate" remains a challenge for running complex algorithms on this platform.',
        ],
        answers: [
          {
            question: 2,
            choice: 'neutral-atom',
            answer: 'Neutral atoms (Rydberg atom arrays).',
            quotes: [
              'Experts described progress in neutral atoms as "truly spectacular," particularly the activities surrounding Rydberg atom arrays (see, for example, (Bluvstein et al. 2025; Manetsch et al. 2025)).',
            ],
          },
          {
            question: 3,
            choice: '',
            answer:
              'The cited tweezer-array paper reports 6,100 highly coherent atomic qubits; the report itself gives only the title.',
            quotes: [
              'Manetsch, Hannah J., Gyohei Nomura, Elie Bataille, Xudong Lv, Kon H. Leung, and Manuel Endres. 2025. “A Tweezer Array with 6,100 Highly Coherent Atomic Qubits.” Nature 647 (8088): 60–67.',
            ],
          },
          {
            question: 15,
            choice: 'other',
            answer:
              'The very small clock rate remains a challenge for running complex algorithms on the neutral-atom platform.',
            quotes: [
              'However, it was noted that the "very small clock rate" remains a challenge for running complex algorithms on this platform.',
            ],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'progress',
        shown:
          'Experts highlighted progress in error correction and logical computation on ion-trap platforms, including experimental high-fidelity logical magic states from code switching, and the concatenation of bosonic cat qubits in a repetition code.',
        when: '2025',
        organisation: 'Daguerre et al.; Putterman et al.',
        status: 'demonstrated',
        claimSource:
          'relayed from Daguerre et al. 2025 and Putterman et al. 2025, as highlighted by survey respondents',
        quotes: [
          'The progress in error correction and logical computation in ion-trap platforms was also considered a recent experimental highlight (see, for example, (Daguerre et al. 2025)).',
          'The community reacted positively to the experimental concatenation of bosonic cat qubits in a repetition code (Putterman et al. 2025).',
        ],
        answers: [
          {
            question: 1,
            choice: 'logical-qubits',
            answer:
              'Logical magic states via code switching on ion traps; bosonic cat qubits concatenated in a repetition code.',
            quotes: [
              'The community reacted positively to the experimental concatenation of bosonic cat qubits in a repetition code (Putterman et al. 2025).',
            ],
          },
        ],
      },
    ],
    guidance: [
      {
        issuer: 'evolutionQ Inc. (report authors)',
        whatToDo:
          'Cybersecurity leaders should act promptly by pursuing cryptographic modernization, accelerating plans for a secure transition to PQC, and developing layered defenses for public-key cryptography.',
        deadline: 'not stated',
        quotes: [
          'They might do so by actively pursuing cryptographic modernization, accelerating plans for a secure transition to PQC, and developing layered defenses against current and future threats to public-key cryptography.',
        ],
      },
      {
        issuer: 'evolutionQ Inc. (report authors)',
        whatToDo:
          'Evaluate urgency of migrating to quantum-safe systems using the Mosca inequality (shelf-life, migration time, threat time) and the updated Quantum Risk Assessment methodology.',
        deadline: 'not stated',
        quotes: [
          'All organizations should evaluate their urgency in proceeding with their migration to quantum-safe systems (World Economic Forum 2023; Canadian Forum for Digital Infrastructure Resilience 2024).',
        ],
      },
      {
        issuer: 'evolutionQ Inc. (report authors)',
        whatToDo:
          'Assume the true threat could be closer than open publications suggest, because covert research successes would remain invisible for some time.',
        deadline: 'not stated',
        quotes: [
          'Extra caution is warranted when evaluating quantum risk: since covert successes would remain invisible for some time, it is safer to assume that the true threat could be closer than what can be inferred from open publications alone.',
        ],
      },
      {
        issuer: 'evolutionQ Inc. (report authors)',
        whatToDo:
          'Build cryptographic agility, reliable alternative cryptographic schemes and defense-in-depth, since unexpected cryptanalysis advances could also threaten algorithms immune to known quantum attacks.',
        deadline: 'not stated',
        quotes: [
          'Most importantly, unexpected advances in cryptanalysis may also threaten the security of cryptographic algorithms that are immune to the known quantum attacks, which is one further reason for persistent and increasing calls for cryptographic resilience enabled by cryptographic agility, reliable alternative cryptographic schemes, and cryptographic defense-in-depth.',
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 1,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 1,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 1,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 2,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 2,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 1,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 5,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 1,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 4,
      },
    ],
  },
  {
    docId: 'Google-QuantumAI-EC-Crypto-Quantum-2026',
    summary:
      "Google Quantum AI and collaborators give new resource estimates for Shor's algorithm on the 256-bit secp256k1 ECDLP (≤1200 logical qubits and ≤90M Toffoli, or ≤1450 and ≤70M), validated by a zero-knowledge proof, with under half a million superconducting physical qubits. They analyse resulting vulnerabilities of Bitcoin, Ethereum and other blockchains, distinguish fast-clock and slow-clock CRQCs, and discuss PQC migration and dormant-asset policy.",
    date: '2026-03-30',
    topics: ['algorithms', 'scalability', 'speed', 'timeline', 'policy'],
    findings: [
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'New logical circuits for the 256-bit ECDLP on secp256k1 need either 1200 logical qubits and 90 million Toffoli gates or 1450 logical qubits and 70 million Toffoli gates, roughly an order of magnitude lower spacetime volume than prior single-instance work.',
        when: '2026-03',
        organisation: 'Google Quantum AI',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'At n = 256 bits, the circuits use either 1200 logical qubits and 90 million Toffoli gates or 1450 logical qubits and 70 million Toffoli gates.',
          'In terms of the spacetime volume (a key resource which in particular drives the quantum error correction overhead), these estimates represent roughly an order of magnitude improvement over the most efficient prior work when applied to a single ECDLP instance.',
        ],
        answers: [
          {
            question: 6,
            choice: 'simulated',
            answer:
              'The resource counts are compiled circuit estimates; the authors attest via a zero-knowledge proof that the point-addition circuits meet the stated bounds.',
            quotes: [
              'Specifically, we publish a ZK proof that we have compiled two quantum circuits for solving the 256-bit ECDLP: one with 1200 logical qubits and 90 million Toffoli gates and one with 1450 logical qubits and 70 million Toffoli gates.',
            ],
          },
          {
            question: 7,
            choice: 'elliptic-curve',
            answer:
              "Shor's algorithm for the 256-bit Elliptic Curve Discrete Logarithm Problem over secp256k1, used in Bitcoin and Ethereum signatures.",
            quotes: [
              'Our findings apply directly to ECDLP on secp256k1 — an elliptic curve widely used in digital signatures on popular blockchains, such as Bitcoin and Ethereum.',
            ],
          },
          {
            question: 8,
            choice: '',
            answer:
              'Either 1200 logical qubits with 90 million Toffoli gates or 1450 logical qubits with 70 million Toffoli gates.',
            quotes: [
              'At n = 256 bits, the circuits use either 1200 logical qubits and 90 million Toffoli gates or 1450 logical qubits and 70 million Toffoli gates.',
            ],
          },
          {
            question: 9,
            choice: '',
            answer:
              "Compared with Litinski's roughly 200 million Toffoli gates and Chevignard et al.'s 1100 logical qubits (with over 100 billion Toffolis), the new circuits give about an order of magnitude lower spacetime volume.",
            quotes: [
              'On the other extreme, the best prior published Toffoli count is roughly 200 million by Litinski [44] (the title of the paper says 50 million not 200 million because it includes optimizations that reduce the amortized cost of solving multiple instances, whereas we are focusing on single instance attacks).',
              'In terms of the spacetime volume (a key resource which in particular drives the quantum error correction overhead), these estimates represent roughly an order of magnitude improvement over the most efficient prior work when applied to a single ECDLP instance.',
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'Google Quantum AI team.',
            quotes: [
              'We are reporting here that our team has developed logical circuits to break ECDLP on elliptic curves over finite fields with n-bit prime modulus and n-bit group order requiring approximately 4.5n space.',
            ],
          },
        ],
      },
      {
        topic: 'speed',
        side: 'threat',
        direction: 'progress',
        shown:
          "Assuming a 10 microsecond control reaction time and 50% overhead per Toffoli, 70 or 90 million Toffolis resolve in 18 or 23 minutes on a superconducting CRQC, about 9 or 12 minutes from a precomputed 'primed' state.",
        when: '2026-03',
        organisation: 'Google Quantum AI',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'If we assume a control system reaction time of 10 microseconds (a standard figure for superconducting qubits [100]), and a 50% overhead per Toffoli gate, then 70 or 90 million Toffoli gates can be resolved in 18 or 23 minutes on a superconducting CRQC — close to the 10 minute average Bitcoin block time.',
          'Hence, we should estimate the time required to launch an on-spend attack starting from this primed state at the moment the public key is learned to be roughly either 9 minutes or 12 minutes.',
        ],
        answers: [
          {
            question: 7,
            choice: 'elliptic-curve',
            answer:
              'Elliptic curve ECDLP on secp256k1, enabling on-spend attacks on Bitcoin-like chains.',
            quotes: [
              'Our findings apply directly to ECDLP on secp256k1 — an elliptic curve widely used in digital signatures on popular blockchains, such as Bitcoin and Ethereum.',
            ],
          },
          {
            question: 8,
            choice: '',
            answer:
              'About 18 or 23 minutes of run time (about 9 or 12 minutes from a primed state), with 10 microsecond reaction time and 50% Toffoli overhead.',
            quotes: [
              'If we assume a control system reaction time of 10 microseconds (a standard figure for superconducting qubits [100]), and a 50% overhead per Toffoli gate, then 70 or 90 million Toffoli gates can be resolved in 18 or 23 minutes on a superconducting CRQC — close to the 10 minute average Bitcoin block time.',
              'Hence, we should estimate the time required to launch an on-spend attack starting from this primed state at the moment the public key is learned to be roughly either 9 minutes or 12 minutes.',
            ],
          },
        ],
      },
      {
        topic: 'speed',
        side: 'threat',
        direction: 'progress',
        shown:
          'Because a fast-clock CRQC can precompute the first half of the algorithm, an on-spend attack on Bitcoin has about 41% success chance against a 10 minute average block time with a 9-minute key derivation, and less than 3% against Litecoin.',
        when: '2026-03',
        organisation: 'Google Quantum AI',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'The probability of success is slightly less than 41% under the idealized assumptions stated in the caption.',
          'For example, we estimate the success probability of an on-spend attack using a superconducting qubit CRQC against Litecoin, a Bitcoin derivative which targets 2.5 minutes between blocks, to be less than 3%.',
        ],
        answers: [],
      },
      {
        topic: 'speed',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Slow-clock neutral atom and ion trap architectures have elementary operations two to three orders of magnitude slower, and would need about 2.5 million physical qubits for T-state production alone (versus 25,000 for fast-clock), so on-spend attacks are not expected from them while at-rest attacks are.',
        when: '2026-03',
        organisation: 'Google Quantum AI',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'By contrast, the elementary operations on neutral atom and ion trap devices are about two to three orders of magnitude slower [75, 76].',
          'By contrast, in a slow-clock architecture with 100 microseconds rounds or longer [75, 76], two and half million physical qubits would be needed for sufficient T state production.',
        ],
        answers: [
          {
            question: 2,
            choice: 'other',
            answer:
              'Neutral atom and ion trap are the slow-clock platforms; superconducting, photonic and spin are fast-clock.',
            quotes: [
              'By contrast, the elementary operations on neutral atom and ion trap devices are about two to three orders of magnitude slower [75, 76].',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'limitation',
        shown:
          'More aggressive qLDPC-based architectures could cut qubits toward 100,000 but need non-local degree-seven or degree-ten, non-planar connectivity not yet demonstrated, lacking efficient decoders for some codes and nearly a month of runtime for Pinnacle.',
        when: '2026-03',
        organisation: 'Google Quantum AI',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'More aggressive hardware assumptions — such as the “bicycle” architecture used for 2-gross qLDPC codes [115, 117] — could drop qubit counts closer to one hundred thousand physical qubits, but this approach requires non-local degree-seven connectivity that has yet to be demonstrated in actual superconducting qubit devices.',
          'Similarly, the recently introduced “Pinnacle” architecture [118] suggests breaking 2048-bit RSA with fewer than one hundred thousand superconducting qubits, but relies on even more challenging degree-ten, non-planar connectivity for codes that currently lack extensive simulations characterizing their performance, or efficient decoders, and would require nearly a month of runtime.',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'Non-local degree-seven or degree-ten connectivity is undemonstrated, codes lack extensive simulations and efficient decoders, and such devices may be harder to fabricate with low error rates.',
            quotes: [
              'The physical complexity of devices meeting these more demanding specifications makes them potentially more difficult to fabricate with sufficiently low physical error rates than larger devices with more benign engineering demands.',
            ],
          },
        ],
      },
      {
        topic: 'timeline',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Progress toward a CRQC follows a threshold model, so small-instance demonstrations such as 32-bit ECDLP give little early warning, and the authors expect advanced error correction and cryptanalysis demonstrations not to be published.',
        when: '2026-03',
        organisation: 'Google Quantum AI',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Indeed, if a leading quantum architecture encounters and overcomes all its scaling challenges before producing a device able to solve (for example) 32-bit ECDLP, then there may be little time between the breaking of 32-bit ECDLP and the breaking of 256-bit ECDLP.',
          'Thus, it is conceivable that the existence of early CRQCs may first be detected on the blockchain rather than announced.',
        ],
        answers: [
          {
            question: 10,
            choice: '',
            answer:
              'The authors say the arrival time may be opaque and that a published 32-bit demonstration may signal PQC adoption has already failed.',
            quotes: [
              'Thus, a successful public demonstration of Shor’s algorithm on a 32-bit elliptic curve should not be seen as a wake-up call to adopt PQC as much as a potential signal that PQC adoption has already failed.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'The authors withhold the quantum circuits and instead publish a Groth16 zero-knowledge proof (SP1 zkVM) that circuits with at most 2.7M or 2.1M non-Clifford gates and 1,175 or 1,425 logical qubits correctly perform secp256k1 point addition on 9,024 pseudo-random inputs.',
        when: '2026-03',
        organisation: 'Google Quantum AI',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'Specifically, we publish a ZK proof that we have compiled two quantum circuits for solving the 256-bit ECDLP: one with 1200 logical qubits and 90 million Toffoli gates and one with 1450 logical qubits and 70 million Toffoli gates.',
          'In order to produce the ZK proof using the SP1 zkVM, we implement a Rust program that takes a secret classical reversible circuit as input and checks that it correctly computes elliptic curve point addition on nine thousand random inputs.',
        ],
        answers: [
          {
            question: 6,
            choice: 'demonstrated',
            answer:
              'A zero-knowledge proof attests that the secret point-addition circuits meet the claimed bounds, since the full circuits are withheld for responsible disclosure.',
            quotes: [
              'By providing a ZK proof, we offer the community a rigorous way to verify the imminent threat to ECDLP without leaking sensitive details to potential quantum adversaries.',
            ],
          },
          {
            question: 15,
            choice: 'other',
            answer:
              "The ZK proof's own soundness relies on pairing-friendly elliptic curves and could in principle be forged by a large quantum computer.",
            quotes: [
              'Because the Groth16 SNARK relies on pairing-friendly elliptic curves, its soundness is inherently vulnerable to the very quantum attacks analyzed in this work.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Grover-based quantum mining is not a credible threat to Bitcoin Proof-of-Work: even assuming SHA-256 in one 1 microsecond cycle, a quantum miner reaches 0.25 TH/s versus 110 TH/s for an S19 Pro ASIC, and realistic assumptions cut it by over 10 orders of magnitude.',
        when: '2026-03',
        organisation: 'Google Quantum AI',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Under the fantastical assumption that a CRQC could compute SHA-256 in a single 1 microsecond error correction cycle, a quantum miner could achieve a hashrate of 0.25 T H/s which is more than two orders of magnitude below 110 ± 3% T H/s of the popular ASIC miner S19 Pro [156].',
          'Under realistic assumptions, rather than fantastical ones, quantum miner’s hashrate plummets by over 10 orders of magnitude [157].',
        ],
        answers: [
          {
            question: 7,
            choice: 'symmetric-or-hash',
            answer:
              "SHA-256 mining via Grover's algorithm is judged not a threat for several decades.",
            quotes: [
              'However, we maintain that this is not something to worry about in the next several decades.',
            ],
          },
          {
            question: 15,
            choice: 'error-rates',
            answer:
              'The Grover quadratic speedup is nearly consumed by error-correction overheads and Grover does not parallelize well.',
            quotes: [
              'First, the quadratic quantum speedup from Grover’s algorithm is all but consumed by the overheads of quantum error correction [154].',
              'Second, Grover’s algorithm does not parallelize well [155].',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Dormant Bitcoin could be harvested quickly by a CRQC: P2PK coins (over 1.7 million BTC) are directly exposed, ~6.9M BTC total are vulnerable, and ~2.3M BTC are vulnerable and dormant, with the whole trove taking months (fast-clock) or years (slow-clock) to unlock.',
        when: '2026-03',
        organisation: 'Google Quantum AI',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'A little over 1.7 million bitcoin (nearly 9% of all bitcoin) is secured by P2PK locking scripts.',
          'We expect the total trove of P2PK coins to take months (in Scenario 1) or years (in Scenario 2) to unlock, see Figure 14.',
        ],
        answers: [
          {
            question: 7,
            choice: 'elliptic-curve',
            answer: 'ECDLP-based ECDSA and Schnorr signatures protecting Bitcoin UTXOs.',
            quotes: [
              'A characteristic they all share is the use of ECDLP-based digital signatures to prove ownership of the bitcoin being spent.',
            ],
          },
          {
            question: 8,
            choice: '',
            answer:
              'Modelled at 9 minutes per key on a fast-clock machine and about 14 hours to 12 days per key on a slow-clock machine.',
            quotes: [
              'We assume 9 minutes per key derivation on the high clock speed architecture, where we are guided by our rigorous resource estimates, and between ∼14 hours and ∼12 days per derivation on the slow-clock speed architecture, where we employ a simplified model dominated by magic state cultivation with 10,000 to 200,000 qubits dedicated to cultivation (yielding 200 and 4000 magic T states per second, respectively).',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'On Ethereum, a fast-clock CRQC could crack the 1,000 highest-net-worth accounts (about 20.5 million ETH) in under nine days and 70 admin-vulnerable contract accounts (about 2.5 million ETH) in under 15 hours, while a 20-machine attacker would need over nine months for a two-thirds validator supermajority.',
        when: '2026-02',
        organisation: 'Google Quantum AI',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'We estimate that a quantum attacker using a fast-clock CRQC could crack the 1,000 highest-net-worth Ethereum accounts (at the time of writing, holding approximately 20.5 million ETH, see Figure 8) in less than nine days.',
          'We expect that a private key derivation attack on these 70 Ethereum accounts using a fast-clock CRQC will take less than 15 hours.',
          'Indeed, there is safety in numbers: even assuming that an early fast-clock CRQC can solve ECDLP on BLS12-381 in the same amount of time as on secp256k1, a quantum attacker with 20 such machines would need more than nine months to derive private keys of a two thirds supermajority of validators.',
        ],
        answers: [
          {
            question: 7,
            choice: 'elliptic-curve',
            answer:
              'ECDSA on secp256k1 and BLS12-381 signature aggregation used in Ethereum accounts, admin keys and validators.',
            quotes: [
              'The main quantum threat against Ethereum lies in a variety of at-rest attacks.',
            ],
          },
        ],
      },
      {
        topic: 'policy',
        side: 'general',
        direction: 'progress',
        shown:
          'The authors argue quantum cryptanalysis circuit details should no longer be published and adopt a responsible-disclosure model, releasing resource estimates plus a zero-knowledge proof while withholding the circuits.',
        when: '2026-03',
        organisation: 'Google Quantum AI',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'We explain our position that progress in quantum computing has reached the stage where it is prudent to stop publishing details of improved quantum cryptanalysis to avoid misuse.',
          'Accordingly, we believe it is now a matter of public responsibility to share refined resource estimates while withholding the precise mechanics of the underlying attacks.',
        ],
        answers: [],
      },
    ],
    guidance: [
      {
        issuer: 'Babbush et al. (Google Quantum AI and co-authors)',
        whatToDo:
          'All vulnerable cryptocurrency communities should begin migrating to post-quantum cryptography immediately.',
        deadline: 'not stated',
        quotes: [
          'Finally, we urge all vulnerable cryptocurrency communities to join the migration to PQC without delay.',
        ],
      },
      {
        issuer: 'Babbush et al. (Google Quantum AI and co-authors)',
        whatToDo:
          'Adopt intermediate mitigations against on-spend attacks, such as private mempools and commit-reveal schemes.',
        deadline: 'not stated',
        quotes: [
          'This prospect highlights the importance of migrating to Post-Quantum Cryptography (PQC) and of mitigation measures that thwart on-spend attacks, such as private mempools and commit-reveal schemes [47].',
        ],
      },
      {
        issuer: 'Babbush et al. (Google Quantum AI and co-authors)',
        whatToDo:
          'Eliminate public key reuse and minimize public key exposure, and adopt simple at-rest mitigations short of full PQC migration.',
        deadline: 'not stated',
        quotes: [
          'In this scenario, the first mitigation is not necessarily a full swap of the vulnerable cryptosystems, but rather a rigorous elimination of public key reuse and minimization of public key exposure.',
          'Given the uncertainty, we recommend that cryptocurrency communities urgently implement and deploy some of the relatively simple at-rest attack mitigations short of a full transition to PQC, such as removing vulnerable spending paths [129], updating wallets to warn against weak addresses, disabling support for Rootstock deposit transactions that expose public keys cross-chain, introducing rotation mechanisms for validator keys in Ethereum and staking and voting keys in Cardano [130].',
        ],
      },
      {
        issuer: 'Babbush et al. (Google Quantum AI and co-authors)',
        whatToDo:
          'Governments should create a legal backstop for dormant assets such as legalized digital salvage while recommending that the Bitcoin community burn all salvageable coins.',
        deadline: 'not stated',
        quotes: [
          'Therefore, it would be consistent for public policy to create a legal backstop by legalizing salvage while simultaneously recommending that the community exercise its autonomy to “burn” all salvageable coins.',
        ],
      },
      {
        issuer: 'Babbush et al. (Google Quantum AI and co-authors)',
        whatToDo:
          'Begin asset migration years before the quantum threat emerges to avoid network congestion, since steps toward PQC migration should start immediately.',
        deadline: 'not stated',
        quotes: [
          'Thus, ideally, the process should start years before the quantum threat truly emerges in order to avoid causing problematic network congestion.',
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 1,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 2,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 5,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 3,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 1,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 1,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 3,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 1,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 5,
      },
    ],
  },
  {
    docId: 'IBM-Debuts-Next-Generation-Quantum-Processor-IBM-Quantum-Sys',
    summary:
      'IBM announces at its December 2023 Quantum Summit the 133-qubit Heron processor, with up to a five-fold error reduction over Eagle, and the modular IBM Quantum System Two operating with three Heron processors. It also extends its quantum development roadmap to 2033 and announces Qiskit 1.0, Qiskit Patterns and generative-AI code tools.',
    date: '2023-12-04',
    topics: ['scalability', 'qubit-quality', 'availability', 'accessibility', 'timeline'],
    findings: [
      {
        topic: 'qubit-quality',
        side: 'threat',
        direction: 'progress',
        shown:
          'IBM Quantum Heron, a 133-qubit processor, offers up to a five-fold improvement in error reduction over the previous best records set by IBM Eagle.',
        when: '2023-12-04',
        organisation: 'IBM',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          "IBM Heron is the first in IBM's new class of performant processors with significantly improved error rates, offering a five-times improvement over the previous best records set by IBM Eagle.",
        ],
        answers: [
          {
            question: 1,
            choice: 'processor',
            answer:
              'IBM Quantum Heron, a 133-qubit utility-scale processor with a newly built architecture, made available to users via the cloud.',
            quotes: [
              'This includes experiments already running on the new IBM Quantum Heron 133-qubit processor, which IBM is making available for users today via the cloud.',
            ],
          },
          {
            question: 3,
            choice: '',
            answer: 'The Heron processor has 133 qubits.',
            quotes: [
              'This includes experiments already running on the new IBM Quantum Heron 133-qubit processor, which IBM is making available for users today via the cloud.',
            ],
          },
          {
            question: 6,
            choice: 'demonstrated',
            answer: 'Heron is released and experiments are already running on it.',
            quotes: [
              'This includes experiments already running on the new IBM Quantum Heron 133-qubit processor, which IBM is making available for users today via the cloud.',
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'IBM, the vendor, reports the result on its own system.',
            quotes: [
              "Today, at the annualIBM Quantum Summit in New York, IBM (NYSE: IBM) debuted 'IBM Quantum Heron,' the first in a new series of utility-scale quantum processors with an architecture engineered over the past four years to deliver IBM's highest performance metrics and lowest error rates of any IBM Quantum processor to date.",
            ],
          },
        ],
      },
      {
        topic: 'availability',
        side: 'threat',
        direction: 'progress',
        shown:
          "The first IBM Quantum System Two, IBM's first modular quantum computer, has begun operations in Yorktown Heights, New York, with three Heron processors.",
        when: '2023-12-04',
        organisation: 'IBM',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'The first IBM Quantum System Two, located in Yorktown Heights, New York, has begun operations with three IBM Heron processors and supporting control electronics.',
        ],
        answers: [
          {
            question: 6,
            choice: 'demonstrated',
            answer: 'The system has begun operation.',
            quotes: [
              'The first IBM Quantum System Two, located in Yorktown Heights, New York, has begun operations with three IBM Heron processors and supporting control electronics.',
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'IBM announces its own system.',
            quotes: [
              "IBM also unveiled IBM Quantum System Two, the company's first modular quantum computer and cornerstone of IBM's quantum-centric supercomputing architecture.",
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'progress',
        shown:
          "IBM and partner institutions expanded demonstrations of utility-scale quantum computing, building on IBM's earlier 127-qubit Eagle demonstration of problems beyond brute-force classical simulation.",
        when: '2023',
        organisation:
          'IBM and partners including Argonne National Laboratory, the University of Tokyo and Harvard University',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          "As demonstrated by IBM earlier this year on a 127-qubit 'IBM Quantum Eagle' processor, IBM Quantum systems can now serve as a scientific tool to explore utility-scale classes of problems in chemistry, physics, and materials beyond brute force classical simulation of quantum mechanics.",
        ],
        answers: [
          {
            question: 1,
            choice: 'algorithm-run',
            answer:
              'Utility-scale experiments exploring chemistry, physics and materials problems beyond brute-force classical simulation, run on a 127-qubit Eagle processor.',
            quotes: [
              "As demonstrated by IBM earlier this year on a 127-qubit 'IBM Quantum Eagle' processor, IBM Quantum systems can now serve as a scientific tool to explore utility-scale classes of problems in chemistry, physics, and materials beyond brute force classical simulation of quantum mechanics.",
            ],
          },
          {
            question: 2,
            choice: 'other',
            answer:
              'The document does not name the qubit technology; it mentions cryogenic infrastructure, consistent with a cryogenically operated system.',
            quotes: [
              "IBM Quantum System Two is the foundation of IBM's next generation quantum computing system architecture.",
            ],
          },
          {
            question: 3,
            choice: '',
            answer: 'The Eagle processor used in the earlier demonstration has 127 qubits.',
            quotes: [
              "As demonstrated by IBM earlier this year on a 127-qubit 'IBM Quantum Eagle' processor, IBM Quantum systems can now serve as a scientific tool to explore utility-scale classes of problems in chemistry, physics, and materials beyond brute force classical simulation of quantum mechanics.",
            ],
          },
          {
            question: 16,
            choice: '',
            answer:
              'Researchers from institutions including Argonne National Laboratory, the University of Tokyo, the University of Washington, the University of Cologne and Harvard University expanded the demonstrations.',
            quotes: [
              "Since that demonstration, leading researchers, scientists, and engineers from organizations including the U.S. Department of Energy's Argonne National Laboratory, the University of Tokyo, the University of Washington, the University of Cologne, Harvard University, Qedma, Algorithmiq, UC Berkeley, Q-CTRL, Fundacion Ikerbasque, Donostia International Physics Center, and the University of the Basque Country, as well as IBM, have expanded demonstrations of utility-scale quantum computing to confirm its value in exploring uncharted computational territory.",
            ],
          },
        ],
      },
      {
        topic: 'timeline',
        side: 'threat',
        direction: 'progress',
        shown:
          'IBM extended its Quantum Development Roadmap to 2033, with targets to significantly improve gate operation quality so larger quantum circuits can run, aiming toward error-corrected systems.',
        when: '2023-12-04',
        organisation: 'IBM',
        status: 'roadmap',
        claimSource: 'own work',
        quotes: [
          'With this critical foundation now in place, along with other breakthroughs in quantum hardware, theory, and software, the company is extending its IBM Quantum Development Roadmap to 2033 with new targets to significantly advance the quality of gate operations.',
        ],
        answers: [
          {
            question: 6,
            choice: 'roadmap',
            answer:
              'A roadmap through 2033 targets significantly better gate-operation quality, so that larger quantum circuits can be run.',
            quotes: [
              'With this critical foundation now in place, along with other breakthroughs in quantum hardware, theory, and software, the company is extending its IBM Quantum Development Roadmap to 2033 with new targets to significantly advance the quality of gate operations.',
              'Doing so would increase the size of quantum circuits able to be run and help to realize the full potential of quantum computing at scale.',
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'IBM sets the roadmap for its own systems.',
            quotes: [
              "As part of the newly expanded ten-year IBM Quantum Development Roadmap, IBM plans for this system to also house IBM's future generations of quantum processors.",
            ],
          },
        ],
      },
      {
        topic: 'accessibility',
        side: 'threat',
        direction: 'progress',
        shown:
          'IBM is making the Heron processor available to users via the cloud, and says additional Heron processors will join its fleet over the next year.',
        when: '2023-12-04',
        organisation: 'IBM',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'This includes experiments already running on the new IBM Quantum Heron 133-qubit processor, which IBM is making available for users today via the cloud.',
          "Additional IBM Heron processors will join IBM's industry-leading, utility-scale fleet of systems over the course of the next year.",
        ],
        answers: [
          {
            question: 6,
            choice: 'demonstrated',
            answer:
              'Cloud access to Heron is available today, and further Heron processors are planned over the next year.',
            quotes: [
              'This includes experiments already running on the new IBM Quantum Heron 133-qubit processor, which IBM is making available for users today via the cloud.',
              "Additional IBM Heron processors will join IBM's industry-leading, utility-scale fleet of systems over the course of the next year.",
            ],
          },
        ],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 2,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 1,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 2,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 4,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 1,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 3,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'IBM-Quantum-Development-Roadmap',
    summary:
      "This is IBM's quantum roadmap page, setting out goals for 2026, 2028 and 2030 toward quantum advantage and large-scale fault-tolerant quantum computers. It states that all information represents IBM's current intent and is subject to change or withdrawal.",
    date: 'not stated',
    topics: ['error-correction', 'scalability', 'availability'],
    findings: [
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'progress',
        shown:
          'IBM plans for its Nighthawk processor to run circuits with 7,500 gates in up to three 120-qubit modules in 2026.',
        when: '2026',
        organisation: 'IBM',
        status: 'roadmap',
        claimSource: 'own work',
        quotes: [
          'Our Nighthawk processor will run circuits with 7,500 gates in up to three 120-qubit modules.',
        ],
        answers: [
          {
            question: 1,
            choice: 'processor',
            answer:
              'Nighthawk processor running circuits with 7,500 gates in up to three 120-qubit modules.',
            quotes: [
              'Our Nighthawk processor will run circuits with 7,500 gates in up to three 120-qubit modules.',
            ],
          },
          {
            question: 6,
            choice: 'roadmap',
            answer: 'A roadmap target for 2026.',
            quotes: [
              'Our Nighthawk processor will run circuits with 7,500 gates in up to three 120-qubit modules.',
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'IBM.',
            quotes: [
              'Our Nighthawk processor will run circuits with 7,500 gates in up to three 120-qubit modules.',
            ],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'progress',
        shown:
          'IBM plans to prototype a real-time error correction decoder and demonstrate in the Kookaburra processor a single module comprising a logical processing unit plus a quantum memory.',
        when: '2026',
        organisation: 'IBM',
        status: 'roadmap',
        claimSource: 'own work',
        quotes: [
          'To prepare for the future, we will prototype a real-time error correction decoder and demonstrate in the Kookaburra processor a single module comprising a logical processing unit plus a quantum memory.',
        ],
        answers: [
          {
            question: 1,
            choice: 'logical-qubits',
            answer:
              'A real-time error correction decoder prototype and a Kookaburra module comprising a logical processing unit plus a quantum memory.',
            quotes: [
              'To prepare for the future, we will prototype a real-time error correction decoder and demonstrate in the Kookaburra processor a single module comprising a logical processing unit plus a quantum memory.',
            ],
          },
          {
            question: 6,
            choice: 'roadmap',
            answer: 'A roadmap target for 2026.',
            quotes: [
              'To prepare for the future, we will prototype a real-time error correction decoder and demonstrate in the Kookaburra processor a single module comprising a logical processing unit plus a quantum memory.',
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'IBM.',
            quotes: [
              'To prepare for the future, we will prototype a real-time error correction decoder and demonstrate in the Kookaburra processor a single module comprising a logical processing unit plus a quantum memory.',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'progress',
        shown:
          'IBM targets Nighthawk performance improving to circuits of up to 15,000 gates on up to 1080 qubits by 2028.',
        when: '2028',
        organisation: 'IBM',
        status: 'roadmap',
        claimSource: 'own work',
        quotes: [
          'The performance of Nighthawk will improve to allow circuits with up to 15,000 gates on up to 1080 qubits.',
        ],
        answers: [
          {
            question: 1,
            choice: 'processor',
            answer:
              'Improved Nighthawk running circuits with up to 15,000 gates on up to 1080 qubits.',
            quotes: [
              'The performance of Nighthawk will improve to allow circuits with up to 15,000 gates on up to 1080 qubits.',
            ],
          },
          {
            question: 3,
            choice: '',
            answer: 'Up to 1080 qubits.',
            quotes: [
              'The performance of Nighthawk will improve to allow circuits with up to 15,000 gates on up to 1080 qubits.',
            ],
          },
          {
            question: 6,
            choice: 'roadmap',
            answer: 'A roadmap target for 2028.',
            quotes: [
              'The performance of Nighthawk will improve to allow circuits with up to 15,000 gates on up to 1080 qubits.',
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'IBM.',
            quotes: [
              'The performance of Nighthawk will improve to allow circuits with up to 15,000 gates on up to 1080 qubits.',
            ],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'progress',
        shown:
          'IBM plans to prototype a complete instruction set architecture for fault-tolerant quantum computing and demonstrate multiple modules and magic state distillation by 2028.',
        when: '2028',
        organisation: 'IBM',
        status: 'roadmap',
        claimSource: 'own work',
        quotes: [
          'We will prototype a complete instruction set architecture for fault-tolerant quantum computing and demonstrate multiple modules and magic state distillation.',
        ],
        answers: [
          {
            question: 6,
            choice: 'roadmap',
            answer: 'A roadmap target for 2028.',
            quotes: [
              'We will prototype a complete instruction set architecture for fault-tolerant quantum computing and demonstrate multiple modules and magic state distillation.',
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'IBM.',
            quotes: [
              'We will prototype a complete instruction set architecture for fault-tolerant quantum computing and demonstrate multiple modules and magic state distillation.',
            ],
          },
        ],
      },
      {
        topic: 'availability',
        side: 'threat',
        direction: 'progress',
        shown:
          'IBM plans to make the first fault-tolerant quantum computer, Starling, available in 2029 with 200 qubits running 100 million gates.',
        when: '2029',
        organisation: 'IBM',
        status: 'roadmap',
        claimSource: 'own work',
        quotes: [
          'The first fault-tolerant quantum computer, Starling, will be available in 2029 with 200 qubits running 100 million gates.',
        ],
        answers: [
          {
            question: 1,
            choice: 'processor',
            answer:
              'Starling, a fault-tolerant quantum computer with 200 qubits running 100 million gates.',
            quotes: [
              'The first fault-tolerant quantum computer, Starling, will be available in 2029 with 200 qubits running 100 million gates.',
            ],
          },
          {
            question: 4,
            choice: '',
            answer: '200 qubits running 100 million gates.',
            quotes: [
              'The first fault-tolerant quantum computer, Starling, will be available in 2029 with 200 qubits running 100 million gates.',
            ],
          },
          {
            question: 6,
            choice: 'roadmap',
            answer: 'A roadmap target: availability in 2029.',
            quotes: [
              'The first fault-tolerant quantum computer, Starling, will be available in 2029 with 200 qubits running 100 million gates.',
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'IBM.',
            quotes: [
              'The first fault-tolerant quantum computer, Starling, will be available in 2029 with 200 qubits running 100 million gates.',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'progress',
        shown:
          'IBM plans to deliver by 2033+ a 2000-qubit system, Blue Jay, capable of running 1 billion gates, and to scale further with distributed quantum computing.',
        when: '2033',
        organisation: 'IBM',
        status: 'roadmap',
        claimSource: 'own work',
        quotes: [
          'By 2033+, we will deliver a 2000 qubits system, called Blue Jay, capable of running 1 billion gates.',
          'We will scale beyond Blue Jay with distributed quantum computing, unlocking a new era of algorithmic complexity and application discovery.',
        ],
        answers: [
          {
            question: 1,
            choice: 'processor',
            answer: 'Blue Jay, a 2000-qubit system capable of running 1 billion gates.',
            quotes: [
              'By 2033+, we will deliver a 2000 qubits system, called Blue Jay, capable of running 1 billion gates.',
            ],
          },
          {
            question: 4,
            choice: '',
            answer: '2000 qubits capable of running 1 billion gates.',
            quotes: [
              'By 2033+, we will deliver a 2000 qubits system, called Blue Jay, capable of running 1 billion gates.',
            ],
          },
          {
            question: 6,
            choice: 'roadmap',
            answer: 'A roadmap target for 2033 and beyond.',
            quotes: [
              'By 2033+, we will deliver a 2000 qubits system, called Blue Jay, capable of running 1 billion gates.',
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'IBM.',
            quotes: [
              'By 2033+, we will deliver a 2000 qubits system, called Blue Jay, capable of running 1 billion gates.',
            ],
          },
        ],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 5,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 1,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 2,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 6,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 6,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'IBM-Quantum-Nighthawk-and-Loon-announcement-12-November-2025',
    summary:
      "IBM's press release of 12 November 2025 announces the Nighthawk and Loon quantum processors, new Qiskit error-mitigation capabilities, real-time qLDPC decoding and a move to 300mm wafer fabrication. It frames these as steps toward quantum advantage by end of 2026 and fault-tolerant quantum computing by 2029.",
    date: '2025-11-12',
    topics: ['error-correction', 'algorithms', 'scalability', 'timeline'],
    findings: [
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'progress',
        shown:
          'IBM Quantum Nighthawk has 120 qubits with 218 tunable couplers (over 20 percent more couplers than Heron), allowing circuits with 30 percent more complexity and up to 5,000 two-qubit gates, to be delivered to users by end of 2025.',
        when: '2025-11-12',
        organisation: 'IBM',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'IBM Nighthawk is expected to be delivered to IBM users by the end of 2025, and will offer: 120 qubits linked together with 218 next-generation tunable couplers to their four nearest neighbors in a square lattice, an increase of over 20 percent more couplers compared to IBM Quantum Heron.',
          'This increased qubit connectivity will allow users to accurately execute circuits with 30 percent more complexity than on IBM’s previous processor while maintaining low error rates.',
        ],
        answers: [
          {
            question: 1,
            choice: 'processor',
            answer:
              'IBM unveiled the Nighthawk processor with 120 qubits and 218 tunable couplers in a square lattice.',
            quotes: [
              'IBM is unveiling IBM Quantum Nighthawk, its most advanced quantum processor yet and designed with an architecture to complement high-performing quantum software to deliver quantum advantage next year: the point at which a quantum computer can solve a problem better than all classical-only methods.',
            ],
          },
          {
            question: 2,
            choice: 'superconducting',
            answer:
              'The document says superconducting qubits form the core of IBM quantum computers.',
            quotes: [
              'Together with Loon, this demonstrates the cornerstones needed to scale qLDPC codes on high-speed, high-fidelity superconducting qubits which form the core of IBM quantum computers.',
            ],
          },
          {
            question: 3,
            choice: '',
            answer: 'Nighthawk has 120 qubits.',
            quotes: [
              'IBM Nighthawk is expected to be delivered to IBM users by the end of 2025, and will offer: 120 qubits linked together with 218 next-generation tunable couplers to their four nearest neighbors in a square lattice, an increase of over 20 percent more couplers compared to IBM Quantum Heron.',
            ],
          },
          {
            question: 6,
            choice: 'roadmap',
            answer:
              'Delivery to users is expected by end of 2025, with up to 7,500 gates by end of 2026 and 10,000 gates in 2027 as targets.',
            quotes: [
              'IBM expects future iterations of Nighthawk to deliver up to 7,500 gates by the end of 2026 and then up to 10,000 gates in 2027.',
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'IBM.',
            quotes: [
              'IBM Nighthawk is expected to be delivered to IBM users by the end of 2025, and will offer: 120 qubits linked together with 218 next-generation tunable couplers to their four nearest neighbors in a square lattice, an increase of over 20 percent more couplers compared to IBM Quantum Heron.',
            ],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'progress',
        shown:
          'IBM decoded errors in real time in under 480 nanoseconds on classical hardware using qLDPC codes, one year ahead of schedule and with a 10 times speedup over the current leading approach.',
        when: '2025',
        organisation: 'IBM',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'Delivering on another key pillar of fault-tolerant quantum computing, IBM has proven it is possible to use classical computing hardware to accurately decode errors in real-time (less than 480 nanoseconds) using qLDPC codes.',
          'This engineering feat has been achieved a full year ahead of schedule.',
        ],
        answers: [
          {
            question: 1,
            choice: 'other',
            answer:
              'Real-time qLDPC error decoding on classical hardware in under 480 nanoseconds.',
            quotes: [
              'Delivering on another key pillar of fault-tolerant quantum computing, IBM has proven it is possible to use classical computing hardware to accurately decode errors in real-time (less than 480 nanoseconds) using qLDPC codes.',
            ],
          },
          {
            question: 6,
            choice: 'demonstrated',
            answer: 'Presented as achieved, a year ahead of schedule.',
            quotes: ['This engineering feat has been achieved a full year ahead of schedule.'],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'progress',
        shown:
          'IBM Quantum Loon is an experimental processor that shows all key processor components needed for fault-tolerant quantum computing, including c-couplers linking distant qubits on one chip and qubit reset between computations.',
        when: '2025-11-12',
        organisation: 'IBM',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'The company is announcing IBM Quantum Loon, its experimental processor that, for the first time, shows that IBM has demonstrated all the key processor components needed for fault-tolerant quantum computing.',
        ],
        answers: [
          {
            question: 1,
            choice: 'processor',
            answer:
              'The Loon experimental processor with multiple routing layers, c-couplers beyond nearest-neighbor, and qubit reset technologies.',
            quotes: [
              'IBM has already demonstrated the breakthrough features that will be incorporated into Loon, including the introduction of multiple high-quality, low-loss routing layers to provide pathways for longer, on-chip connections (or “c-couplers”) that go beyond nearest-neighbor couplers and physically link distant qubits together on the same chip, as well as technologies to reset qubits between computations.',
            ],
          },
          {
            question: 6,
            choice: 'demonstrated',
            answer:
              'Loon is described as demonstrating the key components, and it will validate a new architecture. The target is a large-scale fault-tolerant computer by 2029.',
            quotes: [
              'IBM Loon will validate a new architecture to implement and scale the components needed for practical, high-efficiency quantum error correction.',
            ],
          },
        ],
      },
      {
        topic: 'timeline',
        side: 'threat',
        direction: 'progress',
        shown:
          'IBM targets quantum advantage by end of 2026, with the community expected to confirm the first verified cases by then, and a large-scale fault-tolerant quantum computer by 2029.',
        when: '2029',
        organisation: 'IBM',
        status: 'roadmap',
        claimSource: 'own work',
        quotes: [
          'IBM anticipates that the first cases of verified quantum advantage will be confirmed by the wider community by the end of 2026.',
          'In a parallel path, IBM is rapidly delivering milestones towards building the world’s first large-scale, fault-tolerant quantum computer by 2029.',
        ],
        answers: [
          {
            question: 6,
            choice: 'roadmap',
            answer:
              'Roadmap targets: quantum advantage by end of 2026 and fault-tolerant quantum computing by 2029.',
            quotes: [
              'At the annual Quantum Developer Conference , IBM (NYSE: IBM ) today unveiled fundamental progress on its path to delivering both quantum advantage by the end of 2026 and fault-tolerant quantum computing by 2029.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'New Qiskit dynamic-circuit capabilities give a 24 percent increase in accuracy at 100+ qubits, and HPC-accelerated error mitigation cuts the cost of extracting accurate results by more than 100 times.',
        when: '2025-11-12',
        organisation: 'IBM',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'Qiskit is the world’s best-performing quantum software stack, developed by IBM.',
          'It is now giving developers more control than ever before by scaling dynamic circuit capabilities that deliver a 24 percent increase in accuracy at the scale of 100+ qubits.',
          'IBM is also extending Qiskit with a new execution model that enables fine grain control and a C-API, unlocking HPC-accelerated error mitigation capabilities that decreases the cost of extracting accurate results by more than 100 times.',
        ],
        answers: [
          {
            question: 1,
            choice: 'algorithm-run',
            answer:
              'New Qiskit capabilities for dynamic circuits and HPC-accelerated error mitigation.',
            quotes: [
              'IBM is also extending Qiskit with a new execution model that enables fine grain control and a C-API, unlocking HPC-accelerated error mitigation capabilities that decreases the cost of extracting accurate results by more than 100 times.',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'progress',
        shown:
          'IBM moved primary quantum wafer fabrication to a 300mm facility, halving processor build time and giving a ten-fold increase in the physical complexity of its chips.',
        when: '2025',
        organisation: 'IBM',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          "As IBM scales its quantum computers, it is announcing the primary fabrication of its quantum processor wafers is being undertaken at an advanced 300mm wafer fabrication facility at NY Creates' Albany NanoTech Complex in New York.",
          'Double the speed of its research and development efforts by cutting the time needed to build each new processor by at least half; Achieve a ten-fold increase in the physical complexity of its quantum chips; and, Enable multiple designs to be researched and explored in parallel.',
        ],
        answers: [
          {
            question: 1,
            choice: 'other',
            answer: 'Quantum processor wafer fabrication at a 300mm facility in Albany, New York.',
            quotes: [
              "As IBM scales its quantum computers, it is announcing the primary fabrication of its quantum processor wafers is being undertaken at an advanced 300mm wafer fabrication facility at NY Creates' Albany NanoTech Complex in New York.",
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'progress',
        shown:
          'IBM plans Nighthawk-based systems supporting up to 15,000 two-qubit gates with 1,000 or more connected qubits by 2028, using long-range couplers first demonstrated on experimental processors last year.',
        when: '2028',
        organisation: 'IBM',
        status: 'roadmap',
        claimSource: 'own work',
        quotes: [
          'By 2028, Nighthawk-based systems could support up to 15,000 two-qubit gates enabled by 1,000 or more connected qubits extended through long-range couplers first demonstrated on IBM experimental processors last year.',
        ],
        answers: [
          {
            question: 3,
            choice: '',
            answer: '1,000 or more connected qubits are planned by 2028.',
            quotes: [
              'By 2028, Nighthawk-based systems could support up to 15,000 two-qubit gates enabled by 1,000 or more connected qubits extended through long-range couplers first demonstrated on IBM experimental processors last year.',
            ],
          },
          {
            question: 6,
            choice: 'roadmap',
            answer: 'A roadmap target for 2028.',
            quotes: [
              'By 2028, Nighthawk-based systems could support up to 15,000 two-qubit gates enabled by 1,000 or more connected qubits extended through long-range couplers first demonstrated on IBM experimental processors last year.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Quantum advantage claims are still unverified: IBM, Algorithmiq, Flatiron Institute and BlueQubit contribute three experiments to an open community tracker so claims can be validated against the best classical methods, and verification will take time.',
        when: '2025-11-12',
        organisation: 'IBM, Algorithmiq, Flatiron Institute, BlueQubit',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'To encourage their rigorous validation and push forward the best quantum and classical approaches, IBM, Algorithmiq , researchers at the Flatiron Institute, and BlueQubit are contributing new results to an open, community-led quantum advantage tracker to systematically monitor and verify emerging demonstrations of advantage.',
          'These are only the first steps – quantum advantage will take time to verify, and the tracker will let everyone follow that journey.',
        ],
        answers: [
          {
            question: 15,
            choice: 'unvalidated-claim',
            answer:
              'Quantum advantage has not yet been verified and will take time to verify against classical methods.',
            quotes: [
              'These are only the first steps – quantum advantage will take time to verify, and the tracker will let everyone follow that journey.',
            ],
          },
          {
            question: 16,
            choice: '',
            answer:
              "Independent simulations from researchers at the Flatiron Institute are said to validate the classical hardness of Algorithmiq's model.",
            quotes: [
              'We are seeing promising experimental results, and independent simulations from researchers at the Flatiron Institute validate its classical hardness.',
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'IBM with Algorithmiq, Flatiron Institute and BlueQubit.',
            quotes: [
              'To encourage their rigorous validation and push forward the best quantum and classical approaches, IBM, Algorithmiq , researchers at the Flatiron Institute, and BlueQubit are contributing new results to an open, community-led quantum advantage tracker to systematically monitor and verify emerging demonstrations of advantage.',
            ],
          },
        ],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 5,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 1,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 2,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 5,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 1,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 1,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 2,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'IBM-Quantum-System-Two-the-era-of-quantum-utility-is-here',
    summary:
      "IBM's December 2023 blog announces the Condor 1,121-qubit and Heron 133-qubit processors, the operational IBM Quantum System Two, Qiskit 1.0 and a roadmap extended to 2033 that reaches error-corrected Starling (2029) and Blue Jay (2033). It frames this as the start of an era of quantum utility and mentions IBM Quantum Safe, which is post-quantum cryptography.",
    date: '2023-12-04',
    topics: [
      'error-correction',
      'algorithms',
      'scalability',
      'qubit-quality',
      'speed',
      'availability',
      'accessibility',
    ],
    findings: [
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'progress',
        shown:
          'IBM introduced Condor, a 1,121 superconducting qubit processor with a 50% increase in qubit density and over a mile of cryogenic flex IO wiring in a single dilution refrigerator, with performance comparable to the 433-qubit Osprey.',
        when: '2023-12',
        organisation: 'IBM',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'We have introduced IBM Condor, a 1,121 superconducting qubit quantum processor based on our cross-resonance gate technology.',
          'Condor pushes the limits of scale and yield in chip design with a 50% increase in qubit density, advances in qubit fabrication and laminate size, and includes over a mile of high-density cryogenic flex IO wiring within a single dilution refrigerator.',
        ],
        answers: [
          {
            question: 1,
            choice: 'processor',
            answer:
              'IBM Condor, a 1,121 superconducting qubit quantum processor based on cross-resonance gate technology.',
            quotes: [
              'We have introduced IBM Condor, a 1,121 superconducting qubit quantum processor based on our cross-resonance gate technology.',
            ],
          },
          {
            question: 2,
            choice: 'superconducting',
            answer: 'Superconducting qubits using cross-resonance gate technology.',
            quotes: [
              'We have introduced IBM Condor, a 1,121 superconducting qubit quantum processor based on our cross-resonance gate technology.',
            ],
          },
          {
            question: 3,
            choice: '',
            answer: 'Condor has 1,121 superconducting qubits.',
            quotes: [
              'We have introduced IBM Condor, a 1,121 superconducting qubit quantum processor based on our cross-resonance gate technology.',
            ],
          },
          {
            question: 6,
            choice: 'demonstrated',
            answer:
              'Introduced as an innovation milestone for scale and yield, with performance comparable to Osprey.',
            quotes: [
              'With performance comparable to our previous 433-qubit Osprey, it serves as an innovation milestone, solving scale and informing future hardware design.',
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'IBM.',
            quotes: [
              'We have introduced IBM Condor, a 1,121 superconducting qubit quantum processor based on our cross-resonance gate technology.',
            ],
          },
        ],
      },
      {
        topic: 'qubit-quality',
        side: 'threat',
        direction: 'progress',
        shown:
          'The IBM Quantum Heron processor with 133 fixed-frequency qubits and tunable couplers yields a 3-5x improvement in device performance over the 127-qubit Eagle processors and virtually eliminates cross-talk.',
        when: '2023-12',
        organisation: 'IBM',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'Featuring 133 fixed-frequency qubits with tunable couplers, Heron yields a 3-5x improvement in device performance over our previous flagship 127-qubit Eagle processors, and virtually eliminates cross-talk.',
        ],
        answers: [
          {
            question: 1,
            choice: 'processor',
            answer: 'The first IBM Quantum Heron processor, on the ibm_torino quantum system.',
            quotes: [
              'Building on four years of research, we introduced the first IBM Quantum Heron processor on the ibm_torino quantum system.',
            ],
          },
          {
            question: 2,
            choice: 'other',
            answer:
              "Fixed-frequency qubits with tunable couplers, in IBM's superconducting hardware line.",
            quotes: [
              'Featuring 133 fixed-frequency qubits with tunable couplers, Heron yields a 3-5x improvement in device performance over our previous flagship 127-qubit Eagle processors, and virtually eliminates cross-talk.',
            ],
          },
          {
            question: 3,
            choice: '',
            answer: 'Heron has 133 fixed-frequency qubits.',
            quotes: [
              'Featuring 133 fixed-frequency qubits with tunable couplers, Heron yields a 3-5x improvement in device performance over our previous flagship 127-qubit Eagle processors, and virtually eliminates cross-talk.',
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'IBM.',
            quotes: [
              'Building on four years of research, we introduced the first IBM Quantum Heron processor on the ibm_torino quantum system.',
            ],
          },
        ],
      },
      {
        topic: 'availability',
        side: 'threat',
        direction: 'progress',
        shown:
          'IBM Quantum System Two, a modular platform combining cryogenic infrastructure, third-generation control electronics and classical runtime servers, is operational at Yorktown Heights with three Heron processors.',
        when: '2023-12',
        organisation: 'IBM',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'IBM Quantum System Two is the bedrock for scalable quantum computation, and is now operational at our lab in Yorktown Heights, NY.',
          'It is 22 feet wide, 12 feet high, and today features three IBM Quantum Heron processors.',
        ],
        answers: [
          {
            question: 1,
            choice: 'processor',
            answer:
              'IBM Quantum System Two, a modular-architecture platform with three Heron processors, cryogenic infrastructure, third-generation control electronics and classical runtime servers.',
            quotes: [
              'It combines cryogenic infrastructure with third-generation control electronics and classical runtime servers.',
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'IBM.',
            quotes: [
              'IBM Quantum System Two is the bedrock for scalable quantum computation, and is now operational at our lab in Yorktown Heights, NY.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'A preview of AI-based circuit compilation using reinforcement learning showed a 20-50% reduction in two-qubit gate count compared to standard heuristic methods.',
        when: '2023-12',
        organisation: 'IBM',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'IBM brings the power of AI to quantum computing with the world’s first circuit compilation service using reinforcement learning running on the IBM Quantum Platform.',
          'This initial preview demonstrates a reduction in two-qubit gate count of 20-50% compared to standard heuristic methods.',
        ],
        answers: [
          {
            question: 1,
            choice: 'other',
            answer:
              'A circuit compilation service using reinforcement learning on the IBM Quantum Platform.',
            quotes: [
              'IBM brings the power of AI to quantum computing with the world’s first circuit compilation service using reinforcement learning running on the IBM Quantum Platform.',
            ],
          },
          {
            question: 6,
            choice: 'demonstrated',
            answer: 'Demonstrated in an initial preview (alpha) for Premium Users.',
            quotes: [
              'This initial preview demonstrates a reduction in two-qubit gate count of 20-50% compared to standard heuristic methods.',
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'IBM.',
            quotes: [
              'IBM brings the power of AI to quantum computing with the world’s first circuit compilation service using reinforcement learning running on the IBM Quantum Platform.',
            ],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'progress',
        shown:
          'The roadmap targets Starling in 2029, executing 100 million gates over 200 qubits with error correction based on the Gross code, and Blue Jay by 2033 executing 1 billion gates across 2,000 qubits.',
        when: '2029 to 2033',
        organisation: 'IBM',
        status: 'roadmap',
        claimSource: 'own work',
        quotes: [
          'Then, in 2029, we hit an inflection point: executing 100 million gates over 200 qubits with our Starling processor employing error correction based on the novel Gross code.',
          'This is followed by Blue Jay, a system capable of executing 1 billion gates across 2,000 qubits by 2033.',
        ],
        answers: [
          {
            question: 3,
            choice: '',
            answer:
              'Targets of 200 qubits for Starling (2029) and 2,000 qubits for Blue Jay (2033).',
            quotes: [
              'Then, in 2029, we hit an inflection point: executing 100 million gates over 200 qubits with our Starling processor employing error correction based on the novel Gross code.',
              'This is followed by Blue Jay, a system capable of executing 1 billion gates across 2,000 qubits by 2033.',
            ],
          },
          {
            question: 6,
            choice: 'roadmap',
            answer:
              'A roadmap target: Starling in 2029 with 100 million gates over 200 qubits, and Blue Jay by 2033 with 1 billion gates across 2,000 qubits.',
            quotes: [
              'Then, in 2029, we hit an inflection point: executing 100 million gates over 200 qubits with our Starling processor employing error correction based on the novel Gross code.',
              'This is followed by Blue Jay, a system capable of executing 1 billion gates across 2,000 qubits by 2033.',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'progress',
        shown:
          'IBM reports executing quantum circuits beyond the reach of brute-force classical simulation, with no known a priori answer, at a scale of 100 qubits and 3,000 gates.',
        when: '2023',
        organisation: 'IBM',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'We demonstrated that quantum computers could run circuits beyond the reach of brute-force classical simulations.',
          'For the first time, we have hardware and software capable of executing quantum circuits with no known a priori answer at a scale of 100 qubits and 3,000 gates.',
        ],
        answers: [
          {
            question: 1,
            choice: 'algorithm-run',
            answer:
              'Quantum circuits run at a scale of 100 qubits and 3,000 gates that are beyond brute-force classical simulation.',
            quotes: [
              'For the first time, we have hardware and software capable of executing quantum circuits with no known a priori answer at a scale of 100 qubits and 3,000 gates.',
            ],
          },
          {
            question: 3,
            choice: '',
            answer: 'The circuits ran at a scale of 100 qubits and 3,000 gates.',
            quotes: [
              'For the first time, we have hardware and software capable of executing quantum circuits with no known a priori answer at a scale of 100 qubits and 3,000 gates.',
            ],
          },
          {
            question: 6,
            choice: 'demonstrated',
            answer: 'Demonstrated in an experiment published earlier in 2023.',
            quotes: [
              'We demonstrated that quantum computers could run circuits beyond the reach of brute-force classical simulations.',
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'IBM.',
            quotes: [
              'But earlier this year, we published an experiment A new paper from IBM and UC Berkeley shows a path toward useful quantum computing.',
            ],
          },
        ],
      },
      {
        topic: 'accessibility',
        side: 'general',
        direction: 'progress',
        shown:
          'IBM makes 100+ qubit systems available across its access plans: Open Plan (free), Pay-As-You-Go, Premium (reserved capacity) and Dedicated Service at partner locations.',
        when: '2023-12',
        organisation: 'IBM',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'Now, we make 100+ qubit systems available on our Open Plan to provide free access to start your quantum journey, on our Pay-As-You-Go Plan, on our Premium Plan that provides reserved capacity, and on our Dedicated Service which provides a dedicated managed system deployed at our partners’ locations.',
        ],
        answers: [],
      },
      {
        topic: 'speed',
        side: 'general',
        direction: 'progress',
        shown:
          'A new batch execution mode yields up to a 5x improvement in execution time relative to single-job submission when running multiple independent jobs.',
        when: '2023-12',
        organisation: 'IBM',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'To further optimize throughput when executing multiple independent jobs, we introduce batch mode — a new execution mode yielding up to a 5x improvement in execution time relative to single-job submission.',
        ],
        answers: [],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 5,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 2,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 4,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 4,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 5,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'Implementation-of-a-Hybrid-QKD-PQC-Network-and-Applications',
    summary:
      'The paper reports on the design, implementation and evaluation of the Austrian EuroQCI QKD testbed, focusing on a hybrid QKD/post-quantum key management system and three QKD-enabled applications. It describes deployment in a four-node metropolitan testbed and a 200 km trusted-node link, with performance measurements for the network and the hybrid KMS.',
    date: '2026-05',
    topics: ['availability'],
    findings: [
      {
        topic: 'availability',
        side: 'protection',
        direction: 'progress',
        shown:
          'The Austrian EuroQCI testbed was deployed as a national network comprising a four-node metropolitan testbed and a 200 km long-distance link with trusted nodes, with hybrid KMS and three QKD-enabled applications integrated and measured.',
        when: '2026',
        organisation:
          'Austrian EuroQCI testbed team (authors: Döberl, Eibner, Hübel, Kos, Kutschera, Laschet et al.)',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'Finally, we describe the deployment of these solutions in a national network comprising a four-node metropolitan testbed and a 200 km long-distance link with trusted nodes, and provide performance measurements for both the network and the hybrid KMS.',
          'Together, these results demonstrate the feasibility of integrating QKD into heterogeneous applications and hybrid cryptographic infrastructures.',
        ],
        answers: [
          {
            question: 1,
            choice: 'network-link',
            answer:
              'A national QKD testbed with a four-node metropolitan network and a 200 km long-distance trusted-node link, plus a hybrid key management system and three QKD-enabled applications.',
            quotes: [
              'Finally, we describe the deployment of these solutions in a national network comprising a four-node metropolitan testbed and a 200 km long-distance link with trusted nodes, and provide performance measurements for both the network and the hybrid KMS.',
            ],
          },
          {
            question: 6,
            choice: 'demonstrated',
            answer:
              'The deployment is described as demonstrated, with performance measurements reported.',
            quotes: [
              'Together, these results demonstrate the feasibility of integrating QKD into heterogeneous applications and hybrid cryptographic infrastructures.',
            ],
          },
          {
            question: 11,
            choice: 'pilot',
            answer:
              'A national Austrian EuroQCI testbed with a four-node metropolitan network and a 200 km trusted-node link, running QKD-enabled secret-sharing storage, Jitsi group-key and WireGuard VPN applications.',
            quotes: [
              'Finally, we describe the deployment of these solutions in a national network comprising a four-node metropolitan testbed and a 200 km long-distance link with trusted nodes, and provide performance measurements for both the network and the hybrid KMS.',
            ],
          },
          {
            question: 17,
            choice: 'academic-group',
            answer:
              'The Austrian EuroQCI testbed authors, a research team presenting at an IEEE conference.',
            quotes: [
              'First, we introduce a hybrid key management system (KMS) that combines QKD-derived keys in a decentralized architecture with post-quantum authenticated key exchange, enabling end-to-end hybrid keys while reducing trust assumptions in intermediate nodes.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'availability',
        side: 'protection',
        direction: 'limitation',
        shown:
          'The long-distance 200 km link relies on trusted nodes, and the hybrid key management system was designed to reduce trust assumptions in intermediate nodes by combining QKD keys with post-quantum authenticated key exchange.',
        when: '2026',
        organisation: 'Austrian EuroQCI testbed team',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'First, we introduce a hybrid key management system (KMS) that combines QKD-derived keys in a decentralized architecture with post-quantum authenticated key exchange, enabling end-to-end hybrid keys while reducing trust assumptions in intermediate nodes.',
          'Finally, we describe the deployment of these solutions in a national network comprising a four-node metropolitan testbed and a 200 km long-distance link with trusted nodes, and provide performance measurements for both the network and the hybrid KMS.',
        ],
        answers: [
          {
            question: 15,
            choice: 'dependency',
            answer:
              'The 200 km link depends on trusted nodes, and the hybrid KMS is introduced to reduce trust assumptions in intermediate nodes.',
            quotes: [
              'First, we introduce a hybrid key management system (KMS) that combines QKD-derived keys in a decentralized architecture with post-quantum authenticated key exchange, enabling end-to-end hybrid keys while reducing trust assumptions in intermediate nodes.',
              'Finally, we describe the deployment of these solutions in a national network comprising a four-node metropolitan testbed and a 200 km long-distance link with trusted nodes, and provide performance measurements for both the network and the hybrid KMS.',
            ],
          },
        ],
        technology: 'qkd',
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 1,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 1,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 1,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 1,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 1,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'LDPC-cat-codes-for-low-overhead-quantum-computing-in-2D',
    summary:
      'The paper proposes a fault-tolerant architecture that concatenates bosonic cat qubits (bit-flips exponentially suppressed) with 2D-local classical LDPC phase-flip codes, found by numerical search, giving much higher encoding rates than repetition codes while keeping short-range connectivity and low-weight stabilizers. Simulations estimate that 100 logical qubits at logical error ≤10^-8 per cycle need 758 cat qubits, and RSA-2048 factoring would need fewer than 100,000 cat qubits in about 7 days under the stated hardware assumptions.',
    date: '2024-01-17',
    topics: ['error-correction', 'algorithms', 'scalability', 'qubit-quality'],
    findings: [
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'progress',
        shown:
          'A [165+8ℓ, 34+2ℓ, 22] 2D-local phase-flip LDPC code family on cat qubits encodes 100 logical qubits with total logical error ≤10^-8 per cycle on a 758 cat qubit chip, 2.8x fewer qubits than the repetition cat code and 44x fewer than the surface code (simulated, assuming κ1/κ2=10^-4).',
        when: '2024-01',
        organisation: 'Alice & Bob, ENS, Inria, Université de Lorraine',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Assuming a physical phase-flip error probability ϵ ≈ 0.1%, our [165 + 8ℓ, 34 + 2ℓ, 22] code family allows to encode 100 logical qubits with a total logical error probability (including both logical phase-flip and bit-flip) per cycle and per logical qubit ϵL ≤ 10−8 on a 758 cat qubit chip.',
          'More precisely, assuming a ratio between the rates of singlephoton loss and two-photon stabilisation κ1/κ2 = 10−4, we showed how a processor with 100 logical qubits used as a memory with a logical error probability per cycle and per logical qubit of ϵL ≤ 10−8 could be built using only 758 cat qubits, a reduction by a factor of 2.8 compared to the architecture based on repetition codes.',
        ],
        answers: [
          {
            question: 1,
            choice: 'logical-qubits',
            answer:
              'A cat-qubit architecture concatenated in 2D-local phase-flip LDPC codes, with a repetition-code computing layer for logical gates; it was designed and simulated, not built.',
            quotes: [
              'We find that employing such phase-flip LDPC codes provides two major advantages.',
            ],
          },
          {
            question: 2,
            choice: 'superconducting',
            answer: 'Dissipatively stabilised bosonic cat qubits on superconducting circuits.',
            quotes: [
              'An alternative approach to reduce the hardware overhead of fault-tolerance is to use bosonic cat qubits where bit-flip errors are exponentially suppressed by design.',
            ],
          },
          {
            question: 3,
            choice: '',
            answer:
              '758 cat qubits in total for 100 logical qubits (429 data cat qubits plus ancillas).',
            quotes: [
              'Thus, the code is expected to achieve a total error probability ϵL = 2.5 × 10−9, with 429 data cat qubits, for a total number of 758 cat qubits.',
            ],
          },
          {
            question: 6,
            choice: 'simulated',
            answer:
              'Numerical circuit-level simulation, extrapolated to κ1/κ2=10^-4, which is a hardware target not yet reached.',
            quotes: [
              'Therefore, we deem a value around κ1/κ2 = 10−4 may be achieved when the platform reaches its experimental maturity.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Under the same hardware assumptions (κ1/κ2=10^-5) as the repetition cat code estimate, factoring RSA-2048 would need 95,941 cat qubits (under 100,000) instead of 349,133, with run time rising from 4 to 7 days.',
        when: '2024-01',
        organisation: 'Alice & Bob, ENS, Inria, Université de Lorraine',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Replacing the distance d = 15 repetition codes by the dense [24885, 6214, 22] code of the [165 + 8ℓ, 34 + 2ℓ, 22] family in the memory block, the total number of cat qubits in the architecture decreases from 349 133 cat qubits [4] to 95 941 cat qubits (code available here [103]).',
          'The computation time increases from 4 to 7 days, as a consequence of the weight-4 stabilizers (instead of weight2) that increases the error correction cycle time from Tcycle = 500 ns to Tcycle = 900 ns.',
        ],
        answers: [
          {
            question: 7,
            choice: 'rsa',
            answer: "RSA with 2048-bit integers, via Shor's algorithm.",
            quotes: [
              "In order to estimate the total number of cat qubits required to factorize a 2048-bit RSA integers, we rely on the implementation of Shor's algorithm described in [102] and adapted to the cat qubit architectures in [4], as the set of logical gates is identical.",
            ],
          },
          {
            question: 9,
            choice: '',
            answer:
              'Reduces the earlier estimate of 349,133 cat qubits and 4 days to 95,941 cat qubits and 7 days.',
            quotes: [
              'Replacing the distance d = 15 repetition codes by the dense [24885, 6214, 22] code of the [165 + 8ℓ, 34 + 2ℓ, 22] family in the memory block, the total number of cat qubits in the architecture decreases from 349 133 cat qubits [4] to 95 941 cat qubits (code available here [103]).',
            ],
          },
        ],
      },
      {
        topic: 'qubit-quality',
        side: 'threat',
        direction: 'progress',
        shown:
          'Experiments reached a cat-qubit bit-flip time of 15 s at 11.3 photons (phase-flip time 4.9×10^-7 s) and a κ1/κ2 ratio of 6.5×10^-3, versus the 10^-4 assumed by the architecture.',
        when: '2023',
        organisation: 'Experimental cat-qubit groups',
        status: 'demonstrated',
        claimSource:
          'relayed from Quantum control of a cat-qubit with bit-flip times exceeding ten seconds (Réglade et al.) and Marquet et al. (2023), cited in the document',
        quotes: [
          'This was demonstrated in a recent experiment [55], where a bit-flip time of TX = 15 s was observed for a cat qubit with n̄ = 11.3 photons (for a corresponding phase-flip rate of TZ = 4.9 × 10−7 s).',
          'Since this work, progress in cat qubit circuit engineering has allowed to increase this ratio by more than two orders of magnitude to achieve more recently a ratio κ1/κ2 = 6.5 × 10−3 (κ2/2π = 2.16 MHz, κ1/2π = 14 kHz) [56].',
        ],
        answers: [
          {
            question: 5,
            choice: '',
            answer: 'Bit-flip time of 15 s with phase-flip time of 4.9×10^-7 s at 11.3 photons.',
            quotes: [
              'This was demonstrated in a recent experiment [55], where a bit-flip time of TX = 15 s was observed for a cat qubit with n̄ = 11.3 photons (for a corresponding phase-flip rate of TZ = 4.9 × 10−7 s).',
            ],
          },
          {
            question: 6,
            choice: 'demonstrated',
            answer:
              'Demonstrated experimentally; the architecture assumes a bit-flip time of about 13 minutes, which is not yet reached.',
            quotes: [
              'The ϵL ≤ 10−8 target corresponds to a physical bit-flip time at the level of the cat qubit of TX ∼ 13 minutes, which we deem to be reasonably close to the bit-flip times already demonstrated experimentally [54– 56].',
            ],
          },
        ],
      },
      {
        topic: 'qubit-quality',
        side: 'threat',
        direction: 'limitation',
        shown:
          'The architecture relies on bias-preserving physical gates (e.g. CNOT) and robust bit-flip suppression on a multi-cat-qubit chip, neither yet experimentally demonstrated; the cause of bit-flip saturation near tens of seconds is unclear.',
        when: '2024-02',
        organisation: 'Alice & Bob, ENS, Inria, Université de Lorraine',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'An important assumption that our architecture relies on is that all of the physical gates applied to the cat qubit preserve the noise bias, which has yet to be experimentally demonstrated, e.g. for the two-qubit CNOT gate, although recent progress towards this goal has been made [90].',
          'Furthermore, the demonstration of robust suppression of bit-flips in a multi-cat qubit chip also needs to be done.',
          'The exact physical error channel causing the bit-flip saturation at a scale of a few tens of seconds remains unclear.',
        ],
        answers: [
          {
            question: 15,
            choice: 'unvalidated-claim',
            answer:
              'Noise-bias preservation of gates such as CNOT and multi-cat-qubit bit-flip suppression remain to be demonstrated.',
            quotes: [
              'An important assumption that our architecture relies on is that all of the physical gates applied to the cat qubit preserve the noise bias, which has yet to be experimentally demonstrated, e.g. for the two-qubit CNOT gate, although recent progress towards this goal has been made [90].',
            ],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'limitation',
        shown:
          'The cat-qubit phase-flip code architecture has no conventional threshold, because the physical phase-flip rate grows linearly with photon number, and it does not correct bit-flips at the code level; in circuit-level noise the threshold of weight-4 codes is roughly halved compared with the weight-2 repetition code.',
        when: '2024-02',
        organisation: 'Alice & Bob, ENS, Inria, Université de Lorraine',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Also, observe that this architecture does not have a conventional threshold, as the physical phase-flip rate of cat qubits increases linearly with the average photon number, eventually surpassing the phase-flip threshold of the repetition code (this fact is not limiting in practice, as discussed in Appendix A).',
          'In Figure 5(b), we see that, under generic circuit-level phaseflip noise, the threshold of cellular automaton codes is divided by a factor two.',
        ],
        answers: [
          {
            question: 15,
            choice: 'error-rates',
            answer:
              "There is no conventional threshold, and the weight-4 codes' circuit-level threshold is divided by a factor two relative to the repetition code.",
            quotes: [
              'In Figure 5(b), we see that, under generic circuit-level phaseflip noise, the threshold of cellular automaton codes is divided by a factor two.',
            ],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'progress',
        shown:
          'Numerical search found 2D-local classical phase-flip LDPC codes with up to 5.5x the encoding-rate benefit kd/n over repetition codes, e.g. a [136, 34, 22] code with kd/n=5.5, using weight-4 stabilizers.',
        when: '2024-01',
        organisation: 'Alice & Bob, ENS, Inria, Université de Lorraine',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'This optimized code reduces the overhead by a factor kd/n = 5.5 for distance d = 22, nearly doubling the performance over the previously existing cellular automaton codes.',
        ],
        answers: [
          {
            question: 4,
            choice: '',
            answer:
              'The [136, 34, 22] code encodes 34 logical qubits in 136 physical qubits at distance 22.',
            quotes: [
              'We show the precise layout of one of the interesting codes we found, [136, 34, 22] in Figure 4.',
            ],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'progress',
        shown:
          'A universal logical gate set can be implemented on the high-rate phase-flip codes using a second layer of repetition-code logical qubits with only local, short-range connectivity (design, not yet demonstrated).',
        when: '2024-02',
        organisation: 'Alice & Bob, ENS, Inria, Université de Lorraine',
        status: 'roadmap',
        claimSource: 'own work',
        quotes: [
          'We have shown how a universal set of logical gates could be achieved with a computing layer containing ancillary logical qubits encoded in repetition codes, without sacrificing locality and with only a slight increase in connectivity.',
          'A full assessment of the slowdown incurred when compiling circuits on this architecture remains to be done.',
        ],
        answers: [],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Real-time decoding for these codes is an open problem: BP+OSD with OSD order 60 and up to 10,000 BP iterations was used offline, and no efficient real-time decoder is available.',
        when: '2024-02',
        organisation: 'Alice & Bob, ENS, Inria, Université de Lorraine',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Finally, the construction of an efficient decoder for our codes that could be integrated into the architecture of the quantum processor to decode syndromes in real-time is still an open research problem.',
          'The question of real-time decoding and a possibly faster or more efficient decoder for these very structured codes remains an open question.',
        ],
        answers: [],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Logical gates have parallelization constraints: two logical CNOTs with different targets cannot run simultaneously if their control qubits overlap.',
        when: '2024-02',
        organisation: 'Alice & Bob, ENS, Inria, Université de Lorraine',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Note that this scheme can be extended to realize multiple-target controlled NOT gate CXLk [4], or several CNOT gates sharing the same target in parallel, but that it is not possible to apply simultaneously two logical CNOT gates with different target logical qubits if their respective logical control qubit overlap.',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'Parallelization of logical CNOT gates is constrained, so some slowdown is expected, not yet quantified.',
            quotes: [
              'A full assessment of the slowdown incurred when compiling circuits on this architecture remains to be done.',
            ],
          },
        ],
      },
      {
        topic: 'qubit-quality',
        side: 'threat',
        direction: 'progress',
        shown:
          'Earlier cat-qubit experiments showed exponential bit-flip suppression by up to a factor of 300, saturating near 5 photons at a bit-flip lifetime of 10^-3 s.',
        when: '2020',
        organisation: 'Lescanne et al.',
        status: 'demonstrated',
        claimSource: 'relayed from Lescanne et al. [53]',
        quotes: [
          'The subsequent experiments replaced this two-photon exchange circuit with an Asymmetrically Threaded SQUID (nicknamed ATS) that removed most of these parasitic interactions, and demonstrated the exponential suppression of bit-flips by up to a factor of 300 [53].',
        ],
        answers: [],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 1,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 1,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 1,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 1,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 1,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 2,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 1,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 1,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 3,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'Layered-architecture-for-quantum-computing',
    summary:
      'The paper proposes a five-layer architecture for a fault-tolerant quantum computer built on surface-code error correction and a new hardware platform of optically controlled quantum dot electron spins (QuDOS). It estimates the resources and run time for factoring a 1024-bit integer and simulating the alanine molecule on this design, finding run times of days.',
    date: '2010-10-24',
    topics: ['error-correction', 'algorithms', 'scalability', 'qubit-quality', 'speed', 'timeline'],
    findings: [
      {
        topic: 'timeline',
        side: 'threat',
        direction: 'progress',
        shown:
          "On the proposed QuDOS architecture, Shor's algorithm factoring a 1024-bit number is estimated to take 1.81 days, with 4.54×10^8 quantum dots, code distance 31 and 6144 application qubits.",
        when: '2012',
        organisation:
          'Jones, Van Meter, Fowler, McMahon, Kim, Ladd, Yamamoto (Stanford, Keio, Melbourne, Duke, NII)',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Using this concrete hardware platform, we provide resource analysis for executing fault-tolerant quantum algorithms for integer factoring and quantum simulation, finding that the quantum dot architecture we study could solve such problems on the timescale of days.',
        ],
        answers: [
          {
            question: 6,
            choice: 'simulated',
            answer: 'It is a resource analysis of a proposed design, not a built machine.',
            quotes: [
              'A rigorous system design is beyond the scope of the present work, but we consider the computing resources required for each application in sufficient detail that one may gauge the engineering effort necessary to design a quantum computer based on QuDOS technology.',
            ],
          },
          {
            question: 7,
            choice: 'rsa',
            answer: "Shor's algorithm factoring a 1024-bit integer, which would compromise RSA.",
            quotes: [
              'Solving the factoring problem efficiently would compromise the RSA cryptosystem [116].',
            ],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Factoring a 1024-bit integer needs an error per gate of order 10^-15, infeasible on faulty hardware; with virtual-gate error 10^-3 and threshold 9×10^-3, the surface code needs distance 31 and 6240 virtual qubits per logical qubit, so 4.54×10^8 virtual qubits in total.',
        when: '2012',
        organisation: 'Jones et al.',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'In Section VI B we analyze an implementation of Shor’s factoring algorithm requiring an error-per-gate of order 10−15 , which is simply infeasible on faulty hardware, even using Layer 2 techniques like dynamical decoupling.',
          'Combining the size of quantum computations with the requirements of error correction means that large-scale quantum computing architectures will require millions or billions of virtual qubits (and hence physical qubits).',
        ],
        answers: [
          {
            question: 15,
            choice: 'error-rates',
            answer:
              'Error rates must be well below threshold, otherwise the code distance and machine size become impractically large; the error per virtual gate should be below 0.2 of threshold.',
            quotes: [
              'Equation (2) illustrates that the error per virtual gate should be εV < 0.2εthresh ; otherwise, the code distance, and hence size of the quantum computer, will be impractically large.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'limitation',
        shown:
          "Magic-state distillation dominates the cost: about 90% of a machine running Shor's algorithm must be devoted to distillation factories, with roughly 10 background qubits per algorithm qubit, and a 10^5-logical-qubit machine slows down sharply beyond 2048-bit keys.",
        when: '2012',
        organisation: 'Jones et al.',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'For this instance of Shor’s algorithm, about 90% of the machine should be devoted to distillation; if insufficient resources are devoted to distillation, performance of the factoring algorithm plummets.',
          'In particular, for every qubit used by the algorithm, approximately 10 qubits are working in the background to generate the necessary distilled ancillas.',
        ],
        answers: [
          {
            question: 15,
            choice: 'scaling',
            answer:
              'A machine limited to 10^5 logical qubits slows down for keys of 2048 bits and higher because it cannot distill ancillas fast enough.',
            quotes: [
              'For the fixed-size quantum computer, the runtime begins to grow faster than the minimal circuit depth when factoring numbers 2048 bits and higher.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'A logical S gate can be built without measurement using a reusable |Y> ancilla and four fundamental gates, so the |Y> ancilla is not consumed, reducing the number of costly state distillations.',
        when: '2012',
        organisation: 'Jones et al. (circuit originally from Aliferis, Ref. 97)',
        status: 'simulated',
        claimSource: 'relayed from Ref. [97] (Aliferis)',
        quotes: [
          'The circuit uses only four fundamental gates and, unlike the previous technique, is deterministic because measurement is not needed.',
          'Moreover, since S gates are used frequently in quantum algorithms, this improved gate construction substantially reduces the complexity of a quantum computer since fewer of the resource-intensive state distillations are necessary.',
        ],
        answers: [
          {
            question: 9,
            choice: '',
            answer:
              'It replaces a method that consumed a distilled |Y> ancilla for each S gate with one that reuses the ancilla, lowering distillation cost.',
            quotes: [
              'However, this approach forces the quantum computer to distill a high-fidelity |Y i ancilla for each S gate, which can be very costly in both fundamental gates and qubits.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          "Simulating the alanine molecule's ground state in first-quantized form needs 6650 application qubits, 1.27×10^9 Toffoli gates, 15860 distillation qubits and 1.40×10^8 quantum dots, for 13.7 days, with run time scaling linearly in problem size.",
        when: '2012',
        organisation: 'Jones et al.',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Note that the calculation time scales linearly in problem size, as opposed to the exponential scaling seen in classical methods.',
        ],
        answers: [],
      },
      {
        topic: 'qubit-quality',
        side: 'threat',
        direction: 'progress',
        shown:
          'In simulation, the custom 8H dynamical decoupling sequence outperforms Carr-Purcell and Uhrig decoupling for QuDOS, and extends the electron-spin dephasing time from about 2 ns to the microsecond regime.',
        when: '2012',
        organisation: 'Jones et al.',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Because this sequence is specifically designed to account for the errors particular to QuDOS, the performance exceeds that of the more common dynamical decoupling schemes.',
          'This dephasing time is insufficient for quantum error correction in Layer 3, so this system must be augmented with dynamical decoupling techniques [74, 75], which extend the dephasing time of the virtual qubit into the microsecond regime [65].',
        ],
        answers: [
          {
            question: 2,
            choice: 'spin',
            answer: 'Electron spins in InGaAs self-assembled quantum dots, controlled optically.',
            quotes: ['The QuDOS platform uses electron spins within quantum dots for qubits.'],
          },
          {
            question: 5,
            choice: '',
            answer:
              'Virtual gates target infidelity below 10^-3, which requires laser pulse errors under 1% for adequately low virtual-qubit memory error.',
            quotes: [
              'Since we aim to execute virtual gates with 1 − F < 10−3 , laser pulse errors must be less than 1% in order for the virtual qubit memory error rate to be adequately low.',
            ],
          },
          {
            question: 6,
            choice: 'simulated',
            answer: 'The 8H performance comparison is a simulation.',
            quotes: ['Fig. 8 shows the simulated effectiveness of 8H as compared to CP and UDD.'],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'limitation',
        shown:
          'The 2-qubit gate for QuDOS is the hardest hardware element and still under development, with estimated cooperativity not high enough for fault-tolerant error rates, and the QND measurement scheme is also still under experimental development.',
        when: '2012',
        organisation: 'Jones et al.',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'The construction of a practical, scalable 2-qubit gate in QuDOS remains the most challenging element of the hardware, and various methods are currently under development.',
          'While existing cooperativity factors achieved this way are not estimated to be high enough to produce quantum gates with error rates sufficiently low for fault-tolerant quantum computing, advanced control techniques and multi-spin encodings (such as for “virtual qubits”; see Section III) may enable this technology to function with acceptable error rates.',
        ],
        answers: [
          {
            question: 15,
            choice: 'error-rates',
            answer:
              'The 2-qubit gate and QND readout are not yet demonstrated, and existing cooperativity is not estimated to be sufficient for fault-tolerant error rates.',
            quotes: [
              'QuDOS will require a QND measurement scheme which is still under experimental development.',
            ],
          },
        ],
      },
      {
        topic: 'speed',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Physical operations take tens of picoseconds to 32 ns (Hadamard pulse 14 ps, entangling operation 32 ns, QND measurement 1 ns) while an application-layer Toffoli gate takes 930 µs (31 logical gate cycles), a slowdown of about six orders of magnitude from nanoseconds to milliseconds.',
        when: '2012',
        organisation: 'Jones et al.',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Using the analysis in the preceding sections, an Application-layer Toffoli gate in QuDOS has an execution time of 930 µs (31 logical gate cycles including the S gate circuits, discussed in Section VII).',
          'In this context, a quantum computer needs very fast physical operations.',
        ],
        answers: [],
      },
      {
        topic: 'speed',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Surface-code syndrome processing must be done by classical hardware within about 10 µs, which is nontrivial, though recent work suggests improved software plus custom hardware can meet it.',
        when: '2012',
        organisation: 'Devitt et al.; Fowler et al. (relayed)',
        status: 'assessment',
        claimSource: 'relayed from Devitt et al. [37] and Fowler et al. [96, 123]',
        quotes: [
          'Devitt et al. [37] and Fowler et al. [96, 123] examined this problem, finding that the processing requirements for surface code error correction are not trivial; performing these calculations “live” where the results may be needed within e.g. 10 µs could be one of the more important problems for engineering a quantum computer.',
          'Still, the recent progress in this area suggests that some combination of improved algorithm software and custom hardware can achieve the necessary performance [123].',
        ],
        answers: [],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 1,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 1,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 2,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 1,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 1,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 3,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'Logical-computation-demonstrated-with-a-neutral-atom-quantum',
    summary:
      'Microsoft Quantum and Atom Computing report fault-tolerant computation on a 256-qubit neutral ytterbium-atom processor, using erasure conversion so that key errors become detectable atom loss. They entangle 24 logical qubits in 48 atoms and run Bernstein-Vazirani on up to 28 logical qubits in 112 atoms with better-than-physical error rates.',
    date: '2024-11-18',
    topics: ['error-correction', 'algorithms', 'scalability', 'qubit-quality', 'stability'],
    findings: [
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'progress',
        shown:
          'A 24-logical-qubit encoded cat state was prepared with the J4,2,2K code in 48 atoms; with error detection and loss correction pX+pZ=26.6(+3.3/-3.1)% versus 42.0(+11.3/-10.1)% for the unencoded baseline.',
        when: 'not stated',
        organisation: 'Microsoft Quantum and Atom Computing',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'We demonstrate the entanglement of 24 logical qubits encoded into 48 atoms, at once catching errors and correcting for, on average 1.8, lost atoms.',
          'We find that for the encoded cat state, using error detection and loss correction, pX + pZ = 26.6+3.3 −3.1 %, while for the unencoded baseline pX + pZ = +11.3 42.0−10.1 %.',
        ],
        answers: [
          {
            question: 2,
            choice: 'neutral-atom',
            answer: 'Individual neutral Ytterbium atoms (171Yb nuclear spin qubits).',
            quotes: [
              'We demonstrate fault-tolerant quantum computation on a quantum processor with 256 qubits, each an individual neutral Ytterbium atom.',
            ],
          },
          {
            question: 6,
            choice: 'demonstrated',
            answer: 'Demonstrated experimentally.',
            quotes: ['We prepare a cat state on 24 logical qubits, encoded in 48 atoms (Fig. 3).'],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'progress',
        shown:
          'With loss detection (no initial loss) the 24-logical-qubit cat state total error fell from 29.5(3.0)% to 10.2(+6.6/-4.7)%; atom loss during the circuit remains a major cause of logical errors.',
        when: 'not stated',
        organisation: 'Microsoft Quantum and Atom Computing',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'Figure 6 shows how conditioning on at most k lost qubits, for k = 0, 1, . . ., allows an interpolation between the different encoded results in Fig. 3; in particular, conditioning on no loss reduces the total error from 29.5(3.0)% to 10.2+6.6 −4.7 %.',
          'Still, circuit loss is a major cause of logical errors.',
        ],
        answers: [
          {
            question: 4,
            choice: '',
            answer:
              'Total error of the 24-logical-qubit cat state dropped from 29.5(3.0)% to 10.2(+6.6/-4.7)% when conditioning on no loss.',
            quotes: [
              'Figure 6 shows how conditioning on at most k lost qubits, for k = 0, 1, . . ., allows an interpolation between the different encoded results in Fig. 3; in particular, conditioning on no loss reduces the total error from 29.5(3.0)% to 10.2+6.6 −4.7 %.',
            ],
          },
          {
            question: 15,
            choice: 'error-rates',
            answer:
              'Circuit atom loss is a major cause of logical errors; trials with logical errors had averages of 2.4 and 2.7 losses in X and Z bases.',
            quotes: ['Still, circuit loss is a major cause of logical errors.'],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Fault-tolerant encoded Bernstein-Vazirani was run on up to 28 logical qubits in 112 atoms (170 CZ gates for n=27); for s=1^27 the encoded success probability was 91.4(3)%, beating the unencoded algorithm.',
        when: 'not stated',
        organisation: 'Microsoft Quantum and Atom Computing',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'We also implement the Bernstein-Vazirani algorithm with up to 28 logical qubits encoded into 112 atoms, showing better-than-physical error rates.',
          'On s = 127 , the 91.4(3)% success probability for the encoded circuit beats the unencoded algorithm.',
        ],
        answers: [
          {
            question: 1,
            choice: 'algorithm-run',
            answer:
              'Fault-tolerant encoded Bernstein-Vazirani algorithm on up to 28 logical qubits in 112 atoms, the first encoded implementation and the longest string length (n=27).',
            quotes: [
              'Our fault-tolerant, encoded implementation of the Bernstein-Vazirani algorithm is the first to date, and has the largest length, n = 27.',
            ],
          },
          {
            question: 2,
            choice: 'neutral-atom',
            answer: 'Neutral Ytterbium atoms.',
            quotes: [
              'We demonstrate fault-tolerant quantum computation on a quantum processor with 256 qubits, each an individual neutral Ytterbium atom.',
            ],
          },
          {
            question: 4,
            choice: '',
            answer:
              'Up to 28 logical qubits (n=27 plus ancilla) in J4,1,2K blocks with 91.4(3)% success for s=1^27.',
            quotes: [
              'The largest case, n = 27, has 28 logical qubits, 112 atoms and 170 CZ gates.',
              'On s = 127 , the 91.4(3)% success probability for the encoded circuit beats the unencoded algorithm.',
            ],
          },
          {
            question: 6,
            choice: 'demonstrated',
            answer: 'Demonstrated.',
            quotes: [
              'We also implement the Bernstein-Vazirani algorithm with up to 28 logical qubits encoded into 112 atoms, showing better-than-physical error rates.',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'progress',
        shown:
          'A 256-qubit neutral-atom processor with atom movement giving all-to-all connectivity and up to 8 parallel two-qubit gate pairs; a 40-qubit unencoded cat state exceeded the entanglement threshold with 62(+5/-6)% fidelity, the largest with neutral atoms.',
        when: 'not stated',
        organisation: 'Microsoft Quantum and Atom Computing',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'We demonstrate fault-tolerant quantum computation on a quantum processor with 256 qubits, each an individual neutral Ytterbium atom.',
          'The 62+5 −6 % fidelity of our 40-qubit cat state is not adjusted for measurement errors.',
        ],
        answers: [
          {
            question: 1,
            choice: 'processor',
            answer:
              'A 256-atom programmable processor with atom movement enabling arbitrary connectivity; 40-qubit cat state prepared.',
            quotes: ['Full connectivity is enabled by atom movement.'],
          },
          {
            question: 2,
            choice: 'neutral-atom',
            answer: '171Yb neutral atoms with qubits in ground-state nuclear spin.',
            quotes: [
              '171 Yb atoms, each giving a physical qubit in the ground-state nuclear spin, can occupy tweezer traps within either a register array or an interaction zone (IZ).',
            ],
          },
          {
            question: 3,
            choice: '',
            answer: 'Up to 256 atoms available for computation.',
            quotes: ['For this work, up to 256 atoms are available for computation.'],
          },
          {
            question: 6,
            choice: 'demonstrated',
            answer: 'Demonstrated.',
            quotes: [
              'Restricting the analysis to only those trials where all atoms survived, the cat states exceed the entanglement threshold up to n = 40.',
            ],
          },
        ],
      },
      {
        topic: 'qubit-quality',
        side: 'threat',
        direction: 'progress',
        shown:
          'Benchmarked two-qubit gate infidelity of 0.56(15)% (static IRB), 0.39(10)% with moves and 0.35(5)% without moves; single-qubit Clifford error 6.7e-4.',
        when: 'not stated',
        organisation: 'Microsoft Quantum and Atom Computing',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'Fits to IRB data taken out to depth 34 indicate an infidelity per CZ gate of 0.56(15)% and additional loss and population leakage outside of the qubit subspace of 0.27(6)%.',
          'From this, we extract a per-CZ gate error of 0.39(10)% and loss of 0.75(10)%.',
        ],
        answers: [],
      },
      {
        topic: 'qubit-quality',
        side: 'threat',
        direction: 'progress',
        shown:
          'Erasure conversion makes key two-qubit gate errors appear as atom loss detectable by imaging; leakage conversion to loss was >99% for the clock state and about 70% for the Rydberg state.',
        when: 'not stated',
        organisation: 'Microsoft Quantum and Atom Computing',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'We observe greater than 99% of atoms to be lost when exciting to the clock state, and roughly 70% of atoms to be lost when exciting to the Rydberg state.',
        ],
        answers: [
          {
            question: 5,
            choice: '',
            answer:
              'Fraction of leaked atoms converted to detectable loss: >99% (clock state) and ~70% (Rydberg state).',
            quotes: [
              'We observe greater than 99% of atoms to be lost when exciting to the clock state, and roughly 70% of atoms to be lost when exciting to the Rydberg state.',
            ],
          },
        ],
      },
      {
        topic: 'stability',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Logical error rate and acceptance varied between runs of the 24-qubit encoded cat state, which the authors attribute to some machine parameter drift despite automatic recalibrations.',
        when: 'not stated',
        organisation: 'Microsoft Quantum and Atom Computing',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'The negative correlation between acceptance probability and logical error rate evidences some parameter drift between runs, despite automatic recalibrations.',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'Negative correlation between acceptance probability and logical error rate between runs evidences parameter drift despite automatic recalibrations.',
            quotes: [
              'The negative correlation between acceptance probability and logical error rate evidences some parameter drift between runs, despite automatic recalibrations.',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Atom loss per move increases beyond ~50 moves (typical loss 5(1)×10^-4 per move up to 50 moves), a limit on movement-based connectivity.',
        when: 'not stated',
        organisation: 'Microsoft Quantum and Atom Computing',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'For up to 50 moves, we observe a typical loss probability of 5(1) × 10−4 .',
          'For more moves, loss per move increases.',
        ],
        answers: [
          {
            question: 15,
            choice: 'scaling',
            answer:
              'Loss per move rises beyond about 50 moves; heating rate measured is too low to explain it, so axial heating is suspected.',
            quotes: ['For more moves, loss per move increases.'],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'progress',
        shown:
          'Repeated loss correction with logical CZ gates: an encoded circuit of 10 logical CZs with 9 loss-correction rounds outperformed an unencoded sequence of 10 CZs.',
        when: 'not stated',
        organisation: 'Microsoft Quantum and Atom Computing',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'The encoded repeated logical CZ experiments largely beat the corresponding baselines, including, for example, an encoded circuit consisting of 10 logical CZs with 9 loss-correction rounds outperforming an unencoded sequence of 10 CZs.',
        ],
        answers: [
          {
            question: 1,
            choice: 'logical-qubits',
            answer:
              'Repeated fault-tolerant loss correction on a J4,2,2K block with up to 10 logical CZ gates and 9 error-detection rounds.',
            quotes: [
              'Results for up to 10 logical operations and 9 rounds of loss correction, are shown in Fig. 15.',
            ],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'progress',
        shown:
          'Fault-tolerant preparation of J16,6,4K tesseract-code blocks gave error rate 0.53(1)% versus 3.98(3)% non-fault-tolerant, but average correct blocks per shot fell from 11.44(3) to 3.85(1).',
        when: 'not stated',
        organisation: 'Microsoft Quantum and Atom Computing',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'We observe an error rate of 0.53(1)% for the fault-tolerant protocol, nearly one order of magnitude smaller than 3.98(3)% for the non–fault-tolerant protocol.',
          'However, the average number of correct blocks per shot is 3.85(1) for the fault-tolerant protocol, compared to 11.44(3) for the non–fault-tolerant protocol.',
        ],
        answers: [
          {
            question: 1,
            choice: 'logical-qubits',
            answer: 'Encoded |+0+0+0> blocks in the J16,6,4K tesseract code using all 256 atoms.',
            quotes: [
              'We use all the 256 atoms to prepare error-corrected logical qubits encoded in blocks of the J16, 6, 4K tesseract code [RAC+ 24].',
            ],
          },
          {
            question: 15,
            choice: 'other',
            answer:
              'Fault-tolerant protocol lowers error rate but yields fewer accepted blocks (3.85 vs 11.44 per shot), a tradeoff between error rate and acceptance.',
            quotes: [
              'This demonstrates a tradeoff between error rate and acceptance rate enabled by loss conversion.',
            ],
          },
        ],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 4,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 3,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 1,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 2,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 1,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 3,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 4,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'Micius-quantum-experiments-in-space',
    summary:
      "This review surveys free-space and satellite-based quantum communication, focusing on the Micius satellite's QKD, entanglement distribution and ground-to-satellite teleportation experiments, plus the preceding ground feasibility tests and the limits of fibre channels and quantum repeaters. It also covers other satellite projects and an outlook on daytime QKD, constellations and fundamental tests in space.",
    date: '2022-08-22',
    topics: [
      'error-correction',
      'scalability',
      'qubit-quality',
      'speed',
      'stability',
      'availability',
    ],
    findings: [
      {
        topic: 'speed',
        side: 'protection',
        direction: 'progress',
        shown:
          'An improved satellite-to-ground QKD system reached an average secret key rate of 47.8 kbps for a typical pass, more than 40 times previous results.',
        when: '2021',
        organisation: 'Pan group (Chen et al., 2021)',
        status: 'demonstrated',
        claimSource: 'relayed from Chen et al., 2021',
        quotes: [
          'Recently, about three years after the first satellite-to-ground QKD was implemented, it achieved an average secret key rate of 47.8 kbps for a typical satellite pass, which is more than 40 times higher than previous results (Liao et al., 2017a), as shown in Fig 30.',
        ],
        answers: [
          {
            question: 12,
            choice: '',
            answer: 'Average secret key rate of 47.8 kbps per satellite pass.',
            quotes: [
              'Recently, about three years after the first satellite-to-ground QKD was implemented, it achieved an average secret key rate of 47.8 kbps for a typical satellite pass, which is more than 40 times higher than previous results (Liao et al., 2017a), as shown in Fig 30.',
            ],
          },
          {
            question: 16,
            choice: '',
            answer: 'Reported by Chen et al., 2021 (Nature).',
            quotes: [
              'Recently, about three years after the first satellite-to-ground QKD was implemented, it achieved an average secret key rate of 47.8 kbps for a typical satellite pass, which is more than 40 times higher than previous results (Liao et al., 2017a), as shown in Fig 30.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'scalability',
        side: 'protection',
        direction: 'progress',
        shown:
          'Micius distributed entangled photon pairs to two ground stations 1203 km apart over a two-downlink channel with 64-82 dB loss, observing 134 coincidences, fidelity 0.869 ± 0.085 and a Bell violation of 2.374 ± 0.093 (about 4 standard deviations); the link was 17 orders of magnitude more efficient than the same distance in fibre.',
        when: '2017',
        organisation: 'Micius team (Yin et al., 2017a)',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'The experiment observed an average two-photon count rate of 1.1 Hz, with a signal-to-noise ratio of 8:1.',
          'A violation of the Bell inequality of 2.374 ± 0.093 by 4 standard deviations was obtained.',
        ],
        answers: [
          {
            question: 1,
            choice: 'network-link',
            answer:
              'Satellite-based distribution of entangled photon pairs to Delingha and Lijiang, 1203 km apart, followed by a Bell test.',
            quotes: [
              'The second planned mission of the Micius satellite was a bidirectional distribution of its space-borne entangled photons to two distant locations on the earth (Yin et al., 2017a).',
            ],
          },
          {
            question: 2,
            choice: 'photonic',
            answer:
              'Polarization-entangled photons from a PPKTP crystal in a Sagnac interferometer.',
            quotes: [
              'A continuous-wave laser diode with a central wavelength of 405 nm and a linewidth of 160 MHz was employed to pump a periodically poled KTiOPO4 (PPKTP) crystal inside a Sagnac interferometer.',
            ],
          },
          {
            question: 17,
            choice: 'academic-group',
            answer: "The authors' group (USTC/Pan group, Micius team).",
            quotes: [
              'The second planned mission of the Micius satellite was a bidirectional distribution of its space-borne entangled photons to two distant locations on the earth (Yin et al., 2017a).',
            ],
          },
        ],
        technology: 'network',
      },
      {
        topic: 'error-correction',
        side: 'protection',
        direction: 'progress',
        shown:
          'Ground-to-satellite quantum teleportation of single photons over 500-1,400 km with uplink loss of 41-52 dB, an average fidelity of 0.80 ± 0.01 for six input states, from 911 four-photon counts collected over 32 orbits.',
        when: '2017',
        organisation: 'Micius team (Ren et al., 2017)',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'The teleportation data, with an overall 911 four-photon counts, was collected in 32 orbits.',
          'For the set of the six input states on a mutually unbiased basis, the teleportation state fidelities gave an average of 0.80 ± 0.01.',
        ],
        answers: [
          {
            question: 1,
            choice: 'network-link',
            answer:
              'Quantum teleportation of a single photon from the Ngari ground station to the Micius satellite.',
            quotes: [
              'The third mission of the Micius satellite was to perform quantum teleportation of a single photon from an observatory ground station in Ngari to the satellite, an uplink (for an overview, see Fig. 34(a)) (Ren et al., 2017).',
            ],
          },
        ],
        technology: 'network',
      },
      {
        topic: 'scalability',
        side: 'protection',
        direction: 'progress',
        shown:
          'Decoy-state QKD in daylight under about 48 dB channel loss over 53 km at 1,550 nm gave a final key rate of 20-400 bits per second.',
        when: '2017',
        organisation: 'Liao et al., 2017c',
        status: 'demonstrated',
        claimSource: 'relayed from Liao et al., 2017c',
        quotes: [
          'A preliminary verification of free-space QKD in daylight under conditions of high channel loss (∼48 dB) over 53 km was reported by (Liao et al., 2017c).',
          'A combination of the three key toolbox enabled a decoy-state QKD with a final key rate of 20-400 bits per second, where the variation was mainly due to the atmospheric environment.',
        ],
        answers: [],
        technology: 'qkd',
      },
      {
        topic: 'availability',
        side: 'protection',
        direction: 'progress',
        shown:
          'A 57.9-kg QKD payload on the Tiangong-2 space lab sent a 50-MHz decoy-state source over 388-719 km with a QBER of 1.8% and a final key rate of about 91 bps.',
        when: '2017',
        organisation: 'Liao et al., 2017b',
        status: 'demonstrated',
        claimSource: 'relayed from Liao et al., 2017b',
        quotes: [
          'The 57.9-kg payload integrates a tracking system, a QKD transmitter along with modules for synchronization, and a laser communication transmitter.',
          'In the experiment, the communication distance was within the range between 388 km and 719 km, the quantum bit error rate (QBER) was 1.8% and the final key rate was ∼ 91 bps when the quantum channel was established.',
        ],
        answers: [
          {
            question: 12,
            choice: '',
            answer: 'Range 388-719 km with a final key rate of about 91 bps.',
            quotes: [
              'In the experiment, the communication distance was within the range between 388 km and 719 km, the quantum bit error rate (QBER) was 1.8% and the final key rate was ∼ 91 bps when the quantum channel was established.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'scalability',
        side: 'protection',
        direction: 'limitation',
        shown:
          'Photon loss limits direct single-photon QKD to a few hundred kilometres; at 1000 km, even with a perfect 10 GHz source, ideal detectors and 0.2 dB/km fibre loss, only 0.3 photons would be detected per century.',
        when: 'not stated',
        organisation: 'Gisin and Thew, 2010',
        status: 'assessment',
        claimSource: 'relayed from Gisin and Thew, 2010',
        quotes: [
          'Due to photon loss in the channel, the range of secure QKD via direct transmission of single photons is limited to a few hundred kilometers (see Section II and III).',
          'Gisin et al. highlighted that at 1000 km, even with a perfect single-photon source of 10 GHz, ideal photon detectors, and 0.2 dB/km fiber losses, one would detect only 0.3 photons on average per century (Gisin and Thew, 2010).',
        ],
        answers: [
          {
            question: 12,
            choice: '',
            answer:
              'At 1000 km only 0.3 photons per century would be detected under ideal fibre conditions.',
            quotes: [
              'Gisin et al. highlighted that at 1000 km, even with a perfect single-photon source of 10 GHz, ideal photon detectors, and 0.2 dB/km fiber losses, one would detect only 0.3 photons on average per century (Gisin and Thew, 2010).',
            ],
          },
          {
            question: 15,
            choice: 'distance',
            answer:
              'Channel photon loss scales exponentially with fibre length and quantum signals cannot be noiselessly amplified, limiting direct-transmission QKD range to a few hundred km.',
            quotes: [
              'Due to photon loss in the channel, the range of secure QKD via direct transmission of single photons is limited to a few hundred kilometers (see Section II and III).',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'scalability',
        side: 'protection',
        direction: 'limitation',
        shown:
          "Numerical analyses indicate a 1000 km quantum repeater needs parameters well beyond today's trapped ions and cold atomic ensembles, so repeaters are unlikely to be practical within 10 years.",
        when: 'not stated',
        organisation: 'Rozpedek et al., 2019; Singh et al., 2021; Wu et al., 2020',
        status: 'assessment',
        claimSource: 'relayed from Rozpedek et al., 2019; Singh et al., 2021; Wu et al., 2020',
        quotes: [
          'Based on numerical analysis (Rozpedek et al., 2019; Singh et al., 2021; Wu et al., 2020), achieving a 1000 km quantum repeater requires demanding parameters that are still significantly beyond the capabilities of the stateof-the-art, such as trapped ions and cold atomic ensembles.',
          'Therefore, it is unlikely that quantum repeaters will become practical within 10 years, so alternative and more efficient routes for global-scale quantum communications are necessary.',
        ],
        answers: [
          {
            question: 6,
            choice: 'assessment',
            answer: 'A judgement based on numerical analysis rather than a demonstration.',
            quotes: [
              'Based on numerical analysis (Rozpedek et al., 2019; Singh et al., 2021; Wu et al., 2020), achieving a 1000 km quantum repeater requires demanding parameters that are still significantly beyond the capabilities of the stateof-the-art, such as trapped ions and cold atomic ensembles.',
            ],
          },
          {
            question: 15,
            choice: 'scaling',
            answer:
              'Required repeater parameters for 1000 km are well beyond trapped-ion and cold-atomic-ensemble capabilities; repeaters unlikely to be practical within 10 years.',
            quotes: [
              'Therefore, it is unlikely that quantum repeaters will become practical within 10 years, so alternative and more efficient routes for global-scale quantum communications are necessary.',
            ],
          },
        ],
        technology: 'network',
      },
      {
        topic: 'stability',
        side: 'protection',
        direction: 'progress',
        shown:
          'Cold-atom-ensemble quantum memory reached a sub-second lifetime in 2016, fulfilling for the first time both lifetime and efficiency requirements for long-distance quantum repeaters.',
        when: '2016',
        organisation: 'Yang et al., 2016',
        status: 'demonstrated',
        claimSource: 'relayed from Yang et al., 2016',
        quotes: [
          'As a milestone, the approach of utilizing cold atomic ensembles afforded an efficient quantum memory with a sub-second lifetime in 2016, with the two parameters fulfilling the requirement of long-distance quantum repeaters for the first time (Bao et al., 2012; Yang et al., 2016; Zhao et al., 2009).',
        ],
        answers: [
          {
            question: 15,
            choice: 'scaling',
            answer:
              'Further development still needs efficient entanglement creation, telecom interface, multiqubit storage and gate operation.',
            quotes: [
              'Further development needs to incorporate efficient entanglement creation, telecom interface, multiqubit storage, gate operation, etc.',
            ],
          },
          {
            question: 16,
            choice: '',
            answer: 'Cited from Yang et al., 2016 and earlier works.',
            quotes: [
              'As a milestone, the approach of utilizing cold atomic ensembles afforded an efficient quantum memory with a sub-second lifetime in 2016, with the two parameters fulfilling the requirement of long-distance quantum repeaters for the first time (Bao et al., 2012; Yang et al., 2016; Zhao et al., 2009).',
            ],
          },
        ],
        technology: 'network',
      },
      {
        topic: 'availability',
        side: 'protection',
        direction: 'limitation',
        shown:
          'Current satellite-based quantum communication missions can only work at night, which greatly limits practical application, because daytime scattered sunlight background noise is typically five orders of magnitude greater than at night.',
        when: 'not stated',
        organisation: 'not named',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'One of the main drawbacks of the current satellite-based quantum communication missions is that they can only work at night, which greatly limits their practical application.',
          'The main challenge is the strong background noise from the scattered sunlight, which is typically five orders of magnitude greater than the background noise during night time.',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'Satellite QKD works only at night because daytime scattered sunlight noise is about five orders of magnitude higher.',
            quotes: [
              'The main challenge is the strong background noise from the scattered sunlight, which is typically five orders of magnitude greater than the background noise during night time.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'qubit-quality',
        side: 'protection',
        direction: 'limitation',
        shown:
          'Early QKD implementations with attenuated laser pulses were vulnerable to the photon-number-splitting attack, which limited secure fibre QKD distance to 10 km until decoy-state QKD resolved it.',
        when: '2000',
        organisation: 'Brassard et al., 2000; Lütkenhaus, 2000',
        status: 'assessment',
        claimSource: 'relayed from Brassard et al., 2000; Lütkenhaus, 2000',
        quotes: [
          'Due to this loophole, the secure distance of QKD in optical fiber was limited to 10 km.',
          'To resolve this problem, decoy-state QKD was theoretically proposed (Hwang, 2003; Lo et al., 2005; Wang, 2005) and has been experimentally demonstrated (Peng et al., 2007; Rosenberg et al., 2007; Schmitt-Manderbach et al., 2007) to increase the practicality of QKD with standard weak coherent pulses (WCPs) generated by attenuated laser pulses.',
        ],
        answers: [
          {
            question: 13,
            choice: '',
            answer:
              'The photon-number-splitting attack lets Eve suppress single-photon signals and split two-photon signals unnoticed; countered by decoy-state QKD and by measurement-device-independent QKD against detector attacks.',
            quotes: [
              'Since there would occasionally be two identical photon events in pulses from a quasi-single-photon source, the so-called PNS attack allows Eve to selectively suppress single-photon signals, and split two-photon signals by keeping one copy for herself without being noticed by Alice and Bob.',
            ],
          },
          {
            question: 15,
            choice: 'security-weakness',
            answer: 'PNS attack limited secure fibre QKD distance to 10 km.',
            quotes: [
              'Due to this loophole, the secure distance of QKD in optical fiber was limited to 10 km.',
            ],
          },
        ],
        technology: 'qkd',
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 2,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 1,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 1,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 3,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 1,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 5,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 2,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 1,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'Performance-analysis-of-a-repetition-cat-code-architecture-c',
    summary:
      "The paper presents a resource analysis of Shor's algorithm for elliptic-curve discrete logarithms on a 2D grid of cat qubits protected by a repetition code, using lattice surgery and teleported Toffoli gates. Under stated noise assumptions it estimates 126,133 cat qubits and 9 hours for a 256-bit curve, and 349,133 cat qubits and 4 days for RSA-2048, while flagging that the 19-photon cat size may be experimentally challenging.",
    date: '2023-02-13',
    topics: ['algorithms', 'scalability', 'cost'],
    findings: [
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          "A 256-bit elliptic curve (secp256k1) discrete logarithm could be computed with Shor's algorithm in 9 h using 126,133 cat qubits and on average 19 photons per cat state, assuming a single- to two-photon loss ratio of 10^-5 and a 500 ns cycle time.",
        when: '2023-08',
        organisation: 'Alice&Bob; Université Paris-Saclay (CNRS, CEA, IPhT); ENS/PSL',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'We show concretely that such an architecture can compute a discrete logarithm on the secp256k1 curve which is used for securing signatures in Bitcoin transactions [22] in 9 h with 126 133 cat qubits and with 19 photons per cat state on average.',
          'Assuming a ratio between single- and two-photon losses of 10−5 and a cycle time of 500 ns, we have shown that 126 133 qubits are needed to compute a 256-bit logarithm in 9 h and 19 photons on average by cat state.',
        ],
        answers: [
          {
            question: 1,
            choice: 'other',
            answer:
              'A performance analysis (resource estimate) of an architecture of cat qubits on a 2D grid with a repetition code, lattice surgery and teleported Toffoli gates.',
            quotes: [
              'We propose a concrete layout in which cat qubits are placed at the nodes of a 2D grid with physical connections to their neighboring qubits only.',
            ],
          },
          {
            question: 2,
            choice: 'superconducting',
            answer:
              'Cat qubits realised with superconducting circuits (microwave resonators with Josephson-junction nonlinearity).',
            quotes: [
              'The physical platform considered in this work for the realization of cat qubits is superconducting circuits in the context of circuit quantum electrodynamics (cQED) [72, 73].',
            ],
          },
          {
            question: 3,
            choice: '',
            answer:
              '126,133 physical cat qubits are needed for a 256-bit elliptic curve logarithm.',
            quotes: [
              'We see that 126 133 qubits are needed to compute a 256-bit logarithm in 9 h for example, with on average 19 photons as the size of each cat qubit.',
            ],
          },
          {
            question: 6,
            choice: 'simulated',
            answer:
              'A numerical resource estimate based on noise models, not a hardware demonstration.',
            quotes: [
              'Our resource estimates are based on the assumptions that a two-photon dissipation rate of κ2 /2π = 1.59 MHz and a resonator lifetime of T1 = 10 ms can be achieved, which corresponds to a ratio κ1 /κ2 = 10−5 and a repetition code cycle time of Tcycle = 5/κ2 = 500 ns.',
            ],
          },
          {
            question: 7,
            choice: 'elliptic-curve',
            answer:
              'Elliptic curve discrete logarithm on the 256-bit secp256k1 curve used for Bitcoin signatures.',
            quotes: [
              'We show concretely that such an architecture can compute a discrete logarithm on the secp256k1 curve which is used for securing signatures in Bitcoin transactions [22] in 9 h with 126 133 cat qubits and with 19 photons per cat state on average.',
            ],
          },
          {
            question: 8,
            choice: '',
            answer:
              '126,133 cat qubits, 9 h run time, 19 photons per cat on average, with a distance-13 repetition code.',
            quotes: [
              'Assuming a ratio between single- and two-photon losses of 10−5 and a cycle time of 500 ns, we have shown that 126 133 qubits are needed to compute a 256-bit logarithm in 9 h and 19 photons on average by cat state.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Factoring a 2,048-bit RSA integer is estimated to take 349,133 cat qubits and 4 days under the same assumptions, versus 20 million qubits and 8 h for a 2D superconducting surface-code architecture reported in earlier work.',
        when: '2023-08',
        organisation: 'Alice&Bob; Université Paris-Saclay (CNRS, CEA, IPhT); ENS/PSL',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'We also estimated that the implementation of Shor’s algorithm for the factorization of 2 048 Rivest–Shamir–Adleman (RSA) integers would take 349 133 cat qubits and 4 days under the same assumption.',
          'This also favors comparisons with alternative platforms [42] and illustrates the gain in using a 1D code by comparing this cost estimation with the estimate reported in [3] showing that 20 × 106 qubits and 8 h would be needed for realizing the same factorization with a 2D grid of superconducting qubits and a standard surface code.',
        ],
        answers: [
          {
            question: 7,
            choice: 'rsa',
            answer: 'RSA with 2,048-bit integers.',
            quotes: [
              'We also estimated that the implementation of Shor’s algorithm for the factorization of 2 048 Rivest–Shamir–Adleman (RSA) integers would take 349 133 cat qubits and 4 days under the same assumption.',
            ],
          },
          {
            question: 9,
            choice: '',
            answer:
              'Compared with the earlier surface-code estimate of 20 million qubits and 8 h, this analysis gives 349,133 qubits and 4 days, a much lower qubit count at a longer run time.',
            quotes: [
              'This also favors comparisons with alternative platforms [42] and illustrates the gain in using a 1D code by comparing this cost estimation with the estimate reported in [3] showing that 20 × 106 qubits and 8 h would be needed for realizing the same factorization with a 2D grid of superconducting qubits and a standard surface code.',
            ],
          },
          {
            question: 16,
            choice: '',
            answer:
              'The earlier 20 million qubit / 8 h figure is attributed to a separate published work [3] (Gidney and Ekerå).',
            quotes: [
              'This also favors comparisons with alternative platforms [42] and illustrates the gain in using a 1D code by comparing this cost estimation with the estimate reported in [3] showing that 20 × 106 qubits and 8 h would be needed for realizing the same factorization with a 2D grid of superconducting qubits and a standard surface code.',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Keeping exponential suppression of bit flips up to 19 photons per cat may be experimentally challenging, so either substantial cat-qubit design improvements or a thin rectangular surface code is needed, which costs roughly ten times more qubits.',
        when: '2023-08',
        organisation: 'Alice&Bob; Université Paris-Saclay (CNRS, CEA, IPhT); ENS/PSL',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Note that keeping the exponential reduction of bit flips for cat sizes up to 19 photons on average might be experimentally challenging [23, 24], and our results suggest that either substantial improvements in the design of cat qubits are required, or a thin rectangular surface code [25] is more suitable for such a large computation; see App. D 1 and App. F for more details.',
          'Alternatively, under similar assumptions than those used in this work, we estimate that a (dX , dZ ) = (3, 37) rectangular (rotated) surface code built on cat qubits of size α2 = 10 photons yields the same logical error rate as a distance-13 repetition code on α2 = 19 photons, which corresponds roughly to a ≈ ×10 overhead.',
        ],
        answers: [
          {
            question: 15,
            choice: 'error-rates',
            answer:
              'Bit-flip suppression up to 19 photons may be hard to realise experimentally; the alternative thin rectangular surface code costs roughly ten times more qubits.',
            quotes: [
              'Note that keeping the exponential reduction of bit flips for cat sizes up to 19 photons on average might be experimentally challenging [23, 24], and our results suggest that either substantial improvements in the design of cat qubits are required, or a thin rectangular surface code [25] is more suitable for such a large computation; see App. D 1 and App. F for more details.',
              'Alternatively, under similar assumptions than those used in this work, we estimate that a (dX , dZ ) = (3, 37) rectangular (rotated) surface code built on cat qubits of size α2 = 10 photons yields the same logical error rate as a distance-13 repetition code on α2 = 19 photons, which corresponds roughly to a ≈ ×10 overhead.',
            ],
          },
        ],
      },
      {
        topic: 'cost',
        side: 'threat',
        direction: 'progress',
        shown:
          'The resource tables give qubit counts and expected run times for discrete logarithms on curves of 8 to 512 bits (for example 64,543 qubits and about 1 hour for 128 bits, 258,739 qubits and 3 days for 512 bits) and for RSA factoring up to 2,048 bits.',
        when: '2023-08',
        organisation: 'Alice&Bob; Université Paris-Saclay (CNRS, CEA, IPhT); ENS/PSL',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'We see that 126 133 qubits are needed to compute a 256-bit logarithm in 9 h for example, with on average 19 photons as the size of each cat qubit.',
          'Estimation of resources required for solving elliptic curve discrete logarithm problem for different sizes are reported in Table IV.',
        ],
        answers: [],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 1,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 1,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 1,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 1,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 2,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 1,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 1,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 1,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 1,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'Polynomial-Time-Algorithms-for-Prime-Factorization-and-Discr',
    summary:
      'The paper gives polynomial-time randomized algorithms for integer factorization and discrete logarithms on a hypothetical quantum computer, using modular exponentiation and quantum Fourier transforms. It also discusses the obstacles (decoherence, imprecision) to building such machines and the prospects for error control.',
    date: '1996-01-25',
    topics: ['error-correction', 'algorithms', 'scalability', 'qubit-quality'],
    findings: [
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'A quantum algorithm factors an integer n in O((log n)^2 (log log n)(log log log n)) quantum steps plus polynomial classical post-processing, versus exp(c(log n)^{1/3}(log log n)^{2/3}) for the best classical algorithm (number field sieve).',
        when: 'not stated',
        organisation: 'AT&T Research (P. W. Shor)',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'The best factoring algorithm asymptotically is currently the number field sieve [Lenstra et al. 1990, Lenstra and Lenstra 1993], which in order to factor an integer n takes asymptotic running time exp(c(log n)1/3 (log log n)2/3 ) for some constant c.',
          'Our quantum factoring algorithm takes asymptotically O((log n)2 (log log n) (log log log n)) steps on a quantum computer, along with a polynomial (in log n) amount of post-processing time on a classical computer that is used to convert the output of the quantum computer to factors of n.',
        ],
        answers: [
          {
            question: 6,
            choice: 'other',
            answer:
              'A theoretical algorithm analysed mathematically for a hypothetical quantum computer; no machine is built.',
            quotes: [
              'Efficient randomized algorithms are given for these two problems on a hypothetical quantum computer.',
            ],
          },
          {
            question: 7,
            choice: 'rsa',
            answer:
              'Integer factoring, the basis of RSA, is solved in polynomial time on a quantum computer with small probability of error.',
            quotes: [
              'These problems are so widely believed to be hard that several cryptosystems based on their difficulty have been proposed, including the widely used RSA public key cryptosystem developed by Rivest, Shamir, and Adleman [1978].',
              'We show that these problems can be solved in polynomial time on a quantum computer with a small probability of error.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          "A quantum algorithm finds discrete logarithms modulo a prime p using two modular exponentiations and two quantum Fourier transforms, with a probability of at least 1/480 of observing a useful state per run, whereas Gordon's number field sieve adaptation runs in exp(O(log p)^{1/3}(log log p)^{2/3}).",
        when: 'not stated',
        organisation: 'AT&T Research (P. W. Shor)',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          "The fastest algorithm known for finding discrete logarithms modulo arbitrary primes p is Gordon's [1993] adaptation of the number field sieve, which runs in time exp(O(log p)1/3 (log log p)2/3 )).",
          'We show how to find discrete logarithms on a quantum computer with two modular exponentiations and two quantum Fourier transforms.',
          'Combining this calculation with the lower bound 1/(20q 2 ) on the probability of observing each good state gives us that the probability of observing some good state is at least p/(240q), or at least 1/480 (since q < 2p).',
        ],
        answers: [
          {
            question: 7,
            choice: 'diffie-hellman',
            answer:
              'Discrete logarithms modulo a prime p, with generator g, are found in polynomial time.',
            quotes: [
              'We show how to find discrete logarithms on a quantum computer with two modular exponentiations and two quantum Fourier transforms.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'The order-finding quantum routine obtains the order r with probability at least phi(r)/3r per run, so O(log log r) repetitions suffice, and post-processing tricks can reduce the expected number of trials to O(1); a random x yields a factor with probability at least 1-1/2^{k-1}.',
        when: 'not stated',
        organisation: 'AT&T Research (P. W. Shor)',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Since each of these states occurs with probability at least 1/3r2 , we obtain r with probability at least φ(r)/3r.',
          'Using this criterion, it can be shown that this procedure, when applied to a random x (mod n), yields a factor of n with probability at least 1−1/2k−1 , where k is the number of distinct odd Q prime factors of n.',
          'Although the first technique will only reduce the expected number of trials required to find r by a constant factor, the second technique will reduce the expected number of trials for the hardest n from O(log log n) to O(1) if the first (log n)1+ǫ multiples of r′ are considered [Odylzko 1995].',
        ],
        answers: [],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'limitation',
        shown:
          'No quantum computer can currently be built, and decoherence and gate imprecision, which worsen as the machine grows, may prevent scaling small machines up to useful size.',
        when: 'not stated',
        organisation: 'AT&T Research (P. W. Shor)',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Currently, nobody knows how to build a quantum computer, although it seems as though it might be possible within the laws of quantum mechanics.',
          'The most difficult obstacles appear to involve the decoherence of quantum superpositions through the interaction of the computer with the environment, and the implementation of quantum state transformations with enough precision to give accurate results after many computation steps.',
          'Both of these obstacles become more difficult as the size of the computer grows, so it may turn out to be possible to build small quantum computers, while scaling up to machines large enough to do interesting computations may present fundamental difficulties.',
        ],
        answers: [
          {
            question: 6,
            choice: 'assessment',
            answer: 'Judgement by the author about feasibility; nothing demonstrated.',
            quotes: [
              'Currently, nobody knows how to build a quantum computer, although it seems as though it might be possible within the laws of quantum mechanics.',
            ],
          },
          {
            question: 15,
            choice: 'scaling',
            answer:
              'Decoherence and imprecision of quantum state transformations become harder as the computer grows, so scaling up may present fundamental difficulties.',
            quotes: [
              'Both of these obstacles become more difficult as the size of the computer grows, so it may turn out to be possible to build small quantum computers, while scaling up to machines large enough to do interesting computations may present fundamental difficulties.',
            ],
          },
        ],
      },
      {
        topic: 'qubit-quality',
        side: 'threat',
        direction: 'progress',
        shown:
          'Quantum gates need precision only O(1/t) (perturbations at most c/t) and decoherence need only be polynomially small in t to have a reasonable probability of completing t steps of computation, per Bennett et al.',
        when: '1994',
        organisation: 'Bennett et al.',
        status: 'simulated',
        claimSource: 'relayed from Bennett et al. [1994]',
        quotes: [
          'It was shown by Bennett et al. [1994] that the quantum gates need only have precision O(1/t) in order to have a reasonable probability of completing t steps of quantum computation; that is, there is a c such that if the amplitudes in the unitary matrices representing the quantum gates are all perturbed by at most c/t, the quantum computer will still have a reasonable chance of producing the desired output.',
          'Similarly, the decoherence needs to be only polynomially small in t in order to have a reasonable probability of completing t steps of computation successfully.',
        ],
        answers: [],
      },
      {
        topic: 'qubit-quality',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Building quantum computers with high enough precision and low enough decoherence to perform long computations may present formidable difficulties to experimental physicists; the obvious redundancy method is ruled out by the no-cloning theorem.',
        when: 'not stated',
        organisation: 'AT&T Research (P. W. Shor)',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'However, building quantum computers with high enough precision and low enough decoherence to accurately perform long computations may present formidable difficulties to experimental physicists.',
          'The most obvious method of using redundancy in quantum computers is ruled out by the theorem that quantum bits cannot be cloned [Peres 1993, §9-4], but this argument does not rule out more complicated ways of reducing inaccuracy or decoherence using software.',
        ],
        answers: [
          {
            question: 15,
            choice: 'error-rates',
            answer:
              'High precision and low decoherence for long computations may be formidably difficult; simple redundancy is ruled out by no-cloning.',
            quotes: [
              'However, building quantum computers with high enough precision and low enough decoherence to accurately perform long computations may present formidable difficulties to experimental physicists.',
            ],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'progress',
        shown:
          'Early work on software-based reduction of inaccuracy and decoherence exists, and faithful transmission of quantum bits over a noisy channel gives hope that noisy quantum bits and gates can be used for faithful computation.',
        when: '1994 to 1995',
        organisation: 'Berthiaume et al.; Shor; Bennett et al.',
        status: 'other',
        claimSource: 'relayed from Berthiaume et al. [1994], Shor [1995], Bennett et al. [1995]',
        quotes: [
          'In fact, some progress in the direction of reducing inaccuracy [Berthiaume et al. 1994] and decoherence [Shor 1995] has already been made.',
          'The result of Bennett et al. [1995] that quantum bits can be faithfully transmitted over a noisy quantum channel gives further hope that quantum computations can similarly be faithfully carried out using noisy quantum bits and noisy quantum gates.',
        ],
        answers: [],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          "The quantum Fourier transform for q = 2^l needs only l(l-1)/2 quantum gates, and Coppersmith's approximate transform drops the tiny phase gates to need fewer gates and less physical precision.",
        when: '1994',
        organisation: 'Coppersmith; Deutsch',
        status: 'simulated',
        claimSource: 'relayed from Coppersmith [1994] and Deutsch [see Ekert and Jozsa 1995]',
        quotes: [
          'To take the Fourier transform Aq when q = 2l , we thus need to use l(l − 1)/2 quantum gates.',
          'In fact, this technique reduces the number of quantum gates needed for the (approximate) Fourier transform considerably, as it leaves out most of the gates Sj,k .',
        ],
        answers: [],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 2,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 2,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 2,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'QCReport-QDay-Accelerated-Timeline-2026',
    summary:
      'This is an executive summary of a GQI report by Dr. David Shaw arguing that ECC-256, rather than RSA-2048, is now the lead benchmark for Q-Day because of recent algorithmic and architectural advances from Google, Oratomic and Alice & Bob. It assesses the ECC-256 Q-Day for offline/retrospective attacks as most likely 2032, urges PQC transition and crypto agility, and expects tighter export controls and geopolitical effects.',
    date: '2026-04-25',
    topics: ['algorithms', 'accessibility', 'timeline'],
    findings: [
      {
        topic: 'timeline',
        side: 'threat',
        direction: 'progress',
        shown:
          'GQI assesses the ECC-256 Q-day for offline/retrospective attacks to be most likely 2032, with a reasonable worst case of just 3 years from today, earlier than the 2035 transition plans of many nation-states.',
        when: '2026-04',
        organisation: 'GQI',
        status: 'forecast',
        claimSource: 'own work',
        quotes: [
          'While many leading nation-states have set in motion plans for a transition to quantum safe alternatives by 2035, GQI assesses the timeline for ECC-256 Q-day for offline/retrospective attacks to be most likely 2032 with a reasonable worst case of just 3 years from today.',
        ],
        answers: [
          {
            question: 6,
            choice: 'forecast',
            answer: 'This is a forecast by GQI of the ECC-256 Q-day, not a demonstration.',
            quotes: [
              'While many leading nation-states have set in motion plans for a transition to quantum safe alternatives by 2035, GQI assesses the timeline for ECC-256 Q-day for offline/retrospective attacks to be most likely 2032 with a reasonable worst case of just 3 years from today.',
            ],
          },
          {
            question: 10,
            choice: '',
            answer:
              'GQI expects ECC-256 Q-day for offline/retrospective attacks most likely in 2032, with a reasonable worst case of just 3 years from today. Further disruptive change could accelerate this timeline.',
            quotes: [
              'While many leading nation-states have set in motion plans for a transition to quantum safe alternatives by 2035, GQI assesses the timeline for ECC-256 Q-day for offline/retrospective attacks to be most likely 2032 with a reasonable worst case of just 3 years from today.',
              'Further disruptive change accelerating this timeline is also possible.',
            ],
          },
          {
            question: 17,
            choice: 'other',
            answer: 'GQI, via its Chief Analyst Dr. David Shaw.',
            quotes: [
              'While many leading nation-states have set in motion plans for a transition to quantum safe alternatives by 2035, GQI assesses the timeline for ECC-256 Q-day for offline/retrospective attacks to be most likely 2032 with a reasonable worst case of just 3 years from today.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Recent work from Google, Oratomic and Alice & Bob shows algorithmic and architectural advances that make ECC-256, rather than RSA-2048, vulnerable on a much earlier timescale.',
        when: 'not stated',
        organisation: 'Google, Oratomic and Alice & Bob',
        status: 'assessment',
        claimSource: 'relayed from Google, Oratomic and Alice & Bob',
        quotes: [
          'Recent work from Google, Oratomic and Alice & Bob demonstrates how algorithmic and architectural advances have rendered ECC-256, rather than RSA-2048, vulnerable on a much earlier timescale.',
        ],
        answers: [
          {
            question: 7,
            choice: 'elliptic-curve',
            answer: 'ECC-256 is named as vulnerable on a much earlier timescale than RSA-2048.',
            quotes: [
              'Recent work from Google, Oratomic and Alice & Bob demonstrates how algorithmic and architectural advances have rendered ECC-256, rather than RSA-2048, vulnerable on a much earlier timescale.',
            ],
          },
          {
            question: 9,
            choice: '',
            answer:
              'The document says ECC-256 rather than RSA-2048 is now the lead benchmark for Q-day.',
            quotes: [
              'Recent work from Google, Oratomic and Alice & Bob demonstrates how algorithmic and architectural advances have rendered ECC-256, rather than RSA-2048, vulnerable on a much earlier timescale.',
            ],
          },
          {
            question: 17,
            choice: 'other',
            answer: 'Google, Oratomic and Alice & Bob, as relayed by GQI.',
            quotes: [
              'Recent work from Google, Oratomic and Alice & Bob demonstrates how algorithmic and architectural advances have rendered ECC-256, rather than RSA-2048, vulnerable on a much earlier timescale.',
            ],
          },
        ],
      },
      {
        topic: 'accessibility',
        side: 'general',
        direction: 'limitation',
        shown:
          'GQI expects collaboration on quantum computing to become more tightly held and less equal, and export controls to be applied more rigidly, even between like-minded nations.',
        when: 'not stated',
        organisation: 'GQI',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Major geopolitical powers will find it difficult to tolerate foreign QC facilities that threaten (or appear to threaten)  their economies’ vital cybersecurity underpinnings.',
          'We expect collaboration to become more tightly held, less equal and export controls more rigidly applied, even between ‘like minded nations’.',
        ],
        answers: [
          {
            question: 6,
            choice: 'assessment',
            answer:
              "This is GQI's expectation about future geopolitical effects, not a demonstration.",
            quotes: [
              'We expect collaboration to become more tightly held, less equal and export controls more rigidly applied, even between ‘like minded nations’.',
            ],
          },
          {
            question: 17,
            choice: 'other',
            answer: 'GQI.',
            quotes: [
              'We expect collaboration to become more tightly held, less equal and export controls more rigidly applied, even between ‘like minded nations’.',
            ],
          },
        ],
      },
    ],
    guidance: [
      {
        issuer: 'GQI',
        whatToDo:
          'Enterprise clients and governments should focus urgently on their plans for transition to post quantum cryptography (PQC) and adopt crypto agile solutions.',
        deadline: 'not stated',
        quotes: [
          'GQI urges enterprise clients and governments to focus urgently on their plans for transition to post quantum cryptography (PQC), and to adopt crypto agile solutions.',
        ],
      },
      {
        issuer: 'GQI',
        whatToDo:
          'Users with the most sensitive security needs and the capacity to manage extra complexity should consider additional high assurance comms solutions as a complementary layer of security.',
        deadline: 'not stated',
        quotes: [
          'Users with the most sensitive security needs, and the capacity to manage the additional complexity, should also consider additional high assurance comms solutions as a complementary layer of security.',
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 2,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 1,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 1,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 1,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 3,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 2,
      },
    ],
  },
  {
    docId: 'QT-0001',
    summary:
      "This is a condensed 'key takeaways' edition of Olivier Ezratty's 2026 book 'Understanding Quantum Technologies', summarising quantum physics, computing hardware, algorithms, software, applications, communications/cybersecurity, sensing, ecosystem and quantum pseudo-science. It gives a sceptical, broad overview of the progress and limitations of quantum computing as a cryptographic threat and of quantum technologies that protect infrastructure.",
    date: '2026-09',
    topics: [
      'error-correction',
      'algorithms',
      'scalability',
      'qubit-quality',
      'speed',
      'availability',
      'accessibility',
      'timeline',
      'policy',
    ],
    findings: [
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'limitation',
        shown:
          'The latest 2026 estimates say at least 100,000 physical qubits are needed to break an RSA-2048 key in less than a year, so the author sees quantum computers as many years, probably more than a decade, away from threatening RSA.',
        when: '2026',
        organisation: 'not named',
        status: 'assessment',
        claimSource: 'relayed from the latest 2026 estimates (not otherwise named in the document)',
        quotes: [
          'We’d need at least 100,000 physical qubits to break an RSA-2048 key in less than a year according to the latest 2026 estimates.',
          'We are many years away if not largely more than a decade away from this mark at best.',
        ],
        answers: [
          {
            question: 6,
            choice: 'assessment',
            answer: 'This is an estimate and judgement, not a demonstration.',
            quotes: [
              'We’d need at least 100,000 physical qubits to break an RSA-2048 key in less than a year according to the latest 2026 estimates.',
            ],
          },
          {
            question: 7,
            choice: 'rsa',
            answer: 'RSA with a 2048-bit key.',
            quotes: [
              'We’d need at least 100,000 physical qubits to break an RSA-2048 key in less than a year according to the latest 2026 estimates.',
            ],
          },
          {
            question: 10,
            choice: '',
            answer:
              'The author says we are many years, probably more than a decade, away at best from the required hardware scale.',
            quotes: [
              'We are many years away if not largely more than a decade away from this mark at best.',
            ],
          },
          {
            question: 17,
            choice: 'other',
            answer: 'The author, Olivier Ezratty, relaying 2026 estimates.',
            quotes: [
              'We are many years away if not largely more than a decade away from this mark at best.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Progress toward breaking RSA has come more from reducing quantum circuit size than from improving hardware scaling, and new 2026 resource estimates for breaking RSA-2048 and ECC-256 keys were published by several vendors.',
        when: '2026',
        organisation: 'Iceberg Quantum, Oratomic, Q-CTRL, Google, IonQ, Quandela',
        status: 'assessment',
        claimSource:
          'relayed from Iceberg Quantum Pinnacle, Oratomic, Q-CTRL, Google, IonQ and Quandela',
        quotes: [
          'So far, progress has been better with reducing quantum circuit size than improving hardware scaling.',
          '• New QEC/FTQC architectures and resource estimations for breaking RSA-2048 and ECC-256 keys. Iceberg Quantum Pinnacle, Oratomic, Q-CTRL, Google, IonQ, and Quandela.',
        ],
        answers: [
          {
            question: 7,
            choice: 'rsa',
            answer: 'RSA-2048 and ECC-256 keys.',
            quotes: [
              '• New QEC/FTQC architectures and resource estimations for breaking RSA-2048 and ECC-256 keys. Iceberg Quantum Pinnacle, Oratomic, Q-CTRL, Google, IonQ, and Quandela.',
            ],
          },
          {
            question: 17,
            choice: 'other',
            answer:
              'Iceberg Quantum, Oratomic, Q-CTRL, Google, IonQ and Quandela, as listed in the 2026 events table.',
            quotes: [
              '• New QEC/FTQC architectures and resource estimations for breaking RSA-2048 and ECC-256 keys. Iceberg Quantum Pinnacle, Oratomic, Q-CTRL, Google, IonQ, and Quandela.',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'progress',
        shown:
          "Quantinuum's Helios 98-qubit trapped-ion processor is the record for trapped-ion systems as of September 2026.",
        when: '2026',
        organisation: 'Quantinuum',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'They have historically faced scaling challenges, with the current record as of September 2026 being Quantinuum’s Helios 98-qubit processor.',
        ],
        answers: [
          {
            question: 1,
            choice: 'processor',
            answer: "Quantinuum's Helios 98-qubit processor.",
            quotes: [
              'They have historically faced scaling challenges, with the current record as of September 2026 being Quantinuum’s Helios 98-qubit processor.',
            ],
          },
          {
            question: 2,
            choice: 'trapped-ion',
            answer: 'Trapped ions.',
            quotes: [
              'Trapped-ion qubits have achieved very high fidelities and provide a credible approach for running NISQ algorithms.',
            ],
          },
          {
            question: 3,
            choice: '',
            answer: '98 physical qubits.',
            quotes: [
              'They have historically faced scaling challenges, with the current record as of September 2026 being Quantinuum’s Helios 98-qubit processor.',
            ],
          },
          {
            question: 6,
            choice: 'demonstrated',
            answer: 'Presented as the current record, so demonstrated.',
            quotes: [
              'They have historically faced scaling challenges, with the current record as of September 2026 being Quantinuum’s Helios 98-qubit processor.',
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'Quantinuum.',
            quotes: [
              'They have historically faced scaling challenges, with the current record as of September 2026 being Quantinuum’s Helios 98-qubit processor.',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'limitation',
        shown:
          'NV-center quantum computers have not exceeded 10 qubits for several years, so they are not seen as a route to scalable quantum computing.',
        when: 'not stated',
        organisation: 'Quantum Brilliance and other vendors',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'None of these commercial products support more than 10 qubits and it’s been the case for several years.',
          'Don’t count on it for scalable quantum computing and scalable room temperature operations.',
        ],
        answers: [
          {
            question: 2,
            choice: 'other',
            answer: 'NV centers in diamond.',
            quotes: [
              'NV-center qubits have the benefit to be stable and to work potentially at ambient temperature.',
            ],
          },
          {
            question: 3,
            choice: '',
            answer: 'No commercial NV-center product supports more than 10 qubits.',
            quotes: [
              'None of these commercial products support more than 10 qubits and it’s been the case for several years.',
            ],
          },
          {
            question: 15,
            choice: 'scaling',
            answer:
              'No commercial NV-center product exceeds 10 qubits, and the author says not to count on it for scalable operation.',
            quotes: [
              'None of these commercial products support more than 10 qubits and it’s been the case for several years.',
              'Don’t count on it for scalable quantum computing and scalable room temperature operations.',
            ],
          },
        ],
      },
      {
        topic: 'qubit-quality',
        side: 'threat',
        direction: 'limitation',
        shown:
          "Microsoft's Majorana-1 and -2 announcements in 2025 and 2026 do not yet validate the topological architecture, which lacks operational metrics, and the 2029 FTQC target is judged uncertain if not unrealistic.",
        when: '2025 to 2026',
        organisation: 'Microsoft',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Microsoft’s Majorana-1 and -2 announcements in 2025 and 2026 do not yet validate the architecture which is still lacking operational metrics.',
          'Microsoft’s 2029 FTQC objective is a roadmap target whose feasibility remains uncertain if not totally unrealistic.',
        ],
        answers: [
          {
            question: 2,
            choice: 'topological',
            answer: 'Topological qubits based on Majorana zero modes.',
            quotes: [
              'Experimental solid-state platforms investigate Majorana zero modes, which are emergent quasiparticle excitations and should not be conflated with hypothetical elementary Majorana fermions.',
            ],
          },
          {
            question: 6,
            choice: 'roadmap',
            answer:
              'The architecture is not validated, and the 2029 FTQC objective is a roadmap target of uncertain feasibility.',
            quotes: [
              'Microsoft’s 2029 FTQC objective is a roadmap target whose feasibility remains uncertain if not totally unrealistic.',
            ],
          },
          {
            question: 15,
            choice: 'unvalidated-claim',
            answer:
              'The Majorana-1 and -2 announcements do not yet validate the architecture, which lacks operational metrics.',
            quotes: [
              'Microsoft’s Majorana-1 and -2 announcements in 2025 and 2026 do not yet validate the architecture which is still lacking operational metrics.',
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'Microsoft.',
            quotes: [
              'Microsoft’s Majorana-1 and -2 announcements in 2025 and 2026 do not yet validate the architecture which is still lacking operational metrics.',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Scaling is limited for superconducting qubits, which remain noisy and face challenges in control electronics, cabling and readout, and for quantum-dot spin qubits, demonstrated only at very low scale.',
        when: 'not stated',
        organisation: 'IBM, Google, Rigetti, IQM, Origin Quantum and others',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'They remain noisy and face scaling challenges, particularly in control electronics, cabling and readout.',
          'They have however been demonstrated only at a very low scale at this stage.',
        ],
        answers: [
          {
            question: 2,
            choice: 'superconducting',
            answer: 'Superconducting qubits, and quantum-dot spin qubits.',
            quotes: [
              'Superconducting qubits are among the most common approaches today, implemented by IBM, Google, Rigetti, IQM and Origin Quantum among others.',
            ],
          },
          {
            question: 15,
            choice: 'scaling',
            answer:
              'Superconducting qubits remain noisy with scaling challenges in control electronics, cabling and readout; spin qubits have been shown only at very low scale.',
            quotes: [
              'They remain noisy and face scaling challenges, particularly in control electronics, cabling and readout.',
              'They have however been demonstrated only at a very low scale at this stage.',
            ],
          },
        ],
      },
      {
        topic: 'speed',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Trapped-ion systems have slower gate speed, partly offset by high qubit-to-qubit connectivity that can reduce routing overhead and circuit depth.',
        when: 'not stated',
        organisation: 'not named',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'One key limitation is slower gate speed, partly offset by high qubit-to-qubit connectivity that can reduce routing overhead and circuit depth, as well as potentially lower hardware and energy requirements in some architectures.',
        ],
        answers: [
          {
            question: 2,
            choice: 'trapped-ion',
            answer: 'Trapped ions.',
            quotes: [
              'Trapped-ion qubits have achieved very high fidelities and provide a credible approach for running NISQ algorithms.',
            ],
          },
          {
            question: 15,
            choice: 'other',
            answer: 'Slower gate speed, partly offset by high qubit connectivity.',
            quotes: [
              'One key limitation is slower gate speed, partly offset by high qubit-to-qubit connectivity that can reduce routing overhead and circuit depth, as well as potentially lower hardware and energy requirements in some architectures.',
            ],
          },
        ],
      },
      {
        topic: 'availability',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Under a strict criterion (independently documented production deployment plus demonstrated advantage over the best classical baseline), no corporate quantum-computing application qualified by the September 2026 cutoff.',
        when: '2026-09',
        organisation: 'not named',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Under a strict criterion requiring an independently documented production deployment and a demonstrated advantage over the best practical classical baseline, no qualifying corporate quantum-computing application was identified by the book’s September 2026 cutoff.',
          'Many documented NISQ use cases run on fewer than 30 physical qubits and can therefore often be emulated classically at lower cost and sometimes faster.',
        ],
        answers: [
          {
            question: 15,
            choice: 'unvalidated-claim',
            answer:
              'No corporate application met the strict criterion, and many NISQ use cases (fewer than 30 physical qubits) can be emulated classically at lower cost.',
            quotes: [
              'Under a strict criterion requiring an independently documented production deployment and a demonstrated advantage over the best practical classical baseline, no qualifying corporate quantum-computing application was identified by the book’s September 2026 cutoff.',
              'Many documented NISQ use cases run on fewer than 30 physical qubits and can therefore often be emulated classically at lower cost and sometimes faster.',
            ],
          },
        ],
      },
      {
        topic: 'availability',
        side: 'threat',
        direction: 'limitation',
        shown:
          "IBM switched gears on 'quantum advantage' in August 2026 with three case studies still far from industry use cases, while its 'quantum utility' work had not reached industry-relevant applications.",
        when: '2026-08',
        organisation: 'IBM',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'IBM is second there, having evangelized a broad number of customers and developers since 2016, particularly around the theme of “quantum utility” which has not yet reached the realm of industry relevant applications even though they switched gears on “quantum advantage” in August 2026 with three case studies that are still far from being industry related.',
        ],
        answers: [
          {
            question: 15,
            choice: 'unvalidated-claim',
            answer:
              "IBM's quantum utility has not reached industry-relevant applications, and its August 2026 quantum advantage case studies are far from industry use cases.",
            quotes: [
              'IBM is second there, having evangelized a broad number of customers and developers since 2016, particularly around the theme of “quantum utility” which has not yet reached the realm of industry relevant applications even though they switched gears on “quantum advantage” in August 2026 with three case studies that are still far from being industry related.',
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'IBM.',
            quotes: [
              'IBM is second there, having evangelized a broad number of customers and developers since 2016, particularly around the theme of “quantum utility” which has not yet reached the realm of industry relevant applications even though they switched gears on “quantum advantage” in August 2026 with three case studies that are still far from being industry related.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Most quantum algorithms lack exponential speedup, and even the 2024 Google DQI optimization algorithm has significant resource estimates.',
        when: '2024',
        organisation: 'Google',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Relatively few quantum algorithms provide a theoretical computing time exponential or superpolynomial speedup, the main one being Shor’s integer factoring and discrete log algorithms.',
          'The 2024 DQI (Decoded Quantum Interferometry) from Google generated a lot of hope to solve optimization problems efficiently, but the related resource estimates are quite significant.',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'Few algorithms give exponential or superpolynomial speedup (mainly Shor), and the DQI optimization algorithm has significant resource estimates.',
            quotes: [
              'Relatively few quantum algorithms provide a theoretical computing time exponential or superpolynomial speedup, the main one being Shor’s integer factoring and discrete log algorithms.',
              'The 2024 DQI (Decoded Quantum Interferometry) from Google generated a lot of hope to solve optimization problems efficiently, but the related resource estimates are quite significant.',
            ],
          },
        ],
      },
      {
        topic: 'timeline',
        side: 'threat',
        direction: 'limitation',
        shown:
          'The document places the advent of scalable fault-tolerant quantum computers in a window between 5 and 15 years, depending on the estimate.',
        when: '2026-09',
        organisation: 'not named',
        status: 'forecast',
        claimSource: 'own work',
        quotes: [
          'But its advent is still uncertain and in a time window between 5 and 15 years depending on the estimates.',
        ],
        answers: [
          {
            question: 6,
            choice: 'forecast',
            answer: 'A forecast of FTQC availability in 5 to 15 years.',
            quotes: [
              'But its advent is still uncertain and in a time window between 5 and 15 years depending on the estimates.',
            ],
          },
          {
            question: 10,
            choice: '',
            answer:
              'FTQC advent is estimated in a window between 5 and 15 years, depending on the estimates; the document does not name the source.',
            quotes: [
              'But its advent is still uncertain and in a time window between 5 and 15 years depending on the estimates.',
            ],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'progress',
        shown:
          'More logical-qubit experiments were reported in 2026 (Quantinuum Helios, Google Willow), following QuEra logical qubits in 2023 and Google Willow in 2024, though the document gives no logical-qubit counts or error rates.',
        when: '2026',
        organisation: 'Quantinuum, Google',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          '• More logical qubits experiments, like with Quantinuum Helios and Google Willow.',
        ],
        answers: [
          {
            question: 1,
            choice: 'logical-qubits',
            answer:
              'More logical-qubit experiments, for example with Quantinuum Helios and Google Willow.',
            quotes: [
              '• More logical qubits experiments, like with Quantinuum Helios and Google Willow.',
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'Quantinuum and Google.',
            quotes: [
              '• More logical qubits experiments, like with Quantinuum Helios and Google Willow.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Google reported magic state cultivation on Willow in 2026, after proposing the technique in 2025.',
        when: '2026',
        organisation: 'Google',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: ['• Google magic state cultivation on Willow.'],
        answers: [
          {
            question: 1,
            choice: 'algorithm-run',
            answer: 'Magic state cultivation run on the Willow processor.',
            quotes: ['• Google magic state cultivation on Willow.'],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'Google.',
            quotes: ['• Google magic state cultivation on Willow.'],
          },
        ],
      },
      {
        topic: 'accessibility',
        side: 'threat',
        direction: 'progress',
        shown:
          'Most quantum computers are used through the cloud, offered by computer vendors and cloud providers; emulators support about 20 qubits on a laptop, 40 on a server, and 50-55 on an HPC in state-vector mode, over 100 with tensor networks for shallow circuits.',
        when: '2026',
        organisation: 'IBM, D-Wave, Amazon, Microsoft, Google, OVHcloud, Scaleway',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'Most quantum computers are used in the cloud, through offerings coming from the computer vendors themselves like IBM or D-Wave or from cloud service providers like Amazon, Microsoft, Google, OVHcloud and Scaleway.',
          'They support up to 20 qubits on a laptop, 40 on a server appliance and 50-55 on an HPC in state vector mode.',
        ],
        answers: [
          {
            question: 3,
            choice: '',
            answer:
              'Classical emulators handle about 20 qubits on a laptop, 40 on a server and 50-55 on an HPC in state-vector mode.',
            quotes: [
              'They support up to 20 qubits on a laptop, 40 on a server appliance and 50-55 on an HPC in state vector mode.',
            ],
          },
        ],
      },
      {
        topic: 'timeline',
        side: 'general',
        direction: 'limitation',
        shown:
          'Quantum computing hardware is not following a Moore-type exponential law: qubit numbers fit an exponential trend for a time and then stalled, and qubit fidelities and other figures of merit have not followed, particularly at scale.',
        when: 'not stated',
        organisation: 'not named',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'While qubit numbers are making progress and did fit some exponential trend for some time, and then stalled, it is not the case with qubit fidelities and many other figures of merit, particularly at scale.',
        ],
        answers: [
          {
            question: 15,
            choice: 'scaling',
            answer:
              'Qubit numbers fit an exponential trend for a time and then stalled, and fidelities and other metrics have not followed one, particularly at scale.',
            quotes: [
              'While qubit numbers are making progress and did fit some exponential trend for some time, and then stalled, it is not the case with qubit fidelities and many other figures of merit, particularly at scale.',
            ],
          },
        ],
      },
      {
        topic: 'policy',
        side: 'general',
        direction: 'progress',
        shown:
          'In 2026 IBM announced a $10B 5-year quantum investment, the USA issued quantum Executive Orders with a Dept of Commerce-led $2B manufacturing investment and a DoE Quantum Genesis program, and several quantum firms (Infleqtion, Xanadu, Horizon Quantum, IQM, Quantinuum, Pasqal) went public.',
        when: '2026',
        organisation: 'IBM, US government',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          '• IBM’s $10B 5-year quantum investment announcement.',
          '• USA POTUS Quantum Executive Orders, Dept Commerce led $2B manufacturing investment and DoE’s Quantum Genesis program and competition.',
        ],
        answers: [
          {
            question: 17,
            choice: 'other',
            answer: 'IBM and the US government, as named in the 2026 events table.',
            quotes: [
              '• IBM’s $10B 5-year quantum investment announcement.',
              '• USA POTUS Quantum Executive Orders, Dept Commerce led $2B manufacturing investment and DoE’s Quantum Genesis program and competition.',
            ],
          },
        ],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 3,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 5,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 3,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 4,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 2,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 2,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 8,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 8,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'Quantinuum-s-Quantum-Origin-Becomes-First-Software-Quantum-R',
    summary:
      "Quantinuum's April 2025 press release announces that its software QRNG, Quantum Origin, received NIST validation, the first software QRNG to do so. The page also carries later company news items on a $100 million CHIPS R&D award and investor conferences.",
    date: '2025-04-02',
    topics: ['availability', 'policy'],
    findings: [
      {
        topic: 'availability',
        side: 'protection',
        direction: 'progress',
        shown:
          "Quantum Origin, Quantinuum's software QRNG, received NIST validation and is described as the first software QRNG to achieve it.",
        when: '2025-04-02',
        organisation: 'Quantinuum',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'Quantum Origin is the first software QRNG to achieve this validation, establishing it as a crucial tool for federal agencies and agency partners in their mandated migration to post-quantum cryptography (PQC) under National Security Memorandum 10.',
        ],
        answers: [
          {
            question: 11,
            choice: 'deployed',
            answer:
              "Quantum Origin is a software QRNG delivered as self-contained software and generated using Quantinuum's quantum computers based in Colorado.",
            quotes: [
              'Quantum Origin is delivered entirely as self-contained software, making it adaptable to diverse environments from cloud solutions to highly sensitive systems.',
              "U.S. Made using Quantinuum's quantum computers based in Colorado, Quantum Origin helps mitigate supply chain risks associated with foreign-sourced hardware components.",
            ],
          },
          {
            question: 14,
            choice: 'validated',
            answer:
              'Quantum Origin received NIST validation, referred to in the subtitle as NIST SP 800-90B approval for the Validated Entropy Source.',
            quotes: [
              "Quantinuum, the industry leader in quantum computing with the world's highest performing quantum computer, today announced that Quantum Origin , the company's software Quantum Random Number Generator (QRNG), has received National Institute of Standards and Technology (NIST) validation.",
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'Quantinuum, the vendor, announced the validation of its own product.',
            quotes: [
              "Quantinuum, the industry leader in quantum computing with the world's highest performing quantum computer, today announced that Quantum Origin , the company's software Quantum Random Number Generator (QRNG), has received National Institute of Standards and Technology (NIST) validation.",
            ],
          },
        ],
        technology: 'qrng',
      },
      {
        topic: 'policy',
        side: 'general',
        direction: 'progress',
        shown:
          'Quantinuum finalized a $100 million CHIPS R&D award with the U.S. Department of Commerce to support R&D and U.S. manufacturing for fault-tolerant trapped-ion quantum computers.',
        when: '2026-09-08',
        organisation:
          'Quantinuum; U.S. Department of Commerce CHIPS Research and Development Office',
        status: 'other',
        claimSource: 'own work',
        quotes: [
          "Quantinuum (Nasdaq: QNT), a leading quantum computing company, today announced it has finalized an agreement with the U.S. Department of Commerce's CHIPS Research and Development Office for $100 million in federal funding deployed through the CHIPS and Science Act.",
        ],
        answers: [
          {
            question: 2,
            choice: 'trapped-ion',
            answer:
              'The award supports trapped-ion quantum computers built on the QCCD architecture.',
            quotes: [
              'The award, which follows a letter of intent announced in May, supports R&D and U.S. quantum semiconductor manufacturing capabilities needed to deploy large-scale, fault-tolerant trapped-ion quantum computers.',
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'Quantinuum announced the award.',
            quotes: [
              "Quantinuum (Nasdaq: QNT), a leading quantum computing company, today announced it has finalized an agreement with the U.S. Department of Commerce's CHIPS Research and Development Office for $100 million in federal funding deployed through the CHIPS and Science Act.",
            ],
          },
        ],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 1,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 1,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 1,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 2,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'Quantum-Resource-Estimates-for-Computing-Elliptic-Curve-Disc',
    summary:
      "The paper gives concrete quantum resource estimates for Shor's algorithm computing elliptic curve discrete logarithms over prime fields, derived from a classically simulated Toffoli-gate network for controlled point addition in LIQUi|>. It finds ECDLP needs fewer qubits and Toffoli gates than factoring an RSA modulus at comparable classical security, e.g. 2330 qubits and about 1.26e11 Toffoli gates for P-256.",
    date: '2017-06-21',
    topics: ['algorithms', 'speed'],
    findings: [
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Elliptic curve discrete logarithms over an n-bit prime field can be computed with at most 9n + 2⌈log2(n)⌉ + 10 qubits and at most 448n^3 log2(n) + 4090n^3 Toffoli gates.',
        when: '2017',
        organisation: 'Microsoft Research',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'We conclude that elliptic curve discrete logarithms on an elliptic curve defined over an n-bit prime field can be computed on a quantum computer with at most 9n + 2dlog2 (n)e + 10 qubits using a quantum circuit of at most 448n3 log2 (n) + 4090n3 Toffoli gates.',
        ],
        answers: [
          {
            question: 6,
            choice: 'simulated',
            answer:
              'Resource estimates derived from classical simulation of the Toffoli gate network, not a run on quantum hardware.',
            quotes: [
              'The estimates are derived from a simulation of a Toffoli gate network for controlled elliptic curve point addition, implemented within the framework of the quantum computing software tool suite LIQU i|i.',
            ],
          },
          {
            question: 7,
            choice: 'elliptic-curve',
            answer:
              "Shor's algorithm for the elliptic curve discrete logarithm problem on curves over prime fields, including NIST curves P-192 to P-521.",
            quotes: [
              'We are able to classically simulate the Toffoli networks corresponding to the controlled elliptic curve point addition as the core piece of Shor’s algorithm for the NIST standard curves P-192, P-224, P-256, P-384 and P-521.',
            ],
          },
          {
            question: 8,
            choice: '',
            answer:
              'At most 9n + 2⌈log2(n)⌉ + 10 qubits and at most 448n^3 log2(n) + 4090n^3 Toffoli gates for an n-bit prime field.',
            quotes: [
              'We conclude that elliptic curve discrete logarithms on an elliptic curve defined over an n-bit prime field can be computed on a quantum computer with at most 9n + 2dlog2 (n)e + 10 qubits using a quantum circuit of at most 448n3 log2 (n) + 4090n3 Toffoli gates.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'For NIST P-256, the point addition circuit needs 2330 logical qubits and the full Shor algorithm about 1.26e11 Toffoli gates, versus 6146 qubits and 1.86e13 Toffoli gates for factoring a 3072-bit modulus.',
        when: '2017',
        organisation: 'Microsoft Research',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'For example, our simulation of the point addition quantum circuit for the NIST standardized curve P-256 needs 2330 logical qubits and the full Shor algorithm would need about 1.26 · 1011 Toffoli gates.',
          'In comparison, Shor’s factoring algorithm for a 3072-bit modulus needs 6146 qubits and 1.86 · 1013 Toffoli gates5 , which aligns with results by Proos and Zalka showing that it is easier to break ECC than RSA at comparable classical security.',
        ],
        answers: [
          {
            question: 4,
            choice: '',
            answer: '2330 logical qubits for P-256 (no logical error rate given).',
            quotes: [
              'For example, our simulation of the point addition quantum circuit for the NIST standardized curve P-256 needs 2330 logical qubits and the full Shor algorithm would need about 1.26 · 1011 Toffoli gates.',
            ],
          },
          {
            question: 7,
            choice: 'elliptic-curve',
            answer:
              'Elliptic curve discrete logarithm on NIST P-256 (256-bit prime field), compared with RSA-3072.',
            quotes: [
              'For example, our simulation of the point addition quantum circuit for the NIST standardized curve P-256 needs 2330 logical qubits and the full Shor algorithm would need about 1.26 · 1011 Toffoli gates.',
            ],
          },
          {
            question: 8,
            choice: '',
            answer: 'P-256 needs 2330 logical qubits and about 1.26e11 Toffoli gates.',
            quotes: [
              'For example, our simulation of the point addition quantum circuit for the NIST standardized curve P-256 needs 2330 logical qubits and the full Shor algorithm would need about 1.26 · 1011 Toffoli gates.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Interpolated resource estimates give ECC fewer qubits and Toffoli gates than RSA at similar classical security, e.g. 256-bit ECC at 2330 qubits and 1.26e11 Toffoli gates versus RSA-3072 at 6146 qubits and 1.86e13.',
        when: '2017',
        organisation: 'Microsoft Research',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'The results also support estimates given earlier by Proos and Zalka and indicate that, for current parameters at comparable classical security levels, the number of qubits required to tackle elliptic curves is less than for attacking RSA, suggesting that indeed ECC is an easier target than RSA.',
          'Our findings imply that attacking elliptic curve cryptography is indeed easier than attacking RSA, even for relatively small key sizes.',
        ],
        answers: [
          {
            question: 7,
            choice: 'elliptic-curve',
            answer:
              'Elliptic curve discrete logarithm versus RSA moduli, at comparable classical security.',
            quotes: [
              'Our findings imply that attacking elliptic curve cryptography is indeed easier than attacking RSA, even for relatively small key sizes.',
            ],
          },
          {
            question: 9,
            choice: '',
            answer:
              "The results support Proos and Zalka's earlier estimates; but the Toffoli counts and qubit numbers obtained are higher than their theoretically predicted values.",
            quotes: [
              'However, neither the Toffoli gate counts for factoring that were provided in [21], nor the ones for elliptic curves that were provided here are as low as the theoretically predicted “time” estimates in [39].',
              'Also, the number of qubits in our simulation-based estimates is higher than the ones conjectured in [39].',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'limitation',
        shown:
          "The qubit count is higher than Proos and Zalka's conjecture because the binary GCD inversion generates one garbage bit in each of 2n rounds, needing about 2n more qubits, plus an extra n-qubit register to copy out the result and reverse the circuit.",
        when: '2017',
        organisation: 'Microsoft Research',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Since the basis for register sharing in [39] is an experimental analysis, Proos and Zalka provide a space analysis that does not take into account the register sharing optimization.',
          'With this space analysis, we still need about 2n qubits more than their Euclidean algorithm.',
          'These qubits come from the fact that our extended binary GCD algorithm generates one bit of garbage in each of the 2n rounds.',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              "The reversible binary GCD modular inversion needs about 2n qubits more than Proos and Zalka's Euclidean algorithm and an extra n-qubit register for clean-up; register sharing is left unimplemented.",
            quotes: [
              'With this space analysis, we still need about 2n qubits more than their Euclidean algorithm.',
              'We could not see how to avoid this and how to achieve step-wise reversibility for the extended binary Euclidean algorithm.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Modular inversion is by far the most costly operation in the affine group law, requiring four inversions per point addition and the largest qubit count, 7n + 2⌈log2(n)⌉ + 9 qubits.',
        when: '2017',
        organisation: 'Microsoft Research',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Performing the modular inversion on a quantum computer is by far the most costly operation required in order to implement the affine group law of an elliptic curve.',
          'Because the maximum amount of qubits is used during an inversion operation, the overall number of logical qubits for the controlled elliptic curve point addition in our simulation is 9n + 2dlog2 (n)e + 10.',
        ],
        answers: [
          {
            question: 15,
            choice: 'scaling',
            answer:
              'Modular inversion dominates the cost; four calls per point addition, and it fixes the lower bound on qubit count (7n + 2⌈log2(n)⌉ + 9 for inversion).',
            quotes: [
              'The need for computing and uncomputing the slope λ leads to four calls to the inversion in Algorithm 1.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          "Exceptional cases of the generic group law affect only a negligible fraction (about n/2^(n-1) in total) of scalars, supporting use of generic point addition in Shor's algorithm.",
        when: '2017',
        organisation: 'Microsoft Research',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Hence, for a fixed uniform random a, the probability for (k, `) being valid is at least (1 − n/2n )2 = 1 − n/2n−1 + n2 /22n ≈ 1 − n/2n−1 .',
          'This result confirms the rough estimate by Proos and Zalka [39, Section 4.2] of a fidelity loss of 4n/p ≥ 4n/2n+1 .',
        ],
        answers: [
          {
            question: 9,
            choice: '',
            answer:
              "The analysis confirms Proos and Zalka's earlier estimate of fidelity loss from exceptional cases, 4n/p.",
            quotes: [
              'This result confirms the rough estimate by Proos and Zalka [39, Section 4.2] of a fidelity loss of 4n/p ≥ 4n/2n+1 .',
            ],
          },
        ],
      },
      {
        topic: 'speed',
        side: 'threat',
        direction: 'progress',
        shown:
          'For P-256, the simulated point addition circuit gives a Toffoli depth of 1.16e11 against 1.26e11 Toffoli gates, showing some exploitable parallelism; the point addition cost scales as 224n^2 log2(n) + 2045n^2 Toffoli gates.',
        when: '2017',
        organisation: 'Microsoft Research',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Overall, we find that the circuit Toffoli depth is a little bit smaller than the total number of Toffoli gates which shows that there is some parallelism in the circuit that can be exploited when implementing it on a quantum computer that facilitates parallel application of quantum gates.',
          'As a result, we estimate that the number of Toffoli gates in the point addition circuit scales as 224n2 log2 (n) + 2045n2 .',
        ],
        answers: [
          {
            question: 8,
            choice: '',
            answer:
              'Point addition needs about 224n^2 log2(n) + 2045n^2 Toffoli gates; the full algorithm iterates it 2n times.',
            quotes: [
              'As a result, we estimate that the number of Toffoli gates in the point addition circuit scales as 224n2 log2 (n) + 2045n2 .',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          "A variation of Shor's algorithm from Ekerå and Håstad would reduce phase estimation rounds from 2n to n/2 for factoring, dividing the RSA Toffoli counts by 4, but it does not apply to the ECC results because it only covers short discrete logarithms.",
        when: '2017',
        organisation: 'Ekerå and Håstad',
        status: 'assessment',
        claimSource: 'relayed from Ekerå and Håstad [14]',
        quotes: [
          'Inasmuch as the argument given in [14] applies only to the case of discrete logarithms that are guaranteed to be small, it does not apply to the ECC column in Table 2, however, the argument given about factoring does apply.',
          'While this does not save qubits, it does lead to a division by 4 of all reported resource counts on the number of Toffoli gates in the RSA column of Table 2.',
        ],
        answers: [
          {
            question: 7,
            choice: 'rsa',
            answer: 'RSA factoring (the argument applies to factoring, not to the ECC column).',
            quotes: [
              'Inasmuch as the argument given in [14] applies only to the case of discrete logarithms that are guaranteed to be small, it does not apply to the ECC column in Table 2, however, the argument given about factoring does apply.',
            ],
          },
          {
            question: 9,
            choice: '',
            answer:
              'RSA Toffoli counts in Table 2 would be divided by 4 if lattice-based classical post-processing is used; no change for the ECC column.',
            quotes: [
              'While this does not save qubits, it does lead to a division by 4 of all reported resource counts on the number of Toffoli gates in the RSA column of Table 2.',
            ],
          },
        ],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 1,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 1,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 4,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 3,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 3,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 2,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'Quantum-computation-with-realistic-magic-state-factories',
    summary:
      "The paper gives a detailed resource assessment of magic state factories in a surface code quantum computer, introducing a constant-time subsystem-code realisation of Bravyi-Haah distillation (gauge-MSD) and a 'module checking' postselection that exploits correlated errors. It finds that a factory for post-classical factoring can be as small as 6.3 million data qubits at 10^-4 gate error and shows that distillation costs scale as a constant factor over surface code costs.",
    date: '2016-05-23',
    topics: ['algorithms', 'scalability', 'cost'],
    findings: [
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'progress',
        shown:
          'A magic state factory able to supply all magic states for time-optimal factoring of a 1000-bit number needs about 6.3 million physical data qubits at 10^-4 physical error rate (5.6 million in a quoted estimate), ignoring ancilla qubits and assuming long-range interactions; at 10^-3 it needs 1.73 × 10^8.',
        when: '2016',
        organisation: "University of Oxford and University of Sheffield (O'Gorman and Campbell)",
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'We find that the magic state factory required for post-classical factoring can be as small as 6.3 million data qubits, ignoring ancilla qubits, assuming 10−4 error gates, and the availability of long range interactions.',
          'We find that all the magic states required for a time-optimal factorisation of a 1000 bit number can be produced with a surface code magic state factory of 5.6 million ‘data qubits’, if the infidelity of operations on physical qubits is 10−4 .',
        ],
        answers: [
          {
            question: 6,
            choice: 'assessment',
            answer:
              'A resource assessment and blueprint, based on analytic estimates and Monte Carlo simulation, not a built machine.',
            quotes: [
              'Taking all factors into consideration, we present a blueprint for a factory capable of delivering enough magic states to solve large Shor’s algorithm tasks, beyond the reach of classical computation, within a surface code quantum computer.',
            ],
          },
          {
            question: 7,
            choice: 'rsa',
            answer:
              "Shor's algorithm for factoring, with 1000, 2000 and 4000 bit numbers considered.",
            quotes: [
              'We consider an implementation of Shor’s algorithm requiring 40N 3 Toffoli gates, which dominates the overhead.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Bravyi-Haah distillation can be realised in constant time (circuit depth 4 for each of the X and Z measurement sets) using subsystem-code gauge fixing and a cat-state ancilla, with total space-time cost about (48k+112)d^3, without needing braiding.',
        when: '2016',
        organisation: "University of Oxford and University of Sheffield (O'Gorman and Campbell)",
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'We present a method of realising the Bravyi-Haah block protocols [16] in constant time without relying on braiding operations, providing a fast implementation to other architectures.',
          'Therefore, the total space-time cost amounts to Ntot tblock ∼ (48k + 112)d3 , which compares well against other approaches (see App. A).',
        ],
        answers: [
          {
            question: 1,
            choice: 'other',
            answer:
              'A low-level circuit realisation (gauge-MSD) of the Bravyi-Haah (3k+8)→k block protocols whose depth does not grow with k, using 6k+14 logical qubits.',
            quotes: [
              'Our realisation uses a number of ancilla qubits, so that in addition to the n = 8 + 3k qubits being distilled we also use nanc = 3k + 6 ancilla qubits, giving ntot = 6k + 14 logical qubits in total.',
            ],
          },
          {
            question: 6,
            choice: 'simulated',
            answer:
              'A theoretical construction; the authors also confirmed the k = 2 case by full wavefunction simulation.',
            quotes: [
              'We report that we have independently confirmed the validity of the protocol for k = 2 by full wavefunction simulation, which further confirmed that all single errors are detected and all two errors processes lead to outputs with correlated errors.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          "Tracking correlated errors (rather than the union bound) and adding 'module checking' gives up to four times fewer raw magic states in some regimes and a factor of about 3 spacetime reduction in certain parameter regimes; analytic and Monte Carlo estimates agree to under 10% for k ≤ 14.",
        when: '2016',
        organisation: "University of Oxford and University of Sheffield (O'Gorman and Campbell)",
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'We find that module checking is superior to block checking for a large proportion of target error rates, and can use up to four times fewer raw magic states in some regimes.',
          'In fact wherever the block protocols are involved, if k ≤ 14 we find the percentage difference in between the numerical simulation and analytic estimate is < 10%.',
          'The results of these simulations suggest that module checking can provide an improvement of a factor of 3 in the spacetime overhead in certain parameter regimes.',
        ],
        answers: [
          {
            question: 6,
            choice: 'simulated',
            answer: 'Shown by analytic estimates and Monte Carlo numerical simulation.',
            quotes: [
              'We perform numerical Monte Carlo simulations by sampling from the probability distribution of the raw magic states, where Pr(x) = |x| (1 − )N −|x| , and track its evolution through the magic state factory.',
            ],
          },
          {
            question: 9,
            choice: '',
            answer:
              'Module checking can use up to four times fewer raw magic states than block checking in some regimes and gives about a factor 3 spacetime saving; a three-round 10-10-10 factory reaches global error 2.3 × 10^-16 versus about 10^-11 estimated for block checking.',
            quotes: [
              'We find that module checking is superior to block checking for a large proportion of target error rates, and can use up to four times fewer raw magic states in some regimes.',
              'If the factory is module checked then this ‘10-10-10’ factory has a global error rate glo = 2.3 × 10−16 , making this a valid protocol.',
              'However the estimate of the global error rate of a block checked factory gives 103 × BC ∼ 10−11 so this would not be a valid factory for this task.',
            ],
          },
          {
            question: 15,
            choice: 'other',
            answer:
              'Near transitions between j and j+1 distillation rounds module checking loses its advantage and may be slightly outperformed, because the higher-k codes used have much lower success probability.',
            quotes: [
              'However, near a transition from j to j+1 rounds of distillation, module checking loses it advantage and may even be slightly outperformed.',
            ],
          },
        ],
      },
      {
        topic: 'cost',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Magic state factories dominate the resources: factories need 10^8-scale physical qubits at 10^-3 gate error, and runs take weeks to years at slow surface code cycles (e.g. 8 years for 4000-bit Shor at tsc = 10^-3 s), so early quantum computers may focus on other problems.',
        when: '2016',
        organisation: "University of Oxford and University of Sheffield (O'Gorman and Campbell)",
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'We note that due to the large resource overhead that we have demonstrated, early quantum computers may focus on other problems, particularly in quantum chemistry.',
          'In a fully costed analysis, as we perform here, error correction costs overwhelm and dominate the cost of magic state factories.',
        ],
        answers: [
          {
            question: 15,
            choice: 'cost',
            answer:
              'Error correction costs dominate factory costs, and the factory sizes and run times are large, e.g. 2.50 × 10^8 physical qubits and 8 years for 4000-bit Shor at pg = 10^-3 and tsc = 10^-3 s.',
            quotes: [
              'In a fully costed analysis, as we perform here, error correction costs overwhelm and dominate the cost of magic state factories.',
            ],
          },
        ],
      },
      {
        topic: 'cost',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Magic-state-free alternatives such as 3D gauge color codes currently need an order of magnitude lower phenomenological threshold than the surface code, requiring physical error rates below 0.1%, so they are not yet competitive.',
        when: '2016',
        organisation: "University of Oxford and University of Sheffield (O'Gorman and Campbell)",
        status: 'assessment',
        claimSource: 'relayed from refs [11, 12] (Brown, Nickerson and Browne; Bravyi and Cross)',
        quotes: [
          'However, current evidence indicates an order of magnitude worse phenomenological threshold for color codes [11, 12] compared to the phenomenological threshold for the surface code.',
          'Therefore, with current technology and fidelities, known schemes for avoiding magic states are a false economy.',
        ],
        answers: [
          {
            question: 15,
            choice: 'error-rates',
            answer:
              '3D color codes seem to require physical error rates below 0.1%, with an order of magnitude worse phenomenological threshold than the surface code.',
            quotes: [
              'This points towards 3D color codes requiring physical error rates of below 0.1%.',
            ],
          },
        ],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 1,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 3,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 1,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 1,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 3,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'Quantum-cryptography-Public-key-distribution-and-coin-tossin',
    summary:
      'The 1984 Bennett and Brassard paper proposes using polarized single photons and the uncertainty principle to distribute random keys between parties with no prior shared secret (the BB84 protocol), and a quantum coin-tossing protocol. It argues eavesdropping can be detected with high probability, notes practical limits such as weak, non-amplifiable transmissions and no digital signatures, and shows coin tossing could be subverted in principle using Einstein-Podolsky-Rosen photon pairs.',
    date: '2020-03-14',
    topics: ['algorithms', 'qubit-quality', 'availability', 'policy'],
    findings: [
      {
        topic: 'algorithms',
        side: 'protection',
        direction: 'progress',
        shown:
          'Quantum coding with non-orthogonal polarization states can distribute random key bits securely between parties who share no initial secret, because any eavesdropping on a photon in transit disturbs it detectably (no measurement yields more than 1/2 expected bit of information without inducing disagreement with probability at least b/2).',
        when: '1984',
        organisation: 'Bennett (IBM Research) and Brassard (Univ. de Montreal)',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          "Specifically, it can be shown that no measurement on a photon in transit, by an eavesdropper who is informed of the photon's•original basis only after he has performed his measurement, can yield more than 1/2 expected bits of information abo�t the key bit encoded by that photon; and that any such measurement yielding b bits of expected information (b s 1/2) must induce a disagreement with probability at least b/2 if the measured photon, or an attempted forgery of it, is later re-measured in its original basis.",
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer: 'The detection guarantee holds only as an information-theoretic result.',
            quotes: [
              'Except where otherwise noted the protocols are provably secure even against an opponent with superior technology and unli11ited COftputing power, barring fundamental violations of accepted physical laws.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'availability',
        side: 'protection',
        direction: 'limitation',
        shown:
          'Quantum transmissions are necessarily very weak and cannot be amplified in transit, and quantum cryptography offers no digital signatures, certified mail or ability to settle disputes before a judge.',
        when: '1984',
        organisation: 'Bennett and Brassard',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Offsetting these advantages is the practical disadvantage that quantum transmissions are neces­sarily very weak and cannot be amplifi�d in transit.',
          'Moreover, quantum cryptography does not provide di­gital signatures, or applications such as certified 11ail or the ability to settle disputes before a judge.',
        ],
        answers: [
          {
            question: 15,
            choice: 'distance',
            answer:
              'Quantum transmissions are very weak and cannot be amplified in transit; no digital signatures, certified mail or dispute settlement.',
            quotes: [
              'Offsetting these advantages is the practical disadvantage that quantum transmissions are neces­sarily very weak and cannot be amplifi�d in transit.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'qubit-quality',
        side: 'protection',
        direction: 'limitation',
        shown:
          'Photon losses in transit and detector inefficiency mean Bob receives only some photons, and only half of those detected carry usable bits because he guesses the correct basis for half.',
        when: '1984',
        organisation: 'Bennett and Brassard',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          "Thus Bob obtains mean­ingful data from only half the photons he detects-­those for which he guessed the corre'ct polarization basis.",
          "Bob's information is further degraded I>¥ the fact that, realistically, some of the photons would be lost in transit or would fail to be counted by Bob's imperfectly-efficient detectors.",
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'Only about half of detected photons yield key bits, and further loss comes from transit losses and imperfect detectors.',
            quotes: [
              "Thus Bob obtains mean­ingful data from only half the photons he detects-­those for which he guessed the corre'ct polarization basis.",
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'policy',
        side: 'protection',
        direction: 'limitation',
        shown:
          'The key distribution depends on an ordinary classical channel that is immune to active eavesdropping, or else on a small pre-shared secret key used for Wegman-Carter authentication, and eavesdroppers can still deny communication by suppressing messages.',
        when: '1984',
        organisation: 'Bennett and Brassard',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'The need for the public (non-quantum) channel in this scheme to be immune to active eavesdropping can be relaxed if the Alice and Bob have agreed be­forehand on a small secret key, which they use ·to create Wegman-Carter authentication tags [WCI for their messages over the public channel.',
          'The eavesdropper can still prevent communication by suppressing messages in the public channel, as of course he can by sup­pressing or excessively perturbing the photons sent through the quantum channel.',
        ],
        answers: [
          {
            question: 15,
            choice: 'dependency',
            answer:
              'The scheme needs an authenticated classical channel (or a small pre-shared secret key), and an eavesdropper can still block communication.',
            quotes: [
              'The need for the public (non-quantum) channel in this scheme to be immune to active eavesdropping can be relaxed if the Alice and Bob have agreed be­forehand on a small secret key, which they use ·to create Wegman-Carter authentication tags [WCI for their messages over the public channel.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'algorithms',
        side: 'protection',
        direction: 'progress',
        shown:
          'A quantum coin-tossing protocol is presented that is secure against traditional kinds of cheating, even by an opponent with unlimited computing power, unlike prior protocols based on unproved complexity assumptions.',
        when: '1984',
        organisation: 'Bennett and Brassard',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'By contrast, we present here a scheme 1.nvolv1.ng classical a11d quantcim messages which is secure �gainst traditional k1.nds of cheating, e"vcn by. an opponerot with unlimited computing power.',
          "Previous protocols for this problem are based on unproved assumptions in computational complexity theory, •·nich makes them vulnerable to a breakthro'-lgh in algorithm design.",
        ],
        answers: [],
        technology: 'quantum-based-cryptography',
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 4,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'Reducing-the-Number-of-Qubits-in-Quantum-Discrete-Logarithms',
    summary:
      'The paper proposes a quantum algorithm for the elliptic curve discrete logarithm problem that uses projective coordinates, a Residue Number System, a Legendre-symbol output compression and spooky pebbling to cut the logical qubit count to 3.12n + o(n). This halves the qubits of the prior best estimate (about 1193 qubits for 256-bit curves versus 2124) but raises the Toffoli count by a factor of more than a thousand.',
    date: '2026-02',
    topics: ['algorithms', 'speed'],
    findings: [
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'limitation',
        shown:
          'The qubit reduction costs gate count: asymptotic complexity rises from O(n^3) to Õ(n^4), and the Toffoli count is multiplied by more than a thousand.',
        when: '2026-02',
        organisation: 'Chevignard, Fouque, Schrottenloher (Univ Rennes, Inria, CNRS, IRISA)',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'While the qubit count can be halved compared to previous works, this comes at a high price regarding the Toffoli gate count, which is multiplied by more than a thousand.',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'Qubit savings come at the expense of a large increase in gate count, from O(n^3) to Õ(n^4), with Toffoli count multiplied by more than a thousand.',
            quotes: [
              'While the qubit count can be halved compared to previous works, this comes at a high price regarding the Toffoli gate count, which is multiplied by more than a thousand.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'For P-224 the algorithm needs 1098 qubits against 1399 for RSA-2048 (Gidney), 21.5% fewer, but 2^42.42 Toffoli gates instead of 2^32.60; for P-256 it needs 1193 qubits against 2043 for RSA-3072.',
        when: '2026-02',
        organisation: 'Chevignard, Fouque, Schrottenloher (Univ Rennes, Inria, CNRS, IRISA)',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          "For P-224, whose classical security level of 112 bits should be comparable to RSA-2048, we obtain 1098 qubits against Gidney's count of 1399 [17] (i.e., 21.5% less), but 242.42 Toffoli gates instead of 232.60 (i.e., up by a factor 1000).",
          'For P-256, which should be compared to RSA-3072, we obtain 1193 qubits against 2043.',
        ],
        answers: [
          {
            question: 7,
            choice: 'elliptic-curve',
            answer:
              'Elliptic curve discrete logarithm on P-224 and P-256, compared with RSA-2048 and RSA-3072 factoring.',
            quotes: [
              "For P-224, whose classical security level of 112 bits should be comparable to RSA-2048, we obtain 1098 qubits against Gidney's count of 1399 [17] (i.e., 21.5% less), but 242.42 Toffoli gates instead of 232.60 (i.e., up by a factor 1000).",
            ],
          },
        ],
      },
      {
        topic: 'speed',
        side: 'threat',
        direction: 'limitation',
        shown:
          'The dominating cost is the RNS computation: about 2^14 to 2^17 RNS primes, with a per-prime Toffoli cost of 2^23.11 (P-224) to 2^24.82 (P-521), and the authors state the circuit has not been optimized with Montgomery representation.',
        when: '2026-02',
        organisation: 'Chevignard, Fouque, Schrottenloher (Univ Rennes, Inria, CNRS, IRISA)',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Number of RNS primes 213.99 214.55 216.08 217.2',
          'Using Montgomery representation, these costs could be reduced by a factor 2 or 3 [33].',
        ],
        answers: [
          {
            question: 15,
            choice: 'cost',
            answer:
              'Gate cost is dominated by table lookups and point additions evaluated for many RNS primes; further optimization is expected to give only a factor 2 or 4.',
            quotes: [
              'We could likely gain a factor 2 or 4 here by improving Algorithm 1 and using a more optimized modular multiplication circuit (especially by using Montgomery representation, as is common practice [20]).',
            ],
          },
        ],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 1,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 2,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'Reducing-the-Number-of-Qubits-in-Quantum-Factoring',
    summary:
      "The paper presents a classical reversible-arithmetic method, based on a Residue Number System, that computes only the least significant bits of the modular exponentiation in Shor's algorithm, and combines it with May-Schlieper compression and the Ekerå-Håstad variant to cut the logical qubit count for factoring and discrete logarithms. It estimates 1730 logical qubits for RSA-2048 (about 40 runs of roughly 2^35.5 Toffolis) and 684 qubits for a 224-bit discrete log in a 2048-bit safe-prime group, at the cost of more gates and multiple runs, with correctness resting on heuristics.",
    date: '2025-05',
    topics: ['algorithms', 'scalability'],
    findings: [
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Factoring n-bit RSA moduli with n/2 + o(n) logical qubits, using o(log N) work qubits to obtain the least significant bits of the modular exponentiation output, versus about 2n qubits in current envisioned implementations.',
        when: '2025',
        organisation: 'Chevignard, Fouque, Schrottenloher (Univ Rennes, Inria, CNRS, IRISA)',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Consequently we can factor n-bit RSA moduli using n/2 + o(n) qubits, while current envisioned implementations require about 2n qubits.',
          'In this paper, we show that using only o(log N ) work qubits, one can obtain the least significant bits of the modular exponentiation output.',
        ],
        answers: [
          {
            question: 4,
            choice: '',
            answer: 'N/2 + o(n) logical qubits for factoring n-bit RSA moduli.',
            quotes: [
              'Consequently we can factor n-bit RSA moduli using n/2 + o(n) qubits, while current envisioned implementations require about 2n qubits.',
            ],
          },
          {
            question: 7,
            choice: 'rsa',
            answer: 'RSA moduli of n bits (factoring); also discrete logarithms in Z*_N.',
            quotes: [
              'Consequently we can factor n-bit RSA moduli using n/2 + o(n) qubits, while current envisioned implementations require about 2n qubits.',
            ],
          },
          {
            question: 9,
            choice: '',
            answer:
              'The qubit requirement falls from about 2n in envisioned implementations to n/2 + o(n); the best prior circuit cited, by Zalka, had 1.5n qubits.',
            quotes: [
              'The best count is from [38], where Zalka proposes a circuit with 1.5n qubits, and suggests that it could be reduced further.',
              'Consequently we can factor n-bit RSA moduli using n/2 + o(n) qubits, while current envisioned implementations require about 2n qubits.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Resource estimate for RSA-2048: 1730 logical qubits including ancillas, about 2^35.54 Toffoli gates for a single circuit run and on average 40 runs, for a total of about 2^40.87 Toffolis.',
        when: '2025',
        organisation: 'Chevignard, Fouque, Schrottenloher (Univ Rennes, Inria, CNRS, IRISA)',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'To factor an RSA-2048 instance, we estimate that 1730 logical qubits and 236 Toffoli gates will suffice for a single run, and the algorithm needs on average 40 runs.',
          'We need 40 measurements on average, i.e., a total of 240.87 Toffolis (almost a thousand times bigger than [19]).',
        ],
        answers: [
          {
            question: 6,
            choice: 'simulated',
            answer:
              'A resource estimate from an implemented classical algorithm and a Qiskit implementation of the multi-product circuit, not a run on quantum hardware.',
            quotes: [
              'We implemented the main components of our algorithm in order to estimate its gate and qubit counts precisely.',
            ],
          },
          {
            question: 7,
            choice: 'rsa',
            answer: 'RSA-2048 factoring.',
            quotes: [
              'To factor an RSA-2048 instance, we estimate that 1730 logical qubits and 236 Toffoli gates will suffice for a single run, and the algorithm needs on average 40 runs.',
            ],
          },
          {
            question: 9,
            choice: '',
            answer:
              "Compared with Gidney and Ekerå's 6144 qubits and 2^31.3 Toffolis, the qubit count falls to 1730 but the single-circuit Toffoli count rises to 2^35.5, and the total to 2^40.9 over about 40 runs.",
            quotes: [
              "This can be compared to Gidney and Ekerå's estimations of 231.3 Toffoli gates and 6144 qubits [19].",
              'This brings the total Toffoli gate count to 240.9 .',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Resource estimate for a 224-bit discrete logarithm (112-bit classical security) in a 2048-bit safe-prime group: 684 logical qubits, about 2^32.2 Toffoli gates per run, and 20 runs on average.',
        when: '2025',
        organisation: 'Chevignard, Fouque, Schrottenloher (Univ Rennes, Inria, CNRS, IRISA)',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'To solve a discrete logarithm instance of 224 bits (112bit classical security) in a safe-prime group of 2048 bits, we estimate that 684 logical qubits would suffice, and 20 runs with 232 Toffoli gates each.',
        ],
        answers: [
          {
            question: 7,
            choice: 'diffie-hellman',
            answer:
              'Discrete logarithm with a 224-bit exponent in a 2048-bit safe-prime group, which offers 112 bits of classical security.',
            quotes: [
              'To solve a discrete logarithm instance of 224 bits (112bit classical security) in a safe-prime group of 2048 bits, we estimate that 684 logical qubits would suffice, and 20 runs with 232 Toffoli gates each.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'limitation',
        shown:
          'The qubit reduction comes with a higher gate cost: a single RSA-2048 run needs about 2^35.5 Toffolis against 2^31.3 for Gidney and Ekerå (a factor 2^5 per run), and the compressed Ekerå-Håstad approach needs multiple runs (about 40 on average), making the total almost a thousand times larger.',
        when: '2025',
        organisation: 'Chevignard, Fouque, Schrottenloher (Univ Rennes, Inria, CNRS, IRISA)',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'The difference for a single run is of a factor 25 , and multiple runs are required in our case.',
          'We need 40 measurements on average, i.e., a total of 240.87 Toffolis (almost a thousand times bigger than [19]).',
        ],
        answers: [
          {
            question: 15,
            choice: 'cost',
            answer:
              'The arithmetic circuit has O(n^3) gates, with a constant factor the authors say is small but remains higher than the state-of-the-art benchmark for quantum factoring; a single run costs about 2^5 times more, and multiple runs are required.',
            quotes: [
              'The difference for a single run is of a factor 25 , and multiple runs are required in our case.',
              'While the constant factor in the O is small according to our estimates, it remains higher than state-of-the art benchmarks for quantum factoring [19].',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'limitation',
        shown:
          'The correctness of the algorithm depends on heuristics: Heuristic 1 (the modular exponentiation behaves like a random periodic function) and Heuristic 2/3 (the truncated computation is correct with high probability). Success was checked classically on the RSA-2048 challenge instance only for failure probabilities around 2^-6.',
        when: '2025',
        organisation: 'Chevignard, Fouque, Schrottenloher (Univ Rennes, Inria, CNRS, IRISA)',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'The correctness of this algorithm depends on two heuristics.',
          'This allowed us to verify the correctness of our algorithm and of Heuristic 3 for failure probabilities around 2−6 .',
        ],
        answers: [
          {
            question: 15,
            choice: 'unvalidated-claim',
            answer:
              'The correctness of the algorithm depends on two heuristics; the first, on the distribution of outputs of an exponentiation modulo N, could certainly be simplified and is left as an open question.',
            quotes: [
              'The correctness of this algorithm depends on two heuristics.',
              'The first one, which is related to the distribution of the outputs of an exponentiation modulo N , could certainly be simplified, and we leave this as an interesting open question.',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'limitation',
        shown:
          'The approach relies on integer-arithmetic tools (RNS, Chinese remaindering) that do not exist in elliptic curve groups, so it does not extend to elliptic-curve discrete logarithms, which remain an open question.',
        when: '2025',
        organisation: 'Chevignard, Fouque, Schrottenloher (Univ Rennes, Inria, CNRS, IRISA)',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Unfortunately, the approach that we used in this paper uses specific tools of integer arithmetic (the RNS, Chinese remaindering) which simply do not exist in elliptic curve groups.',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'The approach uses integer-arithmetic tools (the RNS and Chinese remaindering) that do not exist in elliptic curve groups; compressing the workspace register for elliptic curves while keeping the circuit size polynomial is an open question.',
            quotes: [
              'Unfortunately, the approach that we used in this paper uses specific tools of integer arithmetic (the RNS, Chinese remaindering) which simply do not exist in elliptic curve groups.',
              'Whether there is another way to compress their workspace register (while keeping the circuit size polynomial in n) is an interesting open question.',
            ],
          },
        ],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 1,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 1,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 3,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 2,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 3,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'SG-MAS-QKD-Sandbox-Report-2025',
    summary:
      'MAS, with DBS, HSBC, OCBC, UOB, SPTel and SpeQtral, completed a proof-of-concept sandbox testing Quantum Key Distribution for secure communications in the financial sector and published a technical report on it. The report finds QKD can strengthen network security but needs stronger trusted-node security assurance and better interoperability between providers.',
    date: '2025-09-29',
    topics: ['availability'],
    findings: [
      {
        topic: 'availability',
        side: 'protection',
        direction: 'progress',
        shown:
          'MAS and four banks deployed a QKD solution provided jointly by SPTel and SpeQtral and validated that QKD can be used to securely transfer sensitive data.',
        when: '2025-09',
        organisation: 'MAS with DBS, HSBC, OCBC, UOB, SPTel and SpeQtral',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'Through the sandbox, MAS and the participating banks were able to deploy a QKD solution jointly provided by SPTel and SpeQtral to validate that QKD can be used to securely transfer sensitive data.',
        ],
        answers: [
          {
            question: 1,
            choice: 'other',
            answer:
              'A proof-of-concept sandbox deploying a QKD solution to securely transfer sensitive data in the financial sector.',
            quotes: [
              'Through the sandbox, MAS and the participating banks were able to deploy a QKD solution jointly provided by SPTel and SpeQtral to validate that QKD can be used to securely transfer sensitive data.',
            ],
          },
          {
            question: 6,
            choice: 'demonstrated',
            answer:
              'A proof-of-concept sandbox was successfully completed, with the QKD solution deployed and validated.',
            quotes: [
              'Through the sandbox, MAS and the participating banks were able to deploy a QKD solution jointly provided by SPTel and SpeQtral to validate that QKD can be used to securely transfer sensitive data.',
            ],
          },
          {
            question: 11,
            choice: 'pilot',
            answer:
              'A QKD solution jointly provided by SPTel and SpeQtral was deployed with MAS and the participating banks in a proof-of-concept sandbox.',
            quotes: [
              'Through the sandbox, MAS and the participating banks were able to deploy a QKD solution jointly provided by SPTel and SpeQtral to validate that QKD can be used to securely transfer sensitive data.',
            ],
          },
        ],
        technology: 'qkd',
      },
    ],
    guidance: [
      {
        issuer: 'MAS (sandbox findings)',
        whatToDo:
          'Secure strong senior management support to build in-house competency and allocate sufficient budget and resources to quantum-safe initiatives.',
        deadline: 'not stated',
        quotes: [
          '5 Beyond the valuable technical takeaways, the sandbox also highlighted the need for strong senior management support to build in-house competency and allocate sufficient budget and resources to work on quantum-safe initiatives.',
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 1,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 1,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 1,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 1,
      },
    ],
  },
  {
    docId: 'Satellite-Relayed-Intercontinental-Quantum-Network',
    summary:
      'The paper reports decoy-state QKD between the Micius low-Earth-orbit satellite and ground stations in Xinglong, Nanshan and Graz, with Micius acting as a trusted relay to create keys between China and Europe 7600 km apart. The keys were used for one-time-pad image transfer and a 75-minute AES-128 videoconference, and the authors note that the satellite itself must be trusted.',
    date: '2018-01-13',
    topics: ['scalability', 'speed', 'availability'],
    findings: [
      {
        topic: 'scalability',
        side: 'protection',
        direction: 'progress',
        shown:
          'Micius, acting as a trusted relay via bitwise XOR of two satellite-to-ground keys, established a 100 kB secure key between Xinglong and Graz, locations 7600 km apart.',
        when: '2017',
        organisation: 'Micius team (USTC, CAS, Austrian Academy of Sciences)',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'That way, a secret key is created between China and Europe at locations separated by 7600 km on Earth.',
          'In this work, we establish a 100 kB secure key between Xinglong and Graz.',
        ],
        answers: [
          {
            question: 1,
            choice: 'network-link',
            answer:
              'A satellite-relayed intercontinental quantum key distribution network using Micius as a trusted relay between ground stations in China and Austria.',
            quotes: [
              'In this Letter, we use the Micius satellite as a trusted relay to distribute secure keys between multiple distant locations in China and Europe.',
            ],
          },
          {
            question: 6,
            choice: 'demonstrated',
            answer: 'Demonstrated: a 100 kB secure key was created between Xinglong and Graz.',
            quotes: ['In this work, we establish a 100 kB secure key between Xinglong and Graz.'],
          },
          {
            question: 11,
            choice: 'pilot',
            answer:
              "A satellite-based trusted-relay QKD network linking Xinglong, Nanshan and Graz using the Micius satellite, operated by the authors' collaboration.",
            quotes: [
              'In this Letter, we use the Micius satellite as a trusted relay to distribute secure keys between multiple distant locations in China and Europe.',
            ],
          },
          {
            question: 12,
            choice: 'other',
            answer:
              'A key was established between locations separated by up to 7600 km; Xinglong to Nanshan is 2500 km.',
            quotes: [
              'The distances from Xinglong to Nanshan and Graz are 2500 km and 7600 km, respectively.',
            ],
          },
          {
            question: 17,
            choice: 'academic-group',
            answer:
              'The authors, from USTC, the Chinese Academy of Sciences and the Austrian Academy of Sciences.',
            quotes: [
              'In this Letter, we use the Micius satellite as a trusted relay to distribute secure keys between multiple distant locations in China and Europe.',
            ],
          },
        ],
        technology: 'network',
      },
      {
        topic: 'speed',
        side: 'protection',
        direction: 'progress',
        shown:
          'Decoy-state BB84 downlinks from Micius gave sifted key rates of ~3 kb/s at ~1000 km and ~9 kb/s at ~600 km with quantum bit error rates of 1.0%-2.4%.',
        when: '2017-05 to 2017-07',
        organisation: 'Micius team',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'Under reasonably good weather conditions, we can routinely obtain a sifted key rate of a ~3 kb/s at ~1000 km physical separation distance and ~9 kb/s at ~600 km distance (at the maximal elevation angle, note that this distance is greater than the satellite height due to the fact that the satellite does not fly directly over the ground stations), respectively.',
          'The observed quantum bit error rates are in the range of 1.0%-2.4%, which is caused by background noise and polarization errors.',
        ],
        answers: [
          {
            question: 12,
            choice: 'other',
            answer:
              'Sifted key rate of about 3 kb/s at about 1000 km and about 9 kb/s at about 600 km.',
            quotes: [
              'Under reasonably good weather conditions, we can routinely obtain a sifted key rate of a ~3 kb/s at ~1000 km physical separation distance and ~9 kb/s at ~600 km distance (at the maximal elevation angle, note that this distance is greater than the satellite height due to the fact that the satellite does not fly directly over the ground stations), respectively.',
              'The observed quantum bit error rates are in the range of 1.0%-2.4%, which is caused by background noise and polarization errors.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'availability',
        side: 'protection',
        direction: 'progress',
        shown:
          'Keys from the satellite relay were used to send encrypted images by one-time pad (5.34 kB and 4.9 kB pictures using ~10 kB of the 100 kB key) between Beijing and Vienna.',
        when: '2017',
        organisation: 'Micius team',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'For a real-world application of the space-to-ground integrated quantum network, we transmitted a picture of Micius (with a size of 5.34 kB) from Beijing to Vienna, and a picture of Schrödinger (with a size of 4.9 kB) from Vienna to Beijing, using approximately 10kB from the 100kB secure quantum key for one-time-pad encoding (Figure 3).',
        ],
        answers: [
          {
            question: 1,
            choice: 'network-link',
            answer:
              'Intercontinental one-time-pad image transfer between Beijing and Vienna using relayed quantum keys.',
            quotes: [
              'For a real-world application of the space-to-ground integrated quantum network, we transmitted a picture of Micius (with a size of 5.34 kB) from Beijing to Vienna, and a picture of Schrödinger (with a size of 4.9 kB) from Vienna to Beijing, using approximately 10kB from the 100kB secure quantum key for one-time-pad encoding (Figure 3).',
            ],
          },
        ],
        technology: 'network',
      },
      {
        topic: 'availability',
        side: 'protection',
        direction: 'progress',
        shown:
          'A 75-minute intercontinental videoconference between the Chinese and Austrian Academies of Sciences used AES-128 with keys refreshed every second, transferring ~2 GB and consuming ~70 kB of quantum key, with a 280 km fiber link with six trusted relays at the Beijing end.',
        when: '2017-09-29',
        organisation: 'Chinese Academy of Sciences and Austrian Academy of Sciences',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'On 29th of September 2017, an intercontinental video conference was held between the Chinese Academy of Sciences and the Austria Academy of Sciences.',
          'The video conference lasted for 75 minutes with a total data transmission of ~2 GB, which consumed ~70 kB of the quantum key generated between Austria and China.',
        ],
        answers: [
          {
            question: 1,
            choice: 'network-link',
            answer:
              'A quantum-secured intercontinental videoconference combining satellite-based QKD with a fiber-based metropolitan quantum network.',
            quotes: [
              'The satellite-based QKD network is combined with fiber-based metropolitan quantum networks, in which fibers are used to efficiently and conveniently connect many users inside a city with a distance scale of within 100 km.',
            ],
          },
        ],
        technology: 'network',
      },
      {
        topic: 'scalability',
        side: 'protection',
        direction: 'limitation',
        shown:
          'The authors state that the current QKD implementation requires trusting the satellite itself, which they say could be overcome in the future with entanglement-based systems.',
        when: '2017',
        organisation: 'Micius team',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'One limitation of the current implementation of the QKD protocol is that we have to trust the satellite itself, which can be overcome in the future using entanglement-based systems [18–20].',
        ],
        answers: [
          {
            question: 15,
            choice: 'dependency',
            answer:
              'The satellite must be trusted as a relay; entanglement-based systems are proposed as a future remedy.',
            quotes: [
              'One limitation of the current implementation of the QKD protocol is that we have to trust the satellite itself, which can be overcome in the future using entanglement-based systems [18–20].',
            ],
          },
        ],
        technology: 'network',
      },
      {
        topic: 'scalability',
        side: 'protection',
        direction: 'limitation',
        shown:
          'Direct transmission QKD over optical fibre or terrestrial free space has been limited to a few hundred kilometres by photon loss, motivating the satellite link.',
        when: 'not stated',
        organisation: 'not named',
        status: 'assessment',
        claimSource: 'relayed from refs. [3-7] as cited by the document',
        quotes: [
          'However, due to photon loss in the channel, the secure QKD distance by direct transmission of the single photons in optical fibers or terrestrial free space was hitherto limited to a few hundred kilometers [3–7].',
        ],
        answers: [
          {
            question: 15,
            choice: 'distance',
            answer: 'Photon loss limited direct-transmission QKD to a few hundred kilometres.',
            quotes: [
              'However, due to photon loss in the channel, the secure QKD distance by direct transmission of the single photons in optical fibers or terrestrial free space was hitherto limited to a few hundred kilometers [3–7].',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'availability',
        side: 'protection',
        direction: 'limitation',
        shown:
          'Each satellite pass allows a downlink of only ~300 s, occurring at night, and the authors plan higher-orbit satellites and daytime operation to improve coverage.',
        when: '2017',
        organisation: 'Micius team',
        status: 'roadmap',
        claimSource: 'own work',
        quotes: [
          'Each night starting at around 0:50 AM local time, Micius passes over the three ground stations allowing for a downlink for a duration of ~300 s.',
          'To increase the time and area coverage for a more efficient QKD network, we plan to launch higher-orbit satellites and implement day-time operation using telecommunication wavelength photons and tighter spatial and spectral filtering [17].',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'Coverage is limited to about 300 s of downlink per night per station; higher-orbit satellites and daytime operation are planned to increase coverage.',
            quotes: [
              'Each night starting at around 0:50 AM local time, Micius passes over the three ground stations allowing for a downlink for a duration of ~300 s.',
              'To increase the time and area coverage for a more efficient QKD network, we plan to launch higher-orbit satellites and implement day-time operation using telecommunication wavelength photons and tighter spatial and spectral filtering [17].',
            ],
          },
        ],
        technology: 'qkd',
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 3,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 1,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 1,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 2,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 3,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 1,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'Shor-s-algorithm-compiled-on-cat-qubits-22-593-qubits-for-RS',
    summary:
      "The paper gives an end-to-end resource estimate of Shor's algorithm for RSA-2048, ECDLP on secp256k1 and a proposed FFDLP-512 benchmark on superconducting cat qubits, compiled down to physical-qubit layouts and schedules on repetition-cat and LDPC-cat architectures. Under stated noise assumptions it finds about 22,593 cat qubits and 3.14 days for RSA-2048, with space-time trade-offs and the cost of relaxing the no-bit-flip assumption.",
    date: '2026-10-27',
    topics: [
      'error-correction',
      'algorithms',
      'scalability',
      'qubit-quality',
      'speed',
      'cost',
      'availability',
      'timeline',
    ],
    findings: [
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'progress',
        shown:
          'Compiled estimate for factoring RSA-2048 on the LDPC-cat architecture is 22,593 physical cat qubits and 3.14 days (about 9.6 shots of 7.84 h), a roughly 2.2x qubit reduction versus the repetition-cat compilation (49,649 qubits, 2.67 days).',
        when: '2026',
        organisation: 'Alice & Bob',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Assuming a 1 µs error-correction cycle time, a 10 µs reaction time, circuit-level phase-flip noise with probability pZ = 5 × 10−4 and no bitflips, factoring RSA-2048, the configuration we compile in full, requires about 23 000 cat qubits and 3.14 days.',
          'Finally, without LDPC-cat codes, the repetition-cat architecture requires 49 649 cat qubits and 2.67 days at pZ = 5×10−4 (Section C.7.2).',
        ],
        answers: [
          {
            question: 2,
            choice: 'superconducting',
            answer: 'Dissipative superconducting cat qubits.',
            quotes: [
              'The qubit technology considered in this work is the dissipative cat qubit [18–21] (a variant, the Kerr-cat qubit, is stabilized by a two-photon drive instead [22–24]), which belongs to the family of superconducting qubits, i.e. small electronic circuits exhibiting quantum properties.',
            ],
          },
          {
            question: 6,
            choice: 'simulated',
            answer: 'A compiled resource estimate of layouts and schedules; no machine was built.',
            quotes: [
              'Together, these compilations lead to chip layouts and schedules for factoring RSA-2048.',
            ],
          },
          {
            question: 7,
            choice: 'rsa',
            answer: 'RSA with a 2048-bit modulus.',
            quotes: [
              'Assuming a 1 µs error-correction cycle time, a 10 µs reaction time, circuit-level phase-flip noise with probability pZ = 5 × 10−4 and no bitflips, factoring RSA-2048, the configuration we compile in full, requires about 23 000 cat qubits and 3.14 days.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Reusing the compiled RSA operations, solving ECDLP on secp256k1 requires at most about 29,588 cat qubits and 1 hour, and the proposed FFDLP-512 benchmark about 6,656 qubits and 21 minutes.',
        when: '2026',
        organisation: 'Alice & Bob',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Reusing the operations compiled for RSA-2048, solving ECDLP on secp256k1 requires at most 30 000 cat qubits and 1 hour, and FFDLP-512, which we propose as an intermediate benchmark, about 6 700 cat qubits and 21 minutes.',
          'The ECDLP figures reuse the RSA operations and are therefore upper bounds, and the FFDLP-512 figures reuse the same compiled operations with the parameters of Table 5.',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'The ECDLP figures are upper bounds because the subroutines and layout were not optimised for the curve case.',
            quotes: [
              'The ECDLP figures reuse the RSA operations and are therefore upper bounds, and the FFDLP-512 figures reuse the same compiled operations with the parameters of Table 5.',
            ],
          },
        ],
      },
      {
        topic: 'timeline',
        side: 'threat',
        direction: 'progress',
        shown:
          'The authors propose FFDLP-512 as an intermediate benchmark that exercises all RSA-2048 building blocks with far fewer qubits, motivated by 512-bit export-grade groups accepted by 8.4% of the top 1 million domains in a 2015 Logjam scan.',
        when: '2026',
        organisation: 'Alice & Bob',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'The size of the group targeted in FFDLP512 makes this intermediate benchmark practical significantly earlier than the RSA-2048 benchmark.',
          'A scan performed in 2015 by the authors of the Logjam attack [15] revealed that 8.4% of the top 1 million domains were accepting 512-bit groups (“export grade”), with two groups covering 92% of such vulnerable servers.',
        ],
        answers: [
          {
            question: 6,
            choice: 'assessment',
            answer:
              'A proposed benchmark, not a demonstration; the authors recommend adopting FFDLP-512 and RSA-2048 as common benchmarks.',
            quotes: [
              'We recommend adopting FFDLP-512 and RSA-2048 as common benchmarks for all fault-tolerant architectures.',
            ],
          },
        ],
      },
      {
        topic: 'cost',
        side: 'threat',
        direction: 'progress',
        shown:
          'Space-time trade-offs for RSA-2048: 610,530 cat qubits for 1.25 hours, or 21,188 qubits for 8.08 days, versus 22,593 qubits and 3.14 days balanced.',
        when: '2026',
        organisation: 'Alice & Bob',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Possible space-time trade-offs are presented in Table 2.',
          'With more qubits, RSA-2048 runs in about one hour on 610 530 cat qubits.',
          'With fewer qubits, RSA-2048 needs 21 188 cat qubits over 8 days.',
        ],
        answers: [
          {
            question: 7,
            choice: 'rsa',
            answer: 'RSA-2048.',
            quotes: ['With more qubits, RSA-2048 runs in about one hour on 610 530 cat qubits.'],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'limitation',
        shown:
          'The headline estimate assumes no bit flips, which requires a bit-flip time of about 100 years; measured bit-flip times with quantum control are at least eight orders of magnitude shorter (15 s at best).',
        when: '2026',
        organisation: 'Alice & Bob',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'The requirement on no bit-flips (which corresponds to a bit-flip time of about 100 years) can be relaxed to a bit-flip time of about one hour by using an additional concatenation layer into a distance-3 bit-flip errorcorrecting code.',
          'The bit-flip time of about a hundred years required for RSA-2048 on the LDPC-cat architecture is still more than eight orders of magnitude longer than the bit-flip times measured with quantum control (Section C.9.2).',
        ],
        answers: [
          {
            question: 15,
            choice: 'error-rates',
            answer:
              'Required bit-flip time of about 100 years exceeds measured times (15 s at n̄=11.3, 22 s at n̄=4.1) by more than eight orders of magnitude, and the time saturates in current experiments.',
            quotes: [
              'The bit-flip time of about a hundred years required for RSA-2048 on the LDPC-cat architecture is still more than eight orders of magnitude longer than the bit-flip times measured with quantum control (Section C.9.2).',
              'Moreover, the bit-flip time eventually saturates in current experiments, and the mechanisms that limit it are not yet established.',
            ],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Adding a concatenated bit-flip code (relaxing the requirement to a bit-flip time of about one hour) raises RSA-2048 to about 45,000 cat qubits and at least 3.14 days; the repetition-cat variant with an Elevator code needs 98,560 qubits at pZ=5e-4.',
        when: '2026',
        organisation: 'Alice & Bob',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'In that case, we estimate that the cost of RSA-2048 increases to about 45 000 cat qubits.',
          'If the bit-flip time is only of the order of one hour, an additional layer of bit-flip protection is needed, and we estimate that the cost increases to about 45 000 cat qubits and at least 3.14 days (Section C.9.4).',
        ],
        answers: [
          {
            question: 15,
            choice: 'cost',
            answer:
              'The estimates rest on extrapolated bit-flip and phase-flip models and on logical operations for Elevator codes that remain to be designed.',
            quotes: [
              'Second, we assume that the factories, the routing qubits and the logical operations are protected against bit flips at the logical rate of the memory, although their Elevator constructions remain to be designed.',
            ],
          },
        ],
      },
      {
        topic: 'qubit-quality',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Degrading the phase-flip probability from 5e-4 to 1e-3 raises RSA-2048 to 25,673 cat qubits and 3.63 days.',
        when: '2026',
        organisation: 'Alice & Bob',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'With a phase-flip probability pZ = 10−3 instead of 5 × 10−4 , factoring RSA-2048 requires 25 673 cat qubits and 3.63 days (Table 29).',
        ],
        answers: [
          {
            question: 3,
            choice: '',
            answer: '25,673 cat qubits at pZ = 1e-3.',
            quotes: [
              'With a phase-flip probability pZ = 10−3 instead of 5 × 10−4 , factoring RSA-2048 requires 25 673 cat qubits and 3.63 days (Table 29).',
            ],
          },
          {
            question: 15,
            choice: 'error-rates',
            answer: 'Higher phase-flip probability increases qubits and runtime.',
            quotes: [
              'With a phase-flip probability pZ = 10−3 instead of 5 × 10−4 , factoring RSA-2048 requires 25 673 cat qubits and 3.63 days (Table 29).',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Over fifteen years, algorithm, error-correction and architecture progress cut the RSA-2048 space-time volume by five orders of magnitude, from 10^4 to 7×10^-2 Mqubit·days, and this work offers a 40x physical-qubit reduction versus Gidney 2025 with a shorter runtime.',
        when: '2010 to 2026',
        organisation: 'Alice & Bob',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'We observe that in fifteen years, progress on algorithms, error correction and hardware architecture cut the space-time volume by 5 orders of magnitude, from 104 Mqubit.day for initial surface-code estimations to 7 × 10−2 Mqubit.day.',
          'With different hardware hypotheses, this work offers a 40x reduction of the physical qubit count compared to [11], for a shorter runtime.',
        ],
        answers: [
          {
            question: 9,
            choice: '',
            answer:
              'Space-time volume fell from 10^4 Mqubit·day (early surface-code estimates) to 7×10^-2 Mqubit·day; 40x fewer physical qubits than Gidney 2025 under different hardware hypotheses.',
            quotes: [
              'We observe that in fifteen years, progress on algorithms, error correction and hardware architecture cut the space-time volume by 5 orders of magnitude, from 104 Mqubit.day for initial surface-code estimations to 7 × 10−2 Mqubit.day.',
              'With different hardware hypotheses, this work offers a 40x reduction of the physical qubit count compared to [11], for a shorter runtime.',
            ],
          },
        ],
      },
      {
        topic: 'speed',
        side: 'threat',
        direction: 'limitation',
        shown:
          'On the LDPC-cat architecture the total runtime for RSA-2048 is about 18% longer than on the repetition-cat architecture (3.14 vs 2.67 days) because Z-basis measurements and register moves through the LDPC layer take about 9.8% of each shot.',
        when: '2026',
        organisation: 'Alice & Bob',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'In exchange, one shot is 13% longer, 2.82 × 1010 against 2.493 × 1010 cycles.',
          'The Z-basis measurements and the moves, which are negligible on the repetition-cat architecture, thus take 9.8% of a shot.',
        ],
        answers: [
          {
            question: 15,
            choice: 'scaling',
            answer:
              'Saving qubits with LDPC-cat codes costs time: one shot is 13% longer (2.82e10 vs 2.493e10 cycles) and total runtime grows from 2.67 to 3.14 days.',
            quotes: [
              'In exchange, one shot is 13% longer, 2.82 × 1010 against 2.493 × 1010 cycles.',
            ],
          },
        ],
      },
      {
        topic: 'availability',
        side: 'threat',
        direction: 'limitation',
        shown:
          'The estimate rests on single-qubit measurements of cat-qubit bit-flip times and does not demonstrate the needed properties at scale: exponential bit-flip suppression up to about 18 photons with quantum control, gates preserving it, and many-qubit chips remain to be shown.',
        when: '2026',
        organisation: 'Alice & Bob',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Three properties remain to be demonstrated.',
          'Note that all these bit-flip times were measured on a single cat qubit.',
        ],
        answers: [],
      },
    ],
    guidance: [
      {
        issuer: 'Alice & Bob authors',
        whatToDo:
          'Treat the reduced RSA-2048 resource estimate as raising urgency of post-quantum migration and rely on hybrid schemes during the transition.',
        deadline: 'not stated',
        quotes: [
          'Hence, these results position cat qubits as both a hardware-efficient and time-efficient platform.',
          'Our results push for an immediate migration effort, relying on hybrid schemes during the transition phase.',
        ],
      },
      {
        issuer: 'Alice & Bob authors',
        whatToDo:
          'Treat exposed Bitcoin public keys (P2PK outputs, reused addresses) as threatened by the space-efficient ECDLP configuration.',
        deadline: 'not stated',
        quotes: [
          'Space-efficient configuration is a threat to exposed public keys, such as P2PK outputs or reused addresses [6].',
        ],
      },
      {
        issuer: 'Alice & Bob authors',
        whatToDo:
          'Adopt FFDLP-512 and RSA-2048 as common benchmarks for all fault-tolerant quantum architectures.',
        deadline: 'not stated',
        quotes: [
          'We recommend adopting FFDLP-512 and RSA-2048 as common benchmarks for all fault-tolerant architectures.',
        ],
      },
      {
        issuer: 'Alice & Bob authors',
        whatToDo:
          'Put equal effort into studying quantum cryptanalysis of the primitives intended to replace RSA and elliptic curves, since trust in post-quantum cryptography depends on it.',
        deadline: 'not stated',
        quotes: [
          'Thus, the same level of effort should be put toward the study of algorithms with potential application to these new primitives.',
          'Maturity of quantum cryptanalysis is a precondition for trust in the cryptography intended to resist it.',
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 1,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 1,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 2,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 2,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 1,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 5,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 4,
      },
    ],
  },
  {
    docId: 'Simple-Proof-of-Security-of-the-BB84-Quantum-Key-Distributio',
    summary:
      'Shor and Preskill give a simpler proof that the BB84 quantum key distribution protocol is secure against any attack allowed by quantum mechanics. They do so by relating BB84 to a Lo-Chau-style entanglement purification protocol built on Calderbank-Shor-Steane (CSS) codes, which removes the need for quantum computation.',
    date: '2000-07-10',
    topics: ['algorithms'],
    findings: [
      {
        topic: 'algorithms',
        side: 'protection',
        direction: 'progress',
        shown:
          'A simpler proof that BB84 is secure against any physical operation permitted by quantum mechanics, obtained by showing that a CSS-code entanglement-purification protocol (an adaptation of the Lo-Chau protocol) is equivalent to BB84 and needs no quantum computer.',
        when: '2000',
        organisation: 'AT&T Labs Research and Caltech (Shor and Preskill)',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'We prove that the 1984 protocol of Bennett and Brassard (BB84) for quantum key distribution is secure.',
          'The entanglement purification based protocol uses Calderbank-Shor-Steane codes, and properties of these codes are used to remove the use of quantum computation from the Lo-Chau protocol.',
        ],
        answers: [
          {
            question: 13,
            choice: '',
            answer:
              'The original proposals proved QKD secure only against certain attacks, including those feasible with current experimental techniques. This paper proves BB84 secure against an adversary able to perform any physical operation permitted by quantum mechanics.',
            quotes: [
              'The original papers proposing quantum key distribution [1] proved it secure against certain attacks, including those feasible using current experimental techniques.',
              'However, for many years, it was not rigorously proven secure against an adversary able to perform any physical operation permitted by quantum mechanics.',
            ],
          },
          {
            question: 17,
            choice: 'academic-group',
            answer: 'Shor (AT&T Labs Research) and Preskill (Caltech).',
            quotes: [
              'We prove that the 1984 protocol of Bennett and Brassard (BB84) for quantum key distribution is secure.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'algorithms',
        side: 'protection',
        direction: 'limitation',
        shown:
          'The proof does not apply if Alice sometimes inadvertently sends two or more identical copies of her qubit, and most experimental QKD systems use weak coherent sources, for which no known proof exists.',
        when: '2000',
        organisation: 'Shor and Preskill',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'A weakness in both the proof given in this paper and the proofs in [3,4] is that they do not apply if Alice sometimes inadvertently sends two or more identical copies of her qubit instead of just one copy.',
          'However, most experimental quantum key distribution systems use weak coherent sources, and no currently known proof covers this case.',
        ],
        answers: [
          {
            question: 15,
            choice: 'unvalidated-claim',
            answer:
              'The proofs do not cover the case where Alice sends two or more identical copies of a qubit. Most experimental systems use weak coherent sources, which no known proof covers.',
            quotes: [
              'A weakness in both the proof given in this paper and the proofs in [3,4] is that they do not apply if Alice sometimes inadvertently sends two or more identical copies of her qubit instead of just one copy.',
              'However, most experimental quantum key distribution systems use weak coherent sources, and no currently known proof covers this case.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'algorithms',
        side: 'protection',
        direction: 'progress',
        shown:
          'A proof by Ben-Or, reported as a way around the multi-copy limitation, shows that any source sufficiently close to a single-photon source is still secure.',
        when: '2000',
        organisation: 'Ben-Or',
        status: 'assessment',
        claimSource: 'relayed from M. Ben-Or and I. Bregman (unpublished)',
        quotes: [
          'A proof avoiding this difficulty was recently discovered by Ben-Or [8]; it shows that any source sufficiently close to a single-photon source is still secure.',
        ],
        answers: [],
        technology: 'qkd',
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 1,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 1,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 1,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'Singapore-Financial-Sector-QKD-Sandbox-Technical-Report',
    summary:
      "This report describes a 2024-2025 proof-of-concept sandbox in which MAS, four banks and two technology partners tested fibre-based QKD over Singapore's NQSN+ trusted-node network to protect simulated MEPS+ settlement files. It finds QKD workable in tests but held back by cost, complexity, scalability and trusted-node security, and recommends standards, interoperability and capability building.",
    date: 'not stated',
    topics: ['error-correction', 'algorithms', 'scalability', 'stability', 'cost', 'availability'],
    findings: [
      {
        topic: 'availability',
        side: 'protection',
        direction: 'progress',
        shown:
          'Secure exchange of simulated MEPS+ settlement files between MAS and participating FIs was successfully executed with QKD-derived keys, AES-256 and a custom file encryption tool, across two windows of three sites each over the NQSN+ trusted-node network.',
        when: '2024-09 to 2025-03',
        organisation: 'MAS, DBS, HSBC, OCBC, UOB, SPTel, SpeQtral',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'Secure file transfer between MAS and participating FIs was successfully executed using the custom SAE encryption tool.',
          'Window one (Sep–Nov 2024) involved MAS, DBS and OCBC, while window two (Jan–Mar 2025) involved MAS, HSBC and UOB (see Fig. 3).',
        ],
        answers: [
          {
            question: 1,
            choice: 'network-link',
            answer:
              'A fibre-based QKD network using trusted nodes on NQSN+ was used to supply keys to a custom file encryption tool that encrypted and decrypted test MEPS+ files exchanged by e-mail.',
            quotes: [
              'This PoC used fibre-based QKD as part of the Infocomm Media Development Authority’s (IMDA’s) National Quantum-Safe Network Plus (NQSN+) infrastructure.12',
              'Secure file transfer between MAS and participating FIs was successfully executed using the custom SAE encryption tool.',
            ],
          },
          {
            question: 6,
            choice: 'demonstrated',
            answer:
              'Demonstrated in a proof-of-concept sandbox with simulated test financial data.',
            quotes: [
              'The PoC allowed participating organisations to experiment with the use of QKD to securely transfer simulated test financial data.',
            ],
          },
          {
            question: 11,
            choice: 'pilot',
            answer:
              'QKD trusted-node network provided by SPTel and SpeQtral on NQSN+, tested in isolated sandboxes at MAS and four banks.',
            quotes: [
              'The QKD solution used in the sandbox, jointly provided by SPTel and SpeQtral, enabled MAS and the participating FIs to protect these data using encryption keys shared over a quantum-safe channel.',
              'For this PoC, MAS and the participating FIs set up sandbox environments isolated from their production networks.',
            ],
          },
          {
            question: 17,
            choice: 'government-body',
            answer:
              'MAS and the participating banks and technology partners, who authored the report.',
            quotes: [
              'In August 2024, MAS, DBS, HSBC, OCBC, UOB, SPTel, and SpeQtral signed a Memorandum of Understanding (MoU) to conduct a proof-of-concept (PoC) sandbox on QKD in financial services.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'stability',
        side: 'protection',
        direction: 'progress',
        shown:
          'During fibre disconnection tests the QKDN kept supplying keys from the KMS buffer; with a configured buffer of 6.75 million AES-256 keys per day and a key refresh each second, operation could continue for up to 2.5 months.',
        when: '2024-09 to 2025-03',
        organisation: 'MAS and participating FIs',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'This was because the QKDN could continue to utilise buffered keys stored in the KMS during fibre disconnection.',
          'With a configured buffer of 6.75 million AES-256 keys per day and assuming the SAE refreshes its key every second, the KMS enables secure operations to continue for up to 2.5 months — even during fibre outages.',
        ],
        answers: [
          {
            question: 15,
            choice: 'dependency',
            answer:
              'Continued operation during outages depends on a configured key buffer in the KMS; keys are not exchanged while the quantum channel is down and the buffer shrinks.',
            quotes: [
              'Key pool size in DMS buffer decreased when quantum channel was down',
              'This underscores the importance of configuring buffers for uninterrupted security.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'cost',
        side: 'protection',
        direction: 'limitation',
        shown:
          'High cost of specialised QKD equipment (photon sources, detectors, modulators), together with complexity, expertise needs and integration difficulty, is a barrier to adoption, especially for FIs building in-house infrastructure.',
        when: '2025',
        organisation: 'MAS and participating FIs',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'High costs of specialised gear used in QKD (e.g. photon sources, detectors, modulators) pose a barrier, especially for FIs building in-house infrastructure.',
          'However, QKD implementation presents substantial challenges.',
        ],
        answers: [
          {
            question: 15,
            choice: 'cost',
            answer:
              'High infrastructure costs, the need for specialised expertise and integration complexity are significant hurdles.',
            quotes: [
              'High infrastructure costs, the need for specialised expertise, and the complexities of integration with existing systems pose significant hurdles.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'scalability',
        side: 'protection',
        direction: 'limitation',
        shown:
          'The report states that QKD over optical fibre faces distance and noise limits and often requires trusted nodes, and that satellite-based QKD could potentially bridge global distances.',
        when: '2025',
        organisation: 'MAS and participating FIs',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'QKD over optical fibres faces distance and noise limits, often requiring trusted nodes.',
          'Satellite-based QKD could potentially offer a scalable, low-noise solution to bridge global distances—ideal for secure, cross-border communications by FIs.',
        ],
        answers: [
          {
            question: 15,
            choice: 'distance',
            answer: 'Fibre QKD faces distance and noise limits and often requires trusted nodes.',
            quotes: [
              'QKD over optical fibres faces distance and noise limits, often requiring trusted nodes.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'scalability',
        side: 'protection',
        direction: 'progress',
        shown:
          'Reports commercial QKD systems from over 20 companies, typical deployments up to 150 km without trusted nodes, key rates up to 1 Mbps (300 Kbps at 50 km), and research demonstrations over 1000 km and at 100 Mbps in the lab.',
        when: '2023',
        organisation: 'Commercial QKD vendors; research groups',
        status: 'demonstrated',
        claimSource:
          'relayed from Liu, Zhang & Jiang et al. (2023), Phys. Rev. Lett. 130, 210801 (1000 km twin-field QKD), and Li, Zhang & Tan et al. (2023), Nat. Photon. 17, 416–421 (lab key rates)',
        quotes: [
          'Today, QKD systems are commercially available from over 20 companies worldwide.',
          'Typical deployments cover up to 150 km without trusted nodes24, with key exchange rates available up to 1 Mbps reaching 300 Kbps at 50 km.',
          'Ongoing research continues to push these limits, with new types of QKD systems demonstrated over distances of over to 1000 km25 and key rates up to 100 Mbps in lab settings.',
        ],
        answers: [
          {
            question: 11,
            choice: 'deployed',
            answer: 'Commercially available QKD systems from over 20 companies worldwide.',
            quotes: [
              'Today, QKD systems are commercially available from over 20 companies worldwide.',
            ],
          },
          {
            question: 12,
            choice: '',
            answer:
              'Typical commercial deployments reach 150 km without trusted nodes with key rates up to 1 Mbps (300 Kbps at 50 km); lab systems have reached over 1000 km and key rates up to 100 Mbps.',
            quotes: [
              'Typical deployments cover up to 150 km without trusted nodes24, with key exchange rates available up to 1 Mbps reaching 300 Kbps at 50 km.',
              'Ongoing research continues to push these limits, with new types of QKD systems demonstrated over distances of over to 1000 km25 and key rates up to 100 Mbps in lab settings.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'availability',
        side: 'protection',
        direction: 'progress',
        shown:
          "Standardisation and accreditation efforts for QKD are underway, including ISO/IEC 23837-1:2023, South Korea's national QKD testing framework, and BSI's recognition of the ETSI GS QKD 016 Common Criteria Protection Profile.",
        when: '2023 to 2024',
        organisation: 'ISO/IEC, South Korea, BSI',
        status: 'assessment',
        claimSource:
          'relayed from ISO/IEC (2023), Ministry of Science and ICT of Korea (2023), BSI (2024)',
        quotes: [
          'Publication of QKD standards by the International Organization for Standardization (ISO) and International Electrotechnical Commission (IEC)17',
          'South Korea’s national framework for QKD testing and verification18',
          'Recognition of the European Telecommunications Standards Institute (ETSI) General Specification QKD 016 Common Criteria Protection Profile by Germany’s Federal Office for Information Security (BSI)19',
        ],
        answers: [
          {
            question: 14,
            choice: 'conforms-to-standard',
            answer:
              'ISO/IEC 23837-1:2023, a Korean national QKD testing framework, and BSI recognition of the ETSI GS QKD 016 Common Criteria Protection Profile.',
            quotes: [
              'Publication of QKD standards by the International Organization for Standardization (ISO) and International Electrotechnical Commission (IEC)17',
              'Recognition of the European Telecommunications Standards Institute (ETSI) General Specification QKD 016 Common Criteria Protection Profile by Germany’s Federal Office for Information Security (BSI)19',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'error-correction',
        side: 'protection',
        direction: 'progress',
        shown:
          'In a simulated eavesdropping attack using optical attenuators to remove photons, the secure key rate decreased, indicating that photon states possibly known to an eavesdropper were not used to generate keys.',
        when: '2024-09 to 2025-03',
        organisation: 'MAS and participating FIs',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'It was observed that the SKR decreased during the simulated eavesdropping attack, indicating that photon states that could be possibly known to an eavesdropper were not being used to generate keys.',
          'The practical execution of an eavesdropping attack against a QKD system presents significant technical hurdles.',
        ],
        answers: [
          {
            question: 13,
            choice: '',
            answer:
              'A simulated eavesdropping attack using optical attenuators was run; the system responded by reducing the secure key rate and the keys remained secure.',
            quotes: [
              'It was observed that the SKR decreased during the simulated eavesdropping attack, indicating that photon states that could be possibly known to an eavesdropper were not being used to generate keys.',
              'The QKD system design ensures that all keys produced remain secure and unknown to any third party even during an attempted eavesdropping attack.',
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'algorithms',
        side: 'protection',
        direction: 'progress',
        shown:
          'Tested QKD with one-time pad: the maximum QKD key size for OTP was 128 KB per key, larger files were encrypted by concatenating multiple keys, and stress tests with files up to 500 MB confirmed the capacity.',
        when: '2024-09 to 2025-03',
        organisation: 'MAS and participating FIs',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'The maximum QKD key size for OTP is 128 KB; attempts to encrypt larger files with a single key triggered errors',
          "Stress tests with files of up to 500 MB in size confirmed the system's capacity for large data",
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'QKD+OTP may not suit high-bandwidth connections because of QKD bit rate limitations that depend on device capacity and distance from trusted nodes.',
            quotes: [
              "Consequently, QKD+OTP is an attractive solution for transmitting highly sensitive information, although it may not be suitable for high-bandwidth connections due to QKD's bit rate limitations which depend on the device's capacity and the distance from trusted nodes.",
            ],
          },
        ],
        technology: 'quantum-based-cryptography',
      },
      {
        topic: 'algorithms',
        side: 'protection',
        direction: 'progress',
        shown:
          'Hybridising QKD keys with PQC (ML-KEM and Classic McEliece via Rosenpass) using HKDF into a WireGuard pre-shared key established a VPN tunnel, and QKD AES encryption combined with ML-DSA signatures was verified end to end.',
        when: '2024-09 to 2025-03',
        organisation: 'MAS and participating FIs',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'Hybridisation of QKD and PQC keys successfully performed using HKDF algorithm',
          'Secure VPN tunnel successfully established using pre-shared keys fed into Wireguard',
          'Recipients successfully verified signatures and decrypted files, confirming method effectiveness',
        ],
        answers: [
          {
            question: 1,
            choice: 'other',
            answer:
              'A quantum-safe VPN tunnel using a hybrid of QKD and PQC keys, and a file transfer combining QKD-keyed AES encryption with ML-DSA signing.',
            quotes: [
              'Secure VPN tunnel successfully established using pre-shared keys fed into Wireguard',
              'Files successfully encrypted with AES and signed with ML-DSA',
            ],
          },
        ],
        technology: 'quantum-based-cryptography',
      },
    ],
    guidance: [
      {
        issuer: 'MAS and participating FIs (PoC report)',
        whatToDo:
          'Build internal quantum capability by training IT and cybersecurity staff, engaging external experts and running PoCs and trials.',
        deadline: 'not stated',
        quotes: [
          'Build on existing IT and cybersecurity expertise to develop internal quantum capabilities—for staff training, solution evaluation and use case implementation.',
          'Use PoCs and trials to build hands-on experience and uncover practical applications.',
        ],
      },
      {
        issuer: 'MAS and participating FIs (PoC report)',
        whatToDo:
          'QKD providers and the telecommunications sector should set tamper-resistant, auditable standards for trusted nodes and support formal accreditation frameworks.',
        deadline: 'not stated',
        quotes: [
          'Set tamper-resistant, auditable standards for trusted nodes.',
          'Support formal frameworks for trusted node accreditation (see Annex A).',
        ],
      },
      {
        issuer: 'MAS and participating FIs (PoC report)',
        whatToDo:
          'Align QKD implementations with existing security policies and key lifecycle management so keys are never exposed in plaintext.',
        deadline: 'not stated',
        quotes: [
          'Align QKD implementations with existing security policies, especially around key lifecycle management—ensuring keys are generated, distributed, stored and retired securely and systematically.',
          'Put in place safeguards that prevent cryptographic keys from ever being exposed in plaintext, whether at rest, in transit, or during active use.',
        ],
      },
      {
        issuer: 'MAS and participating FIs (PoC report)',
        whatToDo:
          'Prioritise QKD and PQC adoption through targeted assessments based on data sensitivity and risk impact, weighing reuse of existing infrastructure against new investment.',
        deadline: 'not stated',
        quotes: [
          'Prioritise QKD and PQC adoption based on data sensitivity and risk impact.',
          'Optimise spend by weighing the reuse of existing infrastructure against the need for new investments, guided by budget and operational goals.',
        ],
      },
      {
        issuer: 'MAS and participating FIs (PoC report)',
        whatToDo:
          'QKD providers and telcos should co-develop interoperability strategies guided by standards such as ETSI GS QKD 020.',
        deadline: 'not stated',
        quotes: [
          'QKD providers and telcos should co-develop interoperability strategies, guided by standards like ETSI GS QKD 020.',
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 2,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 1,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 2,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 1,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 1,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 1,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 4,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 1,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 5,
      },
    ],
  },
  {
    docId: 'Singapore-NQSN-Plus',
    summary:
      "The document is a page from what appears to be a Singapore government digital-development site, carrying only the headline 'SG Launches SEA's First Quantum-Safe Network', a date of 06 Jun 2023, and a 4-minute reading time. The article body is not included, so no details of the network are given.",
    date: '2023-06-06',
    topics: [],
    findings: [],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'Singapore-National-Quantum-Safe-Network-Plus-NQSN',
    summary:
      "SPTel and SpeQtral announced on 15 November 2023 that IMDA appointed them to build NQSN+, Singapore's first nationwide quantum-safe network using quantum cryptography and QKD. The network builds on 2022 trials and involves ST Engineering encryptors and a Toshiba Digital Solutions QKD system.",
    date: '2023-11-15',
    topics: ['availability', 'policy'],
    findings: [
      {
        topic: 'policy',
        side: 'protection',
        direction: 'progress',
        shown:
          "IMDA appointed SPTel and SpeQtral to build NQSN+, Singapore's first nationwide quantum-safe network, which will use quantum cryptography and QKD; no figures such as distances or key rates are given.",
        when: '2023-11-15',
        organisation: 'SPTel and SpeQtral, appointed by IMDA',
        status: 'roadmap',
        claimSource: 'own work',
        quotes: [
          "SPTel, a joint venture company of ST Engineering and SP Group, and SpeQtral, a Singapore-based company focused on quantum communications, today announced that they have been jointly appointed by the Infocomm Media Development Authority of Singapore (IMDA) to build the National Quantum-Safe Network Plus (NQSN+), Singapore's first nationwide quantum-safe network.",
          'When completed, NQSN+ will be an interoperable network fortified with quantum encryption capabilities that will provide unparalleled data protection for critical government and commercial applications.',
        ],
        answers: [
          {
            question: 1,
            choice: 'network-link',
            answer:
              'A planned nationwide quantum-safe network (NQSN+) using quantum cryptography, to be built by SPTel and SpeQtral.',
            quotes: [
              'When completed, NQSN+ will be an interoperable network fortified with quantum encryption capabilities that will provide unparalleled data protection for critical government and commercial applications.',
            ],
          },
          {
            question: 6,
            choice: 'roadmap',
            answer: 'NQSN+ is a project the companies have been appointed to build.',
            quotes: [
              "SPTel, a joint venture company of ST Engineering and SP Group, and SpeQtral, a Singapore-based company focused on quantum communications, today announced that they have been jointly appointed by the Infocomm Media Development Authority of Singapore (IMDA) to build the National Quantum-Safe Network Plus (NQSN+), Singapore's first nationwide quantum-safe network.",
            ],
          },
          {
            question: 11,
            choice: 'other',
            answer:
              "NQSN+ will use SpeQtral's QKD expertise and Toshiba Digital Solutions' QKD system, with ST Engineering quantum-ready encryptors, on SPTel's fibre network in Singapore.",
            quotes: [
              'They will also collaborate with strategic industry partners including ST Engineering in the area of Quantum-ready encryptors to strengthen the overall security posture of NQSN+, and Toshiba Digital Solutions for its QKD system.',
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'SPTel and SpeQtral, companies announcing their own appointment by IMDA.',
            quotes: [
              "SPTel, a joint venture company of ST Engineering and SP Group, and SpeQtral, a Singapore-based company focused on quantum communications, today announced that they have been jointly appointed by the Infocomm Media Development Authority of Singapore (IMDA) to build the National Quantum-Safe Network Plus (NQSN+), Singapore's first nationwide quantum-safe network.",
            ],
          },
        ],
        technology: 'qkd',
      },
      {
        topic: 'availability',
        side: 'protection',
        direction: 'progress',
        shown:
          "SPTel and SpeQtral ran successful trials of quantum-secure networks on SPTel's diverse fibre network in 2022, which the NQSN+ award builds on; no figures are given in this document.",
        when: '2022',
        organisation: 'SPTel and SpeQtral',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          "The award of the NQSN+ project builds on SPTel's and SpeQtral's successful trials in quantum-secure networks on SPTel's diverse fibre network in 2022.",
        ],
        answers: [
          {
            question: 11,
            choice: 'pilot',
            answer:
              "Trials of quantum-secure networks on SPTel's diverse fibre network in 2022 by SPTel and SpeQtral.",
            quotes: [
              "The award of the NQSN+ project builds on SPTel's and SpeQtral's successful trials in quantum-secure networks on SPTel's diverse fibre network in 2022.",
            ],
          },
        ],
        technology: 'qkd',
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 1,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 1,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 2,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 1,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'Surface-codes-Towards-practical-large-scale-quantum-computat',
    summary:
      "This pedagogical article introduces surface-code quantum computing (stabilizers, logical qubits, braiding CNOTs, Hadamard, S and T gates, state distillation) and estimates the size and speed of a surface code machine able to factor a 2,000-bit number with Shor's algorithm. It finds about a billion physical qubits running for about a day at a 0.1% physical error rate, with an error threshold near 0.57% per step, and about 130 million qubits if the error rate is ten times lower.",
    date: '2012-08-04',
    topics: ['error-correction', 'algorithms', 'scalability', 'qubit-quality', 'speed'],
    findings: [
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          "Resource estimate for factoring a 2,000-bit (600-digit) number with Shor's algorithm in a surface code machine: about 1 billion physical qubits (about 58 million for the 4,000 computational logical qubits) running about 26.7 hours, assuming 100 ns measurement time and a physical error rate about one-tenth of threshold.",
        when: '2012',
        organisation: 'Fowler, Mariantoni, Martinis and Cleland',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'In total, the exponentiation circuit therefore requires approximately 280N 3 ≈ 2.2 × 1012 |AL i states.',
          'The computational qubits, which are separate from those used to generate the |AL i states, therefore comprise less than 6% of the quantum computer footprint, so in total we see that with the assumed error rate, the full quantum computer needs about a billion physical qubits, operating for about one day.',
          'If we assume a physical qubit measurement time of 100 ns, it will take about 26.7 hours to complete the exponentiation.',
        ],
        answers: [],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'progress',
        shown:
          'Improving the physical error rate by about a factor of ten reduces the physical qubits needed for the factoring machine by about an order of magnitude, to about 130 million, with unchanged execution time.',
        when: '2012',
        organisation: 'Fowler, Mariantoni, Martinis and Cleland',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'For example, improving the overall error rate by about a factor of ten, as detailed in Appendix M, can reduce the number of physical qubits by about an order of magnitude, to about 130 million, although leaving the execution time unchanged.',
        ],
        answers: [
          {
            question: 8,
            choice: '',
            answer: 'About 130 million physical qubits at a physical error rate ten times lower.',
            quotes: [
              'For example, improving the overall error rate by about a factor of ten, as detailed in Appendix M, can reduce the number of physical qubits by about an order of magnitude, to about 130 million, although leaving the execution time unchanged.',
            ],
          },
          {
            question: 9,
            choice: '',
            answer:
              'A tenfold lower error rate cuts the requirement from about a billion to about 130 million physical qubits; run time is unchanged.',
            quotes: [
              'For example, improving the overall error rate by about a factor of ten, as detailed in Appendix M, can reduce the number of physical qubits by about an order of magnitude, to about 130 million, although leaving the execution time unchanged.',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'limitation',
        shown:
          'A reasonably fault-tolerant surface code logical qubit needs of order 10^3 to 10^4 physical qubits, and a minimum of thirteen physical qubits; the number rises sharply as the error rate approaches threshold (good target: gate fidelity above about 99.9%).',
        when: '2012',
        organisation: 'Fowler, Mariantoni, Martinis and Cleland',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'It takes a minimum of thirteen physical qubits to implement a single logical qubit.',
          'A reasonably fault-tolerant logical qubit that can be used effectively in a surface code takes of order 103 to 104 physical qubits.1 The number of physical qubits needed to find a number’s prime factors, using Shor’s algorithm [3], depends on a tradeoff between physical size and time of computation.',
        ],
        answers: [
          {
            question: 15,
            choice: 'scaling',
            answer:
              'The price of the high error tolerance is a very large number of physical qubits.',
            quotes: [
              'As the reader will discover, the price paid for the high error tolerance is that implementations of the surface code involve large numbers of physical qubits — as do most other approaches to quantum computing [33, 34].',
            ],
          },
        ],
      },
      {
        topic: 'speed',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Classical control hardware limits surface code speed: logical gate times of 0.1-10 microseconds are judged realistic, and a slow 2 ms cycle would need 30 years to factor a 600-digit number without extra qubits.',
        when: '2012',
        organisation: 'Fowler, Mariantoni, Martinis and Cleland',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Given the current speed of digital logic, logical gate times for the quantum computer in the range of 0.1-10 microseconds are probably realistic.',
          'Slower surface code operation implies higher qubit overhead or longer factoring times (a surface code cycle time of 2 ms would take 30 years to factor a 600 digit number, as per the scaling in Table I, if no additional qubits were devoted to the task).',
        ],
        answers: [
          {
            question: 6,
            choice: 'roadmap',
            answer:
              'A surface-code cycle time of 200 nanoseconds is proposed as a reasonable target.',
            quotes: [
              'We believe that a surface-code cycle time of 200 nanoseconds is thus a reasonable target.',
            ],
          },
          {
            question: 15,
            choice: 'dependency',
            answer:
              'Classical processing limits rounds of error detection to roughly 10^6 to 10^7 Hz, so very fast logical gates are impractical; slower operation needs more qubits or more time.',
            quotes: [
              'Given classical processor clock rates of order 3 GHz, it is difficult to imagine performing the surface code classical processing if the rounds of error detection are applied much faster than 106 to 107 Hz.',
            ],
          },
        ],
      },
      {
        topic: 'qubit-quality',
        side: 'threat',
        direction: 'progress',
        shown:
          'Superconducting systems have already achieved gate speeds of 10-100 ns and coherence times of at least 1-10 µs, matching what the surface code needs for 99% gate fidelities; no system yet meets the full fidelity requirements.',
        when: '2011',
        organisation: 'Superconducting-circuit experiments (cited Refs. 64, 65)',
        status: 'demonstrated',
        claimSource: 'relayed from Refs. [64, 65] (Paik et al.; Mariantoni et al.)',
        quotes: [
          'Gates operating at these speeds, and physical qubits with these coherence times, have already been achieved experimentally in superconducting systems [64, 65].',
          'For any system to be a candidate for a surface code implementation, it must of course meet the requirements for single-qubit and two-qubit gate and measurement fidelities, which is not true for any system to date, although a number of systems are close to these requirements.',
        ],
        answers: [
          {
            question: 2,
            choice: 'superconducting',
            answer:
              'Superconducting integrated circuits are judged one of the best candidates for implementing the surface code.',
            quotes: [
              'These considerations appear to point to superconducting circuits as one of the best candidates for implementing the surface code: All of the physical and operating parameters for superconducting circuits fall into the ranges discussed here.',
            ],
          },
          {
            question: 5,
            choice: '',
            answer:
              'Minimum physical gate fidelities of 99% are required with 10-100 ns gates and 1-10 µs coherence; no system meets the fidelity requirements to date.',
            quotes: [
              'This implies physical quantum gates of duration 10-100 ns, and hence physical qubit coherence times of at least 1-10 µs, if the minimum physical gate fidelities of 99% are to be achieved.',
            ],
          },
          {
            question: 16,
            choice: '',
            answer:
              'Cited as achieved experimentally in superconducting systems, by the authors of Refs. [64, 65].',
            quotes: [
              'Gates operating at these speeds, and physical qubits with these coherence times, have already been achieved experimentally in superconducting systems [64, 65].',
            ],
          },
        ],
      },
      {
        topic: 'speed',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Shor circuit variants trade qubits against time: the circuit used (smallest footprint, 2N logical qubits, 40N^3 sequential Toffoli gates) is the slowest, and faster circuits need larger footprints scaling with total/sequential Toffoli ratio.',
        when: '2012',
        organisation: 'Fowler, Mariantoni, Martinis and Cleland',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'In general, while the computational time gets smaller as one moves down the table, the spatial extent of the circuit becomes larger, as the number of logical qubits (the circuit “footprint”) scales with the ratio of the total number of Toffoli gates to the number of sequential Toffoli gates.',
        ],
        answers: [
          {
            question: 15,
            choice: 'scaling',
            answer:
              'The smallest-footprint factoring circuit has the longest factoring time; faster circuits require more logical qubits.',
            quotes: [
              'We look at this circuit in detail, as it has the smallest footprint, albeit with the longest factoring time.',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'limitation',
        shown:
          'A practical factoring machine needs of order 10^8 physical qubits and tight integration of classical logic with every qubit; a 10^4×10^4 array at 100 µm spacing would be about 1×1 m^2, while dense (≤1 µm) spacings are hard to integrate.',
        when: '2012',
        organisation: 'Fowler, Mariantoni, Martinis and Cleland',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'The surface code clearly also requires a very large number of physical qubits (of order 108 is probably the smallest number needed for a practical factoring computer), so a separate requirement is the ability to assemble and integrate a large number of nominally identical qubits.',
          'It will be challenging to integrate qubits with spacings of order of or less than 1 µm with classical electronics, while spacings of tens to hundreds of µm should be more straightforward.',
        ],
        answers: [
          {
            question: 15,
            choice: 'scaling',
            answer:
              'Integrating a very large number of identical qubits with fast classical control electronics is challenging.',
            quotes: [
              'The intimate intermingling of classical and quantum logic requires high-speed interconnects to each qubit, which makes very dense qubit geometries harder to implement.',
            ],
          },
        ],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 1,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 1,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 1,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 1,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 1,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 4,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 1,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'arXiv-2603-28627',
    summary:
      "The paper proposes fault-tolerant neutral-atom architectures based on high-rate qLDPC codes and estimates that Shor's algorithm for ECC-256 and RSA-2048 could run with about 10,000 to 26,000 and 11,000 to 102,000 reconfigurable atomic qubits respectively. Runtimes range from days to months depending on parallelism, and the authors state that substantial engineering challenges remain.",
    date: '2026-03-30',
    topics: ['algorithms', 'scalability', 'qubit-quality'],
    findings: [
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          "Resource estimates show Shor's algorithm at cryptographic scale with as few as 9,739 to 13,255 physical atomic qubits in the space-efficient and balanced architectures, about an order of magnitude below small-block qLDPC architectures and two orders below planar surface-code architectures.",
        when: '2026-03',
        organisation: 'Oratomic and Caltech',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Using the lp3,7\n20 memory code, the resulting qubit counts are 9,739 and 11,961 for the space-efficient and balanced architectures, respectively, whereas for lp3,7\n24 memory code, the respective qubit counts are 11,033 and 13,255.',
          'This enables qubit requirements to be reduced by an order of magnitude compared to architectures based on small, quasi-local codes with ∼ 4%\nencoding rates [37, 46, 47], and two orders of magnitude compared to planar surface-code architectures [18].',
        ],
        answers: [
          {
            question: 2,
            choice: 'neutral-atom',
            answer: 'Reconfigurable neutral-atom arrays.',
            quotes: [
              'Here we propose and analyze architectures for FTQCs\nbased on reconfigurable neutral-atom systems.',
            ],
          },
          {
            question: 3,
            choice: '',
            answer:
              'The space-efficient and balanced architectures use 9,739 to 13,255 physical qubits depending on the memory code.',
            quotes: [
              'Using the lp3,7\n20 memory code, the resulting qubit counts are 9,739 and 11,961 for the space-efficient and balanced architectures, respectively, whereas for lp3,7\n24 memory code, the respective qubit counts are 11,033 and 13,255.',
            ],
          },
          {
            question: 6,
            choice: 'simulated',
            answer:
              'A theoretical architecture and resource analysis, not a hardware demonstration.',
            quotes: [
              'Although substantial engineering challenges remain,\nour theoretical analysis indicates that an appropriately designed neutral-atom architecture could\nsupport quantum computation at cryptographically relevant scales.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Time-efficient parallel architectures project ECC-256 discrete logarithms in about 10 days with approximately 26,000 qubits (P = 130) and RSA-2048 in 97 days with approximately 102,000 qubits (P = 1,160), assuming a 1 ms stabilizer cycle and parallel surgery.',
        when: '2026-03',
        organisation: 'Oratomic and Caltech',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Concretely, in the time-efficient architecture, we consider parallelizing the Toffoli gates in core algorithmic subroutines assuming the use of parallel surgery operations [52, 121, 122].',
          'The estimated speedup increases with P , with projected\nruntimes of 10 days for ECC–256 (P = 130) and 97 days\nfor RSA–2048 (P = 1,160).',
        ],
        answers: [
          {
            question: 6,
            choice: 'simulated',
            answer:
              'Projected runtimes from analysis, described as preliminary and based on assumptions about parallel surgery.',
            quotes: [
              'We emphasize that\nthese estimates are preliminary and can be optimized in\nfuture work.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Prior estimates are 1 million qubits and 1 week for RSA-2048 and half a million qubits and tens of minutes for ECC-256 (1 µs cycle); this work cuts qubit counts by roughly an order of magnitude versus small-block architectures, and qubit requirements have fallen five orders of magnitude over two decades.',
        when: '2026-03',
        organisation: 'Oratomic and Caltech',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Advances in logical codes, operations, and algorithms\nhave reduced qubit requirements by five orders of magnitude over two decades.',
          'Current state-of-the-art\nresults for planar architectures estimate that RSA–2048\nrequires 1 million qubits and 1 week [82], whereas recent work finds that ECC–256 requires only half a million qubits and tens of minutes, assuming a 1 µs cycle\ntime [55].',
        ],
        answers: [
          {
            question: 9,
            choice: '',
            answer:
              'Compared with planar architectures needing about 1 million qubits (RSA-2048) and 0.5 million (ECC-256), this work estimates about 10,000 to 13,255 qubits (an order of magnitude below small-block qLDPC architectures, which are themselves about 10x below planar).',
            quotes: [
              'Our space-efficient and balanced architectures\nfurther reduce qubit counts by one order of magnitude\ncompared to small-block architectures by leveraging the\nlong-range, reconfigurable connectivity of neutral-atom\nsystems.',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'progress',
        shown:
          'Existing neutral-atom experiments have shown below-threshold operation, universal fault-tolerant processing on up to 500 qubits, and trapped arrays of 6,100 coherent atomic qubits, with 360,000-trap tweezer arrays shown without atoms.',
        when: '2025',
        organisation: 'Manetsch et al.; Bluvstein et al.; Holman et al.',
        status: 'demonstrated',
        claimSource: 'relayed from Bluvstein et al. [25], Manetsch et al. [56], Holman et al. [60]',
        quotes: [
          'Existing neutral atom systems have demonstrated\nbelow-threshold operation, universal fault-tolerant processing on up to 500 qubits [25], and trapping arrays\nexceeding 6,000 qubits [56].',
          'Coherent arrays trapping up to 6,100 atomic qubits have\nalready been demonstrated [56] (without yet realizing\nquantum computation).',
          'Additionally, optical tweezer arrays with 360,000 traps have been demonstrated using metasurface phase masks (although without\nyet trapping atoms) [60].',
        ],
        answers: [
          {
            question: 2,
            choice: 'neutral-atom',
            answer: 'Neutral atoms in optical tweezer arrays.',
            quotes: [
              'Neutral-atom quantum computers [27]\nin particular are rapidly emerging as a promising candidate for realizing a FTQC.',
            ],
          },
          {
            question: 16,
            choice: '',
            answer: 'These results are published in Nature as cited by the document.',
            quotes: [
              'Existing neutral atom systems have demonstrated\nbelow-threshold operation, universal fault-tolerant processing on up to 500 qubits [25], and trapping arrays\nexceeding 6,000 qubits [56].',
            ],
          },
        ],
      },
      {
        topic: 'qubit-quality',
        side: 'threat',
        direction: 'progress',
        shown:
          'Neutral-atom experiments have operated 2x below the error-correction threshold, with a path to 10x below threshold, while high-fidelity entangling gates have so far been realized only on regions of a few hundred qubits.',
        when: '2025',
        organisation: 'Bluvstein et al.',
        status: 'demonstrated',
        claimSource: 'relayed from Bluvstein et al. [25]',
        quotes: [
          'Operation at 2× below threshold\nhas also been demonstrated, with a path to 10× below\nthreshold [25].',
          'Although high-fidelity entangling operations require high laser intensity and have thus far been\nrealized only on regions of a few hundred qubits [25, 61–\n64], increasing laser power could directly enable operation on thousands of qubits.',
        ],
        answers: [
          {
            question: 6,
            choice: 'demonstrated',
            answer:
              'Operation 2x below threshold demonstrated; 10x below threshold is a path, not yet shown.',
            quotes: [
              'Operation at 2× below threshold\nhas also been demonstrated, with a path to 10× below\nthreshold [25].',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'limitation',
        shown:
          "Today's neutral-atom devices lag far behind the predicted requirements for useful quantum computers, high-fidelity gates have been realized only on a few hundred qubits, and substantial development effort is needed to integrate these capabilities and scale system sizes.",
        when: '2026-03',
        organisation: 'Oratomic and Caltech',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Despite this\nrapid progress, today’s devices lag far behind the predicted requirements for practically useful quantum computers.',
          'While substantial work is needed\nto integrate these advances into a complete apparatus\nand scale system sizes to the required levels, our analysis\nindicates that appropriately designed neutral-atom architectures could support cryptographically relevant implementations of Shor’s algorithm.',
        ],
        answers: [
          {
            question: 6,
            choice: 'assessment',
            answer:
              "The authors' assessment that a suitably designed architecture could work, without a built system.",
            quotes: [
              'Although substantial expertise, experimental development effort,\nand architectural design are required, our theoretical\nanalysis suggests that a neutral atom system capable\nof implementing Shor’s algorithm could be constructed.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'limitation',
        shown:
          'The practical optimized constructions of code surgeries for large codes are technically challenging and computationally demanding, so the paper uses an architecture with smaller processor codes as an existence proof that may not be resource-optimal, and the time-efficient estimates depend on parallel surgery not yet demonstrated at this scale.',
        when: '2026-03',
        organisation: 'Oratomic and Caltech',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'However, their practical construction and optimization for large\ncodes, while maintaining low qubit overhead and rigorously benchmarking performance, remain technically\nchallenging and computationally demanding [108].',
          'While we emphasize\nthat such schemes require further innovation and development, they open the possibility of reducing runtime by\nat least another order of magnitude.',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'Surgery on large qLDPC codes is hard to construct and benchmark, so the architecture is presented as a theoretical existence proof that may not be optimal in resource cost.',
            quotes: [
              'For\nthis reason, we study below an architecture based on\nverifiable code surgeries as a theoretically consistent existence proof, which may not be optimal in terms of resource costs.',
            ],
          },
        ],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 2,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 1,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 4,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 1,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 1,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 1,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'qStream-High-speed-Full-Entropy-RNG',
    summary:
      'This is a QuintessenceLabs product datasheet for the qStream 100 (PCIe card) and qStream 200 (rackmount appliance) quantum random number generators, which deliver full-entropy random numbers at up to 1 Gbit/sec. It describes deployment options, KMIP and NIST standards conformance, and hardware specifications.',
    date: '2022',
    topics: ['speed', 'availability'],
    findings: [
      {
        topic: 'speed',
        side: 'protection',
        direction: 'progress',
        shown:
          'The qStream QRNG delivers full-entropy true random numbers at up to 1 Gbit/sec, using two integrated 8 Gbit/sec quantum entropy sources in the qStream 100.',
        when: 'not stated',
        organisation: 'QuintessenceLabs',
        status: 'other',
        claimSource: 'own work',
        quotes: [
          "QuintessenceLabs' qStreamTM quantum random number generator (QRNG)\nuses groundbreaking quantum technology to deliver random numbers with full\nentropy at 1 Gbit/sec, providing both the randomness and the speed required.",
          'It delivers the same full entropy random\nnumbers sourced from two integrated\n8 Gbit/sec quantum entropy sources.',
        ],
        answers: [
          {
            question: 12,
            choice: '',
            answer:
              'The qStream QRNG delivers random numbers with full entropy at 1 Gbit/sec, sourced from two integrated 8 Gbit/sec quantum entropy sources.',
            quotes: [
              "QuintessenceLabs' qStreamTM quantum random number generator (QRNG)\nuses groundbreaking quantum technology to deliver random numbers with full\nentropy at 1 Gbit/sec, providing both the randomness and the speed required.",
              'It delivers the same full entropy random\nnumbers sourced from two integrated\n8 Gbit/sec quantum entropy sources.',
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'QuintessenceLabs, the vendor of the product.',
            quotes: [
              "QuintessenceLabs' qStreamTM quantum random number generator (QRNG)\nuses groundbreaking quantum technology to deliver random numbers with full\nentropy at 1 Gbit/sec, providing both the randomness and the speed required.",
            ],
          },
        ],
        technology: 'qrng',
      },
      {
        topic: 'availability',
        side: 'protection',
        direction: 'progress',
        shown:
          'The qStream QRNG is offered as a PCIe Gen 2 card (qStream 100) and a 1RU rackmount appliance (qStream 200) that integrate with existing security infrastructure.',
        when: 'not stated',
        organisation: 'QuintessenceLabs',
        status: 'other',
        claimSource: 'own work',
        quotes: [
          'The qStreamTM 100 quantum random\nnumber generator (QRNG) is a PCIe Gen 2\ncard that adds true random number\ngeneration to existing appliances.',
          'Integrating the qStream QRNG appliance\ninto your existing security infrastructure is\nas simple as installing any other appliance\nor device in your network.',
        ],
        answers: [
          {
            question: 1,
            choice: 'other',
            answer:
              'A quantum random number generator offered as a PCIe Gen 2 card module (qStream 100) and a rackmount appliance (qStream 200).',
            quotes: [
              'The qStreamTM 100 quantum random\nnumber generator (QRNG) is a PCIe Gen 2\ncard that adds true random number\ngeneration to existing appliances.',
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'QuintessenceLabs, the vendor of the product.',
            quotes: [
              'Integrating the qStream QRNG appliance\ninto your existing security infrastructure is\nas simple as installing any other appliance\nor device in your network.',
            ],
          },
        ],
        technology: 'qrng',
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 1,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 1,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 2,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'ref-amy-sha2-preimage',
    summary:
      'The paper estimates the cost of Grover-based quantum pre-image attacks on SHA-256 and SHA3-256, using reversible Clifford+T circuits optimised with T-par and embedded in a surface-code fault-tolerant architecture. It finds both attacks cost about 2^166 logical-qubit-cycles, far above the ~2^128 query count, so the quantum speedup is much smaller than the simple query analysis suggests.',
    date: 'not stated',
    topics: ['algorithms', 'policy'],
    findings: [
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'limitation',
        shown:
          'A Grover pre-image attack on SHA-256 is estimated at about 2^153.8 surface code cycles and 2^12.6 logical qubits, for a total cost of about 2^166.4 logical-qubit-cycles (overhead v = 4.8).',
        when: 'not stated',
        organisation: 'University of Waterloo (Institute for Quantum Computing)',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'We exhibit a circuit for a pre-image attack on SHA-256 that is approximately 2153.8 surface code cycles deep and requires approximately 212.6 logical qubits.',
          'This yields an overall cost of 2166.4 logical-qubit-cycles.',
        ],
        answers: [
          {
            question: 2,
            choice: 'other',
            answer:
              'Surface-code-based fault-tolerant quantum computer with a logical Clifford+T gate set (physical qubit type not stated).',
            quotes: [
              'Our cost model assumes that the attack is run on a surface code based fault-tolerant quantum computer.',
            ],
          },
          {
            question: 6,
            choice: 'simulated',
            answer: 'A resource estimate from a modelled circuit; nothing was run on hardware.',
            quotes: [
              'We estimated the cost of a quantum pre-image attack on SHA-256 and SHA3256 cryptographic hash functions via Grover’s quantum searching algorithm.',
            ],
          },
          {
            question: 7,
            choice: 'symmetric-or-hash',
            answer: "SHA-256 pre-image search via Grover's algorithm (one 512-bit block, k=256).",
            quotes: [
              'We will focus on SHA-256, a commonly used variant, and will assume a message size of one block (512 bits).',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'limitation',
        shown:
          'A Grover pre-image attack on SHA3-256 is estimated at about 2^146.5 surface code cycles and 2^20 logical qubits, for a total cost of about 2^166.5 logical-qubit-cycles (overhead v = 4.81).',
        when: 'not stated',
        organisation: 'University of Waterloo (Institute for Quantum Computing)',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Likewise we exhibit a SHA3-256 circuit that is approximately 2146.5 surface code cycles deep and requires approximately 220 logical qubits for a total cost of, again, 2166.5 logical-qubit-cycles.',
        ],
        answers: [
          {
            question: 2,
            choice: 'other',
            answer:
              'Surface-code-based fault-tolerant quantum computer with a logical Clifford+T gate set.',
            quotes: [
              'Our cost model assumes that the attack is run on a surface code based fault-tolerant quantum computer.',
            ],
          },
          {
            question: 3,
            choice: '',
            answer:
              'About 1.94 × 10^7 physical qubits for the Grover portion at distance 44, and 1.63 × 10^8 for state distillation.',
            quotes: [
              'The number of physical qubits is then 1.94 × 107 .',
              'This will increase the number of physical qubits required for state distillation to 1.63 × 108 .',
            ],
          },
          {
            question: 6,
            choice: 'simulated',
            answer: 'A resource estimate from a modelled circuit.',
            quotes: [
              'We then estimated the required physical resources needed to run a brute force Grover search on a fault-tolerant surface code based architecture.',
            ],
          },
          {
            question: 7,
            choice: 'symmetric-or-hash',
            answer:
              "SHA3-256 pre-image search via Grover's algorithm, reduced to one application of Keccak-p[1600, 24].",
            quotes: [
              'Assuming the pre-image has length k, the padded message P has length exactly 1600 − 2k and hence n = 1 for every value of k, so Algorithm 3 reduces to one application of Keccak-p[1600, 24].',
            ],
          },
          {
            question: 15,
            choice: 'cost',
            answer:
              'Magic state production is the limiting step, requiring about 294 distilleries in parallel.',
            quotes: [
              'Then, to compute 1175 magic states in the same number of cycles we will need roughly Φ = 294 distillation factories working in parallel to keep up.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Because both attacks need about 2^128 queries yet cost about 2^166 logical-qubit-cycles, executing them may be as much as 275 billion times more expensive than the simple query analysis suggests.',
        when: 'not stated',
        organisation: 'University of Waterloo (Institute for Quantum Computing)',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Both attacks require on the order of 2128 queries in a quantum black-box model, hence our results suggest that executing these attacks may be as much as 275 billion times more expensive than one would expect from the simple query analysis.',
        ],
        answers: [
          {
            question: 9,
            choice: '',
            answer:
              'Cost rises from about 2^128 queries to about 2^166 logical-qubit-cycles, up to 275 billion times more.',
            quotes: [
              'Both attacks require on the order of 2128 queries in a quantum black-box model, hence our results suggest that executing these attacks may be as much as 275 billion times more expensive than one would expect from the simple query analysis.',
            ],
          },
          {
            question: 15,
            choice: 'cost',
            answer:
              'The overhead of costing error correction makes the quantum advantage over classical search smaller than the query model suggests.',
            quotes: [
              'Both attacks require on the order of 2128 queries in a quantum black-box model, hence our results suggest that executing these attacks may be as much as 275 billion times more expensive than one would expect from the simple query analysis.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'limitation',
        shown:
          "The authors' optimised SHA-256 round circuit has T-count 3020 (down from 5278), and the full SHA-256 circuit has depth 830720 and 2402 logical qubits, implying a reversible-layer overhead v of about 3.862.",
        when: 'not stated',
        organisation: 'University of Waterloo (Institute for Quantum Computing)',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Observing that the depth of the optimized SHA-256 circuit, 830720, is approximately 2562.458 , and likewise that it requires 2402 ≈ 2561.404 logical qubits, the overhead, from the reversible layer alone, is v ≈ 3.862.',
        ],
        answers: [
          {
            question: 15,
            choice: 'cost',
            answer:
              'The reversible layer alone gives an overhead of v ≈ 3.862, versus a lower bound of 1.375 for k ≤ 256.',
            quotes: ['Hence, v ≥ 1.375 for k ≤ 256.'],
          },
        ],
      },
      {
        topic: 'policy',
        side: 'general',
        direction: 'progress',
        shown:
          'Some standards bodies have begun discussing a transition to new public key cryptographic primitives.',
        when: 'not stated',
        organisation: 'not named',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Some standards bodies have already begun discussions about transitioning to new public key cryptographic primitives [6,7].',
        ],
        answers: [],
      },
    ],
    guidance: [
      {
        issuer: "The paper's authors",
        whatToDo:
          'Doubling the security parameter (key length or hash output length) is described as a conservative defense against quantum search.',
        deadline: 'not stated',
        quotes: [
          'A conservative defense against quantum search is to double the security parameter (e.g. the key length of a cipher, or the output length of a hash function).',
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 2,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 1,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 2,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 2,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 1,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 3,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 1,
      },
    ],
  },
  {
    docId: 'ref-bravyi-quantum-memory',
    summary:
      'The paper presents bivariate bicycle (BB) LDPC codes and a full circuit-level protocol for a fault-tolerant quantum memory, reaching a ~0.7% error threshold with roughly ten times lower qubit overhead than the surface code in simulations. It also lists the hardware challenges (thickness-2 couplers, seven-way coupling, long-range couplers) for superconducting qubits and notes that scaling the high encoding rate to large code lengths is unclear.',
    date: '2024-03-27',
    topics: ['error-correction', 'scalability', 'speed'],
    findings: [
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'progress',
        shown:
          'BB LDPC codes reach a circuit-level error threshold of about 0.7%, on par with the surface code; pseudo-thresholds of the example codes range from 0.0048 to 0.0069.',
        when: '2024',
        organisation: 'IBM Quantum',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Our approach achieves an error threshold of 0.7% for the standard circuit-based noise model, on par with the surface code7–10 that for 20 years was the leading code in terms of error threshold.',
          'BB codes offer a pseudo-threshold close to 0.7%, see Table 1, which is nearly the same as the error threshold of the surface code49 and exceeds the threshold of all high-rate LDPC codes known to the authors.',
        ],
        answers: [
          {
            question: 1,
            choice: 'other',
            answer:
              'An end-to-end quantum error correction protocol implementing fault-tolerant memory on a family of LDPC codes (bivariate bicycle codes).',
            quotes: [
              'We present an end-to-end quantum error correction protocol that implements fault-tolerant memory on the basis of a family of low-density parity-check codes6.',
            ],
          },
          {
            question: 6,
            choice: 'simulated',
            answer:
              'The results come from numerical simulation under the circuit-based noise model, not hardware.',
            quotes: [
              'Numerical simulations performed for the circuit-based noise model indicate that the proposed LDPC codes compare favourably with the surface code in the practically relevant range of error rates p ≥ 0.1% offering the same level of error suppression with 10 times reduction in the qubit overhead.',
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'IBM Quantum authors.',
            quotes: ['IBM Quantum, IBM T.J. Watson Research Center, Yorktown Heights, NY, USA.'],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'progress',
        shown:
          'Twelve logical qubits can be preserved for nearly 1 million syndrome cycles using 288 physical qubits at a physical error rate of 0.1% (logical error rate 2×10^-7), versus nearly 3,000 physical qubits for the surface code.',
        when: '2024',
        organisation: 'IBM Quantum',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'In particular, we show that 12 logical qubits can be preserved for nearly 1 million syndrome cycles using 288 physical qubits in total, assuming the physical error rate of 0.1%, whereas the surface code would require nearly 3,000 physical qubits to achieve said performance.',
          'Encoding 12 logical qubits using the distance-12 code from Table 1 would offer the logical error rate 2 ×10−7, which is enough to preserve 12 logical qubits for nearly 1 million syndrome cycles.',
        ],
        answers: [
          {
            question: 1,
            choice: 'logical-qubits',
            answer:
              'A simulated memory encoding 12 logical qubits in the [[144,12,12]] BB code with 288 physical qubits in total.',
            quotes: ['The total number of physical qubits required for this encoding is 288.'],
          },
          {
            question: 3,
            choice: '',
            answer:
              '288 physical qubits in total (144 data plus 144 check qubits) for the distance-12 code, against more than 3,000 for the surface code.',
            quotes: [
              'The total number of physical qubits required for this encoding is 288.',
              'For comparison, encoding 12 logical qubits into separate patches of the surface code would require more than 3,000 physical qubits to suppress the error rate from 10−3 to 10−7 (Fig. 3).',
            ],
          },
          {
            question: 4,
            choice: '',
            answer:
              '12 logical qubits with logical error rate 2×10^-7 per syndrome cycle at physical error rate 10^-3.',
            quotes: [
              'Encoding 12 logical qubits using the distance-12 code from Table 1 would offer the logical error rate 2 ×10−7, which is enough to preserve 12 logical qubits for nearly 1 million syndrome cycles.',
            ],
          },
          {
            question: 6,
            choice: 'simulated',
            answer:
              'Numerical simulation with extrapolation to low error rates, not a hardware demonstration.',
            quotes: [
              'The logical error rate was computed numerically for p ≥ 10−3 and extrapolated to lower error rates using a fitting formula (Methods).',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'progress',
        shown:
          'The distance-18 BB code [[288,12,18]] would need 576 physical qubits to cut the error rate from 10^-3 to 2×10^-12, enough for nearly a hundred billion syndrome cycles.',
        when: '2024',
        organisation: 'IBM Quantum',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'The distance-18 code from Table 1 would require 576 physical qubits whereas suppressing the error rate from 10−3 to 2 ×10−12 enabling nearly hundred billion syndrome cycles.',
        ],
        answers: [
          {
            question: 3,
            choice: '',
            answer: '576 physical qubits for the distance-18 code.',
            quotes: [
              'The distance-18 code from Table 1 would require 576 physical qubits whereas suppressing the error rate from 10−3 to 2 ×10−12 enabling nearly hundred billion syndrome cycles.',
            ],
          },
          {
            question: 4,
            choice: '',
            answer: '12 logical qubits at logical error rate 2×10^-12.',
            quotes: [
              'The distance-18 code from Table 1 would require 576 physical qubits whereas suppressing the error rate from 10−3 to 2 ×10−12 enabling nearly hundred billion syndrome cycles.',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'progress',
        shown:
          'The distance-12 BB code gives a net encoding rate of 1/24 versus 1/241 for the distance-11 surface code, a roughly tenfold reduction in overhead.',
        when: '2024',
        organisation: 'IBM Quantum',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'The distance-12 code [[144, 12, 12]] may be the most promising for near-term demonstrations, as it combines large distance and high net encoding rate r = 1/24.',
          'For comparison, the distance-11 surface code has a net encoding rate r = 1/241.',
        ],
        answers: [
          {
            question: 3,
            choice: '',
            answer:
              'A BB code of length n uses 2n physical qubits; the surface code with 12 logical qubits needs more than 3,000.',
            quotes: [
              'For comparison, the distance-11 surface code has a net encoding rate r = 1/241.',
            ],
          },
        ],
      },
      {
        topic: 'speed',
        side: 'threat',
        direction: 'progress',
        shown:
          'The syndrome measurement cycle needs only seven CNOT layers regardless of code length, and the cycle is described as a depth-8 circuit including initialization and measurement; the qubit connectivity is a degree-6 graph of thickness two.',
        when: '2024',
        organisation: 'IBM Quantum',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'The syndrome cycle requires only seven layers of CNOTs regardless of the code length.',
          'The syndrome measurement cycle for a length-n code in our family requires n ancillary qubits and a depth-8 circuit with CNOT gates, qubit initializations and measurements.',
        ],
        answers: [],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Implementing the codes on superconducting qubits needs a low-loss second coupler layer, qubits with seven connections, and long-range couplers; the authors call these difficult but not impossible, the last being the most difficult.',
        when: '2024',
        organisation: 'IBM Quantum',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Our work highlights key hardware challenges to enable the new codes with superconducting qubits: (1) the development of low-loss second layer in the thickness-2 architecture; (2) the development of qubits that can be coupled to seven connections (six buses and one control line); and (3) the development of long-range couplers.',
          'The final challenge is the most difficult.',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'Three hardware challenges: a low-loss second coupler layer, qubits coupled to seven connections, and long-range couplers; these are difficult but not impossible.',
            quotes: [
              'Our work highlights key hardware challenges to enable the new codes with superconducting qubits: (1) the development of low-loss second layer in the thickness-2 architecture; (2) the development of qubits that can be coupled to seven connections (six buses and one control line); and (3) the development of long-range couplers.',
              'These are all difficult to solve but not impossible.',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'limitation',
        shown:
          'It is unclear whether the code examples can be scaled up while retaining the high encoding rate in the limit of large code length.',
        when: '2024',
        organisation: 'IBM Quantum',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Meanwhile, it remains unclear whether our code examples can be scaled up while retaining the high encoding rate in the limit of large code length.',
        ],
        answers: [
          {
            question: 15,
            choice: 'scaling',
            answer:
              'Scaling the code family to large lengths while keeping the high encoding rate is an open question.',
            quotes: [
              'Meanwhile, it remains unclear whether our code examples can be scaled up while retaining the high encoding rate in the limit of large code length.',
            ],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Error correction is only beneficial if the hardware error rate is below a code-dependent threshold; the authors note the benefits apply in the near-threshold regime and the reported results are numerical, not hardware demonstrations.',
        when: '2024',
        organisation: 'IBM Quantum',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'However, error correction is only beneficial if the hardware error rate is below a certain threshold value that depends on a particular error correction protocol.',
        ],
        answers: [
          {
            question: 15,
            choice: 'error-rates',
            answer:
              'Error correction only helps when the physical error rate is below the code- and protocol-dependent threshold.',
            quotes: [
              'However, error correction is only beneficial if the hardware error rate is below a certain threshold value that depends on a particular error correction protocol.',
            ],
          },
        ],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 2,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 3,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 2,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 2,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 3,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 1,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'ref-gidney-factor-rsa',
    summary:
      'The paper estimates that a 2048 bit RSA integer could be factored in under a week by a quantum computer with under one million noisy qubits, down from the 20 million qubits and 8 hours estimated in 2019. The reduction comes from approximate residue arithmetic, yoked surface codes for idle qubits and magic state cultivation, at the cost of more Toffoli gates and a longer runtime.',
    date: '2025-05-21',
    topics: ['error-correction', 'algorithms', 'scalability', 'speed'],
    findings: [
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'A resource estimate that factoring a 2048 bit RSA integer needs under 1 million noisy qubits and under a week (about 4.96 days expected, 897,864 physical qubits in the layout), down from 20 million qubits and 8 hours in 2019.',
        when: '2025-05',
        organisation: 'Google Quantum AI',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'I estimate that a 2048 bit RSA integer could be factored in less than a week by a quantum computer with less than a million noisy qubits.',
          'The total number of physical qubits is 897864.',
          'In this paper, I reduced the expected number of qubits needed to break RSA2048 from 20 million to 1 million.',
        ],
        answers: [
          {
            question: 6,
            choice: 'simulated',
            answer: 'A cost estimate (analysis and numerics); nothing was built.',
            quotes: [
              'I estimate that a 2048 bit RSA integer could be factored in less than a week by a quantum computer with less than a million noisy qubits.',
            ],
          },
          {
            question: 7,
            choice: 'rsa',
            answer: 'RSA with 2048 bit integers.',
            quotes: [
              'I estimate that a 2048 bit RSA integer could be factored in less than a week by a quantum computer with less than a million noisy qubits.',
            ],
          },
          {
            question: 9,
            choice: '',
            answer:
              'The earlier 2019 estimate was 20 million qubits and 8 hours; the new one is under 1 million qubits and under a week, about a 20x qubit reduction with a longer runtime.',
            quotes: [
              'In Gidney+Ekerå 2019, I copublished an estimate stating that 2048 bit RSA integers could be factored in eight hours by a quantum computer with 20 million noisy qubits.',
              'In this paper, I reduced the expected number of qubits needed to break RSA2048 from 20 million to 1 million.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'The Toffoli count of the approximate residue arithmetic factoring algorithm was reduced by over 100x compared with Chevignard, Fouque and Schrottenloher 2024, which used about 2 trillion Toffolis for 2048 bit RSA; this paper needs about 6.5 billion.',
        when: '2025-05',
        organisation: 'Google Quantum AI',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'That said, I reduce the Toffoli count by over 100x compared to Chevignard+Fouque+Schrottenloher 2024.',
          'Whereas [CFS24] uses 2 trillion Toffoli gates and a bit more than 0.5n logical qubits.',
        ],
        answers: [
          {
            question: 7,
            choice: 'rsa',
            answer: 'RSA integers (2048 bits in the headline case).',
            quotes: [
              'I estimate that a 2048 bit RSA integer could be factored in less than a week by a quantum computer with less than a million noisy qubits.',
            ],
          },
          {
            question: 9,
            choice: '',
            answer:
              'Toffoli count reduced by over 100x versus CFS24 (about 2 trillion), to about 6.5 billion Toffolis for n = 2048.',
            quotes: [
              'That said, I reduce the Toffoli count by over 100x compared to Chevignard+Fouque+Schrottenloher 2024.',
              'Whereas [CFS24] uses 2 trillion Toffoli gates and a bit more than 0.5n logical qubits.',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'progress',
        shown:
          'By using yoked surface codes for cold storage, idle logical qubits take about 430 physical qubits each instead of 1352, roughly triple the density, at a target logical error of 1e-15 per qubit round.',
        when: '2025-05',
        organisation: 'Google Quantum AI',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'So my hot patches will use 2·(25+1)2 = 1352 physical qubits per logical qubit.',
          'For the cold storage, again referring to Figure 6, yoking with a 2D parity check code reaches a logical error rate of 10−15 when using 430 physical qubits per logical qubit.',
          'So cold logical qubits will be roughly triple the density of hot logical qubits.',
        ],
        answers: [
          {
            question: 3,
            choice: '',
            answer:
              'Hot patches use 1352 physical qubits per logical qubit; cold storage uses 430.',
            quotes: [
              'So my hot patches will use 2·(25+1)2 = 1352 physical qubits per logical qubit.',
              'For the cold storage, again referring to Figure 6, yoking with a 2D parity check code reaches a logical error rate of 10−15 when using 430 physical qubits per logical qubit.',
            ],
          },
          {
            question: 6,
            choice: 'simulated',
            answer: 'A projected layout estimate, not a built system.',
            quotes: ['A mock-up of the spatial layout (after some rounding) is shown in Figure 7.'],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'progress',
        shown:
          'Magic state cultivation followed by 8T-to-CCZ distillation gives CCZ states with logical error below 1e-12 and allows factories smaller than the 15x8 factories of the 2019 estimate; six factories each cover a 3x4 area of hot patches.',
        when: '2025-05',
        organisation: 'Google Quantum AI',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Since the magic state cultivation targets a logical error rate of 10−7 and 8T-to-CCZ distillation has an error suppression of 28p2 [Jon13], the distilled CCZ states will have a logical error rate of 28 · (10−7 )2 < 10−12 .',
          'The factories (from figure 24 of [GSJ24]) are notably smaller than the 15×8 factories used in [GE21], due to replacing the first stage of distillation with magic state cultivation.',
        ],
        answers: [
          {
            question: 6,
            choice: 'simulated',
            answer:
              'Estimate based on figures from the cited cultivation paper, not a hardware demonstration.',
            quotes: [
              'According to figure 1 of [GSJ24], cultivating a T state with a logical error rate of 10−7 uses 30000 physical qubit · rounds of spacetime volume.',
            ],
          },
        ],
      },
      {
        topic: 'speed',
        side: 'threat',
        direction: 'limitation',
        shown:
          'The qubit reduction costs run time: each shot takes about 12 hours and about 9.2 shots are expected, so a factoring takes about 5 days, versus 8 hours in the 2019 estimate.',
        when: '2025-05',
        organisation: 'Google Quantum AI',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'The longer runtime is mainly due to performing more Toffoli gates and using fewer magic state factories compared to Gidney+Ekerå 2019.',
          'Using 2 milliseconds per addition, 2 milliseconds per lookup, and 1 millisecond per phaseup produces an estimate of 12.07 hours per shot (as promised when picking the code distance).',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'The runtime grows from 8 hours to under a week because there are more Toffoli gates and fewer magic state factories.',
            quotes: [
              'The longer runtime is mainly due to performing more Toffoli gates and using fewer magic state factories compared to Gidney+Ekerå 2019.',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'limitation',
        shown:
          'The author sees no way to cut the qubit count by another order of magnitude under the same physical assumptions and cannot plausibly claim factoring with a hundred thousand noisy qubits.',
        when: '2025-05',
        organisation: 'Google Quantum AI',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Without changing the physical assumptions made by this paper, I see no way reduce the qubit count by another order of magnitude.',
          'I cannot plausibly claim that a 2048 bit RSA integer could be factored with a hundred thousand noisy qubits.',
        ],
        answers: [
          {
            question: 15,
            choice: 'scaling',
            answer:
              'Under the stated physical assumptions the author sees no way to reduce the qubit count by another order of magnitude.',
            quotes: [
              'Without changing the physical assumptions made by this paper, I see no way reduce the qubit count by another order of magnitude.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Key analysis steps rest on unproven assumptions: that random search finds prime sets with small modular deviation efficiently, and that masked period finding costs about 1/(1-S) times more shots; numerics show the real case is not exactly identical to the randomized analysis.',
        when: '2025-05',
        organisation: 'Google Quantum AI',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Assumption 2 (behavior of masked period finding): When using a superposition mask that covers a proportion S of the output space, the cost of using masking can be roughly estimated by multiplying the expected number of shots by 1/(1 − S).',
          'Although the numerics show that the real case isn’t exactly identical to the randomized case, they appear close enough that, for my purposes in this paper, the real costs can be estimated by using the randomized analysis.',
        ],
        answers: [
          {
            question: 15,
            choice: 'unvalidated-claim',
            answer:
              'Efficient prime-set search and masked period finding behaviour are assumptions (Assumption 1 and 2), checked by numerics on small instances only.',
            quotes: [
              'I conjecture this is true in general (see Assumption 1).',
              'Assumption 2 (behavior of masked period finding): When using a superposition mask that covers a proportion S of the output space, the cost of using masking can be roughly estimated by multiplying the expected number of shots by 1/(1 − S).',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'limitation',
        shown:
          'The cold storage estimate may be optimistic: the author worries cold storage may get slightly worse during loop1, so 100K qubits of slack were added, and detailed simulations of cold storage under workloads are left to future work.',
        when: '2025-05',
        organisation: 'Google Quantum AI',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Specifically, I’m a bit worried that the cold storage might get slightly worse during loop1 of the algorithm.',
          'I leave detailed analysis and simulations of cold storage, under various workloads, as future work.',
        ],
        answers: [
          {
            question: 15,
            choice: 'unvalidated-claim',
            answer:
              'Cold storage performance under streaming workloads is unverified; 100K physical qubits of slack are added.',
            quotes: [
              'I’m confident 100K physical qubits is sufficient slack to ensure the streaming can be interleaved with the required yoke checks.',
            ],
          },
        ],
      },
    ],
    guidance: [
      {
        issuer: 'Craig Gidney, agreeing with the NIST internal report IR 8547 initial public draft',
        whatToDo:
          'Deprecate vulnerable systems after 2030 and disallow them after 2035, so that security is not contingent on progress being slow.',
        deadline: 'deprecate after 2030, disallow after 2035',
        quotes: [
          'Looking forward, I agree with the initial public draft of the NIST internal report on the transition to postquantum cryptography standards [Moo+24]: vulnerable systems should be deprecated after 2030 and disallowed after 2035.',
          'Not because I expect sufficiently large quantum computers to exist by 2030, but because I prefer security to not be contingent on progress being slow.',
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 1,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 3,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 2,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 2,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 4,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 1,
      },
    ],
  },
  {
    docId: 'ref-gidney-factor-rsa-8h',
    summary:
      'The paper combines windowed arithmetic, the coset representation of modular integers, oblivious carry runways and an efficient surface-code layout to cut the estimated cost of factoring RSA integers and computing finite-field discrete logarithms with Shor-type algorithms. Under assumptions of a 10^-3 physical gate error rate, 1 microsecond cycle time and 10 microsecond reaction time, it estimates 2048-bit RSA factoring in about 8 hours using 20 million noisy superconducting qubits, roughly a hundredfold lower spacetime volume than earlier comparable estimates.',
    date: '2021-04',
    topics: ['error-correction', 'algorithms', 'qubit-quality', 'timeline'],
    findings: [
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Estimated factoring of a 2048-bit RSA integer with about 20 million noisy physical qubits in about 8 hours (5.9 megaqubitdays expected volume), a more than 100x reduction in spacetime volume versus Van Meter et al. 2009, Jones et al. 2010, Fowler et al. 2012 and Gheorghiu et al. 2019.',
        when: '2019',
        organisation: 'Google Inc. and KTH Royal Institute of Technology',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'When factoring 2048 bit RSA integers, our construction’s spacetime volume is a hundredfold less than comparable estimates from earlier works (Van Meter et al. 2009, Jones et al. 2010, Fowler et al. 2012, Gheorghiu et al. 2019).',
          'We improve on their estimates by over 100x (see Table 2) when accounting for slight remaining differences in the cost model.',
        ],
        answers: [
          {
            question: 6,
            choice: 'simulated',
            answer:
              'This is a resource estimate under stated physical assumptions, not an experimental demonstration.',
            quotes: [
              'We estimate the approximate cost of our construction using plausible physical assumptions for large-scale superconducting qubit platforms: a planar grid of qubits with nearest-neighbor connectivity, a characteristic physical gate error rate of 10−3 , a surface code cycle time of 1 microsecond, and a reaction time of 10 microseconds.',
            ],
          },
          {
            question: 7,
            choice: 'rsa',
            answer:
              'RSA with 2048-bit integers is the main case, and the estimates also cover RSA up to 16384 bits and discrete logarithms in finite fields.',
            quotes: [
              'When factoring 2048 bit RSA integers, our construction’s spacetime volume is a hundredfold less than comparable estimates from earlier works (Van Meter et al. 2009, Jones et al. 2010, Fowler et al. 2012, Gheorghiu et al. 2019).',
            ],
          },
          {
            question: 9,
            choice: '',
            answer:
              'The expected volume for n=2048 falls from 170 megaqubitdays (Gheorghiu et al. 2019) and 1,100 (Fowler et al. 2012) to 5.9, and Toffoli counts fall by over 10x versus previous works.',
            quotes: [
              'Compared to previous works, we reduce the Toffoli count when factoring RSA integers by over 10x (see Table 1).',
            ],
          },
          {
            question: 16,
            choice: '',
            answer: 'The paper was accepted in the journal Quantum on 2021-03-29.',
            quotes: ['Accepted in Quantum 2021-03-29, click title to verify.'],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'In the abstract circuit model, factoring n-bit RSA integers needs 3n + 0.002n lg n logical qubits, 0.3n^3 + 0.0005n^3 lg n Toffolis and 500n^2 + n^2 lg n measurement depth, with a Toffoli+T/2 count of 2.7 billion at n=2048 versus 5,200 billion (Häner et al. 2016) and 340 billion (Fowler et al. 2012).',
        when: '2019',
        organisation: 'Google Inc. and KTH Royal Institute of Technology',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'In the abstract circuit model (which ignores overheads from distillation, routing, and error correction) our construction uses 3n + 0.002n lg n logical qubits, 0.3n3 + 0.0005n3 lg n Toffolis, and 500n2 + n2 lg n measurement depth to factor n-bit RSA integers.',
        ],
        answers: [
          {
            question: 7,
            choice: 'rsa',
            answer: 'RSA integers of n bits.',
            quotes: [
              'In the abstract circuit model (which ignores overheads from distillation, routing, and error correction) our construction uses 3n + 0.002n lg n logical qubits, 0.3n3 + 0.0005n3 lg n Toffolis, and 500n2 + n2 lg n measurement depth to factor n-bit RSA integers.',
            ],
          },
          {
            question: 8,
            choice: '',
            answer:
              '3n + 0.002n lg n logical qubits, 0.3n^3 + 0.0005n^3 lg n Toffolis and 500n^2 + n^2 lg n measurement depth to factor n-bit RSA integers.',
            quotes: [
              'In the abstract circuit model (which ignores overheads from distillation, routing, and error correction) our construction uses 3n + 0.002n lg n logical qubits, 0.3n3 + 0.0005n3 lg n Toffolis, and 500n2 + n2 lg n measurement depth to factor n-bit RSA integers.',
            ],
          },
          {
            question: 9,
            choice: '',
            answer:
              'The Toffoli count for factoring RSA integers drops by over 10x versus previous works.',
            quotes: [
              'Compared to previous works, we reduce the Toffoli count when factoring RSA integers by over 10x (see Table 1).',
            ],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'limitation',
        shown:
          'At n=2048 with code distance 27, the probability of a topological error is about 27% and distillation error is 6.4%, so the computation would need about 1.4 runs on average, and a distance of 27 is described as pushing the limits of feasibility.',
        when: '2019',
        organisation: 'Google Inc. and KTH Royal Institute of Technology',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'This is a large error rate.',
          'Using a code distance of 27 is pushing the limits of feasibility.',
          'We would need to repeat the computation roughly 1.4 times, on average, to factor a number.',
        ],
        answers: [
          {
            question: 7,
            choice: 'rsa',
            answer: 'RSA with 2048-bit integers.',
            quotes: [
              'When factoring an n = 2048 bit RSA integer we are using a board of 226 · 63 logical qubits.',
            ],
          },
          {
            question: 15,
            choice: 'error-rates',
            answer:
              'Topological error of about 27% per run at distance 27 for n=2048, plus a 6.4% total distillation error, force repeated attempts.',
            quotes: [
              'According to the spreadsheet included in [36], using a level 1 code distance 17 and a level 2 code distance of 27, this corresponds to a total distillation error of 6.4%.',
              'This is a large error rate.',
              'We would need to repeat the computation roughly 1.4 times, on average, to factor a number.',
            ],
          },
        ],
      },
      {
        topic: 'qubit-quality',
        side: 'threat',
        direction: 'limitation',
        shown:
          'The estimates depend on a physical gate error rate of 10^-3 giving 10x logical error suppression per code-distance increase of 2; halving or doubling the error rate changes the qubit count by more than 10%, and the paper cautions of large systemic uncertainties.',
        when: '2019',
        organisation: 'Google Inc. and KTH Royal Institute of Technology',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'We caution the reader that, although we report two significant figures in our tables, there are large systemic uncertainties in our estimates.',
          'For example, doubling (or halving) the physical gate error rate would increase (or decrease) the number of qubits required by more than 10%.',
          'Each time the code distance is increased by two, the logical error suppression must jump by at least a factor of 10.',
        ],
        answers: [
          {
            question: 5,
            choice: '',
            answer:
              'Assumed characteristic physical gate error rate of 10^-3, which the authors consider plausibly achievable; each code-distance increase of 2 must suppress logical errors by at least 10x.',
            quotes: [
              'We base our cost estimates on the assumption that this scaling relationship holds.',
              'Each time the code distance is increased by two, the logical error suppression must jump by at least a factor of 10.',
              'We believe a physical error rate of 10−3 is sufficient to achieve this scaling relationship.',
            ],
          },
          {
            question: 15,
            choice: 'error-rates',
            answer:
              'The qubit-count estimate changes by more than 10% if the physical gate error rate is doubled or halved, and the authors state there are large systemic uncertainties.',
            quotes: [
              'For example, doubling (or halving) the physical gate error rate would increase (or decrease) the number of qubits required by more than 10%.',
            ],
          },
        ],
      },
      {
        topic: 'timeline',
        side: 'threat',
        direction: 'limitation',
        shown:
          "The paper states that current quantum computers are far from able to run Shor's algorithms at cryptographically relevant sizes, and that predicting advances affecting the low end of qubit-count estimates is beyond its scope.",
        when: 'not stated',
        organisation: 'Google Inc. and KTH Royal Institute of Technology',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Current quantum computers are far from being capable of executing Shor’s algorithms for cryptographically relevant problem sizes.',
          'However, the low end of the estimate is highly sensitive to advances in the design of quantum error correcting codes, the engineering of physical qubits, and the construction of quantum circuits.',
        ],
        answers: [
          {
            question: 15,
            choice: 'scaling',
            answer:
              'Current quantum computers are far from being capable of executing Shor’s algorithms for cryptographically relevant problem sizes.',
            quotes: [
              'Current quantum computers are far from being capable of executing Shor’s algorithms for cryptographically relevant problem sizes.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Short discrete logarithms and Schnorr-group logarithms are estimated to be cheaper to compute than general factoring-scale problems; e.g. for 2048-bit safe-prime groups with short exponents, 20 megaqubits and 1.2 hours per run, with 1.0 megaqubitdays expected volume.',
        when: '2019',
        organisation: 'Google Inc. and KTH Royal Institute of Technology',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'For the short DLP, and the DLP in Schnorr groups, we achieve significant improvements.',
          'These are primarily due to our use of derivatives of Shor’s algorithm that are optimized for these parameterizations.',
        ],
        answers: [
          {
            question: 7,
            choice: 'diffie-hellman',
            answer:
              'Discrete logarithms in finite fields (Diffie-Hellman and DSA-type schemes), including short-exponent safe-prime and Schnorr groups.',
            quotes: [
              'In particular, Shor’s algorithms may be used to break the RSA cryptosystem [73] based on the hardness of factoring integers that are the product of two similarly-sized primes (hereafter “RSA integers”), and cryptosystems based on the discrete logarithm problem (DLP), such as the Diffie-Hellman key agreement protocol [19] and the Digital Signature Algorithm [59].',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'limitation',
        shown:
          'The paper states that its optimisations are not directly applicable to elliptic curve groups, so it makes no claim that the RSA and finite-field results extend to the elliptic-curve discrete logarithm problem.',
        when: 'not stated',
        organisation: 'Google Inc. and KTH Royal Institute of Technology',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Not all optimizations developed in this paper are directly applicable to arithmetic in elliptic curve groups.',
          'This paper should not be perceived to indicate that the RSA integer factoring problem and the DLP in finite fields is in itself less complex than the DLP in elliptic curve groups on quantum computers.',
        ],
        answers: [
          {
            question: 7,
            choice: 'elliptic-curve',
            answer:
              'Elliptic curve discrete logarithms are discussed but not newly reduced; the coset representation may not apply because of modular inverses.',
            quotes: [
              'On the other hand, because of the need to compute modular inverses, it is not clear if the coset representation of modular integers is applicable.',
            ],
          },
          {
            question: 15,
            choice: 'other',
            answer:
              'Not all optimisations are directly applicable to arithmetic in elliptic curve groups.',
            quotes: [
              'Not all optimizations developed in this paper are directly applicable to arithmetic in elliptic curve groups.',
            ],
          },
        ],
      },
    ],
    guidance: [
      {
        issuer: 'Gidney and Ekerå (paper authors)',
        whatToDo:
          "Stop using asymmetric schemes such as RSA and Diffie-Hellman for confidentiality at least as many years before capable quantum computers arrive as the information must stay confidential (25 years in the paper's example).",
        deadline: 'not stated',
        quotes: [
          'If the information you seek to protect is to remain confidential for 25 years, you must hence stop using asymmetric schemes such as RSA and Diffie-Hellman at least 25 years before quantum computers capable of breaking these schemes become available to the adversary.',
        ],
      },
      {
        issuer: 'Gidney and Ekerå (paper authors)',
        whatToDo:
          'Authenticity and signature schemes need only migrate to post-quantum secure schemes right before they become susceptible to practical attacks.',
        deadline: 'not stated',
        quotes: [
          'For cryptographic schemes that are used to protect authenticity, or for authentication, such as signature schemes, it suffices to migrate to post-quantum secure schemes only right before the schemes become susceptible to practical attacks.',
        ],
      },
      {
        issuer: 'Gidney and Ekerå (paper authors)',
        whatToDo:
          'Early adopters may consider running schemes conjectured to be post-quantum secure alongside existing classical schemes in a hybrid, so that both must be broken to break the combination.',
        deadline: 'not stated',
        quotes: [
          'Early adopters may therefore wish to consider implementing schemes conjectured to be post-quantum secure alongside existing classically secure schemes, in such a fashion that both schemes must be broken for the combined hybrid scheme to be broken.',
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 1,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 1,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 5,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 1,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 2,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 4,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 1,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 3,
      },
    ],
  },
  {
    docId: 'ref-google-willow-below-threshold',
    summary:
      'Google Quantum AI reports surface code memories on superconducting processors operating below the error-correction threshold, with a distance-7 code (Lambda = 2.14, 0.143% error per cycle) that exceeds break-even by a factor of 2.4 and a distance-5 code with a real-time decoder (63 us average latency, 1.1 us cycle time). Repetition codes up to distance-29 show a logical error floor near 1e-10 caused by rare correlated error bursts, and the authors note that scaling to 1e-6 error would need a distance-27 code with 1457 physical qubits.',
    date: '2024-08-24',
    topics: [
      'error-correction',
      'algorithms',
      'scalability',
      'qubit-quality',
      'speed',
      'stability',
    ],
    findings: [
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'progress',
        shown:
          'A distance-7 surface code memory on a 105-qubit processor shows logical error suppression of Lambda = 2.14 ± 0.02 per increase of code distance by two, with 0.143% ± 0.003% logical error per cycle, and a distance-5 code shows Lambda above 2 as well, indicating below-threshold operation.',
        when: '2024',
        organisation: 'Google Quantum AI',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'The logical error rate of our larger quantum memory is suppressed by a factor of Λ = 2.14 ± 0.02 when increasing the code distance by two, culminating in a 101-qubit distance-7 code with 0.143% ± 0.003% error per cycle of error correction.',
          'These processors demonstrate Λ > 2 up to distance-5 and distance7, respectively.',
        ],
        answers: [
          {
            question: 1,
            choice: 'logical-qubits',
            answer:
              'A distance-7 surface code memory on a 105-qubit processor, comprising 49 data qubits, 48 measure qubits and 4 leakage removal qubits, and a distance-5 surface code on a 72-qubit processor.',
            quotes: [
              'We operate a distance-7 surface code memory comprising 49 data qubits, 48 measure qubits, and 4 additional leakage removal qubits, following the methods in Ref. [17].',
            ],
          },
          {
            question: 4,
            choice: '',
            answer:
              'One distance-7 logical memory qubit with 0.143% ± 0.003% error per cycle and Lambda = 2.14 ± 0.02.',
            quotes: [
              'The logical error rate of our larger quantum memory is suppressed by a factor of Λ = 2.14 ± 0.02 when increasing the code distance by two, culminating in a 101-qubit distance-7 code with 0.143% ± 0.003% error per cycle of error correction.',
            ],
          },
          {
            question: 6,
            choice: 'demonstrated',
            answer: 'Demonstrated experimentally on superconducting processors.',
            quotes: [
              'In this work, we realize surface codes operating below threshold on two superconducting processors.',
            ],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'progress',
        shown:
          'The distance-7 logical qubit lifetime is 291 ± 6 µs versus 119 ± 13 µs for the best constituent physical qubit (median 85 ± 7 µs), a factor of 2.4 ± 0.3 beyond break-even.',
        when: '2024',
        organisation: 'Google Quantum AI',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'The distance-7 logical qubit lifetime is 291 ± 6 µs, exceeding the lifetimes of all the constituent physical qubits (median 85±7 µs, best 119±13 µs) by a factor of 2.4±0.3.',
        ],
        answers: [
          {
            question: 4,
            choice: '',
            answer:
              'A distance-7 logical qubit with lifetime 291 ± 6 µs, 2.4 ± 0.3 times the best physical qubit lifetime.',
            quotes: [
              'The distance-7 logical qubit lifetime is 291 ± 6 µs, exceeding the lifetimes of all the constituent physical qubits (median 85±7 µs, best 119±13 µs) by a factor of 2.4±0.3.',
            ],
          },
        ],
      },
      {
        topic: 'speed',
        side: 'threat',
        direction: 'progress',
        shown:
          'A real-time decoder for the distance-5 surface code reached an average latency of 63 ± 17 µs up to 10^6 cycles with a 1.1 µs cycle time, holding below-threshold performance (Lambda = 2.0 ± 0.1, ε5 = 0.35% ± 0.01%).',
        when: '2024',
        organisation: 'Google Quantum AI',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'We observe that the average latency remains roughly constant at a net average of 63 ± 17 µs independent of the length of the experiment (up to 1.1 seconds), indicating that the decoding problem is being processed in real time.',
          'Our real-time decoder achieves ε5 = 0.35% ± 0.01% and Λ = 2.0 ± 0.1 using a device-data-independent prior.',
        ],
        answers: [
          {
            question: 6,
            choice: 'demonstrated',
            answer: 'Demonstrated on the 72-qubit processor.',
            quotes: [
              'Using our 72-qubit processor as a platform, we demonstrate below-threshold performance alongside this vital module in the fault-tolerant quantum computing stack.',
            ],
          },
          {
            question: 15,
            choice: 'other',
            answer:
              'The real-time decoder is somewhat less accurate than the offline neural network decoder (ε5 = 0.35% vs 0.269%, Lambda 2.0 vs 2.18), and the latency does not yet include feedback into the logical circuit.',
            quotes: [
              'Meanwhile, the neural network decoder achieves ε5 = 0.269% ± 0.008% and Λ = 2.18 ± 0.09 when later decoding offline.',
              'This latency will eventually determine the reaction time of the logical processor when enacting nonClifford gates, but does not yet include feedback into the logical circuit.',
            ],
          },
        ],
      },
      {
        topic: 'stability',
        side: 'threat',
        direction: 'progress',
        shown:
          'Over 16 repeated measurements spanning 15 hours on the 72-qubit processor, the logical performance stayed stable with an average Lambda = 2.18 ± 0.07 and best Lambda = 2.31 ± 0.02, and experiments up to 10^6 cycles did not deteriorate.',
        when: '2024',
        organisation: 'Google Quantum AI',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'We observe an average Λ = 2.18 ± 0.07 (standard deviation) and best Λ = 2.31 ± 0.02 [24] when decoding with the neural network.',
          'These results show that superconducting processors can remain stable over the hours-long timescales required for large scale fault-tolerant algorithms [21].',
        ],
        answers: [
          {
            question: 6,
            choice: 'demonstrated',
            answer: 'Demonstrated by repeated measurements over 15 hours.',
            quotes: [
              'Using our 72qubit processor, we measure logical performance of one distance-5 and four distance-3 codes 16 times over 15 hours, with the results shown in Fig. 2e.',
            ],
          },
        ],
      },
      {
        topic: 'qubit-quality',
        side: 'threat',
        direction: 'progress',
        shown:
          "The 105-qubit processor's qubits have mean operating T1 of 68 µs and T2,CPMG of 89 µs, attributed to improved fabrication, participation ratio engineering and circuit parameter optimization.",
        when: '2024',
        organisation: 'Google Quantum AI',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'The qubits have a mean operating T1 of 68 µs and T2,CPMG of 89 µs, which we attribute to improved fabrication techniques, participation ratio engineering, and circuit parameter optimization.',
        ],
        answers: [],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Repetition codes up to distance-29 show a logical error floor of 10^-10 per cycle, limited by rare correlated error bursts occurring about once an hour (3×10^9 cycles) whose origins are not understood.',
        when: '2024',
        organisation: 'Google Quantum AI',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'To probe the limits of our error-correction performance, we run repetition codes up to distance-29 and find that logical performance is limited by rare correlated error events occurring approximately once every hour, or 3×109 cycles.',
          'We do not yet understand the cause of these events, but mitigating them remains vital to building a fault-tolerant quantum computer.',
        ],
        answers: [
          {
            question: 15,
            choice: 'error-rates',
            answer:
              'Correlated error bursts occurring about once an hour set a logical error floor of 10^-10 that is many orders of magnitude higher than expected and precludes larger fault-tolerant circuits.',
            quotes: [
              'While this logical error per cycle might permit certain fault-tolerant applications [11], it is still many orders of magnitude higher than expected and precludes larger fault-tolerant circuits [12, 21].',
            ],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'progress',
        shown:
          'Repetition codes on the 72-qubit processor reach an error suppression factor Lambda = 8.4 ± 0.1 for distances 5 to 11, with error per cycle suppressed far below 10^-6, past the earlier floor attributed to high-energy impacts and mitigated with gap-engineered Josephson junctions.',
        when: '2024',
        organisation: 'Google Quantum AI',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'Averaging over bit- and phase-flip repetition codes, we obtain an error suppression factor Λ = 8.4 ± 0.1 when fitting logical error per cycle versus code distance between d = 5 and 11, as shown in Fig. 3a.',
          'Notably, the error per cycle is suppressed far below 10−6, breaking past the error floor observed previously.',
        ],
        answers: [],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Extrapolating the surface code results, reaching a 10^-6 logical error rate would need a distance-27 logical qubit using 1457 physical qubits, and real-time decoding becomes harder because syndrome measurements per cycle grow quadratically with code distance.',
        when: 'not stated',
        organisation: 'Google Quantum AI',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Extrapolating the projections in Fig. 1d, achieving a 10−6 error rate would require a distance-27 logical qubit using 1457 physical qubits.',
          'Scaling up will also bring additional challenges in real-time decoding as the syndrome measurements per cycle increase quadratically with code distance.',
        ],
        answers: [
          {
            question: 3,
            choice: '',
            answer:
              'A distance-27 logical qubit would use 1457 physical qubits to reach a 10^-6 error rate.',
            quotes: [
              'Extrapolating the projections in Fig. 1d, achieving a 10−6 error rate would require a distance-27 logical qubit using 1457 physical qubits.',
            ],
          },
          {
            question: 15,
            choice: 'scaling',
            answer:
              'Scaling current processors is resource intensive in practice and increases decoding load quadratically with code distance.',
            quotes: [
              'Although we might in principle achieve low logical error rates by scaling up our current processors, it would be resource intensive in practice.',
            ],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'limitation',
        shown:
          'The error budget shows CZ gate errors (local and correlated) are the largest contributors to 1/Λ and the budget overpredicts Λ by 20%; leakage removal raises Λ by 35% for distance-5; detection probability rises with code size (7.7%, 8.5%, 8.7% for d = 3, 5, 7).',
        when: '2024',
        organisation: 'Google Quantum AI',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Overall, both local and correlated errors from CZ gates are the largest contributors to the error budget.',
          'While activating DQLR does not strongly affect distance-3 performance, it substantially boosts distance-5 performance, resulting in a 35% increase in Λ.',
          'The surface code detection probabilities are pdet = (7.7%, 8.5%, 8.7%) for d = (3, 5, 7).',
        ],
        answers: [
          {
            question: 15,
            choice: 'error-rates',
            answer:
              'Both local and correlated CZ gate errors dominate the error budget, and correlated errors make up an estimated 17% of the budget; improving coherence and calibration is needed to reduce logical error further.',
            quotes: [
              'Correlated errors make up an estimated 17% of the budget, and while not a dominant contributor, we expect their importance to increase as error rates decrease.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Reducing physical error rates by a factor of two would improve distance-27 logical performance by four orders of magnitude, and the authors expect overheads to shrink with advances in codes and decoding.',
        when: 'not stated',
        organisation: 'Google Quantum AI',
        status: 'forecast',
        claimSource: 'own work',
        quotes: [
          'For example, reducing physical error rates by a factor of two would improve the distance-27 logical performance by four orders of magnitude, well into algorithmically-relevant error rates [11, 12].',
        ],
        answers: [],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 1,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 1,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 2,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 3,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 4,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'ref-kim-ecdlp',
    summary:
      "The paper presents optimized quantum circuits (in-place affine and out-of-place projective point addition, QCSA-based Montgomery multiplication, low-depth inversion) for Shor's algorithm on prime-field elliptic curves, trading more qubits for lower depth and gate count. It derives logical resource estimates for P-192 to P-521 and Ed25519 and fault-tolerant estimates, e.g. P-224 broken in 1.4 minutes with about 107 million physical qubits (surface codes) or 14.3 hours with about 670000 physical qubits (QLDPC codes).",
    date: 'not stated',
    topics: ['error-correction', 'algorithms', 'scalability', 'speed'],
    findings: [
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Optimized quantum point addition circuits improve the qubit count – T-depth product by 58%–82% and the qubit count – full depth product by 43%–87% over Roetteler et al. and Häner et al., and cut total gate count by 61%–93%.',
        when: 'not stated',
        organisation:
          'Kim et al. (Hansung University, NTU Singapore, NIT Warangal, Lund University)',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'This significantly reduces the circuit depth and achieves about 58%–82% improvement in the qubit count – T -depth product and 43%–87% improvement in the qubit count – full depth product over previous works, including those of M. Roetteler et al. (Asiacrypt 2017) and T. Häner et al. (PQCrypto 2020).',
          'Further, we reduce the total gate count by 61%–93%.',
        ],
        answers: [
          {
            question: 1,
            choice: 'algorithm-run',
            answer:
              "New quantum point addition circuits, in-place (affine) and out-of-place (projective), for Shor's algorithm on elliptic curves.",
            quotes: [
              'This paper improves quantum circuits for realizing Shor’s algorithm on elliptic curves.',
            ],
          },
          {
            question: 6,
            choice: 'simulated',
            answer:
              'Circuits implemented and validated with a classical simulator in ProjectQ and resources counted; no hardware run.',
            quotes: [
              'Our quantum circuits up to point addition are implemented and validated using the quantum programming framework ProjectQ [SHT18] with the ClassicalSimulator, and the required quantum resources are estimated using the ResourceCounter.',
            ],
          },
          {
            question: 7,
            choice: 'elliptic-curve',
            answer:
              "Shor's algorithm against prime-field elliptic curve cryptography (ECDLP) for P-192 to P-521 and Ed25519.",
            quotes: [
              'Based on these circuits, we construct Shor’s algorithm and evaluate the post-quantum security of elliptic curve cryptography.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'The out-of-place point addition in Jacobian-affine mixed coordinates needs 11 multiplications, the fewest among quantum projective-coordinate implementations, versus a previous minimum of 12 at algorithm level (34 in the implementation of [CFS26]).',
        when: 'not stated',
        organisation: 'Kim et al.',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'To the best of our knowledge, this method uses the fewest multiplications among quantum implementations in projective coordinates, requiring 11 multiplications, whereas the previous minimum was 12 [CFS26].',
          'Note that the 12 multiplications refer to the algorithm level, whereas 34 multiplications are used in their implementation (see [CFS26, Section 2.2]).',
        ],
        answers: [
          {
            question: 1,
            choice: 'algorithm-run',
            answer:
              'An out-of-place quantum point addition in Jacobian-affine mixed coordinates requiring 11 multiplications and no inversion.',
            quotes: [
              'The out-of-place point addition targets projective coordinates, requires 11 multiplications, and no division, but inherently produces garbage qubits.',
            ],
          },
          {
            question: 7,
            choice: 'elliptic-curve',
            answer: 'Elliptic curve discrete logarithm on Weierstrass prime curves.',
            quotes: [
              'The security of ECC relies on the computational hardness of the elliptic curve discrete logarithm problem (ECDLP).',
            ],
          },
          {
            question: 9,
            choice: '',
            answer: 'Reduces the multiplication count from the previous minimum of 12 to 11.',
            quotes: [
              'To the best of our knowledge, this method uses the fewest multiplications among quantum implementations in projective coordinates, requiring 11 multiplications, whereas the previous minimum was 12 [CFS26].',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'QCSA-based Montgomery multiplication improves qubit count – T-depth and qubit count – full depth products by roughly 62%–85% and 60%–93% over the depth-optimized version of Häner et al., at higher qubit count.',
        when: 'not stated',
        organisation: 'Kim et al.',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'In this trade-off, our multiplication provides performance improvements of approximately 62%–85% and 60%–93% in terms of the qubit count – T -depth (T D-M ) and qubit count – full depth products (F D-M ), respectively, compared to the depth-optimized version in [HJN+ 20], as shown in Table 1.',
          'We achieve low circuit depth and gate count, but this comes with a higher qubit count.',
        ],
        answers: [
          {
            question: 1,
            choice: 'algorithm-run',
            answer:
              'Depth- and qubit-optimized word-level Montgomery multiplication using a Quantum Carry-Save Adder.',
            quotes: [
              'We present depth- and qubit-optimized modular multiplications (Section 3.2) based on the Montgomery algorithm.',
            ],
          },
          {
            question: 9,
            choice: '',
            answer:
              'About 62%–85% improvement in T D-M and 60%–93% in F D-M versus the depth-optimized version of Häner et al.',
            quotes: [
              'In this trade-off, our multiplication provides performance improvements of approximately 62%–85% and 60%–93% in terms of the qubit count – T -depth (T D-M ) and qubit count – full depth products (F D-M ), respectively, compared to the depth-optimized version in [HJN+ 20], as shown in Table 1.',
            ],
          },
          {
            question: 15,
            choice: 'scaling',
            answer: 'The lower depth and gate count come with a higher qubit count.',
            quotes: [
              'We achieve low circuit depth and gate count, but this comes with a higher qubit count.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'The quantum division circuit improves the qubit count – T-depth product by 58%–60% and the qubit count – full depth product by 35%–40% over the depth-optimized division of Häner et al.',
        when: 'not stated',
        organisation: 'Kim et al.',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'In terms of the products of T -depth and qubit count (T D-M ) and full depth and qubit count (F D-M ), our division achieves improvements of 58%–60% and 35%–40%, respectively.',
        ],
        answers: [
          {
            question: 1,
            choice: 'algorithm-run',
            answer:
              'A quantum modular division circuit built on binary-EEA inversion with unconditional rounds and postponed modular reduction.',
            quotes: [
              'We develop a quantum inversion circuit (Section 3.3) based on the binary Extended Euclidean Algorithm (EEA).',
            ],
          },
          {
            question: 9,
            choice: '',
            answer:
              '58%–60% better T D-M and 35%–40% better F D-M versus the depth-optimized division in [HJN+ 20].',
            quotes: [
              'In terms of the products of T -depth and qubit count (T D-M ) and full depth and qubit count (F D-M ), our division achieves improvements of 58%–60% and 35%–40%, respectively.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          "For Shor's algorithm on prime curves with windowing, the maximum full depth is 2^28.9 for P-521 (below NIST MAXDEPTH 2^40) and the maximum G-FD cost is 2^65.6, far below the NIST level 1 requirement of 2^157.",
        when: 'not stated',
        organisation: 'Kim et al.',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Under the MAXDEPTH constraint proposed by NIST, which limits the maximum circuit depth to 240 , the maximum depth in our work is 228.9 for the P-521 curve.',
          'For the total gate count and full depth product, a metric defined by NIST for evaluating quantum attack resistance, the maximum complexity for the same curve is 265.6 , far below the post-quantum security level 1 requirement of 2157 .',
        ],
        answers: [
          {
            question: 7,
            choice: 'elliptic-curve',
            answer:
              "Prime-field elliptic curves (P-192 through P-521 and Ed25519) under Shor's algorithm.",
            quotes: [
              'Unsurprisingly, ECC does not satisfy NIST post-quantum security [NIS22, pp. 15–17] under our analysis (see Table 8) and can be attacked with significantly lower depth than the NIST MAXDEPTH [NIS22, p. 17].',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'progress',
        shown:
          'Fault-tolerant surface-code estimates: ECC-224 (comparable to RSA-2048 in classical security) can be broken in 1.4 minutes with 106,904,493 physical qubits (out-of-place) or 18.1 minutes with 9,976,657 physical qubits (in-place), at 1 µs code cycle time.',
        when: 'not stated',
        organisation: 'Kim et al.',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'With a code cycle time of 1 µs, breaking ECC-224 with Shor’s algorithm requires ≈ 18.1 minutes (in-place, 9976657 physical qubits) or ≈ 1.4 minutes (out-of-place, 106904493 physical qubits).',
          'As one of our results, the P-224 curve (comparable to RSA-2048 in classical security) can be broken in 1.4 minutes using about 107 million physical qubits, or in 14.3 hours using about 670000 physical qubits.',
        ],
        answers: [
          {
            question: 3,
            choice: '',
            answer:
              'About 9,976,657 physical qubits (in-place) or 106,904,493 (out-of-place) for ECC-224 under surface codes.',
            quotes: [
              'With a code cycle time of 1 µs, breaking ECC-224 with Shor’s algorithm requires ≈ 18.1 minutes (in-place, 9976657 physical qubits) or ≈ 1.4 minutes (out-of-place, 106904493 physical qubits).',
            ],
          },
          {
            question: 6,
            choice: 'simulated',
            answer: 'A resource estimate of fault-tolerant cost, not a built machine.',
            quotes: [
              'Beyond these logical analyses, we estimate the fault-tolerant costs (i.e., at the level of physical resources) for breaking elliptic curve cryptography.',
            ],
          },
          {
            question: 7,
            choice: 'elliptic-curve',
            answer:
              'P-224 elliptic curve cryptography, described as comparable to RSA-2048 in classical security.',
            quotes: [
              'As one of our results, the P-224 curve (comparable to RSA-2048 in classical security) can be broken in 1.4 minutes using about 107 million physical qubits, or in 14.3 hours using about 670000 physical qubits.',
            ],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'progress',
        shown:
          'Using QLDPC codes (Pinnacle-style model), ECC-224 in-place needs 671,274 physical qubits and about 14.3 hours expected runtime at 1 µs code cycle time, without parallelization.',
        when: 'not stated',
        organisation: 'Kim et al.',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Under this error-correction model, our circuit is estimated to require 671274 physical qubits.',
          'For ECC-224 in-place, pS ≈ 0.98, giving texp ≈ 14.3 hours.',
        ],
        answers: [
          {
            question: 3,
            choice: '',
            answer: '671,274 physical qubits for ECC-224 in-place under the QLDPC resource model.',
            quotes: [
              'Under this error-correction model, our circuit is estimated to require 671274 physical qubits.',
            ],
          },
          {
            question: 6,
            choice: 'simulated',
            answer: 'A resource estimate using the model of [WBC+ 26].',
            quotes: [
              'To estimate the physical cost using QLDPC codes [WSC25], we follow the resource model in [WBC+ 26].',
            ],
          },
          {
            question: 8,
            choice: '',
            answer:
              'About 14.3 hours expected runtime with 671,274 physical qubits at 1 µs cycle time, one-shot success probability about 0.98.',
            quotes: ['For ECC-224 in-place, pS ≈ 0.98, giving texp ≈ 14.3 hours.'],
          },
          {
            question: 15,
            choice: 'other',
            answer:
              'The QLDPC estimate is a baseline without parallelization, and runtime scales with T count rather than T-depth, so the depth optimization is not fully reflected.',
            quotes: [
              'In this context, although our circuits are mainly optimized from the T -depth perspective, this advantage is not fully reflected in our QLDPC estimates.',
            ],
          },
        ],
      },
      {
        topic: 'speed',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Only the out-of-place implementation under surface codes with a 1 µs cycle time qualifies as a fast adversary (within a ~10-minute Bitcoin confirmation window) and needs a very large number of physical qubits; other configurations take days to years.',
        when: 'not stated',
        organisation: 'Kim et al.',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'To our knowledge, only our out-of-place implementation under the surface code (with a 1 µs cycle time) qualifies as a fast adversary, though at the cost of a large number of physical qubits (see Table 6).',
          'The remaining configurations, with runtimes ranging from days to years, correspond to slow adversaries that target vulnerable P2PK outputs and reused addresses.',
        ],
        answers: [
          {
            question: 6,
            choice: 'assessment',
            answer: 'A judgement about attacker models based on estimated runtimes.',
            quotes: [
              'The remaining configurations, with runtimes ranging from days to years, correspond to slow adversaries that target vulnerable P2PK outputs and reused addresses.',
            ],
          },
          {
            question: 15,
            choice: 'scaling',
            answer:
              'Fast attacks need a very large number of physical qubits; most configurations take days to years.',
            quotes: [
              'To our knowledge, only our out-of-place implementation under the surface code (with a 1 µs cycle time) qualifies as a fast adversary, though at the cost of a large number of physical qubits (see Table 6).',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'limitation',
        shown:
          'The depth-optimized circuits use far more logical qubits than the qubit-optimized ones, e.g. 129,050 logical qubits for out-of-place P-256 versus 7,454 for in-place, and far more than the 1,200–1,450 logical qubits reported by Babbush et al. for secp256k1.',
        when: 'not stated',
        organisation: 'Kim et al.',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'We reduce the gate count and circuit depth required to break elliptic curves, at the cost of a much higher number of qubits.',
          'For the comparable 256-bit curve (P-256), we require either 7454 logical qubits and 1.39 billion Toffoli gates, or 129050 logical qubits and 490 million Toffoli gates (see Table 9).',
        ],
        answers: [
          {
            question: 3,
            choice: '',
            answer:
              'Logical (not physical) qubit counts for P-256: 7454 in-place or 129050 out-of-place.',
            quotes: [
              'For the comparable 256-bit curve (P-256), we require either 7454 logical qubits and 1.39 billion Toffoli gates, or 129050 logical qubits and 490 million Toffoli gates (see Table 9).',
            ],
          },
          {
            question: 15,
            choice: 'scaling',
            answer:
              'The depth reduction requires a much higher qubit count; for P-256, 129050 logical qubits versus 1200–1450 reported by Babbush et al.',
            quotes: [
              'Their results are better than ours in terms of qubit count and Toffoli gate count.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Babbush et al. report that secp256k1 can be broken with either 1200 logical qubits and 90 million Toffoli gates, or 1450 logical qubits and 70 million Toffoli gates; circuit details are withheld for responsible disclosure and depth is not reported.',
        when: '2026',
        organisation: 'Babbush et al.',
        status: 'assessment',
        claimSource: 'relayed from Babbush et al. [BZG+ 26]',
        quotes: [
          'Very recently, Babbush et al. [BZG+ 26] presented an advanced quantum attack on the elliptic curve secp256k1 [Bro10], which is used in blockchain systems, using a small number of qubits and Toffoli gates (while circuit depth is not reported).',
          'Very recently, [BZG+ 26] reported that the 256-bit curve secp256k1 can be broken using either 1200 logical qubits and 90 million Toffoli gates, or 1450 logical qubits and 70 million Toffoli gates.',
        ],
        answers: [
          {
            question: 7,
            choice: 'elliptic-curve',
            answer: 'The secp256k1 elliptic curve used in blockchain systems.',
            quotes: [
              'Very recently, Babbush et al. [BZG+ 26] presented an advanced quantum attack on the elliptic curve secp256k1 [Bro10], which is used in blockchain systems, using a small number of qubits and Toffoli gates (while circuit depth is not reported).',
            ],
          },
          {
            question: 8,
            choice: '',
            answer:
              '1200 logical qubits with 90 million Toffoli gates, or 1450 logical qubits with 70 million Toffoli gates.',
            quotes: [
              'Very recently, [BZG+ 26] reported that the 256-bit curve secp256k1 can be broken using either 1200 logical qubits and 90 million Toffoli gates, or 1450 logical qubits and 70 million Toffoli gates.',
            ],
          },
          {
            question: 17,
            choice: 'other',
            answer: 'Babbush et al.',
            quotes: [
              'Very recently, Babbush et al. [BZG+ 26] presented an advanced quantum attack on the elliptic curve secp256k1 [Bro10], which is used in blockchain systems, using a small number of qubits and Toffoli gates (while circuit depth is not reported).',
            ],
          },
        ],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 4,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 3,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 4,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 5,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 2,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 3,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 4,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 1,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'ref-litinski-toffoli',
    summary:
      "The paper estimates the fault-tolerant resources needed to compute 256-bit elliptic curve private keys with Shor's algorithm, comparing a baseline 2D-local surface-code architecture with an active-volume architecture that has logarithmic non-local connections. It also introduces architecture-independent algorithmic modifications that cut the Toffoli count per key by up to a factor of 5, for superconducting, trapped-ion and photonic hardware.",
    date: '2023-06-14',
    topics: ['algorithms', 'scalability', 'speed', 'cost', 'timeline'],
    findings: [
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Three algorithmic modifications (reusing the stored state for multiple keys, classically brute-forcing 48 of 256 key bits, and sharing one modular inversion across parallel instances) reduce the Toffoli count per key by up to a factor of 5, to (44 + 65/k) million Toffolis per key with k parallel instances.',
        when: '2023-06',
        organisation: 'PsiQuantum',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'We also find simple architectureindependent algorithmic modifications that reduce the Toffoli count per key by up to a factor of 5.',
          'With k instances running in parallel, the Toffoli count per key is (44 + 65/k) million, and the active volume per key is (2.8 + 3.8/k) billion blocks.',
        ],
        answers: [
          {
            question: 6,
            choice: 'simulated',
            answer: 'A resource estimate (numerical study), not a hardware demonstration.',
            quotes: ['Resource estimates. Our findings are summarized in Fig. 1.'],
          },
          {
            question: 7,
            choice: 'elliptic-curve',
            answer:
              "256-bit elliptic curve cryptography keys, attacked with Shor's algorithm for elliptic curve discrete logarithms.",
            quotes: [
              "We use Shor's algorithm for the computation of elliptic curve private keys as a case study for resource estimates in the silicon-photonicsinspired active-volume architecture.",
            ],
          },
          {
            question: 8,
            choice: '',
            answer:
              'Asymptotically the cost per key approaches 44 million Toffoli gates and 2.8 billion logical blocks of active volume.',
            quotes: [
              'Asymptotically, the cost per key approaches 44 million Toffoli gates and 2.8 billion logical blocks of active volume for large quantum computers.',
            ],
          },
          {
            question: 9,
            choice: '',
            answer: 'The modifications reduce the Toffoli count per key by up to a factor of 5.',
            quotes: [
              'We also find simple architectureindependent algorithmic modifications that reduce the Toffoli count per key by up to a factor of 5.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Non-local connections in an active-volume architecture reduce the cost per key by a factor of 300-700 compared with a strictly 2D-local baseline architecture.',
        when: '2023-06',
        organisation: 'PsiQuantum',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'We find that the nonlocal connections reduce the cost per key by a factor of 300-700 depending on the operating regime.',
          'When generating one key at a time, the active volume architecture features an over 300 times lower cost per key.',
        ],
        answers: [
          {
            question: 9,
            choice: '',
            answer:
              'The cost per key is 300-700 times lower than in a baseline 2D-local architecture, depending on the operating regime.',
            quotes: [
              'We find that the nonlocal connections reduce the cost per key by a factor of 300-700 depending on the operating regime.',
            ],
          },
        ],
      },
      {
        topic: 'speed',
        side: 'threat',
        direction: 'progress',
        shown:
          'At 10% threshold with a 10-µs code cycle, an active-volume device of 6000 modules with 1152 physical qubits each generates one 256-bit key every 9.7 minutes, versus one key every 38 hours for a strict 2D-local device.',
        when: '2023-06',
        organisation: 'PsiQuantum',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'At 10% threshold, assuming a 10-µs code cycle and non-local connections, one key can be generated every 10 minutes using 6000 modules with 1152 physical qubits each.',
          'By contrast, a device with strict 2D-local connectivity requires more qubits and produces one key every 38 hours.',
          'With a 10-µs code cycle, a device with 6000 logical qubit modules can generate one key every 9.7 minutes.',
        ],
        answers: [
          {
            question: 3,
            choice: '',
            answer: '6000 modules with 1152 physical qubits each.',
            quotes: [
              'At 10% threshold, assuming a 10-µs code cycle and non-local connections, one key can be generated every 10 minutes using 6000 modules with 1152 physical qubits each.',
            ],
          },
          {
            question: 6,
            choice: 'simulated',
            answer: 'A resource estimate for a hypothetical device, not a built machine.',
            quotes: [
              'We perform resource estimates for different hardware platforms, namely superconducting qubits, trapped ions, and photonic fusion-based quantum computers (FBQC) [20].',
            ],
          },
          {
            question: 7,
            choice: 'elliptic-curve',
            answer: '256-bit elliptic curve keys.',
            quotes: [
              'What size does a quantum computer need to be to break 256-bit ECC keys, and how much time does it take per key?',
            ],
          },
          {
            question: 8,
            choice: '',
            answer:
              '6000 modules of 1152 physical qubits each generate one key every 9.7 minutes with a 10-µs code cycle and 10% threshold.',
            quotes: [
              'With a 10-µs code cycle, a device with 6000 logical qubit modules can generate one key every 9.7 minutes.',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'progress',
        shown:
          'A baseline architecture with 6000 logical qubits needs 9.4 million physical qubits and a distance of d=28 and takes 160 days per key at 1 ms code cycle, whereas the active-volume architecture reduces the distance to d=24, giving a 27% smaller footprint and a 240-fold speedup.',
        when: '2023-06',
        organisation: 'PsiQuantum',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Therefore, both require 9.4 million physical qubits.',
          'The source of the footprint reduction is a distance reduction from d = 28 to d = 24 due to the reduced volume of the computation.',
          'Executing 3000 blocks per logical cycle, the device generates one key every 58 seconds (superconducting qubits) or 16 hours (trapped ions), which is 240 times faster with a 27% smaller footprint compared to the baseline estimate.',
        ],
        answers: [
          {
            question: 3,
            choice: '',
            answer:
              'The baseline device needs 9.4 million physical qubits for 6000 logical qubits.',
            quotes: ['Therefore, both require 9.4 million physical qubits.'],
          },
          {
            question: 6,
            choice: 'simulated',
            answer: 'A resource estimate, not a demonstrated machine.',
            quotes: ['Resource estimates. Our findings are summarized in Fig. 1.'],
          },
        ],
      },
      {
        topic: 'timeline',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Under a baseline architecture with 1 ms code cycle (trapped ions) a 256-bit key takes 160 days, and with a conventional 10 µs reaction time some configurations are reaction-limited to 36 minutes per key (single instance) or 5 minutes per key (four parallel instances).',
        when: '2023-06',
        organisation: 'PsiQuantum',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'With a 1 ms code cycle, trapped ions generate one key every 160 days.',
          'In this case, the algorithm generating one key at a time would be naively reaction limited at 36 minutes per key, whereas the algorithm generating four keys in parallel would be reaction limited at 5 minutes per key (or 20 minutes for groups of four keys).',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'Key generation cannot be faster than the reaction depth times the reaction time, which is a problem for short code cycles such as superconducting qubits or photonic devices with short delay lines.',
            quotes: [
              'The reaction limit is particularly important for superconducting qubits with short code cycles or high-footprint photonic devices with short delay lines.',
            ],
          },
        ],
      },
      {
        topic: 'cost',
        side: 'threat',
        direction: 'limitation',
        shown:
          'The estimates assume a physical error rate at 10% of the surface-code threshold; a more conservative 50% could double the code distance, doubling computation time and quadrupling the device footprint.',
        when: '2023-06',
        organisation: 'PsiQuantum',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'A more conservative assumption closer to 50% of the threshold could lead to a doubling of the code distance, resulting in a twofold increase in the computational time and a fourfold increase in the device footprint.',
        ],
        answers: [
          {
            question: 15,
            choice: 'error-rates',
            answer:
              'A physical error rate closer to 50% of threshold would double the code distance, giving a twofold increase in computational time and a fourfold increase in footprint.',
            quotes: [
              'A more conservative assumption closer to 50% of the threshold could lead to a doubling of the code distance, resulting in a twofold increase in the computational time and a fourfold increase in the device footprint.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Doubling the key size gives a twofold increase in footprint and an eightfold increase in Toffoli count, active volume and time per key, and 2048-bit RSA keys are expected to be over an order of magnitude more expensive than 256-bit ECC keys.',
        when: '2023-06',
        organisation: 'PsiQuantum',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Still, one can expect the generation of 2048-bit RSA keys to be over an order of magnitude more expensive than 256-bit ECC keys.',
          'While larger key sizes may benefit from a more careful balancing of window sizes, the rough behavior is that doubling the key size results in a twofold increase in footprint and an eightfold increase in Toffoli count and active volume (and time per key) due to the cubic scaling in key size.',
        ],
        answers: [
          {
            question: 7,
            choice: 'rsa',
            answer:
              '256-bit ECC and 2048-bit RSA are compared, with RSA expected to be over an order of magnitude more expensive.',
            quotes: [
              'Compared to the active-volume estimate for 2048-bit RSA keys in Ref. [19], the active volume per 256-bit ECC key is lower by a factor of 100-300.',
            ],
          },
          {
            question: 15,
            choice: 'scaling',
            answer:
              'Cost scales cubically with key size: doubling the key size gives a twofold footprint increase and an eightfold increase in Toffoli count and time per key.',
            quotes: [
              'While larger key sizes may benefit from a more careful balancing of window sizes, the rough behavior is that doubling the key size results in a twofold increase in footprint and an eightfold increase in Toffoli count and active volume (and time per key) due to the cubic scaling in key size.',
            ],
          },
        ],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 2,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 3,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 3,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 2,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 2,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 3,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'ref-quantinuum-helios',
    summary:
      'The paper reports Quantinuum Helios, a 98-qubit trapped-ion QCCD processor using 137Ba+ qubits, a four-way junction and a real-time compilation runtime, and benchmarks its component and system-level performance. It reports average infidelities of 2.5(1)e-5 (1Q), 7.9(2)e-4 (2Q) and 4.8(6)e-4 (SPAM) and a random circuit sampling demonstration beyond classical simulation, while noting a gap between measured and predicted 2Q error.',
    date: '2025-11-07',
    topics: [
      'error-correction',
      'algorithms',
      'scalability',
      'qubit-quality',
      'speed',
      'stability',
      'availability',
    ],
    findings: [
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'progress',
        shown:
          'Helios is a 98-qubit trapped-ion QCCD processor with all-to-all connectivity via a rotatable ion storage ring and a four-way X junction, up from 6 qubits in the first QCCD computer five years earlier.',
        when: '2025',
        organisation: 'Quantinuum',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'We report on Quantinuum Helios, a 98-qubit trapped-ion quantum processor based on the quantum charge-coupled device (QCCD) architecture.',
          'Indeed, as we show in this work, trapped-ion QPUs are roughly scaling in qubit number as fast or faster than solid state technologies, with the first QCCD computer demonstrated five years ago with 6 qubits [9], to now using 98 qubits.',
        ],
        answers: [
          {
            question: 1,
            choice: 'processor',
            answer:
              'A 98-qubit trapped-ion QCCD quantum processor with 137Ba+ hyperfine qubits and all-to-all connectivity through a junction and ion storage ring.',
            quotes: [
              'We report on Quantinuum Helios, a 98-qubit trapped-ion quantum processor based on the quantum charge-coupled device (QCCD) architecture.',
              'Helios features 137 Ba+ hyperfine qubits, all-to-all connectivity enabled by a rotatable ion storage ring connecting two quantum operation regions by a junction, speed improvements from parallelized operations, and a new software stack with real-time compilation of dynamic programs.',
            ],
          },
          {
            question: 2,
            choice: 'trapped-ion',
            answer: 'Trapped-ion, using 137Ba+ hyperfine qubits with 171Yb+ coolant ions.',
            quotes: [
              'Helios features 137 Ba+ hyperfine qubits, all-to-all connectivity enabled by a rotatable ion storage ring connecting two quantum operation regions by a junction, speed improvements from parallelized operations, and a new software stack with real-time compilation of dynamic programs.',
            ],
          },
          {
            question: 3,
            choice: '',
            answer: '98 physical qubits; the first QCCD computer five years earlier had 6.',
            quotes: [
              'We report on Quantinuum Helios, a 98-qubit trapped-ion quantum processor based on the quantum charge-coupled device (QCCD) architecture.',
              'Indeed, as we show in this work, trapped-ion QPUs are roughly scaling in qubit number as fast or faster than solid state technologies, with the first QCCD computer demonstrated five years ago with 6 qubits [9], to now using 98 qubits.',
            ],
          },
          {
            question: 6,
            choice: 'demonstrated',
            answer: 'Demonstrated and benchmarked on the device.',
            quotes: [
              'These component infidelities are predictive of system-level performance in both random Clifford circuits and random circuit sampling, the latter demonstrating that Helios operates well beyond the reach of classical simulation and establishes a new frontier of fidelity and complexity for quantum computers.',
            ],
          },
          {
            question: 17,
            choice: 'vendor-own-system',
            answer: 'Quantinuum.',
            quotes: [
              'We report on Quantinuum Helios, a 98-qubit trapped-ion quantum processor based on the quantum charge-coupled device (QCCD) architecture.',
            ],
          },
        ],
      },
      {
        topic: 'qubit-quality',
        side: 'threat',
        direction: 'progress',
        shown:
          'Zone-averaged infidelities of 2.5(1)e-5 for single-qubit gates, 7.9(2)e-4 for two-qubit gates (8.1(2)e-4 by cycle benchmarking) and 4.8(6)e-4 for SPAM.',
        when: '2025',
        organisation: 'Quantinuum',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'Averaged over all operational zones in the system, we achieve average infidelities of 2.5(1) × 10−5 for single-qubit gates, 7.9(2) × 10−4 for two-qubit gates, and 4.8(6) × 10−4 for state preparation and measurement, none of which are fundamentally limited and likely able to be improved.',
        ],
        answers: [
          {
            question: 2,
            choice: 'trapped-ion',
            answer: 'Trapped-ion 137Ba+ hyperfine qubits.',
            quotes: [
              'Helios features 137 Ba+ hyperfine qubits, all-to-all connectivity enabled by a rotatable ion storage ring connecting two quantum operation regions by a junction, speed improvements from parallelized operations, and a new software stack with real-time compilation of dynamic programs.',
            ],
          },
          {
            question: 5,
            choice: '',
            answer:
              'Average infidelities of 2.5(1)e-5 for single-qubit gates, 7.9(2)e-4 for two-qubit gates (2QRB; 8.1(2)e-4 by CB) and 4.8(6)e-4 for SPAM.',
            quotes: [
              'Averaged over all operational zones in the system, we achieve average infidelities of 2.5(1) × 10−5 for single-qubit gates, 7.9(2) × 10−4 for two-qubit gates, and 4.8(6) × 10−4 for state preparation and measurement, none of which are fundamentally limited and likely able to be improved.',
              'We find the zone-averaged infidelity is 8.1(2)×10−4 , which includes a leakage rate of 1.14(4) × 10−4 , and is dominated by IZ and ZI errors.',
            ],
          },
        ],
      },
      {
        topic: 'qubit-quality',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Measured 2Q error of 7.9(2)e-4 exceeds the predicted error budget of 3.5(4)e-4; leakage contributes 2.4(1)e-4 per 2Q gate in 2QRB.',
        when: '2025',
        organisation: 'Quantinuum',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'Our measured value of 7.9(2) × 10−4 can be compared to a total expected error per 2Q gate of 3.5(4) × 10−4 , which we predict from an error budget consisting of spontaneous emission errors, memory error, and 1Q pulse errors plus other characterized experimental sources of noise such as laser phase and intensity noise, thermal motion of the ions, and imprecise calibrations.',
          'The discrepancy of the measured 2Q error with predicted value could be explained by a number of factors including higher leakage error in the operational zones due to finite extinction of the resonant detection beams present, non-thermal motional distributions, crosstalk, or other unaccounted for effects.',
        ],
        answers: [
          {
            question: 15,
            choice: 'error-rates',
            answer:
              'The measured 2Q error is about twice the predicted error budget, and the discrepancy is not fully explained.',
            quotes: [
              'Our measured value of 7.9(2) × 10−4 can be compared to a total expected error per 2Q gate of 3.5(4) × 10−4 , which we predict from an error budget consisting of spontaneous emission errors, memory error, and 1Q pulse errors plus other characterized experimental sources of noise such as laser phase and intensity noise, thermal motion of the ions, and imprecise calibrations.',
              'The discrepancy of the measured 2Q error with predicted value could be explained by a number of factors including higher leakage error in the operational zones due to finite extinction of the resonant detection beams present, non-thermal motional distributions, crosstalk, or other unaccounted for effects.',
            ],
          },
        ],
      },
      {
        topic: 'speed',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Average depth-1 time of 55 ms per layer for random pairing plus 1Q and 2Q gates on 98 qubits, dominated by transport and cooling; a 2Q gate itself takes about 70 µs, ground-state cooling about 3 ms, and ring rotation takes 18.2 ms of transport per layer.',
        when: '2025',
        organisation: 'Quantinuum',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'We estimate the average depth-1 time by measuring the duration of the depth-10 program and dividing it by the number of layers to average any fortunate sort cases, resulting in an average of 55 ms per layer.',
          'The 2Q gate operation itself requires approximately ∼70 µs to execute.',
          'In this configuration, we perform sideband cooling sequences to achieve ground state cooling times of approximately 3 ms [9].',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer:
              'Clock speed is stated as a scaling challenge for the QCCD platform; transport and cooling dominate the 55 ms layer time, with ring rotations the largest transport contributor.',
            quotes: [
              'Beyond these performance improvements, increasing clock speed is one scaling challenge for the QCCD platform.',
              'For the fully dense random program, Fig. A2 shows a breakdown of the transport operation times per layer. Ring rotations dominate, while global shifts are the second-largest contributor.',
            ],
          },
        ],
      },
      {
        topic: 'stability',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Transport idle memory error has a linear rate of 5(1)e-4 and quadratic parameter of 7(2)e-5, with leakage growing linearly at 4.0(2)e-4 per depth-1 transport operation and accounting for nearly all linear memory error.',
        when: '2025',
        organisation: 'Quantinuum',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'From the fit to the data, we infer a linear memory error rate of 5(1) × 10−4 and a quadratic memory error parameter of 7(2) × 10−5 .',
          'We find that the leakage error scales linearly with the number of transport operations, with a rate of 4.0(2) × 10−4 and accounts for nearly all of the linear memory error.',
        ],
        answers: [
          {
            question: 15,
            choice: 'error-rates',
            answer:
              'Qubits idling during ion transport and cooling incur memory errors from magnetic field inhomogeneities; leakage accounts for nearly all the linear memory error.',
            quotes: [
              'Qubits idle during ion transport and cooling and incur memory errors due to spatiotemporal magnetic field inhomogeneities, with their impact being heavily dependent on the circuit structure and its specific transport schedule.',
              'We find that the leakage error scales linearly with the number of transport operations, with a rate of 4.0(2) × 10−4 and accounts for nearly all of the linear memory error.',
            ],
          },
        ],
      },
      {
        topic: 'qubit-quality',
        side: 'threat',
        direction: 'limitation',
        shown:
          'Mid-circuit measurement and reset causes crosstalk on spectators, with local (laser-adjacent) average infidelity 2.1(1)e-4 per MCMR versus global 4.8(1)e-5 across all 97 spectators.',
        when: '2025',
        organisation: 'Quantinuum',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'We distinguish between local (three ions that are laser-adjacent) and global (all 97 spectators) crosstalk, reporting per MCMR average crosstalk infidelities 2.1(1) × 10−4 and 4.8(1) × 10−5 , respectively.',
        ],
        answers: [
          {
            question: 15,
            choice: 'error-rates',
            answer:
              'MCMR crosstalk errors are much larger for ions adjacent to the 493 nm lasers; protected measurement mitigates it for full batches.',
            quotes: [
              'It is clear that ions sitting adjacent to the 493 nm lasers applied to the target ion (in the same zone or neighboring zone above/below as shown in Fig. 2e) have much larger crosstalk errors.',
              'We distinguish between local (three ions that are laser-adjacent) and global (all 97 spectators) crosstalk, reporting per MCMR average crosstalk infidelities 2.1(1) × 10−4 and 4.8(1) × 10−5 , respectively.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Mirror-benchmarked random circuit sampling on 98 qubits yields an effective 2Q error of 2.00(6)e-3, and the authors state the classical sampling cost is vastly beyond existing supercomputers.',
        when: '2025',
        organisation: 'Quantinuum',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'From the fit, we estimate pspam = 5.3(51) × 10−4 and ϵeff,2Q = 2.00(6) × 10−3 .',
          'However, we do not expect such improvements to change the overall conclusion that Helios can produce states at high global fidelity for which the (classical) sampling cost is vastly beyond the capabilities of existing supercomputers.',
        ],
        answers: [
          {
            question: 1,
            choice: 'algorithm-run',
            answer:
              'Random circuit sampling on 98 qubits with fidelity estimated by mirror benchmarking.',
            quotes: [
              'Leveraging the arbitrary connectivity of the Helios quantum computer, we consider RCS with circuit geometries constructed from colorings of random-regular graphs [3]: A layer depth-l random circuit is constructed by interleaving l layers of 2Q RZZ (π/2) gates (each layer containing N/2 2Q gates) with l + 1 layers of Haarrandom 1Q gates (each layer containing N 1Q gates).',
            ],
          },
          {
            question: 6,
            choice: 'demonstrated',
            answer:
              'Demonstrated, with fidelity inferred via mirror circuits rather than cross-entropy benchmarking because exact simulation is infeasible.',
            quotes: [
              'While the fidelity of such circuits can in principle be inferred by running them and performing cross-entropy benchmarking [73], evaluating the cross-entropy requires exact simulation of the circuits in question and is infeasible except for small depth or qubit number.',
            ],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'progress',
        shown:
          'Random Clifford circuits with mid-circuit measurement and reset on 98 qubits gave layer fidelities of 0.883(16), 0.856(15) and 0.862(15) for 0, 8 and 16 MCMRs per layer; the authors flag that tighter error bars are needed to judge consistency of effective MCMR errors with component benchmarks.',
        when: '2025',
        organisation: 'Quantinuum',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'We include MCMRs, unlike most prior work, because they are necessary for quantum error correction.',
          'We conclude that the data from our random Clifford with MCMR circuits is consistent with our measured component-level 2Q error, but tighter error bars are needed to assess the consistency of the effective MCMR errors.',
        ],
        answers: [
          {
            question: 5,
            choice: '',
            answer:
              'Effective 2Q gate error of 2.0(3)e-3 versus 2.2(1)e-3 predicted from component benchmarks; effective MCMR errors of 2.6(13)e-3 and 1.0(7)e-3 for nm=8 and nm=16.',
            quotes: [
              'We find ϵeff,2Q = 2.0(3) × 10−3 , whereas an accounting of 2Q and memory errors from Tab. II predicts 2.2(1) × 10−3 (see Sec. A3 C for details).',
              'We find ϵM (nm = 8) = (2.6 ± 1.3) × 10−3 and ϵM (nm = 16) = 1.0(7) × 10−3 .',
            ],
          },
        ],
      },
      {
        topic: 'availability',
        side: 'threat',
        direction: 'progress',
        shown:
          'Helios introduces a runtime that translates virtual qubit operations into physical operations in real time, supporting dynamic programs with control flow and early termination, and is already used for superconductivity simulations and certified randomness generation.',
        when: '2025',
        organisation: 'Quantinuum',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'In particular, Helios is the first trapped-ion QPU to translate operations on a program’s “virtual qubits” [42] into operations on corresponding physical qubits on the device in real time—that is, while the program is executing and quantum state is live.',
          'Indeed, as reported in Refs. [52, 83, 84], Helios is already enabling advancements in quantum simulations of superconductivity and in cryptographic protocols to generate certified randomness.',
        ],
        answers: [
          {
            question: 1,
            choice: 'other',
            answer:
              'A new classical control hardware unit and software stack (Helios runtime) enabling real-time compilation and dynamic quantum programs.',
            quotes: [
              'Optimal decision making for dynamic quantum programs requires a new classical control hardware unit and software compilation stack.',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'progress',
        shown:
          'Electrical control complexity per qubit decreased across generations: 9.9 signals per qubit for H1, 4.8 for H2 and 2.8 for Helios (1228 electrodes, 273 signals).',
        when: '2025',
        organisation: 'Quantinuum',
        status: 'demonstrated',
        claimSource: 'own work',
        quotes: [
          'Comparisons to the Quantinuum H1 [9] and Quantinuum H2 [10] QPUs summarize the cumulative impact of these design choices in the electrical control subsystems (Table I).',
        ],
        answers: [],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 3,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 2,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 1,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 2,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 2,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 4,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 1,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'ref-webster-pinnacle',
    summary:
      'The paper introduces the Pinnacle Architecture, a fault-tolerant design built on quantum LDPC (generalised bicycle) codes, and uses compilation and simulation to estimate resources for factoring RSA-2048 and for Fermi-Hubbard ground-state estimation. It reports that RSA-2048 can be factored with fewer than 100,000 physical qubits at a physical error rate of 10^-3, 1 µs code cycle and 10 µs reaction time, versus about one million in the prior best surface-code estimate.',
    date: '2026-02-12',
    topics: ['error-correction', 'algorithms', 'scalability', 'timeline'],
    findings: [
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Factoring RSA-2048 requires fewer than 100,000 physical qubits on the Pinnacle Architecture (p = 10^-3, 1 µs code cycle, 10 µs reaction time), versus close to one million in the previous best result, an order-of-magnitude reduction.',
        when: '2026',
        organisation: 'Iceberg Quantum',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'With this architecture, we show that 2048-bit RSA integers can be factored with fewer than one hundred thousand physical qubits, given a physical error rate of 10−3 , code cycle time of 1 µs and a reaction time of 10 µs.',
          'With standard assumptions of a physical error rate of p = 10−3 and a code cycle time of 1 µs and a 10 µs reaction time (see Section III for definitions of these timescales), factoring is possible with fewer than one hundred thousand physical qubits, compared with the previous best result of close to one million physical qubits [8].',
        ],
        answers: [
          {
            question: 6,
            choice: 'simulated',
            answer:
              'A resource estimate from compilation and numerical simulation, not a hardware demonstration.',
            quotes: [
              'We benchmark the performance of the Pinnacle Architecture by presenting a compilation to a standard application: factoring 2048-bit RSA integers [7, 8].',
            ],
          },
          {
            question: 7,
            choice: 'rsa',
            answer: 'RSA with 2048-bit integers.',
            quotes: [
              'With this architecture, we show that 2048-bit RSA integers can be factored with fewer than one hundred thousand physical qubits, given a physical error rate of 10−3 , code cycle time of 1 µs and a reaction time of 10 µs.',
            ],
          },
          {
            question: 9,
            choice: '',
            answer:
              'The previous best result was close to one million physical qubits; the new estimate is under one hundred thousand, an order of magnitude lower.',
            quotes: [
              'With standard assumptions of a physical error rate of p = 10−3 and a code cycle time of 1 µs and a 10 µs reaction time (see Section III for definitions of these timescales), factoring is possible with fewer than one hundred thousand physical qubits, compared with the previous best result of close to one million physical qubits [8].',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          "A parallelised variant of Gidney's factoring algorithm allows RSA-2048 factoring in one week with 139 thousand physical qubits or one day with 400 thousand physical qubits (p = 10^-3, 1 µs cycle), and in eight hours with one million qubits versus five days in the prior work.",
        when: '2026',
        organisation: 'Iceberg Quantum',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Alternatively, with the same error rate and code cycle time, factoring can be completed in one week with 139 thousand physical qubits—compared to one million in Ref. [8]—or in one day with 400 thousand physical qubits.',
          'With one million physical qubits, factoring takes an expected time of eight hours, compared with five days in Ref. [8].',
        ],
        answers: [
          {
            question: 7,
            choice: 'rsa',
            answer: 'RSA-2048.',
            quotes: [
              'Alternatively, with the same error rate and code cycle time, factoring can be completed in one week with 139 thousand physical qubits—compared to one million in Ref. [8]—or in one day with 400 thousand physical qubits.',
            ],
          },
          {
            question: 9,
            choice: '',
            answer:
              'One week with 139 thousand qubits versus one million in Ref. [8]; eight hours with one million qubits versus five days in Ref. [8].',
            quotes: [
              'With one million physical qubits, factoring takes an expected time of eight hours, compared with five days in Ref. [8].',
            ],
          },
        ],
      },
      {
        topic: 'timeline',
        side: 'threat',
        direction: 'progress',
        shown:
          'For slow hardware with a 1 ms code cycle, factoring RSA-2048 in one month needs 2.7 million physical qubits at p = 10^-4 (trapped-ion-like) or 9.5 million at p = 10^-3 (neutral-atom-like).',
        when: '2026',
        organisation: 'Iceberg Quantum',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'For example, with a code cycle time of 1 ms, factoring can be completed in one month with 2.7 million physical qubits at a physical error rate of p = 10−4 (typical of trapped ions [16]) or with 9.5 million physical qubits at a physical error rate of p = 10−3 (typical of, for example, neutral atoms [17]).',
        ],
        answers: [
          {
            question: 7,
            choice: 'rsa',
            answer: 'RSA-2048.',
            quotes: [
              'For example, with a code cycle time of 1 ms, factoring can be completed in one month with 2.7 million physical qubits at a physical error rate of p = 10−4 (typical of trapped ions [16]) or with 9.5 million physical qubits at a physical error rate of p = 10−3 (typical of, for example, neutral atoms [17]).',
            ],
          },
          {
            question: 8,
            choice: '',
            answer:
              '2.7 million physical qubits at p = 10^-4 or 9.5 million at p = 10^-3, for one month with a 1 ms code cycle.',
            quotes: [
              'For example, with a code cycle time of 1 ms, factoring can be completed in one month with 2.7 million physical qubits at a physical error rate of p = 10−4 (typical of trapped ions [16]) or with 9.5 million physical qubits at a physical error rate of p = 10−3 (typical of, for example, neutral atoms [17]).',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'At p = 10^-4 the minimum physical qubit count for RSA-2048 factoring is 53 thousand, and with one million qubits and a 1 ms cycle the expected runtime is under three months.',
        when: '2026',
        organisation: 'Iceberg Quantum',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'For example, at a physical error rate of p = 10−4 —relevant to trapped ions [16]—the minimum number of physical qubits required for factoring is 53 thousand.',
          'For a typical trapped ion code cycle time of 1 ms [61], factoring with one million physical qubits takes an expected time of less than three months.',
        ],
        answers: [
          {
            question: 8,
            choice: '',
            answer:
              '53 thousand physical qubits minimum at p = 10^-4; under three months with one million qubits at a 1 ms cycle.',
            quotes: [
              'For example, at a physical error rate of p = 10−4 —relevant to trapped ions [16]—the minimum number of physical qubits required for factoring is 53 thousand.',
              'For a typical trapped ion code cycle time of 1 ms [61], factoring with one million physical qubits takes an expected time of less than three months.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'limitation',
        shown:
          'At 19 million qubits (p = 10^-3, 1 ms cycle) the paper finds a runtime of 15 days, slower than the 5.6 days of a neutral-atom analysis by Ref. [17], because its logical cycle spans 26 code cycles versus one.',
        when: '2026',
        organisation: 'Iceberg Quantum',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'Specifically, with 19 million qubits we find a runtime of 15 days, compared with the result of 5.6 days in Ref. [17] The low runtime achieved by that work is achieved by using transversal gates with algorithmic fault tolerance to reduce the logical cycle time to be equal to the code cycle time, compared with dt = 26 code cycles on our architecture.',
        ],
        answers: [
          {
            question: 9,
            choice: '',
            answer:
              'The architecture is slower than Ref. [17] (15 days versus 5.6 days at 19 million qubits), though the authors expect fast surgery could give an order-of-magnitude improvement.',
            quotes: [
              'Our architecture has the potential to support an analogous reduction by incorporating fast surgery [63], with the potential to achieve an order-of-magnitude lower runtime or physical qubit number.',
            ],
          },
          {
            question: 15,
            choice: 'other',
            answer:
              'Logical cycle time of 26 code cycles versus one in the transversal-gate approach of Ref. [17].',
            quotes: [
              'The low runtime achieved by that work is achieved by using transversal gates with algorithmic fault tolerance to reduce the logical cycle time to be equal to the code cycle time, compared with dt = 26 code cycles on our architecture.',
            ],
          },
        ],
      },
      {
        topic: 'error-correction',
        side: 'threat',
        direction: 'limitation',
        shown:
          "The paper's simulations use most-likely error decoding, and the problem of a decoder fast enough for real-time use by the classical control system is left out of scope.",
        when: '2026',
        organisation: 'Iceberg Quantum',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'The problem of developing a sufficiently fast decoder for real-time use by the classical control system of quantum hardware is outside the scope of this paper, and we look forward to addressing it in future work.',
        ],
        answers: [
          {
            question: 15,
            choice: 'other',
            answer: 'The benchmark uses most-likely error decoding.',
            quotes: [
              'The problem of developing a sufficiently fast decoder for real-time use by the classical control system of quantum hardware is outside the scope of this paper, and we look forward to addressing it in future work.',
            ],
          },
        ],
      },
      {
        topic: 'algorithms',
        side: 'threat',
        direction: 'progress',
        shown:
          'Fermi-Hubbard ground-state estimation on a 16×16 lattice needs 58 thousand physical qubits at p = 10^-3 and 20 thousand at p = 10^-4, versus 940 thousand and 200 thousand in the prior surface-code analysis.',
        when: '2026',
        organisation: 'Iceberg Quantum',
        status: 'simulated',
        claimSource: 'own work',
        quotes: [
          'For example, we find that at a lattice size of L = 16 (with a coupling strength of u/τ = 4), only 58 thousand physical qubits are required at a physical error rate of p = 10−3 and only 20 thousand at p = 10−4 .',
          'This compares with 940 thousand and 200 thousand, respectively, in Ref. [13].',
        ],
        answers: [
          {
            question: 3,
            choice: '',
            answer:
              '58 thousand at p = 10^-3 and 20 thousand at p = 10^-4 for an L = 16 lattice, against 940 thousand and 200 thousand previously.',
            quotes: [
              'For example, we find that at a lattice size of L = 16 (with a coupling strength of u/τ = 4), only 58 thousand physical qubits are required at a physical error rate of p = 10−3 and only 20 thousand at p = 10−4 .',
              'This compares with 940 thousand and 200 thousand, respectively, in Ref. [13].',
            ],
          },
          {
            question: 9,
            choice: '',
            answer:
              'Roughly an order of magnitude fewer physical qubits than the best prior end-to-end estimate.',
            quotes: [
              'Again, this amounts to an order-of-magnitude improvement on the best prior end-to-end resource estimates [13].',
            ],
          },
        ],
      },
      {
        topic: 'scalability',
        side: 'threat',
        direction: 'progress',
        shown:
          'The architecture needs physical connectivity only on the scale of one processing block, constant in the number of logical qubits, so it does not require all-to-all connectivity or long-distance routing.',
        when: '2026',
        organisation: 'Iceberg Quantum',
        status: 'assessment',
        claimSource: 'own work',
        quotes: [
          'Scalability and hardware-compatibility is also ensured through a modular structure which ensures that connectivity between physical qubits is only required on a length scale constant in the number of logical qubits.',
        ],
        answers: [
          {
            question: 6,
            choice: 'assessment',
            answer:
              'A design property of the architecture, asserted analytically, not a hardware demonstration.',
            quotes: [
              'This means that arbitrarily large processing units supporting arbitrarily many logical qubits can be realised with physical connections of constant scale.',
            ],
          },
        ],
      },
    ],
    guidance: [],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What was built or demonstrated?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'Which qubit technology?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How many physical qubits?',
        answeredBy: 1,
      },
      {
        number: 4,
        group: 'A',
        question: 'How many logical qubits, and at what logical error rate?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'What gate fidelity or error rate is reported?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question: 'Is it demonstrated, or a roadmap target?',
        answeredBy: 2,
      },
      {
        number: 7,
        group: 'B',
        question: 'Which algorithm does it threaten?',
        answeredBy: 3,
      },
      {
        number: 8,
        group: 'B',
        question: 'What resources does it say are needed to break it?',
        answeredBy: 2,
      },
      {
        number: 9,
        group: 'B',
        question: 'Does it change an earlier estimate, and by how much?',
        answeredBy: 4,
      },
      {
        number: 10,
        group: 'B',
        question: 'When does it expect a CRQC?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'C',
        question:
          'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'C',
        question: 'Over what distance or at what rate?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'C',
        question: 'Was a weakness or attack on it shown?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Is it certified, validated or standardised, and against what?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'D',
        question: 'What limitation or barrier does it state?',
        answeredBy: 2,
      },
      {
        number: 16,
        group: 'D',
        question: 'Is the claim independently confirmed?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'D',
        question: 'Who made the claim?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'E',
        question: 'What does it tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
]
