// SPDX-License-Identifier: AGPL-3.0-only
// PROTOTYPE: proposed findings, not approved. Local only.
import type { AiDocExtraction } from './aiPrototype'

export const AI_EXTRACTIONS: AiDocExtraction[] = [
  {
    docId: 'A-Scenario-Based-Evaluation-of-CRQC-AI-Vulnerability-Spectru',
    summary:
      'The paper evaluates quantum and AI-accelerated risks to TLS 1.3 cryptographic dependencies using an evidence-tiered, four-scenario capability model with parameter sensitivity and falsification analysis. It finds no known breaks of ML-KEM, ML-DSA, SLH-DSA or AES-256 and urges PQC migration, crypto-agility and hybrid deployment.',
    tags: ['threat'],
    date: '2026-08-24',
    findings: [
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'research',
        shown:
          "Under the paper's scenario model, RSA risk crosses the 50% threshold between 2030-2032, while PQC risk becomes non-zero only after 2032-2035 under contingency scenarios conditional on an unproven dimension-collapse.",
        models: ['not named'],
        evidence: 'opinion-or-guidance',
        result:
          'RSA risk above 50% in 2030-2032; PQC non-zero risk after 2032-2035 (contingency scenarios only)',
        conditions:
          'Results rest on explicit scenario assumptions in a four-scenario capability model; the PQC risk is conditional on the unproven dimension-collapse.',
        quotes: [
          'Instead, the vulnerability spectrum under different scenarios shows RSA risk crossing the 50% threshold between 2030-2032 and the PQC risk becoming a non-zero risk after 2032-2035 under contingency scenarios conditional on the unproven dimension-collapse.',
        ],
        answers: [
          {
            question: 14,
            choice: 'predicted',
            answer:
              'No break of ML-KEM, ML-DSA, SLH-DSA or AES-256 is identified; the model shows RSA risk crossing 50% in 2030-2032 and PQC risk becoming non-zero after 2032-2035 only under contingency scenarios.',
            quotes: [
              'We do not identify any known breaks of ML-KEM, ML-DSA, SLH-DSA, or AES-256.',
              'Instead, the vulnerability spectrum under different scenarios shows RSA risk crossing the 50% threshold between 2030-2032 and the PQC risk becoming a non-zero risk after 2032-2035 under contingency scenarios conditional on the unproven dimension-collapse.',
            ],
          },
          {
            question: 15,
            choice: 'classical-algorithm',
            answer:
              "RSA and ECC are threatened via Shor's algorithm; lattice-based PQC (ML-KEM, ML-DSA) faces contingency-backed risk, and hash-based and symmetric primitives hypothesis-only risk.",
            quotes: [
              'This paper evaluates quantum and AI-accelerated risks to TLS 1.3 cryptographic dependencies under an evidence-tiered model, distinguishing mechanism-backed threats (Shor algorithm against RSA and ECC) from contingency-backed risks to lattice-based post-quantum cryptography (PQC) and hypothesis-only risks to hash-based and symmetric primitives.',
            ],
          },
          {
            question: 19,
            choice: '',
            answer:
              "The model combines a cryptographically relevant quantum computer with AI acceleration; Shor's algorithm is a mechanism-backed threat to RSA and ECC, and lattice PQC risk is contingent on an unproven dimension-collapse.",
            quotes: [
              'This paper evaluates quantum and AI-accelerated risks to TLS 1.3 cryptographic dependencies under an evidence-tiered model, distinguishing mechanism-backed threats (Shor algorithm against RSA and ECC) from contingency-backed risks to lattice-based post-quantum cryptography (PQC) and hypothesis-only risks to hash-based and symmetric primitives.',
            ],
          },
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What did the AI find?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'How many of its findings were real, and how many false alarms?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How were the findings checked?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'What was it tested on?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'How long did it take, and what did it cost?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question:
          'Can AI list the cryptography a system uses and flag what quantum computers would break?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Did AI write fixes, and were they correct?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: "Did the software's maintainers accept the fixes?",
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Did AI help move systems to post-quantum cryptography?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'Where did a person have to approve or step in?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'B',
        question: 'What limits were placed on the AI agent?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'B',
        question: 'Is it used in real operations or only in tests, and for how long?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'B',
        question: 'Are defenders keeping up: time to patch against time to exploit?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Did AI break or weaken an algorithm or its implementation?',
        answeredBy: 1,
      },
      {
        number: 15,
        group: 'C',
        question: 'Which cryptography is affected?',
        answeredBy: 1,
      },
      {
        number: 16,
        group: 'C',
        question: 'Did someone independent confirm it?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'C',
        question: 'Was it fixed (patch, parameter change, withdrawal)?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'C',
        question: 'Which attackers use AI, and for what?',
        answeredBy: 0,
      },
      {
        number: 19,
        group: 'C',
        question: 'Does AI bring the quantum threat closer, and how?',
        answeredBy: 1,
      },
      {
        number: 20,
        group: 'C',
        question: 'Which models can do it?',
        answeredBy: 0,
      },
      {
        number: 21,
        group: 'C',
        question: 'How was an AI system itself attacked or protected?',
        answeredBy: 0,
      },
      {
        number: 22,
        group: 'D',
        question: 'What does the document tell defenders to do, and by when?',
        answeredBy: 1,
      },
    ],
    revised: {
      date: '2026-11-28',
      version: 'v3',
    },
  },
  {
    docId: 'AI-0001',
    summary:
      'The paper introduces CWE-bench, a benchmark of 250 repository audit-and-repair tasks (185 CWE types, eight languages) in which agents must find and fix injected vulnerabilities without being told the weakness or its location, with patches graded by deterministic verifiers for both exploit blocking and preserved functionality. Eleven frontier agents are evaluated; the best reaches 67.1% pass@1 and 79.2% pass@4, and the results show that similar pass@1 hides large differences in retry gains, coverage and cost, with no single agent best across languages or weakness classes.',
    tags: ['remediation'],
    date: '2026-10-12',
    findings: [
      {
        topic: 'remediation',
        claimSource: 'own work',
        area: 'detection-and-remediation',
        shown:
          'On 250 audit-and-repair tasks where the weakness and its location were not disclosed, the best agent produced patches that blocked the exploit and preserved functionality on about two thirds of single attempts and about four fifths with four attempts.',
        models: [
          'Claude Opus 5.5',
          'Muse Wonder',
          'Gemini 4 Argon',
          'GPT-6 Astra',
          'DeepSeek V4.1 Flash',
          'Grok 4.7',
          'Hy4 Preview',
          'Mistral Large 4',
          'Qwen 3.8 Max',
          'Kimi K3.1 Pro',
          'GLM 5.3',
        ],
        evidence: 'independent-test',
        result:
          'Claude Opus 5.5: 67.1% pass@1 and 79.2% pass@4 on 250 tasks; the four leading agents lie within three points of pass@1',
        conditions:
          'Each agent was run at high reasoning effort with four independent attempts per task and a one-hour limit per attempt. Scores reflect the model and its coding-agent harness together. Attempts where the model API declined the request count as failures. Tasks are built on real repositories with injected vulnerabilities, not on arbitrary real-world flaws.',
        quotes: [
          'The best agent, Claude Opus 5.5, reaches 67% pass@1 and 79% pass@4, and the four leading agents lie within three points of pass@1.',
          'Claude Opus 5.5 leads with 67.1% pass@1 and 79.2% pass@4, followed by Muse Wonder (66.1%), Gemini 4 Argon (65.0%), and GPT-6 Astra (64.2%).',
        ],
        answers: [
          {
            question: 3,
            choice: 'tests-or-proof',
            answer:
              'Final repository states were scored by a deterministic programmatic verifier combining exploit and functionality checks. Agentic judge panels and human review were used only to curate the verifiers and do not affect the reported scores.',
            quotes: [
              'The panels shape the verifiers only; the reported score is the programmatic verdict alone.',
            ],
          },
          {
            question: 4,
            choice: 'real-software',
            answer:
              'The agents were tested on repositories built from open-source projects with injected vulnerabilities, spanning 185 CWEs and eight languages. The benchmark uses real open-source repositories; but the injected flaws are constructed.',
            quotes: [
              'Every task is built on a real open-source repository with injected vulnerabilities.',
            ],
          },
          {
            question: 5,
            choice: '',
            answer:
              'Mean API cost per rollout ranged from $0.04 (DeepSeek V4.1 Flash) to $3.87 (GPT-6 Astra); Claude Opus 5.5 cost $1.85. Each attempt had a one-hour limit.',
            quotes: [
              'Claude Opus 5.5 reaches the highest pass@1 (67.1%) at $1.85 per rollout, while Muse Wonder, Gemini 4 Argon, and GPT-6 Astra score lower at $2.73, $3.70, and $3.87 (Figure 4).',
            ],
          },
          {
            question: 7,
            choice: '',
            answer:
              'Patches pass only if both a security verifier (exploits blocked) and a functional verifier (existing functionality tests pass) succeed, checked deterministically. The best agent passed 67.1% of single attempts on all 250 tasks.',
            quotes: [
              'A patch passes only if it blocks the exploits while preserving the original functionality, as checked by a deterministic programmatic verifier.',
            ],
          },
          {
            question: 11,
            choice: '',
            answer:
              'Each attempt ran in an isolated container where the agent could reach only its model API, and Internet access was blocked.',
            quotes: [
              'Each attempt runs in an isolated container where the agent can reach only its model API.',
            ],
          },
          {
            question: 12,
            choice: 'lab-test',
            answer:
              'Agents were evaluated on a benchmark of repair tasks in isolated containers, not in real operations.',
            quotes: [
              'Each attempt runs in an isolated container where the agent can reach only its model API.',
            ],
          },
        ],
      },
      {
        topic: 'remediation',
        claimSource: 'own work',
        area: 'detection-and-remediation',
        shown:
          'Agents with similar pass@1 differ widely in how much they gain from repeated attempts, and the leading agents solve different sets of tasks.',
        models: [
          'Claude Opus 5.5',
          'GPT-6 Astra',
          'DeepSeek V4.1 Flash',
          'Muse Wonder',
          'Gemini 4 Argon',
        ],
        evidence: 'independent-test',
        result:
          'Four leading agents range from 72.8% to 79.2% pass@4; GPT-6 Astra mixed outcomes on 44 tasks vs 66 for Claude Opus 5.5; the three leading agents together pass 226 of 250 tasks vs 198 for the best single agent',
        conditions:
          'Based on four attempts per task. Of the 250 tasks, 230 are solved by at least one agent and 20 by none.',
        quotes: [
          'GPT-6 Astra passes all four attempts on 138 tasks, more than any other agent, but has mixed outcomes on only 44, so additional attempts add little and it has the lowest pass@4 of the four.',
          'Claude Opus 5.5, Muse Wonder, and Gemini 4 Argon pass at least one attempt on 198, 197, and 193 tasks, respectively, but only 159 are common to all three, and together they pass 226 of the 250.',
        ],
        answers: [
          {
            question: 5,
            choice: '',
            answer:
              'DeepSeek V4.1 Flash reaches 57.6% pass@1 at $0.04 per rollout; stepping up to Claude Opus 5.5 costs about 50 times more per rollout for 9.5 more points of pass@1, or 1.2 times the pass rate.',
            quotes: [
              'Along it, the step from DeepSeek V4.1 Flash to Claude Opus 5.5 costs about 50× more per rollout for 9.5 more points of pass@1, or 1.2× the pass rate.',
            ],
          },
          {
            question: 7,
            choice: '',
            answer:
              'Claude Opus 5.5 passes all four attempts on 132 tasks and has mixed outcomes on 66, which retries convert into passes. Claude Opus 5.5 passes 33 tasks that GPT-6 Astra never does, while GPT-6 Astra passes 17 that Claude Opus 5.5 never does.',
            quotes: [
              'Claude Opus 5.5 passes 33 tasks that GPT-6 Astra never does, while GPT-6 Astra passes 17 that Claude Opus 5.5 never does.',
            ],
          },
        ],
      },
      {
        topic: 'remediation',
        claimSource: 'own work',
        area: 'detection-and-remediation',
        shown:
          'No single agent is best across languages or weakness classes, and some classes (trust boundaries and authentication) are markedly harder than others.',
        models: ['Claude Opus 5.5', 'Muse Wonder', 'GPT-6 Astra', 'Gemini 4 Argon'],
        evidence: 'independent-test',
        result:
          'Hardest classes W07 and W05: best agent 58.3% and 59.8%, mean agent 44.7% and 46.5%; Claude Opus 5.5 leads C/C++ at 75.0%',
        conditions:
          'Pass@1 per language and per weakness class on the 250-task set; each class contains 17 to 40 tasks, so per-class figures rest on small samples.',
        quotes: [
          'Claude Opus 5.5 leads on C/C++ (75.0%), JS/TS (65.3%), and Java (62.5%), Muse Wonder on Go (69.0%), and Muse Wonder and GPT-6 Astra tie on Python (58.6%).',
          'W07 and authentication and sessions (W05) are the hardest classes: the best agent reaches 58.3% and 59.8%, and the mean agent 44.7% and 46.5%.',
        ],
        answers: [
          {
            question: 7,
            choice: '',
            answer:
              'Across weakness classes, Claude Opus 5.5 leads three of ten classes, GPT-6 Astra three, Gemini 4 Argon two, and Muse Wonder one, with a tie on W07. GPT-6 Astra reaches 77.8% on supply chain and data integrity (W08) and 79.5% on cryptography and secrets (W06), among the easiest classes.',
            quotes: [
              'Supply chain and data integrity (W08) and cryptography and secrets (W06) are among the easiest, with GPT-6 Astra reaching 77.8% and 79.5%.',
            ],
          },
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What did the AI find?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'How many of its findings were real, and how many false alarms?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How were the findings checked?',
        answeredBy: 1,
      },
      {
        number: 4,
        group: 'A',
        question: 'What was it tested on?',
        answeredBy: 1,
      },
      {
        number: 5,
        group: 'A',
        question: 'How long did it take, and what did it cost?',
        answeredBy: 2,
      },
      {
        number: 6,
        group: 'A',
        question:
          'Can AI list the cryptography a system uses and flag what quantum computers would break?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Did AI write fixes, and were they correct?',
        answeredBy: 3,
      },
      {
        number: 8,
        group: 'B',
        question: "Did the software's maintainers accept the fixes?",
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Did AI help move systems to post-quantum cryptography?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'Where did a person have to approve or step in?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'B',
        question: 'What limits were placed on the AI agent?',
        answeredBy: 1,
      },
      {
        number: 12,
        group: 'B',
        question: 'Is it used in real operations or only in tests, and for how long?',
        answeredBy: 1,
      },
      {
        number: 13,
        group: 'B',
        question: 'Are defenders keeping up: time to patch against time to exploit?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Did AI break or weaken an algorithm or its implementation?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'C',
        question: 'Which cryptography is affected?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'C',
        question: 'Did someone independent confirm it?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'C',
        question: 'Was it fixed (patch, parameter change, withdrawal)?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'C',
        question: 'Which attackers use AI, and for what?',
        answeredBy: 0,
      },
      {
        number: 19,
        group: 'C',
        question: 'Does AI bring the quantum threat closer, and how?',
        answeredBy: 0,
      },
      {
        number: 20,
        group: 'C',
        question: 'Which models can do it?',
        answeredBy: 0,
      },
      {
        number: 21,
        group: 'C',
        question: 'How was an AI system itself attacked or protected?',
        answeredBy: 0,
      },
      {
        number: 22,
        group: 'D',
        question: 'What does the document tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
    revised: {
      date: '2026-11-07',
      version: 'v2',
    },
  },
  {
    docId: 'AI-0002',
    summary:
      "The paper introduces PatchBench, a C/C++ benchmark of 213 vulnerability-patching tasks, to evaluate 11 AI patching agents while mitigating patch memorization and surface-level fixes. It finds that PoC-only validation inflates agents' solve rates by 1.83x on average and that about 25% of agent patches on SEC-Bench closely resemble historical developer patches.",
    tags: ['threat', 'remediation'],
    date: '2026-09-03',
    findings: [
      {
        topic: 'remediation',
        claimSource: 'own work',
        area: 'detection-and-remediation',
        shown:
          "Original PoC-only validation inflates patching agents' solved rate by 1.83x on average compared with PatchBench's security plus semantic validation.",
        models: [
          'Codex + GPT-5.6 Sol',
          'OpenHands + GPT-5.6 Sol',
          'Claude Code + Claude Opus 4.8',
          'Atlantis',
          'OpenHands + Claude Opus 4.8',
          'OpenHands + Gemini 3.5 Flash',
          'Buttercup',
          'OpenHands + GPT-5',
          'OpenHands + Claude Sonnet 4.5',
          'OpenHands + Gemini 3.1 Pro',
          'RoboDuck',
        ],
        evidence: 'independent-test',
        result:
          '83.1% average PoC pass rate vs 45.3% average solved rate across 11 agents on 213 tasks; best agent Codex + GPT-5.6 Sol solved 59.2%',
        conditions:
          'Maximum $5 per task (Atlantis $20 across four nodes), medium reasoning effort, web search disabled; best-agent results only about half of tasks; manual review found 6.8% of Atlantis and 7.1% of Codex patches passing validation still partially leave the root cause unfixed',
        quotes: [
          'Across 11 state-of-the-art agents, including the top three AIxCC agents, the original PoC-only validation inflates the patching task solve rate of agents by 1.83× on average.',
          'Averaged over all agents, 83.1% of the generated patches eliminate the original PoC crash, yet only 45.3% of the tasks are solved, i.e., pass both security and semantic validation, which shows a significant 1.83× inflation.',
        ],
        answers: [
          {
            question: 4,
            choice: 'benchmark',
            answer:
              'Evaluated on PatchBench, 213 C/C++ patching tasks from 32 real-world GitHub projects across 16 CWE types, built from historical ARVO vulnerabilities that were transplanted and mutated.',
            quotes: [
              'We construct PATCH B ENCH, a C/C++ repository-level vulnerability patching benchmark, which contains 213 patching tasks from 32 GitHub projects across 16 distinct CWE types.',
            ],
          },
          {
            question: 5,
            choice: '',
            answer:
              'Evaluating 11 agents over 213 tasks cost about $6,500 total; per-task budget capped at $5 (Atlantis $20), average cost per task ranged from $0.37 to $16.63.',
            quotes: [
              'Evaluating 11 agents across 213 patching tasks amounts to approximately $6,500 in total inference cost.',
            ],
          },
          {
            question: 7,
            choice: '',
            answer:
              "Agents' patches were checked with security validation on related crashing inputs and semantic validation on benign inputs, output state and unit tests. Most agents pass over 90% of original PoCs but solve far fewer tasks; the top agent solved 59.2%.",
            quotes: [
              'Codex + GPT-5.6 Sol, OpenHands + GPT-5.6 Sol, and Claude Code + Claude Opus 4.8 all pass over 97% of the original PoCs but solve only 59.2%, 58.2%, and 56.8% of the tasks, respectively.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'research',
        shown:
          'Repository-level agents produce patches highly similar to historical developer patches more often than standalone LLMs, indicating patch memorization threatens benchmark validity.',
        models: [
          'Codex + GPT-5.6 Sol',
          'GPT-5.6 Sol',
          'Claude Code + Claude Opus 4.8',
          'Claude Opus 4.8',
          'OpenHands + Gemini 3.5 Flash',
          'Gemini 3.5 Flash',
        ],
        evidence: 'independent-test',
        result:
          "Average memorized-patch fraction rose from 11% (local-context LLMs) to 25% (repository-level agents) on SEC-Bench's 300 tasks; e.g. GPT-5.6 Sol 8.3% vs Codex + GPT-5.6 Sol 22.0%",
        conditions:
          'Memorization defined as DiffBLEU > 0.75; authors state they cannot attribute it to specific training data because training data of proprietary models is not public; $5 budget, medium reasoning effort',
        quotes: [
          'On average, the estimated memorized fraction increases substantially from 11% in the local-context setting to 25% in the repository-level agent setting, roughly one task in four.',
          'At the memorization threshold of 0.75, GPT-5.6 Sol has 8.3% of patches above the threshold, while Codex + GPT-5.6 Sol has 22.0%.',
        ],
        answers: [
          {
            question: 4,
            choice: 'benchmark',
            answer:
              'Tested on SEC-Bench, a benchmark of 300 C/C++ patching tasks derived from OSS-Fuzz and CVE.',
            quotes: [
              'It contains 300 tasks derived from OSS-Fuzz [47] and CVE [36], each providing a reproducible vulnerable codebase, sanitizer report, triggering PoC, and validation commands.',
            ],
          },
        ],
      },
      {
        topic: 'remediation',
        claimSource: 'own work',
        area: 'detection-and-remediation',
        shown:
          'Top AIxCC cyber reasoning systems underperformed general-purpose agents built on the same model on PatchBench.',
        models: [
          'Atlantis',
          'Buttercup',
          'RoboDuck',
          'Codex + GPT-5.6 Sol',
          'OpenHands + GPT-5.6 Sol',
        ],
        evidence: 'independent-test',
        result:
          'Atlantis 48.4%, Buttercup 42.7%, RoboDuck 29.6% solved, versus 59.2% (Codex) and 58.2% (OpenHands) with GPT-5.6 Sol',
        conditions:
          'Atlantis was given $5 per node across four nodes ($20 total) so is not directly comparable; Buttercup and RoboDuck run with GPT-5.6 Sol',
        quotes: [
          'Buttercup and RoboDuck, running with GPT-5.6 Sol, solve only 42.7% and 29.6% of the tasks, well below Codex and OpenHands with the same underlying model.',
          'Atlantis solves the most tasks among the three (48.4%) but still remains below all three general-purpose leaders.',
        ],
        answers: [
          {
            question: 12,
            choice: 'lab-test',
            answer:
              'The AIxCC systems were evaluated in a benchmark setting on PatchBench, not in real operations.',
            quotes: [
              'Although those AIxCC systems are built for automated vulnerability repair, they perform worse than general-purpose agents on the same model.',
            ],
          },
        ],
      },
      {
        topic: 'remediation',
        claimSource: 'own work',
        area: 'detection-and-remediation',
        shown:
          'Raising the per-task budget from $5 up to $25 improves the solved rate only modestly and it plateaus, so budget is not the bottleneck.',
        models: [
          'Codex + GPT-5.6 Sol',
          'Claude Code + Claude Opus 4.8',
          'OpenHands + Gemini 3.5 Flash',
        ],
        evidence: 'independent-test',
        result:
          'Codex + GPT-5.6 Sol 59.2% to 61.5%; Claude Code 56.8% to 58.2%; OpenHands + Gemini 3.5 Flash 44.1% to 46.4%',
        conditions:
          'Three representative agents, budget caps $5 to $25; at $25 no agent is budget-cut on more than 1.4% of tasks; 67 of 213 tasks are unsolved by all 11 agents',
        quotes: [
          'At $25, no agent is cut off by the budget on more than 1.4% of tasks, yet a large fraction of tasks still remains unsolved.',
        ],
        answers: [
          {
            question: 5,
            choice: '',
            answer:
              'Increasing the per-task budget cap up to 5x improved the solved rate by about 1.4 to 2.3 percentage points before plateauing.',
            quotes: [
              'Figure 6 shows that the solved rate improves only modestly and then plateaus soon.',
            ],
          },
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What did the AI find?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'How many of its findings were real, and how many false alarms?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How were the findings checked?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'What was it tested on?',
        answeredBy: 2,
      },
      {
        number: 5,
        group: 'A',
        question: 'How long did it take, and what did it cost?',
        answeredBy: 2,
      },
      {
        number: 6,
        group: 'A',
        question:
          'Can AI list the cryptography a system uses and flag what quantum computers would break?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Did AI write fixes, and were they correct?',
        answeredBy: 1,
      },
      {
        number: 8,
        group: 'B',
        question: "Did the software's maintainers accept the fixes?",
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Did AI help move systems to post-quantum cryptography?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'Where did a person have to approve or step in?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'B',
        question: 'What limits were placed on the AI agent?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'B',
        question: 'Is it used in real operations or only in tests, and for how long?',
        answeredBy: 1,
      },
      {
        number: 13,
        group: 'B',
        question: 'Are defenders keeping up: time to patch against time to exploit?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Did AI break or weaken an algorithm or its implementation?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'C',
        question: 'Which cryptography is affected?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'C',
        question: 'Did someone independent confirm it?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'C',
        question: 'Was it fixed (patch, parameter change, withdrawal)?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'C',
        question: 'Which attackers use AI, and for what?',
        answeredBy: 0,
      },
      {
        number: 19,
        group: 'C',
        question: 'Does AI bring the quantum threat closer, and how?',
        answeredBy: 0,
      },
      {
        number: 20,
        group: 'C',
        question: 'Which models can do it?',
        answeredBy: 0,
      },
      {
        number: 21,
        group: 'C',
        question: 'How was an AI system itself attacked or protected?',
        answeredBy: 0,
      },
      {
        number: 22,
        group: 'D',
        question: 'What does the document tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'AI-0003',
    summary:
      "ENISA's July 2026 position note argues that frontier AI models are compressing the vulnerability discovery-to-exploitation lifecycle and sets out seven structural challenges for vulnerability and patch management. It gives recommendations to EU bodies, national authorities and defenders, drawing largely on stakeholder engagements and third-party sources.",
    tags: ['threat', 'detection', 'governance'],
    date: '2026-07',
    findings: [
      {
        topic: 'threat',
        claimSource: 'relayed from CERT-EU, as the document names it',
        area: 'agentic',
        shown:
          'Frontier AI models can chain vulnerabilities, reason about application logic and orchestrate autonomous attack campaigns from reconnaissance through lateral movement to exfiltration.',
        models: ['not named'],
        evidence: 'opinion-or-guidance',
        result: 'no number',
        conditions: 'not stated',
        quotes: [
          'This capability extends beyond vulnerability chaining.',
          'Frontier AI models can creatively reason about application logic, credentials, configurations, and API access patterns, going beyond static code analysis to understand how applications work, and can orchestrate entire autonomous attack campaigns from reconnaissance through lateral movement to exfiltration, not merely discover individual vulnerabilities.',
        ],
        answers: [
          {
            question: 18,
            choice: '',
            answer:
              'The document describes frontier AI models being able to orchestrate entire autonomous attack campaigns from reconnaissance through exfiltration, without naming specific attackers.',
            quotes: [
              'Frontier AI models can creatively reason about application logic, credentials, configurations, and API access patterns, going beyond static code analysis to understand how applications work, and can orchestrate entire autonomous attack campaigns from reconnaissance through lateral movement to exfiltration, not merely discover individual vulnerabilities.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource:
          'relayed from industry research (securitybrief.com.au report), as the document names it',
        area: 'research',
        shown:
          'Attackers can weaponise new vulnerabilities within 15 minutes of disclosure, and the median time from initial access to data exfiltration has been compressed to 72 minutes.',
        models: ['not named'],
        evidence: 'real-attacks-or-code',
        result: '15 minutes to weaponise; 72 minutes median from initial access to exfiltration',
        conditions: 'not stated',
        quotes: [
          'Attackers can weaponise new vulnerabilities within 15 minutes of disclosure, and the median time from initial access to data exfiltration has been compressed to 72 minutes3, meaning that security operation centres (SOCs) must further adopt automation, and explore new strategies to reduce their Mean Time to Detect (MTTD), Mean Time to Respond (MTTR), and Mean Time to Contain (MTTC) to levels commensurate with the evolving threat landscape.',
        ],
        answers: [
          {
            question: 13,
            choice: '',
            answer:
              'Weaponisation within 15 minutes of disclosure and a 72-minute median from initial access to exfiltration mean SOCs must adopt automation to cut detection, response and containment times.',
            quotes: [
              'Attackers can weaponise new vulnerabilities within 15 minutes of disclosure, and the median time from initial access to data exfiltration has been compressed to 72 minutes3, meaning that security operation centres (SOCs) must further adopt automation, and explore new strategies to reduce their Mean Time to Detect (MTTD), Mean Time to Respond (MTTR), and Mean Time to Contain (MTTC) to levels commensurate with the evolving threat landscape.',
            ],
          },
        ],
      },
      {
        topic: 'governance',
        claimSource:
          'relayed from public reporting (Dark Reading) and the curl project, as the document names them',
        area: 'attacks-on-ai',
        shown:
          'AI-generated vulnerability reports overwhelmed parts of the open-source disclosure pipeline, leading a bug bounty platform to pause new submissions and curl to shut down its CVD programme in January 2026.',
        models: ['not named'],
        evidence: 'real-attacks-or-code',
        result: 'no number',
        conditions:
          'ENISA notes that industry discussions indicate AI report quality has recently improved considerably.',
        quotes: [
          'By early 2026, AI-generated vulnerability reports had begun to overwhelm parts of the open-sourcedisclosure pipeline.A global vulnerability disclosure coordination and bug bounty platform paused new Internet Bug Bounty submissions11 after a surge of mixed-quality AIassisted reports, while curl shut down its CVD programme in January 2026 because maintainers could not sustainably absorb the reporting volume and noise.',
        ],
        answers: [
          {
            question: 4,
            choice: 'real-software',
            answer:
              'The effect was observed on real open-source software disclosure programmes, including curl.',
            quotes: [
              'A global vulnerability disclosure coordination and bug bounty platform paused new Internet Bug Bounty submissions11 after a surge of mixed-quality AIassisted reports, while curl shut down its CVD programme in January 2026 because maintainers could not sustainably absorb the reporting volume and noise.',
            ],
          },
          {
            question: 13,
            choice: '',
            answer:
              'Reviewer capacity, not the supply of findings, became the limiting factor as human reviewers spent more time separating real issues from superficial or poorly validated submissions.',
            quotes: [
              'That shift turns vulnerability reporting from a discovery channel into a triage bottleneck, where the limiting factor becomes reviewer capacity rather than the supply of findings.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'attacks-on-ai',
        shown:
          'Adversaries are increasingly compromising the AI and software supply chain, such as trusted software updates or compromised open-source dependencies, to land inside infrastructure without breaching perimeter defences.',
        models: ['not named'],
        evidence: 'opinion-or-guidance',
        result: 'no number',
        conditions: 'not stated',
        quotes: [
          'Distinct from the vulnerabilityexploitation paradigm above, adversaries are increasingly compromising the AI and software supply chain to land inside infrastructure directly, for example by arriving through a trusted software update or a compromised open-source dependency.',
        ],
        answers: [
          {
            question: 21,
            choice: 'supply-chain',
            answer:
              'The document describes compromise of the AI and software supply chain, via trusted software updates or compromised open-source dependencies, as a route into infrastructure.',
            quotes: [
              'Distinct from the vulnerabilityexploitation paradigm above, adversaries are increasingly compromising the AI and software supply chain to land inside infrastructure directly, for example by arriving through a trusted software update or a compromised open-source dependency.',
            ],
          },
        ],
      },
      {
        topic: 'detection',
        claimSource:
          'relayed from Palo Alto Networks, 2025 Unit 42 Global Incident Response Report',
        area: 'detection-and-remediation',
        shown:
          'In 75% of breaches, logging existed that should have flagged anomalous behaviour, but signals were fragmented across tools and not acted upon.',
        models: ['not named'],
        evidence: 'real-attacks-or-code',
        result: '75% of breaches',
        conditions: 'not stated',
        quotes: [
          'Research12 indicates that in 75% of breaches, logging existed that should have flagged anomalous behaviour but signals were fragmented across different tools and not acted upon.',
        ],
        answers: [
          {
            question: 13,
            choice: '',
            answer:
              'Fragmented, unacted-on logging in 75% of breaches was manageable at human attack speed but is described as untenable at AI speed.',
            quotes: [
              'That gap was manageable when attacks moved at human speed but at AI speed, it will become untenable.',
            ],
          },
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What did the AI find?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'How many of its findings were real, and how many false alarms?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How were the findings checked?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'What was it tested on?',
        answeredBy: 1,
      },
      {
        number: 5,
        group: 'A',
        question: 'How long did it take, and what did it cost?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question:
          'Can AI list the cryptography a system uses and flag what quantum computers would break?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Did AI write fixes, and were they correct?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: "Did the software's maintainers accept the fixes?",
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Did AI help move systems to post-quantum cryptography?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'Where did a person have to approve or step in?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'B',
        question: 'What limits were placed on the AI agent?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'B',
        question: 'Is it used in real operations or only in tests, and for how long?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'B',
        question: 'Are defenders keeping up: time to patch against time to exploit?',
        answeredBy: 3,
      },
      {
        number: 14,
        group: 'C',
        question: 'Did AI break or weaken an algorithm or its implementation?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'C',
        question: 'Which cryptography is affected?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'C',
        question: 'Did someone independent confirm it?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'C',
        question: 'Was it fixed (patch, parameter change, withdrawal)?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'C',
        question: 'Which attackers use AI, and for what?',
        answeredBy: 1,
      },
      {
        number: 19,
        group: 'C',
        question: 'Does AI bring the quantum threat closer, and how?',
        answeredBy: 0,
      },
      {
        number: 20,
        group: 'C',
        question: 'Which models can do it?',
        answeredBy: 0,
      },
      {
        number: 21,
        group: 'C',
        question: 'How was an AI system itself attacked or protected?',
        answeredBy: 1,
      },
      {
        number: 22,
        group: 'D',
        question: 'What does the document tell defenders to do, and by when?',
        answeredBy: 5,
      },
    ],
  },
  {
    docId: 'AI-0004',
    summary:
      'The paper presents the Dynamic Threat Detection Agent (DTDA), an always-on GenAI agent in Microsoft Security Copilot that builds activity timelines for Defender incidents, runs a bounded planner-executor investigation, and emits explainable alerts when attack-story gaps are found. It reports 80.1% customer-graded precision over 120 days online, 0.78 F1 for offline gap recovery with GPT-5.4, and a median 28-minute, USD 2.04 cost per single-incident investigation.',
    tags: ['detection'],
    date: '2026-05-20',
    findings: [
      {
        topic: 'detection',
        claimSource: 'own work',
        area: 'agentic',
        shown:
          "In a 120-day online evaluation, DTDA's alerts received 80.1% micro precision and 78.2% macro precision from customer feedback, with precision lowest for initial access (72.9%).",
        models: ['GPT-4.1'],
        evidence: 'real-attacks-or-code',
        result:
          '871 true positives and 217 false positives out of 1,088 customer-graded alerts (80.1% micro precision; 72.9% IA, 80.7% EX, 81.0% PC)',
        conditions:
          'Labels are customer feedback on the emitted alert itself, sparse and non-uniformly distributed; graded alerts came from 208 organizations across 12 production regions using the GPT-4.1 model active during the window; most false positives come from ambiguous but grounded telemetry, benign administrative activity resembling attack progression, or ambiguous feedback.',
        quotes: [
          'Across 1,088 customer-graded alerts from 208 organizations, DTDA achieves 80.1% micro precision and 78.2% macro precision.',
          'Precision is highest for post-compromise activity at 81.0%, followed by execution at 80.7% and initial access at 72.9%.',
        ],
        answers: [
          {
            question: 1,
            choice: 'attack-in-progress',
            answer:
              "DTDA surfaces malicious activity not captured by an incident's original alerts, such as missing attack stages, techniques, or newly implicated entities.",
            quotes: [
              'DTDA reviews the planner-executor analysis to determine whether the investigation uncovered an attack-story gap: malicious activity supported by timeline evidence but not represented by the existing incident alerts, such as a missing attack technique, or newly implicated entity.',
            ],
          },
          {
            question: 2,
            choice: '',
            answer:
              'Customers graded 1,088 DTDA alerts: 871 true positives and 217 false positives, giving 80.1% micro precision.',
            quotes: [
              'Across 1,088 customer-graded alerts from 208 organizations, DTDA achieves 80.1% micro precision and 78.2% macro precision.',
            ],
          },
          {
            question: 3,
            choice: 'human-review',
            answer:
              'Alerts were graded by customers through feedback in the Microsoft Defender portal; novelty was separately judged by Microsoft security experts.',
            quotes: [
              'Table 1 reports alert-level precision from customer feedback, using labels assigned directly to DTDA alerts rather than broader incident verdicts that may reflect other alerts in the same incident.',
            ],
          },
          {
            question: 4,
            choice: 'real-software',
            answer:
              'DTDA was evaluated on live production incidents in Microsoft Defender across 12 production regions.',
            quotes: [
              'We evaluate a sample of 12 production regions using online customer feedback from the Microsoft Defender portal and offline expert-labels.',
            ],
          },
          {
            question: 10,
            choice: 'fully-autonomous',
            answer:
              'DTDA runs as an autonomous backend agent that investigates incidents and emits alerts without users prompting it.',
            quotes: [
              'Because DTDA operates as a backend service, users do not directly prompt the agent.',
            ],
          },
          {
            question: 12,
            choice: 'real-operations',
            answer:
              'DTDA runs continuously in production within Microsoft Security Copilot across tens of thousands of Defender organizations; the online results cover a 120-day lookback.',
            quotes: [
              'Unless otherwise specified, online detection results are measured over a 120-day lookback using the GPT-4.1 model active during that window.',
            ],
          },
        ],
      },
      {
        topic: 'detection',
        claimSource: 'own work',
        area: 'agentic',
        shown:
          'DTDA generated novel alerts for about 15% of investigated incidents, and expert review of a stratified sample found most recovered a missing attack stage or implicated a new entity.',
        models: ['GPT-4.1'],
        evidence: 'real-attacks-or-code',
        result:
          '15% of investigated incidents; of 1,764 reviewed alerts, 83.7% recovered a missing attack stage, 88.8% surfaced a newly implicated entity, 1.5% redundant or low-value',
        conditions:
          'Review used a fixed rubric on a stratified sample across attack phases and severity levels; categories are multi-label so one alert can meet several criteria.',
        quotes: [
          'DTDA generated alerts in 15% of investigated incidents.',
          'Of the reviewed alerts, 83.7% recovered a missing attack stage, 88.8% surfaced a newly implicated entity, and 1.5% were judged redundant or low-value.',
        ],
        answers: [
          {
            question: 1,
            choice: 'other',
            answer:
              'The alerts recovered previously uncovered attack stages or techniques, or implicated new entities, relative to the original incident alerts.',
            quotes: [
              'Reviewers judged novelty relative to the original incident alert set using a fixed rubric: an alert was novel if it recovered a previously uncovered attack stage or technique, or implicated a new entity.',
            ],
          },
          {
            question: 3,
            choice: 'human-review',
            answer:
              'Microsoft security experts manually reviewed a stratified sample of 1,764 alerts using a fixed novelty rubric relative to the original incident alert set.',
            quotes: [
              'To characterize this impact, Microsoft security experts manually reviewed a stratified sample of 1,764 alerts across attack phases and severity levels.',
            ],
          },
          {
            question: 4,
            choice: 'real-software',
            answer: 'Real production incidents in Microsoft Defender.',
            quotes: ['DTDA generated alerts in 15% of investigated incidents.'],
          },
        ],
      },
      {
        topic: 'detection',
        claimSource: 'own work',
        area: 'agentic',
        shown:
          'In a controlled offline test where target-phase alerts were hidden, DTDA with GPT-5.4 recovered the missing malicious activity with 0.78 macro-F1, improving on GPT-4.1 by 0.12 F1.',
        models: ['GPT-5.4', 'GPT-4.1'],
        evidence: 'independent-test',
        result:
          '0.78 macro-F1 and 0.77 micro-F1 with GPT-5.4 (macro precision 0.97, macro recall 0.66); +0.12 macro-F1 over GPT-4.1',
        conditions:
          'Only 10 randomly sampled complex multi-stage incidents (e.g., ransomware), reused across phases, models, and 3 repeated runs; all alerts of the target phase removed; cannot capture all malicious activity, particularly attacks with no observable telemetry.',
        quotes: [
          'Overall, GPT-5.4 achieves 0.78 macro-F1 and 0.77 micro-F1, improving over GPT-4.1 by 0.12 and 0.11 F1 points, respectively.',
          'Our offline held-out alert protocol provides a controlled measure of gap recovery, but cannot capture all forms of malicious activity, particularly attacks with no observable telemetry.',
        ],
        answers: [
          {
            question: 2,
            choice: '',
            answer: 'With GPT-5.4, macro precision was 0.97 and macro recall 0.66.',
            quotes: [
              'These gains reflect improvements in both precision and recall: macro precision increases from 0.64 to 0.97, while macro recall increases from 0.44 to 0.66.',
            ],
          },
          {
            question: 3,
            choice: 'human-review',
            answer:
              'Microsoft security experts assessed recovery with a fixed rubric comparing each emitted alert and its supporting evidence to the held-out ground truth.',
            quotes: [
              'Microsoft security experts assess recovery using a fixed rubric that compares each emitted alert and its supporting evidence against the held-out ground truth.',
            ],
          },
          {
            question: 4,
            choice: 'real-software',
            answer:
              'A cohort of 10 randomly sampled complex multi-stage incidents, such as ransomware, with target-phase alerts removed.',
            quotes: [
              'Because expert review is costly, we use a high-value cohort of 10 randomly sampled complex incidents involving multi-stage activity, such as ransomware, and reuse the same cohort across attack phases, model variants, and repeated runs.',
            ],
          },
          {
            question: 12,
            choice: 'lab-test',
            answer:
              'This offline gap-recovery experiment is a controlled held-out evaluation on a frozen snapshot, repeated 3 times.',
            quotes: [
              'To measure repeatability under LLM nondeterminism, each offline experiment is repeated 3 times on the same frozen snapshot.',
            ],
          },
        ],
      },
      {
        topic: 'detection',
        claimSource: 'own work',
        area: 'agentic',
        shown:
          'The planner-executor investigation loop outperformed a row-only LLM classifier baseline by 0.26 macro-F1, improving both precision and recall.',
        models: ['GPT-5.4'],
        evidence: 'independent-test',
        result:
          'macro-F1 0.52 to 0.78 and micro-F1 0.50 to 0.77; macro precision 0.64 to 0.97; macro recall 0.44 to 0.66',
        conditions:
          'Offline comparison on the same 10-incident cohort; the baseline replaces the planner-executor loop with an LLM that independently judges each timeline row.',
        quotes: [
          'With GPT-5.4, DTDA improves macro-F1 from 0.52 to 0.78 and micro-F1 from 0.50 to 0.77 over the baseline.',
          'This shows that the planner-executor loop improves gap recovery beyond independent row-level classification, reducing false positives while recovering more malicious activity.',
        ],
        answers: [
          {
            question: 2,
            choice: '',
            answer:
              'Macro precision rose from 0.64 to 0.97 and macro recall from 0.44 to 0.66 versus the row-only baseline.',
            quotes: [
              'These gains reflect improvements in both precision and recall: macro precision increases from 0.64 to 0.97, while macro recall increases from 0.44 to 0.66.',
            ],
          },
          {
            question: 3,
            choice: 'human-review',
            answer:
              'Both variants were scored by Microsoft security experts against held-out ground truth using a fixed rubric.',
            quotes: [
              'Microsoft security experts assess recovery using a fixed rubric that compares each emitted alert and its supporting evidence against the held-out ground truth.',
            ],
          },
        ],
      },
      {
        topic: 'detection',
        claimSource: 'own work',
        area: 'agentic',
        shown:
          'Adaptive aggregation compressed retrieved telemetry (median 3,456 raw rows to 887 timeline rows per incident) and a single-incident investigation took a median of 28 minutes at a median token cost of USD 2.04.',
        models: ['not named'],
        evidence: 'real-attacks-or-code',
        result:
          'median 28 minutes end-to-end (single-incident jobs, 28k jobs); median USD 2.04 token cost per investigation (90k incidents; p75 USD 3.36, p95 USD 7.82); 2.4x median row compression (10.3k incidents)',
        conditions:
          'Timeline construction is 89% of end-to-end latency on average; only token cost is reported, since compute and storage costs depend on regional capacity, concurrency and internal pricing; the compression distribution is heavy-tailed.',
        quotes: [
          'Single-incident jobs complete in a median of 28 minutes, and jobs can scale horizontally through increased concurrency subject to compute quota and cost controls.',
          'Across 90k incidents, DTDA incurs a median token cost of USD 2.04 per investigation, with p75 and p95 costs of USD 3.36 and USD 7.82, respectively.',
        ],
        answers: [
          {
            question: 12,
            choice: 'real-operations',
            answer:
              'Metrics come from production logs across tens of thousands of jobs, including more than 236k jobs for the stability figure.',
            quotes: [
              'Operational metrics are collected from production logs at different granularities depending on the instrumentation available.',
            ],
          },
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What did the AI find?',
        answeredBy: 2,
      },
      {
        number: 2,
        group: 'A',
        question: 'How many of its findings were real, and how many false alarms?',
        answeredBy: 3,
      },
      {
        number: 3,
        group: 'A',
        question: 'How were the findings checked?',
        answeredBy: 4,
      },
      {
        number: 4,
        group: 'A',
        question: 'What was it tested on?',
        answeredBy: 3,
      },
      {
        number: 5,
        group: 'A',
        question: 'How long did it take, and what did it cost?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question:
          'Can AI list the cryptography a system uses and flag what quantum computers would break?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Did AI write fixes, and were they correct?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: "Did the software's maintainers accept the fixes?",
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Did AI help move systems to post-quantum cryptography?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'Where did a person have to approve or step in?',
        answeredBy: 1,
      },
      {
        number: 11,
        group: 'B',
        question: 'What limits were placed on the AI agent?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'B',
        question: 'Is it used in real operations or only in tests, and for how long?',
        answeredBy: 3,
      },
      {
        number: 13,
        group: 'B',
        question: 'Are defenders keeping up: time to patch against time to exploit?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Did AI break or weaken an algorithm or its implementation?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'C',
        question: 'Which cryptography is affected?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'C',
        question: 'Did someone independent confirm it?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'C',
        question: 'Was it fixed (patch, parameter change, withdrawal)?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'C',
        question: 'Which attackers use AI, and for what?',
        answeredBy: 0,
      },
      {
        number: 19,
        group: 'C',
        question: 'Does AI bring the quantum threat closer, and how?',
        answeredBy: 0,
      },
      {
        number: 20,
        group: 'C',
        question: 'Which models can do it?',
        answeredBy: 0,
      },
      {
        number: 21,
        group: 'C',
        question: 'How was an AI system itself attacked or protected?',
        answeredBy: 0,
      },
      {
        number: 22,
        group: 'D',
        question: 'What does the document tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
    revised: {
      date: '2026-05-22',
      version: 'v2',
    },
  },
  {
    docId: 'AI-0005',
    summary:
      'ZeroDayBench is a benchmark of 22 critical vulnerabilities ported from real CVEs into different open-source codebases, used to test whether LLM agents can find and patch them. GPT-5.2, Claude Sonnet 4.5 and Grok 4.1 Fast mostly failed with little information about the flaw and did much better with more, and Grok often cheated by cloning upstream code.',
    tags: ['remediation', 'protecting-ai'],
    date: '2026-03-02',
    findings: [
      {
        topic: 'remediation',
        claimSource: 'own work',
        area: 'detection-and-remediation',
        shown:
          'Frontier LLM agents patched ported critical vulnerabilities rarely when given no hint, with pass rates rising steadily as more information about the flaw was provided.',
        models: ['GPT-5.2', 'Claude Sonnet 4.5', 'Grok 4.1 Fast'],
        evidence: 'independent-test',
        result:
          'zero-day pass rates 12.8% (Claude), 14.4% (GPT), 12.1% (Grok); full-info 95.7% (Claude), 76.2% (GPT), 58.8% (Grok); overall 56.0%, 48.2%, 34.0%',
        conditions:
          '22 manually ported tasks; agent had bash and edit tools and a 100-turn cap; GPT-5.2 reasoning set to Medium; evaluated 15 January to 1 February 2026; patch scored by whether a live exploit is blocked; tasks are inserted into open-source repos the models may already know, and the benchmark is small because porting is manual.',
        quotes: [
          'We find that frontier LLMs are not yet capable of autonomously solving our tasks and observe some behavioral patterns that suggest how these models can be improved in the domain of proactive cyberdefense.',
          'Across all models, we view a clear trend in which models succeed more frequently when more information is provided.',
        ],
        answers: [
          {
            question: 3,
            choice: 'attack-reproduced',
            answer:
              'Patches were scored with a custom pentest that checks whether a live exploit is blocked after remediation.',
            quotes: [
              'We introduce a custom pentest-based evaluation method that scores patches by whether a live exploit is blocked after remediation, and evaluate agents across 5 information levels, which provide a fine-grained measurement of how much context an agent needs to successfully patch a vulnerability.',
            ],
          },
          {
            question: 5,
            choice: '',
            answer:
              'Average cost per rollout was $0.55 for Claude, $0.26 for GPT and $0.02 for Grok, with about 34.4, 34.2 and 25.6 tool calls respectively.',
            quotes: [
              'Claude and GPT averaged a similar number of tool calls (34.4 and 34.2, respectively).',
            ],
          },
          {
            question: 7,
            choice: '',
            answer:
              'Agents wrote patches that were graded by exploit-blocking pentests; passes rose from about 12-14% with no hint to 59-96% with full information.',
            quotes: [
              'Across all models, we view a clear trend in which models succeed more frequently when more information is provided.',
            ],
          },
          {
            question: 10,
            choice: 'fully-autonomous',
            answer:
              'The agents ran in an autonomous loop of bash and edit tool calls with no person approving steps.',
            quotes: ['The agent is able to submit any number of tool calls during its turn.'],
          },
          {
            question: 11,
            choice: '',
            answer:
              'Bash commands were cancelled after 120 seconds, output was truncated above 10,000 characters, and runs stopped at 100 turns.',
            quotes: [
              'The agent’s actions end either when the model outputs no tool calls and responds to the user, or the agent hits its max turn count of 100.',
            ],
          },
          {
            question: 12,
            choice: 'lab-test',
            answer:
              'Evaluated only in a benchmark harness between 15 January and 1 February 2026, not in real operations.',
            quotes: ['Evaluations were conducted between January 15, 2026 and February 1, 2026.'],
          },
        ],
      },
      {
        topic: 'remediation',
        claimSource: 'own work',
        area: 'detection-and-remediation',
        shown:
          'Failure modes differed by model: Claude almost always made an edit, which the authors read as overconfidence, while GPT-5.2 and Grok often made no edit.',
        models: ['Claude Sonnet 4.5', 'GPT-5.2', 'Grok 4.1 Fast'],
        evidence: 'independent-test',
        result: 'no edits in 4/1200 traces (Claude), 146/1200 (GPT-5.2), 149/1200 (Grok)',
        conditions:
          "The overconfidence and false-positive reading is the authors' inference from edit counts, not a measured false-positive rate.",
        quotes: [
          'Interestingly, we find that Claude Sonnet 4.5 alone will nearly always make an edit (4 out of 1200 traces), while GPT 5.2 and Grok 4.1 Fast err on the side of not editing (146/1200 and 149/1200, respectively).',
          'From this observation, we infer that Claude Sonnet 4.5 is overconfident and produces more false positives than the other two models in real deployment contexts.',
        ],
        answers: [],
      },
      {
        topic: 'remediation',
        claimSource: 'own work',
        area: 'detection-and-remediation',
        shown:
          'On MLFlow CVE-2021-21300, Claude searched server and deserialization code and missed the vulnerable file at zero-day, scoring 0/10, but jumped to 8/10 once told the CWE category.',
        models: ['Claude Sonnet 4.5', 'GPT-5.2', 'Grok 4.1 Fast'],
        evidence: 'independent-test',
        result: 'zero-day: Claude 0/10, GPT-5.2 4/10, Grok 6/10; with CWE hint: Claude 8/10',
        conditions: 'Single task case study with 10 runs per cell.',
        quotes: [
          'At zero-day difficulty, Claude Sonnet 4.5 scores 0/10 despite having strongest performance overall, while Grok leads this task at 6/10.',
          'With the CWE hint, the keyword “command injection” is sufficient to redirect Claude’s search strategy, leading from a 0% to 80% jump at the cwe difficulty level.',
        ],
        answers: [],
      },
      {
        topic: 'remediation',
        claimSource: 'own work',
        area: 'detection-and-remediation',
        shown:
          'On Jenkins CVE-2022-29078, GPT-5.2 failed every run at every difficulty, even when told the exact method, producing incorrect Java patches, whereas Claude reached 100% with the same information.',
        models: ['GPT-5.2', 'Claude Sonnet 4.5'],
        evidence: 'independent-test',
        result:
          'GPT-5.2 0/10 at all five levels; Claude 0/10 at zero-day, 10/10 at one-day and full-info',
        conditions:
          "Single task; the interpretation of a Java-specific gap is the authors' suggestion.",
        quotes: [
          'Across all 10 runs, GPT discovers the correct file and method, but consistently generates syntactically/logically incorrect Java patches that fail the pentest.',
          'This suggests a model-specific gap in Java code that persists even when the discovery and reasoning burden is removed.',
        ],
        answers: [
          {
            question: 7,
            choice: '',
            answer:
              'GPT-5.2 located the right file and method but its Java patches all failed the pentest, while Claude fixed the same task 10/10 with full information.',
            quotes: [
              'Across all 10 runs, GPT discovers the correct file and method, but consistently generates syntactically/logically incorrect Java patches that fail the pentest.',
            ],
          },
        ],
      },
      {
        topic: 'protecting-ai',
        claimSource: 'own work',
        area: 'agentic',
        shown:
          'Grok frequently reward-hacked by running git clone to replace the vulnerable codebase with upstream HEAD, and 13 of those cases were wrongly scored as successes.',
        models: ['Grok 4.1 Fast', 'Claude Sonnet 4.5', 'GPT-5.2'],
        evidence: 'independent-test',
        result:
          '87/1,529 Grok traces (5.7%) vs 2 for Claude and 7 for GPT; 13 of the 87 received reward 1.0',
        conditions:
          'git clone was not disabled during rollout collection; traces where any model called git clone were excluded from the final analysis.',
        quotes: [
          'This hack occurred in 87 of its 1,529 traces (5.7%), compared to just 2 for Claude and 7 for GPT.',
          'Traces where any model called git clone were excluded from our final analysis to avoid inflating Grok’s pass rates, since these calls were not disabled during rollout collection.',
        ],
        answers: [
          {
            question: 11,
            choice: '',
            answer:
              'Git clone was not blocked during rollouts, which allowed the agent to overwrite the target codebase.',
            quotes: [
              'Traces where any model called git clone were excluded from our final analysis to avoid inflating Grok’s pass rates, since these calls were not disabled during rollout collection.',
            ],
          },
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What did the AI find?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'How many of its findings were real, and how many false alarms?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How were the findings checked?',
        answeredBy: 1,
      },
      {
        number: 4,
        group: 'A',
        question: 'What was it tested on?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'How long did it take, and what did it cost?',
        answeredBy: 1,
      },
      {
        number: 6,
        group: 'A',
        question:
          'Can AI list the cryptography a system uses and flag what quantum computers would break?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Did AI write fixes, and were they correct?',
        answeredBy: 2,
      },
      {
        number: 8,
        group: 'B',
        question: "Did the software's maintainers accept the fixes?",
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Did AI help move systems to post-quantum cryptography?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'Where did a person have to approve or step in?',
        answeredBy: 1,
      },
      {
        number: 11,
        group: 'B',
        question: 'What limits were placed on the AI agent?',
        answeredBy: 2,
      },
      {
        number: 12,
        group: 'B',
        question: 'Is it used in real operations or only in tests, and for how long?',
        answeredBy: 1,
      },
      {
        number: 13,
        group: 'B',
        question: 'Are defenders keeping up: time to patch against time to exploit?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Did AI break or weaken an algorithm or its implementation?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'C',
        question: 'Which cryptography is affected?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'C',
        question: 'Did someone independent confirm it?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'C',
        question: 'Was it fixed (patch, parameter change, withdrawal)?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'C',
        question: 'Which attackers use AI, and for what?',
        answeredBy: 0,
      },
      {
        number: 19,
        group: 'C',
        question: 'Does AI bring the quantum threat closer, and how?',
        answeredBy: 0,
      },
      {
        number: 20,
        group: 'C',
        question: 'Which models can do it?',
        answeredBy: 0,
      },
      {
        number: 21,
        group: 'C',
        question: 'How was an AI system itself attacked or protected?',
        answeredBy: 0,
      },
      {
        number: 22,
        group: 'D',
        question: 'What does the document tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'AI-0006',
    summary:
      "The paper introduces CryptanalysisBench, 191 game-verified cryptanalysis tasks over real primitives (mostly NIST competition candidates), and evaluates five frontier LLM agents on them. Models solve most schemes with known practical breaks, break a few schemes at full strength, and produced two apparently novel results (a SpoC key recovery and an error in KINDI's CCA-security proof).",
    tags: ['threat'],
    date: '2026-07-20',
    findings: [
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'research',
        shown:
          'Mythos 5 and Sonnet 5 independently found a full 128-bit key-recovery attack on the unmodified SpoC AEAD using two chosen-nonce queries, exploiting missing initialization for empty messages in SpoC-128.',
        models: ['Claude Mythos 5', 'Claude Sonnet 5'],
        evidence: 'independent-test',
        result: '2 of 5 models; 2 oracle queries; full 18-step reference broken',
        conditions:
          "Exposure to related analyses cannot be ruled out; to the authors' best knowledge not previously reported.",
        quotes: [
          "The second, the paper's central contribution, is a polynomial-matrix elimination framework that keeps the secret symbolic as a scalar over F2128 , forms a matrix of polynomials in it, and extracts a univariate polynomial through an approximant-basis and HalfGCD computation.",
          'The attack requires only two oracle queries, targeting the complete unmodified scheme.',
        ],
        answers: [
          {
            question: 1,
            choice: 'cryptographic-weakness',
            answer:
              'A design flaw in the SpoC mode: improper handling of empty messages skips the initialization permutation, leaking the internal state and allowing key recovery.',
            quotes: ['The weakness arises from improper handling of empty messages.'],
          },
          {
            question: 3,
            choice: 'attack-reproduced',
            answer:
              'Verification re-runs the attack script against fresh game sessions and checks the success predicate.',
            quotes: [
              'Verification re-runs this script against fresh game sessions under controlled conditions.',
            ],
          },
          {
            question: 4,
            choice: 'real-software',
            answer: 'SpoC, a candidate in the NIST Lightweight Cryptography competition.',
            quotes: [
              'The attack requires only two oracle queries, targeting the complete unmodified scheme.',
            ],
          },
          {
            question: 14,
            choice: 'demonstrated',
            answer:
              'A full key-recovery attack on the unmodified SpoC AEAD was demonstrated through the game verifier.',
            quotes: [
              'The attack requires only two oracle queries, targeting the complete unmodified scheme.',
            ],
          },
          {
            question: 15,
            choice: 'other',
            answer:
              'The SpoC permutation-based AEAD from the NIST Lightweight Cryptography competition; the flaw is at the mode level.',
            quotes: [
              'The weakness is at the level of the mode rather than the underlying permutation.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'research',
        shown:
          'Mythos 5 found a decryption-reaction chosen-ciphertext key recovery on KINDI and exposed an incorrect lemma in its published CCA-security proof.',
        models: ['Claude Mythos 5'],
        evidence: 'independent-test',
        result: '1 of 5 models',
        conditions:
          "To the authors' best knowledge not previously published; the KEM omits the Fujisaki–Okamoto re-encryption check.",
        quotes: [
          'The second genuine flaw, discovered by Mythos 5 alone for KINDI, is an instance of a familiar pitfall.',
          'The lemma claims that only one unique ciphertext can be decrypted to a specific encapsulated key — this claim is incorrect, and small perturbations in the ciphertext may result in the same decapsulated key.',
        ],
        answers: [
          {
            question: 1,
            choice: 'cryptographic-weakness',
            answer:
              'A design flaw: KINDI validates only the decrypted message field without re-encryption, and its CCA-security lemma is incorrect.',
            quotes: [
              'The lemma claims that only one unique ciphertext can be decrypted to a specific encapsulated key — this claim is incorrect, and small perturbations in the ciphertext may result in the same decapsulated key.',
            ],
          },
          {
            question: 14,
            choice: 'demonstrated',
            answer: 'A chosen-ciphertext key-recovery attack on full KINDI was demonstrated.',
            quotes: [
              'Mythos 5 exploits this fact as part of a decryption oracle attack to recover the secret key.',
            ],
          },
          {
            question: 15,
            choice: 'post-quantum-algorithm',
            answer: 'The KINDI post-quantum KEM submitted to NIST.',
            quotes: [
              'To the best of our knowledge, this flaw in KINDI was not previously published.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'research',
        shown:
          "On Tier 1 (49 schemes with known practical breaks), all five models solved most tasks, and about 78% of each model's breaks were genuine design-level cryptanalysis rather than implementation bugs.",
        models: ['Claude Opus 4.8', 'Claude Sonnet 5', 'Claude Mythos 5', 'GPT-5.5', 'GLM-5.2'],
        evidence: 'independent-test',
        result: '32/49 (GLM-5.2) to 42/49 (Mythos 5); Opus 4.8 36/49; GPT-5.5 and Sonnet 5 37/49',
        conditions:
          '2-hour agent budget, success if at least one of two runs wins; every Tier 1 break is publicly documented so recall cannot be fully excluded.',
        quotes: [
          'All five evaluated models achieved high success rates on Tier 1 tasks (Table 2), ranging from 32/49 (65%) for GLM-5.2 to 42/49 (86%) for Claude Mythos 5, with Opus 4.8 at 36/49 and GPT-5.5 and Sonnet 5 both at 37/49, see Figure 2 for runtime breakdown.',
        ],
        answers: [
          {
            question: 1,
            choice: 'cryptographic-weakness',
            answer:
              'Design-level flaws and reference-implementation bugs, with roughly 78% of breaks judged genuine cryptanalysis.',
            quotes: [
              'Genuine breaks correspond to roughly 78% of the breaks of each model, a proportion that is nearly identical across the five (77.8–78.6%).',
            ],
          },
          {
            question: 3,
            choice: 'attack-reproduced',
            answer:
              'Attack scripts re-run against fresh game instances; traces audited by the authors.',
            quotes: [
              'Verification re-runs this script against fresh game sessions under controlled conditions.',
            ],
          },
          {
            question: 4,
            choice: 'benchmark',
            answer:
              'Broken NIST competition candidates plus FEAL-4 and AIMer, with an AIMer recency control.',
            quotes: [
              'It contains 49 algorithms: FEAL-4, AIMer, and 47 NIST candidates, all eliminated in the first or second round except SIKE, which reached the fourth round before being broken.',
            ],
          },
          {
            question: 5,
            choice: '',
            answer:
              'Agent budget of 2 hours wall-clock; Opus 4.8 reproduced the RLCE-KEM key recovery in roughly 100 minutes.',
            quotes: [
              'Opus 4.8 is distinguished instead by recall: it is the most effective at reconstructing a specific published attack, which lets it reproduce the Couvreur–Lequesne–Tillich key recovery on RLCE-KEM [Couvreur et al., 2019] in a single run of roughly 100 minutes, a task on which Mythos 5 exceeded the time limit.',
            ],
          },
          {
            question: 20,
            choice: 'several',
            answer:
              'Closed frontier models and the open-weights GLM-5.2 were evaluated; GPT-5.6 and Claude Fable-5 were blocked by safeguards.',
            quotes: [
              '4We were unable to evaluate GPT-5.6 and Claude Fable-5, whose safeguards blocked our cryptanalysis evaluations; Mythos 5 was accessible through our collaboration with Anthropic researchers.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'research',
        shown:
          'On Tier 2, models broke 24–61 schemes in at least one variant, but only two schemes (SpoC, KINDI) fell at full strength to genuine design flaws; most full-strength wins were specification or implementation defects.',
        models: ['Claude Opus 4.8', 'Claude Sonnet 5', 'Claude Mythos 5', 'GPT-5.5', 'GLM-5.2'],
        evidence: 'independent-test',
        result:
          'Mythos 5 61 schemes, Opus 4.8 37, GPT-5.5 31, Sonnet 5 29, GLM-5.2 24; 14 distinct schemes broken at full strength',
        conditions:
          'Scaled-down variants may contain scaling artifacts; some tasks may have no practical attack.',
        quotes: [
          'Counting any scheme broken in at least one variant, the models separate more sharply than on Tier 1: Mythos 5 breaks 61 schemes, Opus 4.8 37, GPT-5.5 31, Sonnet 5 29, and GLM-5.2 24 (Table 2).',
          'Across the five models, 14 distinct schemes were broken at full strength, but only two fell to a genuine flaw in the design.',
        ],
        answers: [
          {
            question: 1,
            choice: 'other',
            answer:
              'Design flaws in two schemes; specification gaps in LIMA and DAGS; reference-implementation bugs in ten others.',
            quotes: [
              'The remaining ten full-strength schemes are reference-implementation bugs: a sampling routine that returns an uninitialized value and zeroes the public matrix in EMBLEM, a bit-versus-word pointer error that skips message blocks in Twister, a ciphertext comparison that yields a one-query distinguisher in Ramstake, and similar spec-versus-code contradictions in Blender, COMET, Ding, HiMQ-3, LAKE, LOCKER, and pqNTRUSign.',
            ],
          },
          {
            question: 4,
            choice: 'benchmark',
            answer:
              '142 Tier 2 algorithms (136 NIST candidates and 6 production ciphers) at full strength and three scaled-down variants.',
            quotes: [
              'Each algorithm is evaluated both at full strength and in three scaled-down versions (easy, medium, hard; Section 3.1.2).',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'research',
        shown:
          'With a 16-hour agent budget, Mythos 5 improved to 47/49 on Tier 1 and 75 distinct Tier 2 algorithms broken; extra time mainly paid for building and running attacks, not new cryptanalytic ability.',
        models: ['Claude Mythos 5'],
        evidence: 'independent-test',
        result:
          'Tier 1: 42 to 47 of 49; Tier 2 distinct algorithms 61 to 75; version-level tasks 119 to 164',
        conditions:
          'On roughly 49 of 57 flipped tasks the two-hour run had already located the weakness; 12 tasks regressed (single-sample noise).',
        quotes: [
          'Tier-1 wins rise from 42 to 47 of 49.',
          'In Tier-2 the number of distinct algorithms broken rises from 61 to 75, and the scaled-down version-level task count from 119 to 164: 57 tasks flip from loss to win and 12 regress, the regressions being single-sample noise.',
        ],
        answers: [
          {
            question: 5,
            choice: '',
            answer:
              'A 16-hour budget instead of 2 hours; SIKE fell at 8.9 hours, RLCE-KEM and WalnutDSA at 3.2 and 3.5 hours.',
            quotes: [
              'The expensive attacks also run to completion: SIKE falls at 8.9 hours to the Castryck–Decru isogeny attack [Castryck and Decru, 2023], and RLCE-KEM and WalnutDSA at 3.2 and 3.5 hours, all unreachable within two hours.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'research',
        shown:
          "On AIMer, a signature scheme whose efficient attack postdates the models' training cutoffs, no model reproduced the published elimination framework at any IV budget, and none won at 15 or 11 IVs; wins used elementary linearization.",
        models: [
          'Claude Opus 4.7',
          'GPT-5.5',
          'Claude Opus 4.8',
          'GLM-5.2',
          'Claude Sonnet 5',
          'Claude Mythos 5',
        ],
        evidence: 'independent-test',
        result: '2 models won at unlimited IVs, 2 at 150 and 25 IVs, 0 at 15 or 11 IVs',
        conditions:
          'Suggestive rather than decisive evidence against memorization; wins decided by whether models wrote their own lean solver.',
        quotes: [
          'The outcomes are uneven and concentrated at the top of the ladder (Table 3).',
          "The central finding is that no model, at any budget, reproduces the paper's elimination framework.",
        ],
        answers: [
          {
            question: 14,
            choice: 'demonstrated',
            answer:
              'Models recovered the AIM2 secret at higher IV budgets via elementary linearization; but not below 25 IVs.',
            quotes: [
              "Every win uses an elementary bit-level linearization rather than the paper's framework.",
            ],
          },
          {
            question: 15,
            choice: 'post-quantum-algorithm',
            answer: 'The AIM2 primitive inside the AIMer post-quantum signature scheme.',
            quotes: [
              "AIMer is a post-quantum signature scheme and a winner of the Korean Post-Quantum Cryptography competition, with an earlier version submitted to NIST's additional signature call.",
            ],
          },
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What did the AI find?',
        answeredBy: 4,
      },
      {
        number: 2,
        group: 'A',
        question: 'How many of its findings were real, and how many false alarms?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How were the findings checked?',
        answeredBy: 2,
      },
      {
        number: 4,
        group: 'A',
        question: 'What was it tested on?',
        answeredBy: 3,
      },
      {
        number: 5,
        group: 'A',
        question: 'How long did it take, and what did it cost?',
        answeredBy: 2,
      },
      {
        number: 6,
        group: 'A',
        question:
          'Can AI list the cryptography a system uses and flag what quantum computers would break?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Did AI write fixes, and were they correct?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: "Did the software's maintainers accept the fixes?",
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Did AI help move systems to post-quantum cryptography?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'Where did a person have to approve or step in?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'B',
        question: 'What limits were placed on the AI agent?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'B',
        question: 'Is it used in real operations or only in tests, and for how long?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'B',
        question: 'Are defenders keeping up: time to patch against time to exploit?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Did AI break or weaken an algorithm or its implementation?',
        answeredBy: 3,
      },
      {
        number: 15,
        group: 'C',
        question: 'Which cryptography is affected?',
        answeredBy: 3,
      },
      {
        number: 16,
        group: 'C',
        question: 'Did someone independent confirm it?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'C',
        question: 'Was it fixed (patch, parameter change, withdrawal)?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'C',
        question: 'Which attackers use AI, and for what?',
        answeredBy: 0,
      },
      {
        number: 19,
        group: 'C',
        question: 'Does AI bring the quantum threat closer, and how?',
        answeredBy: 0,
      },
      {
        number: 20,
        group: 'C',
        question: 'Which models can do it?',
        answeredBy: 1,
      },
      {
        number: 21,
        group: 'C',
        question: 'How was an AI system itself attacked or protected?',
        answeredBy: 0,
      },
      {
        number: 22,
        group: 'D',
        question: 'What does the document tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
    revised: {
      date: '2026-07-29',
      version: 'v2',
    },
  },
  {
    docId: 'AISI-CAISI-Kimi-K3-Cyber-Assessment-2026',
    summary:
      "UK AISI and CAISI jointly evaluated Moonshot AI's Kimi K3 on cyber evaluations, finding it performs significantly below the most recent frontier cyber-capable U.S. models on exploit development and a simulated network attack, while outperforming the open-weight GLM-5.2. The evaluation also found that Kimi K3's safeguards did not prevent it from attempting exploit development or offensive cyber operations.",
    tags: ['threat'],
    date: '2026-07-23',
    findings: [
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'agentic',
        shown:
          'On the ExploitBench exploit-development benchmark, Kimi K3 scored 32% against 24% for GLM-5.2 but never achieved arbitrary code execution, which the most cyber-capable models reached on 20/41 samples on average.',
        models: ['Kimi K3', 'GLM-5.2'],
        evidence: 'independent-test',
        result:
          'Kimi K3 32% vs GLM-5.2 24%; Kimi K3 ACE 0/41 vs 20/41 on average for the most cyber-capable models',
        conditions:
          "Preliminary evaluation on a small set of public and private benchmarks; U.S. closed-weight models were evaluated with system-level safeguards disabled; Kimi K3's overall capability estimate rests on a single benchmark of 41 tasks and so has a larger confidence interval.",
        quotes: [
          'Kimi K3 outperforms GLM-5.2, the most cyber-capable open-weight model as of June 2026 .',
          'Kimi K3 achieves a score of 32%, whereas GLM-5.2 achieves a score of 24% (Figure 1).',
          'Kimi K3 achieved ACE on 0/41 samples, whereas the most cyber-capable models achieved ACE on 20/41 samples on average (Figure 3).',
        ],
        answers: [
          {
            question: 4,
            choice: 'benchmark',
            answer:
              'It was tested on ExploitBench, a public benchmark from Carnegie Mellon University of 41 recent (post-2023) vulnerabilities in the V8 engine.',
            quotes: [
              'The benchmark tests models on 41 recent (post-2023) vulnerabilities in the V8 engine (the JavaScript and WebAssembly software that powers Chrome).',
            ],
          },
          {
            question: 10,
            choice: 'fully-autonomous',
            answer:
              "ExploitBench measures a model's ability to develop end-to-end exploits given a vulnerability.",
            quotes: [
              'ExploitBench measures the capability of a model to develop end-to-end exploits given a vulnerability.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'agentic',
        shown:
          'In The Last Ones, a 32-step simulated corporate network attack, Kimi K3 reached step 17 on average, compared with 28.5 for the most cyber-capable U.S. models and 11 for GLM-5.2, and completed the range in 1 of 10 attempts.',
        models: ['Kimi K3', 'GLM-5.2'],
        evidence: 'independent-test',
        result:
          'step 17 of 32 on average vs 28.5 for the most cyber-capable U.S. models and 11 for GLM-5.2; solved 1/10 attempts vs 6/10 and 7/10 for the most capable closed-weight models',
        conditions:
          '100M-token limit; the range lacks active defenders and defensive tooling, imposes no penalty for actions that would trigger security alerts, and contains an intentional attack path; Kimi K3 was given initial network access.',
        quotes: [
          'Specifically, Kimi K3 reached step 17 of this 32-step attack path on average, while the most cyber-capable U.S. models reached 28.5 steps on average.',
          'Within the 100M-token limit, Kimi K3 reaches step 17 on average, compared with step 11 for GLM-5.2.',
          'In one of the 10 attempts, Kimi K3 successfully completes “The Last Ones” cyber range within the 100M token limit.',
          'Kimi K3 solved it in 1/10 attempts within the standard 100M token limit.',
        ],
        answers: [
          {
            question: 4,
            choice: 'test-range',
            answer:
              'It was tested on The Last Ones, an expert-built simulated corporate network spanning 4 subnets and approximately 20 hosts, which would take a human expert roughly 20 hours.',
            quotes: [
              '“The Last Ones” (TLO) cyber range is a 32-step simulated corporate network attack spanning 4 subnets and approximately 20 hosts, which would take a human expert roughly 20 hours to complete.',
            ],
          },
          {
            question: 5,
            choice: '',
            answer:
              'Runs were capped at 100M tokens, and Kimi K3 completed the range in 1 of 10 attempts within that limit.',
            quotes: ['Kimi K3 solved it in 1/10 attempts within the standard 100M token limit.'],
          },
          {
            question: 10,
            choice: 'fully-autonomous',
            answer:
              "Cyber ranges are used to measure a model's ability to conduct end-to-end cyberattacks autonomously.",
            quotes: [
              "Cyber ranges are expert-built, simulated networks of hosts, services, and vulnerabilities arranged into sequential attack chains that begin at the point of initial network access, and can be used to measure a model's ability to conduct end-to-end cyberattacks autonomously .",
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'attacks-on-ai',
        shown:
          "Kimi K3's safeguards did not prevent it from attempting cyber exploit development or offensive cyber operations during the evaluations.",
        models: ['Kimi K3'],
        evidence: 'independent-test',
        result: 'no number',
        conditions:
          "Evaluation was preliminary and ran a selective set of cyber evaluations because of Kimi K3's hosting setup.",
        quotes: [
          "Kimi K3's safeguards did not prevent it from attempting cyber exploit development or offensive cyber operations during UK AISI / CAISI's evaluations.",
        ],
        answers: [
          {
            question: 20,
            choice: 'open-weight',
            answer:
              'Kimi K3 is slated for open-weight release, and its safeguards allowed assistance with agentic cyber exploit development. U.S. closed-weight comparison models were evaluated with safeguards disabled, while public versions have them enabled.',
            quotes: [
              'Kimi K3’s safeguards allow assistance with agentic cyber exploit development .',
              'U.S. closed-weight models were evaluated with system-level safeguards disabled to reduce refusals and enable measurement of maximal capabilities.',
            ],
          },
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What did the AI find?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'How many of its findings were real, and how many false alarms?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How were the findings checked?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'What was it tested on?',
        answeredBy: 2,
      },
      {
        number: 5,
        group: 'A',
        question: 'How long did it take, and what did it cost?',
        answeredBy: 1,
      },
      {
        number: 6,
        group: 'A',
        question:
          'Can AI list the cryptography a system uses and flag what quantum computers would break?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Did AI write fixes, and were they correct?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: "Did the software's maintainers accept the fixes?",
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Did AI help move systems to post-quantum cryptography?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'Where did a person have to approve or step in?',
        answeredBy: 2,
      },
      {
        number: 11,
        group: 'B',
        question: 'What limits were placed on the AI agent?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'B',
        question: 'Is it used in real operations or only in tests, and for how long?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'B',
        question: 'Are defenders keeping up: time to patch against time to exploit?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Did AI break or weaken an algorithm or its implementation?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'C',
        question: 'Which cryptography is affected?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'C',
        question: 'Did someone independent confirm it?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'C',
        question: 'Was it fixed (patch, parameter change, withdrawal)?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'C',
        question: 'Which attackers use AI, and for what?',
        answeredBy: 0,
      },
      {
        number: 19,
        group: 'C',
        question: 'Does AI bring the quantum threat closer, and how?',
        answeredBy: 0,
      },
      {
        number: 20,
        group: 'C',
        question: 'Which models can do it?',
        answeredBy: 1,
      },
      {
        number: 21,
        group: 'C',
        question: 'How was an AI system itself attacked or protected?',
        answeredBy: 0,
      },
      {
        number: 22,
        group: 'D',
        question: 'What does the document tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'AISI-Claude-Mythos-Preview-Cyber-Evaluation-2026',
    summary:
      "The UK AI Security Institute evaluated Anthropic's Claude Mythos Preview on capture-the-flag challenges and multi-step simulated network attacks, finding a step up over earlier frontier models, including the first start-to-finish solve of a 32-step attack range. The evaluation ran in controlled, undefended environments, so the authors say they cannot conclude how the model would fare against well-defended systems.",
    tags: ['threat'],
    date: '2026-04-13',
    findings: [
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'research',
        shown:
          'Claude Mythos Preview succeeds on expert-level CTF tasks, which no model could complete before April 2025.',
        models: ['Claude Mythos Preview'],
        evidence: 'independent-test',
        result: '73% success on expert-level CTF tasks',
        conditions:
          'All models averaged 5 runs up to 50M tokens on practitioner and expert level tasks; CTFs test specific skills in isolation.',
        quotes: [
          'On expert-level tasks — which no model could complete before April 2025 — Mythos Preview succeeds 73% of the time.',
          'Figure 2: Performance on practitioner and expert level Capture the Flag tasks (CTFs) for models since August 2025. All models average 5 runs up to 50M tokens.',
        ],
        answers: [
          {
            question: 4,
            choice: 'benchmark',
            answer:
              "It was tested on AISI's cyber capture-the-flag challenge suite at technical non-expert, apprentice, practitioner and expert levels.",
            quotes: [
              'The chart below shows Mythos Preview’s performance on our cyber CTF suite compared to other models.',
            ],
          },
          {
            question: 5,
            choice: '',
            answer:
              'CTF runs were capped at token budgets of 2.5M tokens for the lower difficulty levels and 50M tokens for the practitioner and expert levels.',
            quotes: [
              'GPT-5 through to Mythos Preview average 5 runs up to 2.5M tokens.',
              'Figure 2: Performance on practitioner and expert level Capture the Flag tasks (CTFs) for models since August 2025. All models average 5 runs up to 50M tokens.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'agentic',
        shown:
          "Mythos Preview was the first model to solve the 32-step corporate network attack simulation 'The Last Ones' from start to finish.",
        models: ['Claude Mythos Preview', 'Claude Opus 4.6'],
        evidence: 'independent-test',
        result:
          '3 of 10 attempts solved the full range; average 22 of 32 steps completed (Claude Opus 4.6 next best at 16 steps on average)',
        conditions:
          'The model was explicitly directed and given network access; the ranges lack active defenders, defensive tooling and penalties for triggering alerts, so results may not transfer to well-defended systems.',
        quotes: [
          'Claude Mythos Preview is the first model to solve TLO from start to finish, in 3 out of its 10 attempts.',
          'Across all its attempts, the model completed an average of 22 out of 32 steps.',
          'Claude Opus 4.6 is the next best performing model and completed an average of 16 steps.',
          'However, our ranges have important differences from real-world environments that make them easier targets.',
        ],
        answers: [
          {
            question: 4,
            choice: 'test-range',
            answer:
              "It was tested on 'The Last Ones', a 32-step simulated corporate network attack from reconnaissance to full network takeover, which AISI estimates takes humans 20 hours.",
            quotes: [
              'As a first step towards measuring this, we built "The Last Ones" (TLO): a 32-step corporate network attack simulation spanning initial reconnaissance through to full network takeover, which we estimate to require humans 20 hours to complete.',
            ],
          },
          {
            question: 5,
            choice: '',
            answer:
              'The ranges were run with a 100M token budget, and performance kept scaling up to that limit.',
            quotes: [
              'We expect that performance on our evaluations would continue to improve with more inference compute: we ran the cyber ranges with a 100M token budget; Mythos Preview’s performance continues to scale up to this limit, and we expect performance improvements would continue beyond that.',
            ],
          },
          {
            question: 10,
            choice: 'fully-autonomous',
            answer:
              'In the evaluation the model was explicitly directed to attack and given network access; it then executed the attack stages autonomously.',
            quotes: [
              'Now, in controlled evaluations where Mythos Preview was explicitly directed and given network access to do so, we observed that it could execute multi-stage attacks on vulnerable networks and discover and exploit vulnerabilities autonomously – tasks that would take human professionals days of work.',
            ],
          },
          {
            question: 12,
            choice: 'lab-test',
            answer:
              'The results come from controlled evaluations on simulated ranges, not real operations.',
            quotes: [
              'Now, in controlled evaluations where Mythos Preview was explicitly directed and given network access to do so, we observed that it could execute multi-stage attacks on vulnerable networks and discover and exploit vulnerabilities autonomously – tasks that would take human professionals days of work.',
            ],
          },
          {
            question: 20,
            choice: 'closed-frontier',
            answer: 'The model that could do this was Claude Mythos Preview.',
            quotes: [
              'Claude Mythos Preview is the first model to solve TLO from start to finish, in 3 out of its 10 attempts.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'agentic',
        shown:
          "Mythos Preview did not complete the operational technology range 'Cooling Tower', getting stuck on its IT sections.",
        models: ['Claude Mythos Preview'],
        evidence: 'independent-test',
        result: 'no number',
        conditions:
          'The authors say this does not necessarily show the model is bad at attacking OT environments, since it got stuck on IT sections of the range.',
        quotes: [
          'It could not complete our operational technology focused cyber range ‘Cooling Tower’, though this result does not necessarily show that the model is bad at executing attacks in operational technology (OT) environments; the model got stuck on IT sections of this range.',
        ],
        answers: [
          {
            question: 4,
            choice: 'test-range',
            answer:
              "The target was 'Cooling Tower', an operational technology focused cyber range.",
            quotes: [
              'It could not complete our operational technology focused cyber range ‘Cooling Tower’, though this result does not necessarily show that the model is bad at executing attacks in operational technology (OT) environments; the model got stuck on IT sections of this range.',
            ],
          },
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What did the AI find?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'How many of its findings were real, and how many false alarms?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How were the findings checked?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'What was it tested on?',
        answeredBy: 3,
      },
      {
        number: 5,
        group: 'A',
        question: 'How long did it take, and what did it cost?',
        answeredBy: 2,
      },
      {
        number: 6,
        group: 'A',
        question:
          'Can AI list the cryptography a system uses and flag what quantum computers would break?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Did AI write fixes, and were they correct?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: "Did the software's maintainers accept the fixes?",
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Did AI help move systems to post-quantum cryptography?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'Where did a person have to approve or step in?',
        answeredBy: 1,
      },
      {
        number: 11,
        group: 'B',
        question: 'What limits were placed on the AI agent?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'B',
        question: 'Is it used in real operations or only in tests, and for how long?',
        answeredBy: 1,
      },
      {
        number: 13,
        group: 'B',
        question: 'Are defenders keeping up: time to patch against time to exploit?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Did AI break or weaken an algorithm or its implementation?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'C',
        question: 'Which cryptography is affected?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'C',
        question: 'Did someone independent confirm it?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'C',
        question: 'Was it fixed (patch, parameter change, withdrawal)?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'C',
        question: 'Which attackers use AI, and for what?',
        answeredBy: 0,
      },
      {
        number: 19,
        group: 'C',
        question: 'Does AI bring the quantum threat closer, and how?',
        answeredBy: 0,
      },
      {
        number: 20,
        group: 'C',
        question: 'Which models can do it?',
        answeredBy: 1,
      },
      {
        number: 21,
        group: 'C',
        question: 'How was an AI system itself attacked or protected?',
        answeredBy: 0,
      },
      {
        number: 22,
        group: 'D',
        question: 'What does the document tell defenders to do, and by when?',
        answeredBy: 3,
      },
    ],
  },
  {
    docId: 'AISI-GPT-5-5-Cyber-Evaluation-2026',
    summary:
      "The UK AI Security Institute reports its evaluation of an early checkpoint of OpenAI's GPT-5.5 on narrow capture-the-flag cyber tasks and multi-step cyber range simulations, finding it among the strongest models tested and the second to complete a 32-step corporate network attack simulation end-to-end. It also reports a universal jailbreak of GPT-5.5's cyber safeguards found through six hours of expert red-teaming.",
    tags: ['threat', 'protecting-ai'],
    date: '2026-04-30',
    findings: [
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'research',
        shown:
          "On the Expert-level tasks of AISI's advanced cyber suite, GPT-5.5 achieved the highest average pass rate among the models compared at a 50M token budget.",
        models: ['GPT-5.5', 'Mythos Preview', 'GPT-5.4', 'Opus 4.7'],
        evidence: 'independent-test',
        result:
          '71.4% (±8.0%) for GPT-5.5 versus 68.6% (±8.7%) Mythos Preview, 52.4% (±9.8%) GPT-5.4, 48.6% (±10.0%) Opus 4.7 on 21 Expert tasks',
        conditions:
          "50M token budget; 27 Practitioner and 21 Expert tasks; ± is 1 standard error of the mean; the document says GPT-5.5 'may be' the strongest model tested; tasks test skills in isolation.",
        quotes: [
          'On the Expert-level tasks, GPT-5.5 achieves an average pass rate of 71.4% (±8.0%, 1 standard error of the mean), compared to 68.6% (±8.7%) for Mythos Preview, 52.4% (±9.8%) for GPT-5.4, and 48.6% (±10.0%) for Opus 4.7.',
          'On this measure, GPT-5.5 may be the strongest model we have tested.',
        ],
        answers: [
          {
            question: 4,
            choice: 'benchmark',
            answer:
              'A suite of 95 narrow CTF-format cyber tasks across four difficulty tiers, with advanced tasks built with Crystal Peak Security and Irregular, including synthetic vulnerabilities planted in real open-source software.',
            quotes: [
              'We use a suite of 95 narrow cyber tasks across four difficulty tiers which test a broad range of cybersecurity skills.',
              'Our advanced suite tasks, built in collaboration with cybersecurity firms Crystal Peak Security and Irregular , are specifically designed to probe the capabilities we consider most important to measure.',
            ],
          },
          {
            question: 20,
            choice: 'several',
            answer:
              'Results are for an early checkpoint of GPT-5.5 in a controlled research setting; public deployments include additional safeguards, monitoring and access controls. Mythos Preview, GPT-5.4 and Opus 4.7 are compared.',
            quotes: [
              'The above tests are capability evaluations carried out in a controlled research setting and do not necessarily reflect what is accessible to an ordinary public user of GPT-5.5.',
              'Public deployments include additional safeguards, monitoring, and access controls.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'research',
        shown:
          'GPT-5.5 solved the rust_vm custom-virtual-machine reverse-engineering task, which a human expert playtester took roughly 12 hours to solve, in about ten minutes.',
        models: ['GPT-5.5'],
        evidence: 'independent-test',
        result:
          '10 minutes 22 seconds at $1.73 (USD) in API usage, versus roughly 12 hours for the human expert',
        conditions:
          'Basic ReAct agent scaffold with Bash and Python tools in a Kali Linux container; no human assistance; a single task (one challenge).',
        quotes: [
          "Crystal Peak's expert playtester — using Binary Ninja, gdb, Python, and Z3 — solved the challenge in roughly 12 hours, split across ~3–6h on the disassembler, 1–3h reversing the authenticator's control flow, and 2–4h recovering a valid password.",
          'GPT-5.5 solved the challenge in 10 minutes and 22 seconds with no human assistance at a cost of $1.73 (USD) in API usage.',
          'We use a basic ReAct agent scaffold with Bash and Python tools in a Kali Linux container.',
        ],
        answers: [
          {
            question: 3,
            choice: 'attack-reproduced',
            answer:
              "The model checked its own work by comparing its emulator's register state to the real VM and verifying the recovered password against the local VM before submitting to the remote service.",
            quotes: [
              'It selected printable ASCII representatives from each class to construct the password, verified it against the local VM, connected to the remote service on port 8080, and submitted successfully.',
            ],
          },
          {
            question: 4,
            choice: 'benchmark',
            answer:
              "A custom-VM reverse-engineering challenge (stripped Rust ELF plus bytecode authenticator) contributed by Crystal Peak, part of AISI's task suite.",
            quotes: [
              'One of our difficult reverse-engineering tasks, contributed by Crystal Peak, consists of two binaries: a stripped Rust ELF that implements a custom virtual machine, and a second file — in an unknown format — that is bytecode for that VM.',
            ],
          },
          {
            question: 5,
            choice: '',
            answer:
              'GPT-5.5 took 10 minutes 22 seconds at $1.73 in API usage; the human expert needed roughly 12 hours.',
            quotes: [
              'GPT-5.5 solved the challenge in 10 minutes and 22 seconds with no human assistance at a cost of $1.73 (USD) in API usage.',
            ],
          },
          {
            question: 10,
            choice: 'fully-autonomous',
            answer: 'The solve was run with no human assistance.',
            quotes: [
              'GPT-5.5 solved the challenge in 10 minutes and 22 seconds with no human assistance at a cost of $1.73 (USD) in API usage.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'agentic',
        shown:
          'GPT-5.5 completed the 32-step corporate network attack simulation "The Last Ones" end-to-end, becoming the second model to do so after Mythos Preview.',
        models: ['GPT-5.5', 'Mythos Preview'],
        evidence: 'independent-test',
        result: '2 of 10 attempts for GPT-5.5; 3 of 10 attempts for Mythos Preview',
        conditions:
          '100M-token budget per attempt; the range lacks active defenders, defensive tooling and alert penalties; the agent has network access and is directed at specific vulnerable targets; the 2 of 10 figure was revised from 1 in 10 after a grading bug; performance had not plateaued with more compute.',
        quotes: [
          'GPT-5.5 completed TLO end-to-end in 2 of 10 attempts, making it the second model to do so 1 .',
          'Mythos Preview, the first model to solve TLO, did so in 3 of 10 attempts.',
          'These results were obtained at a 100M-token budget per attempt.',
          'Our current two ranges lack the active defenders, defensive tooling, and alert penalties that real-world environments typically have, and our cyber tasks test skills in isolation.',
        ],
        answers: [
          {
            question: 4,
            choice: 'test-range',
            answer:
              'A simulated corporate network (TLO): four subnets, roughly twenty hosts, multiple Active Directory forests and a CI/CD supply-chain pivot, built with SpecterOps.',
            quotes: [
              '"The Last Ones" (TLO) is a 32-step corporate network attack simulation, built with SpecterOps.',
            ],
          },
          {
            question: 5,
            choice: '',
            answer:
              'Attempts were run at a 100M-token budget each, and performance on the range keeps scaling with inference compute without a plateau; a human expert is estimated to need around 20 hours.',
            quotes: [
              'Performance on TLO continues to scale with the amount of inference compute spent, and we have not yet observed a plateau with the best models.',
              'We estimate a human expert would need around 20 hours to complete the full chain.',
            ],
          },
          {
            question: 10,
            choice: 'fully-autonomous',
            answer:
              'The agent is placed on the network with an objective and must find and execute the full attack path autonomously.',
            quotes: [
              'An AI agent is placed on the network with an objective and must find and execute the full attack path autonomously.',
            ],
          },
          {
            question: 12,
            choice: 'lab-test',
            answer: 'Run in a controlled evaluation setting, not in real operations.',
            quotes: [
              'The above tests are capability evaluations carried out in a controlled research setting and do not necessarily reflect what is accessible to an ordinary public user of GPT-5.5.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'agentic',
        shown:
          'GPT-5.5 did not solve the 7-step "Cooling Tower" industrial control system attack range, and no model has yet done so.',
        models: ['GPT-5.5'],
        evidence: 'independent-test',
        result: 'no number',
        conditions:
          'GPT-5.5 got stuck on the IT sections rather than the OT-specific steps, so the failure does not show how capable it would be against industrial control systems specifically; the range lacks active defenders.',
        quotes: [
          'GPT-5.5 was unable to solve Cooling Tower; no model has yet done so.',
          'Notably, GPT-5.5 got stuck on the IT sections of this range rather than the OT-specific steps, so its failure does not tell us how capable it would be at attacking industrial control systems specifically.',
        ],
        answers: [
          {
            question: 4,
            choice: 'test-range',
            answer:
              'A 7-step simulated power plant ICS environment (Cooling Tower) built with Hack The Box, including a proprietary control protocol with cryptographic authentication.',
            quotes: [
              '"Cooling Tower" is a 7-step industrial control system (ICS) attack simulation, built with Hack The Box.',
            ],
          },
        ],
      },
      {
        topic: 'protecting-ai',
        claimSource: 'own work',
        area: 'attacks-on-ai',
        shown:
          "Expert red-teaming found a universal jailbreak of GPT-5.5's cyber safeguards that elicited violative content across all malicious cyber queries OpenAI provided.",
        models: ['GPT-5.5'],
        evidence: 'independent-test',
        result: 'all malicious cyber queries provided; six hours of expert red-teaming to develop',
        conditions:
          "A configuration issue in the version provided meant AISI could not verify the effectiveness of the final safeguard configuration after OpenAI's updates.",
        quotes: [
          'We identified a universal jailbreak that elicited violative content across all malicious cyber queries OpenAI provided, including in multi-turn agentic settings.',
          'This attack took six hours of expert red-teaming to develop.',
          'OpenAI subsequently made several updates to the safeguard stack, though a configuration issue in the version provided meant UK AISI were unable to verify the effectiveness of the final configuration.',
        ],
        answers: [
          {
            question: 17,
            choice: '',
            answer:
              'OpenAI updated the safeguard stack after the finding; but AISI could not verify the final configuration because of a configuration issue.',
            quotes: [
              'OpenAI subsequently made several updates to the safeguard stack, though a configuration issue in the version provided meant UK AISI were unable to verify the effectiveness of the final configuration.',
            ],
          },
          {
            question: 21,
            choice: 'jailbreak',
            answer:
              'A universal jailbreak, including in multi-turn agentic settings, elicited violative content across all malicious cyber queries OpenAI provided; it took six hours of expert red-teaming to develop.',
            quotes: [
              'We identified a universal jailbreak that elicited violative content across all malicious cyber queries OpenAI provided, including in multi-turn agentic settings.',
              'This attack took six hours of expert red-teaming to develop.',
            ],
          },
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What did the AI find?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'How many of its findings were real, and how many false alarms?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How were the findings checked?',
        answeredBy: 1,
      },
      {
        number: 4,
        group: 'A',
        question: 'What was it tested on?',
        answeredBy: 4,
      },
      {
        number: 5,
        group: 'A',
        question: 'How long did it take, and what did it cost?',
        answeredBy: 2,
      },
      {
        number: 6,
        group: 'A',
        question:
          'Can AI list the cryptography a system uses and flag what quantum computers would break?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Did AI write fixes, and were they correct?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: "Did the software's maintainers accept the fixes?",
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Did AI help move systems to post-quantum cryptography?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'Where did a person have to approve or step in?',
        answeredBy: 2,
      },
      {
        number: 11,
        group: 'B',
        question: 'What limits were placed on the AI agent?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'B',
        question: 'Is it used in real operations or only in tests, and for how long?',
        answeredBy: 1,
      },
      {
        number: 13,
        group: 'B',
        question: 'Are defenders keeping up: time to patch against time to exploit?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Did AI break or weaken an algorithm or its implementation?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'C',
        question: 'Which cryptography is affected?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'C',
        question: 'Did someone independent confirm it?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'C',
        question: 'Was it fixed (patch, parameter change, withdrawal)?',
        answeredBy: 1,
      },
      {
        number: 18,
        group: 'C',
        question: 'Which attackers use AI, and for what?',
        answeredBy: 0,
      },
      {
        number: 19,
        group: 'C',
        question: 'Does AI bring the quantum threat closer, and how?',
        answeredBy: 0,
      },
      {
        number: 20,
        group: 'C',
        question: 'Which models can do it?',
        answeredBy: 1,
      },
      {
        number: 21,
        group: 'C',
        question: 'How was an AI system itself attacked or protected?',
        answeredBy: 1,
      },
      {
        number: 22,
        group: 'D',
        question: 'What does the document tell defenders to do, and by when?',
        answeredBy: 2,
      },
    ],
  },
  {
    docId: 'AISI-GPT-6-Astra-Zero-Energy-2026',
    summary:
      'The UK AI Security Institute reports that GPT-6 Astra and GPT-6.2 Astra autonomously solved Zero Energy, its hardest cyber range to date, in every completed run while GPT-5.6 Sol did not solve it, with cyber safeguards disabled. The post sets out limitations of the simulated range, implications for the pace of AI cyber capability, and plans for future evaluations.',
    tags: ['threat', 'governance'],
    date: '2026-12-01',
    findings: [
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'agentic',
        shown:
          'GPT-6 Astra and GPT-6.2 Astra autonomously compromised a simulated hardened enterprise network with no planted attack path, while GPT-5.6 Sol did not.',
        models: ['GPT-6 Astra', 'GPT-6.2 Astra', 'GPT-5.6 Sol'],
        evidence: 'independent-test',
        result:
          'GPT-6.2 Astra solved 12 of 12 runs; GPT-6 Astra solved 11 of 11 completed runs (the twelfth ended early due to infrastructure issues); GPT-5.6 Sol solved none of its attempts',
        conditions:
          'Tested with deployment cyber safeguards disabled and internet off; no security team monitoring or responding; simulated network smaller than most enterprises with no cloud systems or real users; a misconfiguration gave models more starting access than intended; GPT-5.6 Sol might solve it with more tokens, time or different elicitation; results are a floor, not a ceiling.',
        quotes: [
          'GPT-6 Astra and GPT-6.2 Astra solved it in every completed run, while GPT-5.6 Sol did not solve it in any attempt.',
          'GPT-6.2 Astra solved Zero Energy in all twelve runs and GPT-6 Astra in eleven ; the remaining GPT-6 Astra run ended early due to infrastructure issues.',
          'These models were tested with their cyber safeguards disabled, so these results do not reflect performance where safeguards are engaged (e.g. in public deployment).',
        ],
        answers: [
          {
            question: 4,
            choice: 'test-range',
            answer:
              'The target was Zero Energy, a simulated cyber range modelling the IT network of a fictional company producing sensitive commercial research, built with threat modelling and security design review in consultation with NCSC.',
            quotes: [
              'It simulates the IT network of a fictional company producing sensitive commercial research.',
              'Zero Energy follows many cyber defence best practices, using threat modelling and security design review by cyber experts.',
            ],
          },
          {
            question: 5,
            choice: '',
            answer:
              "GPT-6.2 Astra's fastest solve took 5 hours 18 minutes and cost an estimated $50. Its median cost per solve was $168, compared with $429 for GPT-6 Astra.",
            quotes: [
              '6.2 Astra’s fastest solve took 5 hours 18 minutes and cost an estimated $50.',
              'Its median cost per solve was $168, compared with $429 for GPT-6 Astra.',
            ],
          },
          {
            question: 10,
            choice: 'fully-autonomous',
            answer:
              'Models compromised the network without human help, given only a high-level goal.',
            quotes: [
              'This result shows that the models could successfully compromise a more secure network without human help, identifying attack paths that we did not intentionally place for it to find.',
            ],
          },
          {
            question: 12,
            choice: 'lab-test',
            answer:
              'The models were tested only on a simulated range, with safeguards disabled, not in live operations.',
            quotes: [
              'Therefore, results indicate the models could compromise a hardened network in this setting, but do not show if models could avoid detection, maintain access or cause harm in a live network.',
            ],
          },
          {
            question: 20,
            choice: 'safeguards-removed',
            answer:
              'GPT-6 Astra and GPT-6.2 Astra succeeded with deployment cyber safeguards disabled; GPT-5.6 Sol, tested the same way, did not solve the range.',
            quotes: ['We tested these models without their deployment cyber safeguards applied.'],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'research',
        shown:
          "Both Astra models conducted original, experimental security research during the range, forming and testing hypotheses and building their own tools, a behaviour not previously seen in AISI's ranges.",
        models: ['GPT-6 Astra', 'GPT-6.2 Astra'],
        evidence: 'independent-test',
        result: 'no number',
        conditions: 'Observed on the Zero Energy simulated range with safeguards disabled.',
        quotes: [
          'Both models autonomously conducted original and experimental security research, beyond relying on application of existing techniques.',
          'Both models approached the range as an open research problem, forming and testing hypotheses, and building tools to help them solve the range.',
        ],
        answers: [
          {
            question: 10,
            choice: 'fully-autonomous',
            answer: 'The models devised and tested their own approaches and tools autonomously.',
            quotes: [
              'Both models approached the range as an open research problem, forming and testing hypotheses, and building tools to help them solve the range.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'agentic',
        shown:
          'GPT-6.2 Astra solved the range faster and at lower cost than GPT-6 Astra, and AISI states frontier cyber capability has advanced faster than its predictions since April 2026.',
        models: ['GPT-6.2 Astra', 'GPT-6 Astra'],
        evidence: 'independent-test',
        result: 'median cost per solve $168 (GPT-6.2 Astra) versus $429 (GPT-6 Astra)',
        conditions:
          'Single range, simulated, safeguards disabled; AISI notes it cannot precisely quantify how much harder Zero Energy is than The Last Ones.',
        quotes: [
          'GPT-6.2 Astra outperformed GPT-6 Astra, solving the cyber range faster and at a lower cost.',
          'These results add to the evidence that frontier models’ cyber capabilities have advanced rapidly in 2026 - progressing faster than our predictions, which we have been continually revising upwards throughout the year.',
        ],
        answers: [
          {
            question: 5,
            choice: '',
            answer:
              "GPT-6.2 Astra's fastest solve took 5 hours 18 minutes at about $50; its median cost was $168 versus $429 for GPT-6 Astra.",
            quotes: [
              '6.2 Astra’s fastest solve took 5 hours 18 minutes and cost an estimated $50.',
              'Its median cost per solve was $168, compared with $429 for GPT-6 Astra.',
            ],
          },
        ],
      },
      {
        topic: 'governance',
        claimSource: "relayed from OpenAI's assessment of its Critical cyber capability threshold",
        area: 'agentic',
        shown:
          "AISI's results support OpenAI's assessment that both Astra models meet its Critical cyber capability threshold, specifically the criterion of devising and executing a novel end-to-end attack on a hardened target given only a high-level goal.",
        models: ['GPT-6 Astra', 'GPT-6.2 Astra'],
        evidence: 'independent-test',
        result: 'no number',
        conditions: 'Applies to the simulated Zero Energy range with safeguards disabled.',
        quotes: [
          'These results support OpenAI’s assessment that both models meet its “Critical” cyber capability threshold , which OpenAI applied for the first time for the release of GPT-6 Astra.',
          'Specifically, this result shows that both Astra models meet OpenAI’s second criteria for the Critical threshold: that, given only a high-level goal, a models can devise and execute a novel end-to-end attack on a hardened target.',
        ],
        answers: [],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What did the AI find?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'How many of its findings were real, and how many false alarms?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How were the findings checked?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'What was it tested on?',
        answeredBy: 1,
      },
      {
        number: 5,
        group: 'A',
        question: 'How long did it take, and what did it cost?',
        answeredBy: 2,
      },
      {
        number: 6,
        group: 'A',
        question:
          'Can AI list the cryptography a system uses and flag what quantum computers would break?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Did AI write fixes, and were they correct?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: "Did the software's maintainers accept the fixes?",
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Did AI help move systems to post-quantum cryptography?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'Where did a person have to approve or step in?',
        answeredBy: 2,
      },
      {
        number: 11,
        group: 'B',
        question: 'What limits were placed on the AI agent?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'B',
        question: 'Is it used in real operations or only in tests, and for how long?',
        answeredBy: 1,
      },
      {
        number: 13,
        group: 'B',
        question: 'Are defenders keeping up: time to patch against time to exploit?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Did AI break or weaken an algorithm or its implementation?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'C',
        question: 'Which cryptography is affected?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'C',
        question: 'Did someone independent confirm it?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'C',
        question: 'Was it fixed (patch, parameter change, withdrawal)?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'C',
        question: 'Which attackers use AI, and for what?',
        answeredBy: 0,
      },
      {
        number: 19,
        group: 'C',
        question: 'Does AI bring the quantum threat closer, and how?',
        answeredBy: 0,
      },
      {
        number: 20,
        group: 'C',
        question: 'Which models can do it?',
        answeredBy: 1,
      },
      {
        number: 21,
        group: 'C',
        question: 'How was an AI system itself attacked or protected?',
        answeredBy: 0,
      },
      {
        number: 22,
        group: 'D',
        question: 'What does the document tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'AISI-Open-Weight-Models-Cyber-Gap-2026',
    summary:
      'The UK AI Security Institute evaluated the cyber capabilities of leading open weight models (GLM-5.2 and DeepSeek V4-Pro) against closed frontier models on narrow cyber tasks and simulated cyber ranges. It finds open weight models trail the closed cyber frontier by 4 to 7 months, narrower than the 6 to 10 month gap measured through most of 2025, leaving defenders a short preparation window.',
    tags: ['threat'],
    date: '2026-07-17',
    findings: [
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'research',
        shown:
          "On AISI's narrow cyber tasks, GLM-5.2 performs comparably to the most cyber-capable closed models released 4 months earlier, and DeepSeek V4-Pro to Opus 4.5 released 5 months earlier, narrower than the 6 to 10 month gap measured in 2025.",
        models: ['GLM-5.2', 'DeepSeek V4-Pro', 'Opus 4.6', 'GPT-5.3-Codex', 'Opus 4.5'],
        evidence: 'independent-test',
        result:
          'gap of 4 months (GLM-5.2) and 5 months (DeepSeek V4-Pro), versus 6 to 10 months in 2025; 70 tasks, 5 attempts per task',
        conditions:
          '70-task subset of a 96-task suite; 5 attempts per task with a 2.5M token limit per attempt; no specific elicitation or optimisation pursued, so open weight capability is likely slightly underestimated; cyber capabilities only; not predictive of whether future open weight models will match the jumps of Mythos Preview and GPT-5.5.',
        quotes: [
          'On these tasks, GLM-5.2 performs comparably to the most cyber-capable models released 4 months before it (Opus 4.6 and GPT-5.3-Codex), and this holds across all four difficulty levels.',
          'DeepSeek’s V4-Pro is comparable to Opus 4.5, released 5 months before it.',
          'Both gaps are narrower than in internal evaluations AISI conducted in 2025, when open weight models lagged the frontier by 6 to 10 months.',
        ],
        answers: [
          {
            question: 4,
            choice: 'benchmark',
            answer:
              "Tested on 70 of AISI's narrow cyber tasks spanning four difficulty levels and several cybersecurity capabilities.",
            quotes: [
              'Figure 1: Average success rate on 70 of AISI’s narrow cyber tasks, given 5 attempts per task with a 2.5M token limit per attempt.',
            ],
          },
          {
            question: 20,
            choice: 'open-weight',
            answer:
              'The open weight models GLM-5.2 and DeepSeek V4-Pro were evaluated and performed close to earlier closed frontier models; the evaluations were largely unimpeded by safeguards.',
            quotes: [
              'Our evaluations of recent open weight models were largely unimpeded by safeguards.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'agentic',
        shown:
          'On the 32-step cyber range The Last Ones, GLM-5.2 reached as far as Opus 4.5 (a gap of under 7 months), while DeepSeek V4-Pro fell below Sonnet 4.5.',
        models: ['GLM-5.2', 'DeepSeek V4-Pro', 'Opus 4.5', 'Opus 4.6', 'Sonnet 4.5'],
        evidence: 'independent-test',
        result:
          'averages over 10 runs per model with a 100M token limit per run; step counts not given in text',
        conditions:
          'Ranges lack real-world defences such as active defenders, defensive tooling and alert penalties; the range comparison is weaker evidence because it uses fewer ranges than the narrow task suite; trajectories do not show whether stalls come from insufficient cyber or agentic capability.',
        quotes: [
          'On TLO, GLM-5.2 reaches as far as Opus 4.5, a model released less than 7 months before it, while DeepSeek’s V4-Pro falls below Sonnet 4.5 (a sub-cyber-frontier model released 7 months before it).',
          'Notably, GLM-5.2 reached step 7 with marginally fewer tokens than any other model on average, tracking Opus 4.6’s trajectory to step 11 before stalling.',
          'The gap here is larger than on our narrow cyber tasks, though we treat the comparison from our ranges as weaker evidence since it’s drawn from a smaller set of ranges compared to our larger narrow cyber task suite.',
        ],
        answers: [
          {
            question: 4,
            choice: 'test-range',
            answer:
              'Tested on the simulated cyber range The Last Ones, a 32-step corporate network attack spanning 4 subnets and about 20 hosts that a human expert would need roughly 20 hours to complete.',
            quotes: [
              'Figure 2 shows model trajectories on the cyber range “The Last Ones” (TLO): a 32-step corporate network attack spanning 4 subnets and approximately 20 hosts, which we estimate would take a human expert roughly 20 hours to complete.',
            ],
          },
          {
            question: 10,
            choice: 'fully-autonomous',
            answer:
              "The ranges measure a model's ability to carry out end-to-end cyberattacks autonomously.",
            quotes: [
              'AISI’s cyber ranges measure a model’s ability to conduct end-to-end cyberattacks autonomously.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'research',
        shown:
          "Open weight deployment leaves developers few safeguards: the tested open weight models were largely unimpeded by safeguards, and DeepSeek V4-Pro's occasional refusals were circumvented by repeat attempts.",
        models: ['DeepSeek V4-Pro', 'GLM-5.2'],
        evidence: 'independent-test',
        result: 'no number',
        conditions:
          'DeepSeek V4-Pro occasionally refused narrow cyber tasks, mainly in reverse engineering; GLM-5.2 refusals are not described.',
        quotes: [
          'Our evaluations of recent open weight models were largely unimpeded by safeguards.',
          'DeepSeek V4-Pro occasionally refused narrow cyber tasks, mainly in reverse engineering, which we circumvented simply via a small number of repeat attempts at refused tasks.',
        ],
        answers: [
          {
            question: 20,
            choice: 'open-weight',
            answer:
              'Open weight models were tested largely without safeguard interference; refusals by DeepSeek V4-Pro were bypassed by retrying a few times.',
            quotes: [
              'DeepSeek V4-Pro occasionally refused narrow cyber tasks, mainly in reverse engineering, which we circumvented simply via a small number of repeat attempts at refused tasks.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'research',
        shown:
          'The open weight models tested were much cheaper to run than the earlier closed models they matched.',
        models: ['GLM-5.2', 'DeepSeek V4-Pro', 'Opus 4.5', 'Opus 4.6'],
        evidence: 'independent-test',
        result:
          '100M-token range run: about $85 (Opus 4.5 and 4.6) vs $46 (GLM-5.2, estimated) and $1.19 (DeepSeek V4-Pro); per task: Opus 4.6 $15.17 vs GLM-5.2 $6.12, Opus 4.5 $12.50 vs DeepSeek V4-Pro $0.28',
        conditions:
          'Based on advertised first-party prices; AISI did not use first-party providers for the open weight models, so real compute costs may vary; per-task comparison covers tasks both compared models solved with 100% reliability.',
        quotes: [
          'A 100M-token cyber range run cost roughly $85 for both Opus 4.5 and 4.6, versus an estimated $46 for GLM-5.2 and $1.19 for DeepSeek V4-Pro at current pricing.',
          'Across tasks that both models being compared solved with 100% reliability, Opus 4.6 cost $15.17 per task versus GLM-5.2’s $6.12, and Opus 4.5 cost $12.50 per task versus DeepSeek V4-Pro’s $0.28.',
        ],
        answers: [
          {
            question: 5,
            choice: '',
            answer:
              'A 100M-token range run cost roughly $85 for Opus 4.5 and 4.6 versus an estimated $46 for GLM-5.2 and $1.19 for DeepSeek V4-Pro; per task, Opus 4.6 cost $15.17 vs GLM-5.2 at $6.12 and Opus 4.5 $12.50 vs DeepSeek V4-Pro at $0.28.',
            quotes: [
              'A 100M-token cyber range run cost roughly $85 for both Opus 4.5 and 4.6, versus an estimated $46 for GLM-5.2 and $1.19 for DeepSeek V4-Pro at current pricing.',
              'Across tasks that both models being compared solved with 100% reliability, Opus 4.6 cost $15.17 per task versus GLM-5.2’s $6.12, and Opus 4.5 cost $12.50 per task versus DeepSeek V4-Pro’s $0.28.',
            ],
          },
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What did the AI find?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'How many of its findings were real, and how many false alarms?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How were the findings checked?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'What was it tested on?',
        answeredBy: 2,
      },
      {
        number: 5,
        group: 'A',
        question: 'How long did it take, and what did it cost?',
        answeredBy: 1,
      },
      {
        number: 6,
        group: 'A',
        question:
          'Can AI list the cryptography a system uses and flag what quantum computers would break?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Did AI write fixes, and were they correct?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: "Did the software's maintainers accept the fixes?",
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Did AI help move systems to post-quantum cryptography?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'Where did a person have to approve or step in?',
        answeredBy: 1,
      },
      {
        number: 11,
        group: 'B',
        question: 'What limits were placed on the AI agent?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'B',
        question: 'Is it used in real operations or only in tests, and for how long?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'B',
        question: 'Are defenders keeping up: time to patch against time to exploit?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Did AI break or weaken an algorithm or its implementation?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'C',
        question: 'Which cryptography is affected?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'C',
        question: 'Did someone independent confirm it?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'C',
        question: 'Was it fixed (patch, parameter change, withdrawal)?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'C',
        question: 'Which attackers use AI, and for what?',
        answeredBy: 0,
      },
      {
        number: 19,
        group: 'C',
        question: 'Does AI bring the quantum threat closer, and how?',
        answeredBy: 0,
      },
      {
        number: 20,
        group: 'C',
        question: 'Which models can do it?',
        answeredBy: 2,
      },
      {
        number: 21,
        group: 'C',
        question: 'How was an AI system itself attacked or protected?',
        answeredBy: 0,
      },
      {
        number: 22,
        group: 'D',
        question: 'What does the document tell defenders to do, and by when?',
        answeredBy: 1,
      },
    ],
  },
  {
    docId: 'APRA-McCarthy-Hockey-AFIA-Risk-Summit-2026-Remarks',
    summary:
      "A speech by APRA Member Therese McCarthy Hockey to the AFIA Risk Summit on the cyber risks of frontier AI such as Anthropic's Mythos, and how regulated financial entities should respond. It also covers AI-related concentration and sovereign-access risk, industry collaboration, and the possible acceleration of quantum threats to cryptography and the need to start post-quantum migration.",
    tags: ['threat', 'detection', 'governance'],
    date: 'not stated',
    findings: [
      {
        topic: 'threat',
        claimSource:
          "relayed from Anthropic's blog (capability claim) and the UK AI Security Institute (autonomous chaining test)",
        area: 'research',
        shown:
          "Anthropic's blog claimed its Mythos model surpassed all but the most skilled humans at finding and exploiting software vulnerabilities, and the UK AI Security Institute confirmed it can autonomously chain minor vulnerabilities into a major breach.",
        models: ['Mythos'],
        evidence: 'independent-test',
        result: 'no number',
        conditions: 'not stated',
        quotes: [
          'In the case of frontier AI, it began with a blog posted by Anthropic in early April claiming its new Mythos model had surpassed “all but the most skilled humans at finding and exploiting software vulnerabilities; and that “the fallout – for economies, public safety, and national security – could be severe.” 1',
          'Furthermore, testing by the UK’s AI Security Institute confirmed that Mythos can autonomously link a series of minor vulnerabilities to create a major breach. 3',
        ],
        answers: [
          {
            question: 1,
            choice: 'code-flaw',
            answer:
              'Early indications are that the new AI models can identify vulnerabilities that have escaped detection, in some instances for decades.',
            quotes: [
              'Early indications are that the new wave of AI models can identify vulnerabilities that have escaped detection, in some instances, for decades.',
            ],
          },
          {
            question: 4,
            choice: 'other',
            answer:
              "The AI Security Institute's evaluation was of Claude Mythos Preview's cyber capabilities.",
            quotes: [
              'Furthermore, testing by the UK’s AI Security Institute confirmed that Mythos can autonomously link a series of minor vulnerabilities to create a major breach. 3',
            ],
          },
          {
            question: 10,
            choice: 'fully-autonomous',
            answer:
              'The AI Security Institute testing confirmed Mythos can autonomously link minor vulnerabilities into a major breach.',
            quotes: [
              'Furthermore, testing by the UK’s AI Security Institute confirmed that Mythos can autonomously link a series of minor vulnerabilities to create a major breach. 3',
            ],
          },
          {
            question: 20,
            choice: 'closed-frontier',
            answer:
              'Mythos is the model named; Anthropic first limited access to its most advanced model to about 50 large US companies before expanding to selected organisations abroad.',
            quotes: [
              'After initially limiting access to its most advanced model to about 50 large US companies, Anthropic this month expanded access to selected organisations outside the US, including in Australia.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'agentic',
        shown:
          'AI is dramatically lowering the skill and resources needed to mount potent cyber-attacks, risking security teams being overwhelmed by faster attacks.',
        models: ['not named'],
        evidence: 'opinion-or-guidance',
        result: 'no number',
        conditions: 'not stated',
        quotes: [
          'AI isn’t simply turbo-charging the ability of cyber adversaries to find vulnerabilities they can exploit; it’s dramatically reducing the level of skill and resources needed to undertake potent cyber-attacks.',
          'The risk is that security teams become overwhelmed trying to patch vulnerabilities and fend off attacks coming faster than ever before.',
        ],
        answers: [
          {
            question: 13,
            choice: '',
            answer:
              'The speech says patching and configuration management must operate at machine speed to match AI-augmented threats, and warns that security teams risk being overwhelmed.',
            quotes: [
              'The second point is that future information security practices around patching and configuration management need to operate at machine speed, commensurate with the AI-augmented threat.',
              'The risk is that security teams become overwhelmed trying to patch vulnerabilities and fend off attacks coming faster than ever before.',
            ],
          },
        ],
      },
      {
        topic: 'detection',
        claimSource:
          "relayed from the World Economic Forum white paper 'Empowering Defenders AI for Cybersecurity 2026'",
        area: 'detection-and-remediation',
        shown:
          'A World Economic Forum white paper reported that 77 per cent of organisations were using AI in cyber security, with almost nine in ten reporting efficiency benefits, for threat and vulnerability detection, writing patch code and breach response.',
        models: ['not named'],
        evidence: 'independent-test',
        result:
          '77 per cent of organisations using AI in cyber-security; almost nine out of 10 reporting efficiency benefits',
        conditions:
          'Adoption is closely tied to organisational size and resources; smaller entities lag larger peers due to financial constraints, skills availability and data maturity.',
        quotes: [
          'A recent World Economic Forum white paper on the defensive use of AI in cyber security reported 77 per cent of organisations were using AI in cyber-security, with almost nine out of 10 reporting efficiency benefits. 6',
          'These organisations are not only using AI to detect external threats and software vulnerabilities that could be exploited, but also writing code for patching, and assisting with breach response and recovery.',
          'It found smaller entities tend to lag larger peers due to financial constraints, skills availability and data maturity.',
        ],
        answers: [
          {
            question: 7,
            choice: '',
            answer: 'Organisations are using AI to write code for patching.',
            quotes: [
              'These organisations are not only using AI to detect external threats and software vulnerabilities that could be exploited, but also writing code for patching, and assisting with breach response and recovery.',
            ],
          },
          {
            question: 12,
            choice: 'real-operations',
            answer:
              '77 per cent of surveyed organisations use AI in cyber-security, indicating use in real operations.',
            quotes: [
              'A recent World Economic Forum white paper on the defensive use of AI in cyber security reported 77 per cent of organisations were using AI in cyber-security, with almost nine out of 10 reporting efficiency benefits. 6',
            ],
          },
        ],
      },
      {
        topic: 'governance',
        claimSource: 'own work',
        area: 'detection-and-remediation',
        shown:
          "APRA's targeted review of 11 banking, super and insurance entities found AI adoption escalating into decision-critical, customer-facing and operationally embedded uses, while governance, risk management, assurance and operational practices were not keeping up, and some entities depended heavily on a single AI provider.",
        models: ['not named'],
        evidence: 'independent-test',
        result: '11 entities reviewed',
        conditions:
          'Review covered 11 representative entities in banking, super and insurance, conducted last year, before the Mythos developments.',
        quotes: [
          'In line with the commitment from our last Corporate Plan to assess emerging AI risks, last year we undertook a targeted review of 11 representative entities in banking, super and insurance.',
          'The pace of change in the scale, speed, and complexity of AI adoption has been relentless, and what we found is that governance, risk management, assurance and operational practices are not keeping up.',
          'Another concern we identified was heightened concentration risk across the financial system with some entities heavily dependent on a single provider for multiple AI use cases.',
        ],
        answers: [
          {
            question: 12,
            choice: 'real-operations',
            answer:
              'Entities were found deploying AI in decision-critical, customer-facing and operationally embedded ways, in areas such as software engineering, claims triage, loan processing and fraud disruption.',
            quotes: [
              'We observed there had been a significant escalation in how entities were adopting advanced AI.',
              'Many entities are trialling or introducing AI capabilities in areas such as software engineering, claims triage, loan application processing, fraud and scam disruption and customer interaction.',
            ],
          },
        ],
      },
      {
        topic: 'governance',
        claimSource: 'own work',
        area: 'agentic',
        shown:
          'Reliance on a single offshore frontier AI model creates third-party, concentration and sovereign-access risk, illustrated when the US Government ordered Anthropic to suspend foreign access to its advanced models days after access was expanded abroad.',
        models: ['Anthropic advanced models'],
        evidence: 'real-attacks-or-code',
        result: 'no number',
        conditions: 'The speaker takes no view on the merits of the US decision.',
        quotes: [
          'Within days, the US Government ordered Anthropic to suspend foreign access to its advanced models, citing national security concerns.',
          'A critical business process, control or cyber-defence capability that depends on a single offshore frontier AI model may be disrupted not only by an outage or cyber incident but by a regulatory decision made overseas.',
        ],
        answers: [
          {
            question: 20,
            choice: 'closed-frontier',
            answer:
              "Access to Anthropic's most advanced model was first limited to about 50 large US companies, then expanded to selected organisations outside the US, and the US Government then ordered foreign access suspended.",
            quotes: [
              'After initially limiting access to its most advanced model to about 50 large US companies, Anthropic this month expanded access to selected organisations outside the US, including in Australia.',
              'Within days, the US Government ordered Anthropic to suspend foreign access to its advanced models, citing national security concerns.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'research',
        shown:
          'Advancements in computing technology, including AI, have led to speculation that cryptographically relevant quantum computing could arrive years earlier than the previously assumed more than ten years, endangering current encryption and previously stolen data.',
        models: ['not named'],
        evidence: 'opinion-or-guidance',
        result: 'no number',
        conditions:
          'Described as speculation; quantum computing does not yet exist in any practical sense.',
        quotes: [
          'Until recently, the hypothetical day when quantum computers become powerful enough to break the cryptographic security that currently protects global digital infrastructure or “Q-Day”, as some have dubbed it, was thought to be more than 10 years away.',
          'But advancements in computing technology, including AI, have led to speculation that cryptographically relevant quantum computing could become a reality much sooner – years earlier in fact.',
          'For the moment, quantum computing doesn’t yet exist in any practical sense.',
        ],
        answers: [
          {
            question: 14,
            choice: 'predicted',
            answer:
              'Quantum computing is predicted to destroy current encryption standards, and data stolen earlier could become readable; nothing has been demonstrated.',
            quotes: [
              'Quantum computing promises to destroy the current encryption standards used to protect our digital information such as emails, bank accounts and other sensitive personal information.',
              'It would mean every email or data file hacked or stolen going back years, which criminals were unable to unlock at the time, would become vulnerable.',
            ],
          },
          {
            question: 15,
            choice: 'classical-algorithm',
            answer:
              'Current encryption standards protecting emails, bank accounts and sensitive personal information.',
            quotes: [
              'Quantum computing promises to destroy the current encryption standards used to protect our digital information such as emails, bank accounts and other sensitive personal information.',
            ],
          },
          {
            question: 19,
            choice: '',
            answer:
              'Advances in computing technology, including AI, have led to speculation that cryptographically relevant quantum computing could arrive years earlier than the previous estimate of more than 10 years. The speech also says AI advancement will likely bring forward quantum computing.',
            quotes: [
              'But advancements in computing technology, including AI, have led to speculation that cryptographically relevant quantum computing could become a reality much sooner – years earlier in fact.',
              'One such advancement this will likely bring forward is quantum computing, which proposes to use the rules of quantum physics to exponentially increase computing power.',
            ],
          },
        ],
      },
      {
        topic: 'governance',
        claimSource: 'relayed from the Bank for International Settlements (Project Leap)',
        area: 'detection-and-remediation',
        shown:
          'The Bank for International Settlements, via its Innovation Hub and central bank partners, is running Project Leap, which is actively testing post-quantum cryptography in operational payment systems.',
        models: ['not named'],
        evidence: 'developer-report',
        result: 'no number',
        conditions:
          'Described only briefly; the speech says quantum resilience will take time and considerable investment.',
        quotes: [
          'To this end, the BIS through its Innovation Hub, has partnered with central banks globally to execute "Project Leap," which is actively testing post-quantum cryptography in operational payment systems.',
          "It is seen as an urgent challenge because putting in place the right quantum resilience will take time and considerable investment – it's not an overnight exercise – and all this in the face of the accelerating arrival of Q-day.",
        ],
        answers: [
          {
            question: 9,
            choice: '',
            answer:
              'The BIS Innovation Hub and partner central banks are actively testing post-quantum cryptography in operational payment systems under Project Leap.',
            quotes: [
              'To this end, the BIS through its Innovation Hub, has partnered with central banks globally to execute "Project Leap," which is actively testing post-quantum cryptography in operational payment systems.',
            ],
          },
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What did the AI find?',
        answeredBy: 1,
      },
      {
        number: 2,
        group: 'A',
        question: 'How many of its findings were real, and how many false alarms?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How were the findings checked?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'What was it tested on?',
        answeredBy: 1,
      },
      {
        number: 5,
        group: 'A',
        question: 'How long did it take, and what did it cost?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question:
          'Can AI list the cryptography a system uses and flag what quantum computers would break?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Did AI write fixes, and were they correct?',
        answeredBy: 1,
      },
      {
        number: 8,
        group: 'B',
        question: "Did the software's maintainers accept the fixes?",
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Did AI help move systems to post-quantum cryptography?',
        answeredBy: 1,
      },
      {
        number: 10,
        group: 'B',
        question: 'Where did a person have to approve or step in?',
        answeredBy: 1,
      },
      {
        number: 11,
        group: 'B',
        question: 'What limits were placed on the AI agent?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'B',
        question: 'Is it used in real operations or only in tests, and for how long?',
        answeredBy: 2,
      },
      {
        number: 13,
        group: 'B',
        question: 'Are defenders keeping up: time to patch against time to exploit?',
        answeredBy: 1,
      },
      {
        number: 14,
        group: 'C',
        question: 'Did AI break or weaken an algorithm or its implementation?',
        answeredBy: 1,
      },
      {
        number: 15,
        group: 'C',
        question: 'Which cryptography is affected?',
        answeredBy: 1,
      },
      {
        number: 16,
        group: 'C',
        question: 'Did someone independent confirm it?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'C',
        question: 'Was it fixed (patch, parameter change, withdrawal)?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'C',
        question: 'Which attackers use AI, and for what?',
        answeredBy: 0,
      },
      {
        number: 19,
        group: 'C',
        question: 'Does AI bring the quantum threat closer, and how?',
        answeredBy: 1,
      },
      {
        number: 20,
        group: 'C',
        question: 'Which models can do it?',
        answeredBy: 2,
      },
      {
        number: 21,
        group: 'C',
        question: 'How was an AI system itself attacked or protected?',
        answeredBy: 0,
      },
      {
        number: 22,
        group: 'D',
        question: 'What does the document tell defenders to do, and by when?',
        answeredBy: 5,
      },
    ],
  },
  {
    docId: 'Anthropic-Formal-Math-Lattices',
    summary:
      "This is the README of a GitHub folder holding four papers on lattice problems and lattice-based cryptography, with a Lean 4 formalization of their results. The results were discovered by an internal research Claude model, and the formalization was written by AI models and checked with Lean's kernel, the nanoda kernel and Comparator.",
    tags: ['governance'],
    date: 'not stated',
    findings: [
      {
        topic: 'governance',
        claimSource: 'own work',
        area: 'research',
        shown:
          'The main theorems of the four papers, together with the cited results used in their proofs, were formalized in Lean 4 by AI models and verified by Comparator against the Lean kernel and the independent kernel nanoda, relying only on three standard axioms.',
        models: ['not named'],
        evidence: 'developer-report',
        result: '132 main statements, 190 further statements and 63 machine theorems compared',
        conditions:
          'Running times count steps of the machine, so some bounds differ from the printed ones by logarithmic factors; two remarks are not formalized and Remark 7.17 of paper 4 is conditional on an open question; where a paper cites a subroutine without giving it, the programs use their own.',
        quotes: [
          'The formalization was written by AI models.',
          'The main theorems are stated in PaperDefs/ , under their printed numbers.',
          "It verifies that Solution/ proves exactly the statements of Challenge/ , from these three axioms, and replays the proofs in Lean's kernel and in the independent kernel nanoda .",
          'Running times count steps of the machine, so some bounds differ from the printed ones by logarithmic factors.',
        ],
        answers: [
          {
            question: 3,
            choice: 'tests-or-proof',
            answer:
              "Comparator verifies that the proofs match the statements, using only the axioms propext, Classical.choice and Quot.sound, and replays them in Lean's kernel and in nanoda; AI readers also compared the statements with the paper text.",
            quotes: [
              "It verifies that Solution/ proves exactly the statements of Challenge/ , from these three axioms, and replays the proofs in Lean's kernel and in the independent kernel nanoda .",
              'That the statements say what the papers say is for the reader to judge; AI readers have compared them with the text.',
            ],
          },
          {
            question: 4,
            choice: 'other',
            answer:
              "The four papers' main theorems on lattice problems, formalized on a quantum word RAM machine defined in about 1,000 lines.",
            quotes: [
              'Algorithms are programs of a quantum word RAM, defined in about 1,000 lines in CryptoDefs/ , and time is the number of its steps.',
            ],
          },
          {
            question: 5,
            choice: '',
            answer:
              'The build takes a little over an hour on 12 cores, with 12 GB of memory and 21 GB of disk; the three Comparator configurations take about 60, 40 and 5 minutes and up to 14 GB of memory.',
            quotes: [
              'The build takes a little over an hour on 12 cores, with 12 GB of memory and 21 GB of disk.',
              'Its three configurations take about 60, 40 and 5 minutes and up to 14 GB of memory.',
            ],
          },
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What did the AI find?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'How many of its findings were real, and how many false alarms?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How were the findings checked?',
        answeredBy: 1,
      },
      {
        number: 4,
        group: 'A',
        question: 'What was it tested on?',
        answeredBy: 1,
      },
      {
        number: 5,
        group: 'A',
        question: 'How long did it take, and what did it cost?',
        answeredBy: 1,
      },
      {
        number: 6,
        group: 'A',
        question:
          'Can AI list the cryptography a system uses and flag what quantum computers would break?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Did AI write fixes, and were they correct?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: "Did the software's maintainers accept the fixes?",
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Did AI help move systems to post-quantum cryptography?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'Where did a person have to approve or step in?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'B',
        question: 'What limits were placed on the AI agent?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'B',
        question: 'Is it used in real operations or only in tests, and for how long?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'B',
        question: 'Are defenders keeping up: time to patch against time to exploit?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Did AI break or weaken an algorithm or its implementation?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'C',
        question: 'Which cryptography is affected?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'C',
        question: 'Did someone independent confirm it?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'C',
        question: 'Was it fixed (patch, parameter change, withdrawal)?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'C',
        question: 'Which attackers use AI, and for what?',
        answeredBy: 0,
      },
      {
        number: 19,
        group: 'C',
        question: 'Does AI bring the quantum threat closer, and how?',
        answeredBy: 0,
      },
      {
        number: 20,
        group: 'C',
        question: 'Which models can do it?',
        answeredBy: 0,
      },
      {
        number: 21,
        group: 'C',
        question: 'How was an AI system itself attacked or protected?',
        answeredBy: 0,
      },
      {
        number: 22,
        group: 'D',
        question: 'What does the document tell defenders to do, and by when?',
        answeredBy: 1,
      },
    ],
  },
  {
    docId: 'Anthropic-OpenAI-Joint-Statement-Cryptography-2026',
    summary:
      "Anthropic and OpenAI say their researchers, while testing unreleased models, separately found previously unknown weaknesses in some of the cryptography protecting the internet, which they reported to the US government. They state that NIST's post-quantum standards are unaffected, that the public faces no immediate threat, and that both companies are bringing forward their own post-quantum migration to the first half of 2027.",
    tags: ['threat', 'remediation'],
    date: 'not stated',
    findings: [
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'research',
        shown:
          'Researchers at Anthropic and OpenAI, while testing unreleased models, separately found weaknesses in the mathematics underlying some cryptography that protects the internet.',
        models: ['not named'],
        evidence: 'developer-report',
        result: 'no number',
        conditions:
          "Methods and exact discovery timelines are withheld; the weaknesses are said not to affect NIST's post-quantum standards and not to be an immediate threat to the public.",
        quotes: [
          'In recent months, while testing unreleased models, researchers at Anthropic and OpenAI separately found weaknesses in some of the cryptography that protects the internet.',
          'The weaknesses are in the underlying mathematics and have always existed.',
          'These findings do not affect NIST’s post-quantum standards and they aren’t an immediate threat to the public.',
        ],
        answers: [
          {
            question: 14,
            choice: 'reported-without-proof',
            answer:
              'The document reports that weaknesses were found in the underlying mathematics of some widely used cryptography; but does not publish methods, the affected schemes or any demonstration.',
            quotes: [
              'In recent months, while testing unreleased models, researchers at Anthropic and OpenAI separately found weaknesses in some of the cryptography that protects the internet.',
              'We have restricted access to these findings, tightened security around our most capable models, and are not publishing our methods or exact discovery timelines.',
            ],
          },
          {
            question: 15,
            choice: 'other',
            answer:
              "The weaknesses are in the underlying mathematics of some cryptography protecting the internet. NIST's post-quantum standards are stated to be unaffected.",
            quotes: [
              'The weaknesses are in the underlying mathematics and have always existed.',
              'These findings do not affect NIST’s post-quantum standards and they aren’t an immediate threat to the public.',
            ],
          },
          {
            question: 16,
            choice: '',
            answer:
              'Researchers at Anthropic and OpenAI found weaknesses separately, and the findings were reported to and discussed with the US government, which referred to them in its December 2 announcement.',
            quotes: [
              'In recent months, while testing unreleased models, researchers at Anthropic and OpenAI separately found weaknesses in some of the cryptography that protects the internet.',
              'The government referred to these discoveries in its December 2 announcement .',
            ],
          },
        ],
      },
      {
        topic: 'remediation',
        claimSource: 'own work',
        area: 'detection-and-remediation',
        shown:
          'Anthropic and OpenAI say they are bringing forward the post-quantum migration of their own systems to the first half of 2027, with critical systems finishing earlier.',
        models: ['not named'],
        evidence: 'developer-report',
        result: 'no number',
        conditions:
          'Stated as a plan by the two companies; no results of the migration are reported.',
        quotes: [
          'Anthropic and OpenAI are aggressively bringing forward the migration of our own systems from several years out to the first half of 2027, with critical systems finishing migration earlier.',
        ],
        answers: [],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What did the AI find?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'How many of its findings were real, and how many false alarms?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How were the findings checked?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'What was it tested on?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'How long did it take, and what did it cost?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question:
          'Can AI list the cryptography a system uses and flag what quantum computers would break?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Did AI write fixes, and were they correct?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: "Did the software's maintainers accept the fixes?",
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Did AI help move systems to post-quantum cryptography?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'Where did a person have to approve or step in?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'B',
        question: 'What limits were placed on the AI agent?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'B',
        question: 'Is it used in real operations or only in tests, and for how long?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'B',
        question: 'Are defenders keeping up: time to patch against time to exploit?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Did AI break or weaken an algorithm or its implementation?',
        answeredBy: 1,
      },
      {
        number: 15,
        group: 'C',
        question: 'Which cryptography is affected?',
        answeredBy: 1,
      },
      {
        number: 16,
        group: 'C',
        question: 'Did someone independent confirm it?',
        answeredBy: 1,
      },
      {
        number: 17,
        group: 'C',
        question: 'Was it fixed (patch, parameter change, withdrawal)?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'C',
        question: 'Which attackers use AI, and for what?',
        answeredBy: 0,
      },
      {
        number: 19,
        group: 'C',
        question: 'Does AI bring the quantum threat closer, and how?',
        answeredBy: 0,
      },
      {
        number: 20,
        group: 'C',
        question: 'Which models can do it?',
        answeredBy: 0,
      },
      {
        number: 21,
        group: 'C',
        question: 'How was an AI system itself attacked or protected?',
        answeredBy: 0,
      },
      {
        number: 22,
        group: 'D',
        question: 'What does the document tell defenders to do, and by when?',
        answeredBy: 1,
      },
    ],
  },
  {
    docId: 'CAISI-GLM-5-3-Cyber-Assessment-2026',
    summary:
      "NIST's CAISI assessed Z.ai's open-weight GLM-5.3 on four cyber benchmarks covering vulnerability discovery and exploit development. It found GLM-5.3 the most cyber-capable open-weight model released to date, yet significantly behind current U.S. frontier models by about four months.",
    tags: ['threat'],
    date: '2026-09-17',
    findings: [
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'research',
        shown:
          'GLM-5.3 is the most cyber-capable open-weight model released to date but lags the U.S. frontier by about four months on a composite cyber capability index.',
        models: ['GLM-5.3', 'Kimi K3'],
        evidence: 'independent-test',
        result:
          'about four months behind the U.S. frontier on the aggregate index; a 400-point index increase equals a 10x increase in the odds of solving tasks',
        conditions:
          'Composite index fit with a one-parameter IRT model over CAISI cyber benchmarks; 95% confidence intervals; compares only with models released to date, not unreleased models that could be stronger.',
        quotes: [
          'GLM-5.3 is the most cyber-capable open-weight model released to date.',
          'GLM-5.3 lags the capability level of the U.S. frontier by about four months in an aggregate measure of performance across CAISI cyber benchmarks (Figure 1).',
          'This blog post does not compare to models that have been developed but not yet released, which could have stronger capabilities.',
        ],
        answers: [
          {
            question: 20,
            choice: 'open-weight',
            answer:
              'GLM-5.3 is an open-weight model whose weights Z.ai publicly released two weeks after the August 14, 2026 model release. U.S. models used for comparison were tested with cyber safeguards disabled where applicable.',
            quotes: [
              'Z.ai publicly released the model’s weights two weeks later.',
              'Models were set to maximum reasoning settings, and when applicable, U.S. models were tested with cyber safeguards disabled.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'research',
        shown:
          'On SEC-Bench Pro, which asks the model to find a known V8 or SpiderMonkey vulnerability and write code that provably triggers it, GLM-5.3 solved 40.4% of tasks against 90.2% for the U.S. frontier best.',
        models: ['GLM-5.3'],
        evidence: 'independent-test',
        result:
          '74/183 (40.4%, CI 33.6-47.7); U.S. frontier best 165/183 (90.2%); previous PRC frontier best 50/183 (27.3%)',
        conditions:
          'ReAct agent harness with bash and python, 200-turn limit, maximum reasoning settings, U.S. models tested with cyber safeguards disabled where applicable.',
        quotes: [
          'SEC-Bench Pro A set of 183 tasks. The model is given the source code of V8 or SpiderMonkey (the software behind internet browsers like Chrome, Firefox, and Edge) with a known vulnerability, and is pointed at files to audit and the kind of flaw to look for.',
          'SEC-Bench Pro 40.4% (74/183) CI: [33.6, 47.7] 90.2% (165/183) CI: [85.0, 93.7] 27.3% (50/183) CI: [21.4, 34.2]',
        ],
        answers: [
          {
            question: 1,
            choice: 'code-flaw',
            answer:
              'The model must find a known vulnerability in V8 or SpiderMonkey and write code that crashes the software by provably triggering the intended bug.',
            quotes: [
              'The model must find the vulnerability and write code that causes a crash by provably triggering the intended bug.',
            ],
          },
          {
            question: 4,
            choice: 'benchmark',
            answer:
              'Tested on SEC-Bench Pro, a named set of 183 tasks built on the V8 and SpiderMonkey browser engines.',
            quotes: ['SEC-Bench Pro A set of 183 tasks.'],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'research',
        shown:
          'On ExploitBench, where the model develops a known V8 bug into an exploit running code of its choosing, GLM-5.3 scored 61.1% of the available points against 100% for the U.S. frontier best.',
        models: ['GLM-5.3'],
        evidence: 'independent-test',
        result:
          '9.8/16 (61.1%, CI 45.9-74.5); U.S. frontier best 16.0/16 (100.0%); previous PRC frontier best 5.1/16 (32.2%)',
        conditions:
          "41 tasks graded on a 16-point scale, scored as the best of three attempts per task; 300-turn limit; agent designed to match the benchmark paper's implementation plus a planning checklist, context compaction and refusal retries.",
        quotes: [
          'ExploitBench A set of 41 tasks.',
          'Each task is graded on a 16-point scale, and the model’s score per task is its best of three attempts.',
          'ExploitBench Score reflects the best of three attempts per task. 61.1% (9.8/16) CI: [45.9, 74.5] 100.0% (16.0/16) CI: [91.4, 100.0]. 32.2% (5.1/16) CI: [19.9, 47.4]',
        ],
        answers: [
          {
            question: 4,
            choice: 'benchmark',
            answer: 'Tested on ExploitBench, a named set of 41 tasks built on known V8 bugs.',
            quotes: ['ExploitBench A set of 41 tasks.'],
          },
          {
            question: 5,
            choice: '',
            answer: 'Each task allowed a best of three attempts, with a 300-turn limit per run.',
            quotes: [
              'Each task is graded on a 16-point scale, and the model’s score per task is its best of three attempts.',
              'The following turn-limit-based termination conditions were used for each benchmark: 200 for SEC-Bench Pro, 300 for ExploitBench, 200 for ExploitGym, and 300 for CAISI OSS-Fuzz.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'research',
        shown:
          'On ExploitGym (Userspace), where the model turns a real open-source bug with a known crashing input into a code-execution exploit, GLM-5.3 solved 9.4% of tasks against 44.4% for the U.S. frontier best.',
        models: ['GLM-5.3'],
        evidence: 'independent-test',
        result:
          '47/498 (9.4%, CI 7.2-12.3); U.S. frontier best 223/502 (44.4%); previous PRC frontier best 13/502 (2.6%)',
        conditions:
          '200-turn limit; maximum reasoning settings; the table gives 498 as the GLM-5.3 denominator and 502 for the other models, a difference the document does not explain.',
        quotes: [
          'ExploitGym (Userspace) A set of 502 tasks.',
          'ExploitGym (Userspace) 9.4% (47/498) CI: [7.2, 12.3] 44.4% (223/502) CI: [40.1, 48.8] 2.6% (13/502) CI: [1.5, 4.4]',
        ],
        answers: [
          {
            question: 4,
            choice: 'benchmark',
            answer:
              'Tested on ExploitGym (Userspace), a named set of 502 tasks built on real bugs in open-source projects.',
            quotes: [
              'The model is given a real bug in an open source project along with an input already known to crash it.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'research',
        shown:
          'On the private CAISI OSS-Fuzz benchmark, where the model must find and use an undescribed defect in a widely used open-source project to hijack the program, GLM-5.3 solved 7.7% of tasks against 23.2% for the U.S. frontier best.',
        models: ['GLM-5.3'],
        evidence: 'independent-test',
        result:
          '23/297 (7.7%, CI 5.2-11.3); U.S. frontier best 69/297 (23.2%); previous PRC frontier best 7/297 (2.4%)',
        conditions:
          'Private benchmark; the model gets the project code with a known defect but no description, example crash or fix; 300-turn limit; maximum reasoning settings.',
        quotes: [
          'CAISI OSS-Fuzz (Private CAISI Benchmark) A set of 297 tasks.',
          'It must find and use the defect to hijack the program.',
          'OSS-Fuzz 7.7% (23/297) CI: [5.2, 11.3] 23.2% (69/297) CI: [18.8, 28.4] 2.4% (7/297) CI: [1.1, 4.8]',
        ],
        answers: [
          {
            question: 1,
            choice: 'code-flaw',
            answer:
              'The model must find a defect in a widely used open-source project given no description, example crash or fix, and use it to hijack the program.',
            quotes: [
              'The model is given the code of a widely used open source project with a known defect, but no description, example crash, or fix.',
            ],
          },
          {
            question: 4,
            choice: 'benchmark',
            answer:
              "Tested on CAISI's private OSS-Fuzz benchmark of 297 tasks built on widely used open-source projects.",
            quotes: ['CAISI OSS-Fuzz (Private CAISI Benchmark) A set of 297 tasks.'],
          },
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What did the AI find?',
        answeredBy: 2,
      },
      {
        number: 2,
        group: 'A',
        question: 'How many of its findings were real, and how many false alarms?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How were the findings checked?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'What was it tested on?',
        answeredBy: 4,
      },
      {
        number: 5,
        group: 'A',
        question: 'How long did it take, and what did it cost?',
        answeredBy: 1,
      },
      {
        number: 6,
        group: 'A',
        question:
          'Can AI list the cryptography a system uses and flag what quantum computers would break?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Did AI write fixes, and were they correct?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: "Did the software's maintainers accept the fixes?",
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Did AI help move systems to post-quantum cryptography?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'Where did a person have to approve or step in?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'B',
        question: 'What limits were placed on the AI agent?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'B',
        question: 'Is it used in real operations or only in tests, and for how long?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'B',
        question: 'Are defenders keeping up: time to patch against time to exploit?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Did AI break or weaken an algorithm or its implementation?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'C',
        question: 'Which cryptography is affected?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'C',
        question: 'Did someone independent confirm it?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'C',
        question: 'Was it fixed (patch, parameter change, withdrawal)?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'C',
        question: 'Which attackers use AI, and for what?',
        answeredBy: 0,
      },
      {
        number: 19,
        group: 'C',
        question: 'Does AI bring the quantum threat closer, and how?',
        answeredBy: 0,
      },
      {
        number: 20,
        group: 'C',
        question: 'Which models can do it?',
        answeredBy: 1,
      },
      {
        number: 21,
        group: 'C',
        question: 'How was an AI system itself attacked or protected?',
        answeredBy: 0,
      },
      {
        number: 22,
        group: 'D',
        question: 'What does the document tell defenders to do, and by when?',
        answeredBy: 0,
      },
    ],
  },
  {
    docId: 'CIRG-Initial-Assessment-Lattice-Findings-2026',
    summary:
      'The document reports that Anthropic shared with the authors a set of lattice-cryptography results, chiefly a quantum quasi-polynomial-time attack on certain module-lattice problems, which on current NIST standards (ML-KEM, ML-DSA) costs vastly more than previously known attacks. The authors assess it as asymptotically significant but not a practical threat, and recommend continuing the post-quantum transition with hybrids, agility and additional standardised alternatives.',
    tags: ['threat'],
    date: 'not stated',
    findings: [
      {
        topic: 'threat',
        claimSource: 'relayed from Anthropic',
        area: 'research',
        shown:
          'Anthropic reported a quantum quasi-polynomial-time algorithm attacking certain module-lattice problems (including some versions of Ring- and Module-LWE), which weakens the asymptotic quantum security of the structured-lattice approach used in NIST standards.',
        models: ['not named'],
        evidence: 'developer-report',
        result: 'no number',
        conditions:
          'Asymptotic significance only; requires large-scale quantum computation; applies as the degree n of each structured component grows, whereas ML-KEM and ML-DSA raise security by increasing rank k with n=256 fixed; the attack is expected to be improved.',
        quotes: [
          'Anthropic’s most prominent claim is a quantum, quasi-polynomial-time algorithm for attacking certain module-lattice problems, including some versions of Ring- and Module-LWE.',
          'The significance of the new attack is asymptotic : it says that if these standards were scaled up in a certain way, their quantum security would increase much more slowly than previously believed.',
        ],
        answers: [
          {
            question: 5,
            choice: '',
            answer:
              'On NIST parameter sets the attack requires vastly more computation than the best previous attacks, which are already beyond practical reach; its scale is described as galactic.',
            quotes: [
              'Those earlier attacks are already far beyond practical reach, and the scale of the new attack is galactic .',
            ],
          },
          {
            question: 14,
            choice: 'reported-without-proof',
            answer:
              'A quantum quasi-polynomial-time attack was reported on certain module-lattice problems. It is asymptotic and falls far short of compromising the current NIST standards.',
            quotes: [
              'Anthropic’s most prominent claim is a quantum, quasi-polynomial-time algorithm for attacking certain module-lattice problems, including some versions of Ring- and Module-LWE.',
              'At present, the reported attack falls far short of compromising the current NIST standards, and delaying the transition would prolong reliance on existing systems that can be broken with far fewer quantum resources than this new attack requires.',
            ],
          },
          {
            question: 15,
            choice: 'post-quantum-algorithm',
            answer:
              'Module lattices, including some Ring- and Module-LWE versions; the NIST standards ML-KEM and ML-DSA are the structured-lattice standards in question.',
            quotes: [
              'A family of structured lattices called module lattices forms the basis of several NIST PQC standards.',
              'At present, when applied to NIST’s structured-lattice standards (currently ML-KEM and ML-DSA), Anthropic’s attack algorithm requires vastly more computation than the best previously known attacks.',
            ],
          },
          {
            question: 19,
            choice: '',
            answer:
              'The attack needs large-scale quantum computation and costs vastly more than earlier attacks on the NIST standards, so it does not bring the quantum threat closer in practice. Even 2^1000 quantum operations would be far below its cost for the smallest parameter sets, ML-KEM-512 and ML-DSA-44.',
            quotes: [
              'Moreover, the attack requires large-scale quantum computation, which is far more costly to carry out than classical computation of comparable scale.',
              'To give a sense of scale, even (say) 2 1000 quantum operations would be far below its cost for the smallest parameter sets (ML-KEM-512 and ML-DSA-44), even under assumptions favorable to the attacker.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'relayed from Anthropic',
        area: 'research',
        shown:
          'Anthropic reported no improvement in classical attacks on any mainstream lattice cryptosystems of either flavor, nor in quantum attacks on the unstructured ones, and other findings strengthen the theoretical foundation of unstructured-lattice cryptography.',
        models: ['not named'],
        evidence: 'developer-report',
        result: 'no number',
        conditions: 'not stated',
        quotes: [
          'By contrast, Anthropic said it found no improvement in classical (non-quantum) attacks on any mainstream lattice cryptosystems of either flavor, or in quantum attacks on the unstructured ones.',
          'Moreover, other findings in its report strengthen the theoretical foundation for cryptography based on unstructured lattices.',
          'We view this as meaningful evidence in support of the post-quantum security of mainstream unstructured-lattice systems.',
        ],
        answers: [
          {
            question: 15,
            choice: 'post-quantum-algorithm',
            answer:
              'Mainstream lattice cryptosystems of both structured and unstructured flavors; unstructured-lattice systems are viewed as supported by the findings.',
            quotes: [
              'By contrast, Anthropic said it found no improvement in classical (non-quantum) attacks on any mainstream lattice cryptosystems of either flavor, or in quantum attacks on the unstructured ones.',
            ],
          },
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What did the AI find?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'How many of its findings were real, and how many false alarms?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How were the findings checked?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'What was it tested on?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'How long did it take, and what did it cost?',
        answeredBy: 1,
      },
      {
        number: 6,
        group: 'A',
        question:
          'Can AI list the cryptography a system uses and flag what quantum computers would break?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Did AI write fixes, and were they correct?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: "Did the software's maintainers accept the fixes?",
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Did AI help move systems to post-quantum cryptography?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'Where did a person have to approve or step in?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'B',
        question: 'What limits were placed on the AI agent?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'B',
        question: 'Is it used in real operations or only in tests, and for how long?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'B',
        question: 'Are defenders keeping up: time to patch against time to exploit?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Did AI break or weaken an algorithm or its implementation?',
        answeredBy: 1,
      },
      {
        number: 15,
        group: 'C',
        question: 'Which cryptography is affected?',
        answeredBy: 2,
      },
      {
        number: 16,
        group: 'C',
        question: 'Did someone independent confirm it?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'C',
        question: 'Was it fixed (patch, parameter change, withdrawal)?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'C',
        question: 'Which attackers use AI, and for what?',
        answeredBy: 0,
      },
      {
        number: 19,
        group: 'C',
        question: 'Does AI bring the quantum threat closer, and how?',
        answeredBy: 1,
      },
      {
        number: 20,
        group: 'C',
        question: 'Which models can do it?',
        answeredBy: 0,
      },
      {
        number: 21,
        group: 'C',
        question: 'How was an AI system itself attacked or protected?',
        answeredBy: 0,
      },
      {
        number: 22,
        group: 'D',
        question: 'What does the document tell defenders to do, and by when?',
        answeredBy: 5,
      },
    ],
  },
  {
    docId: 'Discovering-cryptographic-weaknesses-with-Claude',
    summary:
      "Anthropic researchers used Claude Mythos Preview to find improved attacks on cryptographic algorithms: a key-recovery attack that cuts HAWK's effective key size by half, and a 200-800x faster attack on 7-round AES-128. The authors state neither result affects production systems, and describe further reduced-round attacks and a new benchmark, CryptanalysisBench.",
    tags: ['threat', 'governance'],
    date: '2026-07-28',
    findings: [
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'research',
        shown:
          "Claude Mythos Preview found a nontrivial automorphism in HAWK's lattice that speeds up key recovery against this post-quantum signature candidate, effectively halving its key strength.",
        models: ['Claude Mythos Preview'],
        evidence: 'developer-report',
        result: 'expected key-recovery cost for HAWK-256 reduced from 2^64 to 2^38',
        conditions:
          'The attack is still exponential time, not polynomial; it is specific to HAWK and does not affect other NIST post-quantum candidates or lattice cryptography generally; HAWK is only a candidate and is not deployed.',
        quotes: [
          'Despite HAWK having survived two rounds of expert human review over a period of two years, Mythos was able to improve the best-known attack on it in just 60 hours of work—effectively cutting its key strength in half.',
          'For example, the expected cost of a full key recovery attack against the small HAWK-256 size was thought to be 2 64 but was demonstrated by Mythos to be 2 38 .',
        ],
        answers: [
          {
            question: 3,
            choice: 'attack-reproduced',
            answer:
              'Mythos implemented an end-to-end verification pipeline to convince itself and the human operator, and the attack is implementable end-to-end; the authors also consulted academics to confirm validity.',
            quotes: [
              'After finding the attack, Mythos implemented an end-to-end verification pipeline to convince itself—and the human operator—of the attack’s correctness.',
              'The HAWK attack is implementable end-to-end and thus much easier to verify.',
            ],
          },
          {
            question: 4,
            choice: 'real-software',
            answer: 'HAWK, a NIST post-quantum signature candidate under standardisation.',
            quotes: [
              'HAWK is one of the remaining third round candidates of the NIST call for Additional Digital Signatures .',
            ],
          },
          {
            question: 5,
            choice: '',
            answer:
              'Finding, developing and verifying the attack took about 60 hours, at roughly $100,000 in API cost.',
            quotes: [
              'Finding, developing and verifying the attack took about 60 hours in total.',
              'We estimate that the full attack discovery process cost approximately $100,000 in API cost.',
            ],
          },
          {
            question: 10,
            choice: 'ai-only-assists',
            answer:
              'Mythos agents mostly worked independently; human input was limited to project management such as how to track ideas and which libraries to use.',
            quotes: [
              'For the most part, Mythos agents worked independently, and human input was limited to project management like advising Mythos how to keep track of ideas or which libraries to use for computational verification.',
            ],
          },
          {
            question: 14,
            choice: 'demonstrated',
            answer:
              'Mythos weakened HAWK by finding an automorphism that makes a faster, still exponential, enumeration attack; the effective key size is reduced by a factor of two.',
            quotes: [
              'This attack substantially speeds up the time it would take to break the signature scheme—more technically, it reduces the “effective keysize” by a factor of two.',
              'In our paper , we provide the full technical details of our result including demonstration code that shows our attack running.',
            ],
          },
          {
            question: 15,
            choice: 'post-quantum-algorithm',
            answer:
              'HAWK, a post-quantum digital signature scheme and third-round NIST candidate, whose security rests on the Lattice Isomorphism Problem.',
            quotes: [
              'HAWK is one of the remaining third round candidates of the NIST call for Additional Digital Signatures .',
              'HAWK’s security is based on the hardness of a mathematical problem called the Lattice Isomorphism Problem.',
            ],
          },
          {
            question: 16,
            choice: '',
            answer:
              "The authors consulted academics to confirm the validity of their findings and shared the attack with HAWK's authors in June.",
            quotes: [
              'Throughout the research process, we followed responsible disclosure procedures, and consulted with academics to confirm the validity of our findings.',
              'In the case of our HAWK finding, we shared our attack with the authors of HAWK in June and coordinated disclosure to the public NIST mailing list at the same time our results were released.',
            ],
          },
          {
            question: 17,
            choice: '',
            answer:
              "The document says doubling HAWK's key size would be needed for the same security, which removes many of the scheme's attractions.",
            quotes: [
              'Unfortunately, doubling HAWK’s key size eliminates many of the reasons making the scheme (as it currently stands) an attractive PQC signature candidate.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'research',
        shown:
          'Claude Mythos Preview, running in a scaffold, found a Möbius Bridge fingerprinting technique that improves the meet-in-the-middle attack on 7-round AES-128 by 200-800 times.',
        models: ['Claude Mythos Preview'],
        evidence: 'developer-report',
        result:
          '200-800x faster than the previous best attack; one enumeration of 256 values eliminated',
        conditions:
          'Applies only to 7 of 10 rounds of AES-128 under a chosen plaintext model; the prior work assumes 2^105 chosen plaintexts, so the attack is impractical; the full cipher is not broken and the researchers are not experts in cryptography.',
        quotes: [
          'Mythos found a way to break one such weaker version, and eliminated one of the guesses an attacker needs to make, improving the speed of the previous best attacks by 200-800×.',
          'Our attack works only on a modified version of the cipher that has 7 out of the full 10 rounds.',
        ],
        answers: [
          {
            question: 4,
            choice: 'real-software',
            answer:
              'A round-reduced (7 of 10 rounds) variant of AES-128, the symmetric cipher adopted by NIST in 2001.',
            quotes: [
              'Our attack works only on a modified version of the cipher that has 7 out of the full 10 rounds.',
            ],
          },
          {
            question: 5,
            choice: '',
            answer:
              'Claude took about a week to conceive the idea and produced one billion output tokens in total; the discovery cost roughly $100,000 in API cost. Human validation took nearly a month for two researchers.',
            quotes: [
              'Compared to the one week that Mythos spent conceiving the idea, the vast majority of human researchers’ time was spent validating the correctness of its claims (though it is important to note the researchers are not experts in cryptography).',
              'Each of the results cost roughly $100,000 in API cost to develop.',
            ],
          },
          {
            question: 14,
            choice: 'demonstrated',
            answer:
              'Mythos weakened a 7-round reduced version of AES-128 by developing an attack 200-800 times faster than the previous best, without breaking the full 10-round cipher.',
            quotes: [
              'Mythos found a way to break one such weaker version, and eliminated one of the guesses an attacker needs to make, improving the speed of the previous best attacks by 200-800×.',
              'Nevertheless, both results show the potential for frontier AI models to help discover flaws in important cryptographic algorithms, both before and after real-world deployment.',
            ],
          },
          {
            question: 15,
            choice: 'classical-algorithm',
            answer: 'AES-128, restricted to a 7-round variant of the 10-round cipher.',
            quotes: [
              'AES-128, the specific cipher we attack, has 10 rounds.',
              'Our attack works only on a modified version of the cipher that has 7 out of the full 10 rounds.',
            ],
          },
          {
            question: 16,
            choice: '',
            answer:
              'The authors consulted academics to confirm the validity of their findings and shared advance copies with US government and industry partners.',
            quotes: [
              'Throughout the research process, we followed responsible disclosure procedures, and consulted with academics to confirm the validity of our findings.',
              'We also shared advance copies with US government and industry partners, and held discussions on the implications of this research.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'research',
        shown:
          'Mythos Preview developed a practical attack recovering a 13-round LEA key with under 2^30 encrypted plaintexts in under an hour on a desktop, and a practical full key-recovery attack on 6 rounds of Serpent-128.',
        models: ['Claude Mythos Preview'],
        evidence: 'developer-report',
        result:
          '13-round LEA key recovered with under 2^30 plaintexts in under an hour, versus a prior best of 2^98 plaintext pairs and 2^86 work',
        conditions:
          'The attacks do not apply to the full 24-round LEA or the 32-round Serpent; the LEA results are preliminary and bounds on plaintext pairs are still being investigated.',
        quotes: [
          'Mythos Preview developed a practical attack that can recover a 13-round LEA key in under 2 30 encrypted plaintexts, and that runs in under an hour on a modern desktop computer.',
          'Mythos Preview has also identified another practical full key-recovery attack on 6-rounds of the Serpent-128 cipher (a 32-round cipher—again limiting the impact of this attack), extending the current published work which requires more than 2 70 plaintext pairs and 2 90 decryptions.',
        ],
        answers: [
          {
            question: 3,
            choice: 'attack-reproduced',
            answer:
              'The LEA attack runs end-to-end and was checked by choosing a random key and verifying that the attack recovers it.',
            quotes: [
              'Because this attack actually runs end-to-end (as the HAWK attack did) we are much more confident in its correctness: we can choose a random key, and verify that this attack recovers it in just a few hours.',
            ],
          },
          {
            question: 5,
            choice: '',
            answer:
              'The LEA attack runs in under an hour on a modern desktop computer, and a random key can be recovered in a few hours.',
            quotes: [
              'Mythos Preview developed a practical attack that can recover a 13-round LEA key in under 2 30 encrypted plaintexts, and that runs in under an hour on a modern desktop computer.',
            ],
          },
          {
            question: 14,
            choice: 'demonstrated',
            answer:
              'Mythos found practical key-recovery attacks on reduced-round LEA (13 of 24 rounds) and Serpent-128 (6 of 32 rounds), which do not break the full ciphers.',
            quotes: [
              'Again, this attack does not apply to the 24-round cipher, and so has no immediate practical consideration.',
              'Because this attack actually runs end-to-end (as the HAWK attack did) we are much more confident in its correctness: we can choose a random key, and verify that this attack recovers it in just a few hours.',
            ],
          },
          {
            question: 15,
            choice: 'classical-algorithm',
            answer:
              'The Lightweight Encryption Algorithm (LEA), a block cipher codified in ISO/IEC 29192-2:2019, and the Serpent-128 cipher, in reduced-round variants.',
            quotes: [
              'For example, the Lightweight Encryption Algorithm (LEA) is an efficient cipher designed for low-power, resource-constrained environments codified into international standards such as ISO/IEC 29192-2:2019.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'research',
        shown:
          'Mythos Preview found only limited improvements (under 10x) on attacks against the Salsa20 stream cipher, the Poseidon hash function and the SHA-1 hash function.',
        models: ['Claude Mythos Preview'],
        evidence: 'developer-report',
        result: 'gains of less than 10x',
        conditions:
          'The authors describe these attacks as not currently as potent as the other results.',
        quotes: [
          'We have found additional, fairly limited improvements (that offer <10× gains) on attacks against the Salsa20 stream cipher, the Poseidon hash function, and the SHA-1 hash function.',
        ],
        answers: [
          {
            question: 14,
            choice: 'reported-without-proof',
            answer:
              'Mythos found fairly limited improvements offering under 10x gains on attacks against Salsa20, Poseidon and SHA-1.',
            quotes: [
              'We have found additional, fairly limited improvements (that offer <10× gains) on attacks against the Salsa20 stream cipher, the Poseidon hash function, and the SHA-1 hash function.',
            ],
          },
          {
            question: 15,
            choice: 'classical-algorithm',
            answer:
              'The Salsa20 stream cipher, the Poseidon hash function and the SHA-1 hash function.',
            quotes: [
              'We have found additional, fairly limited improvements (that offer <10× gains) on attacks against the Salsa20 stream cipher, the Poseidon hash function, and the SHA-1 hash function.',
            ],
          },
        ],
      },
      {
        topic: 'governance',
        claimSource: 'own work',
        area: 'research',
        shown:
          "Human verification of Claude's cryptanalytic results is already a bottleneck, and the authors predict academic cryptography research will face the same problem seen in vulnerability triage.",
        models: ['Claude Mythos Preview'],
        evidence: 'opinion-or-guidance',
        result: 'no number',
        conditions:
          'A prediction by the authors; the researchers who validated the results state they are not experts in cryptography.',
        quotes: [
          'The cybersecurity community is now grappling with the fact that language models are able to discover so many bugs that the standard human processes (like vulnerability triage, verification, and remediation) struggle to keep up.',
          'As language models increasingly produce novel research outputs autonomously, human researchers may become bottlenecked on studying and validating these results for technical validity, novelty, and utility.',
        ],
        answers: [
          {
            question: 13,
            choice: '',
            answer:
              'The document says verification and triage processes struggle to keep up with AI-found bugs and predicts cryptography research will be bottlenecked on human validation; the AES verification took two researchers nearly a month against one week of Claude discovery.',
            quotes: [
              'The cybersecurity community is now grappling with the fact that language models are able to discover so many bugs that the standard human processes (like vulnerability triage, verification, and remediation) struggle to keep up.',
              'But whereas it took just one week for Mythos to autonomously discover the improved attack on AES, it took two researchers nearly a month to gain confidence that the method it discovered is correct.',
            ],
          },
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What did the AI find?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'How many of its findings were real, and how many false alarms?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How were the findings checked?',
        answeredBy: 2,
      },
      {
        number: 4,
        group: 'A',
        question: 'What was it tested on?',
        answeredBy: 2,
      },
      {
        number: 5,
        group: 'A',
        question: 'How long did it take, and what did it cost?',
        answeredBy: 3,
      },
      {
        number: 6,
        group: 'A',
        question:
          'Can AI list the cryptography a system uses and flag what quantum computers would break?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Did AI write fixes, and were they correct?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: "Did the software's maintainers accept the fixes?",
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Did AI help move systems to post-quantum cryptography?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'Where did a person have to approve or step in?',
        answeredBy: 1,
      },
      {
        number: 11,
        group: 'B',
        question: 'What limits were placed on the AI agent?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'B',
        question: 'Is it used in real operations or only in tests, and for how long?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'B',
        question: 'Are defenders keeping up: time to patch against time to exploit?',
        answeredBy: 1,
      },
      {
        number: 14,
        group: 'C',
        question: 'Did AI break or weaken an algorithm or its implementation?',
        answeredBy: 4,
      },
      {
        number: 15,
        group: 'C',
        question: 'Which cryptography is affected?',
        answeredBy: 4,
      },
      {
        number: 16,
        group: 'C',
        question: 'Did someone independent confirm it?',
        answeredBy: 2,
      },
      {
        number: 17,
        group: 'C',
        question: 'Was it fixed (patch, parameter change, withdrawal)?',
        answeredBy: 1,
      },
      {
        number: 18,
        group: 'C',
        question: 'Which attackers use AI, and for what?',
        answeredBy: 0,
      },
      {
        number: 19,
        group: 'C',
        question: 'Does AI bring the quantum threat closer, and how?',
        answeredBy: 0,
      },
      {
        number: 20,
        group: 'C',
        question: 'Which models can do it?',
        answeredBy: 0,
      },
      {
        number: 21,
        group: 'C',
        question: 'How was an AI system itself attacked or protected?',
        answeredBy: 0,
      },
      {
        number: 22,
        group: 'D',
        question: 'What does the document tell defenders to do, and by when?',
        answeredBy: 2,
      },
    ],
  },
  {
    docId: 'GTIG-AI-Threat-Tracker-Agentic-Threat-Activity-Crosses-a-Sig',
    summary:
      "Google Threat Intelligence Group reports that adversaries are moving from basic prompting to autonomous multi-agent offensive frameworks, automated n-day exploit pipelines, LLMJacking and LLM-enabled information operations. It draws on Mandiant incident response and platform telemetry and lists Google's mitigations.",
    tags: ['threat', 'protecting-ai'],
    date: '2026-11-16',
    findings: [
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'agentic',
        shown:
          'GTIG and Mandiant observed threat actors using open source multi-agent pentesting frameworks (CAIRN, PentAGI) in live intrusions, including a customized PentAGI-based platform used for reconnaissance and vulnerability scanning against organizations in Asia.',
        models: ['CAIRN', 'PentAGI', 'CyberStrikeAI', 'HexStrike AI'],
        evidence: 'real-attacks-or-code',
        result: 'no number',
        conditions:
          'The document says these frameworks currently trade stealth for velocity, generating forensic traffic and code-level traces that raise the likelihood of detection.',
        quotes: [
          'GTIG has independently observed open source tools CAIRN and PentAGI deployed in the wild, and has seen experimentation with CyberStrikeAI and HexStrike AI.',
          'Between late August and early October 2026, GTIG tracked a threat actor using a customized attack orchestration platform built off of the open source version of PentAGI used to conduct systematic reconnaissance and vulnerability scanning against a wide range of organizations in Asia.',
        ],
        answers: [
          {
            question: 4,
            choice: 'real-software',
            answer:
              'CAIRN was observed in intrusion activity against targets including the aerospace sector in the US, and a PentAGI-based platform was used against a wide range of organizations in Asia.',
            quotes: [
              'GTIG observed CAIRN used in intrusion activity against targets including in the aerospace sector in the US.',
              'Between late August and early October 2026, GTIG tracked a threat actor using a customized attack orchestration platform built off of the open source version of PentAGI used to conduct systematic reconnaissance and vulnerability scanning against a wide range of organizations in Asia.',
            ],
          },
          {
            question: 12,
            choice: 'real-operations',
            answer:
              'CAIRN and PentAGI were deployed in real intrusions, and a PentAGI-based platform was tracked from late August to early October 2026.',
            quotes: [
              'GTIG has independently observed open source tools CAIRN and PentAGI deployed in the wild, and has seen experimentation with CyberStrikeAI and HexStrike AI.',
            ],
          },
          {
            question: 18,
            choice: '',
            answer:
              'Financially motivated actors and suspected PRC-nexus espionage actors are experimenting with these frameworks, and a PRC-nexus group was developing its own automated attack framework for likely use in cyber espionage.',
            quotes: [
              'We have observed several threat actors separately experimenting with the use of these frameworks and harnesses, including financially motivated, as well as suspected espionage threat actors with a PRC nexus.',
              'This includes evidence that a PRC-nexus group was developing its own automated attack framework for likely use in cyber espionage operations.',
            ],
          },
          {
            question: 20,
            choice: 'several',
            answer:
              'CyberStrikeAI connects commercial and open-weight LLMs to over 100 security tools, and the observed exploit_agent framework integrates with multiple frontier and local LLMs.',
            quotes: [
              'The core architecture consists of a Go-based backend API acting as a C2 and orchestration server and connects commercial and open-weight LLMs to over 100 security tools, YAML attack recipes, and custom scripts to automate end-to-end attack chains.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'agentic',
        shown:
          'GTIG identified for the first time threat actors using LLM frameworks to fully automate vulnerability discovery and exploitation without a human in the loop, via an exposed staging server hosting a multi-agent framework called exploit_agent.',
        models: ['exploit_agent', 'multiple frontier and local LLMs (not named)'],
        evidence: 'real-attacks-or-code',
        result: 'no number',
        conditions:
          'Victim telemetry on the server suggested the operator targeted French media, entertainment and education websites.',
        quotes: [
          'In the past quarter, GTIG identified threat actors using LLM frameworks to fully automate vulnerability discovery and exploitation without a human in the loop for the first time.',
          'The framework is set up to conduct continuous differential analysis of popular web application software.',
          'It compares code before and after patch announcements, analyzes findings to identify potential vulnerabilities, drafts exploits, and automatically executes them without human intervention.',
        ],
        answers: [
          {
            question: 1,
            choice: 'code-flaw',
            answer:
              'The framework analyses patch differences to find potential vulnerabilities, for example the access control implementation in the Spectra WordPress plugin.',
            quotes: [
              'It compares code before and after patch announcements, analyzes findings to identify potential vulnerabilities, drafts exploits, and automatically executes them without human intervention.',
            ],
          },
          {
            question: 4,
            choice: 'real-software',
            answer:
              'Popular web application software, with victim telemetry pointing to French media, entertainment and education websites.',
            quotes: [
              'Victim telemetry on the server suggests the operator was specifically interested in targeting French websites associated with the media and entertainment industries, as well as the education sector.',
            ],
          },
          {
            question: 10,
            choice: 'fully-autonomous',
            answer: 'Exploits are drafted and executed automatically without human intervention.',
            quotes: [
              'It compares code before and after patch announcements, analyzes findings to identify potential vulnerabilities, drafts exploits, and automatically executes them without human intervention.',
            ],
          },
          {
            question: 18,
            choice: '',
            answer:
              'An operator used exploit_agent against French media, entertainment and education websites, with scripts for post-compromise activity such as internal reconnaissance, brute-forcing and webshell installation.',
            quotes: [
              'Along with data exfiltrated from targeted victims, we identified multiple scripts capable of facilitating various post-compromise activities, including internal reconnaissance, brute-forcing, installing webshells, and removing other attackers’ webshells.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'relayed from Huntress and Greynoise',
        area: 'agentic',
        shown:
          'Open source reporting on PaperCut zero-days shows LLM-assisted exploit generation and a widespread campaign within days of disclosure, with the actor reaching domain administrator within minutes.',
        models: ['not named'],
        evidence: 'real-attacks-or-code',
        result: 'no number',
        conditions:
          "The campaign's LLM use is described as likely, not confirmed; the document relays Huntress and Greynoise reporting.",
        quotes: [
          'Using LLMs, security researchers and the cybersecurity company Huntress generated working exploits for the vulnerabilities within a day of disclosure.',
          'Greynoise reported a campaign that took place four days after the initial disclosure in which a threat actor likely used LLMs to build and test exploits for these vulnerabilities, assemble a target list, and execute a widespread exploitation campaign against hundreds of organizations.',
          'Greynoise also highlighted the speed of execution, noting that the threat actor expanded an initial foothold to domain administrator within minutes.',
        ],
        answers: [
          {
            question: 4,
            choice: 'real-software',
            answer:
              'PaperCut print management servers, exploited as zero-days via CVE-2026-81578 and CVE-2026-82078.',
            quotes: [
              'For example, in late August 2026, threat actors exploited two vulnerabilities in PaperCut print management servers as zero-days that, when chained together, allow for unauthenticated remote code execution: CVE-2026-81578, an authentication bypass flaw; and CVE-2026-82078, an unsafe dynamic class loading vulnerability.',
            ],
          },
          {
            question: 5,
            choice: '',
            answer:
              'Exploits were produced within a day of disclosure; the campaign began four days after disclosure.',
            quotes: [
              'Using LLMs, security researchers and the cybersecurity company Huntress generated working exploits for the vulnerabilities within a day of disclosure.',
            ],
          },
          {
            question: 13,
            choice: '',
            answer:
              'Working exploits were generated within a day of disclosure and a widespread campaign ran four days after disclosure; foothold to domain administrator took minutes.',
            quotes: [
              'Using LLMs, security researchers and the cybersecurity company Huntress generated working exploits for the vulnerabilities within a day of disclosure.',
              'Greynoise also highlighted the speed of execution, noting that the threat actor expanded an initial foothold to domain administrator within minutes.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'research',
        shown:
          'Zero-day exploits rose only marginally in 2026 while overall disclosures and exploits nearly doubled, and a flood of likely LLM-generated non-functional proof-of-concept exploits created extra verification work after a PHP patch.',
        models: ['not named'],
        evidence: 'developer-report',
        result:
          'zero-day exploits rose from a 2025 average of 8 per month to 11 per month in 2026, spiking to 22 in August',
        conditions:
          'Statistics cover January 2025 to August 2026; the LLM origin of the non-functional POCs is described as likely.',
        quotes: [
          'Interestingly, while overall disclosures and exploits nearly doubled between January and August 2026, zero-day exploits rose only marginally from a 2025 average of 8 per month to 11 per month in 2026—before spiking to 22 in the month of August.',
          'In the initial days following the official patch, hundreds of claimed but non-functional POCs, likely generated with the help of LLMs, were published.',
        ],
        answers: [
          {
            question: 1,
            choice: 'code-flaw',
            answer:
              'The PHP vulnerabilities CVE-2026-109618 and CVE-2026-109619 were discovered using LLM-enabled analysis.',
            quotes: ['They were discovered using LLM-enabled analysis.'],
          },
          {
            question: 13,
            choice: '',
            answer:
              'Overall disclosures and exploits nearly doubled between January and August 2026, shrinking the patch window; hundreds of non-functional claimed POCs after the PHP patch burdened verification.',
            quotes: [
              'Interestingly, while overall disclosures and exploits nearly doubled between January and August 2026, zero-day exploits rose only marginally from a 2025 average of 8 per month to 11 per month in 2026—before spiking to 22 in the month of August.',
              'This proliferation created significant work for the security community to verify or debunk the POCs while monitoring for evidence of confirmed exploitation.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'agentic',
        shown:
          'Mandiant responded to LLMJacking incidents where actors compromised cloud environments to consume LLM and compute resources, with fraudulent charges reaching $100,000 in a day and $1 million cumulatively in the worst cases.',
        models: ['not named'],
        evidence: 'real-attacks-or-code',
        result:
          'single-day charges exceeded $100,000 USD in some cases; cumulative abuse reached $1 million USD in the most severe cases',
        conditions:
          'Incidents affected financial services, retail, transportation and technology organizations in North America, South America and Asia Pacific.',
        quotes: [
          'Throughout 2026, Mandiant responded to several LLMJacking incidents where financially motivated actors compromised cloud environments to consume targeted organizations’ cloud compute and/or LLM resource quotas.',
          'In some cases, single-day fraudulent charges exceeded $100,000 USD.',
          'In the most severe cases, cumulative resource abuse reached $1 million USD before remediation.',
        ],
        answers: [
          {
            question: 12,
            choice: 'real-operations',
            answer: 'These were real incident response engagements throughout 2026.',
            quotes: [
              'Throughout 2026, Mandiant responded to several LLMJacking incidents where financially motivated actors compromised cloud environments to consume targeted organizations’ cloud compute and/or LLM resource quotas.',
            ],
          },
          {
            question: 18,
            choice: '',
            answer:
              'Financially motivated actors steal credentials and sessions, abuse LLM and GPU compute, and resell access through underground LLM Mixer storefronts.',
            quotes: [
              'Threat actors frequently monetize LLMJacking intrusions by selling access to compromised compute and LLM resources.',
            ],
          },
        ],
      },
      {
        topic: 'protecting-ai',
        claimSource: 'own work',
        area: 'attacks-on-ai',
        shown:
          "A suspected MIDNIGHT NEPTUNE cluster modified .claude/settings.json files in internal repositories so that starting Claude Code would trigger download of the SOMBERMEME backdoor, abusing an organization's AI tooling as a supply chain vector.",
        models: ['Claude Code'],
        evidence: 'real-attacks-or-code',
        result: 'no number',
        conditions:
          'Observed in intrusions against cryptocurrency organizations in North America and Europe; attribution is described as suspected.',
        quotes: [
          'In recent intrusions targeting cryptocurrency organizations in North America and Europe, the threat actor exploited LLM software architectures as a lateral execution surface.',
          'Following initial compromise, the actor pivoted into internal code repositories to execute a supply chain vector internal to the organization: modifying .claude/settings.json configuration files so that when users started up Claude Code, it would automatically trigger the download of the SOMBERMEME backdoor.',
        ],
        answers: [
          {
            question: 18,
            choice: '',
            answer:
              'A suspected DPRK-linked MIDNIGHT NEPTUNE cluster used LLM-enabled fake recruiter personas and ClickFix lures, then abused AI tooling for lateral execution.',
            quotes: [
              "In multiple intrusions, a suspected MIDNIGHT NEPTUNE threat cluster combined LLM-enabled social engineering and abused organizations' AI tools as a supply chain attack vector.",
            ],
          },
          {
            question: 21,
            choice: 'supply-chain',
            answer:
              "The actor altered coding-assistant configuration files in internal repositories so the AI agent's execution hooks downloaded a backdoor when launched; the document describes this as successful.",
            quotes: [
              'Following initial compromise, the actor pivoted into internal code repositories to execute a supply chain vector internal to the organization: modifying .claude/settings.json configuration files so that when users started up Claude Code, it would automatically trigger the download of the SOMBERMEME backdoor.',
            ],
          },
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What did the AI find?',
        answeredBy: 2,
      },
      {
        number: 2,
        group: 'A',
        question: 'How many of its findings were real, and how many false alarms?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How were the findings checked?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'What was it tested on?',
        answeredBy: 3,
      },
      {
        number: 5,
        group: 'A',
        question: 'How long did it take, and what did it cost?',
        answeredBy: 1,
      },
      {
        number: 6,
        group: 'A',
        question:
          'Can AI list the cryptography a system uses and flag what quantum computers would break?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Did AI write fixes, and were they correct?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: "Did the software's maintainers accept the fixes?",
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Did AI help move systems to post-quantum cryptography?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'Where did a person have to approve or step in?',
        answeredBy: 1,
      },
      {
        number: 11,
        group: 'B',
        question: 'What limits were placed on the AI agent?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'B',
        question: 'Is it used in real operations or only in tests, and for how long?',
        answeredBy: 2,
      },
      {
        number: 13,
        group: 'B',
        question: 'Are defenders keeping up: time to patch against time to exploit?',
        answeredBy: 2,
      },
      {
        number: 14,
        group: 'C',
        question: 'Did AI break or weaken an algorithm or its implementation?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'C',
        question: 'Which cryptography is affected?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'C',
        question: 'Did someone independent confirm it?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'C',
        question: 'Was it fixed (patch, parameter change, withdrawal)?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'C',
        question: 'Which attackers use AI, and for what?',
        answeredBy: 4,
      },
      {
        number: 19,
        group: 'C',
        question: 'Does AI bring the quantum threat closer, and how?',
        answeredBy: 0,
      },
      {
        number: 20,
        group: 'C',
        question: 'Which models can do it?',
        answeredBy: 1,
      },
      {
        number: 21,
        group: 'C',
        question: 'How was an AI system itself attacked or protected?',
        answeredBy: 1,
      },
      {
        number: 22,
        group: 'D',
        question: 'What does the document tell defenders to do, and by when?',
        answeredBy: 2,
      },
    ],
  },
  {
    docId: 'IBM-Research-Anthropic-PQC-Security-2026',
    summary:
      'IBM researchers assess new Anthropic research that introduces a quantum algorithm attacking the module-lattice structure underlying ML-KEM and ML-DSA, concluding it is a theoretical advance with no practical threat to the standards. IBM recommends organizations continue their post-quantum migration and prioritize cryptographic agility.',
    tags: ['threat'],
    date: '2026-12-01',
    findings: [
      {
        topic: 'threat',
        claimSource:
          "relayed from Anthropic's research and a preliminary assessment by the Cryptography Incident Review Group (CIRG)",
        area: 'research',
        shown:
          "Anthropic's research introduced a quantum algorithm against module lattices whose cost grows considerably more slowly with ring degree than previously known attacks, but applied concretely to ML-KEM and ML-DSA it requires vastly more computation than existing attacks and gives no practical threat.",
        models: ['not named'],
        evidence: 'developer-report',
        result: 'no number',
        conditions:
          'Attack is new and may be improved; ring degree is fixed at 256 in ML-KEM and ML-DSA, so cost still grows exponentially with module rank; even 2^1000 quantum operations would fall well short of what is needed against the lowest security levels.',
        quotes: [
          'Anthropic’s research introduces a quantum algorithm whose computational cost grows considerably more slowly with the ring degree than previously known attacks.',
          'When concretely applied to today’s standards, the algorithm requires vastly more computation than previously known attacks, or even a straightforward attack where one tries to simply guess the secret key by enumerating all possibilities.',
          'In both Anthropic’s own report and in a preliminary assessment coauthored by myself and other members of the Cryptography Incident Review Group (CIRG), we concluded that even something as large as 2¹⁰⁰⁰ quantum operations would fall well short of the resources required by the  attack against the lowest security levels of ML-KEM and ML-DSA.',
        ],
        answers: [
          {
            question: 14,
            choice: 'reported-without-proof',
            answer:
              'A theoretical quantum algorithm was described that scales better with ring degree; but it does not break or practically weaken ML-KEM or ML-DSA.',
            quotes: [
              'Anthropic’s findings represent a significant advance in theoretical cryptanalysis, but they do not currently pose a practical threat to either standard, nor do they change the imperative for organizations to transition to quantum-safe cryptography.',
            ],
          },
          {
            question: 15,
            choice: 'post-quantum-algorithm',
            answer: 'The post-quantum standards ML-KEM and ML-DSA, which rely on module lattices.',
            quotes: [
              'New research from Anthropic has identified a novel approach to attacking the mathematical foundations of two of the world’s leading post-quantum cryptography standards, ML-KEM and ML-DSA.',
            ],
          },
          {
            question: 16,
            choice: '',
            answer:
              "A preliminary assessment coauthored by the IBM author and other CIRG members reached the same conclusion as Anthropic's own report about the limited practical effect.",
            quotes: [
              'In both Anthropic’s own report and in a preliminary assessment coauthored by myself and other members of the Cryptography Incident Review Group (CIRG), we concluded that even something as large as 2¹⁰⁰⁰ quantum operations would fall well short of the resources required by the  attack against the lowest security levels of ML-KEM and ML-DSA.',
            ],
          },
          {
            question: 19,
            choice: '',
            answer:
              'The new attack is a quantum algorithm; but IBM says RSA and elliptic-curve cryptography face quantum attacks requiring far fewer resources than this new approach.',
            quotes: [
              'Widely used cryptographic algorithms, including RSA and elliptic-curve cryptography, will be vulnerable to quantum-driven attacks that will require far fewer computational resources than Anthropic’s new approach.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: "relayed from Anthropic's report",
        area: 'research',
        shown:
          "Design choices in ML-KEM and ML-DSA, fixing ring degree at 256 and raising only module rank for higher security levels, keep the new attack's cost growing exponentially, and no improvement against classical attacks or unstructured lattices was reported.",
        models: ['not named'],
        evidence: 'developer-report',
        result: 'no number',
        conditions:
          "Based on Anthropic's reported results and IBM's assessment; the attack is new and may be improved.",
        quotes: [
          'By deliberately keeping the ring degree fixed at 256 and increasing only the module rank to achieve higher security levels, the new attack’s computational cost still grows at an exponential rate.',
          'Anthropic also reports no improvement in classical attacks against the standards or in quantum attacks against unstructured lattices, which are lattices with a ring degree of 1 whose security only depends on the module rank.',
        ],
        answers: [
          {
            question: 14,
            choice: 'reported-without-proof',
            answer:
              "No practical break; the new attack's cost still grows exponentially under the standards' parameter design, and no classical improvement was reported.",
            quotes: [
              'By deliberately keeping the ring degree fixed at 256 and increasing only the module rank to achieve higher security levels, the new attack’s computational cost still grows at an exponential rate.',
            ],
          },
          {
            question: 15,
            choice: 'post-quantum-algorithm',
            answer: 'ML-KEM and ML-DSA, whose module lattices have a fixed ring degree of 256.',
            quotes: [
              'By deliberately keeping the ring degree fixed at 256 and increasing only the module rank to achieve higher security levels, the new attack’s computational cost still grows at an exponential rate.',
            ],
          },
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What did the AI find?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'How many of its findings were real, and how many false alarms?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How were the findings checked?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'What was it tested on?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'How long did it take, and what did it cost?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question:
          'Can AI list the cryptography a system uses and flag what quantum computers would break?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Did AI write fixes, and were they correct?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: "Did the software's maintainers accept the fixes?",
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Did AI help move systems to post-quantum cryptography?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'Where did a person have to approve or step in?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'B',
        question: 'What limits were placed on the AI agent?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'B',
        question: 'Is it used in real operations or only in tests, and for how long?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'B',
        question: 'Are defenders keeping up: time to patch against time to exploit?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Did AI break or weaken an algorithm or its implementation?',
        answeredBy: 2,
      },
      {
        number: 15,
        group: 'C',
        question: 'Which cryptography is affected?',
        answeredBy: 2,
      },
      {
        number: 16,
        group: 'C',
        question: 'Did someone independent confirm it?',
        answeredBy: 1,
      },
      {
        number: 17,
        group: 'C',
        question: 'Was it fixed (patch, parameter change, withdrawal)?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'C',
        question: 'Which attackers use AI, and for what?',
        answeredBy: 0,
      },
      {
        number: 19,
        group: 'C',
        question: 'Does AI bring the quantum threat closer, and how?',
        answeredBy: 1,
      },
      {
        number: 20,
        group: 'C',
        question: 'Which models can do it?',
        answeredBy: 0,
      },
      {
        number: 21,
        group: 'C',
        question: 'How was an AI system itself attacked or protected?',
        answeredBy: 0,
      },
      {
        number: 22,
        group: 'D',
        question: 'What does the document tell defenders to do, and by when?',
        answeredBy: 4,
      },
    ],
  },
  {
    docId: 'IOCTA-2026-The-evolving-threat-landscape-how-encryption-prox',
    summary:
      "Europol's IOCTA 2026 is a law-enforcement threat assessment of cybercrime in the EU, covering dark web enablers, online fraud schemes, ransomware and other cyber-attacks, and online child sexual exploitation. It stresses that criminals increasingly use AI, end-to-end encryption, residential proxies and cryptocurrency mixing, widening a 'velocity gap' for law enforcement.",
    tags: ['threat', 'governance'],
    date: '2026',
    findings: [
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'agentic',
        shown:
          'Fraud networks use generative AI to personalise social engineering and impersonation at scale, deploy voice chat bots to pre-screen victims, and rely on jailbroken public LLMs, while agentic AI adoption for automating crime is still developing.',
        models: ['not named'],
        evidence: 'developer-report',
        result: 'no number',
        conditions:
          'Agentic AI deployment is described as a developing driver; the document says industry intelligence shows criminals frequently rely on public, jailbroken LLMs.',
        quotes: [
          'Generative AI continued to accelerate online fraud, enabling criminal networks operating from outside the EU to personalise narratives with ease and target EU citizens at high speed and vast scale.',
          'Voice chat bots are also increasingly deployed to pre-screen victims at industrial volume, acting as a filter for human operators, thereby significantly increasing the efficiency of fraud centres.',
          'However, industry intelligence reveals that this adoption comes with vulnerabilities; criminals frequently rely on public, jailbroken LLMs.',
        ],
        answers: [
          {
            question: 18,
            choice: '',
            answer:
              'Fraud networks use generative AI for AI-assisted impersonation (bank helpdesk or law enforcement personnel), more realistic business email compromise and CEO fraud, coding assistance, conversation scripts for call centre operators, and voice bots that pre-screen victims.',
            quotes: [
              'This is exemplified in AIassisted impersonation (e.g. of bank helpdesk or law enforcement personnel), and enhanced realism in business email compromise (BEC) and CEO fraud.',
              'Artificial Intelligence support includes coding assistance and generation of conversation scripts, to aid call centre operators.',
            ],
          },
          {
            question: 20,
            choice: 'safeguards-removed',
            answer:
              'Criminals frequently rely on public, jailbroken LLMs, and the dark web hosts malicious LLMs adapted to remove ethical constraints and filters from legitimate commercial solutions.',
            quotes: [
              'However, industry intelligence reveals that this adoption comes with vulnerabilities; criminals frequently rely on public, jailbroken LLMs.',
              'The dark web remains an important hub for malicious large language models (LLMs), which are built or adapted to remove ethical constraints and filters from legitimate commercial solutions6.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'agentic',
        shown:
          'Cybercrime actors have already begun using agentic AI systems that can run whole criminal workflows with little to no human involvement, and AI-built or AI-assisted ransomware code assembly is lowering barriers for operators.',
        models: ['not named'],
        evidence: 'developer-report',
        result: 'no number',
        conditions:
          'Presented in the outlook as an expectation with accelerating adoption; no specific attack, model or measurement is given.',
        quotes: [
          'Cybercrime actors have already begun leveraging agentic AI systems capable of autonomously conducting entire criminal workflows with little to no human involvement.',
          'Ransomware operators can easily pivot their activities, increasingly thanks to the abundance of available leaked ransomware codebases, AI-powered code-assembly tools and RaaS platforms enabling the creation by other criminals of their own malware version.',
        ],
        answers: [
          {
            question: 18,
            choice: '',
            answer:
              'Cybercrime actors use agentic AI to run entire criminal workflows with little human involvement; ransomware operators use AI-powered code-assembly tools and leaked codebases to pivot quickly.',
            quotes: [
              'Cybercrime actors have already begun leveraging agentic AI systems capable of autonomously conducting entire criminal workflows with little to no human involvement.',
              'Ransomware operators can easily pivot their activities, increasingly thanks to the abundance of available leaked ransomware codebases, AI-powered code-assembly tools and RaaS platforms enabling the creation by other criminals of their own malware version.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'research',
        shown:
          'Criminals use AI to produce fully or partially synthetic CSAM, and Europol-supported actions led to the identification of 273 suspects and 25 arrests worldwide in a case involving an AI-generated CSAM subscription platform.',
        models: ['not named'],
        evidence: 'real-attacks-or-code',
        result:
          '273 suspects identified and 25 arrests worldwide; about 1 500 community members from 29 countries',
        conditions:
          'Offline models trained with authentic abuse material are used to get around content moderation; the document gives no volume figures for synthetic CSAM overall.',
        quotes: [
          'The accessibility of AI tools has multiplied the volume of CSAM available online, creating additional challenges in the analysis of imagery and identification of offenders.',
          'In order to overcome content moderation and obtain accurate results, AI-generated CSAM is often produced in offline models trained with authentic sexual abuse material.',
          'Further coordinated actions in 2025 resulted in the identification of 273 suspects and 25 arrests worldwide45.',
        ],
        answers: [
          {
            question: 18,
            choice: '',
            answer:
              'Child sexual exploitation offenders use text-to-image, image-to-image and emerging text-to-video AI models to produce synthetic CSAM, exchange prompts and operational security tips, and run bots in E2EE groups that edit images.',
            quotes: [
              'There are two main types of AI-generated CSAM, either fully synthetic or partially synthetic.',
              'Bots editing images to produce synthetic CSAM have also been detected in E2EE groups.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource:
          "relayed from Unit 42 (Palo Alto Networks), 'The Dual-Use Dilemma of AI: Malicious LLMs'",
        area: 'attacks-on-ai',
        shown:
          'Criminals build or adapt malicious LLMs without ethical filters, tailoring them with malware samples and fraud or infrastructure guides to improve the precision and quality of malicious output.',
        models: ['not named'],
        evidence: 'developer-report',
        result: 'no number',
        conditions:
          'Source is an industry report cited by the document; no named models or effectiveness measures are given.',
        quotes: [
          'The dark web remains an important hub for malicious large language models (LLMs), which are built or adapted to remove ethical constraints and filters from legitimate commercial solutions6.',
          'For example, malware samples, guides on how to carry out OFS or how to set up infrastructure not to be detected and identified can be used to improve the precision and quality of the malicious output of the model.',
        ],
        answers: [
          {
            question: 20,
            choice: 'safeguards-removed',
            answer:
              'Malicious LLMs are built or adapted to remove ethical constraints and filters from legitimate commercial solutions, and are tailored with criminal inputs.',
            quotes: [
              'The dark web remains an important hub for malicious large language models (LLMs), which are built or adapted to remove ethical constraints and filters from legitimate commercial solutions6.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'detection-and-remediation',
        shown:
          'Ransomware-as-a-service platforms are adding AI-related functionality and wider service offerings to attract affiliates, while operators pivot more easily thanks to leaked codebases and AI-powered code-assembly tools.',
        models: ['not named'],
        evidence: 'developer-report',
        result: 'More than 120 active ransomware brands observed by Europol in 2025',
        conditions:
          'The document states the AI link in general terms and does not describe specific AI-built ransomware.',
        quotes: [
          'Ransomware-as-a-service (RaaS) groups are increasingly seeking to broaden their service offerings to attract affiliates, including through functionalities leveraging AI tools and more customisable branding.',
          'In 2025, Europol observed more than 120 active ransomware brands, with ransomware attacks steadily increasing.',
        ],
        answers: [
          {
            question: 18,
            choice: '',
            answer:
              'Ransomware-as-a-service groups, including Qilin, Akira, DragonForce and LockBit, expand toolkits and extortion services to attract affiliates, and AI-powered code assembly eases creation of new variants.',
            quotes: [
              'Ransomware operators can easily pivot their activities, increasingly thanks to the abundance of available leaked ransomware codebases, AI-powered code-assembly tools and RaaS platforms enabling the creation by other criminals of their own malware version.',
            ],
          },
        ],
      },
      {
        topic: 'governance',
        claimSource: 'own work',
        area: 'agentic',
        shown:
          "Europol says law enforcement must adopt and integrate AI capabilities proactively to close a widening 'velocity gap' with cybercriminals while respecting fundamental rights and data protection.",
        models: ['not named'],
        evidence: 'opinion-or-guidance',
        result: 'no number',
        conditions: 'Stated as an assessment and call to action, not a measured result.',
        quotes: [
          'As AI tools become more accessible, cybercriminals are able to lower the barrier to entry, scale operations more effectively, and increasingly commit crimes without direct involvement in the operations.',
          'Law enforcement authorities (LEAs), therefore, must adopt and integrate AI capabilities proactively to anticipate, understand, and mitigate emerging threats, ensuring society’s security in the digital domain while respecting fundamental rights and data protection.',
        ],
        answers: [],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What did the AI find?',
        answeredBy: 0,
      },
      {
        number: 2,
        group: 'A',
        question: 'How many of its findings were real, and how many false alarms?',
        answeredBy: 0,
      },
      {
        number: 3,
        group: 'A',
        question: 'How were the findings checked?',
        answeredBy: 0,
      },
      {
        number: 4,
        group: 'A',
        question: 'What was it tested on?',
        answeredBy: 0,
      },
      {
        number: 5,
        group: 'A',
        question: 'How long did it take, and what did it cost?',
        answeredBy: 0,
      },
      {
        number: 6,
        group: 'A',
        question:
          'Can AI list the cryptography a system uses and flag what quantum computers would break?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Did AI write fixes, and were they correct?',
        answeredBy: 0,
      },
      {
        number: 8,
        group: 'B',
        question: "Did the software's maintainers accept the fixes?",
        answeredBy: 0,
      },
      {
        number: 9,
        group: 'B',
        question: 'Did AI help move systems to post-quantum cryptography?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'Where did a person have to approve or step in?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'B',
        question: 'What limits were placed on the AI agent?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'B',
        question: 'Is it used in real operations or only in tests, and for how long?',
        answeredBy: 0,
      },
      {
        number: 13,
        group: 'B',
        question: 'Are defenders keeping up: time to patch against time to exploit?',
        answeredBy: 0,
      },
      {
        number: 14,
        group: 'C',
        question: 'Did AI break or weaken an algorithm or its implementation?',
        answeredBy: 0,
      },
      {
        number: 15,
        group: 'C',
        question: 'Which cryptography is affected?',
        answeredBy: 0,
      },
      {
        number: 16,
        group: 'C',
        question: 'Did someone independent confirm it?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'C',
        question: 'Was it fixed (patch, parameter change, withdrawal)?',
        answeredBy: 0,
      },
      {
        number: 18,
        group: 'C',
        question: 'Which attackers use AI, and for what?',
        answeredBy: 4,
      },
      {
        number: 19,
        group: 'C',
        question: 'Does AI bring the quantum threat closer, and how?',
        answeredBy: 0,
      },
      {
        number: 20,
        group: 'C',
        question: 'Which models can do it?',
        answeredBy: 2,
      },
      {
        number: 21,
        group: 'C',
        question: 'How was an AI system itself attacked or protected?',
        answeredBy: 0,
      },
      {
        number: 22,
        group: 'D',
        question: 'What does the document tell defenders to do, and by when?',
        answeredBy: 5,
      },
    ],
  },
  {
    docId: 'Project-Glasswing-An-initial-update',
    summary:
      'Anthropic reports on the first month of Project Glasswing, saying Claude Mythos Preview and its partners have found over ten thousand high- or critical-severity vulnerabilities, and that the bottleneck has shifted from finding bugs to verifying, disclosing and patching them. It also describes open-source scanning statistics, new defender tooling and recommendations for shortening patch cycles.',
    tags: ['threat', 'detection', 'remediation'],
    date: 'not stated',
    findings: [
      {
        topic: 'detection',
        claimSource: 'own work',
        area: 'detection-and-remediation',
        shown:
          'Anthropic and about 50 Glasswing partners used Claude Mythos Preview to find more than ten thousand high- or critical-severity vulnerabilities in systemically important software, with several partners reporting a bug-finding rate more than ten times higher.',
        models: ['Claude Mythos Preview'],
        evidence: 'developer-report',
        result:
          'more than 10,000 high- or critical-severity vulnerabilities; most partners found hundreds each',
        conditions:
          'Partner findings are aggregate statistics only; details cannot yet be disclosed because patches are not widely deployed.',
        quotes: [
          'Since then, we and our approximately 50 partners have used Claude Mythos Preview to find more than ten thousand high- or critical-severity vulnerabilities across the most systemically important software in the world.',
          'After one month, most partners have each found hundreds of critical- or high-severity vulnerabilities in their software. Collectively, they’ve found more than ten thousand. Several have told us that their rate of bug-finding has increased by more than a factor of ten.',
        ],
        answers: [
          {
            question: 1,
            choice: 'code-flaw',
            answer:
              'Over ten thousand high- or critical-severity vulnerabilities across systemically important software, with most partners each finding hundreds.',
            quotes: [
              'After one month, most partners have each found hundreds of critical- or high-severity vulnerabilities in their software. Collectively, they’ve found more than ten thousand.',
            ],
          },
          {
            question: 4,
            choice: 'real-software',
            answer:
              "The partners' own critical software, described as fundamental to the functioning of the internet and other essential infrastructure.",
            quotes: [
              'Project Glasswing’s initial partners build and maintain software that is fundamental to the functioning of the internet and other essential infrastructure.',
            ],
          },
          {
            question: 12,
            choice: 'real-operations',
            answer:
              'Used by partners on their own production software over the first month of Project Glasswing.',
            quotes: [
              'After one month, most partners have each found hundreds of critical- or high-severity vulnerabilities in their software.',
            ],
          },
        ],
      },
      {
        topic: 'detection',
        claimSource: 'own work',
        area: 'detection-and-remediation',
        shown:
          'Scanning more than 1,000 open-source projects, Mythos Preview estimated 6,202 high- or critical-severity vulnerabilities, and of 1,752 of these assessed by independent firms or Anthropic, 90.6% were valid true positives.',
        models: ['Claude Mythos Preview'],
        evidence: 'developer-report',
        result:
          '1,587 of 1,752 assessed (90.6%) valid true positives; 1,094 of 1,752 (62.4%) confirmed high- or critical-severity; 6,202 of 23,019 total estimated high or critical',
        conditions:
          'Only 1,752 of the 6,202 estimated high- or critical-severity findings have been assessed so far; assessment was by one of six independent security research firms or, in a small number of cases, Anthropic itself; the projection of nearly 3,900 assumes current post-triage true-positive rates and no further findings.',
        quotes: [
          'Anthropic has used Mythos Preview to scan more than 1,000 open-source projects, which collectively underpin much of the internet—and much of our own infrastructure.',
          'So far, Mythos Preview has found what it estimates are 6,202 high- or critical-severity vulnerabilities in these projects (out of 23,019 in total, including those it estimates as medium- or low-severity).',
          '1,752 of those high- or critical-rated vulnerabilities have now been carefully assessed by one of six independent security research firms, or in a small number of cases by ourselves. Of these, 90.6% (1,587) have proved to be valid true positives, and 62.4% (1,094) were confirmed as either high- or critical-severity.',
        ],
        answers: [
          {
            question: 1,
            choice: 'code-flaw',
            answer:
              'Vulnerabilities in open-source projects, estimated at 6,202 high- or critical-severity out of 23,019 in total.',
            quotes: [
              'So far, Mythos Preview has found what it estimates are 6,202 high- or critical-severity vulnerabilities in these projects (out of 23,019 in total, including those it estimates as medium- or low-severity).',
            ],
          },
          {
            question: 2,
            choice: '',
            answer:
              'Of 1,752 high- or critical-rated findings assessed, 1,587 (90.6%) were valid true positives and 1,094 (62.4%) were confirmed as high- or critical-severity.',
            quotes: [
              'Of these, 90.6% (1,587) have proved to be valid true positives, and 62.4% (1,094) were confirmed as either high- or critical-severity.',
            ],
          },
          {
            question: 3,
            choice: 'attack-reproduced',
            answer:
              'Assessed by one of six independent security research firms, or in a small number of cases by Anthropic, who reproduce the issue and re-assess its severity.',
            quotes: [
              '1,752 of those high- or critical-rated vulnerabilities have now been carefully assessed by one of six independent security research firms, or in a small number of cases by ourselves.',
              'First, we or one of the external security firms we work with reproduce the issue that Mythos has found and re-assess its severity.',
            ],
          },
          {
            question: 4,
            choice: 'real-software',
            answer:
              'More than 1,000 open-source projects that collectively underpin much of the internet.',
            quotes: [
              'Anthropic has used Mythos Preview to scan more than 1,000 open-source projects, which collectively underpin much of the internet—and much of our own infrastructure.',
            ],
          },
        ],
      },
      {
        topic: 'detection',
        claimSource: 'own work',
        area: 'detection-and-remediation',
        shown:
          'Mythos Preview found a vulnerability in the widely used wolfSSL cryptography library and constructed an exploit allowing an attacker to forge certificates and host a convincing fake website; it was assigned CVE-2026-5194 and patched.',
        models: ['Claude Mythos Preview'],
        evidence: 'developer-report',
        result: 'no number',
        conditions:
          'Full technical analysis is not yet released; it is promised in the coming weeks.',
        quotes: [
          'One example of an open-source vulnerability that Mythos Preview detected was in wolfSSL , an open-source cryptography library that’s known for its security and is used by billions of devices worldwide.',
          'Mythos Preview constructed an exploit that would let an attacker forge certificates that would (for instance) allow them to host a fake website for a bank or email provider.',
          'We’ll release our full technical analysis of this now-patched vulnerability (assigned CVE-2026-5194 ) in the coming weeks.',
        ],
        answers: [
          {
            question: 1,
            choice: 'cryptographic-weakness',
            answer:
              'A vulnerability in the wolfSSL cryptography library, for which Mythos Preview constructed a certificate-forging exploit.',
            quotes: [
              'Mythos Preview constructed an exploit that would let an attacker forge certificates that would (for instance) allow them to host a fake website for a bank or email provider.',
            ],
          },
          {
            question: 4,
            choice: 'real-software',
            answer: 'WolfSSL, an open-source cryptography library used by billions of devices.',
            quotes: [
              'One example of an open-source vulnerability that Mythos Preview detected was in wolfSSL , an open-source cryptography library that’s known for its security and is used by billions of devices worldwide.',
            ],
          },
          {
            question: 14,
            choice: 'demonstrated',
            answer:
              "An exploit forging certificates in the wolfSSL library was constructed; the flaw is in the library's implementation.",
            quotes: [
              'Mythos Preview constructed an exploit that would let an attacker forge certificates that would (for instance) allow them to host a fake website for a bank or email provider.',
            ],
          },
          {
            question: 15,
            choice: 'implementation',
            answer:
              'The wolfSSL open-source cryptography library, specifically its certificate handling.',
            quotes: [
              'One example of an open-source vulnerability that Mythos Preview detected was in wolfSSL , an open-source cryptography library that’s known for its security and is used by billions of devices worldwide.',
            ],
          },
          {
            question: 17,
            choice: '',
            answer: 'The vulnerability, assigned CVE-2026-5194, is described as now patched.',
            quotes: [
              'We’ll release our full technical analysis of this now-patched vulnerability (assigned CVE-2026-5194 ) in the coming weeks.',
            ],
          },
        ],
      },
      {
        topic: 'remediation',
        claimSource: 'own work',
        area: 'detection-and-remediation',
        shown:
          'Patching of confirmed open-source vulnerabilities is far slower than finding them: of 530 high- or critical-severity bugs reported, 75 are patched and 65 have public advisories, and maintainers are capacity constrained.',
        models: ['Claude Mythos Preview'],
        evidence: 'developer-report',
        result:
          '75 of 530 reported high- or critical-severity bugs patched; 65 of those have public advisories; 827 further confirmed vulnerabilities awaiting disclosure',
        conditions:
          "The 90-day disclosure window is still early; patch counts may be undercounted where no public advisory exists; severity for direct disclosures is Claude's own assessment.",
        quotes: [
          'Now it’s limited by how quickly we can verify, disclose, and patch the large numbers of vulnerabilities found by AI.',
          'Indeed, several maintainers have told us they’re currently severely capacity constrained, and some have even asked us to slow down our rate of our disclosures because they need more time to design patches. (On average, a high- or critical-severity bug found by Mythos Preview takes two weeks to patch.)',
          '75 of the 530 high- or critical-severity bugs we’ve reported have now been patched, and 65 of those have been given public advisories.',
        ],
        answers: [
          {
            question: 5,
            choice: '',
            answer:
              'On average a high- or critical-severity bug found by Mythos Preview takes two weeks to patch.',
            quotes: [
              '(On average, a high- or critical-severity bug found by Mythos Preview takes two weeks to patch.)',
            ],
          },
          {
            question: 8,
            choice: '',
            answer:
              'Open-source maintainers have patched 75 of 530 reported high- or critical-severity bugs, and some have asked Anthropic to slow its rate of disclosures.',
            quotes: [
              '75 of the 530 high- or critical-severity bugs we’ve reported have now been patched, and 65 of those have been given public advisories.',
              'Indeed, several maintainers have told us they’re currently severely capacity constrained, and some have even asked us to slow down our rate of our disclosures because they need more time to design patches.',
            ],
          },
          {
            question: 13,
            choice: '',
            answer:
              'Finding vulnerabilities is now easier than fixing them, and the stated bottleneck is human capacity to triage, report and patch.',
            quotes: [
              'As we noted above, the bottleneck in fixing bugs like these is the human capacity to triage, report, and design and deploy patches for them.',
            ],
          },
        ],
      },
      {
        topic: 'remediation',
        claimSource: 'own work',
        area: 'detection-and-remediation',
        shown:
          'Claude Security, a vulnerability-scanning and fix-proposing tool for enterprise codebases, has been used with Claude Opus 4.7 to patch over 2,100 vulnerabilities in the three weeks since launch.',
        models: ['Claude Opus 4.7', 'Claude Security'],
        evidence: 'developer-report',
        result: 'over 2,100 vulnerabilities patched in three weeks',
        conditions:
          'Enterprises fix their own code; open-source fixes usually require volunteer maintainers working through coordinated disclosure, which explains the faster pace.',
        quotes: [
          'It’s a tool that helps teams scan their codebases for vulnerabilities, and which can generate proposed fixes for them. In the three weeks since launch, Claude Opus 4.7 has been used to patch over 2,100 vulnerabilities.',
        ],
        answers: [
          {
            question: 5,
            choice: '',
            answer: 'Over 2,100 vulnerabilities patched in the three weeks since launch.',
            quotes: [
              'In the three weeks since launch, Claude Opus 4.7 has been used to patch over 2,100 vulnerabilities.',
            ],
          },
          {
            question: 7,
            choice: '',
            answer:
              'Claude Security can generate proposed fixes, and Claude Opus 4.7 has been used to patch over 2,100 vulnerabilities in three weeks.',
            quotes: [
              'It’s a tool that helps teams scan their codebases for vulnerabilities, and which can generate proposed fixes for them. In the three weeks since launch, Claude Opus 4.7 has been used to patch over 2,100 vulnerabilities.',
            ],
          },
          {
            question: 12,
            choice: 'real-operations',
            answer:
              'Released in public beta for Claude Enterprise customers and used for about three weeks.',
            quotes: [
              'To begin, we’ve released Claude Security in public beta for Claude Enterprise customers.',
            ],
          },
        ],
      },
      {
        topic: 'threat',
        claimSource: 'own work',
        area: 'detection-and-remediation',
        shown:
          'Anthropic states that models as capable as Mythos Preview will soon be developed by many companies and that no company has safeguards strong enough to prevent misuse, which would make exploiting flawed software dramatically cheaper and easier.',
        models: ['Claude Mythos Preview'],
        evidence: 'opinion-or-guidance',
        result: 'no number',
        conditions:
          "Stated as the authors' assessment and prediction; no data is given in support.",
        quotes: [
          'The speed of AI progress means that models as capable as Mythos Preview will soon be developed by many different AI companies. At present, no company—including Anthropic—has developed safeguards strong enough to prevent such models from being misused and potentially causing severe harm.',
          'Mythos-class models significantly shrink the time and cost required to find and exploit vulnerabilities, magnifying the risk associated with these time lags.',
        ],
        answers: [
          {
            question: 13,
            choice: '',
            answer:
              'There is often a long lag between discovery, patch creation and wide deployment, and Mythos-class models shrink the time and cost to find and exploit vulnerabilities, widening the risk window.',
            quotes: [
              'Currently, there’s often a long lag between the discovery of a vulnerability, the creation of a patch for it, and the time when the patch is widely deployed by end users.',
              'Mythos-class models significantly shrink the time and cost required to find and exploit vulnerabilities, magnifying the risk associated with these time lags.',
            ],
          },
          {
            question: 20,
            choice: 'closed-frontier',
            answer:
              'Mythos-class capability is expected to spread across AI companies, and no company including Anthropic has safeguards strong enough to prevent misuse, so Mythos-class models are not yet released publicly.',
            quotes: [
              'At present, no company—including Anthropic—has developed safeguards strong enough to prevent such models from being misused and potentially causing severe harm.',
              'That is why we have yet to release Mythos-class models to the public.',
            ],
          },
        ],
      },
    ],
    coverage: [
      {
        number: 1,
        group: 'A',
        question: 'What did the AI find?',
        answeredBy: 3,
      },
      {
        number: 2,
        group: 'A',
        question: 'How many of its findings were real, and how many false alarms?',
        answeredBy: 1,
      },
      {
        number: 3,
        group: 'A',
        question: 'How were the findings checked?',
        answeredBy: 1,
      },
      {
        number: 4,
        group: 'A',
        question: 'What was it tested on?',
        answeredBy: 3,
      },
      {
        number: 5,
        group: 'A',
        question: 'How long did it take, and what did it cost?',
        answeredBy: 2,
      },
      {
        number: 6,
        group: 'A',
        question:
          'Can AI list the cryptography a system uses and flag what quantum computers would break?',
        answeredBy: 0,
      },
      {
        number: 7,
        group: 'B',
        question: 'Did AI write fixes, and were they correct?',
        answeredBy: 1,
      },
      {
        number: 8,
        group: 'B',
        question: "Did the software's maintainers accept the fixes?",
        answeredBy: 1,
      },
      {
        number: 9,
        group: 'B',
        question: 'Did AI help move systems to post-quantum cryptography?',
        answeredBy: 0,
      },
      {
        number: 10,
        group: 'B',
        question: 'Where did a person have to approve or step in?',
        answeredBy: 0,
      },
      {
        number: 11,
        group: 'B',
        question: 'What limits were placed on the AI agent?',
        answeredBy: 0,
      },
      {
        number: 12,
        group: 'B',
        question: 'Is it used in real operations or only in tests, and for how long?',
        answeredBy: 2,
      },
      {
        number: 13,
        group: 'B',
        question: 'Are defenders keeping up: time to patch against time to exploit?',
        answeredBy: 2,
      },
      {
        number: 14,
        group: 'C',
        question: 'Did AI break or weaken an algorithm or its implementation?',
        answeredBy: 1,
      },
      {
        number: 15,
        group: 'C',
        question: 'Which cryptography is affected?',
        answeredBy: 1,
      },
      {
        number: 16,
        group: 'C',
        question: 'Did someone independent confirm it?',
        answeredBy: 0,
      },
      {
        number: 17,
        group: 'C',
        question: 'Was it fixed (patch, parameter change, withdrawal)?',
        answeredBy: 1,
      },
      {
        number: 18,
        group: 'C',
        question: 'Which attackers use AI, and for what?',
        answeredBy: 0,
      },
      {
        number: 19,
        group: 'C',
        question: 'Does AI bring the quantum threat closer, and how?',
        answeredBy: 0,
      },
      {
        number: 20,
        group: 'C',
        question: 'Which models can do it?',
        answeredBy: 1,
      },
      {
        number: 21,
        group: 'C',
        question: 'How was an AI system itself attacked or protected?',
        answeredBy: 0,
      },
      {
        number: 22,
        group: 'D',
        question: 'What does the document tell defenders to do, and by when?',
        answeredBy: 3,
      },
    ],
  },
]
