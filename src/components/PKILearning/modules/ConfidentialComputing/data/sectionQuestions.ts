// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'attestation',
    id: 'standards-govern-remote-attestation-formats-buyers-request',
    question:
      'What standards govern remote attestation formats, and should buyers request IETF RATS, EAT, or CoRIM?',
    answer: [
      'IETF RATS, EAT, and CoRIM cover different layers of remote attestation rather than competing formats, so interoperable deployments request them together.',
      'IETF RFC 9334 defines the Remote Attestation Procedures (RATS) architecture, a processor-neutral model for generating, conveying, and evaluating security claims.',
      'IETF RFC 9711 defines the Entity Attestation Token (EAT), an attested set of claims describing device state for a relying party.',
      'IETF draft-ietf-rats-corim defines Concise Reference Integrity Manifests (CoRIM) in CBOR binary format to carry vendor endorsements and reference values.',
    ],
  },
  {
    section: 'attestation',
    id: 'remote-verifier-trust-intel-dcap-amd-vcek',
    question:
      'How does a remote verifier trust Intel DCAP, AMD VCEK, or Arm CCA quotes without trusting the host?',
    answer: [
      'A remote verifier trusts hardware-signed quotes because the host cannot extract isolated signing keys and cannot replay old reports past a fresh nonce.',
      'IETF RFC 9334 explains that protecting attestation signing keys stops forgery, while signing an unpredictable verifier nonce proves freshness.',
      'Intel documents that DCAP verification checks Provisioning Certification Key (PCK) certificates, revocation lists, TCB data, and Quoting Enclave identities.',
      'AMD SEV-SNP reports chain from the Versioned Chip Endorsement Key (VCEK) to AMD Signing and Root Keys, while Arm CCA binds Platform and Realm tokens.',
    ],
  },
  {
    section: 'attestation',
    id: 'plain-english-remote-attestation-called-proof-privacy',
    question: 'In plain English, what is remote attestation and why is it called proof of privacy?',
    answer: [
      'Remote attestation is a hardware-signed check that lets a remote verifier confirm what software and platform state are running inside a confidential environment.',
      "The Confidential Computing Consortium explains that attestation gives a verifier an authentic, accurate, and timely report about an attester's software and data state.",
      'People informally call it proof of privacy because a verified trusted execution environment protects data confidentiality, data integrity, and code integrity while in use.',
      'However, attestation checks hardware and loaded code against reference values, so actual user privacy still depends on what the attested application code does.',
    ],
  },
  {
    section: 'quantum-threats',
    id: 'enabling-confidential-vms-make-systems-quantum-safe',
    question:
      'Does enabling confidential VMs make systems quantum-safe and automatically pass security audits?',
    answer: [
      'No, turning on confidential VMs neither makes a system quantum-safe nor automatically passes regulatory or security audits.',
      'Current confidential VM attestation uses classical ECDSA signatures, which NIST IR 8547 classifies as quantum-vulnerable and deprecates after 2030 and disallows after 2035.',
      'Microsoft documents that confidential VM protection levels differ based on configuration, requiring attestation policies, encryption key controls, and secure boot settings.',
      "Microsoft's cloud shared responsibility model states that for infrastructure-as-a-service virtual machines, customers still manage operating systems, applications, and workload security.",
    ],
  },
  {
    section: 'quantum-threats',
    id: 'harvest-now-decrypt-later-matter-tee-attestation',
    question:
      'Why does harvest now, decrypt later matter for TEE attestation if quotes are checked live?',
    answer: [
      'Harvest now, decrypt later does not retroactively break a live attestation signature, but it does threaten classical TLS key exchange protecting data sent to the TEE.',
      'NIST IR 8547 explains that unlike encryption facing harvest now, decrypt later attacks, authentication remains secure while signing keys are secure during verification.',
      'IETF RFC 9958 explains that adversaries can record classically encrypted traffic today and decrypt it once a cryptographically relevant quantum computer arrives.',
      'IETF RFC 9958 adds that even short-lived authentication often depends on long-lived hardware root keys that are difficult to replace in the field.',
    ],
  },
  {
    section: 'quantum-threats',
    id: 'teams-design-hybrid-ml-kem-ml-dsa',
    question:
      'How can teams design hybrid ML-KEM and ML-DSA attestation channels before native PQC silicon?',
    answer: [
      'Before native post-quantum silicon arrives, teams can protect confidential channels using hybrid ML-KEM TLS 1.3 key agreement bound to hardware attestation evidence.',
      'IETF RFC 10024 defines hybrid TLS 1.3 key agreement mechanisms like X25519MLKEM768 that combine ML-KEM with ephemeral elliptic-curve Diffie-Hellman.',
      'IETF draft-fossati-seat-expat describes binding remote attestation evidence to a TLS session using exported authenticators, while classical silicon still signs the underlying quote.',
      'NIST IR 8547 adds that dual or hybrid signatures require every component signature to verify, allowing ML-DSA co-signing alongside classical hardware roots.',
    ],
  },
  {
    section: 'quantum-threats',
    id: 'nist-sp-800-208-fips-140-3',
    question:
      'Do NIST SP 800-208 or FIPS 140-3 require post-quantum signatures for TEE firmware and attestation keys yet?',
    answer: [
      'No, neither NIST SP 800-208 nor FIPS 140-3 currently requires post-quantum signatures for TEE firmware updates or attestation keys.',
      'NIST SP 800-208 states that stateful hash-based schemes like LMS and XMSS are not for general use, noting constrained device firmware updates as one fitting application.',
      "NIST's FIPS 140-3 Implementation Guidance covers validation rules when a module implements SP 800-208, FIPS 204 ML-DSA, or FIPS 205 SLH-DSA rather than mandating them today.",
      'NIST IR 8547 allows organizations to keep using classical ECDSA during migration, deprecating it after 2030 and disallowing it under NIST standards after 2035.',
    ],
  },
  {
    section: 'quantum-threats',
    id: 'servers-need-post-quantum-hardware-readiness-today',
    question:
      'Why do servers need post-quantum hardware readiness today before quantum computers can break RSA?',
    answer: [
      'Server hardware needs post-quantum readiness now because chip design, fabrication, and deployment cycles span many years ahead of 2030 and 2035 migration deadlines.',
      'NIST IR 8547 deprecates quantum-vulnerable digital signatures like RSA and ECDSA after 2030 and disallows them after 2035, while urging immediate hardware integration.',
      'NIST CSWP 39 explains that cryptographic functions built into an integrated circuit chip cannot change after manufacture, so updating algorithms requires replacing the chip.',
      'The UK National Cyber Security Centre similarly directs organizations to complete asset discovery including servers by 2028, prioritize migrations by 2031, and finish by 2035.',
    ],
  },
  {
    section: 'tee-fundamentals',
    id: 'use-confidential-computing-organization-already-trusts-cloud',
    question:
      'Why use confidential computing if an organization already trusts its cloud provider?',
    answer: [
      'Organizations use confidential computing even when trusting their cloud provider because it protects sensitive data in memory against compromised hosts, insider threats, and breaches.',
      'The Confidential Computing Consortium explains that hardware-isolated environments prevent unauthorized access to data in use, raising security for organizations managing sensitive and regulated data.',
      'Amazon Web Services explains that cryptographic attestation lets multiple parties pool and process sensitive data together without revealing raw data to one another.',
      'Microsoft states that Azure confidential computing reduces required trust in operators and privileged actors by isolating running data inside a hardware-based trusted execution environment.',
    ],
  },
  {
    section: 'tee-fundamentals',
    id: 'confidential-computing-stop-cloud-provider-from-handing',
    question:
      'Can confidential computing stop a cloud provider from handing over customer data under a secret government subpoena?',
    answer: [
      'Properly configured confidential computing prevents a cloud provider from reading unencrypted workload data during normal operations, though it cannot block legal compulsion for records the provider holds.',
      'Microsoft states that when Azure confidential computing is properly configured, Microsoft cannot access unencrypted customer data, and secure key release requires cryptographic attestation before releasing keys.',
      'Amazon Web Services explains that if legally compelled by a valid government order, it may have to disclose customer content and can be legally prohibited from notifying customers.',
      'The Confidential Computing Consortium adds that confidential computing does not protect against all physical attacks and still relies on shared datacenter physical security.',
    ],
  },
  {
    section: 'tee-fundamentals',
    id: 'confidential-computing-useful-users-still-have-trust',
    question:
      'Why is confidential computing useful if users still have to trust chip makers like Intel, AMD, or Arm?',
    answer: [
      'Shifting trust to the chip maker still reduces risk substantially because it removes the host operating system, hypervisor, and cloud administrators from the trusted boundary.',
      'The Confidential Computing Consortium explains that minimizing trusted dependencies removes operating system vendors, platform vendors, and cloud administrators from parties that could compromise running data.',
      'Users also do not have to rely on blind vendor promises alone when evaluating a trusted execution environment.',
      'The Consortium notes that relying parties can build assurance through third-party evaluation laboratories, industry certifications, and community audits of open-source hardware, firmware, and software components.',
    ],
  },
  {
    section: 'tee-fundamentals',
    id: 'zero-trust-confidential-cloud-claims-overstate-protection',
    question:
      'Do zero-trust confidential cloud claims overstate protection when the host can still deny service or observe traffic patterns?',
    answer: [
      'Yes, claiming absolute zero-trust protection overstates what hardware enclaves guarantee, because a malicious host can still disrupt availability or observe external patterns.',
      'The Confidential Computing Consortium states that there is no absolute security and explicitly lists availability attacks, such as denial of service, as outside current hardware TEE threat models.',
      'The Consortium also notes that confidentiality assurances assume no exploitable side channels, which could let others infer information about the data or its execution.',
      'Its outreach whitepaper further warns that network packet metadata can still allow observers to infer sensitive user behavior unless protected separately.',
    ],
  },
  {
    section: 'tee-fundamentals',
    id: 'attacker-compromises-guest-os-inside-confidential-vm',
    question:
      'If an attacker compromises the guest OS inside a confidential VM, does the TEE stop data theft or lateral movement?',
    answer: [
      'No, once an attacker compromises the guest operating system inside a confidential virtual machine, the hardware enclave does not stop data theft or network lateral movement.',
      'The Confidential Computing Consortium states that confidential computing focuses on threats outside the workload and does not protect against vulnerabilities within the guest operating system or workload.',
      'Microsoft states that confidential virtual machines provide hardware-based isolation between virtual machines, the hypervisor, and host management code, which still separates other guests and the host.',
      'Under cloud shared responsibility, Microsoft explains that customers remain responsible for managing virtual machine operating systems, applications, and application-level network controls.',
    ],
  },
  {
    section: 'tee-fundamentals',
    id: 'confidential-computing-memory-encryption-protect-against-sql',
    question:
      'Does confidential computing memory encryption protect against SQL injection, stolen API keys, or buggy application code?',
    answer: [
      'No, memory encryption only blocks unauthorized reads from outside the trusted execution environment, not application-layer attacks like SQL injection, stolen credentials, or buggy code.',
      'The Confidential Computing Consortium explains that confidential computing targets threats external to the workload and does not protect against vulnerabilities inside the workload itself.',
      'Because the processor decrypts data inside the enclave for the running program, the Consortium notes that a TEE processes malicious inputs faithfully just like benign ones.',
      'Microsoft states that in cloud infrastructure deployments, customers remain responsible for securing their own applications and configuring application-level controls.',
    ],
  },
  {
    section: 'tee-fundamentals',
    id: 'intel-sgx-still-chosen-over-confidential-vms',
    question: 'When is Intel SGX still chosen over confidential VMs like TDX or SEV-SNP?',
    answer: [
      'Teams still choose Intel SGX process enclaves when they want the smallest possible trust boundary without trusting a guest operating system.',
      'A 2026 study notes that SGX remains widely used for confidential cloud services, private communication, secure payment processing, and privacy-focused advertising.',
      'Microsoft states that most new deployments start with AMD SEV-SNP or Intel TDX confidential virtual machines, reserving SGX for enclave-aware application designs.',
      'Microsoft explains that confidential virtual machines let teams migrate many existing applications without code changes, whereas SGX requires building or adapting code for enclaves.',
    ],
  },
  {
    section: 'tee-fundamentals',
    id: 'confidential-computing-compare-homomorphic-encryption-multi',
    question:
      'How does confidential computing compare to homomorphic encryption and multi-party computation?',
    answer: [
      'Confidential computing runs general-purpose analytics much faster than fully homomorphic encryption (FHE) or secure multi-party computation (MPC), but it requires trusting the chip maker.',
      'A 2026 IEEE Access study explains that cryptographic methods like FHE and MPC give strong confidentiality yet remain impractical for general workloads due to extreme compute cost.',
      'By contrast, hardware Trusted Execution Environments (TEEs), which isolate code inside a processor, bypass those cryptographic performance limits for everyday analytics.',
      'However, a 2024 security paper notes that current TEEs remain vulnerable to physical attacks and anchor their attestation trust in the chip manufacturer.',
    ],
  },
  {
    section: 'vendor-architectures',
    id: 'arm-cca-realm-mean-confidential-computing',
    question: 'What is Arm CCA and what does a Realm mean in confidential computing?',
    answer: [
      'Arm CCA stands for Arm Confidential Compute Architecture, a hardware security extension in Armv9-A processors for running confidential virtual machines.',
      'Arm explains that its Realm Management Extension (RME) creates Realms, which are hardware-isolated trusted execution environments that protect sensitive workloads and data.',
      'Arm states that CCA separates the processor into a Normal world for the host hypervisor, a Secure world for TrustZone, and a Realm world for confidential computing.',
      'Arm notes that Realm Management Monitor firmware manages Realm execution and memory transitions while leaving scheduling and resource allocation to the host hypervisor.',
    ],
  },
  {
    section: 'vendor-architectures',
    id: 'much-extra-confidential-vms-cost-aws-azure',
    question: 'How much extra do confidential VMs cost on AWS, Azure, and Google Cloud?',
    answer: [
      'Pricing premiums vary by cloud provider, ranging from no extra compute fee on some configurations to a 10 percent surcharge or flat per-vCPU and per-GB fees.',
      'AWS states that AMD SEV-SNP on shared-tenancy EC2 instances adds an hourly fee equal to 10 percent of the On-Demand rate, while Dedicated Hosts add no extra charge.',
      'Google Cloud states that Confidential VMs add flat per-vCPU and per-GB hourly fees on top of Compute Engine rates, depending on whether you pick SEV, SEV-SNP, or TDX.',
      'Microsoft states that Azure Attestation is free, while Azure confidential VMs can add monthly storage charges for the guest state disk and higher fees for encrypted OS disks.',
    ],
  },
  {
    section: 'vendor-architectures',
    id: 'confidential-vms-break-live-migration-autoscaling-observabil',
    question: 'Do confidential VMs break live migration, autoscaling, or observability agents?',
    answer: [
      'Confidential VMs restrict live migration and host-side memory monitoring, while CPU-based autoscaling and monitoring agents installed inside the guest OS continue to work.',
      'Microsoft states that Azure confidential VMs do not support live migration, and Google Cloud limits live migration to specific AMD SEV machine types rather than SEV-SNP or TDX.',
      'Google Cloud notes that larger confidential VMs boot more slowly, and Microsoft states that platform memory metrics report zero so autoscaling relies on CPU rules instead.',
      'Microsoft confirms that host services cannot read guest memory or CPU state, so observability agents run inside the guest operating system rather than on the host.',
    ],
  },
  {
    section: 'vendor-architectures',
    id: 'real-world-slowdown-running-postgresql-intel-tdx',
    question: 'What is the real-world slowdown of running PostgreSQL on Intel TDX or AMD SEV-SNP?',
    answer: [
      'In a 2026 PostgreSQL 16.9 benchmark on AMD SEV-SNP, analytical query suites ran roughly 6% to 23% slower than on an unencrypted KVM virtual machine.',
      'That study traced CPU and memory slowdowns to Reverse Map Table (RMP) page-ownership checks during address translation, which raised cycles per instruction from 1.28 to 2.33.',
      'Storage and I/O also slow down because confidential VMs stage device transfers through shared bounce buffers, such as SWIOTLB in Linux TDX guests, rather than direct memory access.',
      'For networking, Google Cloud warns that Confidential VM instances can experience lower network bandwidth and higher latency than standard non-confidential instances.',
    ],
  },
  {
    section: 'vendor-architectures',
    id: 'intel-sgx-enclaves-slow-down-system-calls',
    question: 'Why do Intel SGX enclaves slow down on system calls or large memory footprints?',
    answer: [
      'Intel SGX enclaves slow down on system calls because an enclave cannot invoke the untrusted operating system directly and has to exit and re-enter through expensive transitions.',
      'A 2022 SGX benchmark study explains that each system call requires an OCALL (outside call) exit that flushes enclave translation lookaside buffer (TLB) entries for security.',
      'Memory footprints larger than the hardware Enclave Page Cache (EPC), the encrypted RAM region holding enclave pages, trigger encrypted page evictions to regular DRAM.',
      'That benchmark measured each EPC page eviction at an average of 12,000 CPU cycles because the processor encrypts, hashes, and later decrypts and checks evicted pages.',
    ],
  },
  {
    section: 'vendor-architectures',
    id: 'intel-tdx-block-hypervisor-from-reading-guest',
    question:
      'How does Intel TDX block the hypervisor from reading guest RAM while scheduling CPUs?',
    answer: [
      'Intel TDX runs a special TDX Module in Secure Arbitration Mode (SEAM) between the hypervisor and the guest, so the hypervisor can schedule execution without reading private data.',
      'Linux kernel documentation explains that TDX encrypts guest RAM with Multi-Key Total Memory Encryption (MKTME) private key identifiers that are only accessible inside SEAM mode.',
      "A 2023 TDX architecture study notes that Secure EPT (SEPT), a protected extended page table encrypted with the guest's private key, guards private memory address translations.",
      'During context switches back to the hypervisor, TDX clears or isolates guest-specific state from internal CPU registers and buffers such as TLB and branch prediction entries.',
    ],
  },
  {
    section: 'vendor-architectures',
    id: 'intel-tdx-amd-sev-snp-compare-threat',
    question: 'How do Intel TDX and AMD SEV-SNP compare on threat models, TCB, and attestation?',
    answer: [
      'Both Intel TDX and AMD SEV-SNP exclude the host hypervisor from the Trusted Computing Base (TCB) to protect VM memory and CPU state, though their architectures differ.',
      "TDX puts Intel's CPU hardware, SEAM loaders, TDX Module software, and SGX architectural enclaves in its TCB, whereas SEV-SNP relies on firmware inside the separate AMD Secure Processor.",
      'For memory integrity, SEV-SNP enforces page ownership through a Reverse Map Table (RMP) and adds four in-guest privilege levels (VMPL), while TDX uses Secure EPT inside SEAM.',
      'For attestation, TDX uses an SGX Quoting Enclave and Intel PCK certificates, whereas SEV-SNP signs reports with a per-chip VCEK chaining to AMD ASK and ARK roots.',
    ],
  },
  {
    section: 'vendor-architectures',
    id: 'intel-xeon-amd-epyc-generations-support-tdx',
    question:
      'Which Intel Xeon and AMD EPYC generations support TDX and SEV-SNP, and what SKU traps exist?',
    answer: [
      'Intel TDX runs on 4th and 5th Gen Xeon Scalable and Xeon 6 CPUs, while AMD SEV-SNP starts with 3rd Gen EPYC 7003 (Milan) server CPUs.',
      'AMD lists SEV-SNP starting on EPYC 7003 (Milan), expanding with 256-bit AES-XTS on EPYC 8004 and 9004 (Genoa), and adding Trusted I/O on EPYC 9005 (Turin).',
      'A major Intel SKU trap is that 4th Gen Xeon Scalable (Sapphire Rapids) supports TDX only on select TDX-enabled SKUs rather than every chip in the line.',
      'Firmware also matters, because Linux assumes that the BIOS has loaded the TDX module, although the TDX architecture itself does not require this.',
    ],
  },
  {
    section: 'vendor-architectures',
    id: 'go-python-microservice-lift-shift-intel-tdx',
    question:
      'Can a Go or Python microservice lift and shift to Intel TDX or AMD SEV-SNP without a rewrite?',
    answer: [
      'No rewrite is needed because Intel TDX and AMD SEV-SNP isolate whole virtual machines, allowing many Go or Python services to migrate without application code changes.',
      'AMD states that SEV still requires enablement in the guest operating system and hypervisor so the virtual machine can mark which memory pages stay encrypted.',
      'Intel TDX likewise requires guest kernel support because hypervisor duties move into the guest, where the kernel handles Virtualization Exceptions, special traps for restricted operations.',
      'Microsoft documents that its confidential virtual machines offer configurable attestation policies that check platform compliance before workload start, and secret key release tied to successful attestation.',
    ],
  },
]
