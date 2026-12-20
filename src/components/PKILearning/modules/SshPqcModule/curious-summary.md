### SshPqcModule: the core shift

SSH is upgrading key exchange and authentication to resist future quantum computers. OpenSSH 9.9 (September 2024) added `mlkem768x25519-sha256`, and OpenSSH 10.0 (April 2025) made it the default key exchange. OpenSSH 10.6 (October 2026) enabled the hybrid `ssh-mldsa44-ed25519` signature key.

### Why SshPqcModule matters now

Larger post-quantum keys and signatures expand handshake messages. In this workshop's message model, a classical `curve25519-sha256` handshake totals 984 B, while hybrid `mlkem768x25519-sha256` totals 3,296 B. Because SSH runs over TCP, larger shares pass without protocol-level fragmentation. However, the NSA CNSA 2.0 SSH profile draft (3 December 2026) requires `mlkem1024-sha384` alone and `ssh-mldsa-87`, neither of which OpenSSH 10.6p2 implements.

### What to remember from SshPqcModule

SSH key exchange and authentication migrate separately. Upgrading key exchange stops "capture now, decrypt later" attacks on recorded sessions. Host keys, user keys, and OpenSSH CA signatures must also move to protect active connections against future quantum forgery.

### How SshPqcModule is changing in practice

OpenSSH 10.0+ defaults to hybrid `mlkem768x25519-sha256`, PuTTY 0.83 (February 2025) and WinSCP 6.4.2 beta (January 2025) support ML-KEM hybrids, and GitHub (September 2025) and AWS Transfer Family (2025) ship post-quantum SSH key exchange. Support has also reached network equipment and access platforms from Cisco, Juniper, Fortinet, Cloudflare and Teleport. Post-quantum sign-in keys are available in OpenSSH 10.6, Bitvise, wolfSSH and GitLab 19.7 (December 2026). RFC 9941 (April 2026) and RFC 10042 (August 2026) define the hybrid key exchanges, while standalone ML-KEM and ML-DSA SSH profiles remain Internet-Drafts.
