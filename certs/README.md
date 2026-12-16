# TLS Certificates Directory

This directory holds local, gitignored TLS 1.3 sample certificate and key files used while developing and testing the TLS 1.3 Simulator and TLS 1.3 Basics learning module.

The active bundled sample certificates compiled into the web application live in `src/components/PKILearning/modules/TLSBasics/utils/defaultCertificates.ts` (with the archived December 2025 – December 2026 expired fixtures preserved in `defaultCertificates-expired.ts` and `defaultCertificates_RSA-expired.ts`).

## Bundled Certificate Types & Sizes (X.509 v3, 10-year validity)

Each chain includes a dedicated self-signed Root CA (`CA:TRUE`, `keyCertSign,cRLSign`), a Server certificate (`CN=localhost`, `SAN=DNS:localhost,IP:127.0.0.1`, `serverAuth`), and a Client certificate (`CN=client`, `clientAuth`) for mutual TLS (mTLS):

| Chain Slug | Algorithm / Size | TLS 1.3 Signature Scheme | Family |
| --- | --- | --- | --- |
| `rsa-2048` | RSA 2048-bit | `rsa_pss_rsae_sha256` | Classical |
| `rsa-3072` | RSA 3072-bit | `rsa_pss_rsae_sha256` | Classical |
| `rsa-4096` | RSA 4096-bit | `rsa_pss_rsae_sha256` | Classical |
| `ecdsa-p256` | ECDSA P-256 (`secp256r1`) | `ecdsa_secp256r1_sha256` | Classical |
| `ecdsa-p384` | ECDSA P-384 (`secp384r1`) | `ecdsa_secp384r1_sha384` | Classical |
| `ed25519` | Ed25519 (RFC 8410) | `ed25519` | Classical |
| `mldsa-44` | ML-DSA-44 (FIPS 204 L2) | `mldsa44` | Post-Quantum |
| `mldsa-65` | ML-DSA-65 (FIPS 204 L3) | `mldsa65` | Post-Quantum |
| `mldsa-87` | ML-DSA-87 (FIPS 204 L5) | `mldsa87` | Post-Quantum |

## Regenerating and Validating Certificates

Use the reproducible OpenSSL 3.6 generator and strict X.509 v3 validator script:

```bash
# Regenerate defaultCertificates.ts (and optionally emit local PEM files into certs/<slug>/)
npx tsx scripts/ci/generate-tls-default-certificates.ts --emit-certs-dir

# Verify X.509 v3 format, strict RFC 5280 purpose/SAN, expiry window, and keypair match
npx tsx scripts/ci/generate-tls-default-certificates.ts --check
```

**Note**: All `.crt`, `.key`, `.csr`, and `.srl` files in `certs/` are gitignored and must never be committed to version control.

## Educational & Security Notice

These fictional sample certificates and private keys are public teaching fixtures for in-browser TLS 1.3 demonstrations only. Never use them in any deployed or production environment.
