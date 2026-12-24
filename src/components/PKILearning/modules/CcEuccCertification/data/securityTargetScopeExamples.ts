// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Bounded Security Target (ST) scope review examples, checked against the cited documents on 24 December 2026.
 * Page numbers are PDF pages in the cited Security Target or Certification Report.
 * A Security Target states the evaluated requirements and TOE boundary; deployed
 * configuration, algorithm mode, and certificate validity require their own checks.
 */

export type SecurityTargetCategory = 'smart-card' | 'hsm' | 'network-encryptor' | 'os-tpm'

export type SecurityTargetVerdict = 'supported' | 'not-supported' | 'not-established'

export interface SecurityTargetScopeExample {
  id: string
  category: SecurityTargetCategory
  product: string
  stVersion: string
  source: string
  pages: string
  claim: string
  verdict: SecurityTargetVerdict
  supportedClaim: string
  contradictedClaim: string
  explanation: string
  auditorTakeaway: string
}

export const SECURITY_TARGET_SCOPE_EXAMPLES: readonly SecurityTargetScopeExample[] = [
  {
    id: 'samsung-global',
    category: 'smart-card',
    product: 'Samsung S3D/S3K secure IC family',
    stVersion: 'ST Lite version 0.0, 8 December 2025 (EUCC-3090-2026-20)',
    source:
      'https://certification.enisa.europa.eu/document/download/94474af5-eaca-4138-a7fd-4dc4c38add49_en?filename=EUCC-3090-2026-20-cible.pdf',
    pages: '29 and 85',
    claim: 'The complete target has EAL6 assurance because five sub-TSFs have EAL6 assurance.',
    verdict: 'not-supported',
    supportedClaim:
      'Global TOE assurance is EAL5 augmented, with EAL6 augmented scoped to five named sub-TSFs (including access-control policies and TOE authentication).',
    contradictedClaim:
      'Claiming the entire S3D/S3K secure IC TOE and all of its security functions were evaluated at EAL6.',
    explanation:
      'The global claim is EAL5 augmented. EAL6 augmented applies to five named sub-TSFs, including access-control policies and TOE authentication. Preserve that boundary when comparing requirements.',
    auditorTakeaway:
      'Always verify whether an augmented assurance package applies to the whole TOE or only to enumerated sub-TSFs in the Security Target conformance rationale.',
  },
  {
    id: 'neslib-operation',
    category: 'smart-card',
    product: 'NesLib 6.11.6 on ST33K1M5C/ST33K1M5T C03',
    stVersion: 'ST Rev. 01.1 (EUCC-3090-2026-16)',
    source:
      'https://certification.enisa.europa.eu/document/download/19f16850-cc2c-4a67-ae58-c583c44cd96d_en?filename=EUCC-3090-2026-16-cible.pdf',
    pages: '9, 39 and 57',
    claim:
      'This target specifies LMS signature verification with LMOTS_SHA256_N32_W4 and LMS_SHA256_M32_H10.',
    verdict: 'supported',
    supportedClaim:
      'FCS_COP.1 / §7.1.16 evaluates stateful hash-based LMS signature verification for LMOTS_SHA256_N32_W4 and LMS_SHA256_M32_H10.',
    contradictedClaim:
      'Claiming this ST evaluates on-chip LMS key generation, stateful LMS signature generation, or arbitrary LMS tree heights.',
    explanation:
      'The cryptographic requirements table and section 7.1.16 specify this verification operation and these parameters. This supports a narrow operation/profile claim, rather than LMS signing or support for every PQC algorithm.',
    auditorTakeaway:
      'Distinguish signature verification from signature generation in FCS_COP.1 tables: secure-boot/OTA verifiers on secure elements often certify verification only.',
  },
  {
    id: 'neslib-objective',
    category: 'smart-card',
    product: 'NesLib C03: objectives versus specified operations',
    stVersion: 'ST Rev. 01.1 (EUCC-3090-2026-16)',
    source:
      'https://certification.enisa.europa.eu/document/download/19f16850-cc2c-4a67-ae58-c583c44cd96d_en?filename=EUCC-3090-2026-16-cible.pdf',
    pages: '23, 27, 39 and 57',
    claim:
      'The ML-KEM mentions in the objectives establish the evaluated encapsulation and decapsulation profiles.',
    verdict: 'not-established',
    supportedClaim:
      'Security objectives mention ML-KEM, while the evaluated FCS_COP.1 cryptographic operation table pins specific classic and LMS verification profiles.',
    contradictedClaim:
      'Treating a security-objective mention of ML-KEM as a completed FCS_COP.1 encapsulation/decapsulation parameter-set evaluation without checking the separate PQML add-on scope.',
    explanation:
      'ML-KEM is mentioned in the objectives, but a corresponding evaluated operation and parameter set were not established in this bounded requirements/summary review. Resolve that specific discrepancy with the evaluated configuration and operation evidence before making the claim; do not import the separate PQML add-on platform scope.',
    auditorTakeaway:
      'Security objectives (OT.*) do not substitute for functional requirements (FCS_COP.1 / FCS_CKM.1): require explicit algorithm, operation, and parameter-set rows in the TSF requirements.',
  },
  {
    id: 'nuvoton-configuration',
    category: 'os-tpm',
    product: 'Nuvoton NPCT7xx TPM2.0 rev 1.59',
    stVersion: 'ST Rev. 1.2 (EUCC-3090-2026-13, TOE Config 1.3.4.4)',
    source:
      'https://certification.enisa.europa.eu/document/download/9e9656b2-b04b-4333-bddf-78fbb626245a_en?filename=EUCC-3090-2026-13-cible.pdf',
    pages: '1 and 10',
    claim:
      'The reviewed target identifies configuration 1.3.4.4 and EAL4 augmented with ALC_FLR.1, AVA_VAN.4 and ALC_DVS.2.',
    verdict: 'supported',
    supportedClaim:
      'TOE configuration 1.3.4.4 is evaluated at EAL4 augmented with ALC_FLR.1, AVA_VAN.4, and ALC_DVS.2 under ST document revision 1.2.',
    contradictedClaim:
      'Confusing Security Target document revision 1.2 with the hardware/firmware configuration identifier 1.3.4.4 or assuming PQC mechanisms outside the TPM 2.0 rev 1.59 TOE.',
    explanation:
      'The identification and conformance sections support those fields. Security Target revision 1.2 is the document revision, not a replacement for the product configuration identifier.',
    auditorTakeaway:
      'Record both the ST document revision and the exact TOE hardware/firmware configuration string returned by TPM2_GetCapability in production attestation logs.',
  },
  {
    id: 'infineon-sle78-st',
    category: 'smart-card',
    product: 'MTCOS Pro 2.5 V2 EAC with PACE on the Infineon SLE78 (M7892)',
    stVersion: 'Certification report BSI-DSZ-CC-1033-V2, section 5',
    source: 'https://www.commoncriteriaportal.org/files/epfiles/1033V2a_pdf.pdf',
    pages: '14',
    claim:
      'Because the hardware IC is certified to PP-0084 at EAL6+, any composite payment or PQC applet loaded after issuance inherits EAL6+ certification automatically.',
    verdict: 'not-supported',
    supportedClaim:
      'The security IC platform and its cryptographic library are identified as EAL6 augmented with ALC_FLR.1 against PP-0084.',
    contradictedClaim:
      'Assuming an uncertified composite applet or post-quantum software library loaded onto the IC inherits the platform EAL6+ certificate without a composite evaluation.',
    explanation:
      'Page 14 identifies the IC, embedded MTCOS operating system and travel-document application in the evaluated product. A payment applet added later would need its own applicable evaluation evidence.',
    auditorTakeaway:
      'When auditing smart cards or secure elements, verify both the underlying IC platform certificate and the composite certificate for the specific OS/applet version.',
  },
  {
    id: 'proteccio-v194-st',
    category: 'hsm',
    product: 'Eviden (Atos/Bull) Trustway Proteccio HSM V194/X194',
    stVersion: 'ST v1.09, 26 November 2024 (ANSSI-CC-2025/09)',
    source: 'https://www.commoncriteriaportal.org/files/epfiles/Cible-ANSSI-CC-2025_09en.pdf',
    pages: '12, 14, 59 and 60',
    claim: 'Every cryptographic mechanism that this HSM supports is covered by its certificate.',
    verdict: 'not-supported',
    supportedClaim:
      'The V194/X194 target claims compliance with the 419221-5:2018 Protection Profile at EAL4 augmented with ADV_IMP.2, ALC_CMC.5, ALC_DVS.2, ALC_FLR.3 and AVA_VAN.5, for the mechanisms listed as inside the evaluated security functions.',
    contradictedClaim:
      'Treating the mechanisms in the table “Cryptographic operations not in the TSF (out of the scope of the certification)” as certified.',
    explanation:
      'Pages 59 and 60 list mechanisms the HSM also supports in its standard mode but that are out of the scope of the certification. The Security Target says they are disabled, as services a client can use, in the mode that complies with the Protection Profile. It names no post-quantum mechanism.',
    auditorTakeaway:
      'Ask which mode the HSM runs in, then look each algorithm up in the right table: inside the evaluated security functions, or outside them.',
  },
  {
    id: 'nshield-5s-st',
    category: 'hsm',
    product: 'Entrust nShield5s HSM (firmware 13.5.1)',
    stVersion: 'ST version 115 (NSCIB-CC-2200057-01)',
    source: 'https://www.commoncriteriaportal.org/files/epfiles/NSCIB-CC-2200057-01-ST_115.pdf',
    pages: '6, 42 and 71',
    claim:
      'The evaluation covers the post-quantum CodeSafe application that a customer writes and loads into the HSM.',
    verdict: 'not-established',
    supportedClaim:
      'The Security Target covers loading a CodeSafe application and verifying its signature, and describes the application as sandboxed: it reaches keys only through the same interfaces and access controls as a host application.',
    contradictedClaim:
      'Reading the evaluated loading and sandboxing of CodeSafe applications as an evaluation of what a particular application computes.',
    explanation:
      'Page 42 lists application loading and signature verification among the management functions, and page 71 describes the sandbox. The Security Target does not name any customer application or any post-quantum algorithm, so evidence for the application has to come from somewhere else.',
    auditorTakeaway:
      'Keep two questions apart: how the HSM protects its keys from a loaded application, and whether that application’s own cryptography was tested.',
  },
  {
    id: 'utimaco-se-gen2-st',
    category: 'hsm',
    product: 'Utimaco CryptoServer Se-Series Gen2 CP5, versions 5.1.2.0',
    stVersion: 'ST Lite 2.2.0, 4 February 2025 (NSCIB-CC-2300142-02)',
    source: 'https://www.commoncriteriaportal.org/files/epfiles/NSCIB-CC-2300142-02-ST_lite.pdf',
    pages: '8, 10 and 22',
    claim:
      'A customer can load any firmware module of its own into this HSM and stay within the evaluated product.',
    verdict: 'not-supported',
    supportedClaim:
      'Utimaco signs only modules that belong to the evaluated product, or a signature activation module that is itself certified against EN 419 241-2 and has been checked against the user guidance.',
    contradictedClaim:
      'Assuming that a customer module, for example one that adds a post-quantum algorithm, can be loaded without its own certification.',
    explanation:
      'Page 10 says an internal signature activation module can be loaded only if Utimaco has signed it with a dedicated key, and gives the conditions for that signature. Page 22 states the claim itself: strict conformance to EN 419 221-5:2018 at EAL4 augmented with AVA_VAN.5.',
    auditorTakeaway:
      'Compare the version string on the device with the four versions on page 8, and list every module loaded beside the evaluated firmware.',
  },
  {
    id: 'cisco-nexus-9000-st',
    category: 'network-encryptor',
    product: 'Cisco Nexus 9000 Series Switches (NX-OS 10.4)',
    stVersion: 'ST v2.1 (EUCC-3110-2025-12-2500098-01)',
    source:
      'https://certification.enisa.europa.eu/document/download/9cd8163b-d784-4ba2-9206-b7b7fb69c273_en?filename=EUCC-3110-2025-12-2500098-01%20Security%20target.pdf',
    pages: '25 and 27',
    claim:
      'The collaborative Protection Profile for Network Devices (NDcPP v3.0e) evaluation of NX-OS establishes line-rate MACsec PQC key agreement across all switch ports.',
    verdict: 'not-supported',
    supportedClaim:
      'The evaluation establishes conformance to NDcPP v3.0e for management-plane SSH/TLS session security, administrator authentication, and trusted update verification.',
    contradictedClaim:
      'Claiming an NDcPP v3.0e management-plane certificate validates data-plane MACsec post-quantum key exchange (MKA/EAP-TLS with ML-KEM).',
    explanation:
      'Page 27 claims one Protection Profile, for network devices, and one functional package, for SSH. Page 25 describes the trusted channels: SSH for administrators and TLS to a log server. The Security Target does not mention MACsec, so it cannot support a claim about encrypting traffic between switches.',
    auditorTakeaway:
      'Check which Protection Profile and PP-Modules (e.g., PP-Module for MACsec or VPN Gateways) are listed in the ST conformance section before accepting a network switch certificate for data-plane encryption.',
  },
  {
    id: 'infineon-optiga-tpm20-st',
    category: 'os-tpm',
    product: 'Infineon OPTIGA TPM SLB9672_2.0 v15.25.19744.00',
    stVersion: 'Security Target v1.8, 2 February 2026',
    source: 'https://www.commoncriteriaportal.org/nfs/ccpfiles/files/epfiles/1277b_pdf.pdf',
    pages: '39–40 (FDP_ACF.1.2/States)',
    claim:
      'The evaluated firmware-update mode requires the TPM to verify integrity and authenticity before it imports or activates firmware.',
    verdict: 'supported',
    supportedClaim:
      'FDP_ACF.1.2/States, rule 2, makes both checks a condition of importing or activating firmware in update mode.',
    contradictedClaim:
      'Allowing the TPM to activate an unauthenticated image in firmware-update mode would violate rule 2.',
    explanation:
      'Rule 2 on pages 39–40 requires both checks in firmware-update mode. A claim about application signing through TPM2_Sign needs separate evidence identifying the command, algorithm and evaluated configuration.',
    auditorTakeaway:
      'Match the firmware identifier in section 1.1 to the device and trace each claimed operation to its own security requirement.',
  },
] as const
