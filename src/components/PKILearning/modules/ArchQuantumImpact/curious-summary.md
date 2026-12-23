### Problem

An architect decides where cryptography sits, who controls keys, which certificate formats clients must accept and how a system can change algorithms. Those decisions determine what must be tested during post-quantum migration.

### What You Can Do Here

The six workshop steps include descriptive impact/scenario cards, skill self-ratings, a phased action checklist with Markdown export and a nine-item exposure checklist. The Strangler Fig model illustrates migration behind a PQC API gateway. Trust Hardware Selector compares eight kinds of trust hardware, with a source-attributed grid and two exercises. It distinguishes TPMs, Caliptra, Tessera, hardware and cloud HSMs, confidential computing, and customer and cloud-operator DPUs; specification or code is not a shipping product or certificate.

### Try the Separate Tools

Use the [Cert Capacity Calculator](/playground/cert-capacity) to compare estimated certificate-related TLS payload and annual leaf issuance storage. Try the [TLS Simulator](/playground/tls-simulator) for sample configuration interactions and [Hybrid Certificates](/playground/hybrid-certs) to compare parsed formats and verification results. These are separate tools, not calculators embedded in the role cards.

### The Decision to Take Back

Choose the PKI assumptions, client/server combinations and trust boundaries to test with your own infrastructure tools. The capacity model excludes the root from TLS payload and does not calculate OCSP sizes, CPU capacity or P99 latency. Sample certificate verification does not establish relying-party compatibility or product certification.

### Architect Quantum Impact: the core shift

This lesson looks at how moving to post-quantum cryptography affects the design of software systems, networks, and hardware. It covers key management, certificate chains, protocol performance, and how different security chips and modules protect keys. Readers see how architects map where cryptography lives in an organization, plan gradual upgrades, and check whether existing devices and services can handle larger keys and signatures.

### Why Architect Quantum Impact matters now

System design choices around key management, certificate hierarchies, and network protocols often last 10 to 20 years, outliving individual algorithms. If cryptography is hardcoded across many services without a separation layer, swapping algorithms later becomes slow and expensive. Post-quantum certificates and ciphertexts are also much larger than older ones, which can exceed memory limits on constrained devices and force changes to key-wrapping systems. Getting the design wrong early means paying far more to retrofit systems later, or choosing the wrong kind of algorithm, such as a key-exchange method where a digital signature is needed.

### What to remember from Architect Quantum Impact

The lesson emphasizes building systems that can swap algorithms without rewriting applications, and migrating in stages rather than all at once. Because the transition spans 5 to 10 years, services need hybrid setups that work with older systems while new algorithms are phased in. Different roles call for different tools, such as ML-KEM for key exchange and ML-DSA or SLH-DSA for signatures. No single piece of trust hardware covers boot protection, long-term key storage, and workload attestation, so architects must separate those roles and test real certifications and performance on their own systems.

### How Architect Quantum Impact is changing in practice

Core standards are now published, including FIPS 203, FIPS 204, and FIPS 205, alongside transition guidance in NIST IR 8547, NSA CNSA 2.0, EO 14412, and the EU PQC Roadmap v1.1. Hardware support is uneven across vendors: Thales, Entrust, Utimaco, and Securosys ship post-quantum HSM firmware with different algorithm sets, while cloud HSM services vary in what they support. On the open-hardware side, TPM 2.0 V1.85 and Caliptra 2.1 have added post-quantum specifications, Caliptra 2.2 was released on 15 December 2026, and Microsoft's Tessera project remains in specification and code without a shipping product or certificate yet.
