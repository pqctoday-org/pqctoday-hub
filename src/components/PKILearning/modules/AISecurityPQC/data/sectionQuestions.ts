// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'agentic-ai',
    id: 'happens-prompt-injection-tricks-ai-agent-into',
    question:
      'What happens if prompt injection tricks an AI agent into calling a post-quantum signing tool?',
    answer: [
      'Post-quantum signing cannot stop prompt injection, so a tricked agent still produces a valid digital signature over the malicious payload.',
      "NIST FIPS 204 explains that a digital signature authenticates data integrity and the signer's identity, not whether the prompt was safe.",
      "The UK National Cyber Security Centre warns that prompt injection exploits large language models' inability to separate data from instructions.",
      'OWASP advises keeping authorization and least-privilege controls outside the model, validating tool calls against permissions, and requiring human approval for consequential actions.',
    ],
  },
  {
    section: 'agentic-ai',
    id: 'teams-issue-validate-short-lived-agent-tokens',
    question:
      'How can teams issue and validate short-lived agent tokens today to swap RS256 for ML-DSA later?',
    answer: [
      'Teams can centralize token verification behind a cryptographic gateway and use configurable algorithm allow-lists so tool integrations do not hardcode RS256.',
      'NIST CSWP 39 explains that centralizing cryptographic operations in a gateway lets organizations rotate keys and deploy new algorithms without modifying individual components.',
      'IETF RFC 8725 states that JSON Web Token libraries must let callers specify allowed algorithms and design applications for cryptographic agility.',
      'Because RFC 9964 introduces the Algorithm Key Pair key format and kilobyte-scale ML-DSA signatures, servers can return HTTP 431 unless header limits are sized accordingly.',
    ],
  },
  {
    section: 'agentic-ai',
    id: 'hybrid-x25519mlkem768-handshake-work-ai-agent-connects',
    question:
      'How does a hybrid X25519MLKEM768 handshake work when an AI agent connects to a remote MCP server?',
    answer: [
      'A remote Model Context Protocol agent connects over Streamable HTTP using Transport Layer Security 1.3, where client and server combine classical and post-quantum key shares.',
      'Under IETF RFC 10024, the client sends a 1,216-byte share concatenating its ML-KEM-768 encapsulation key, which wraps a secret, with its X25519 share.',
      'The server replies with a 1,120-byte share concatenating the ML-KEM ciphertext, meaning the wrapped secret, with its ephemeral X25519 share.',
      'Both endpoints concatenate the two 32-byte shared secrets into one 64-byte secret and feed it into the TLS 1.3 key schedule to protect session traffic.',
    ],
  },
  {
    section: 'agentic-ai',
    id: 'multi-agent-systems-verify-signed-tool-call',
    question:
      'How can multi-agent systems verify signed tool-call audit logs ten years after signing keys expire?',
    answer: [
      'Systems keep signed audit logs verifiable after keys rotate or expire by adding trusted timestamps and periodically renewing them inside an archive evidence record.',
      'IETF RFC 3161 explains that a time-stamping service proves signed data already existed before a specific time, prior to key expiration or compromise.',
      'IETF RFC 4998 defines Evidence Record Syntax, which wraps signed records with Archive Timestamps and renews them before older cryptographic mechanisms weaken.',
      'Signing future logs and archive timestamps with post-quantum schemes like ML-DSA under NIST FIPS 204 protects long-term integrity against quantum computers.',
    ],
  },
  {
    section: 'agentic-ai',
    id: 'kilobyte-sized-ml-dsa-signatures-certificates-blow',
    question:
      'Will kilobyte-sized ML-DSA signatures and certificates blow up HTTP headers or slow down chatty agent RPCs?',
    answer: [
      'Yes, kilobyte-sized ML-DSA signatures and certificates can exceed default HTTP header limits and add noticeable overhead to frequent, non-resumed agent calls.',
      'NIST FIPS 204 specifies ML-DSA public keys from 1,312 to 2,592 bytes and signatures from 2,420 to 4,627 bytes, far larger than 64-byte elliptic-curve signatures.',
      'Under IETF RFC 6585, servers reject oversized HTTP headers with status 431, which larger signed bearer tokens can trigger if header limits stay small.',
      'Cloudflare reports that post-quantum certificate chains add tens of kilobytes per fresh TLS handshake, noticeably impacting connection performance unless connections or sessions are reused.',
    ],
  },
  {
    section: 'ai-assisted-migration',
    id: 'where-teams-start-inventorying-rsa-ecc-dependencies',
    question:
      'Where should teams start when inventorying RSA and ECC dependencies across an ML training and inference stack?',
    answer: [
      'NIST and CISA advise starting with automated cryptographic discovery across codebases, running systems, and networks to locate quantum-vulnerable RSA and elliptic-curve algorithms.',
      'NIST SP 1800-38B demonstrates combining passive discovery tools with existing repositories and asset databases to find vulnerable public-key cryptography and prioritize replacement.',
      'CISA explains that automated cryptography discovery and inventory tools collect cryptographic characteristics across information systems and assets containing quantum-vulnerable algorithms.',
      'OWASP CycloneDX provides a Cryptography Bill of Materials format to catalog discovered algorithms, keys, certificates, and their relationships to software components.',
    ],
  },
  {
    section: 'model-weights',
    id: 'confidential-ai-inference-post-quantum-key-exchange',
    question:
      'What is confidential AI inference, and why is post-quantum key exchange paired with GPU enclaves?',
    answer: [
      'Confidential AI inference runs models and prompts inside hardware-isolated CPU and GPU environments so that cloud hosts cannot inspect the data while it is in use.',
      'NVIDIA explains that Confidential Computing uses memory-encrypted confidential virtual machines, confidential GPUs, and encrypted interconnects to run production inference on trusted hardware.',
      'Because prompts and keys still cross networks before entering the enclave, NIST IR 8547 warns that adversaries can harvest encrypted traffic today to decrypt later.',
      'IETF RFC 10024 pairs classical key exchange with ML-KEM in TLS 1.3 so traffic entering confidential workloads stays protected against both classical and quantum attackers.',
    ],
  },
  {
    section: 'model-weights',
    id: 'post-quantum-security-questions-rfp-ask-third',
    question:
      'What post-quantum security questions should an RFP ask a third-party confidential AI inference platform?',
    answer: [
      'CISA, NVIDIA, and Microsoft guidance highlights checking attested CPU and GPU enclaves, post-quantum transport, key release controls, and a vendor migration roadmap.',
      'NVIDIA and Microsoft note that remote attestation should cryptographically prove both CPU and GPU state before releasing secrets, with TLS terminating inside the attested workload.',
      'IETF RFC 10024 and NIST FIPS 204 provide concrete benchmarks for checking hybrid TLS 1.3 key exchange and post-quantum signatures on inference endpoints.',
      'CISA, NSA, and NIST advise requesting a cryptographic inventory and a vendor post-quantum roadmap covering supply chain plans and update timelines.',
    ],
  },
  {
    section: 'model-weights',
    id: 'key-release-work-confidential-gpu-enclave-so',
    question:
      'How should key release work for a confidential GPU enclave so the cloud provider never sees model weights?',
    answer: [
      'A strong, documented approach is attestation-gated Secure Key Release, where a key vault checks cryptographic proof of hardware isolation before releasing decryption keys.',
      'Microsoft documents that Azure Key Vault checks an attestation token against a release policy and wraps the key to a single-use key only that attested VM can unwrap.',
      'Microsoft also notes that Azure Key Vault tokens cover only CPU measurements, so teams verify NVIDIA GPU attestation separately before releasing sensitive model weights.',
    ],
  },
  {
    section: 'model-weights',
    id: '15-year-verifiable-ai-model-weights-use',
    question:
      'Should 15-year verifiable AI model weights use ML-DSA, SLH-DSA, or stateful LMS and XMSS?',
    answer: [
      'Stateless ML-DSA or SLH-DSA fits most long-term model signing pipelines, whereas stateful LMS and XMSS fit only tightly controlled hardware signing environments.',
      'IETF RFC 10033 states that most applications producing unrestricted numbers of signatures should use stateless schemes like hash-based SLH-DSA or lattice-based ML-DSA instead of stateful keys.',
      'The UK National Cyber Security Centre notes that stateful hash-based LMS and XMSS protect against quantum computers but apply only to a limited subset of use cases.',
      'IETF RFC 10033 adds that meeting stateful key safety rules often requires purpose-designed hardware security modules, dedicated devices that prevent accidental key reuse.',
    ],
  },
  {
    section: 'model-weights',
    id: 'signing-ai-model-ml-dsa-different-from',
    question: 'How is signing an AI model with ML-DSA different from posting a SHA-256 hash?',
    answer: [
      "Signing an AI model with ML-DSA shows who signed it and reveals tampering, whereas a posted hash alone cannot verify the publisher's identity.",
      "NIST FIPS 204 states that digital signatures detect unauthorized modifications to data, authenticate the signatory's identity, and provide evidence to third parties.",
      'The OpenSSF notes that public hubs otherwise give no proof that an uploaded model matches training output or traces back to its creator.',
      'Unlike classical signatures, ML-DSA uses post-quantum math that the UK National Cyber Security Centre says is believed to resist both classical and quantum computers.',
    ],
  },
  {
    section: 'model-weights',
    id: 'plan-quantum-resistant-model-signatures-today-models',
    question:
      'Why plan for quantum-resistant model signatures today if models are replaced every six months?',
    answer: [
      'Signatures used for only six months face less immediate risk than encrypted secrets, yet planning still matters because trust anchors live long and migration takes time.',
      'The UK National Cyber Security Centre notes that quantum signature forgery matters before quantum computers arrive, especially for high-value trust anchors with long lifetimes.',
      'NIST IR 8547 states that NIST will deprecate quantum-vulnerable digital signatures after 2030 and disallow them after 2035, with sensitive federal systems adopting PQC signatures by 2031.',
      'The UK National Cyber Security Centre adds that post-quantum algorithms are not always drop-in replacements, so system owners should begin migration planning early.',
    ],
  },
  {
    section: 'model-weights',
    id: 'confidential-gpu-remote-attestation-break-down-hardware',
    question:
      'Why does confidential GPU remote attestation break down if the hardware root of trust still uses ECDSA?',
    answer: [
      'Remote attestation breaks down because a cryptographically relevant quantum computer could forge classical ECDSA signatures and impersonate genuine confidential GPU hardware.',
      'The UK National Cyber Security Centre warns that an attacker with such a quantum computer could forge signatures to impersonate key owners or tamper with authenticated data.',
      'IETF RFC 9334 explains that compromising attestation key material breaks remote attestation assurance because attackers can forge hardware evidence.',
      'Because key vaults check attestation token signatures before releasing decryption keys, forged evidence could trick a verifier into releasing protected model weights.',
    ],
  },
  {
    section: 'model-weights',
    id: 'much-slower-slh-dsa-signing-ml-dsa',
    question:
      'How much slower is SLH-DSA signing than ML-DSA, and how much extra registry storage does it add?',
    answer: [
      'SLH-DSA signing is hundreds to thousands of times slower than ML-DSA, while its extra signature storage is only tens of kilobytes per artifact.',
      "Cloudflare's 2026 comparison puts SLH-DSA-128f signing at 720 times and SLH-DSA-128s signing at 14,000 times the CPU time of ML-DSA-44.",
      'NIST FIPS 204 lists ML-DSA signatures from 2,420 to 4,627 bytes, whereas Cloudflare lists SLH-DSA-128s at 7,856 bytes and SLH-DSA-128f at 17,088 bytes.',
      'Adding tens of kilobytes per signed checkpoint or shard is tiny next to multi-gigabyte model files, so signing CPU time is the main trade-off.',
    ],
  },
  {
    section: 'model-weights',
    id: 'stateful-hash-based-signature-state-counter-messed',
    question:
      'If a stateful hash-based signature state counter is messed up, is the signing key permanently ruined?',
    answer: [
      'Yes, if the mistake reuses a one-time key in LMS or XMSS, because forgeries then become computationally feasible and the signing key should be revoked.',
      'IETF RFC 10033 warns that each one-time key must never be reused and backup management must avoid rolling back to already-used keys.',
      'NIST SP 800-208 requires generating stateful keys and signatures inside hardware modules that forbid exporting secret keying material, even in encrypted form.',
      'Organizations that cannot maintain strict hardware state tracking can instead use stateless post-quantum signature standards such as NIST ML-DSA or SLH-DSA.',
    ],
  },
  {
    section: 'pipeline-threats',
    id: 'ai-training-pipeline-still-at-quantum-risk',
    question:
      'Why is an AI training pipeline still at quantum risk when patient records at rest use AES-256?',
    answer: [
      'AES-256 symmetric encryption resists known quantum attacks, yet the public-key cryptography surrounding a training pipeline remains vulnerable to future quantum computers.',
      'NIST IR 8547 explains that symmetric standards with at least 128 bits of classical security are significantly less vulnerable than public-key schemes.',
      "In contrast, classical key establishment used for network transfers and key wrapping, along with digital signatures, breaks under Shor's quantum algorithm.",
      'Adversaries can harvest encrypted traffic or wrapped keys today and decrypt long-lived medical records once a cryptographically relevant quantum computer arrives.',
    ],
  },
  {
    section: 'pipeline-threats',
    id: 'ai-model-invent-own-unbreakable-encryption-instead',
    question:
      'Can an AI model invent its own unbreakable encryption instead of using NIST post-quantum algorithms?',
    answer: [
      'No, trustworthy encryption rests on hard mathematical problems and years of open public scrutiny, which training a neural network does not provide.',
      'Google Brain researchers Abadi and Andersen noted that neural networks are generally not meant to be great at cryptography, and the simplest ones cannot even compute XOR.',
      'Their adversarial training only tests against specific trained attacker networks rather than all possible adversaries considered in formal cryptographic security definitions.',
      'By contrast, NIST spent years narrowing post-quantum key-exchange and signature candidates like ML-KEM so researchers could subject each proposal to thorough public scrutiny.',
    ],
  },
  {
    section: 'pipeline-threats',
    id: 'eu-ai-act-nist-ai-rmf-explicitly',
    question:
      'Do the EU AI Act or NIST AI RMF explicitly require post-quantum cryptography for high-risk AI systems?',
    answer: [
      'Neither the EU AI Act nor the NIST AI Risk Management Framework names post-quantum cryptography directly, leaving it implied under broader cybersecurity duties.',
      'Article 15 of the EU AI Act requires high-risk AI systems to achieve appropriate cybersecurity throughout their lifecycle using technical solutions proportional to risks.',
      'NIST AI 100-1 is a voluntary framework calling for secure and resilient AI systems integrated into broader enterprise cybersecurity risk management.',
    ],
  },
  {
    section: 'pipeline-threats',
    id: 'harvesting-encrypted-ai-training-data-today-decrypting',
    question:
      'Does harvesting encrypted AI training data today and decrypting it in 2035 trigger GDPR or HIPAA breach reporting?',
    answer: [
      'Capturing properly encrypted training data may avoid immediate notification, yet later decryption or exposed encryption weaknesses can trigger reporting duties.',
      'Under GDPR, European Data Protection Board Guidelines 9/2022 state that strong encryption can initially make risk unlikely, avoiding immediate notification.',
      'However, the Board states that risk must be re-evaluated over time, and notification may still be required if the key is compromised or encryption proves vulnerable.',
      'Under HIPAA, the U.S. Department of Health and Human Services exempts encrypted health data from breach notification only when the decryption key or process remains unbreached.',
    ],
  },
  {
    section: 'pipeline-threats',
    id: 'security-assumptions-ml-kem-compare-rsa-oaep',
    question:
      'How do the security assumptions of ML-KEM compare to RSA-OAEP and ECDH for AI pipelines?',
    answer: [
      "ML-KEM, a key-encapsulation mechanism, relies on lattice math believed quantum-resistant, whereas RSA-OAEP and Elliptic Curve Diffie-Hellman (ECDH) break under Shor's quantum algorithm.",
      'NIST FIPS 203 bases ML-KEM on the computational difficulty of solving noisy linear equations in the Module Learning With Errors problem.',
      'By contrast, classical key establishment schemes in NIST SP 800-56A and SP 800-56B depend on discrete logarithms over elliptic curves and integer factorization.',
      "NIST IR 8547 confirms that these classical public-key algorithms are vulnerable to Shor's algorithm running on a cryptographically relevant quantum computer.",
    ],
  },
  {
    section: 'pipeline-threats',
    id: 'buyers-distinguish-genuine-post-quantum-support-from',
    question:
      'How can buyers distinguish genuine post-quantum support from vendor hype on normal TLS products?',
    answer: [
      'Buyers can separate genuine post-quantum support from marketing claims by verifying standardized algorithms, open protocol specifications, cryptographic inventories, and independent module validation.',
      "CISA, Australia's cyber agency, and NSA advise asking vendors structured questions to verify transparency over cryptographic implementations and concrete transition plans.",
      'Genuine deployments implement NIST FIPS 203 ML-KEM and FIPS 204 ML-DSA, or IETF RFC 10024 hybrid TLS 1.3 key agreement such as X25519MLKEM768.',
      "CycloneDX Cryptography Bill of Materials (CBOM) inventories list exact algorithms and keys, while NIST's Cryptographic Module Validation Program verifies modules for procurement.",
    ],
  },
  {
    section: 'scale',
    id: 'much-extra-latency-hybrid-ml-kem-tls',
    question:
      'How much extra latency does a hybrid ML-KEM TLS handshake add to LLM inference time-to-first-token?',
    answer: [
      'Hybrid ML-KEM TLS 1.3 adds sub-millisecond compute time on a new connection, though a mismatched key share can add one network round trip.',
      'AWS reports that hybrid ML-KEM adds roughly 80 to 150 microseconds of compute time and 1,600 bytes, or about 12 microseconds with optimized AWS-LC X25519MLKEM768.',
      'AWS notes this one-time handshake cost is amortized across subsequent HTTP requests over reused connections, minimizing impact on high-throughput inference endpoints.',
      'Cloudflare reports that a wrong initial key-share guess triggers a HelloRetryRequest retry round trip, whereas matching the group cut 90th-percentile handshake latency by over 150 milliseconds.',
    ],
  },
  {
    section: 'scale',
    id: 'cloud-kms-hsm-providers-already-support-ml',
    question:
      'Which cloud KMS and HSM providers already support ML-KEM and ML-DSA for datasets and model signing?',
    answer: [
      'AWS KMS, Google Cloud KMS, Thales Luna, and Entrust nShield hardware security modules (HSMs) support post-quantum keys, while Azure Key Vault lists only classical keys.',
      'AWS documents that AWS KMS supports both FIPS 203 ML-KEM keys for key establishment and FIPS 204 ML-DSA keys for post-quantum digital signatures.',
      'Google Cloud documents that Cloud KMS supports ML-KEM-768, ML-KEM-1024, hybrid X-Wing, and software-protected ML-DSA signing keys.',
      'Microsoft lists only RSA, elliptic curve, and AES symmetric keys for Azure Key Vault, whereas Thales Luna firmware 7.9.0 and Entrust nShield v13.9 support both ML-KEM and ML-DSA.',
    ],
  },
  {
    section: 'scale',
    id: 'switching-terabyte-scale-training-bucket-kms-envelope',
    question:
      'Does switching terabyte-scale training bucket KMS envelope encryption to ML-KEM noticeably increase CPU load or egress bills?',
    answer: [
      'No, ML-KEM envelope encryption adds negligible processor load and bandwidth cost on terabyte-scale buckets because bulk data still uses symmetric AES encryption.',
      'Google Cloud documents that envelope encryption uses a local symmetric data encryption key (DEK) like AES-256-GCM for bulk data, while a key encryption key wraps that DEK.',
      'NIST FIPS 203 specifies that an ML-KEM-768 ciphertext is 1,088 bytes and ML-KEM-1024 is 1,568 bytes, adding roughly one kilobyte per wrapped data key.',
      'AWS reports that ML-KEM cryptographic operations require roughly 80 to 150 microseconds, a tiny overhead compared with encrypting and transferring terabytes of training data.',
    ],
  },
  {
    section: 'scale',
    id: 'turning-post-quantum-encryption-stop-ai-chatbot',
    question:
      'Does turning on post-quantum encryption stop an AI chatbot from memorizing or leaking private training data?',
    answer: [
      'No, post-quantum encryption only protects data in transit and at rest and does not prevent a model from memorizing or outputting training data.',
      'Carlini et al. demonstrated that an attacker can extract hundreds of verbatim training text sequences, including personal data, simply by querying a language model.',
      'NIST SP 800-226 warns that deep neural networks often memorize training data and that encryption at rest is separate from privacy guarantees on model outputs.',
      'NIST AI 100-2 identifies differential privacy, which bounds what outputs reveal about any single training record, alongside training-time and safety interventions as defenses against extraction.',
    ],
  },
  {
    section: 'scale',
    id: 'gpu-tees-pqc-compare-fully-homomorphic-encryption',
    question:
      'How do GPU TEEs with PQC compare to fully homomorphic encryption for private prompts?',
    answer: [
      'GPU trusted execution environments, isolated hardware enclaves, run private prompts near native speed, whereas fully homomorphic encryption, which computes on encrypted data directly, remains much slower.',
      'A benchmark study on Hopper GPUs reports overhead below 7% for most typical queries, with larger models and longer sequences experiencing nearly zero overhead.',
      'NVIDIA states that GPU enclaves rely on attestation, cryptographic evidence supporting trust decisions, and do not automatically eliminate shared hardware or side-channel risks.',
      "Pairing enclaves with quantum-resistant key exchange, like NIST's ML-KEM, protects prompts in transit, while fully homomorphic encryption keeps server computation encrypted without trusting hardware.",
    ],
  },
]
