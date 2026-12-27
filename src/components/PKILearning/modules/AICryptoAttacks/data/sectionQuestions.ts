// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'ai-cryptanalysis',
    id: 'ai-crack-rsa-keys-by-predicting-prime',
    question: 'Can AI crack RSA keys by predicting prime numbers faster than factoring algorithms?',
    answer: [
      'No, RSA security relies on the hardness of factoring a large product back into two prime numbers rather than predicting prime patterns.',
      'Google DeepMind researchers report that learning-based factoring models are less efficient than classical methods and require compute that grows exponentially with bit length.',
      "The fastest known classical factoring method is the General Number Field Sieve, while Shor's algorithm could factor RSA numbers efficiently on future fault-tolerant quantum hardware.",
    ],
  },
  {
    section: 'ai-cryptanalysis',
    id: 'symmetric-ciphers-rsa-post-quantum-lattices-equally',
    question:
      'Are symmetric ciphers, RSA, and post-quantum lattices equally resistant to AI-assisted cryptanalysis?',
    answer: [
      'No, these three families face different AI-assisted techniques because block ciphers, lattice problems, and integer factoring expose very different mathematical structures.',
      "Against symmetric block ciphers, neural pattern-spotting models and Anthropic's Claude Mythos Preview have only improved reduced-round attacks, leaving full ciphers like AES-256 unbroken.",
      'Against lattice schemes, AI has targeted algebraic symmetries or sparse secrets in noisy-equation problems, weakening the unstandardized HAWK candidate without threatening NIST post-quantum standards.',
      'Google DeepMind reports that neural-network RSA factoring still scales exponentially and remains impractical, though Anthropic and OpenAI reported undisclosed weaknesses in some conventional internet cryptography.',
    ],
  },
  {
    section: 'ai-cryptanalysis',
    id: 'ai-model-reverse-sha-256-hashes-read',
    question:
      'Can an AI model reverse SHA-256 hashes or read end-to-end encrypted chats without the key?',
    answer: [
      'No, approved cryptographic hashes like SHA-256 are designed to be one-way, meaning finding an original input from a hash output is computationally infeasible.',
      'End-to-end encryption likewise keeps chat data encrypted while passing through a network, so an outside model without the decryption key cannot read message contents.',
      "Instead of breaking the math, attackers read protected chats by compromising a user's device with spyware, phishing, or malicious device-linking codes.",
      'Anthropic also reports that its AI models found vulnerabilities in major cryptographic libraries caused by programmer implementation errors rather than breaks in the underlying encryption.',
    ],
  },
  {
    section: 'ai-cryptanalysis',
    id: 'ai-model-llm-learn-decrypt-aes-from',
    question:
      'Can an AI model or LLM learn to decrypt AES from millions of plaintext-ciphertext pairs?',
    answer: [
      'No, training an AI model or large language model on millions of plaintext and ciphertext pairs cannot teach it to decrypt full AES.',
      'AES relies on strong diffusion across its rounds, where changing a single input bit already tends to flip half the state bits after two rounds.',
      'In tests on lightweight block ciphers, modern machine learning did no better than random guessing and memorized examples instead of handling unseen ciphertexts.',
      'Experiments on neural distinguishers, models trained to spot patterns in cipher outputs, found that large language models gave no observable improvement over an earlier network design.',
    ],
  },
  {
    section: 'ai-cryptanalysis',
    id: 'neural-cryptanalysis-mean-real-math-just-pattern',
    question: 'What does neural cryptanalysis mean, and is it real math or just pattern matching?',
    answer: [
      'Neural cryptanalysis means training neural networks to act as distinguishers, which tell real cipher outputs from random data, or as helpers in key-recovery attacks.',
      'It blends statistical pattern matching with real mathematical cryptanalysis rather than replacing it, pairing neural models with differential analysis, Bayesian key search, or lattice preprocessing.',
      "When EUROCRYPT 2021 researchers inspected Aron Gohr's Speck neural distinguisher, they found it approximated the cipher's Differential Distribution Table, a standard table of output probabilities.",
      "Those researchers then built a purely mathematical distinguisher without any neural network that matched the accuracy and efficiency of Gohr's model.",
    ],
  },
  {
    section: 'side-channels',
    id: 'deep-learning-side-channel-analysis-break-masked',
    question:
      'How does deep-learning side-channel analysis break masked hardware without knowing the leakage model?',
    answer: [
      'A neural network can break masking, which splits a secret into random pieces called shares, by learning to recombine leakage from all shares directly during training.',
      'Instead of assuming a physical leakage model such as Hamming weight, which counts one bits, an evaluator can train directly on raw intermediate values using identity labels.',
      'In profiled deep-learning attacks on masked hardware, the network learns to extract the secret message directly without recovering each individual random share separately.',
      'Learning these higher-order combinations from raw measurements still faces an initial training plateau where progress stalls for many steps depending on the masking order.',
    ],
  },
  {
    section: 'side-channels',
    id: 'deep-learning-side-channel-model-trained-one',
    question:
      'Why does a deep-learning side-channel model trained on one microcontroller fail on another chip from the same batch?',
    answer: [
      'A model trained on one chip often fails on another identical chip because manufacturing, packaging, and circuit board variations shift the electrical leakage patterns between devices.',
      'Measurement noise shifts and slight differences in how a human operator positions an electromagnetic probe also break portability, the ability to transfer a model across devices.',
      'When trained on a single microcontroller, a neural network can also suffer from overfitting, meaning it memorizes training traces too closely and cannot generalize to unseen chips.',
    ],
  },
  {
    section: 'side-channels',
    id: 'hardware-wallets-smart-cards-iot-chips-more',
    question:
      'Why are hardware wallets, smart cards, and IoT chips more exposed to AI side-channel attacks than cloud servers?',
    answer: [
      'Hardware wallets, smart cards, and Internet of Things chips face higher exposure because attackers can physically hold them to measure power draw and electromagnetic signals.',
      'Profiled deep-learning attacks, which train a neural network before stealing keys, also require possessing a device copy where secret values can be set or known.',
      'Amazon Web Services states that employees needing data center access must apply with a valid business justification for time-bound entry restricted to specific layers.',
      'Without physical probe access to cloud servers, attackers instead rely on software co-location, meaning code running on the same shared host.',
    ],
  },
  {
    section: 'takeaways',
    id: 'coding-habits-help-prevent-common-app-cryptography',
    question: 'What coding habits help prevent common app cryptography mistakes?',
    answer: [
      'Google states that its Tink library uses simple, secure programming interfaces to reduce common cryptography pitfalls for developers without a cryptography background.',
      'OWASP recommends always using authenticated encryption modes, which verify data integrity and authenticity alongside confidentiality, and letting the library automatically generate initialization vectors, the unique starting values.',
      'OWASP also advises generating keys and initialization vectors with a cryptographically secure random number generator, an unpredictable source, while enforcing mode limits on message sizes and uniqueness.',
      'OWASP adds that static application security testing tools, automated scanners that analyze source code inside a code editor, help detect security flaws during software development.',
    ],
  },
  {
    section: 'defences',
    id: 'regular-users-password-managers-encrypted-messaging-need',
    question:
      'Do regular users of password managers and encrypted messaging need to change anything because of AI?',
    answer: [
      'No major tool switch is needed, as CISA still recommends password managers and the UK NCSC judged in 2024 that AI mainly enhances existing tactics like social engineering.',
      'The UK NCSC recommends passkeys, which are phishing-resistant cryptographic logins, and warns that infostealer malware on Windows and macOS increasingly targets browser and third-party password vaults.',
      'CISA recommends turning on automatic software updates on devices, browsers, and apps so security patches fix exploitable weaknesses promptly.',
      'Against AI voice cloning and synthetic videos, the FBI advises creating a family secret word and hanging up to call back on a known number.',
    ],
  },
  {
    section: 'defences',
    id: 'eu-cyber-resilience-act-nis2-require-ai',
    question:
      'Do the EU Cyber Resilience Act or NIS2 require AI-assisted fuzzing on bundled cryptographic libraries?',
    answer: [
      'No, neither the EU Cyber Resilience Act nor the NIS2 Directive requires AI-assisted fuzzing specifically, as both rely on risk-based security testing and vulnerability management.',
      'European Commission guidance on the Cyber Resilience Act lists fuzz testing, where randomized inputs probe for bugs, as one optional due-diligence check for higher-risk bundled components.',
      'Under the Cyber Resilience Act, manufacturers must assess discovered vulnerabilities against their product risk assessment and put remedies in place without delay.',
      "Under ENISA's NIS2 technical guidance, entities must set security testing scope and type from a risk assessment and maintain state-of-the-art cryptography policies for their assets.",
    ],
  },
  {
    section: 'defences',
    id: 'teams-use-ai-code-review-tools-tls',
    question:
      'Should teams use AI code-review tools on TLS and authentication code, and how can they run them safely?',
    answer: [
      'Teams can use AI tools to help check authentication and TLS (encrypted network) code, but only with human reviewers verifying outputs.',
      'Cihan and colleagues found that language-model reviews risk faulty outputs and proposed human-in-the-loop review to mitigate errors.',
      'For authentication systems protecting user accounts, the UK NCSC advises reviewing AI output, understanding the code, checking for flaws, and verifying behavior.',
      'To limit leaks and blast radius, the UK NCSC advises running AI agents inside isolated sandboxes with minimal, short-lived credentials.',
    ],
  },
  {
    section: 'finding-flaws',
    id: 'researchers-pair-llms-formal-verification-tools-like',
    question:
      'How do researchers pair LLMs with formal verification tools like Tamarin or ProVerif to spot protocol design flaws?',
    answer: [
      'Researchers pair language models with formal verifiers (tools checking protocol rules with math) in an interactive loop that formalizes, verifies, and validates cryptographic protocols.',
      'In CryptoFormaLLM, the agent refines a Tamarin script for syntax errors and adds restrictions and helper lemmas (intermediate proof steps) before automated analysis.',
      'Tamarin then searches for a counterexample attack trace, and if the search stalls, the agent adjusts rules, restrictions, or prover settings.',
      'In benchmarks scored against ProVerif and OFMC, standalone language models do not match formal verification and serve at best as early screening filters.',
    ],
  },
  {
    section: 'keys-in-software',
    id: 'modern-ai-code-assistants-introduce-weak-encryption',
    question:
      'Do modern AI code assistants introduce weak encryption modes or hardcoded initialization vectors?',
    answer: [
      'Yes, modern AI code assistants can introduce weak encryption settings such as Electronic Codebook (ECB) mode and fixed initialization vectors, the starting values meant to randomize encryption.',
      'A 2026 benchmark called CIPHER evaluated recent models including GPT-5.1, Claude Sonnet 4.5, and Gemini 2.5 Flash, finding cryptographic flaws in 56.0% to 89.1% of generations.',
      'Reusing a constant initialization vector can leak plaintext patterns or break authenticated encryption, and explicit secure prompting did not substantially reduce overall vulnerability rates in that study.',
    ],
  },
  {
    section: 'keys-in-software',
    id: 'ai-coding-assistants-keep-generating-weak-cryptography',
    question:
      'Why do AI coding assistants keep generating weak cryptography like AES-ECB or static IVs?',
    answer: [
      'AI coding assistants can generate weak cryptography like AES-ECB or static initialization vectors, which are fixed starting values, because they may reproduce insecure patterns from their training data.',
      'They can also produce code that compiles while still misusing cryptographic programming interfaces, for example by choosing an unsafe block mode or a predictable starting value.',
      'Standard code benchmarks reward generating any sample that passes tests, whereas cryptographic security fails from a single flaw like a hardcoded key or static initialization vector.',
    ],
  },
  {
    section: 'side-channels',
    id: 'machine-learning-recover-typed-text-secret-keys',
    question:
      'Can machine learning recover typed text or secret keys from microphone audio or electromagnetic noise?',
    answer: [
      'Yes, machine learning and acoustic or electromagnetic side-channel attacks, which measure unintended sound or radio leaks, can recover typed keys and cryptographic secrets under favorable conditions.',
      'In a 2023 study, a deep learning model classified laptop keystrokes with 95% accuracy from a nearby smartphone microphone and 93% accuracy over a Zoom call.',
      'Acoustic cryptanalysis has also extracted full 4096-bit RSA keys from laptops within an hour using a nearby phone or a sensitive microphone four meters away.',
      'Conventional electromagnetic key extraction usually requires millimeter proximity, while radio-coupled screaming-channel attacks reach up to 15 meters but still face additional noise from the transmission channel.',
    ],
  },
  {
    section: 'side-channels',
    id: 'ai-assisted-acoustic-timing-side-channel-attacks',
    question:
      'Can AI-assisted acoustic or timing side-channel attacks read keystrokes or TLS sessions?',
    answer: [
      'Yes, acoustic and timing side-channel attacks, which extract secrets from sound or response delays, can recover keystrokes or break vulnerable TLS sessions under specific conditions.',
      'In a 2023 study, a deep-learning classifier reached 95 percent keystroke accuracy using a nearby phone and 93 percent over Zoom when keystrokes were isolated.',
      'For TLS, which secures internet traffic, timing attacks like Marvin can decrypt vulnerable RSA sessions, though practical exploitation takes hours or days from a nearby host.',
      'Defenses include constant-time cryptographic code, which hides secret-dependent timing delays and is supported by TLS 1.3 authenticated encryption, plus random mixed-case passwords against acoustic attacks.',
    ],
  },
  {
    section: 'side-channels',
    id: 'common-criteria-ava-van-5-labs-score',
    question: 'How do Common Criteria AVA_VAN.5 labs score deep-learning profiling attacks?',
    answer: [
      'Common Criteria AVA_VAN.5 labs, which test products against high-level attackers, score deep-learning profiling attacks using Joint Interpretation Library attack-potential tables across identification and exploitation phases.',
      'Evaluators assign numeric points for elapsed time, attacker expertise, target knowledge, target access, equipment, and whether open samples with known secrets were needed during identification.',
      'For supervised deep-learning profiling, which trains on a device with known secrets, labs rate the attack as not practical if that learning phase cannot occur.',
      'Labs also check whether training on a different product transfers to the target, and any attack path rated not practical indicates a High resistance rating.',
    ],
  },
  {
    section: 'side-channels',
    id: 'deep-learning-side-channel-attack-differ-from',
    question:
      'What is a deep-learning side-channel attack, and how does it differ from guessing an encryption key?',
    answer: [
      'A deep-learning side-channel attack trains a neural network on physical leaks, such as power draw or electromagnetic emissions, to recover secret keys from a device.',
      'Unlike mathematical cryptanalysis or trying every possible key, this attack measures how hardware runs secret operations and often recovers AES keys one byte at a time.',
      'Deep-learning models automatically learn leakage patterns from high-dimensional measurement traces, even when devices use protections like masking or random timing shifts.',
    ],
  },
  {
    section: 'side-channels',
    id: 'chipwhisperer-ascad-dataset-still-standard-benchmarks-deep',
    question:
      'Are ChipWhisperer and the ASCAD dataset still the standard benchmarks for deep-learning power analysis?',
    answer: [
      'ChipWhisperer is an open-source hardware security toolchain rather than a dataset, while ASCAD remains the most popular public benchmark for deep-learning power analysis.',
      'Because earlier public datasets grew less challenging, ANSSI released ASCADv2 on an ARM processor to benchmark attacks against more strongly protected software AES.',
      'Other public benchmarks now complement ASCAD rather than replacing it, including the CHES 2018 masked AES contest traces and the 2024 SMAesH masked FPGA dataset.',
    ],
  },
  {
    section: 'side-channels',
    id: 'hardware-firmware-countermeasures-hold-up-against-deep',
    question:
      'Which hardware and firmware countermeasures hold up against deep-learning power and EM analysis?',
    answer: [
      'Single defenses like basic masking or random timing delays are often broken by deep learning, so stronger protection relies on higher-order masking, fresh re-keying, and shielding.',
      'Higher-order masking, which splits secret data into multiple random shares, shrinks neural network training gradients and creates saddle points that stall learning.',
      'Protocol-level fresh re-keying derives new session keys so attackers cannot gather many traces under one key, while electromagnetic shielding materials can strongly attenuate radio leakage.',
      'Hardware dual-rail logic, which pairs gates to flatten power draw, resists power analysis on FPGAs yet can still leak locally to high-resolution electromagnetic probes.',
    ],
  },
]
