// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Crypto library posture data for the LibraryCBOMBuilder workshop.
 * Version / EoL / FIPS 140-3 validation / PQC support / CVE posture.
 *
 * NOTE: EoL dates and CVE counts are illustrative for educational use. CMVP
 * certificate numbers, FIPS statuses and SP 800-90B ESV statuses were re-checked
 * against the CMVP certificate pages, the Modules-in-Process list and the ESV
 * certificate search on 2026-09-24 (rows marked lastVerified 2026-09-24; rows marked
 * 2026-12-23 were re-checked on the certificate pages that day). A certificate status
 * belongs only to the module versions the certificate names (moduleVersions). An ESV
 * status here means the vendor holds an entropy-source certificate for that
 * product line; check the module's Security Policy for which one it uses.
 * Always verify live against csrc.nist.gov/projects/
 * cryptographic-module-validation-program and the vendor's official pages.
 */

export type FipsStatus =
  | 'active' // validated cert currently active
  | 'active-pqc' // active cert covers FIPS 203/204/205
  | 'historical' // cert expired/superseded but still usable per SP 800-131A
  | 'revoked' // cert revoked
  | 'in-mip' // module in Modules-in-Process queue
  | 'not-validated' // no CMVP validation
  | 'unknown' // no catalogue record, so the CMVP status is not established

export type EsvStatus =
  | 'active' // SP 800-90B ESV certificate currently active
  | 'historical' // ESV cert expired or superseded
  | 'revoked' // ESV cert revoked
  | 'in-mip' // ESV submission in NIST Entropy Source Validation Program queue
  | 'not-validated' // no SP 800-90B ESV submission
  | 'unknown' // no catalogue record, so the entropy-source status is not established

export type RiskColor = 'red' | 'yellow' | 'green'

export interface CryptoLibrary {
  id: string
  name: string
  vendor: string
  /** Version this record describes; for a row with a certificate, the validated module version. */
  latestVersion: string
  /** Module versions named on the certificate(s) in cmvpCertNumber. */
  moduleVersions?: string[]
  eolDate: string | null // ISO date, null = actively supported
  fipsStatus: FipsStatus
  cmvpCertNumber: string | null
  esvStatus: EsvStatus // SP 800-90B entropy source validation status
  pqcSupport: string // short description
  openCveHigh: number // count of high/critical CVEs in the last year
  lastVerified: string // ISO date
  posture: RiskColor
  notes: string
}

export const CRYPTO_LIBRARIES: CryptoLibrary[] = [
  {
    id: 'openssl-3.5',
    name: 'OpenSSL',
    vendor: 'OpenSSL Project',
    latestVersion: '3.5.9 LTS',
    moduleVersions: ['3.5.9'],
    eolDate: '2030-04-08',
    fipsStatus: 'active-pqc',
    cmvpCertNumber: '#5586 (OpenSSL FIPS Provider 3.5.9; FIPS 140-3 L1)',
    esvStatus: 'not-validated',
    pqcSupport: 'ML-KEM, ML-DSA, SLH-DSA in OpenSSL 3.5; approved in FIPS Provider 3.5.9 on #5586',
    openCveHigh: 1,
    lastVerified: '2026-12-23',
    posture: 'green',
    notes:
      'This module’s advice: OpenSSL 3.5 is the recommended production target in this module. CMVP certificate #5586 names the OpenSSL FIPS Provider version 3.5.9 only; another 3.5.x release is not that module, although the project says other OpenSSL releases may use a validated FIPS provider. No ESV certificate is held by the OpenSSL project itself; several distributions hold ESV certificates for their own OpenSSL jitter entropy sources.',
  },
  {
    id: 'openssl-3.1',
    name: 'OpenSSL',
    vendor: 'OpenSSL Project',
    latestVersion: '3.1.2',
    moduleVersions: ['3.1.2'],
    eolDate: '2025-03-14',
    fipsStatus: 'active',
    cmvpCertNumber: '#4985 (OpenSSL FIPS Provider 3.1.2; FIPS 140-3 L1, 11 Mar 2025)',
    esvStatus: 'not-validated',
    pqcSupport: 'None',
    openCveHigh: 1,
    lastVerified: '2026-12-23',
    posture: 'yellow',
    notes:
      'The OpenSSL 3.1 release series reached end of life on 14 March 2025, while the FIPS provider 3.1.2 certificate (#4985) is still Active: library support and module validation have separate dates.',
  },
  {
    id: 'openssl-1.1.1',
    name: 'OpenSSL',
    vendor: 'OpenSSL Project',
    latestVersion: '1.1.1w',
    moduleVersions: [],
    eolDate: '2023-09-11',
    fipsStatus: 'historical',
    cmvpCertNumber: '#3622 (Canonical Ubuntu 18.04 OpenSSL module; FIPS 140-2, historical)',
    esvStatus: 'not-validated',
    pqcSupport: 'None',
    openCveHigh: 3,
    lastVerified: '2026-09-24',
    posture: 'red',
    notes:
      'EoL since Sep 2023. Any 1.1.1 deployment is crypto-debt. Premium support contracts available for a fee but do not restore FIPS validity.',
  },
  {
    id: 'boringssl',
    name: 'BoringSSL / BoringCrypto',
    vendor: 'Google',
    latestVersion: '20240805',
    moduleVersions: ['20240805'],
    eolDate: null,
    fipsStatus: 'active',
    cmvpCertNumber: '#5244 (BoringCrypto 20240805; FIPS 140-3 L1, 18 Apr 2026)',
    esvStatus: 'active',
    pqcSupport:
      'Hybrid X25519MLKEM768 in Chrome/Android production; ML-DSA experimental; no PQC algorithm in the approved-algorithm list of #5244',
    openCveHigh: 0,
    lastVerified: '2026-09-24',
    posture: 'yellow',
    notes:
      'Google does not offer official external support contracts. FIPS validation bound to specific snapshot tags. NIST ESV Certificate E321 (BoringCrypto Jitter Entropy, 11 Mar 2026).',
  },
  {
    id: 'liboqs',
    name: 'liboqs',
    vendor: 'Open Quantum Safe',
    latestVersion: '0.17.0',
    eolDate: null,
    fipsStatus: 'not-validated',
    cmvpCertNumber: null,
    esvStatus: 'not-validated',
    pqcSupport:
      'ML-KEM, ML-DSA, SLH-DSA (NIST standards); Falcon and HQC (selected by NIST, standards not final); FrodoKEM and Classic McEliece (under ISO consideration). The project says names other than the three NIST standards may change.',
    openCveHigh: 0,
    lastVerified: '2026-12-23',
    posture: 'yellow',
    notes:
      'No FIPS validation. The project describes liboqs as meant for research and prototyping and does not recommend relying on it in production or to protect sensitive data. A provider or wrapper that loads liboqs does not bring its algorithms inside a validated boundary: a CMVP certificate covers only the named module, its approved algorithms and its tested configuration. Treat liboqs-backed algorithms as outside any certificate and as experimental, for evaluation and interoperability testing.',
  },
  {
    id: 'wolfcrypt-fips',
    name: 'wolfCrypt FIPS',
    vendor: 'wolfSSL',
    latestVersion: '5.2.1',
    moduleVersions: ['5.2.1'],
    eolDate: null,
    fipsStatus: 'active',
    cmvpCertNumber: '#4718 (wolfCrypt v5.2.1; FIPS 140-3 L1)',
    esvStatus: 'active',
    pqcSupport:
      'ML-KEM, ML-DSA available in the library; not yet inside the FIPS 140-3 boundary (CMVP #4718 shows no PQC mechanisms)',
    openCveHigh: 0,
    lastVerified: '2026-09-24',
    posture: 'yellow',
    notes:
      'FIPS 140-3 boundary does not yet cover PQC algorithms per NIST CMVP. PQC APIs available outside the FIPS module; verify CAVP algorithm validation status at csrc.nist.gov. NIST ESV Certificate E335 (wolfEntropy, 1 Jul 2026). A later wolfCrypt certificate, #5548 (v5.2.3), is also Active and lists no PQC algorithm either.',
  },
  {
    id: 'bc-fips',
    name: 'Bouncy Castle FIPS (Java)',
    vendor: 'Legion of the Bouncy Castle',
    latestVersion: '2.1.1',
    moduleVersions: ['2.1.1'],
    eolDate: null,
    fipsStatus: 'active',
    cmvpCertNumber: '#4943 (BC-FJA v2.1.1; FIPS 140-3 L1)',
    esvStatus: 'active',
    pqcSupport:
      'ML-KEM, ML-DSA available (non-FIPS path); #4943 lists LMS SigVer as its only approved PQC-family algorithm',
    openCveHigh: 2,
    lastVerified: '2026-09-24',
    posture: 'yellow',
    notes:
      'ML-KEM and ML-DSA are not inside the #4943 boundary. BC-FJA entries are on the NIST CMVP Modules In Process (MIP) List (Comment Resolution - Lab, checked 23 Dec 2026), which is not evidence of the outcome. NIST ESV Certificate E266 (Jentropy Engine, 27 Jun 2025). This entry covers version 2.1.1 only. Version 2.0.0 has its own FIPS 140-3 certificate, #4743 (Active, checked 24 Dec 2026).',
  },
  {
    id: 'mbedtls',
    name: 'Mbed TLS',
    vendor: 'TrustedFirmware / Arm',
    latestVersion: '3.6.2 LTS',
    eolDate: '2027-03-31',
    fipsStatus: 'not-validated',
    cmvpCertNumber: null,
    esvStatus: 'not-validated',
    pqcSupport: 'LMS signatures only; no ML-KEM or ML-DSA for applications yet; no FIPS path',
    openCveHigh: 1,
    lastVerified: '2026-12-23',
    posture: 'yellow',
    notes:
      'Common in IoT/embedded. FIPS not part of the project charter; regulated workloads must pair with a validated module.',
  },
  {
    id: 'rustcrypto',
    name: 'RustCrypto suite',
    vendor: 'Rust Crypto project',
    latestVersion: 'rsa-0.10, ed25519-dalek-2.x',
    eolDate: null,
    fipsStatus: 'not-validated',
    cmvpCertNumber: null,
    esvStatus: 'not-validated',
    pqcSupport: 'ml-kem, ml-dsa and slh-dsa crates (pre-1.0)',
    openCveHigh: 0,
    lastVerified: '2026-04-16',
    posture: 'yellow',
    notes:
      'Pure-Rust; no CMVP validation. Good for greenfield Rust stacks. A FIPS boundary exists only inside a module that holds a certificate (see the AWS-LC row); using such a module next to RustCrypto does not bring RustCrypto code inside that boundary.',
  },
  {
    id: 'aws-lc',
    name: 'AWS-LC / aws-lc-rs',
    vendor: 'Amazon Web Services',
    latestVersion: '4.0.0',
    moduleVersions: ['4.0.0'],
    eolDate: null,
    fipsStatus: 'active-pqc',
    cmvpCertNumber: '#5595 / #5596 (AWS-LC 4, dynamic / static; FIPS 140-3 L1, 19 Nov 2026)',
    esvStatus: 'active',
    pqcSupport: 'ML-KEM and ML-DSA approved on #5595 and #5596',
    openCveHigh: 0,
    lastVerified: '2026-12-23',
    posture: 'green',
    notes:
      'The version here is the FIPS module version, not the AWS-LC release number. The AWS-LC 3 certificates #5298 and #5314 (module 3.1.0) are also Active; they list ML-KEM as approved and no ML-DSA.',
  },
]
