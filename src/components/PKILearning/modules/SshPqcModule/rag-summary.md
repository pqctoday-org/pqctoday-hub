# SSH PQC

## Overview

Covers post-quantum SSH key exchange, authentication, and deployment. Explains OpenSSH hybrid defaults (`mlkem768x25519-sha256` in 10.0, April 2025; `sntrup761x25519-sha512` in 9.0, April 2022), `WarnWeakCrypto`, and OpenSSH 10.6p2 (November 2026) with `ssh-mldsa44-ed25519` keys (1,344 B public key, 2,484 B signature) and CA certificates. Covers RFC 9941, RFC 10042, `draft-harrison-sshm-mlkem-04`, `draft-sfluhrer-ssh-mldsa-08`, and `draft-ietf-sshm-composite-sigs-01`. Contrasts `draft-becker-cnsa2-ssh-profile-08` (3 December 2026, requiring `mlkem1024-sha384` alone and `ssh-mldsa-87`) with OpenSSH defaults and NSA FAQ/advisory milestones. Covers handshake byte growth (984 B classical to 3,296 B hybrid over TCP), PuTTY, WinSCP, GitHub, AWS Transfer Family, and ANSSI-FT-116.

## Key Concepts

- **SSH PQC evolution:** OpenSSH 9.0 (2022-04-08) defaulted to `sntrup761x25519-sha512@openssh.com`, 9.9 (2024-09-19) added `mlkem768x25519-sha256` and `sntrup761x25519-sha512`, and 10.0 (2025-04-09) made `mlkem768x25519-sha256` the default. OpenSSH 10.6 (2026-10-06) enabled `ssh-mldsa44-ed25519`, and 10.6p2 (2026-11-05) allowed it as a CA signature algorithm.
- **SSH hybrid exchange:** RFC 9941 (April 2026) specifies `sntrup761x25519-sha512`, and RFC 10042 (August 2026) specifies `mlkem768x25519-sha256`, `mlkem768nistp256-sha256`, and `mlkem1024nistp384-sha384`. In RFC 10042, `SSH_MSG_KEX_HYBRID_INIT` sends ML-KEM then classical keys, `SSH_MSG_KEX_HYBRID_REPLY` sends ciphertext then classical key, and `K = HASH(K_PQ || K_CL)`. OpenSSH 10.6p2 offers the two X25519 hybrids by default, implements `mlkem768nistp256-sha256` but leaves it off, and does not implement `mlkem1024nistp384-sha384`.
- **ML-KEM alone:** Internet-Draft `draft-harrison-sshm-mlkem-04` (18 December 2026) defines standalone `mlkem512-sha256`, `mlkem768-sha256`, and `mlkem1024-sha384` using `SSH_MSG_KEX_KEM_INIT` and `SSH_MSG_KEX_KEM_REPLY`, with no classical backstop.
- **CNSA 2.0 profile for SSH:** `draft-becker-cnsa2-ssh-profile-08` (3 December 2026) defines a base SSH profile for the NSA Commercial National Security Algorithm (CNSA) 2.0 Suite. It applies to all components of US National Security Systems that employ SSH and is also appropriate for US Government systems processing high-value information. It is an Independent Submission, not an IETF standard, and has no IETF community consensus. If approved, it would obsolete RFC 9212. The draft states this suite is not appropriate for all use cases and encourages other data owners to do their own risk assessments.
- **CNSA 2.0 for SSH, key exchange:** `mlkem1024-sha384` must be first in `kex_algorithms`; ML-KEM-1024 is required, and no other key exchange may be negotiated.
- **CNSA 2.0 for SSH, exchange hash:** SHA-384 or SHA-512 must be used, or the connection must end (`mlkem1024-sha384` uses SHA-384).
- **CNSA 2.0 for SSH, host key:** ML-DSA-87 (`ssh-mldsa-87`) must be first in `server_host_key_algorithms` and used for server signatures.
- **CNSA 2.0 for SSH, user sign-in:** Users must authenticate; public key is recommended and must use ML-DSA-87; passwords allowed; keyboard-interactive, hostbased, and `none` are not.
- **CNSA 2.0 for SSH, session cipher:** `AEAD_AES_256_GCM` or `aes256-gcm@openssh.com` (256-bit key, 16-octet tag, non-repeating counter); no other cipher or MAC is allowed.
- **CNSA 2.0 for SSH, host key trust:** Certificates are recommended, or another secure check must validate the key; Trust on First Use (TOFU) must not be used.
- **CNSA 2.0 for SSH, key reuse:** Ephemeral key exchange values must not be reused; each private key is used once and zeroized quickly.
- **CNSA 2.0 for SSH, rekey:** The same cipher suite must be kept when rekeying; cipher algorithms must not change during rekey.
- **CNSA 2.0, SSH compared with IKEv2:** For IKEv2, NSA accepts a classical exchange (P-384 or MODP-3072/4096) first, followed by ML-KEM-1024 in `IKE_INTERMEDIATE`, because ML-KEM-1024 does not fit in the unencrypted first message. For SSH, `draft-becker-cnsa2-ssh-profile-08` requires `mlkem1024-sha384` alone. The hybrid key exchanges OpenSSH ships by default (`mlkem768x25519-sha256` and `sntrup761x25519-sha512`) do not meet it. OpenSSH 10.6p2 implements neither `mlkem1024-sha384` nor `ssh-mldsa-87`, so a stock OpenSSH server cannot meet this profile today.
- **CNSA 2.0 dates:** For National Security Systems, NSA's CNSA 2.0 FAQ (October 2026) states: 1 January 2027 for new acquisitions (new deployments compliant unless noted in profiles); 31 December 2030 to phase out equipment and services unable to support CNSA 2.0 unless granted an exception; 31 December 2031 for mandated use unless otherwise noted. NSA's December 2026 advisory lists SSH in inventories, flags EdDSA and curves other than P-384 or P-521 for ECDH or ECDSA as not approved, and notes CNSA 1.0 as an interim solution for systems that cannot yet be upgraded.
- **SSH post-quantum signatures:** Internet-Draft `draft-sfluhrer-ssh-mldsa-08` (28 August 2026) defines standalone `ssh-mldsa-44`, `ssh-mldsa-65`, and `ssh-mldsa-87`. Internet-Draft `draft-ietf-sshm-composite-sigs-01` (17 November 2026) defines composite `ssh-mldsa44-ed25519` and `ssh-mldsa87-p384`. OpenSSH release notes through 10.6p2 enable only `ssh-mldsa44-ed25519` and list no standalone ML-DSA or SLH-DSA keys.
- **Who ships post-quantum SSH:** examples are OpenSSH, PuTTY (ML-KEM since 0.83, February 2025), WinSCP (since 6.4.2 beta, January 2025), GitHub (`sntrup761x25519-sha512`, September 2025) and AWS Transfer Family (the three RFC 10042 hybrids, 2025).
- **More products with post-quantum SSH:** libssh (0.12.0, February 2026): The RFC 9941 hybrid and the three RFC 10042 hybrids, preferred by default. `mlkem1024nistp384-sha384` works only with OpenSSL 3.5+ or libgcrypt. wolfSSH (1.5.0, April 2026): `mlkem768x25519-sha256` and `mlkem1024nistp384-sha384`. Bitvise SSH Server and Client (9.51, December 2025): `mlkem768x25519-sha256` and `mlkem1024nistp384-sha384`. Not available when Windows FIPS 140 mode is on. AsyncSSH (Python) (ML-KEM since 2.18.0, October 2024; this default order in 2.25.0, December 2026): `mlkem1024nistp384-sha384`, `mlkem768nistp256-sha256`, and `mlkem768x25519-sha256`. Its default order puts the ML-KEM-1024 method ahead of the P-256 one. Paramiko (Python) (5.1.0, October 2026): `mlkem768x25519-sha256`, switched on automatically when the `cryptography` package offers ML-KEM.
- **BSI advice on SSH:** In TR-02102-4 (27 January 2026), BSI recommends classical key exchange alone only until the end of 2031. It intends to recommend `mlkem768nistp256-sha256` and `mlkem1024nistp384-sha384` as soon as the RFC is adopted (RFC 10042 followed in August 2026). Both differ from `mlkem768x25519-sha256`, the OpenSSH default, which TR-02102-4 does not name.
- **SSH certificates:** an OpenSSH certificate carries the certified key and the CA's signature, so both algorithms must migrate. OpenSSH 10.6p2 accepts `ssh-mldsa44-ed25519` for both.
- **SSH guidance and early work:** ANSSI-FT-116 (2 February 2026) recommends hybrid key exchange and hybrid signatures, key exchange first. Individual drafts cover KEM-based user sign-in (`draft-liu-sshm-kem-userauth-00`) and X.509 ML-DSA certificates (`draft-rpe-ssh-x509-mldsa-01`).
- **SSH warnings:** OpenSSH 10.1 (2025-10-06) added a client warning when a connection negotiates a non-post-quantum key exchange, controlled by `WarnWeakCrypto` (on by default) due to "store now, decrypt later" risk. OpenSSH 10.6 (2026-10-06) added `WarnWeakCrypto` to `sshd_config`, on by default, to log non-post-quantum connections.
- **OpenSSH 10.6p2 security fix:** 10.6p2 (2026-11-05) works around a critical password authentication bypass on some Linux systems that use the musl C library (as Alpine does) when `sshd` is built and run without PAM. The root cause is outside `sshd`. Use 10.6p2 rather than 10.6p1.
- **Message size impact** (this workshop's message model): SSH 984 B classical to 3,296 B hybrid (+235%); SSH runs over TCP, so larger messages need no protocol-level fragmentation

## Workshop / Interactive Activities

The workshop has 3 simulation steps:

1. **SSH Key Exchange Simulator** — compare SSH KEX algorithms side by side: curve25519-sha256 (classical), sntrup761x25519-sha512 (NTRU Prime hybrid), the three RFC 10042 ML-KEM hybrids, and ML-KEM-512/768/1024 alone; shows key sizes and exchange messages, then the host key and user login steps for a chosen key type (ssh-ed25519, ssh-mldsa-44/65/87, ssh-mldsa44-ed25519)
2. **OpenSSH Handshake** — the PQC SSH Simulator: a classical baseline and the key exchange and host key you pick, run in an OpenSSH program compiled to WebAssembly where OpenSSH supports the pair and modeled where it does not; a checklist compares the choices with the CNSA 2.0 profile for SSH
3. **Protocol Comparison Table** — comprehensive comparison of IKEv2 vs SSH vs WireGuard vs TLS 1.3 covering handshake sizes, round trips, key exchange mechanisms, authentication methods, crypto agility, and PQC readiness

## Related Standards

- RFC 4252 (SSH authentication protocol)
- OpenSSH 9.9 & 10.0 Release Notes (mlkem768x25519-sha256 added in 9.9, default in 10.0)
- RFC 9941 (sntrup761x25519-sha512 for SSH) and RFC 10042 (ML-KEM hybrid key exchange for SSH)
- draft-harrison-sshm-mlkem-04, draft-sfluhrer-ssh-mldsa-08, draft-ietf-sshm-composite-sigs-01, draft-becker-cnsa2-ssh-profile-08 (Internet-Drafts)
- RFC 9212 (CNSA 1.0 profile for SSH, which the CNSA 2.0 draft would obsolete)
- FIPS 203 (ML-KEM)
- FIPS 204 (ML-DSA)
