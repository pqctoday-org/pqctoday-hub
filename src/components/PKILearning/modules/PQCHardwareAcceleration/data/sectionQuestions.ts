// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'acceleration-models',
    id: 'pqc-classical-hardware',
    question:
      'What does hardware acceleration for post-quantum cryptography mean if it does not use a quantum computer?',
    answer: [
      'Post-quantum cryptography runs on conventional PCs and smartphones, so hardware acceleration means running its math faster on conventional hardware rather than using a quantum computer.',
      'NIST explains that lattice and hash-based algorithms rely on mathematical problems believed to be hard for both quantum computers and conventional computers.',
      'The UK NCSC notes that PQC provides broadly equivalent functionality to current public-key cryptography and can be deployed to many existing devices through a software update.',
    ],
  },
  {
    section: 'amd64-instructions',
    id: 'avx512-frequency-downclocking',
    question:
      'Will running Intel AVX-512 heavily for PQC TLS handshakes trigger CPU frequency downclocking and slow down the rest of the server?',
    answer: [
      'Heavy Intel AVX-512 workloads can slow down neighboring non-AVX applications on the same server, averaging a 24.9% slowdown under standard scheduling in one study.',
      'In a 2020 study of Intel Skylake-SP processors, that happened because the chip could not run all components concurrently at reference frequency and 512-bit SIMD units widened power consumption swings.',
      'In the same scheduling experiments, a modified scheduler reduced that performance gap between non-AVX and AVX-512 tasks to 5.4% on average.',
    ],
  },
  {
    section: 'building-blocks',
    id: 'ntt-hardware-butterflies',
    question:
      'What is the Number Theoretic Transform, and why do hardware designers build butterfly units?',
    answer: [
      'The Number Theoretic Transform is a version of the Discrete Fourier Transform that works on whole numbers modulo a prime number.',
      'In hardware, a dedicated butterfly unit runs Cooley-Tukey butterflies for the forward transform and Gentleman-Sande butterflies for the inverse transform.',
      'In a flexible shared hardware accelerator, designers can reuse the same butterfly unit for forward and inverse NTT as well as point-wise multiplication, addition, and subtraction.',
    ],
  },
  {
    section: 'crypto-agility',
    id: 'pqc-procurement-rfp',
    question:
      'What should organizations include when buying servers, HSMs, and firewalls today so they stay ready for future PQC standards?',
    answer: [
      'CISA advises procuring only PQC-capable products in categories where they are widely available, while CISA, NSA, and NIST urge contract terms ensuring built-in PQC for new products and timely upgrades for older ones.',
      'CISA states it is important that listed PQC-capable product categories implement PQC for both core features and all secondary functionality, such as software updates.',
      "GSA's PQC Buyer's Guide states that NIST evaluates PQC implementations under CMVP, and vendors without certification should demonstrate how they meet those requirements.",
      'Future standards such as HQC use RMRS decoding and have noticeably larger public keys and ciphertexts than structured lattice KEMs; to handle such changes, NIST CSWP 39 notes that FPGAs can be reconfigured after deployment.',
    ],
  },
  {
    section: 'crypto-agility',
    id: 'accelerator-software-integration',
    question:
      'Can OpenSSL providers integrate a PQC accelerator card or FPGA into load balancers without rewriting applications?',
    answer: [
      'OpenSSL providers can plug hardware algorithm implementations into OpenSSL-based software without rewriting core algorithm calls, because a provider is a unit of code supplying operations for diverse algorithms—though some application setup may still be required.',
      'Intel documents that loading its QAT provider through openssl.cnf still requires the application to call OPENSSL_init_crypto(OPENSSL_INIT_LOAD_CONFIG, NULL) before any other OpenSSL library call.',
      'For non-blocking hardware offload, OpenSSL supports asynchronous execution through an ASYNC_JOB, which pauses on an event and returns control to user code.',
    ],
  },
  {
    section: 'gpu-asic-npu',
    id: 'gpu-batching-throughput',
    question:
      'Why does GPU batching speed up bulk signing without lowering single-request latency?',
    answer: [
      'Offloading one post-quantum operation at a time to a GPU adds significant kernel launch and data transfer overhead.',
      'In synchronous execution, the GPU must wait for CPU transfers while the CPU pauses subsequent tasks until the GPU finishes.',
      'Grouping thousands of operations into one batch amortizes that overhead for bulk throughput—with Dilithium throughput plateauing near 6,000 tasks and ALCHEMY benchmarks using 65,536 for stable throughput—without removing the launch and transfer overhead paid by a single request.',
      'NVIDIA states that its cuPQC-PK device-side library integrates into CUDA kernels to fuse cryptographic operations with application logic for minimal latency, while supporting high-throughput batched operations and side-channel protections.',
    ],
  },
  {
    section: 'gpu-asic-npu',
    id: 'asic-vs-fpga-cost',
    question:
      'How do custom PQC ASIC costs and unit volumes compare to shipping off-the-shelf FPGAs?',
    answer: [
      'Custom chip non-recurring engineering costs cover design, IP licensing, verification, and masks, dominating small production runs while becoming negligible at large volumes.',
      'Survey literature places FPGAs as the usual choice below 100,000 units, while ASICs generally win on per-unit cost above 500,000 units.',
      'FPGAs reduce engineering cost and speed up deployment when flexibility or cloud fleet repurposing matters, whereas ASICs deliver higher performance and energy efficiency at scale.',
    ],
  },
  {
    section: 'gpu-asic-npu',
    id: 'gpu-vs-fpga-datacenter',
    question:
      'When does a GPU make more sense than an FPGA for post-quantum cryptography in a data center?',
    answer: [
      'GPUs suit high-throughput concurrent workloads, where a Dilithium implementation uses task-level batching and a memory pool to fill parallel compute units and speed up memory access.',
      'FPGAs suit low-latency, agile deployments: a survey reports designs on Xilinx UltraScale+ devices that finish one number-theoretic transform (NTT, a building block of the algorithm) for Kyber in as little as 224 clock cycles, which is not the time for a full key exchange or signature.',
      'A single reconfigurable FPGA can support multiple PQC primitives such as ML-KEM and ML-DSA.',
      'In survey comparisons of FPGAs and ASICs, selecting a hardware platform balances development cost, performance, power efficiency, and deployment flexibility.',
    ],
  },
  {
    section: 'gpu-asic-npu',
    id: 'commercial-pqc-ip-maturity',
    question:
      'Are commercial PQC FPGA IP cores like PQShield and Xiphera validated for real hardware?',
    answer: [
      'Both PQShield and Xiphera hold NIST Cryptographic Algorithm Validation Program listings for their post-quantum hardware IP cores.',
      "PQShield's PQPerform-Lattice holds a NIST validation on an AMD Versal Premium VPK120 board, and PQShield states every product is FIPS 140-3 CAVP compliant.",
      'Xiphera holds a NIST CAVP listing for its XIP6220B ML-DSA core and states that validation confirms standards compliance and correct operation in real hardware.',
    ],
  },
  {
    section: 'gpu-asic-npu',
    id: 'open-source-pqc-rot',
    question:
      'Which open-source silicon roots of trust already include hardware post-quantum verification for secure boot?',
    answer: [
      'Both Caliptra and OpenTitan support post-quantum firmware verification for secure boot, though hardware acceleration depends on the silicon generation.',
      "Caliptra's specification supports ECDSA P-384, ML-DSA-87, and LMS signatures, while Caliptra 1.x silicon lacks PQC hardware acceleration and runs ML-DSA-87 in software.",
      'OpenTitan accelerates ML-DSA-87 secure boot on its OTBN coprocessor, implements hybrid ECDSA and SLH-DSA signatures in Earl Grey, and entered production silicon fabrication with Nuvoton.',
    ],
  },
  {
    section: 'gpu-asic-npu',
    id: 'asic-tapeout-risk',
    question: 'Are FIPS 203, 204, and 205 stable enough to lock into a fixed ASIC tape-out?',
    answer: [
      'NIST stated when finalizing FIPS 203, 204, and 205 in August 2024 that the algorithms are completed standards ready for immediate use.',
      'However, NIST posted errata spreadsheets for both FIPS 203 and FIPS 204, noting an issue in FIPS 203 and several minor issues in FIPS 204 to be corrected in a future update or revision.',
    ],
  },
  {
    section: 'gpu-asic-npu',
    id: 'asic-pqc-area-sram',
    question: 'How much SRAM and silicon area do ML-KEM and ML-DSA need on an embedded ASIC?',
    answer: [
      "In a 5 nm process, Caliptra's Adams Bridge 3.0 engine, which covers ML-DSA-87 and ML-KEM-1024, takes approximately 45,900 square micrometers in total: 33,500 for on-chip SRAM and 12,387 for standard-cell logic.",
      'Those figures are for the version with core side-channel masking enabled but without masked SHA-3, and they already include the four extra SRAM blocks that masking adds to hold the second share of all masked operands.',
      'For comparison, software on a microcontroller rather than an ASIC (PQClean reference C code on an RP2040 with a Cortex-M0+ core) reaches a peak stack use when signing of 50.6 KB for ML-DSA-44, 77.6 KB for ML-DSA-65, and 119.6 KB for ML-DSA-87.',
    ],
  },
  {
    section: 'gpu-asic-npu',
    id: 'hardware-side-channel-dpa',
    question:
      'Does running polynomial transforms in parallel on an FPGA or ASIC make power analysis harder or easier?',
    answer: [
      'On FPGAs, parallel hardware execution does not inherently reduce side-channel risks compared with microcontrollers and can instead produce stronger, more distinguishable leakage signals.',
      'To counter that leakage, researchers use Number Theoretic Transform blinding techniques that maximize the number of blinding twiddle factors without increasing the total number of modular multiplications.',
    ],
  },
  {
    section: 'gpu-asic-npu',
    id: 'pqc-fault-injection',
    question:
      'How can fault injection break ML-KEM or ML-DSA hardware, and what redundancy detects it?',
    answer: [
      'Fault attacks pose a major threat when combined with chosen-ciphertext attacks on Kyber—bypassing several countermeasures—and can recover secret keys from randomized Dilithium by correcting faulty signatures.',
      'On deterministic lattice signatures, fault-induced partial nonce reuse leaves signatures looking valid, making the attack harder to detect.',
      'In ML-KEM-512 fault-injection tests on CMALU internal registers, Mode-1 detected 100% of single-bit and stuck-at faults with zero latency overhead, and Mode-2 achieved 0% silent data corruption.',
    ],
  },
  {
    section: 'gpu-asic-npu',
    id: 'shared-gpu-key-security',
    question: 'Is it safe to offload PQC private-key operations to a shared multi-tenant GPU?',
    answer: [
      'Shared GPUs still carry cross-tenant timing leakage risks even when hardware partitioning such as NVIDIA Multi-Instance GPU isolates L2 cache slices.',
      "Researchers showed that memory barriers executed inside one Multi-Instance GPU partition propagate across L2 slices and alter load timings in other tenants' partitions.",
      'NVIDIA also notes that its cuPQC-NTT transform library makes no constant-time claims when operating on caller-supplied prime fields.',
    ],
  },
  {
    section: 'gpu-asic-npu',
    id: 'masking-hardware-overhead',
    question: 'How much does adding side-channel masking slow down a PQC hardware core?',
    answer: [
      'Adding first-order masking with randomness generation slowed decapsulation by 4.48x for Kyber and 2.60x for Saber.',
      'Converting values between arithmetic and Boolean masks is one of the primary performance bottlenecks in masked lattice-based hardware, which co-designs like RISQrypt target with dedicated accelerators.',
      'A unified first-order arithmetic-to-Boolean and Boolean-to-arithmetic converter called X2X uses 1,133 LUTs and 2,170 flip-flops on a Kintex-7 FPGA.',
    ],
  },
  {
    section: 'gpu-asic-npu',
    id: 'gpu-vs-cpu-mldsa',
    question:
      'Is a GPU with cuPQC suitable for an enterprise certificate authority issuing millions of ML-DSA certificates?',
    answer: [
      'NVIDIA reports that cuPQC on one H100 GPU reaches 6.5 million key generations, 1 million signatures, and 5.7 million verifications per second for batched ML-DSA-65.',
      'However, CA/Browser Forum rules state a CA must protect its private key in hardware validated to FIPS 140-2/140-3 Level 3 or Common Criteria EAL 4.',
      'Because cuPQC-PK is a device-side CUDA library built to fuse cryptography into GPU kernels for high throughput, it delivers the signing speed but does not by itself meet CA/Browser Forum private-key validation rules.',
    ],
  },
  {
    section: 'hybrid-mechanisms',
    id: 'hybrid-proxy-cpu-power',
    question:
      'How much extra CPU and power does hybrid PQC add on edge proxies without hardware accelerators?',
    answer: [
      'Neither source here tested an edge proxy, so these figures are only a guide: AWS states that moving from classical to hybrid key agreement (X25519 with ML-KEM-768) adds about 1,600 bytes and 80 to 150 microseconds of compute per TLS handshake.',
      'In an AWS KMS GenerateDataKey test, hybrid TLS cut average throughput by about 2.3 percent (108.7 to 106.2 transactions per second) when every request opened a new connection, and by only 0.05 percent when connections were reused.',
      'An arXiv study of mutual TLS 1.3 between two containers (OpenSSL 3.5.0, RSA-2048 authentication) measured about 17 percent more CPU-package energy (343.18 versus 293.62 mJ) and 17 percent more CPU cycles per connection for X25519 plus ML-KEM-768 than for X25519 alone at 0.01 percent packet loss.',
      'At 5 percent packet loss the energy gap was 10 percent, because waiting for the network then dominates the total.',
    ],
  },
  {
    section: 'mldsa-vs-slhdsa',
    id: 'simd-polynomial-math',
    question: 'How do SIMD instructions like AVX-512 or ARM NEON speed up ML-KEM polynomial math?',
    answer: [
      'AVX-512 places each 16-bit ML-KEM polynomial coefficient into a 512-bit vector register, allowing 32-way parallel arithmetic on one instruction.',
      'A single AVX-512 vpmulhw instruction multiplies every pair of 16-bit coefficient lanes in two vector registers and keeps the upper 16 bits.',
      'Each 128-bit ARMv8 NEON register holds eight 16-bit integers, and NEON instructions apply the same arithmetic operation across matching elements of two registers simultaneously.',
      'Adapting Montgomery reduction to use integer SIMD instructions sped up Kyber polynomial multiplication by 6.3 times on Skylake.',
    ],
  },
  {
    section: 'where-time-goes',
    id: 'tls-power-cost',
    question:
      'Why are cloud providers concerned about power costs for post-quantum TLS handshakes?',
    answer: [
      'Hybrid TLS handshakes can increase energy use and CPU load, and one study extrapolates that the server overhead could become significant under production-scale traffic.',
      'Larger public keys can exceed the network Maximum Transmission Unit (MTU), splitting the initial handshake across packets and raising energy use under delay or loss.',
      'In a containerized mutual TLS 1.3 test on an ideal link, hybrid SECP384r1+ML-KEM-1024 used 411.70 mJ of CPU-package energy per connection, about 14% more than classical SECP384r1 (361.69 mJ) and 41% more than ML-KEM-512 alone (291.30 mJ), while ML-KEM-512 alone used 2.6% less than classical X25519 (299.12 mJ).',
      'Under the same handshake attack intensity, post-quantum TLS also keeps server CPU utilization high for a longer time.',
    ],
  },
  {
    section: 'where-time-goes',
    id: 'slhdsa-hash-bottleneck',
    question: 'Why is SLH-DSA still slow to sign even with a hardware hash accelerator?',
    answer: [
      'Even with a general-purpose hash accelerator, SLH-DSA signing stays limited because message formatting overhead leaves the hash core underutilized.',
      'A general-purpose hash accelerator speeds up SLH-DSA by roughly 10 times, but the scheme (standardized from SPHINCS+) still relies heavily on hash operations that make signing slow.',
    ],
  },
  {
    section: 'where-time-goes',
    id: 'legacy-vs-pqc-hardware',
    question: 'How do post-quantum hardware workloads differ from RSA, ECC, and AES acceleration?',
    answer: [
      'Post-quantum algorithms change hardware demands by using SHA-3 and SHAKE hashing and needing much more working memory than RSA.',
      'Utimaco reports that ML-DSA signing inside an HSM can outperform RSA, but it requires substantially more working memory per operation.',
      'Utimaco also notes that an ML-DSA-65 signature is 3,309 B, compared with 256 B for RSA-2048 and about 64 B for ECDSA.',
      "NIST's FIPS 203 (ML-KEM) and FIPS 204 (ML-DSA) standards use SHA-3 and SHAKE functions, while NIST says current applications can keep using AES.",
    ],
  },
  {
    section: 'where-time-goes',
    id: 'when-pqc-hardware-helps',
    question: 'Is dedicated post-quantum hardware useful if modern CPUs run ML-KEM quickly?',
    answer: [
      'Dedicated post-quantum hardware brings real gains on constrained chips, speeding up ML-KEM and ML-DSA by 6 to 9 times on OpenTitan over an unmodified baseline.',
      'Hardware designs can also include physical protections, as seen in the CHIPS Alliance Adams Bridge specification for ML-DSA and ML-KEM side-channel countermeasures.',
      'In regulated environments, federal departments, agencies, and their contractors must follow NIST FIPS 140-3 when building cryptographic modules.',
      'However, researchers note that post-quantum hardware accelerators for small Internet-of-Things devices remain limited and still lack built-in fault detection.',
    ],
  },
  {
    section: 'acceleration-models',
    id: 'check-cpu-flags',
    question: 'How can server CPUs be checked for ML-KEM and ML-DSA instruction sets?',
    answer: [
      'On Linux servers, the /proc/cpuinfo file lists the instruction set extensions that the kernel detected on each processor.',
      'On x86 servers, the flags line in that file shows features such as avx2, a set of vector instructions.',
      'On 64-bit Arm servers, Linux exposes hardware capabilities such as HWCAP_ASIMD for vector instructions and HWCAP_SHA3 for SHA-3 instructions.',
      "In OpenSSL on x86, the '~' character in the OPENSSL_ia32cap setting switches off chosen processor extensions, which helps to compare speed with and without them.",
    ],
  },
  {
    section: 'arm-generations',
    id: 'cortex-m-pqc-coprocessor',
    question:
      'Can small ARM Cortex-M microcontrollers run ML-KEM-512 in firmware without a coprocessor?',
    answer: [
      'Small ARM Cortex-M microcontrollers can run ML-KEM-512 purely in firmware without a dedicated cryptographic coprocessor.',
      'On an Arm Cortex-M0+ microcontroller, researchers estimate 2.83 millijoules for a complete ML-KEM-512 key exchange, against 48.9 millijoules for elliptic curve P-256.',
      'Optimized Cortex-M4 firmware speeds up the Number Theoretic Transform, the core polynomial math, while keeping random access memory use low.',
      'For Kyber768, the forerunner of ML-KEM-768, decapsulation protected by masking takes 2,978,441 cycles on a Cortex-M4, including the generation of random numbers.',
    ],
  },
  {
    section: 'crypto-agility',
    id: 'legacy-iot-constraints',
    question:
      "Why can't legacy factory sensors and smart meters simply receive a firmware patch for post-quantum encryption?",
    answer: [
      'Older devices may lack the combination of memory, input and output, processing power, and bandwidth that post-quantum schemes need.',
      'NSA warns that some components, such as firmware update options, likely cannot be changed after purchase, so a software patch alone cannot make them quantum-resistant.',
      'In its CNSA 2.0 guidance, NSA adds that customers who do not check this when they buy risk having to purchase new products in 2030.',
    ],
  },
  {
    section: 'gpu-asic-npu',
    id: 'asic-field-updates',
    question:
      'How do vendors fix a timing bug like KyberSlash in hardwired ASIC chips already in the field?',
    answer: [
      'When a flaw in a fixed-function chip cannot be patched, vendors turn to software replacements or replace the hardware itself.',
      'KyberSlash itself was a software timing leak where dividing a secret value by a public number took variable processor cycles depending on the input.',
      'When hardware or firmware updates are unavailable, the UK National Cyber Security Centre says software replacements may provide a more secure alternative.',
      'In a 2017 security advisory, Yubico offered affected customers mitigation recommendations and a replacement program for their hardware security keys.',
    ],
  },
  {
    section: 'gpu-asic-npu',
    id: 'shared-asic-datapath',
    question: 'How do modern ASICs share one hardware circuit across both ML-KEM and ML-DSA?',
    answer: [
      'Unified chips share one polynomial math unit, plus carefully managed memory, across ML-KEM and ML-DSA.',
      'In the KaLi research design, one flexible polynomial unit runs Kyber, now ML-KEM, twice as fast as Dilithium, now ML-DSA.',
      'In Adams Bridge, the engine for the Number Theoretic Transform, the fast polynomial math that both algorithms use, connects two stages of two butterfly units in series.',
    ],
  },
]
