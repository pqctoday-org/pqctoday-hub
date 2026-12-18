# VPN/IPsec and SSH PQC

## Overview

The VPN/IPsec and SSH PQC module explores how post-quantum key exchange is being integrated into the three major tunnel and remote-access protocols: IKEv2 (for IPsec VPNs), SSH, and WireGuard. It covers the IKEv2 two-phase handshake and how the multiple key exchanges framework (RFC 9370) enables hybrid ML-KEM integration, the evolution of PQC in OpenSSH from sntrup761 to ML-KEM-768, protocol size impacts of PQC key exchange, and the distinction between control plane migration (key exchange and authentication) and the already quantum-resistant data plane (AES-GCM, ChaCha20-Poly1305). It also covers WireGuard's crypto agility challenge and the Rosenpass add-on.

## Key Concepts

- **IKEv2 handshake** (RFC 7296) — two-phase process: IKE_SA_INIT (Diffie-Hellman key exchange with KE payload, nonces, and SPIs) and IKE_AUTH (identity verification with encrypted auth payloads); derives SKEYSEED from shared secret
- **ML-KEM in IKEv2** — draft-ietf-ipsecme-ikev2-mlkem uses the multiple key exchanges framework (RFC 9370) to add ML-KEM encapsulation in IKE_INTERMEDIATE with RFC 9370 limiting its changes to the exchanged messages and the IKEv2 state machine; encapsulation key is 1,184 B; combined SKEYSEED derived from both DH and KEM shared secrets via PRF
- **ML-DSA in IKEv2** — draft-ietf-ipsecme-ikev2-pqc-auth-12 (RFC Editor queue) covers ML-DSA (FIPS 204) and SLH-DSA in IKE_AUTH; it reuses the RFC 7427 Digital Signature method and makes no IANA requests; the draft gives 1,312 B for an ML-DSA-44 public key, 2,420 B for its signature and about 7,856 B for the smallest SLH-DSA signature; composite signatures are a separate working group draft (draft-ietf-ipsecme-pq-hybrid-auth-01); strongSwan 6.2.0 implements ML-DSA and composite signatures
- **Post-quantum pre-shared keys (PPK)** — RFC 8784 mixes a pre-shared secret into SK_d, SK_pi and SK_pr, which protects IPsec (Child SA) keys and rekeyed IKE SAs but not the first IKE SA (peer identities and traffic selectors stay exposed to a quantum attacker); at least 256 bits of entropy is the strongest practice; this is not the ordinary IKEv2 pre-shared key, which only authenticates. RFC 9867 (November 2025) mixes the PPK in IKE_INTERMEDIATE so the first IKE SA is protected too, and allows a fresh PPK in CREATE_CHILD_SA. PPKs and their identifiers (PPK_IDENTITY) are distributed out of band
- **IKEv2 downgrade prevention** — the ML-KEM draft warns that an on-path attacker with a quantum computer may steer peers onto a classical-only proposal; its short-term answer is local policy (only propose ML-KEM to peers known to support it). draft-ietf-ipsecme-ikev2-downgrade-prevention-08 (RFC Editor queue, updates RFC 7296) has both peers authenticate the full IKE_SA_INIT transcript, signalled by IKE_SA_INIT_FULL_TRANSCRIPT_AUTH, against key-compromise impersonation and identity misbinding downgrades
- **Who ships hybrid IKEv2** — strongSwan 6.0.0+ (ML-KEM, RFC 9370) and 6.2.0 (ML-DSA, composite signatures); Libreswan 5.4+ (ML-KEM-768); Cloudflare IPsec since April 2026, interoperable with Cisco 8000 Series branch connectors and Fortinet FortiOS 7.6.6+; Palo Alto PAN-OS 12.1+ for ML-KEM (11.2 used pre-standard KEMs); Cisco Secure Firewall has hybrid multi-KE on ASA 9.19+ with ML-KEM on the roadmap
- **SSH PQC evolution:** OpenSSH 9.0 (2022-04-08) defaulted to `sntrup761x25519-sha512@openssh.com`, 9.9 (2024-09-19) added `mlkem768x25519-sha256` and `sntrup761x25519-sha512`, and 10.0 (2025-04-09) made `mlkem768x25519-sha256` the default. OpenSSH 10.6 (2026-10-06) enabled `ssh-mldsa44-ed25519`, and 10.6p2 (2026-11-05) allowed it as a CA signature algorithm.
- **SSH hybrid exchange:** RFC 9941 (April 2026) specifies `sntrup761x25519-sha512`, and RFC 10042 (August 2026) specifies `mlkem768x25519-sha256`, `mlkem768nistp256-sha256`, and `mlkem1024nistp384-sha384`. In RFC 10042, `SSH_MSG_KEX_HYBRID_INIT` sends ML-KEM then classical keys, `SSH_MSG_KEX_HYBRID_REPLY` sends ciphertext then classical key, and `K = HASH(K_PQ || K_CL)`.
- **ML-KEM alone and CNSA 2.0:** Internet-Draft `draft-harrison-sshm-mlkem-03` (22 November 2026) defines standalone `mlkem512-sha256`, `mlkem768-sha256`, and `mlkem1024-sha384` using `SSH_MSG_KEX_KEM_INIT` and `SSH_MSG_KEX_KEM_REPLY`, with no classical backstop. Internet-Draft `draft-becker-cnsa2-ssh-profile-08` (3 December 2026) mandates `mlkem1024-sha384`, `ssh-mldsa-87`, AES-256-GCM, and no Trust on First Use.
- **SSH post-quantum signatures:** Internet-Draft `draft-sfluhrer-ssh-mldsa-08` (28 August 2026) defines standalone `ssh-mldsa-44`, `ssh-mldsa-65`, and `ssh-mldsa-87`. Internet-Draft `draft-ietf-sshm-composite-sigs-01` (17 November 2026) defines composite `ssh-mldsa44-ed25519` and `ssh-mldsa87-p384`. OpenSSH release notes through 10.6p2 enable only `ssh-mldsa44-ed25519` and list no standalone ML-DSA or SLH-DSA keys.
- **SSH warnings:** OpenSSH 10.1 (2025-10-06) added a client warning when a connection negotiates a non-post-quantum key exchange, controlled by `WarnWeakCrypto` (on by default) due to "store now, decrypt later" risk. OpenSSH 10.6 (2026-10-06) added `WarnWeakCrypto` to `sshd_config`, on by default, to log non-post-quantum connections.
- **WireGuard** uses a fixed cipher suite (X25519, ChaCha20-Poly1305, BLAKE2s) with zero crypto agility — algorithms cannot be negotiated
- **Rosenpass** — a companion daemon that runs a separate post-quantum key exchange (Classic McEliece-460896 for the static keys, round-3 Kyber-512 for the ephemeral keys; this is not FIPS 203 ML-KEM) and injects the resulting PSK into WireGuard's pre-shared key slot; WireGuard's classical security holds even if Rosenpass is compromised, but the post-quantum protection does not
- **Protocol size impact** (this workshop's message model): IKEv2 classical 1,400 B to hybrid 3,784 B (+170%); SSH 984 B to 3,296 B (+235%); WireGuard is not in the comparison: adding Rosenpass means four extra Rosenpass messages totalling 2,464 B (InitHello 1,092, RespHello 1,132, InitConf 176, EmptyData 64; Rosenpass white paper, Figure 2), the paper gives no WireGuard comparison, and the McEliece public keys are exchanged out of band; TLS 1.3 1,200 B to 3,500 B (+192%)
- **Control plane vs data plane** — PQC migration applies only to the control plane (key exchange and authentication); the data plane's symmetric algorithms (AES-GCM, ChaCha20-Poly1305) are affected by Grover's algorithm rather than Shor's; per NIST (cited in RFC 9370), applications can continue using AES with a minimum key length of 128 bits, and a longer key size can be considered for data that must remain secure for many years
- **IKEv2 fragmentation** — handled explicitly via RFC 7383 over UDP, but only for encrypted messages (not IKE_SA_INIT); SSH handles larger payloads natively via TCP transport
- **Pure ML-KEM in IKEv2 limits** (draft-ietf-ipsecme-ikev2-mlkem-09 §2.1) — pure PQC puts ML-KEM in IKE_SA_INIT, which cannot be IKEv2-fragmented; ML-KEM-512 MAY be used there as a quantum-resistant-only key exchange; implementations transporting IKE over UDP and not performing PMTU discovery SHOULD NOT use ML-KEM-768 or ML-KEM-1024 in IKE_SA_INIT on networks where the PMTU is unknown or restricted, and MAY use any ML-KEM parameter when reliable transport (for example RFC 9329) is used or a sufficient PMTU is guaranteed. CNSA 2.0 lists ML-KEM-1024 for key establishment; the hybrid route (Appendix A) carries ML-KEM in IKE_INTERMEDIATE where RFC 7383 applies

## Workshop / Interactive Activities

The workshop has 3 simulation steps:

1. **IKEv2 Handshake Simulator** — step through the full IKEv2 handshake in three modes: Classical (ECP-256 DH), Hybrid (ECP-256 + ML-KEM-768 additional key exchange), and Pure PQC (ML-KEM-768 only); shows packet sizes, round trips, and key derivation at each stage
2. **SSH Key Exchange Simulator** — compare SSH KEX algorithms side by side: curve25519-sha256 (classical), sntrup761x25519-sha512 (NTRU hybrid), and mlkem768x25519-sha256 (ML-KEM hybrid); shows key sizes and exchange messages, then the host key and user login steps for a chosen key type (ssh-ed25519, ssh-mldsa-44/65/87, ssh-mldsa44-ed25519)
3. **Protocol Comparison Table** — comprehensive comparison of IKEv2 vs SSH vs WireGuard vs TLS 1.3 covering handshake sizes, round trips, key exchange mechanisms, authentication methods, crypto agility, and PQC readiness

## Related Standards

- RFC 7296 (IKEv2)
- RFC 9370 (Multiple Key Exchanges in IKEv2)
- draft-ietf-ipsecme-ikev2-mlkem-09 (ML-KEM for IKEv2; in the RFC Editor queue, October 2026)
- draft-ietf-ipsecme-ikev2-pqc-auth-12 (Post-Quantum Authentication in IKEv2 using ML-DSA and SLH-DSA; in the RFC Editor queue, October 2026)
- FIPS 203 (ML-KEM)
- FIPS 204 (ML-DSA)
- OpenSSH 9.9 & 10.0 Release Notes (mlkem768x25519-sha256 added in 9.9, default in 10.0)
- RFC 9941 (sntrup761x25519-sha512 for SSH) and RFC 10042 (ML-KEM hybrid key exchange for SSH)
- draft-harrison-sshm-mlkem-03, draft-sfluhrer-ssh-mldsa-08, draft-ietf-sshm-composite-sigs-01, draft-becker-cnsa2-ssh-profile-08 (Internet-Drafts)
- Rosenpass white paper (protocol specification)
