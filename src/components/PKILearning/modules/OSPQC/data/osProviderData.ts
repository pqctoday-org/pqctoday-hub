// SPDX-License-Identifier: AGPL-3.0-only
import { getCatalogStatus, type CatalogAvailability } from '@/data/catalogStatus'

export type OsPqcStatus = 'ga' | 'preview' | 'roadmap' | 'not-planned'

export interface OSVendorStatus {
  id: string
  vendor: string
  platform: string
  opensslVersion: string
  /**
   * Reference to the product's `software_name` in the central catalog
   * (`pqc_product_catalog_*.csv`). The headline `pqcStatus` is DERIVED from the
   * catalog via `getOsPqcStatus` — never stored here. The per-OS teaching detail
   * (openssl version / ssh / pkg-signing / ml-kem / ml-dsa / notes) stays
   * module-authored.
   */
  catalogName: string
  fipsMode: 'fips-140-3' | 'fips-140-2' | 'partial' | 'not-supported'
  sshPqcStatus: string
  pkgSigningPqc: string
  roadmapYear: string
  mlKemSupport: string
  mlDsaSupport: string
  notes: string
}

export type PqcStatusLabel = {
  label: string
  className: string
}

// ── Catalog-derived headline status ───────────────────────────────────────────
// An OS's overall PQC status is the SINGLE SOURCE OF TRUTH in the central product
// catalog. Map catalog availability → this module's display vocabulary.
const AVAIL_TO_PQC: Record<CatalogAvailability, OsPqcStatus> = {
  available: 'ga',
  partial: 'preview',
  roadmap: 'roadmap',
  // Pre-shared-key-only is not PQC support: treated like a roadmap item.
  psk: 'roadmap',
  none: 'not-planned',
  unverified: 'roadmap',
}

/** Headline PQC status for an OS, derived live from the central catalog. */
export function getOsPqcStatus(v: OSVendorStatus): OsPqcStatus {
  const status = getCatalogStatus(v.catalogName)
  return status ? AVAIL_TO_PQC[status.availability] : 'roadmap'
}

export const OS_VENDOR_STATUS_LABELS: Record<OsPqcStatus, PqcStatusLabel> = {
  ga: {
    label: 'GA',
    className: 'text-status-success bg-status-success/10 border-status-success/30',
  },
  preview: {
    label: 'GA',
    className: 'text-status-warning bg-status-warning/10 border-status-warning/30',
  },
  roadmap: {
    label: 'Roadmap',
    className: 'text-status-info bg-status-info/10 border-status-info/30',
  },
  'not-planned': {
    label: 'Not Planned',
    className: 'text-muted-foreground bg-muted border-border',
  },
}

export const FIPS_STATUS_LABELS: Record<OSVendorStatus['fipsMode'], PqcStatusLabel> = {
  'fips-140-3': {
    label: 'FIPS 140-3',
    className: 'text-status-success bg-status-success/10 border-status-success/30',
  },
  'fips-140-2': {
    label: 'FIPS 140-2',
    className: 'text-status-warning bg-status-warning/10 border-status-warning/30',
  },
  partial: {
    label: 'FIPS Partial',
    className: 'text-status-info bg-status-info/10 border-status-info/30',
  },
  'not-supported': {
    label: 'No FIPS cited',
    className: 'text-muted-foreground bg-muted border-border',
  },
}

export const OS_VENDORS: OSVendorStatus[] = [
  {
    id: 'rhel',
    vendor: 'Red Hat',
    platform: 'RHEL 9.x / 10.x',
    opensslVersion: 'OpenSSL 3.5 (RHEL 10) / 3.0.7 (RHEL 9)',
    catalogName: 'Red Hat Enterprise Linux 10.2',
    fipsMode: 'fips-140-3',
    sshPqcStatus: '',
    pkgSigningPqc:
      'RHEL 10.2 podman-sequoia composite PQC signatures; Red Hat Certificate System 11.0 integrates ML-DSA',
    roadmapYear: '2026-05 (RHEL 10.2 GA)',
    mlKemSupport:
      'ML-KEM GA in RHEL 10.1+ via OpenSSL 3.5 / GnuTLS / NSS; preferred by the default crypto policy',
    mlDsaSupport: 'ML-DSA GA in RHEL 10.1+ (OpenSSL/GnuTLS/NSS); ML-DSA TLS certificates supported',
    notes:
      'RHEL 10.1 and later enable and prefer hybrid post-quantum TLS key exchange by default. The RHEL 10 kernel module was still in FIPS 140-3 review in December 2026.',
  },
  {
    id: 'ubuntu',
    vendor: 'Canonical',
    platform: 'Ubuntu 26.04 LTS (Resolute Raccoon)',
    opensslVersion:
      'OpenSSL 3.5 (26.04 LTS) — 24.04 LTS is OpenSSL 3.0 (no PQC); 25.10 (OpenSSL 3.5) reached end of life on 9 July 2026',
    catalogName: 'Ubuntu 26.04 LTS',
    fipsMode: 'fips-140-3',
    sshPqcStatus:
      'Ubuntu 26.04 LTS ships OpenSSH 10.2p1: hybrid mlkem768x25519-sha256 key exchange by default',
    pkgSigningPqc:
      'APT signing uses OpenPGP; this lesson cites no Ubuntu ML-DSA APT signing plan or date',
    roadmapYear: '2026-04 (26.04 LTS release)',
    mlKemSupport:
      'ML-KEM hybrid TLS: OpenSSL 3.5 native (Ubuntu 26.04 LTS). No oqsprovider package in the Ubuntu archive for 24.04 or 26.04.',
    mlDsaSupport:
      'ML-DSA: native OpenSSL 3.5+ only; no oqsprovider package in the Ubuntu archive for 24.04 or 26.04.',
    notes: 'Ubuntu 26.04 LTS ships OpenSSL 3.5 with ML-KEM, ML-DSA and SLH-DSA built in.',
  },
  {
    id: 'windows-server',
    vendor: 'Microsoft',
    platform: 'Windows Server 2025 / Windows 11 24H2',
    opensslVersion: 'CNG (native) + SymCrypt',
    catalogName: 'Windows Server 2025',
    fipsMode: 'fips-140-3',
    sshPqcStatus: 'Win32-OpenSSH tracking upstream OpenSSH experimental PQC branch',
    pkgSigningPqc:
      'This lesson cites no Microsoft statement on the Windows Update signing algorithm or on an ML-DSA code signing date',
    roadmapYear: '2025-11 (Nov 2025 Update)',
    mlKemSupport:
      'ML-KEM GA in CNG APIs (Nov 2025); Schannel TLS 1.3 hybrid groups (x25519_mlkem768 etc.) available from KB5089573 (Windows 11) and KB5099536 (Windows Server 2025, 14 July 2026), disabled by default',
    mlDsaSupport:
      'ML-DSA GA in CNG APIs since November 2025; SLH-DSA not implemented by the default CNG provider',
    notes:
      'The November 2025 GA covers the CNG APIs for ML-KEM and ML-DSA on Windows 11 24H2+ and Windows Server 2025; SLH-DSA is not implemented by the default CNG provider. Schannel TLS 1.3 hybrid key exchange (x25519_mlkem768, secp256r1_mlkem768, secp384r1_mlkem1024) is available from Windows 11 update KB5089573 (24H2 and 25H2) and, with the 14 July 2026 update KB5099536, on Windows Server 2025. Microsoft documents the groups as disabled by default, so enable them explicitly via Group Policy (ECC Curve Order) or TLS cmdlets; the Microsoft TLS Supported Groups page still mentions Insider builds, so confirm the behavior on your build. SymCrypt (the underlying crypto library) supports ML-KEM (final FIPS 203 from release 103.5.0) and ML-DSA (from 103.7.0). The SymCrypt FIPS 140-3 certificate (CMVP #5313) lists no ML-KEM or ML-DSA in the Hub CMVP snapshot; Microsoft notes the legacy FIPS mode setting is no longer recommended, and using FIPS-approved algorithms is the configuration that matters.',
  },
  {
    id: 'debian',
    vendor: 'Debian Project',
    platform: 'Debian 13 (Trixie) / Debian 12 (Bookworm)',
    opensslVersion: 'OpenSSL 3.5.6 (Trixie) / 3.0.x (Bookworm)',
    catalogName: 'Debian 13 (Trixie)',
    fipsMode: 'not-supported',
    sshPqcStatus: 'No production PQC SSH; experimental package tracking OpenSSH PQC branch',
    pkgSigningPqc:
      'APT signing uses OpenPGP; this lesson cites no Debian ML-DSA signing plan or date',
    roadmapYear: '2025-08 (Trixie release)',
    mlKemSupport:
      'ML-KEM built-in via OpenSSL 3.5 in Debian 13 (Trixie); Debian 12 (Bookworm) ships OpenSSL 3.0.x (no built-in PQC)',
    mlDsaSupport:
      'ML-DSA built-in via OpenSSL 3.5 in Debian 13 (Trixie); Debian 12 (Bookworm) ships OpenSSL 3.0.x',
    notes:
      'Debian 13 has ML-KEM and ML-DSA through OpenSSL 3.5; Debian 12 ships OpenSSL 3.0.x without them.',
  },
  {
    id: 'alpine',
    vendor: 'Alpine Linux Project',
    platform: 'Alpine Linux 3.20+',
    opensslVersion: 'OpenSSL 3.5 (Alpine 3.22+) / 3.3.x (3.20)',
    catalogName: 'Alpine Linux',
    fipsMode: 'not-supported',
    sshPqcStatus: 'No production PQC SSH; OpenSSH experimental branch required',
    pkgSigningPqc: 'APK signing uses RSA-4096 GPG',
    roadmapYear: '2025-05 (Alpine 3.22)',
    mlKemSupport:
      'ML-KEM built-in via OpenSSL 3.5 (Alpine 3.22+); liboqs-provider on Alpine 3.20/3.21 (OpenSSL 3.3.x)',
    mlDsaSupport:
      'ML-DSA built-in via OpenSSL 3.5 (Alpine 3.22+); liboqs-provider on Alpine 3.20/3.21 (OpenSSL 3.3.x)',
    notes:
      'Alpine 3.22 ships OpenSSL 3.5, providing built-in ML-KEM/ML-DSA/SLH-DSA and hybrid X25519MLKEM768 TLS with no external plugin. (Alpine 3.20/3.21 on OpenSSL 3.3 needed the liboqs-provider package.)',
  },
  {
    id: 'freebsd',
    vendor: 'FreeBSD Project',
    platform: 'FreeBSD 14.x / 15.x',
    opensslVersion: 'OpenSSL 3.5 (15.x base) / 3.0.x (14.x base; 3.5 from ports)',
    catalogName: 'FreeBSD',
    fipsMode: 'not-supported',
    sshPqcStatus:
      'FreeBSD 14.4 base OpenSSH 10.0p2 uses hybrid mlkem768x25519-sha256 (NIST ML-KEM) by DEFAULT',
    pkgSigningPqc:
      'pkg uses RSA/ECDSA signatures to verify manifests and binaries (Mapping Quantum Threats, arXiv:2509.24623v2, March 2026)',
    roadmapYear: '2026-03 (FreeBSD 14.4)',
    mlKemSupport:
      'ML-KEM SSH key exchange by default; TLS: built into base OpenSSL 3.5 from FreeBSD 15.0, 14.x needs ports',
    mlDsaSupport:
      'Built into base OpenSSL 3.5 from FreeBSD 15.0; via security/openssl-oqsprovider on 14.x; pkg signing uses RSA/ECDSA signatures',
    notes:
      'FreeBSD 15.0 and later ship OpenSSL 3.5 in base. FreeBSD 14.x has OpenSSL 3.0 in base, while its OpenSSH already uses hybrid mlkem768x25519-sha256 key exchange by default. FreeBSD 15.2 adds the ssh-mldsa44-ed25519 host key type and generates post-quantum host keys by default.',
  },
  {
    id: 'macos',
    vendor: 'Apple',
    platform: 'macOS 26 / iOS 26',
    opensslVersion: 'CryptoKit / Security.framework (native) / Homebrew OpenSSL 3.x (user)',
    catalogName: 'iOS 26 / macOS 26',
    fipsMode: 'partial',
    sshPqcStatus:
      'macOS 26 adds a post-quantum key exchange to SSH (Apple Platform Security guide); the guide does not describe PQC host key signatures',
    pkgSigningPqc: 'macOS Gatekeeper / code signing uses ECDSA P-256; ML-DSA not yet',
    roadmapYear: '2026-02-11',
    mlKemSupport:
      'ML-KEM-768 and ML-KEM-1024 in CryptoKit (MLKEM768, MLKEM1024; iOS 26 and macOS 26 and later); URLSession and the Network framework use hybrid post-quantum TLS by default where the server supports it',
    mlDsaSupport:
      'ML-DSA-65 and ML-DSA-87 in CryptoKit (MLDSA65, MLDSA87; iOS 26 and macOS 26 and later)',
    notes: '',
  },
  {
    id: 'android',
    vendor: 'Google (Android)',
    platform: 'Android 16',
    opensslVersion: 'BoringSSL (Conscrypt JCA provider)',
    catalogName: 'Android 16',
    fipsMode: 'partial',
    sshPqcStatus: 'N/A — Android does not run sshd in standard configurations',
    pkgSigningPqc:
      'Android 17 introduces APK Signature Scheme v3.2, a hybrid scheme that signs an APK with both a classical algorithm (such as RSA or ECDSA) and a PQC algorithm',
    roadmapYear: '2025-06',
    mlKemSupport:
      'The Google Security Blog post cited here describes Android 17 ML-DSA work; it does not mention ML-KEM or Android 16',
    mlDsaSupport:
      'Android 17: ML-DSA in Android Verified Boot and Android Keystore (ML-DSA-65 and ML-DSA-87), per the Google Security Blog, 25 March 2026',
    notes:
      'The Google Security Blog post "Security for the Quantum Era: Implementing Post-Quantum Cryptography in Android" (25 March 2026) describes Android 17 upgrades: ML-DSA in Android Verified Boot, ML-DSA support in Android Keystore (the SDK exposes ML-DSA-65 and ML-DSA-87), and hybrid signatures for APKs. The Android Open Source Project documentation says Android 17 introduces APK Signature Scheme v3.2, a hybrid scheme that requires signing an APK with both a classical algorithm, like RSA or ECDSA, and a PQC algorithm. The same documentation says that on Android 16 (API level 36) and lower platform releases the platform does not process this hybrid signature block; the blog post does not mention Android 16.',
  },
]
