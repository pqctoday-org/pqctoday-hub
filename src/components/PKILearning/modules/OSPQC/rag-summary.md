# Operating System & Platform Crypto PQC

Module covering OS-level PQC migration including system TLS policies, SSH host keys, package signing, and FIPS mode compatibility.

## Key Topics

- Linux CryptoAPI and Windows CNG PQC migration
- System-wide TLS policy: OpenSSL, GnuTLS, SCHANNEL
- SSH host key planning: the OpenSSH 10.6 composite ssh-mldsa44-ed25519 and ML-DSA Internet-Drafts
- Package signing: hybrid ML-DSA signatures for RPM; no post-quantum DEB path cited yet
- FIPS mode compatibility with PQC algorithms

## Workshop Steps

1. OS Crypto Inventory — compare recorded TLS 1.3 groups for a host OpenSSL client and a bundled Go client after changing each client’s settings independently.
2. System TLS Configurator
3. SSH Host Key Migrator
4. Package Signing Migrator
5. FIPS Compatibility Checker
