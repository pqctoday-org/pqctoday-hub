### VPN/IPsec PQC: the core shift

IPsec VPNs using IKEv2 (RFC 7296) are adding post-quantum key exchange and signatures. Under RFC 9370 (May 2023), peers run a classical exchange in `IKE_SA_INIT` and ML-KEM in encrypted `IKE_INTERMEDIATE`. WireGuard can add a post-quantum key via Rosenpass, while OpenVPN gains hybrid key exchange from its TLS library.

### Why VPN/IPsec PQC matters now

IKEv2 runs over UDP, and `IKE_SA_INIT` is unencrypted, so IKEv2 fragmentation (RFC 7383) cannot split it. Putting ML-KEM-1024 there risks IP fragmentation. In this workshop's model, hybrid ECP-256 plus ML-KEM-768 grows the handshake from 1,400 B to 3,784 B. Rosenpass adds 2,464 B in four messages beside WireGuard's 240 B handshake.

### What to remember from VPN/IPsec PQC

The control plane (key exchange and `IKE_AUTH` signatures) migrates to post-quantum algorithms, while the ESP data plane keeps symmetric ciphers like AES-256-GCM. The December 2026 CNSA 2.0 IPsec draft accepts P-384 or MODP-3072/4096 first, then ML-KEM-1024 in `IKE_INTERMEDIATE`, plus ML-DSA-87 certificates.

### How VPN/IPsec PQC is changing in practice

strongSwan 6.2.0 (December 2026), Libreswan 5.4.2 (November 2026), Cloudflare (April 2026), Fortinet FortiOS 7.6.1+, Check Point R82, and PAN-OS ship hybrid IKEv2. The IETF ML-KEM and PQC-auth drafts sit in the RFC Editor queue, and Mullvad uses a post-quantum exchange by default on desktop since January 2025.
