### What This Is About

Much of today's online security depends on public-key cryptography—including RSA, Diffie-Hellman (DH), and elliptic-curve algorithms—which relies on math problems that are hard for classical computers. A sufficiently large, fault-tolerant quantum computer running Shor's algorithm could solve those problems efficiently, breaking the key establishment and digital signatures that protect banking, government communications, medical records, and software updates. No such machine is publicly known to exist.

### Why It Matters

The risk begins before such a machine exists. In its 1 October 2026 press release, NSA stated that adversaries are already employing "harvest now, decrypt later" (HNDL) strategies—recording encrypted traffic today to decrypt it later. The signature side, called Harvest Now, Forge Later (HNFL) on this site and "trust now, exploit later" by NSA, concerns protecting certificates, authentication, and software updates against future forgery.

### The Key Takeaway

The replacement standards are already published. In August 2024, NIST released its first three PQC standards: FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), and FIPS 205 (SLH-DSA), while symmetric ciphers like AES-256 and hashes like SHA-384 stay in use. In August 2026, the Internet Engineering Task Force (IETF) also published RFC 10024 for hybrid TLS 1.3 key agreement.

### What's Happening

In 2026, dates and action plans tightened across governments and standards bodies. Executive Order 14412 (June 2026) set U.S. federal civilian deadlines of 31 December 2030 for key establishment and 31 December 2031 for signatures; NIST IR 8547 (October 2026) deprecates vulnerable public-key algorithms after 2030 and disallows them under NIST standards after 2035; and U.S. National Security Systems (NSS) face CNSA 2.0 acquisition rules starting 1 January 2027. In December 2026, a joint U.S. statement noted frontier Super Intelligence model disclosures affecting some unnamed cryptography—assessing no immediate and widespread threat while accelerating the move to PQC—and NSA published six immediate actions starting with a cryptographic inventory.
