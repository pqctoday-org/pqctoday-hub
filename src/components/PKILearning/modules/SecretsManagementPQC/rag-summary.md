# Secrets Management & PQC — Module Summary

## Overview

Covers PQC migration for secrets management platforms (OpenBao, HashiCorp Vault, AWS Secrets Manager, Azure Key Vault, GCP Secret Manager, Delinea Secret Server). Addresses secret classification by HNDL risk, automated rotation with PQC keys, cloud provider PQC status, and Kubernetes/CI-CD pipeline integration.

## Key Topics

- Secret types vs encryption keys: what PQC protects
- Harvest-now-decrypt-later (HNDL) risk for long-lived credentials
- Compare documented Vault AES-256-GCM and RSA-OAEP transit operations with a separately executed application-side ML-KEM-768 / HKDF-SHA256 / AES-256-GCM envelope; Vault KV stores the envelope as opaque fields. Vault does not perform the sample ML-KEM operation.
- The worked signing and rotation examples use tested OpenBao 2.7.2 Transit commands: mldsa-65 signing keys, versioned signatures, verification, tamper rejection and key rotation. Rotation of a signing-key version is separate from the illustrative credential TTL table. The encryption/KEM exercise executes real sample cryptography, checking original decryption, altered KEM ciphertext and authentication-tag rejection, then recovery. It does not export the ephemeral recipient private key.
- Dynamic secrets and TTL-based rotation with PQC
- AWS Secrets Manager / Azure Key Vault / GCP Secret Manager PQC status
- Kubernetes secrets encryption-at-rest (via KMS plugin)
- External Secrets Operator and SPIFFE/SPIRE integration
- CI/CD OIDC short-lived tokens; ML-DSA token signing depends on the provider
- Secret Zero (the application's first credential) and vault seal protection
- Envelope encryption: DEK (AES-256-GCM) + KEK pattern

## Standards Referenced

- NIST SP 800-57 Part 1 Rev. 5 (Key Management Recommendations)
- NIST SP 800-227 (Recommendations for Key-Encapsulation Mechanisms — ML-KEM)
- FIPS 204 (ML-DSA, Module-Lattice-Based Digital Signature Standard)
- FIPS 203 (ML-KEM, Module-Lattice-Based Key-Encapsulation Mechanism)
- OpenBao 2.7.2 Transit documentation for the executable signing/rotation examples
- HashiCorp Vault Transit Secrets Engine documentation for the separately labeled Vault concepts: Vault Enterprise 2.x documents ML-DSA, SLH-DSA and hybrid signing; releases 1.19 to 1.21 marked them experimental
- HashiCorp Vault Database Secrets Engine documentation
- CIS Kubernetes Benchmark v1.9 (etcd encryption-at-rest, recommended in items 1.2.27 and 1.2.28)
- RFC 9700 (OAuth 2.0 Security Best Current Practice)
- RFC 9964 (ML-DSA for JOSE and COSE)
- SPIFFE/SPIRE specifications (X.509-SVID workload identity)
- PCI DSS v4.0.1 Requirement 8.6.3 (credential lifecycle management)
- CNSA 2.0 (NSA Commercial National Security Algorithm Suite 2.0)

## Secret Categories Covered

1. API Keys & Access Tokens — critical, delayed HNDL
2. Database Credentials — critical, immediate HNDL, dynamic secrets (TTL 8h)
3. TLS Certificates & Private Keys — critical, no HNDL (authentication risk), ML-DSA certs
4. Code/Document Signing Keys — critical, no HNDL (forgery risk), ML-DSA-87
5. Data Encryption Keys (DEKs) — critical, immediate HNDL
6. OAuth Tokens & JWTs — high, delayed HNDL, short TTL + ML-DSA signing
7. Service Account Credentials — high, delayed, Workload Identity + ML-DSA
8. Crypto Seed Phrases — critical, immediate HNDL, ML-KEM + HSM

## Cloud Provider PQC Status (November 2026)

- AWS Secrets Manager: AWS lists hybrid post-quantum key exchange as launched on its FIPS and non-FIPS endpoints in commercial and US GovCloud Regions (data in transit)
- AWS KMS ML-KEM keys (Encapsulate/Decapsulate); Secrets Manager stays AES-256 under symmetric KMS keys
