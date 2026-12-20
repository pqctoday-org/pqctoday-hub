### Developer Quantum Impact: the core shift

Post-quantum migration changes the cryptographic library calls, token formats, TLS configurations and signing paths that developers maintain. This role guide helps you identify which parts of your work need investigation and what evidence to obtain from your own development tools.

### Why Developer Quantum Impact matters now

Software written today may still be running when a large fault-tolerant quantum computer can break RSA signatures and elliptic-curve key exchange. Beyond that long-term risk, the transition itself can break systems right away. Replacement algorithms use much larger keys and signatures: ML-KEM public keys reach 800 to 1568 bytes instead of 32 bytes for X25519, and ML-DSA signatures reach 2420 to 4627 bytes instead of 64 bytes for ECDSA P-256. Larger tokens, certificates, and TLS handshakes can exceed cookie limits, gateway header budgets, middlebox caps, or load-test assertions, turning a library update into an outage.

### What to remember from Developer Quantum Impact

Start by mapping every place your codebase and dependencies use RSA, ECDSA, or ECDH, and put cryptographic calls behind abstraction layers so algorithms can be swapped without rewriting application logic. During the transition, systems must work with both upgraded and legacy peers, which means adopting hybrid approaches like X25519MLKEM768 alongside classical fallbacks and verifying that storage fields, proxies, and test suites handle the new behavior.

### How Developer Quantum Impact is changing in practice

Core post-quantum standards are now published, including FIPS 203 for ML-KEM, FIPS 204 for ML-DSA, FIPS 205 for SLH-DSA, NIST SP 800-227, and RFC 9846 for TLS 1.3. Major runtimes and libraries already ship these algorithms, such as OpenSSL 3.5+, Go 1.24+, Node.js 24+, JDK 24+, BoringSSL, AWS-LC, and Bouncy Castle 1.79+, while Chrome 131+ enables ML-KEM by default for TLS 1.3. Some pieces remain in progress, including standard-library ML-DSA in Go 1.27+ and hybrid TLS in JDK 27.

### What You Can Do Here

The four workshop steps contain six expandable impact/scenario cards, skill self-ratings with learning links, a phased action checklist with Markdown export, and a nine-item exposure checklist. The ratings and checked items reflect your answers; they do not inspect a codebase or prove migration readiness.

### Try the Separate Tools

Use the [Token Size Analyzer](/learn/api-security-jwt?tab=workshop&step=4) to edit a sample payload and compare compact JWT and Authorization header-line bytes against a line budget. Try the [TLS Simulator](/playground/tls-simulator) to inspect sample client/server configurations, [Hybrid KEM + ECDH](/playground/hybrid-encrypt) to follow the shared-secret derivation, and [VectorSet Anatomy (on a computer)](/learn/acvp-lab-workflow?tab=workshop&step=1) to inspect required test inputs without running an engine. Use the [API Migration Decision Lab](/learn/crypto-dev-apis?tab=workshop&step=7) for before/after library examples and the [code-signing sample](/learn/code-signing?tab=workshop&step=0) to distinguish live signing checks from illustrative mode. These tools are separate from the role cards.

### The Decision to Take Back

Choose the token limits, protocol combinations, library calls and test cases to check in your own stack. A header-line calculation does not measure every request header, a sample handshake does not predict production latency, and an input-support prediction is not an executed test or CAVP validation. Use the examples to plan checks and retain the results from your own tools.
