// SPDX-License-Identifier: AGPL-3.0-only
export const FIVE_G_CONSTANTS = {
  SUCI_STEPS_A: [
    {
      id: 'init_network_key',
      title: '1. Home Network Key Generation (Profile A)',
      description:
        'The home network operator provisions a long-term asymmetric key pair. For Profile A, 5G mandates the use of Curve25519 (X25519), a state-of-the-art elliptic curve tailored for speed and security. The private key is securely stored for use by the SIDF (Subscription Identifier De-concealing Function) at the UDM for SUCI deconcealment, while the public key (32 B) is distributed to USIMs during SIM personalization.',
      code: `// SoftHSMv3 WASM: Generate Home Network X25519 Key
const { pubHandle, privHandle } = hsm_generateECKeyPair(hsmd, sessionHandle, 'X25519'
, false, 'derive');

// Or inject Profile A explicit test vectors for KAT validation:
const hnPrivHandle = await hsm_injectTestKey(
  hsmd, sessionHandle, hnPrivBytes, 'X25519'
);`,
      output: `[Home Network] Generating Profile A/B Key Pair...
[Home Network] X25519 / P-256 Key generated.
[Home Network] Public Key ready.`,
    },
    {
      id: 'provision_usim',
      title: '2. Provision USIM',
      description:
        'The Home Network Public Key is provisioned to the USIM secure element (EF_SUCI_Calc_Info), along with the profile identifier (Profile A: scheme ID 1 / X25519, Profile B: scheme ID 2 / P-256). The Routing Indicator (1 to 4 decimal digits, default 0 when none is configured) is held in a separate file, EF_Routing_Indicator — a network-assigned value that routes the SUCI to the correct UDM/SIDF instance for deconcealment in roaming scenarios.',
      code: `# Simulated Provisioning API
USIM.write('EF_SUCI_Calc_Info', {
  HN_PubKey: readFile('hn_pub.key'),
  ProtectionScheme: 1, // 1 = Profile A (X25519), 2 = Profile B (P-256)
  KeyId: 1 // Home Network Public Key Identifier: which key pair is used
});`,
      output: `[Provisioning] Writing to USIM EF_SUCI_Calc_Info...
[Provisioning] Success. USIM configured for selected protection scheme.`,
    },
    {
      id: 'retrieve_key',
      title: '3. Retrieve Home Network Public Key',
      description:
        'The USIM reads the Home Network Public Key from EF_SUCI_Calc_Info. Profile A uses X25519 (Curve25519, 32 B); Profile B uses P-256 (secp256r1, 65 B uncompressed point). SUCI can conceal two SUPI types: IMSI (type 0 — a numeric identity of up to 15 digits; the MSIN is at most 10 digits, or 5 BCD bytes) or NAI (type 1 — a network-specific identifier that may be longer; only the username part is encrypted, and the realm stays readable for routing).',
      code: `const suciInfo = USIM.readFile('EF_SUCI_Calc_Info');\nconst hnPubKey = suciInfo.HN_PubKey; // X25519 (32 bytes) or P-256 (65 bytes)`,
      output: `[USIM] Reading EF_SUCI_Calc_Info...\n[USIM] Profile A: X25519 (Curve25519) | Profile B: P-256 (secp256r1)\n[USIM] HN Public Key: ready for ECDH key agreement`,
    },
    {
      id: 'gen_ephemeral_key',
      title: '4. Generate Ephemeral Key Pair',
      description:
        'Generate a fresh ephemeral key pair using the selected curve (X25519 for Profile A, P-256 for Profile B). The UE key is fresh for this attempt. This does not provide forward secrecy against later compromise of the home network private key, which can be used with a captured SUCI to recover its shared secret.',
      code: `// SoftHSMv3 WASM: Generate Ephemeral Key
// Profile A uses X25519; Profile B uses P-256
const { pubHandle: ephPub, privHandle: ephPriv } = hsm_generateECKeyPair(
  hsmd, sessionHandle,
  'X25519' /* or 'P-256' for Profile B */
);`,
      output: `[USIM] Generating Ephemeral Key Pair (X25519 or P-256)...\n[USIM] Ephemeral key pair generated and stored in SoftHSM3.`,
    },
    {
      id: 'compute_shared_secret',
      title: '5. Compute Shared Secret (ECDH)',
      description:
        "Perform Diffie-Hellman Key Agreement using the selected curve (X25519 for Profile A, P-256 for Profile B). The USIM combines its ephemeral private key with the Home Network's public key to derive the shared secret Z.",
      code: `// SoftHSMv3 WASM: Diffie-Hellman Key Agreement (X25519)
// PKCS#11 v3.2: Both X25519 and P-256 use CKM_ECDH1_DERIVE (0x1050).
// SoftHSMv3 dispatches internally based on CKA_KEY_TYPE:
//   CKK_EC_MONTGOMERY (0x41) → X25519 Montgomery DH (deriveEDDSA path)
//   CKK_EC (0x03)            → P-256 Weierstrass DH (deriveECDH path)
const sharedSecretHandle = hsm_ecdhDerive(
  hsmd,
  sessionHandle,
  ephPriv,      // Ephemeral Private Key (CKK_EC_MONTGOMERY for X25519)
  hnPubHandle,  // Network Public Key
  false         // False = Raw Z extraction
); // → C_DeriveKey(CKM_ECDH1_DERIVE) — routed to Montgomery DH by key type`,
      output: `[USIM] Executing ECDH (X25519)...\n[USIM] Shared Secret (Z): [PROTECTED]`,
    },
    {
      id: 'derive_keys',
      title: '6. Derive Keys (ANSI-X9.63-KDF)',
      description:
        'The shared secret (Z) is passed through ANSI X9.63 KDF (SHA-256, per 3GPP TS 33.501 Annex C.3) with the ephemeral public key, in the form it is sent, as SharedInfo. Two iterations give 64 bytes, split into K_enc (128-bit AES), the initial counter block ICB (128-bit) and K_mac (256-bit HMAC). SharedInfo size differs by curve: Profile A uses the raw 32 B X25519 public key (the u-coordinate, RFC 7748 §5); Profile B uses the 33 B compressed P-256 point (02/03‖x).',
      code: `// ANSI X9.63-KDF per 3GPP TS 33.501 Annex C.3: Z ‖ counter ‖ SharedInfo
// SharedInfo = the ephemeral public key as sent (size differs by curve):
//   Profile A (X25519): 32 bytes — the public key, a u-coordinate (RFC 7748 §5)
//   Profile B (P-256):  33 bytes — compressed point 02/03‖x
block1 = SHA-256(Z || 0x00000001 || sharedInfo)  // 32 bytes
block2 = SHA-256(Z || 0x00000002 || sharedInfo)  // 32 bytes

// TS 33.501 Annex C.3.2 splits the 64 bytes as EK (16) ‖ ICB (16) ‖ MK (32)
const kEnc = block1.slice(0, 16);   // AES-128 key
const icb = block1.slice(16, 32);   // initial counter block for AES-CTR
const kMac = block2;                // HMAC-SHA-256 key`,
      output: `[USIM] Deriving Keys...\n[USIM] K_enc: 128-bit AES Key\n[USIM] ICB: 128-bit counter block\n[USIM] K_mac: 256-bit HMAC Key`,
    },
    {
      id: 'encrypt_msin',
      title: '7. Encrypt MSIN (Encryption Point)',
      description:
        'This is the Encryption Point where the MSIN becomes ciphertext. AES-CTR mode is chosen deliberately: it is length-preserving — the ciphertext is exactly the same byte length as the plaintext MSIN, keeping the SUCI compact over the air interface.',
      code: `// SoftHSMv3 WASM: C_Encrypt (AES-128-CTR)
// TS 33.501 Annex C.3: AES-128 in CTR mode, starting at the ICB taken from the KDF output
const ciphertext = hsm_aesEncrypt(
  hsmd, sessionHandle, hKenc, msinBcd, 'ctr', icb
);`,
      output: `[USIM] Encrypting MSIN...\n[USIM] Ciphertext: 0x4f8a2b1c9d... (5 B)`,
    },
    {
      id: 'compute_mac',
      title: '8. Compute MAC Tag',
      description:
        'Compute HMAC-SHA-256 over the ciphertext using K_mac, then truncate to 8 B (64 bits). Truncation is intentional: SUCI is an over-the-air identifier where space is constrained, and a 64-bit authentication code provides sufficient integrity protection for this use case.',
      code: `// SoftHSMv3 WASM: C_Sign (HMAC-SHA256)
const macTagFull = hsm_hmac(
  hsmd, sessionHandle, hKmac, ciphertext, 'SHA256'
);`,
      output: `[USIM] Computed MAC Tag: 0xa1b2c3d4...`,
    },
    {
      id: 'visualize_suci',
      title: '9. Visual Inspection: SUPI vs SUCI',
      description:
        'Compare the sensitive cleartext identity (SUPI) with the protected SUCI structure.',
      code: '# Visual Verification',
      output: '[Visualizing Data Structures...]',
      explanationTable: [
        {
          label: 'SUPI (Input)',
          value: 'IMSI: 310260123456789 (MCC=310, MNC=260, MSIN=123456789)',
          description: 'Subscription Permanent Identifier. No dashes per 3GPP TS 23.003.',
        },
        {
          label: 'SUPI Hex',
          value: '333130323630313233343536373839',
          description: 'Raw Hexadecimal of IMSI digits.',
        },
        {
          label: 'Ciphertext',
          value: '0x4F 0x8A 0x2B ...',
          description:
            'Encrypted MSIN (AES-128-CTR, counter block from the KDF). Length-preserving — same byte count as BCD-encoded MSIN.',
        },
        {
          label: 'MAC Tag',
          value: '0xA1 0xB2 ...',
          description: 'HMAC-SHA-256 Integrity Tag.',
        },
        {
          label: 'SUCI (Output)',
          value: 'suci-0-310-260-0-1-1-{rawX25519EphPub(32 B)}{ciphertext}{mac}',
          description:
            'Concealed Identifier. Scheme ID: 1 = Profile A. The ephemeral public key is a raw 32 B X25519 value (the u-coordinate) — Montgomery curves do not use compressed/uncompressed encoding; the key is always 32 B in both internal ECDH use and over-the-air transmission.',
        },
        {
          label: 'SUCI Hex',
          value: '737563692d302d3331302d3236302d302d312d312d...',
          description: 'Partial Raw Hex of SUCI.',
        },
      ],
    },
    {
      id: 'assemble_suci',
      title: '10. Assemble SUCI',
      description:
        'Combine parameters into the final SUCI. Profile A uses scheme ID 1: the ephemeral public key is transmitted as a raw 32 B X25519 value (Montgomery curve — no compression concept applies). Profile B uses scheme ID 2: the P-256 ephemeral key is transmitted in COMPRESSED form (33 B: 02/03 prefix + 32 B x-coordinate) per TS 33.501 Annex C.3.4.2 — not the 65 B uncompressed form used internally for ECDH.',
      code: `// Profile A: raw 32-byte X25519 public key (no compression or prefix byte)
const suciA = {
  scheme: 1,
  eccPubKey: ephPubKey, // 32 bytes, little-endian u-coordinate
  ciphertext: encryptedMSIN,
  macTag: macTag
};

// Profile B: compressed P-256 key for over-the-air encoding
// ECDH uses uncompressed (04 || x || y) internally — SUCI encodes compressed (02/03 || x)
const yLastByte = parseInt(uncompressedPub.slice(-2), 16);
const prefix = (yLastByte % 2 === 0) ? '02' : '03'; // 02=y even, 03=y odd
const compressedPub = prefix + uncompressedPub.slice(2, 66); // 33 bytes
const suciB = {
  scheme: 2,
  eccPubKey: compressedPub, // 33 bytes — saves 32 bytes on air interface vs uncompressed
  ciphertext: encryptedMSIN,
  macTag: macTag
};`,
      output: `[USIM] SUCI-0-310-260-0-{1|2}-1-{ephPub}-0x4f8a...-0xa1b2...`,
    },
    {
      id: 'sidf_decryption',
      title: '11. Network SIDF: Decrypt SUCI (Decryption Point)',
      description: 'The Home Network SIDF reverses the process using the Home Network Private Key.',
      code: `// SoftHSMv3 WASM: Network SIDF — Full Deconcealment (Profile A, X25519)
// 1. Re-derive Z (X25519 ECDH: HN private key + UE ephemeral public key)
// PKCS#11 v3.2: CKM_ECDH1_DERIVE (0x1050) is used for both X25519 and P-256.
// SoftHSMv3 routes to Montgomery DH because hnPrivHandle has CKA_KEY_TYPE=CKK_EC_MONTGOMERY.
const Z = hsm_ecdhDerive(hsmd, hSession, hnPrivHandle, ephPubBytes)
// → C_DeriveKey(CKM_ECDH1_DERIVE) — X25519 path selected by key type

// 2. ANSI X9.63-KDF (SHA-256) per 3GPP TS 33.501 Annex C.3
const block1 = hsm_digest(M, hSession, concat(Z, 0x00000001, sharedInfo), CKM_SHA256)
const block2 = hsm_digest(M, hSession, concat(Z, 0x00000002, sharedInfo), CKM_SHA256)
// Same split as on the UE side (TS 33.501 Annex C.3.3)
const kEnc = block1.slice(0, 16)  // AES-128 key
const icb = block1.slice(16, 32)  // initial counter block
const kMac = block2               // HMAC-SHA-256 key

// 3. Authenticate-then-decrypt: verify MAC BEFORE decryption (per 3GPP TS 33.501)
const macBytes = hsm_hmac(M, hSession, kMacHandle, ciphertext)
const recomputedTag = Array.from(macBytes.slice(0, 8)).map(b => b.toString(16).padStart(2,'0')).join('').toUpperCase()
if (recomputedTag !== storedMacTag) throw new Error('MAC mismatch — SUCI rejected by SIDF')

// 4. Decrypt MSIN only after MAC passes (AES-128-CTR from the ICB)
const msinBcd = hsm_aesDecrypt(hsmd, hSession, kEncHandle, ciphertext, icb, 'ctr')

// 5. BCD decode → MSIN digits → full SUPI
const msin = bcdDecode(msinBcd)  // e.g. '123456789'
const supi = mcc + mnc + msin    // e.g. '310260123456789'`,
      output: `[SIDF] Processing SUCI...
[SIDF] SUPI Recovered: 310260123456789`,
    },
  ],

  SUCI_STEPS_B: [
    {
      id: 'init_network_key',
      title: '1. Home Network Key Generation (Profile B)',
      description:
        'The home network operator provisions a long-term asymmetric key pair. For Profile B, 5G mandates the use of NIST P-256 (secp256r1), the standard NIST elliptic curve widely supported by HSMs and national standards. The private key is securely stored for use by the SIDF (Subscription Identifier De-concealing Function) at the UDM for SUCI deconcealment, while the public key (65 B uncompressed point) is distributed to USIMs during SIM personalization.',
      code: `// SoftHSMv3 WASM: Generate Home Network P-256 Key
const { pubHandle, privHandle } = hsm_generateECKeyPair(hsmd, sessionHandle, 'P-256'
, false, 'derive');

// Or inject Profile B explicit test vectors for KAT validation:
const hnPrivHandle = await hsm_injectTestKey(
  hsmd, sessionHandle, hnPrivBytes, 'P-256'
);`,
      output: `[Home Network] Generating Profile B Key Pair...
[Home Network] P-256 Key generated.
[Home Network] Public Key ready.`,
    },
    {
      id: 'provision_usim',
      title: '2. Provision USIM',
      description:
        'The Home Network Public Key is provisioned to the USIM secure element (EF_SUCI_Calc_Info), along with the profile identifier (Profile A: scheme ID 1 / X25519, Profile B: scheme ID 2 / P-256). The Routing Indicator (1 to 4 decimal digits, default 0 when none is configured) is held in a separate file, EF_Routing_Indicator — a network-assigned value that routes the SUCI to the correct UDM/SIDF instance for deconcealment in roaming scenarios.',
      code: `# Simulated Provisioning API
USIM.write('EF_SUCI_Calc_Info', {
  HN_PubKey: readFile('hn_pub.key'),
  ProtectionScheme: 2, // 2 = Profile B (P-256)
  KeyId: 1 // Home Network Public Key Identifier: which key pair is used
});`,
      output: `[Provisioning] Writing to USIM EF_SUCI_Calc_Info...
[Provisioning] Success. USIM configured for selected protection scheme.`,
    },
    {
      id: 'retrieve_key',
      title: '3. Retrieve Home Network Public Key',
      description:
        'The USIM reads the Home Network Public Key from EF_SUCI_Calc_Info. Profile A uses X25519 (Curve25519, 32 B); Profile B uses P-256 (secp256r1, 65 B uncompressed point). SUCI can conceal two SUPI types: IMSI (type 0 — a numeric identity of up to 15 digits; the MSIN is at most 10 digits, or 5 BCD bytes) or NAI (type 1 — a network-specific identifier that may be longer; only the username part is encrypted, and the realm stays readable for routing).',
      code: `const suciInfo = USIM.readFile('EF_SUCI_Calc_Info');\nconst hnPubKey = suciInfo.HN_PubKey; // P-256 (65 bytes, uncompressed)`,
      output: `[USIM] Reading EF_SUCI_Calc_Info...\n[USIM] Profile B: P-256 (secp256r1, 65 B uncompressed point)\n[USIM] HN Public Key: ready for ECDH key agreement`,
    },
    {
      id: 'gen_ephemeral_key',
      title: '4. Generate Ephemeral Key Pair',
      description:
        'Generate a fresh ephemeral key pair using P-256 for Profile B (NIST secp256r1). The UE key is fresh for this attempt. This does not provide forward secrecy against later compromise of the home network private key, which can be used with a captured SUCI to recover its shared secret.',
      code: `// SoftHSMv3 WASM: Generate Ephemeral Key
// Profile B uses P-256
const { pubHandle: ephPub, privHandle: ephPriv } = hsm_generateECKeyPair(
  hsmd, sessionHandle,
  'P-256'
);`,
      output: `[USIM] Generating Ephemeral Key Pair (P-256)...\n[USIM] Ephemeral key pair generated and stored in SoftHSM3.`,
    },
    {
      id: 'compute_shared_secret',
      title: '5. Compute Shared Secret (ECDH)',
      description:
        "Perform Diffie-Hellman Key Agreement using P-256 for Profile B. The USIM combines its ephemeral private key with the Home Network's public key to derive the shared secret Z.",
      code: `// SoftHSMv3 WASM: Diffie-Hellman Key Agreement (ECDH P-256)
const sharedSecretHandle = hsm_ecdhDerive(
  hsmd,
  sessionHandle,
  ephPriv,      // Ephemeral Private Key
  hnPubHandle,  // Network Public Key
  false         // False = Raw Z extraction
);`,
      output: `[USIM] Executing ECDH (P-256)...\n[USIM] Shared Secret (Z): [PROTECTED]`,
    },
    {
      id: 'derive_keys',
      title: '6. Derive Keys (ANSI-X9.63-KDF)',
      description:
        'The shared secret (Z) is passed through ANSI X9.63 KDF (SHA-256, per 3GPP TS 33.501 Annex C.3) with the ephemeral public key, in the form it is sent, as SharedInfo. Two iterations give 64 bytes, split into K_enc (128-bit AES), the initial counter block ICB (128-bit) and K_mac (256-bit HMAC). Profile B SharedInfo is the 33 B compressed P-256 point (02/03‖x); Profile A uses its 32 B X25519 public key (the u-coordinate, RFC 7748 §5).',
      code: `// ANSI X9.63-KDF per 3GPP TS 33.501 Annex C.3: Z ‖ counter ‖ SharedInfo
// SharedInfo = the ephemeral public key as sent:
//   Profile B (P-256):  33 bytes — compressed point 02/03‖x
//   Profile A (X25519): 32 bytes — the public key, a u-coordinate (RFC 7748 §5)
block1 = SHA-256(Z || 0x00000001 || sharedInfo)  // 32 bytes
block2 = SHA-256(Z || 0x00000002 || sharedInfo)  // 32 bytes

// TS 33.501 Annex C.3.2 splits the 64 bytes as EK (16) ‖ ICB (16) ‖ MK (32)
const kEnc = block1.slice(0, 16);   // AES-128 key
const icb = block1.slice(16, 32);   // initial counter block for AES-CTR
const kMac = block2;                // HMAC-SHA-256 key`,
      output: `[USIM] Deriving Keys...\n[USIM] K_enc: 128-bit AES Key\n[USIM] ICB: 128-bit counter block\n[USIM] K_mac: 256-bit HMAC Key`,
    },
    {
      id: 'encrypt_msin',
      title: '7. Encrypt MSIN (Encryption Point)',
      description:
        'This is the Encryption Point where the MSIN becomes ciphertext. AES-CTR mode is chosen deliberately: it is length-preserving — the ciphertext is exactly the same byte length as the plaintext MSIN, keeping the SUCI compact over the air interface.',
      code: `// SoftHSMv3 WASM: C_Encrypt (AES-128-CTR)
// TS 33.501 Annex C.3: AES-128 in CTR mode, starting at the ICB taken from the KDF output
const ciphertext = hsm_aesEncrypt(
  hsmd, sessionHandle, hKenc, msinBcd, 'ctr', icb
);`,
      output: `[USIM] Encrypting MSIN...\n[USIM] Ciphertext: 0x4f8a2b1c9d... (5 B)`,
    },
    {
      id: 'compute_mac',
      title: '8. Compute MAC Tag',
      description:
        'Compute HMAC-SHA-256 over the ciphertext using K_mac, then truncate to 8 B (64 bits). Truncation is intentional: SUCI is an over-the-air identifier where space is constrained, and a 64-bit authentication code provides sufficient integrity protection for this use case.',
      code: `// SoftHSMv3 WASM: C_Sign (HMAC-SHA256)
const macTagFull = hsm_hmac(
  hsmd, sessionHandle, hKmac, ciphertext, 'SHA256'
);`,
      output: `[USIM] Computed MAC Tag: 0xa1b2c3d4...`,
    },
    {
      id: 'visualize_suci',
      title: '9. Visual Inspection: SUPI vs SUCI',
      description:
        'Compare the sensitive cleartext identity (SUPI) with the protected SUCI structure.',
      code: '# Visual Verification',
      output: '[Visualizing Data Structures...]',
      explanationTable: [
        {
          label: 'SUPI (Input)',
          value: 'IMSI: 310260123456789 (MCC=310, MNC=260, MSIN=123456789)',
          description: 'Subscription Permanent Identifier. No dashes per 3GPP TS 23.003.',
        },
        {
          label: 'SUPI Hex',
          value: '333130323630313233343536373839',
          description: 'Raw Hexadecimal of IMSI digits.',
        },
        {
          label: 'Ciphertext',
          value: '0x4F 0x8A 0x2B ...',
          description:
            'Encrypted MSIN (AES-128-CTR, counter block from the KDF). Length-preserving — same byte count as BCD-encoded MSIN.',
        },
        {
          label: 'MAC Tag',
          value: '0xA1 0xB2 ...',
          description: 'HMAC-SHA-256 Integrity Tag.',
        },
        {
          label: 'SUCI (Output)',
          value: 'suci-0-310-260-0-2-1-{compressedEphPub(33 B)}{ciphertext}{mac}',
          description:
            'Concealed Identifier. Scheme ID: 2 = Profile B (P-256). The ephemeral public key in the SUCI is COMPRESSED (33 B: 02/03 prefix + x-coord). The KDF SharedInfo is this same compressed key; the ECDH step works on the 65 B uncompressed form. SIDF decompresses by solving y²=x³-3x+b (mod p).',
        },
        {
          label: 'SUCI Hex',
          value: '737563692d302d3331302d3236302d302d322d312d...',
          description: 'Partial Raw Hex of SUCI.',
        },
      ],
    },
    {
      id: 'assemble_suci',
      title: '10. Assemble SUCI',
      description:
        'Combine parameters into the final Profile B SUCI. The P-256 ephemeral key has two representations: the 65 B UNCOMPRESSED form (04 || x || y) used internally for ECDH, and the 33 B COMPRESSED form (02/03 || x) used in the over-the-air SUCI encoding per TS 33.501 Annex C.3.4.2. Compression saves 32 B on the radio interface; the SIDF reconstructs y from x using the P-256 curve equation y²=x³-3x+b (mod p). This is application-layer math — the HSM has no C_CompressECPoint; the application derives prefix from y-parity and transmits x-only.',
      code: `// P-256 EC point encoding — two forms, different purposes:
//
// UNCOMPRESSED (65 bytes) — used for ECDH key agreement inside the HSM:
//   Format: 04 || x(32B) || y(32B)
//   Why: Both x and y are required to place the point on the curve
//        and compute the shared secret Z = ECDH(ephPriv, hnPub).
const uncompressed = hsm_extractECPoint(M, hSession, ephPubHandle);
// → "04 E8B452... 36E0265" (65 bytes)
//
// COMPRESSED (33 bytes) — used in SUCI scheme output over the air:
//   Format: 02 (y even) or 03 (y odd) || x(32B)
//   Why: SIDF can recover y from x via y²=x³-3x+b (mod p).
//        Saves 32 bytes on the 5G radio interface (NAS message).
//   Note: Compression is application-layer — PKCS#11 has no C_CompressECPoint.
const y_last = parseInt(uncompressed.slice(-2), 16);
const prefix = (y_last % 2 === 0) ? '02' : '03';
const compressed = prefix + uncompressed.slice(2, 66); // 33 bytes
//
const suci = {
  scheme: 2,                   // Profile B (P-256)
  eccPubKey: compressed,       // 33 bytes over the air
  ciphertext: encryptedMSIN,
  macTag: macTag
};`,
      output: `[USIM] SUCI-0-310-260-0-2-1-{compressedEphPub}-0x4f8a...-0xa1b2...`,
    },
    {
      id: 'sidf_decryption',
      title: '11. Network SIDF: Decrypt SUCI (Decryption Point)',
      description: 'The Home Network SIDF reverses the process using the Home Network Private Key.',
      code: `// SoftHSMv3 WASM: Network SIDF — Full Deconcealment (Profile B)
// 1. Re-derive Z (ECDH P-256: HN private key + UE ephemeral public key)
const Z = hsm_ecdhDerive(hsmd, hSession, hnPrivHandle, ephPubBytes)

// 2. ANSI X9.63-KDF (SHA-256) per 3GPP TS 33.501 Annex C.3
const block1 = hsm_digest(M, hSession, concat(Z, 0x00000001, sharedInfo), CKM_SHA256)
const block2 = hsm_digest(M, hSession, concat(Z, 0x00000002, sharedInfo), CKM_SHA256)
// Same split as on the UE side (TS 33.501 Annex C.3.3)
const kEnc = block1.slice(0, 16)  // AES-128 key
const icb = block1.slice(16, 32)  // initial counter block
const kMac = block2               // HMAC-SHA-256 key

// 3. Authenticate-then-decrypt: verify MAC BEFORE decryption (per 3GPP TS 33.501)
const macBytes = hsm_hmac(M, hSession, kMacHandle, ciphertext)
const recomputedTag = Array.from(macBytes.slice(0, 8)).map(b => b.toString(16).padStart(2,'0')).join('').toUpperCase()
if (recomputedTag !== storedMacTag) throw new Error('MAC mismatch — SUCI rejected by SIDF')

// 4. Decrypt MSIN only after MAC passes (AES-128-CTR from the ICB)
const msinBcd = hsm_aesDecrypt(hsmd, hSession, kEncHandle, ciphertext, icb, 'ctr')

// 5. BCD decode → MSIN digits → full SUPI
const msin = bcdDecode(msinBcd)  // e.g. '123456789'
const supi = mcc + mnc + msin    // e.g. '310260123456789'`,
      output: `[SIDF] Processing SUCI...
[SIDF] SUPI Recovered: 310260123456789`,
    },
  ],

  SUCI_STEPS_C: [
    {
      id: 'init_network_key',
      title: '1. Home Network Key Generation (Profile C)',
      description:
        'For Profile C (Post-Quantum), the home network provisions ML-KEM key material. In Hybrid mode, two keypairs are generated: an ML-KEM-768 keypair (FIPS 203, lattice-based, quantum-resistant) for the KEM component, and an X25519 keypair for the classical ECDH component. The combined shared secret Z = SHA256(Z_ecdh ‖ Z_kem) shows the data flow of a hybrid; this simplified combiner is not analyzed, so it is not evidence that Z stays secret if one part is broken. In Pure PQC mode, only the ML-KEM-768 keypair is generated. Both private keys are held in the HSM for SIDF deconcealment.',
      code: `// SoftHSMv3 WASM: Generate ML-KEM-768 + X25519 HN keypairs (Hybrid mode)
const { pubHandle, privHandle } = hsm_generateMLKEMKeyPair(
  hsmd, sessionHandle, 768, false, '5G HN Key (ML-KEM)'
)
// Hybrid only: also generate X25519 HN ECC keypair
const { pubHandle: eccPub, privHandle: eccPriv } = hsm_generateECKeyPair(
  hsmd, sessionHandle, 'X25519', false, '5G HN ECC Key (X25519)'
)`,
      output: `[Home Network] Generating Profile C (PQC) Key Pair...
[Home Network] ML-KEM-768 Keys generated.
[Home Network] Public Key: 1184 B.`,
    },
    {
      id: 'provision_usim',
      title: '2. Provision USIM',
      description:
        'The large ML-KEM Public Key (1184 B) is provisioned to the USIM secure file system (EF_SUCI_Calc_Info). The Routing Indicator (1 to 4 decimal digits, default 0 when none is configured) is held in a separate file, EF_Routing_Indicator — a network-assigned value that routes the SUCI to the correct UDM/SIDF instance for deconcealment in roaming scenarios.',
      code: `# Provisioning Logic
USIM.write('EF_SUCI_Calc_Info', {
  HN_PubKey: readFile('hn_pqc.pub'),
  ProtectionScheme: 'Profile C (ML-KEM-768)', // research sample: no 3GPP scheme number
  KeyId: 1 // Home Network Public Key Identifier: which key pair is used
});`,
      output: `[Provisioning] Writing large PQC key to USIM...
[Provisioning] Success. USIM ready for Post-Quantum privacy.`,
    },
    {
      id: 'retrieve_key',
      title: '3. Retrieve Home Network Public Key',
      description: 'The USIM reads the HN Public Key for Profile C (ML-KEM-768, FIPS 203).',
      code: `const suciInfo = USIM.readFile('EF_SUCI_Calc_Info');\nconst hnPubKey = suciInfo.HN_PubKey; // ML-KEM-768 Public Key (1184 bytes)`,
      output: `[USIM] Reading EF_SUCI_Calc_Info...\n[USIM] Scheme: Profile C (ML-KEM-768, FIPS 203)\n[USIM] HN Public Key: 0x... (1184 B)`,
    },
    {
      id: 'gen_ephemeral_key',
      title: '4. Generate Ephemeral Key',
      description:
        'In Hybrid Mode, the USIM generates an X25519 ephemeral key pair. In Pure PQC mode, this step is skipped (or prepares for Encapsulation).',
      code: `// In ML-KEM, Ephemeral keys are generated dynamically during Encapsulation.
// No explicit ephemeral generation is required prior to Encap.`,
      output: `[USIM] Generating Ephemeral Key...`,
    },
    {
      id: 'compute_shared_secret',
      title: '5. Compute Shared Secret (Hybrid / Encap)',
      description:
        'Hybrid: Compute ECDH shared secret (Z_ecdh) AND Encapsulate PQC shared secret (Z_kem). Derive final Z = SHA256(Z_ecdh || Z_kem). Pure: Encapsulate only.',
      code: `// SoftHSMv3 WASM: Profile C Hybrid — ML-KEM Encap + ECDH + Z Combination
// Step A: ML-KEM-768 Encapsulation → Z_kem + KEM ciphertext
// → C_EncapsulateKey(CKM_ML_KEM)
const { ciphertextBytes, secretHandle } = hsm_pqcEncap(M, hSession, hnPubHandle, 'ML-KEM-768')
const zKemBytes = hsm_extractKeyValue(M, hSession, secretHandle)

// Step B (hybrid only): X25519 ECDH(ephPriv, hnEccPub) → Z_ecdh
// PKCS#11 v3.2: CKM_ECDH1_DERIVE (0x1050) is used; SoftHSMv3 routes to
// Montgomery DH because the private key has CKA_KEY_TYPE=CKK_EC_MONTGOMERY.
// → C_DeriveKey(CKM_ECDH1_DERIVE) — X25519 path selected by key type
const hnEccPubBytes = hsm_extractECPoint(M, hSession, hnEccPubHandle)
const zEcdhHandle = hsm_ecdhDerive(M, hSession, ephPrivHandle, hnEccPubBytes)
const zEcdhBytes = hsm_extractKeyValue(M, hSession, zEcdhHandle)

// Step C: Z = SHA256(Z_ecdh || Z_kem) — this project's hybrid combiner
const Z = hsm_digest(M, hSession, concat(zEcdhBytes, zKemBytes), CKM_SHA256)`,
      output: `[USIM] Computing Hybrid Shared Secret...`,
    },
    {
      id: 'derive_keys',
      title: '6. Derive Keys (KDF w/ SHA3)',
      description:
        "The shared secret is passed through ANSI X9.63 KDF using SHA3-256. This design uses SHA3-256 in place of SHA-256; that is this project's choice, not a larger security margin. ATIS describes SHA-256 as secure against quantum attacks for now and advises planning for larger margins such as SHA-384. Two iterations produce K_enc (256-bit AES-256, full block1) and K_mac (256-bit HMAC-SHA3-256, full block2). SharedInfo = raw X25519 ephemeral public key (32 B) for hybrid mode; empty for pure PQC. This KDF choice was made here: no 3GPP document specifies one for a post-quantum SUCI scheme, and the research proposal this profile is named after leaves the KDF generic. There are no test vectors to check it against.",
      code: `# ANSI X9.63 KDF with SHA3-256, 2 iterations (this project's choice)
# Hybrid:  Z = SHA256(Z_ecdh ‖ Z_kem), SharedInfo = raw X25519 eph pub key (32 bytes)
# Pure PQC: Z = Z_kem,                  SharedInfo = empty
block1 = SHA3_256(Z || 0x00000001 || SharedInfo)  # 32 bytes → K_enc (AES-256)
block2 = SHA3_256(Z || 0x00000002 || SharedInfo)  # 32 bytes → K_mac (HMAC-SHA3-256)

enc_key = block1  # 256-bit AES-256 key (full block1)
mac_key = block2  # 256-bit HMAC-SHA3-256 key (full block2)`,
      output: `[USIM] Deriving Keys w/ SHA3...\n[USIM] K_enc: 256-bit AES Key\n[USIM] K_mac: 256-bit HMAC Key`,
      explanationTable: [
        {
          label: 'Standard',
          value: 'ANSI X9.63 KDF + FIPS 203 — no 3GPP profile',
          description:
            'TS 33.501 Annex C defines Profiles A and B only. "Profile C" is a research proposal (Khan, Purification & Chang, Information 2025, 16, 617); this KDF and the hybrid combiner were added here, not taken from a spec. No test vectors exist for any of it. Execute the step to see live computed values.',
        },
        {
          label: 'Z source',
          value: 'Hybrid: SHA256(Z_ecdh ‖ Z_kem) | Pure: Z_kem directly',
          description:
            "This combiner is the playground's own construction: a hash over the two shared secrets alone. NIST SP 800-227 section 4.6.3 says a combiner that uses only the two shared secrets does not preserve IND-CCA security (security against active attackers) whatever the KDF, and gives one that also binds the ciphertexts and public keys; a sound combiner (for example the TLS hybrid design or X-Wing) is what keeps a combined secret safe while either component holds, and this simplified one has not been analyzed for that property.",
        },
        {
          label: 'block1',
          value: 'SHA3-256(Z ‖ 0x00000001 ‖ SharedInfo)',
          description:
            "32 B output. Full block1 becomes K_enc (AES-256). SHA3-256 is this project's choice, not a larger security margin than SHA-256.",
        },
        {
          label: 'block2',
          value: 'SHA3-256(Z ‖ 0x00000002 ‖ SharedInfo)',
          description: '32 B output. Full block2 becomes K_mac (HMAC-SHA3-256).',
        },
        {
          label: 'SharedInfo',
          value: 'Hybrid: raw X25519 eph pub key (32 B) | Pure PQC: empty (0 B)',
          description:
            'Pure PQC mode omits SharedInfo because there is no ECDH ephemeral key. Nothing specifies this either way — it follows from there being no ephemeral EC key to bind in.',
        },
        {
          label: 'K_enc',
          value: 'block1 (32 B) → AES-256-CTR',
          description:
            'Profile C upgrades from AES-128 (Profiles A/B) to AES-256; its KEM, ML-KEM-768, is in NIST security category 3 (FIPS 203).',
        },
        {
          label: 'K_mac',
          value: 'block2 (32 B) → HMAC-SHA3-256, truncated to 8 B on-air',
          description:
            'Profile C uses HMAC-SHA3-256 instead of HMAC-SHA-256. Only the first 8 B of the tag are kept in the PSC1 sample envelope.',
        },
      ],
    },
    {
      id: 'encrypt_msin',
      title: '7. Encrypt MSIN (Encryption Point)',
      description:
        'This is the Encryption Point (AES-256-CTR). AES-CTR is length-preserving — the ciphertext has the same byte length as the plaintext MSIN, keeping the SUCI compact over the air interface.',
      code: `// SoftHSMv3 WASM: C_Encrypt (AES-256-CTR)
// Profile C here uses AES-256-CTR with zero IV (this project's choice; TS 33.501
// Annex C uses AES-128-CTR for Profiles A and B)
const ciphertext = hsm_aesEncrypt(
  hsmd, sessionHandle, hKenc, msinBcd, 'ctr', zeroIv
);`,
      output: `[USIM] Encrypting MSIN (AES-256)...\n[USIM] Ciphertext: 0x...`,
    },
    {
      id: 'compute_mac',
      title: '8. Compute MAC Tag (HMAC-SHA3)',
      description:
        'Compute HMAC-SHA3-256 with K_mac over the whole PSC1 message before the tag: the 15 B header, the ephemeral key (hybrid), the ML-KEM ciphertext and the encrypted MSIN. Then keep the first 8 B (64 bits). Covering the header and both public components means altering any of them is caught, which a MAC over the MSIN ciphertext alone would not do. PSC1 is a project sample format, not a standard.',
      code: `// SoftHSMv3 WASM: C_Sign (HMAC-SHA3-256) over header ‖ [ephPub] ‖ kemCt ‖ msinCt
const macTagFull = hsm_hmac(
  hsmd, sessionHandle, hKmac, psc1BeforeTag, 'SHA3-256'
);`,
      output: `[USIM] Computed PQC MAC Tag: 0x...`,
    },
    {
      id: 'visualize_suci',
      title: '9. Visual Inspection: SUPI vs PSC1 Envelope (PQC)',
      description:
        "Compare the SUPI with the much larger PSC1 envelope: 1,116 B pure or 1,148 B hybrid for a 9-digit MSIN. PSC1 is this project's own sample format, not a standard and not a TS 23.003 SUCI encoding; Profile A and B encodings are unchanged.",
      code: '# Visual Verification',
      output: '[Visualizing PQC Data Structures...]',
      explanationTable: [
        {
          label: 'SUPI',
          value: 'IMSI: 310260123456789 (MCC=310, MNC=260, MSIN=123456789)',
          description: 'Cleartext Identity. No dashes per 3GPP TS 23.003.',
        },
        {
          label: 'SUPI Hex',
          value: '333130323630313233343536373839',
          description: 'Raw Hexadecimal of IMSI digits.',
        },
        {
          label: 'ML-KEM Ciphertext',
          value: '0x... (1088 B)',
          description: 'Encapsulated Shared Key.',
        },
        {
          label: 'Encrypted MSIN',
          value: '0x...',
          description:
            'Encrypted MSIN (AES-256-CTR, zero IV). Length-preserving — same byte count as BCD-encoded MSIN.',
        },
        {
          label: 'PSC1 envelope',
          value:
            '"PSC1" ‖ mode ‖ MCC ‖ MNC ‖ routing ‖ key ID ‖ length ‖ [ephPub] ‖ kemCt ‖ msinCt ‖ tag',
          description:
            'Project sample format, not a standard. The 15 B header, the optional 32 B X25519 ephemeral key, the 1,088 B ML-KEM ciphertext, the encrypted MSIN and the 8 B MAC. The hybrid envelope carries the ephemeral key because the receiver needs it for ECDH.',
        },
        {
          label: 'Size',
          value: '1,116 B (pure) / 1,148 B (hybrid), 9-digit MSIN',
          description: 'Counted from the serialized bytes, not added up from selected fields.',
        },
      ],
    },
    {
      id: 'assemble_suci',
      title: '10. Assemble PSC1 Envelope (Profile C)',
      description:
        'Concatenate the header, the ephemeral key (hybrid), the KEM ciphertext, the encrypted MSIN and the 8 B MAC into one byte string. These bytes are all the network side receives. PSC1 is a project sample format, not a standard, and it does not use an assigned 3GPP protection-scheme identifier.',
      code: `const psc1 = concat(header, ephPub /* hybrid only */, kemCt, encMSIN, macTag);`,
      output: `[USIM] PSC1 envelope: 1,116 B (pure) / 1,148 B (hybrid)`,
    },
    {
      id: 'sidf_decryption',
      title: '11. Network SIDF: Decrypt PSC1 Envelope (Decryption Point)',
      description:
        'For Profile C, the SIDF parses the received PSC1 bytes, decapsulates the ML-KEM ciphertext with its own private key, derives the ECDH secret from the transmitted ephemeral key (hybrid), and verifies the MAC over the whole message before decrypting. It uses nothing the sender derived. Authenticate-then-decrypt follows the ECIES pattern TS 33.501 Annex C uses for Profiles A and B: the MAC MUST pass before decryption begins.',
      code: `// SoftHSMv3 WASM: Profile C SIDF — Hybrid Deconcealment

// 0. Parse ONLY the received PSC1 bytes: header, [ephPub], kemCiphertext, encMsin, tag
const { ephPub, kemCiphertext, encMsin, tag, macInput } = parsePsc1(receivedBytes)

// 1. ML-KEM-768 Decapsulation → Z_kem
// → C_DecapsulateKey(CKM_ML_KEM)
const zKemHandle = hsm_pqcDecap(M, hSession, hnPrivHandle, kemCiphertext, 'ML-KEM-768')
const zKemBytes = hsm_extractKeyValue(M, hSession, zKemHandle)

// 2. Hybrid only: X25519 ECDH(hn_ecc_priv, eph_pub) → Z_ecdh, then combine
// PKCS#11 v3.2: CKM_ECDH1_DERIVE (0x1050) is used for both X25519 and P-256.
// SoftHSMv3 routes to Montgomery DH because hnEccPrivHandle has CKA_KEY_TYPE=CKK_EC_MONTGOMERY.
// → C_DeriveKey(CKM_ECDH1_DERIVE) — X25519 path selected by key type
// ephPub comes from the received bytes, not from a sender handle
const zEcdhHandle = hsm_ecdhDerive(M, hSession, hnEccPrivHandle, ephPub)
const zEcdhBytes = hsm_extractKeyValue(M, hSession, zEcdhHandle)
const Z = hsm_digest(M, hSession, concat(zEcdhBytes, zKemBytes), CKM_SHA256)

// 3. ANSI X9.63-KDF (SHA3-256)
const kEnc = hsm_digest(M, hSession, concat(Z, 0x00000001, sharedInfo), CKM_SHA3_256)
const kMac = hsm_digest(M, hSession, concat(Z, 0x00000002, sharedInfo), CKM_SHA3_256)

// 4. Authenticate-then-decrypt: verify MAC BEFORE decryption
// The MAC covers every byte before the tag, not just the MSIN ciphertext
const macBytes = hsm_hmac(M, hSession, kMacHandle, macInput, CKM_SHA3_256_HMAC)
if (!timingSafeEqual(macBytes.slice(0, 8), tag)) throw new Error('MAC mismatch — envelope rejected by SIDF')

// 5. Decrypt MSIN only after MAC passes (AES-256-CTR, zero IV)
const msinBcd = hsm_aesDecrypt(M, hSession, kEncHandle, encMsin, zeroIv, 'ctr')
const supi = mcc + mnc + bcdDecode(msinBcd)`,
      output: `[SIDF] Decapsulating ML-KEM Secret...
[SIDF] Keys Derived.
[SIDF] SUPI Recovered: 310260123456789`,
    },
  ],

  AUTH_STEPS: [
    {
      id: 'retrieve_creds',
      title: '1. Load Independent Sample Credentials',
      description:
        'Load separate fixed home-network and subscriber credential copies for this fictional subscriber. These browser sample values are not read from an HSM, card or operator database.',
      code: "// Executed local browser sample activity\nawait sample.execute('retrieve_creds');",
      output: '',
    },
    {
      id: 'gen_rand',
      title: '2. Generate Pending Challenge',
      description:
        'Generate fresh browser RAND and retain the displayed home-network SQN for this challenge. The separate UE next-expected counter is not changed by vector generation.',
      code: "// Executed local browser sample activity\nawait sample.execute('gen_rand');",
      output: '',
    },
    {
      id: 'compute_milenage',
      title: '3. Compute Home-Network MILENAGE',
      description:
        'Calculate the home-network MAC-A, RES, CK, IK and AK using software AES-128. This prepares sender values; it does not establish that the subscriber accepted anything.',
      code: "// Executed local browser sample activity\nawait sample.execute('compute_milenage');",
      output: '',
    },
    {
      id: 'compute_autn',
      title: '4. Construct Sender AUTN',
      description:
        'Construct AUTN from concealed SQN, AMF and MAC-A. The editable received AUTN is a separate input to the UE check, so altered bytes are checked rather than silently replaced.',
      code: "// Executed local browser sample activity\nawait sample.execute('compute_autn');",
      output: '',
    },
    {
      id: 'derive_kausf',
      title: '5. Complete Home-Network Vector',
      description:
        'Derive KAUSF and XRES* using the configured SNN and RAND, then HXRES*. Inspect actual RAND, AUTN, KAUSF, XRES* and HXRES*; no KSEAF, KAMF or NAS security-mode operation is performed.',
      code: "// Executed local browser sample activity\nawait sample.execute('derive_kausf');",
      output: '',
    },
    {
      id: 'verify_ue',
      title: '6. Run Independent UE Checks',
      description:
        'The UE uses its own credential copy and received RAND/AUTN to recover SQN and recompute MAC-A. It checks MAC, AMF separation and the fictional exact-next-SQN rule. Only full local success releases its independently derived RES* and advances the UE counter.',
      code: "// Executed local browser sample activity\nawait sample.execute('verify_ue');",
      output: '',
    },
    {
      id: 'verify_seaf',
      title: '7. Check Received Response at SEAF',
      description:
        'Hash the actual received RES* with the challenge RAND and compare HRES* with home-network HXRES*. A match is the serving-network check only, not final home-network acceptance.',
      code: "// Executed local browser sample activity\nawait sample.execute('verify_seaf');",
      output: '',
    },
    {
      id: 'verify_ausf',
      title: '8. Check Response at AUSF',
      description:
        'Compare that same received RES* with pending XRES* after the UE and serving-network checks for this attempt have passed. Only an accepted local comparison consumes the pending challenge. A replay or changed response cannot reuse an earlier check.',
      code: "// Executed local browser sample activity\nawait sample.execute('verify_ausf');",
      output: '',
    },
  ],

  PROVISIONING_STEPS: [
    {
      id: 'gen_k',
      title: '1. Generate K (SIM Manufacturer)',
      description:
        'This sample generates a 128-bit K with the browser random generator. The production diagram illustrates protected key generation at a manufacturer; the Hub does not access a factory HSM or establish its entropy quality.',
      code: `// Executed browser sample — not a factory HSM operation
const K = crypto.getRandomValues(new Uint8Array(16));`,
      output: `[SAMPLE] Browser random-key calculation; no factory HSM operation.
[SAMPLE] Fictional subscriber identity used in the diagram.`,
    },
    {
      id: 'compute_opc_sim',
      title: '2. Compute OPc',
      description:
        "Compute a sample OPc from K and the Hub's example OP value. The illustrated personalization process uses OPc; this calculation does not write either value to a card.",
      code: `// Compute OPc per SIM
const OPc = AES_Encrypt(K, OP) XOR OP;`,
      output: `[SAMPLE] OPc calculation from the sample K and OP; no card write.`,
    },
    {
      id: 'personalize_sim',
      title: '3. Personalize USIM',
      description:
        'View an illustrative plan for writing subscriber keys and identity data to a USIM using its supported personalization interface. No card writing or protection check is executed here.',
      code: `// Production-process pseudocode — not executed
// Exact interfaces and protected storage depend on the card profile.
personalizeCard(sampleIdentity, K, OPc);`,
      output: `[WALKTHROUGH] Personalization process reviewed.
[NOT EXECUTED] No card write or protection test.`,
    },
    {
      id: 'encrypt_transport',
      title: '4. Encrypt a Sample Record',
      description:
        'Encrypt one fictional subscriber record with browser AES-128-GCM. A fresh 96-bit nonce and separate nonextractable local sample key protect this versioned teaching format. The encrypted envelope includes its authentication tag; it does not distribute the key or establish manufacturer identity.',
      code: `// Executed browser sample, not an operator transport standard.
// Keep sampleKey separately in memory; it is not part of envelope.
const encryptedRecord = await crypto.subtle.encrypt(
  { name: 'AES-GCM', iv, additionalData: formatHeader, tagLength: 128 },
  sampleKey, encodedSampleRecord
);
// envelope = { format, version, algorithm, ivHex, ciphertextHex }
// ciphertextHex contains encrypted record bytes followed by the tag.`,
      output: `[SAMPLE] Browser AES-128-GCM encryption of one fictional record.
[SAMPLE] Separate local key; no key-distribution or manufacturer-identity check.`,
    },
    {
      id: 'import_udm',
      title: '5. Authenticate and Inspect Sample Import',
      description:
        'Authenticate and decrypt the edited sample envelope with its matching local key. Validate the record, expected fictional IMSI and OPc relationship before accepting it in memory. Alter the ciphertext to test rejection, then restore it to retry. Production tools need supported formats, protected key handling, rejection logs and replay controls; this sample writes no card or subscriber database.',
      code: `// Executed local sample checks; publish only after every check passes.
validateEnvelope(envelope);
const record = await authenticateAndDecrypt(envelope, sampleKey);
validateRecord(record);
checkExpectedIMSI(record.imsi);
checkOPcFromK(record.k, record.opc);
acceptInMemory(record);
// No USIM write, database storage, replay or sender-identity check.`,
      output: `[SAMPLE] Authentication, decryption and record consistency checked.
[SAMPLE] Accepted record is inspectable in memory only.
[NOT EXECUTED] Card writing, subscriber database storage, key distribution or replay checks.`,
    },
  ],
}
