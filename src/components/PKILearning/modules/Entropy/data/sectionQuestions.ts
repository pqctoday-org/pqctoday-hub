// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'combining',
    id: 'cloudflares-wall-lava-lamps-more-secure-normal',
    question:
      "Is Cloudflare's wall of lava lamps more secure than a normal hardware RNG, or mostly a publicity stunt?",
    answer: [
      "Cloudflare's lava lamp wall is a real backup source of entropy, meaning unpredictable randomness, rather than a pure stunt or a stronger replacement.",
      'Cloudflare explains that a camera films the shifting lamps and feeds the video into a cryptographically secure pseudorandom number generator, software that expands random seeds.',
      'Cloudflare mixes this extra randomness into its server entropy pool so its systems stay secure even if default operating system randomness is flawed.',
      'Cloudflare adds that if its primary server randomness stays sound, the lobby wall serves little purpose beyond adding visual flair to the office.',
    ],
  },
  {
    section: 'qrng',
    id: 'quantum-random-number-generator-required-migrate-post',
    question:
      'Is a quantum random number generator required to migrate to post-quantum cryptography?',
    answer: [
      'No, organizations do not need to buy a quantum random number generator to migrate to post-quantum cryptography.',
      'The UK National Cyber Security Centre states that classical random number generators still meet post-quantum needs when properly characterized and conditioned, meaning processed for security.',
      'For example, NIST FIPS 203 requires an approved random bit generator following SP 800-90A, SP 800-90B, and SP 800-90C rather than quantum hardware.',
      'That approved generator must reach at least 128, 192, or 256 bits of security strength depending on the chosen ML-KEM parameter set.',
    ],
  },
  {
    section: 'qrng',
    id: 'deploying-quantum-random-number-generator-protect-existing',
    question:
      'Does deploying a quantum random number generator protect existing RSA and ECC keys from quantum computers?',
    answer: [
      'No, deploying a quantum random number generator does not protect existing RSA or elliptic curve keys from future quantum computers.',
      'A quantum random number generator only produces unpredictable numbers from quantum measurements, whereas RSA and elliptic curve cryptography fail because of their underlying math.',
      "NIST notes that RSA and elliptic curve algorithms are vulnerable to Shor's algorithm, a quantum method that solves integer factorization and discrete logarithms efficiently.",
      'To counter that quantum threat, the UK National Cyber Security Centre recommends migrating to post-quantum cryptography as the primary mitigation.',
    ],
  },
  {
    section: 'combining',
    id: 'randomness-especially-critical-ecdsa-post-quantum-digital',
    question:
      'Why is randomness especially critical for ECDSA and post-quantum digital signatures?',
    answer: [
      "Weak randomness in digital signatures can directly expose the signer's private key or leave the signing device open to physical attacks.",
      'Standard ECDSA needs a fresh, uniform per-signature secret number called a nonce, and IETF RFC 8152 warns that biased values can be attacked and repeated values leak keys.',
      'Even when deterministic ECDSA removes signing-time randomness, RFC 8152 notes that creating the private key itself still requires strong random number generation.',
      'In post-quantum ML-DSA, NIST FIPS 204 combines fresh and precomputed signing randomness to guard against flawed generators and side-channel attacks, which exploit timing or power leaks.',
    ],
  },
  {
    section: 'combining',
    id: 'after-dual-ec-drbg-systems-handle-black',
    question:
      'After Dual_EC_DRBG, how can systems handle black-box hardware random number generators like RDRAND or QRNG chips?',
    answer: [
      'Systems avoid trusting any single black-box random number generator by mixing hardware output with independent local noise sources inside a cryptographic pool.',
      'NIST removed Dual_EC_DRBG, a deterministic generator that expands seeds into random bits, from SP 800-90A after public concerns that a weakness could expose secret keys.',
      'Because opaque hardware like CPU or quantum generators cannot be fully inspected, systems mix multiple randomness sources together so one compromised input cannot break output.',
      'Linux gathers environmental noise from device drivers into its entropy pool and provides the random.trust_cpu=off boot option to disable trusting the CPU generator at startup.',
    ],
  },
  {
    section: 'drbg',
    id: 'ctr-drbg-hash-drbg-hmac-drbg-compare',
    question: 'How do CTR_DRBG, Hash_DRBG, and HMAC_DRBG compare for a FIPS 140-3 module?',
    answer: [
      'NIST SP 800-90A Rev. 1 specifies Hash_DRBG, HMAC_DRBG, and CTR_DRBG, and links the choice to existing module primitives and required security strength.',
      'Reusing an existing hash function or block cipher reduces hardware gate count and power use, and leaves fewer software lines to write, test, and validate.',
      'Whichever mechanism is chosen, the underlying hash function or block cipher key length must meet or exceed the security strength required by the consuming application.',
      'In certain circumstances CTR_DRBG may be implemented without a derivation function, the step that derives a seed from the seed material.',
    ],
  },
  {
    section: 'drbg',
    id: 'drbg-stretch-small-seed-into-large-random',
    question: 'How does a DRBG stretch a small seed into large random outputs safely?',
    answer: [
      'A deterministic random bit generator (DRBG) derives a secret internal state from its seed, keeping outputs indistinguishable from random bits while that state stays hidden.',
      'Each generate request updates that internal state after producing pseudorandom bits, which are deterministic outputs that appear random to anyone who cannot see the state.',
      'This design provides backtracking resistance, meaning an attacker who later learns the internal state still cannot distinguish earlier unseen outputs from ideal random bits.',
      'To limit exposure from a single seed, NIST SP 800-90A Rev. 1 enforces a maximum seedlife, after which the DRBG must reseed before generating more output.',
    ],
  },
  {
    section: 'esv',
    id: 'september-2026-fips-140-2-historical-transition',
    question:
      'Does the September 2026 FIPS 140-2 Historical transition require a fresh ESV certificate for FIPS 140-3 renewals?',
    answer: [
      'No, the September 2026 FIPS 140-2 Historical transition does not force a new Entropy Source Validation (ESV) certificate because ESV certificates have no expiration date.',
      'The same vendor can reuse an existing ESV certificate in a FIPS 140-3 submission when the source matches the environments and configuration in its Public Use Document.',
      'A new ESV certificate is required only when a module relies on an unvalidated internal or operating environment entropy source instead of citing an existing one.',
      'When a module instead receives entropy passively from an external source outside its tested perimeter, IG 9.3.A adds a caveat giving no assurance of minimum key strength.',
    ],
  },
  {
    section: 'esv',
    id: 'hardware-security-modules-include-compliant-entropy-sources',
    question:
      'Do hardware security modules include compliant entropy sources, or is an external RNG needed?',
    answer: [
      'Hardware security modules (HSMs) validated to FIPS 140-3 can use a built-in physical entropy source with an Entropy Source Validation (ESV) certificate, avoiding any external generator.',
      'Entrust documents that its nShield 5s HSM uses an internal hardware true random number generator to seed its deterministic random bit generators (DRBGs).',
      'NIST IG D.O permits concatenating outputs from multiple independent SP 800-90B entropy sources when an organization wants layered randomness.',
      'Thales states that pairing an external quantum random number generator (QRNG) appliance with its Luna HSM mixes two uncorrelated randomness sources for stronger keys.',
    ],
  },
  {
    section: 'esv',
    id: 'jitter-rng-linuxs-getrandom-accepted-inside-fips',
    question:
      "Are Jitter RNG and Linux's getrandom() accepted inside FIPS 140-3 validated modules?",
    answer: [
      "Yes, FIPS 140-3 accepts open-source CPU Jitter RNG and Linux's getrandom() system call when they hold a NIST Entropy Source Validation (ESV) certificate.",
      "Under NIST IG 9.3.A, a software module must directly call an ESV-validated source inside its Tested Operational Environment's Physical Perimeter (TOEPP) to claim entropy.",
      "For example, NIST ESV certificate E217 validates Ubuntu's kernel CPU Time Jitter RNG for userspace deterministic random bit generators (DRBGs) calling getrandom() with the GRND_RESEED flag.",
      'Because software jitter is non-physical, its operating conditions inherit from the tested environment, and reuse must match the exact environments and configuration in the Public Use Document.',
    ],
  },
  {
    section: 'esv',
    id: 'openssl-3-xs-fips-provider-seed-drbg',
    question:
      "How does OpenSSL 3.x's FIPS provider seed its DRBG compared to OpenSSL 1.1.1, and why does kernel jitter matter?",
    answer: [
      "OpenSSL 1.1.1 seeded its master deterministic random bit generator (DRBG) from operating system sources, while OpenSSL 3.x's FIPS provider uses provider entropy upcalls or optional CPU jitter.",
      'OpenSSL documents that its FIPS provider routes seeding through a CRNG-TEST filter running SP 800-90B health tests and retrieves operating system seeding material through the get_entropy() upcall.',
      'FIPS 140-3 modules must use SP 800-90B compliant entropy sources, and Linux distributions often supply that validated randomness through a kernel CPU timing jitter source.',
      'OpenSSL 3.5 also offers enable-fips-jitter for an internal CPU timing jitter source, though OpenSSL notes it stays non-compliant without separate Entropy Source Validation (ESV) and CMVP validation.',
    ],
  },
  {
    section: 'esv',
    id: 'cmvp-test-labs-require-sp-800-90c',
    question: 'When will CMVP and test labs require SP 800-90C compliance for new submissions?',
    answer: [
      'No evidence of NIST SP 800-90C compliance is required for new Cryptographic Module Validation Program (CMVP) submissions until May 20, 2028.',
      'After May 20, 2028, new module submissions must reference Random Bit Generator ("G") certificates instead of Entropy Source Validation ("E") certificates and meet SP 800-90C rules.',
      'Random Bit Generator validation testing is already available, and submissions targeting SP 800-90C before the May 20, 2028 deadline follow the same transition rules.',
    ],
  },
  {
    section: 'esv',
    id: 'software-only-fips-140-3-module-pass',
    question:
      'Can a software-only FIPS 140-3 module pass validation using the host OS entropy source?',
    answer: [
      'Yes, a software-only FIPS 140-3 module can pass validation using a host operating system entropy source if it meets specific NIST implementation rules.',
      "When the host entropy source sits inside the module's Tested Operational Environment's Physical Perimeter (TOEPP), it must hold an Entropy Source Validation (ESV) certificate and be accessed directly.",
      'A module cannot pass validation if an outside component collects that host entropy and delivers it indirectly instead of through a direct interface call.',
      'Modules using unvalidated sources outside the TOEPP can currently pass with a certificate caveat, but NIST withdraws IG 9.3.A once the SP 800-90C transition completes.',
    ],
  },
  {
    section: 'nist-sp-800-90-family',
    id: 'rbg1-rbg2-rbg3-classes-nist-sp-800',
    question: 'What are the RBG1, RBG2, and RBG3 classes in NIST SP 800-90C?',
    answer: [
      'In NIST SP 800-90C, RBG1 is a deterministic random bit generator (DRBG) seeded once externally over a physically secure channel, with no internal entropy source or reseeding.',
      'RBG2 combines a DRBG with internal physical or non-physical entropy sources for seeding and optional reseeding, which can add prediction resistance against future guesses without full entropy.',
      'RBG3 uses internal physical entropy sources continuously, via exclusive-or mixing or constant reseeding, to deliver prediction resistance and full entropy matching the output length for every request.',
    ],
  },
  {
    section: 'qrng',
    id: 'makes-device-independent-qrng-different-from-commercial',
    question: 'What makes a device-independent QRNG different from a commercial QRNG?',
    answer: [
      'A device-independent quantum random number generator certifies unpredictability from general physical laws alone without trusting its internal hardware or calibration.',
      'It uses a Bell test, a correlation check on linked entangled photon pairs, to prove outcomes exceed classical limits and cannot be predetermined.',
      'In contrast, a regular commercial quantum generator relies on a trusted physical model of its noise source, and SP 800-90B validation also requires continuous health tests.',
    ],
  },
  {
    section: 'qrng',
    id: 'photonic-qrng-turn-quantum-noise-into-unbiased',
    question: 'How does a photonic QRNG turn quantum noise into unbiased bits?',
    answer: [
      'A photonic quantum random number generator measures unpredictable light events, turns them into raw digital bits, and runs a randomness extractor to remove bias.',
      'Single-photon designs send light through a beam splitter to detect which path a photon takes or record exact photon arrival times.',
      'Shot-noise designs use a homodyne detector, an optical receiver measuring quantum light fluctuations, followed by an analog-to-digital converter that turns voltages into raw bits.',
      'Because measurement hardware adds bias and classical noise, a randomness extractor such as Toeplitz matrix hashing compresses the raw bits into near-uniform random output.',
    ],
  },
  {
    section: 'qrng',
    id: 'price-difference-built-cpu-trng-pcie-qrng',
    question:
      'What is the price difference between a built-in CPU TRNG, a PCIe QRNG card, and a QRNG cloud API?',
    answer: [
      'Built-in processor random number generators come included with modern CPUs, while listed plug-in quantum cards start above 1,000 euros and one cloud service charges per request.',
      'AMD documents that its hardware random number generator is included inside AMD RYZEN and EPYC processors, adding no separate hardware purchase.',
      'ID Quantique lists its Quantis PCIe, a server expansion card interface, quantum generator cards at €1,355 for 40 Mbps and €3,136 for 240 Mbps.',
      'Australian National University lists its ANU Quantum Numbers cloud application programming interface (API) on AWS Marketplace with a free tier and usage billing at $0.005 per request.',
    ],
  },
  {
    section: 'qrng',
    id: 'commercial-qrng-chips-pcie-cards-hold-active',
    question:
      'Which commercial QRNG chips or PCIe cards hold an active NIST SP 800-90B ESV certificate?',
    answer: [
      'As of December 2026, NIST lists at least seven active Entropy Source Validation (ESV) certificates for commercial physical quantum random number generator chips, modules, and PCIe cards.',
      'Validated server expansion (PCIe) cards include QuintessenceLabs qStream 100 v1.5 (E145), Quside PCIe One v1.0 with the QN 100 chip (E178), and Qrypt Atlas v1.0 and v1.1 (E246).',
      'Validated chips and hardware devices include ID Quantique Quantis IID QRNG chips IDQ250C2 through IDQ20MC1-S3 (E63) and AhP-Tech AQRNG hardware version 1.2 (E375).',
      "Japan's YDK also holds two active SP 800-90B certificates for its physical quantum entropy sources, yRNG-Q5G version 1.0 (E146) and yRNG-Q10G version 1.0 (E281).",
    ],
  },
  {
    section: 'qrng',
    id: 'quantum-physical-randomness-stronger-practice-seeded-chacha2',
    question:
      'Is quantum physical randomness stronger in practice than a seeded ChaCha20 or AES-CTR CSPRNG?',
    answer: [
      'No, in practice a properly seeded AES-CTR or ChaCha20 cryptographically secure pseudorandom number generator (CSPRNG) is not weaker than a raw quantum source for cryptography.',
      'NIST SP 800-90A states that when a deterministic generator uses a well-designed algorithm like AES in counter mode (CTR) and a secret seed, its output is unpredictable.',
      "Both AES-256 and ChaCha20 use 256-bit keys, and NIST notes that Grover's quantum search algorithm is likely to give attackers no practical advantage over realistic timeframes.",
      'In real systems, software generators require external randomness as a seed, so physical or quantum sources seed and reseed the CSPRNG rather than replacing it.',
    ],
  },
  {
    section: 'testing',
    id: 'rng-predictable-internal-state-pass-every-nist',
    question: 'Why can an RNG with a predictable internal state pass every NIST SP 800-22 test?',
    answer: [
      "NIST SP 800-22 only checks output bit sequences for surface statistical flaws, not whether an attacker can predict the generator's internal state.",
      'The suite runs 15 statistical tests to evaluate the randomness of binary sequences produced by hardware or software random number generators.',
      'NIST states that no set of statistical tests can certify a generator for cryptography because statistical testing cannot replace cryptanalysis, the study of breaking ciphers and generators.',
      'Cryptographic pseudorandom generators also require forward unpredictability, meaning past outputs reveal nothing about future outputs when the starting seed is secret.',
    ],
  },
  {
    section: 'testing',
    id: 'min-entropy-cryptographic-standards-use-instead-shannon',
    question:
      'What is min-entropy, and why do cryptographic standards use it instead of Shannon entropy?',
    answer: [
      'Min-entropy measures the worst-case unpredictability of a random source based only on the probability of its single most likely output.',
      'NIST SP 800-90B uses min-entropy because it directly reflects the chance that an attacker guesses a secret value on the first try.',
      'By contrast, Shannon entropy measures average uncertainty across all possible outcomes, which can look misleadingly high when one value occurs often.',
      'IETF RFC 4086 shows that a generator outputting zero half the time has 64 bits of Shannon entropy yet lets an attacker break half the keys.',
    ],
  },
  {
    section: 'testing',
    id: 'nist-sp-800-90b-entropy-testing-differ',
    question: 'How does NIST SP 800-90B entropy testing differ from NIST SP 800-22?',
    answer: [
      'NIST SP 800-22 runs 15 statistical hypothesis tests on finished binary outputs to check whether a sequence looks like ideal randomness.',
      'By contrast, NIST SP 800-90B evaluates raw entropy sources before conditioning by estimating min-entropy, which measures worst-case predictability per sample.',
      'SP 800-90B also checks whether raw samples are independent and identically distributed and defines continuous health tests for noise sources.',
      'NIST notes that SP 800-22 tests assume unbiased, independent bits and will almost always fail on raw noise sources, making them unsuitable for monitoring.',
    ],
  },
  {
    section: 'testing',
    id: 'passing-nist-sp-800-22-dieharder-prove',
    question:
      'Does passing NIST SP 800-22 and Dieharder prove a random number generator is cryptographically secure?',
    answer: [
      'No, passing statistical suites like NIST SP 800-22 and Dieharder cannot prove that a random number generator is cryptographically secure.',
      'NIST SP 800-22 states that no set of statistical tests can certify a generator or replace cryptanalysis, which is mathematical security analysis.',
      'IETF RFC 4086 explains that statistical randomness differs from unpredictability, since encrypting consecutive integers with a fixed key passes statistical tests yet stays predictable.',
      'Similarly, the Mersenne Twister is a well-tested generator included in Dieharder, yet Python documentation notes that being completely deterministic makes it unsuitable for cryptography.',
    ],
  },
  {
    section: 'testing',
    id: 'cryptographic-module-handle-mandatory-reseeding-continuous-h',
    question:
      'How should a cryptographic module handle mandatory reseeding and continuous health test failures under SP 800-90?',
    answer: [
      'Under NIST SP 800-90A, a deterministic random bit generator (DRBG) reseeds when its counter reaches the reseed interval or when prediction resistance is requested.',
      'If obtaining entropy fails catastrophically or a DRBG health test fails, the generator must enter an error state, emit an error indicator, and stop outputting bits.',
      'To leave that DRBG error state, the generator must be re-instantiated before producing pseudorandom bits again.',
      'Under NIST SP 800-90B, an entropy source whose health tests fail must notify the consuming application, stop producing output on persistent failures, and support on-demand startup testing.',
    ],
  },
  {
    section: 'testing',
    id: 'nist-sp-800-22-run-flag-two',
    question: 'Why did a NIST SP 800-22 run flag two failed p-values out of 15 tests?',
    answer: [
      'Two failed p-values, which measure likelihood under true randomness, do not prove a generator is broken because random streams still fail occasionally by chance.',
      "At NIST's common significance level of 0.01, a test flags a truly random sequence as non-random about one percent of the time, a Type I error.",
      'To distinguish noise from real flaws, NIST SP 800-22 checks both the proportion of passing sequences across many runs and the uniform distribution of their p-values.',
      'If either check fails, NIST states that additional experiments should be run on fresh samples, with at least 55 sequences required for meaningful p-value uniformity results.',
    ],
  },
  {
    section: 'testing',
    id: 'statistical-test-suite-run-hardware-rng-at',
    question: 'Which statistical test suite should be run on a hardware RNG, and at what stage?',
    answer: [
      'General statistical suites like NIST SP 800-22, Dieharder, and TestU01 belong on conditioned or final output rather than raw hardware noise.',
      'At the raw noise stage, NIST SP 800-90B requires collecting raw samples for min-entropy estimation and running health tests before any conditioning occurs.',
      "Once output is conditioned into unbiased bitstreams, NIST SP 800-22 serves as a first check, while TestU01's Alphabit battery specifically targets hardware random bit generators.",
      "Robert G. Brown's Dieharder is likewise designed to test running generators rather than static files, though NIST notes that no statistical test suite replaces cryptanalysis.",
    ],
  },
  {
    section: 'drbg',
    id: 'hardware-trngs-qrngs-too-slow-high-throughput',
    question:
      'Are hardware TRNGs or QRNGs too slow for high-throughput TLS servers, and how do teams avoid bottlenecks?',
    answer: [
      'Yes, physical true random number generators (TRNGs) and quantum random number generators (QRNGs) are generally too slow to supply raw bits directly for high-throughput TLS encryption.',
      'ID Quantique states that its Quantis USB quantum generator delivers entropy at up to 4 megabits per second, while its PCIe card reaches 240 megabits per second.',
      'To avoid bottlenecks, teams feed slow physical randomness into a fast cryptographically secure pseudorandom number generator (CSPRNG) or deterministic random bit generator (DRBG) that stretches the seed.',
      'Cloudflare explains that operating systems and cryptographic designs periodically reseed that fast generator with fresh physical randomness to limit exposure if its internal state is compromised.',
    ],
  },
  {
    section: 'drbg',
    id: 'changed-sp-800-90a-revision-1-revision',
    question: 'What changed between SP 800-90A and Revision 1, and is Revision 2 coming?',
    answer: [
      'NIST SP 800-90A Revision 1 removed the Dual_EC_DRBG elliptic-curve generator and clarified rules for the remaining hash and block cipher deterministic random bit generators (DRBGs).',
      'Revision 1 also replaced the term source of entropy input with randomness source and updated CTR_DRBG counter field and derivation function options.',
      'Yes, NIST is planning SP 800-90A Revision 2 and issued a September 2025 pre-draft call for comments to keep related standards consistent.',
      'NIST states that Revision 2 will align with SP 800-90C and add a DRBG using FIPS 202 SHAKE extendable-output functions, which yield variable-length outputs.',
    ],
  },
  {
    section: 'entropy',
    id: 'intel-rdrand-rdseed-collect-physical-noise-inside',
    question: 'How do Intel RDRAND and RDSEED collect physical noise inside the processor?',
    answer: [
      'Intel states that its hardware entropy source runs on a self-timed circuit and uses thermal noise inside the silicon to produce random bits at 3 GHz.',
      'Intel states that an on-chip conditioner reduces pairs of 256-bit raw noise samples into one 256-bit value using AES-CBC-MAC, a cryptographic block cipher mode.',
      'Intel states that RDRAND serves numbers from an AES deterministic random bit generator, a math algorithm that stretches conditioned seeds into many random outputs.',
      'Intel states that RDSEED bypasses that generator and returns conditioned seed values directly from the entropy conditioner for seeding software generators.',
    ],
  },
  {
    section: 'entropy',
    id: 'ecdsa-leak-private-key-nonce-repeated-once',
    question: 'Why does ECDSA leak a private key if a nonce is repeated once?',
    answer: [
      "Repeating a single ECDSA nonce (the one-time secret number k) across two different messages lets anyone solve directly for the signer's private key.",
      'Because the first signature value r depends only on k, both signatures share the exact same r alongside different second values s1 and s2.',
      'Each s equals (h + x*r)/k mod q, so subtracting two signatures with different message hashes h1 and h2 cancels the private key x and yields k.',
      'Once k is known, substituting k, r, s1, and h1 back into the signature equation immediately reveals the private key x = (s1*k minus h1)/r mod q.',
    ],
  },
  {
    section: 'entropy',
    id: 'entropy-mean-cryptography-same-as-physical-entropy',
    question: 'What does entropy mean in cryptography, and is it the same as physical entropy?',
    answer: [
      'In cryptography, entropy is the amount of uncertainty an attacker faces when trying to guess a secret, and it is not the same thing as physical entropy.',
      'Cryptographic standards state this unpredictability in bits and often rely on min-entropy, a worst-case lower bound on how unpredictable a random value is.',
      'Thermodynamic entropy in physics and information theory share the same mathematical formulas, yet they describe fundamentally different phenomena: gas particle velocities versus probability distributions over messages.',
    ],
  },
  {
    section: 'entropy',
    id: 'difference-entropy-seed-csprng',
    question: 'What is the difference between entropy, a seed, and a CSPRNG?',
    answer: [
      'Entropy is unpredictability itself, a seed is the secret starting input carrying that unpredictability, and a CSPRNG is the algorithm expanding that seed into output.',
      'NIST defines cryptographic entropy as the uncertainty an attacker faces when trying to determine a secret, usually stated in bits.',
      "A seed is a secret bit string that initializes part of a generator's internal state, carrying enough entropy to support the generator's security strength.",
      'A CSPRNG, which NIST calls a cryptographic deterministic random bit generator (DRBG), deterministically produces bit sequences that stay unpredictable as long as the seed stays secret.',
    ],
  },
  {
    section: 'entropy',
    id: 'deterministic-computer-chip-produce-truly-random-number',
    question: 'How can a deterministic computer chip produce a truly random number?',
    answer: [
      'A deterministic chip produces true randomness by including dedicated hardware circuits that sample unpredictable physical effects, such as electronic thermal noise or timing variations.',
      'Intel documents that its on-chip entropy source runs an asynchronous self-timed circuit using thermal noise in the silicon to output raw random bits.',
      'Other chips sample timing jitter (unpredictable timing variations) from free-running ring oscillators, and NIST SP 800-90B notes that non-binary physical samples are digitized into raw bits.',
      'Because raw hardware bits can be biased, a conditioning component (a mathematical step such as AES-CBC-MAC) then distills those raw samples to reduce bias and concentrate entropy.',
    ],
  },
  {
    section: 'entropy',
    id: 'changed-intel-rdrand-rdseed-seeds-software-drbg',
    question: 'What changed between Intel RDRAND and RDSEED, and which seeds a software DRBG?',
    answer: [
      'Intel designed RDSEED for seeding a software deterministic random bit generator (DRBG), whereas RDRAND outputs random values from a hardware DRBG for direct use.',
      'Intel explains that RDSEED delivers conditioned entropy samples straight from the hardware entropy conditioner, while RDRAND spreads each seed into many pseudorandom values.',
      'Intel notes that callers can invoke RDSEED faster than the conditioner generates seeds, so RDSEED fails with a zero carry flag more easily than RDRAND.',
      'Intel states that callers must check the carry flag, a processor status bit, after either instruction and retry if it is zero, pausing during RDSEED retries.',
    ],
  },
  {
    section: 'entropy',
    id: 'happens-hardware-noise-source-degrades-gets-stuck',
    question: 'What happens if a hardware noise source degrades or gets stuck after shipping?',
    answer: [
      'If degradation goes undetected, lower unpredictability makes cryptographic keys easier to guess, while a deterministic conditioning function reduces visible bias in the output.',
      'To catch problems early, NIST SP 800-90B requires health tests to run directly on raw noise samples before any conditioning happens.',
      'Its Repetition Count Test catches a source stuck on one value, while its Adaptive Proportion Test catches large entropy losses from physical or environmental failures.',
      'When a health test fails, the entropy source must notify the consuming generator of the error and must produce no outputs on persistent failure.',
    ],
  },
  {
    section: 'entropy',
    id: 'difference-prng-csprng-trng',
    question: 'What is the difference between a PRNG, a CSPRNG, and a TRNG?',
    answer: [
      'A pseudorandom number generator (PRNG) expands a starting seed value with a deterministic formula, which suits simulations but stays predictable for security.',
      'A cryptographically secure PRNG (CSPRNG), which NIST calls a deterministic random bit generator (DRBG), produces output that stays unpredictable when its secret seed remains unknown.',
      'A true random number generator (TRNG) always reads from an entropy source, such as thermal noise or drive timings, to produce bitstrings with full entropy.',
    ],
  },
  {
    section: 'entropy',
    id: 'you-generate-random-integer-arbitrary-range-without',
    question: 'How do you generate a random integer in an arbitrary range without modulo bias?',
    answer: [
      'Generating an unbiased random integer in an arbitrary range uses rejection sampling or a standard library bounded helper such as OpenBSD arc4random_uniform or Python secrets.randbelow.',
      'OpenBSD documentation explains that taking a raw random integer modulo an upper bound introduces modulo bias whenever the bound is not a power of two.',
      "Oracle's Java Random documentation explains that its method rejects generated values that would cause an uneven distribution, because 2^31 is not divisible by the target range.",
    ],
  },
  {
    section: 'esv',
    id: 'deliverables-must-prepared-submitted-standalone-nist-entropy',
    question:
      'What deliverables must be prepared and submitted for a standalone NIST Entropy Source Validation certificate?',
    answer: [
      'A standalone Entropy Source Validation submission requires an Entropy Assessment Report, a Public Use Document, and raw output data files.',
      'The Entropy Assessment Report explains how the entropy source meets SP 800-90B rules across each listed operating environment.',
      'The Public Use Document tells module builders how to integrate and run the validated entropy source inside a cryptographic module.',
      'Depending on how samples were gathered, labs may also submit a signed Data Collection Attestation confirming the collection process through the ESV Server.',
    ],
  },
  {
    section: 'esv',
    id: 'raw-data-samples-stochastic-model-documentation-required',
    question:
      'What raw data samples and stochastic model documentation are required before submitting for NIST ESV?',
    answer: [
      'NIST SP 800-90B requires at least 1,000,000 raw sequential samples collected directly from the noise source for validation.',
      'To test behavior across reboots, the source must also be restarted 1,000 times, recording 1,000 consecutive raw samples after each restart.',
      'Required documentation must state the expected entropy rate and give a technical argument, which may include a stochastic model describing output probabilities.',
      "Submissions must also document required start-up and continuous health tests, which monitor the noise source for failures, alongside data checked by NIST's assessment tool.",
    ],
  },
  {
    section: 'esv',
    id: 'european-regulators-like-germanys-bsi-require-ais',
    question:
      "Do European regulators like Germany's BSI require AIS 20/31 compliance instead of NIST SP 800-90?",
    answer: [
      "Yes, in Germany's Common Criteria security certification scheme, accredited laboratories evaluate random number generators against BSI's AIS 20 and AIS 31 rules.",
      "BSI's technical guideline TR-02102-1 also recommends using physical random number generators that conform to AIS 31 class PTG.3, a high-assurance physical generator category.",
      "Certifying an SP 800-90B entropy source under BSI's comparable PTG.2 physical entropy class requires a physical noise source, a stochastic probability model, and BSI black-box tests.",
      'In AIS 20/31, that stochastic model is required for physical noise sources, whereas NIST SP 800-90B treats a stochastic model as optional supporting evidence.',
    ],
  },
]
