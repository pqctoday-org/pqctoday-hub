### PQC 101: the core shift

Much of today's online security depends on public-key cryptography—including RSA, Diffie-Hellman (DH), and elliptic-curve algorithms—which relies on math problems that are hard for classical computers. A sufficiently large, fault-tolerant quantum computer running Shor's algorithm could solve those problems efficiently, breaking the key establishment and digital signatures that protect banking, government communications, medical records, and software updates. No such machine is publicly known to exist.

### Why PQC 101 matters now

The risk begins before such a machine exists. In its 1 October 2026 press release, NSA stated that adversaries are already employing "harvest now, decrypt later" (HNDL) strategies—recording encrypted traffic today to decrypt it later. NSA also warns that current architectures must be protected from "trust now, exploit later" threats; on this site, Harvest Now, Forge Later (HNFL) refers to the signature side of that risk, protecting certificates, authentication, and software updates against future forgery.

### What to remember from PQC 101

The replacement standards are already published. In August 2024, NIST released its first three PQC standards: FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), and FIPS 205 (SLH-DSA), while symmetric ciphers like AES-256 and hashes like SHA-384 stay in use. In August 2026, the Internet Engineering Task Force (IETF) also published RFC 10024 for hybrid TLS 1.3 key agreement.

### How PQC 101 is changing in practice

In 2026, dates and action plans tightened across governments and standards bodies. Executive Order 14412 (June 2026) directed guidance requiring U.S. federal agencies to move high value assets and high impact systems (excluding NSS) to PQC by 31 December 2030 for key establishment and 31 December 2031 for signatures; NIST IR 8547 (October 2026) deprecates vulnerable public-key algorithms after 2030 and disallows them under NIST standards after 2035; and U.S. National Security Systems (NSS) face CNSA 2.0 acquisition rules starting 1 January 2027. NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline. In December 2026, a joint U.S. statement said that American Super Intelligence (SI) companies had disclosed discoveries affecting some unnamed cryptography. It saw no immediate and widespread threat, but said the move to PQC is being accelerated. NSA also published six immediate actions starting with a cryptographic inventory.
