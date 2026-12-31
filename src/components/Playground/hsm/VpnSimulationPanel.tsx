// SPDX-License-Identifier: AGPL-3.0-only
import { vpnDerivationExample, vpnExchangeLabel } from './vpn/exchangeDescription'
import { rsaBitsFromChoice } from './vpn/rsaChoice'
/* eslint-disable security/detect-object-injection */
import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react'
import { GateReason } from '@/components/shared/GateReason'
import {
  Info,
  X,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  ShieldAlert,
  Cpu,
  CheckCircle,
  KeyRound,
  BookOpen,
  FlaskConical,
  Loader2,
} from 'lucide-react'
import { Link } from 'react-router'
import { useSyncedToolParam } from '../toolFrame/toolAddress'
import { ClosedSection, RoleButton, verbLabel } from '@/components/grammar'
import { useScrollToWhenOpen } from '@/hooks/useScrollToWhenOpen'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { VpnWireVisualization } from './VpnWireVisualization'
import { VpnPacketInspector } from './VpnPacketInspector'
import { VpnScorecard } from './VpnScorecard'
import { VpnRunProof } from './vpn/VpnRunProof'
import {
  authKeyLabel,
  compositeVariant,
  COMPOSITE_VARIANTS,
  parseAuthKeyLabel,
  SIGNATURE_BYTES,
} from './vpn/authKeys'
import {
  ESP_PROPOSAL,
  classicalGroupLabel,
  cnsaChecks,
  ikeProposal,
  type IkeSuite,
} from './vpn/ikeSuite'
import { ppkBytes, randomPpk } from './vpn/ppk'
import { VPN_PRESETS, type VpnPreset } from './vpn/presets'
import { VpnLearnSection } from './VpnLearnSection'
import { VpnComparisonPanel } from './VpnComparisonPanel'
import { GlossaryAutoWrap } from '@/components/PKILearning/common/GlossaryAutoWrap'

import { CKF_RW_SESSION, CKF_SERIAL_SESSION, CKU_USER } from '@/wasm/softhsm/constants'
import {
  getSoftHSMRustModule,
  hsm_generateRSAKeyPair,
  hsm_generateMLDSAKeyPair,
  hsm_extractKeyValue,
  hsm_signBytesMLDSA,
  hsm_initToken,
  hsm_openUserSession,
} from '@/wasm/softhsm'

import {
  IKE_V2_MODES,
  buildIkeV2Exchange,
  IKE_AUTH_SK_BYTES,
  KEM_PUBKEY_BYTES,
  KEM_CIPHERTEXT_BYTES,
  type KemSize,
  type IKEv2Mode,
  type IKEv2Message,
  type IKEv2Payload,
} from '@/components/PKILearning/common/protocolHandshakes/ikev2Constants'
import {
  strongSwanEngine,
  type StrongSwanLog,
  type StrongSwanState,
  type Pkcs11TraceEvent,
} from '@/wasm/strongswan/bridge'
import {
  TBSCertificate as X509TBS,
  AlgorithmIdentifier as X509AlgId,
  Name as X509Name,
  RelativeDistinguishedName as X509RDN,
  AttributeTypeAndValue as X509ATV,
  AttributeValue as X509AttrValue,
  Validity as X509Validity,
  SubjectPublicKeyInfo as X509SPKI,
  Extensions as X509Extensions,
  Extension as X509Extension,
  SubjectKeyIdentifier as X509SKI,
  id_ce_subjectKeyIdentifier,
} from '@peculiar/asn1-x509'
import { AsnSerializer, OctetString } from '@peculiar/asn1-schema'
import { useHsmContext } from './HsmContext'
import { openSSLService } from '@/services/crypto/OpenSSLService'
import { translateCryptoError } from '@/utils/cryptoErrorHint'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ChromiumGateBanner, useChromiumGate } from '@/components/shared/ChromiumGateBanner'
import { derCat, derTLV, derBitString, encodeRsaPublicKeyDER } from '../derCodec'
import { canonicalPositiveInteger } from '@/utils/derInteger'
import { SaveToOperationsPack } from '@/components/BusinessCenter/operationsPack/SaveToOperationsPack'
import {
  VPN_SIM_EXECUTION_NOTES,
  vpnSimRunMarkdown,
  type VpnSimRunInputs,
} from '@/services/opsArtifacts'
import { formatDateTime } from '@/lib/format'

export interface VpnSimulationPanelProps {
  initialMode?: IKEv2Mode
  /** Opens the panel with one exercise's options already chosen. */
  initialPreset?: VpnPreset
}

// ML-KEM parameter-set axis (FIPS 203), orthogonal to IKEv2Mode's classical/
// hybrid/pure-pqc axis. 768 is strongSwan-pkcs11's long-standing default;
// 512/1024 became real (not just standalone-verified) via the 2026-08-31
// strongswan-pkcs11 fix — see kem_parameter_set() in pqctoday-hsm's
// pkcs11_kem.c and this panel's buildKemOverrideProposal.
const KEM_NIST_LEVEL: Record<KemSize, string> = { 512: 'Level 1', 768: 'Level 3', 1024: 'Level 5' }

type SoftHSMWasmModule = NonNullable<
  ReturnType<typeof getSoftHSMRustModule> extends Promise<infer T> ? T : never
>

// DER (ASN.1) encoders are shared from ../derCodec (see derCat/derTLV/etc. imports).

/** SHA256withRSA AlgorithmIdentifier DER (fixed bytes) */
const SHA256_RSA_ALG_DER = new Uint8Array([
  0x30, 0x0d, 0x06, 0x09, 0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x0b, 0x05, 0x00,
])

// ── ML-DSA AlgorithmIdentifier DER (NIST OIDs 2.16.840.1.101.3.4.3.{17,18,19})
// draft-ietf-lamps-dilithium-certificates: NO parameters (absent, not NULL).
// Shape: SEQUENCE { OID (9-byte content ending in the variant tag byte) }
const ML_DSA_ALG_DER_FOR_VARIANT: Record<44 | 65 | 87, Uint8Array> = {
  44: new Uint8Array([
    0x30, 0x0b, 0x06, 0x09, 0x60, 0x86, 0x48, 0x01, 0x65, 0x03, 0x04, 0x03, 0x11,
  ]),
  65: new Uint8Array([
    0x30, 0x0b, 0x06, 0x09, 0x60, 0x86, 0x48, 0x01, 0x65, 0x03, 0x04, 0x03, 0x12,
  ]),
  87: new Uint8Array([
    0x30, 0x0b, 0x06, 0x09, 0x60, 0x86, 0x48, 0x01, 0x65, 0x03, 0x04, 0x03, 0x13,
  ]),
}
const ML_DSA_OID_FOR_VARIANT: Record<44 | 65 | 87, string> = {
  44: '2.16.840.1.101.3.4.3.17',
  65: '2.16.840.1.101.3.4.3.18',
  87: '2.16.840.1.101.3.4.3.19',
}

// ── SLH-DSA (FIPS 205) SHA2 small variants: OID 2.16.840.1.101.3.4.3.{20,22,24}, parameters absent.
type SlhBits = 128 | 192 | 256
const SLH_DSA_OID: Record<SlhBits, string> = {
  128: '2.16.840.1.101.3.4.3.20',
  192: '2.16.840.1.101.3.4.3.22',
  256: '2.16.840.1.101.3.4.3.24',
}
const SLH_DSA_ALG_DER: Record<SlhBits, Uint8Array> = {
  128: new Uint8Array([
    0x30, 0x0b, 0x06, 0x09, 0x60, 0x86, 0x48, 0x01, 0x65, 0x03, 0x04, 0x03, 0x14,
  ]),
  192: new Uint8Array([
    0x30, 0x0b, 0x06, 0x09, 0x60, 0x86, 0x48, 0x01, 0x65, 0x03, 0x04, 0x03, 0x16,
  ]),
  256: new Uint8Array([
    0x30, 0x0b, 0x06, 0x09, 0x60, 0x86, 0x48, 0x01, 0x65, 0x03, 0x04, 0x03, 0x18,
  ]),
}

// ── softhsmv3 RSA public key extraction via C_GetAttributeValue ───────────────
function hsmExtractRsaPublicKey(
  M: SoftHSMWasmModule,
  hSession: number,
  hPubKey: number
): { n: Uint8Array; e: Uint8Array } {
  const CKA_MODULUS = 0x00000120
  const CKA_PUBLIC_EXPONENT = 0x00000122
  // CK_ATTRIBUTE = { CK_ULONG type, CK_VOID_PTR pValue, CK_ULONG ulValueLen } = 12 bytes (wasm32)
  const tpl = M._malloc(24) // 2 attributes
  M.setValue(tpl + 0, CKA_MODULUS, 'i32')
  M.setValue(tpl + 4, 0, 'i32') // pValue = NULL → get length
  M.setValue(tpl + 8, 0, 'i32')
  M.setValue(tpl + 12, CKA_PUBLIC_EXPONENT, 'i32')
  M.setValue(tpl + 16, 0, 'i32')
  M.setValue(tpl + 20, 0, 'i32')
  M._C_GetAttributeValue(hSession, hPubKey, tpl, 2)
  const nLen = M.getValue(tpl + 8, 'i32') >>> 0
  const eLen = M.getValue(tpl + 20, 'i32') >>> 0
  const nBuf = M._malloc(nLen)
  const eBuf = M._malloc(eLen)
  M.setValue(tpl + 4, nBuf, 'i32')
  M.setValue(tpl + 8, nLen, 'i32')
  M.setValue(tpl + 16, eBuf, 'i32')
  M.setValue(tpl + 20, eLen, 'i32')
  M._C_GetAttributeValue(hSession, hPubKey, tpl, 2)
  const n = new Uint8Array(M.HEAPU8.buffer, nBuf, nLen).slice()
  const e = new Uint8Array(M.HEAPU8.buffer, eBuf, eLen).slice()
  M._free(tpl)
  M._free(nBuf)
  M._free(eBuf)
  return { n, e }
}

// ── softhsmv3 signing via CKM_SHA256_RSA_PKCS ─────────────────────────────────
function hsmSign(
  M: SoftHSMWasmModule,
  hSession: number,
  hPrivKey: number,
  data: Uint8Array
): Uint8Array {
  const CKM_SHA256_RSA_PKCS = 0x00000040
  const mechPtr = M._malloc(12)
  M.setValue(mechPtr, CKM_SHA256_RSA_PKCS, 'i32')
  M.setValue(mechPtr + 4, 0, 'i32')
  M.setValue(mechPtr + 8, 0, 'i32')
  const rvInit = M._C_SignInit(hSession, mechPtr, hPrivKey) >>> 0
  M._free(mechPtr)
  if (rvInit !== 0) throw new Error(`C_SignInit rv=0x${rvInit.toString(16)}`)
  const dataPtr = M._malloc(data.length)
  M.HEAPU8.set(data, dataPtr)
  const sigLenPtr = M._malloc(4)
  // First call: NULL output to obtain signature length
  M.setValue(sigLenPtr, 0, 'i32')
  M._C_Sign(hSession, dataPtr, data.length, 0, sigLenPtr)
  const sigLen = M.getValue(sigLenPtr, 'i32') >>> 0
  const sigPtr = M._malloc(sigLen)
  M.setValue(sigLenPtr, sigLen, 'i32')
  const rvSign = M._C_Sign(hSession, dataPtr, data.length, sigPtr, sigLenPtr) >>> 0
  const sig = new Uint8Array(M.HEAPU8.buffer, sigPtr, M.getValue(sigLenPtr, 'i32') >>> 0).slice()
  M._free(dataPtr)
  M._free(sigLenPtr)
  M._free(sigPtr)
  if (rvSign !== 0) throw new Error(`C_Sign rv=0x${rvSign.toString(16)}`)
  return sig
}

// ── PKCS#11 v3.2 §5.19.6 — KEM shared secret key template ────────────────────
// Minimal 2-attr template proven to work with softhsmv3 C_EncapsulateKey/C_DecapsulateKey.
// softhsmv3 builds its own base attrs (CKA_CLASS, CKA_TOKEN, CKA_PRIVATE, CKA_KEY_TYPE)
// internally — caller only needs to supply attrs that differ from defaults:
//   CKA_VALUE_LEN = 32  (required by ck3 for OBJECT_OP_GENERATE; FIPS 203's shared
//                        secret K is 32 bytes for ALL of ML-KEM-512/768/1024 — only
//                        the public key / ciphertext sizes vary by parameter set)
//   CKA_EXTRACTABLE = TRUE  (default is FALSE; must be explicit to allow C_GetAttributeValue)
function buildKemSecretKeyTmpl(M: SoftHSMWasmModule): {
  tpl: number
  count: number
  free: () => void
} {
  const pValLen = M._malloc(4)
  M.setValue(pValLen, 32, 'i32') // 32-byte shared secret (fixed size for every ML-KEM variant)
  const pTrue = M._malloc(1)
  M.setValue(pTrue, 1, 'i8') // CK_TRUE

  const tpl = M._malloc(2 * 12) // 2 × CK_ATTRIBUTE { CK_ULONG type, CK_VOID_PTR pValue, CK_ULONG ulValueLen }
  // [0] CKA_VALUE_LEN = 32
  M.setValue(tpl + 0, 0x161, 'i32')
  M.setValue(tpl + 4, pValLen, 'i32')
  M.setValue(tpl + 8, 4, 'i32')
  // [1] CKA_EXTRACTABLE = TRUE
  M.setValue(tpl + 12, 0x162, 'i32')
  M.setValue(tpl + 16, pTrue, 'i32')
  M.setValue(tpl + 20, 1, 'i32')

  return {
    tpl,
    count: 2,
    free() {
      M._free(pValLen)
      M._free(pTrue)
      M._free(tpl)
    },
  }
}

// ── Build a self-signed X.509 certificate entirely on softhsmv3 ───────────────
// Key pair is generated on the HSM; the private key never leaves it.
// @peculiar/asn1-x509 handles TBSCertificate DER encoding.
// softhsmv3 C_Sign (CKM_SHA256_RSA_PKCS) produces the signature.
// Certificate DER is assembled manually to avoid re-serialisation divergence.
function buildRsaTbsCertificate(
  n: Uint8Array,
  e: Uint8Array,
  cn: string,
  org: string,
  keyId?: Uint8Array
): Uint8Array {
  const rsaPubKeyDer = encodeRsaPublicKeyDER(n, e) // RSAPublicKey DER

  // 2. Build SubjectPublicKeyInfo via @peculiar/asn1-x509
  const spki = new X509SPKI({
    algorithm: new X509AlgId({ algorithm: '1.2.840.113549.1.1.1' }), // id-rsaEncryption
    subjectPublicKey: rsaPubKeyDer.buffer.slice(
      rsaPubKeyDer.byteOffset,
      rsaPubKeyDer.byteOffset + rsaPubKeyDer.byteLength
    ) as ArrayBuffer,
  })

  // 3. Build Name (CN + O)
  const buildName = (commonName: string, organization: string) =>
    new X509Name([
      new X509RDN([
        new X509ATV({ type: '2.5.4.3', value: new X509AttrValue({ utf8String: commonName }) }),
      ]),
      new X509RDN([
        new X509ATV({
          type: '2.5.4.10',
          value: new X509AttrValue({ utf8String: organization }),
        }),
      ]),
    ])

  // 4. Random serial (8 bytes, high bit clear → positive integer)
  // Canonicalized, not just sign-masked — see src/utils/derInteger.ts:
  // a bare `bytes[0] &= 0x7f` stops the value from NEEDING a sign-pad but
  // misses the mirror case (a redundant leading zero), which is itself
  // non-canonical DER and can fail a stricter downstream parser.
  const serial = canonicalPositiveInteger(crypto.getRandomValues(new Uint8Array(8)))

  const now = new Date()
  const expiry = new Date(now.getTime() + 10 * 365.25 * 24 * 3600 * 1000)
  const sigAlgId = new X509AlgId({ algorithm: '1.2.840.113549.1.1.11' }) // sha256WithRSAEncryption

  // 5. SubjectKeyIdentifier extension — matches CKA_ID on key objects so strongSwan's
  //    pkcs11 plugin locates the private key via C_FindObjects({CKA_ID=ski}).
  let extensions: X509Extensions | undefined
  if (keyId && keyId.length === 20) {
    const skiValue = new X509SKI(new Uint8Array(keyId).buffer as ArrayBuffer)
    const skiDer = AsnSerializer.serialize(skiValue)
    const ext = new X509Extension()
    ext.extnID = id_ce_subjectKeyIdentifier
    ext.critical = false
    ext.extnValue = new OctetString(skiDer)
    extensions = new X509Extensions([ext])
  }

  // 6. Build TBSCertificate and serialize to DER (this is what we sign)
  const tbs = new X509TBS({
    version: 2, // v3
    serialNumber: serial.buffer as ArrayBuffer,
    signature: sigAlgId,
    issuer: buildName(cn, org),
    validity: new X509Validity({ notBefore: now, notAfter: expiry }),
    subject: buildName(cn, org),
    subjectPublicKeyInfo: spki,
    extensions,
  })
  const tbsDer = new Uint8Array(AsnSerializer.serialize(tbs))
  return tbsDer
}

// Certificate ::= SEQUENCE { tbsCertificate, signatureAlgorithm, signatureValue }
// Assembled by hand so the signed TBS bytes are not re-serialised.
function assembleRsaCertificatePem(tbsDer: Uint8Array, signature: Uint8Array): string {
  const certDer = derTLV(0x30, derCat(tbsDer, SHA256_RSA_ALG_DER, derBitString(signature)))
  const b64 = btoa(String.fromCharCode(...certDer))
  const lines = b64.match(/.{1,64}/g) ?? []
  return `-----BEGIN CERTIFICATE-----\n${lines.join('\n')}\n-----END CERTIFICATE-----\n`
}

function buildHsmSelfSignedCert(
  M: SoftHSMWasmModule,
  hSession: number,
  hPubKey: number,
  hPrivKey: number,
  cn: string,
  org: string,
  keyId?: Uint8Array
): string {
  const { n, e } = hsmExtractRsaPublicKey(M, hSession, hPubKey)
  const tbsDer = buildRsaTbsCertificate(n, e, cn, org, keyId)
  // Signed by the softhsmv3 private key, which is never exported
  return assembleRsaCertificatePem(tbsDer, hsmSign(M, hSession, hPrivKey, tbsDer))
}

// ── Build a self-signed X.509 certificate with ML-DSA signature ───────────────
// Mirrors buildHsmSelfSignedCert but uses ML-DSA (FIPS 204 pure, no pre-hash).
// Public key is raw ML-DSA bytes (1312 / 1952 / 2592 B for 44/65/87) wrapped as
// the SPKI subjectPublicKey BIT STRING directly — unlike RSA there's no inner
// RSAPublicKey SEQUENCE.
// AlgorithmIdentifier for ML-DSA has NO parameters per RFC 9881.
// @peculiar/asn1-x509's X509AlgId omits the parameters
// field when undefined, so passing only { algorithm } produces the correct DER.
function buildHsmMlDsaSelfSignedCert(
  M: SoftHSMWasmModule,
  hSession: number,
  hPubKey: number,
  hPrivKey: number,
  variant: 44 | 65 | 87,
  cn: string,
  org: string,
  keyId?: Uint8Array
): string {
  // 1. Extract raw ML-DSA public key bytes from softhsmv3
  const pubKeyBytes = hsm_extractKeyValue(M, hSession, hPubKey)
  // Copy to a plain ArrayBuffer (hsm_extractKeyValue may return a slice backed
  // by SharedArrayBuffer; peculiar's BIT STRING field wants ArrayBuffer)
  const pubKeyCopy = new Uint8Array(pubKeyBytes.length)
  pubKeyCopy.set(pubKeyBytes)

  // 2. AlgorithmIdentifier for ML-DSA (no parameters — peculiar omits when undefined)
  const sigAlgId = new X509AlgId({ algorithm: ML_DSA_OID_FOR_VARIANT[variant] })

  // 3. SubjectPublicKeyInfo
  const spki = new X509SPKI({
    algorithm: sigAlgId,
    subjectPublicKey: pubKeyCopy.buffer,
  })

  // 4. Name builder
  const buildName = (commonName: string, organization: string) =>
    new X509Name([
      new X509RDN([
        new X509ATV({ type: '2.5.4.3', value: new X509AttrValue({ utf8String: commonName }) }),
      ]),
      new X509RDN([
        new X509ATV({
          type: '2.5.4.10',
          value: new X509AttrValue({ utf8String: organization }),
        }),
      ]),
    ])

  // 5. Random serial (8 bytes, high bit clear → positive integer)
  // Canonicalized, not just sign-masked — see src/utils/derInteger.ts:
  // a bare `bytes[0] &= 0x7f` stops the value from NEEDING a sign-pad but
  // misses the mirror case (a redundant leading zero), which is itself
  // non-canonical DER and can fail a stricter downstream parser.
  const serial = canonicalPositiveInteger(crypto.getRandomValues(new Uint8Array(8)))

  const now = new Date()
  const expiry = new Date(now.getTime() + 10 * 365.25 * 24 * 3600 * 1000)

  // 6. SubjectKeyIdentifier extension — must match CKA_ID embedded at keygen time so
  //    strongSwan's pkcs11 plugin can locate the private key via C_FindObjects({CKA_ID=ski}).
  //    keyId is set at keygen time rather than stamped post-hoc — simpler, and it
  //    keeps the ID present for the whole life of the object. RFC 5280 §4.2.1.2
  //    method 2 (arbitrary 20-byte ID) — not SHA-1 of the pubkey.
  let extensions: X509Extensions | undefined
  if (keyId && keyId.length === 20) {
    const skiValue = new X509SKI(new Uint8Array(keyId).buffer as ArrayBuffer)
    const skiDer = AsnSerializer.serialize(skiValue)
    const ext = new X509Extension()
    ext.extnID = id_ce_subjectKeyIdentifier
    ext.critical = false
    ext.extnValue = new OctetString(skiDer)
    extensions = new X509Extensions([ext])
  }

  // 7. TBSCertificate
  const tbs = new X509TBS({
    version: 2, // v3
    serialNumber: serial.buffer as ArrayBuffer,
    signature: sigAlgId,
    issuer: buildName(cn, org),
    validity: new X509Validity({ notBefore: now, notAfter: expiry }),
    subject: buildName(cn, org),
    subjectPublicKeyInfo: spki,
    extensions,
  })
  const tbsDer = new Uint8Array(AsnSerializer.serialize(tbs))

  // 7. Sign TBSCertificate bytes with ML-DSA via softhsmv3 (PKCS#11 v3.2 pure ML-DSA)
  const signature = hsm_signBytesMLDSA(M, hSession, hPrivKey, tbsDer)

  // 8. Assemble Certificate DER manually: SEQUENCE { tbsCertificate, signatureAlgorithm, signatureValue }
  const algDer = ML_DSA_ALG_DER_FOR_VARIANT[variant]
  const certDer = derTLV(0x30, derCat(tbsDer, algDer, derBitString(signature)))

  // 9. PEM encode
  const b64 = btoa(String.fromCharCode(...certDer))
  const lines = b64.match(/.{1,64}/g) ?? []
  return `-----BEGIN CERTIFICATE-----\n${lines.join('\n')}\n-----END CERTIFICATE-----\n`
}

/**
 * VPN-sim variant: cert builder where pubKeyBytes are pre-extracted and the
 * TBS signature is produced via an external (async) callback. Used for
 * dual-mode provisioning where ML-DSA keys live in the worker softhsm — the
 * panel can't call C_Sign directly there, so it builds the TBS locally and
 * delegates signing back to the worker via engine.pkcs11(...).
 */
async function buildMlDsaSelfSignedCertAsync(
  pubKeyBytes: Uint8Array,
  variant: 44 | 65 | 87 | { oid: string; der: Uint8Array },
  cn: string,
  org: string,
  signFn: (tbsDer: Uint8Array) => Promise<Uint8Array>,
  keyId?: Uint8Array
): Promise<string> {
  const pubKeyCopy = new Uint8Array(pubKeyBytes.length)
  pubKeyCopy.set(pubKeyBytes)

  const sigAlgId = new X509AlgId({
    algorithm: typeof variant === 'object' ? variant.oid : ML_DSA_OID_FOR_VARIANT[variant],
  })
  const spki = new X509SPKI({ algorithm: sigAlgId, subjectPublicKey: pubKeyCopy.buffer })

  const buildName = (commonName: string, organization: string) =>
    new X509Name([
      new X509RDN([
        new X509ATV({ type: '2.5.4.3', value: new X509AttrValue({ utf8String: commonName }) }),
      ]),
      new X509RDN([
        new X509ATV({
          type: '2.5.4.10',
          value: new X509AttrValue({ utf8String: organization }),
        }),
      ]),
    ])

  // Canonicalized, not just sign-masked — see src/utils/derInteger.ts:
  // a bare `bytes[0] &= 0x7f` stops the value from NEEDING a sign-pad but
  // misses the mirror case (a redundant leading zero), which is itself
  // non-canonical DER and can fail a stricter downstream parser.
  const serial = canonicalPositiveInteger(crypto.getRandomValues(new Uint8Array(8)))
  const now = new Date()
  const expiry = new Date(now.getTime() + 10 * 365.25 * 24 * 3600 * 1000)

  let extensions: X509Extensions | undefined
  if (keyId && keyId.length === 20) {
    const skiValue = new X509SKI(new Uint8Array(keyId).buffer as ArrayBuffer)
    const skiDer = AsnSerializer.serialize(skiValue)
    const ext = new X509Extension()
    ext.extnID = id_ce_subjectKeyIdentifier
    ext.critical = false
    ext.extnValue = new OctetString(skiDer)
    extensions = new X509Extensions([ext])
  }

  const tbs = new X509TBS({
    version: 2,
    serialNumber: serial.buffer as ArrayBuffer,
    signature: sigAlgId,
    issuer: buildName(cn, org),
    validity: new X509Validity({ notBefore: now, notAfter: expiry }),
    subject: buildName(cn, org),
    subjectPublicKeyInfo: spki,
    extensions,
  })
  const tbsDer = new Uint8Array(AsnSerializer.serialize(tbs))

  const signature = await signFn(tbsDer)

  const algDer = typeof variant === 'object' ? variant.der : ML_DSA_ALG_DER_FOR_VARIANT[variant]
  const certDer = derTLV(0x30, derCat(tbsDer, algDer, derBitString(signature)))
  const b64 = btoa(String.fromCharCode(...certDer))
  const lines = b64.match(/.{1,64}/g) ?? []
  return `-----BEGIN CERTIFICATE-----\n${lines.join('\n')}\n-----END CERTIFICATE-----\n`
}

const PayloadCard: React.FC<{
  payload: IKEv2Payload
  index: number
  highlighted: boolean
  isFragmented?: boolean
}> = ({ payload, highlighted, isFragmented }) => (
  <div
    className={`rounded-lg p-2 border text-xs transition-all duration-300 ${
      highlighted
        ? isFragmented
          ? 'bg-destructive/10 border-destructive/40'
          : 'bg-primary/10 border-primary/40'
        : 'bg-muted/50 border-border'
    }`}
  >
    <div className="flex items-center justify-between mb-1">
      <span className={`font-bold ${isFragmented ? 'text-destructive' : 'text-foreground'}`}>
        {payload.abbreviation}
      </span>
      <span className="text-muted-foreground">{payload.sizeBytes} B</span>
    </div>
    <p className="text-muted-foreground type-small">{payload.description}</p>
    {isFragmented && (
      <div className="text-destructive type-small mt-1 font-bold flex items-center gap-1">
        <ShieldAlert size={10} /> Packet dropped (Exceeds MTU)
      </div>
    )}
  </div>
)

// ── C6: IKE phase annotation for charon.log entries ───────────────────────────
type IkePhase = 'SETUP' | 'IKE_SA_INIT' | 'IKE_INTERMEDIATE' | 'IKE_AUTH'

function getIkePhase(text: string, mode: IKEv2Mode): IkePhase | null {
  if (/C_Initialize|C_OpenSession|C_Login|C_GetSlotList|C_GetSlotInfo/.test(text)) return 'SETUP'
  // ML-KEM key generation, encapsulation and decapsulation belong to whichever
  // exchange carries the ML-KEM KE payload: IKE_SA_INIT in pure-pqc mode, the
  // Additional KE 1 round in IKE_INTERMEDIATE in hybrid mode (draft Appendix A).
  const mlkemPhase: IkePhase = mode === 'hybrid' ? 'IKE_INTERMEDIATE' : 'IKE_SA_INIT'
  if (/EncapsulateKey|DecapsulateKey/.test(text)) return mlkemPhase
  if (/C_GenerateKeyPair/.test(text) && /ML_KEM/.test(text)) return mlkemPhase
  if (/C_GenerateKeyPair|C_GenerateKey/.test(text)) return 'IKE_SA_INIT'
  if (/C_Sign|C_Verify|C_Find|CERT/.test(text)) return 'IKE_AUTH'
  return null
}

const IKE_PHASE_CLASS: Record<IkePhase, string> = {
  SETUP: 'bg-muted text-muted-foreground',
  IKE_SA_INIT: 'bg-primary/20 text-primary',
  IKE_INTERMEDIATE: 'bg-secondary/20 text-secondary',
  IKE_AUTH: 'bg-accent/20 text-foreground',
}

const IKEV2_MODE_IDS = ['classical', 'hybrid', 'pure-pqc'] as const satisfies readonly IKEv2Mode[]
const LENS_IDS = ['form', 'config'] as const

/** Library entries for what this workshop runs; `ref` is the Library reference id. */
export const VPN_STANDARDS = [
  { ref: 'IETF RFC 7296', label: 'RFC 7296 (IKEv2)' },
  { ref: 'RFC-9242', label: 'RFC 9242 (IKE_INTERMEDIATE)' },
  { ref: 'RFC 9370', label: 'RFC 9370 (Multiple KE)' },
  { ref: 'RFC-7383', label: 'RFC 7383 (Fragmentation)' },
  { ref: 'RFC-7427', label: 'RFC 7427 (Digital Signature method)' },
  { ref: 'RFC 8784', label: 'RFC 8784 (PPK)' },
  { ref: 'RFC 9867', label: 'RFC 9867 (PPK in IKE_INTERMEDIATE)' },
  { ref: 'draft-ietf-ipsecme-ikev2-mlkem-09', label: 'draft-ietf-ipsecme-ikev2-mlkem' },
  { ref: 'draft-ietf-ipsecme-ikev2-pqc-auth-12', label: 'draft-ietf-ipsecme-ikev2-pqc-auth' },
  { ref: 'draft-ietf-ipsecme-pq-hybrid-auth', label: 'draft-ietf-ipsecme-pq-hybrid-auth' },
  {
    ref: 'draft-ietf-ipsecme-ikev2-downgrade-prevention',
    label: 'draft-ietf-ipsecme-ikev2-downgrade-prevention',
  },
  { ref: 'draft-guthrie-cnsa2-ipsec-profile-06', label: 'draft-guthrie-cnsa2-ipsec-profile' },
  { ref: 'FIPS 203', label: 'FIPS 203 (ML-KEM)' },
  { ref: 'FIPS 204', label: 'FIPS 204 (ML-DSA)' },
  { ref: 'FIPS 205', label: 'FIPS 205 (SLH-DSA)' },
  { ref: 'RFC 9881', label: 'RFC 9881 (ML-DSA in X.509)' },
  {
    ref: 'RFC-10073-Composite-ML-DSA-for-Use-in-X-509-Public-Key-Infra',
    label: 'RFC 10073 (composite ML-DSA in X.509)',
  },
]

export const VpnSimulationPanel: React.FC<VpnSimulationPanelProps> = ({
  initialMode,
  initialPreset,
}) => {
  const {
    moduleRef,
    hSessionRef,
    addHsmLog,
    addHsmKey,
    registerKey,
    hsmKeys,
    forgetSession,
    forgetSlot,
  } = useHsmContext()
  const hsmKeysRef = React.useRef(hsmKeys)
  React.useEffect(() => {
    hsmKeysRef.current = hsmKeys
  }, [hsmKeys])
  const browserSupport = useChromiumGate()
  const vpnModeParam = new URLSearchParams(window.location.search).get('vpnMode')
  const [selectedMode, setSelectedMode] = useSyncedToolParam<IKEv2Mode>(
    'alg',
    IKEV2_MODE_IDS,
    'classical',
    {
      start:
        vpnModeParam === 'classical' || vpnModeParam === 'hybrid' || vpnModeParam === 'pure-pqc'
          ? vpnModeParam
          : initialMode,
    }
  )
  // The Form or Config view is in the address too (?tab=config; Form, the first, leaves it).
  const [lens, setLens] = useSyncedToolParam<'form' | 'config'>('tab', LENS_IDS, 'form')
  const selectedModeRef = React.useRef<IKEv2Mode>(selectedMode)
  React.useEffect(() => {
    selectedModeRef.current = selectedMode
  }, [selectedMode])
  // Real, user-facing ML-KEM parameter-set selector — orthogonal to selectedMode's
  // classical/hybrid/pure-pqc axis. Only meaningful for hybrid/pure-pqc (classical
  // uses no KEM at all). Threaded through to the WASM daemon via the same
  // kemOverride/WASM_IKE_PROPOSAL mechanism verified for real negotiated sessions
  // tonight (2026-08-31) — see buildKemOverrideProposal below and bridge.ts's
  // kemOverride doc. Reads/writes ?vpnKemSize= for parity with vpnMode's URL param.
  const [kemSize, setKemSize] = useState<KemSize>(() => {
    const p = new URLSearchParams(window.location.search).get('vpnKemSize')
    if (p === '512' || p === '1024') return Number(p) as KemSize
    return 768
  })
  const kemSizeRef = React.useRef<KemSize>(kemSize)
  React.useEffect(() => {
    kemSizeRef.current = kemSize
  }, [kemSize])
  // The algorithms around ML-KEM: the workshop default, or the CNSA 2.0 profile's.
  const [ikeSuite, setIkeSuite] = useState<IkeSuite>('default')
  const [currentStep, setCurrentStep] = useState(0)
  const [showInstructions, setShowInstructions] = useState(true)
  const [mtu, setMtu] = useState<number>(1500)
  const [allowFragmentation, setAllowFragmentation] = useState<boolean>(true)
  const [ssState, setSsState] = useState<StrongSwanState>('UNINITIALIZED')
  // Failure message from the engine when it enters ERROR (worker crash, failed
  // download, or the LOADING time limit), shown next to the Retry button.
  const [ssErrorMsg, setSsErrorMsg] = useState<string | null>(null)
  // Live elapsed-time counter shown while the strongSwan WASM is loading, so a
  // slow first-load compile (budgeted up to ~2 min) reads as "working N s"
  // rather than an indistinguishable hang. UNINITIALIZED is the idle state
  // (no workers exist until Generate Certs / Start Daemon), so no timer there.
  const [loadElapsedSec, setLoadElapsedSec] = useState(0)
  const loadStartRef = useRef<number | null>(null)
  useEffect(() => {
    const isBooting = ssState === 'LOADING'
    if (!isBooting) {
      loadStartRef.current = null
      setLoadElapsedSec(0)
      return
    }
    if (loadStartRef.current == null) loadStartRef.current = Date.now()
    const id = setInterval(() => {
      if (loadStartRef.current != null) {
        setLoadElapsedSec(Math.floor((Date.now() - loadStartRef.current) / 1000))
      }
    }, 1000)
    return () => clearInterval(id)
  }, [ssState])
  const [charonFailed, setCharonFailed] = useState(false)
  const [childSaRoles, setChildSaRoles] = useState<ReadonlySet<'initiator' | 'responder'>>(
    () => new Set()
  )
  const [proposalRejected, setProposalRejected] = useState(false)
  const [responderKemSize, setResponderKemSize] = useState<KemSize | null>(null)
  const [sabError, setSabError] = useState<string | null>(null)
  // RAW escape hatch (2026-08-31) — lets an e2e/manual test request an exact,
  // arbitrary IKE proposal string (e.g. a mixed-size hybrid like
  // "aes256-sha256-mlkem768-ke1_mlkem512" that the kemSize selector below
  // can't express) by bypassing the selector entirely. When unset (the normal
  // path, including the real ML-KEM Size UI control), buildKemOverrideProposal
  // derives the same kind of override string from selectedMode + kemSize. Both
  // paths land on the identical kemOverride/WASM_IKE_PROPOSAL mechanism — see
  // bridge.ts's kemOverride doc and wasm_backend.c's WASM_IKE_PROPOSAL.
  const vpnKemProposalOverride = React.useMemo(
    () => new URLSearchParams(window.location.search).get('vpnKemProposal') || undefined,
    []
  )

  // Real proposal-string builder for the ML-KEM Size UI control. Mirrors
  // wasm_backend.c's fixed proposal_ike_pqc/proposal_ike_hybrid strings
  // (verbatim for kemSize=768) but substitutes the selected FIPS 203 size —
  // exercising the same kemOverride/WASM_IKE_PROPOSAL path tonight's
  // ML-KEM-512/1024 verification used, just driven by UI state instead of a
  // raw URL param. Classical mode has no KEM, so no override applies.
  const buildKemOverrideProposal = useCallback(
    (mode: IKEv2Mode, size: KemSize): string | undefined =>
      // Hybrid follows draft-ietf-ipsecme-ikev2-mlkem Appendix A: the classical
      // group in IKE_SA_INIT, ML-KEM as Additional KE 1 in the encrypted
      // IKE_INTERMEDIATE, where RFC 7383 fragmentation applies.
      mode === 'classical' ? undefined : ikeProposal(mode, size, ikeSuite),
    [ikeSuite]
  )
  // Effective override for the CURRENT selection — the raw URL param (if any)
  // wins for e2e flexibility; otherwise the real selector drives it.
  const kemOverrideProposal =
    vpnKemProposalOverride ?? buildKemOverrideProposal(selectedMode, kemSize)
  const [showQkdNote, setShowQkdNote] = useState(false)
  const [logCopied, setLogCopied] = useState(false)
  const [ssLogs, setSsLogs] = useState<StrongSwanLog[]>([])
  const [kemSecrets, setKemSecrets] = useState<{
    responder?: { hex: string; kcv: string }
    initiator?: { hex: string; kcv: string }
  }>({})

  // URL-driven autostart for e2e: ?vpnAutostart=1
  const autostartRef = React.useRef(
    new URLSearchParams(window.location.search).get('vpnAutostart') === '1'
  )
  // URL-driven cert autostart for e2e: ?vpnCertAutostart=1 (dual auth only)
  const certAutostartRef = React.useRef(
    new URLSearchParams(window.location.search).get('vpnCertAutostart') === '1'
  )

  const serverSessionRef = React.useRef(0)
  const vpnSlotsRef = React.useRef<{ init: number; resp: number }>({ init: 0, resp: 1 })

  // Guards VPN-specific slot init — separate from moduleRef since other panels share that ref.
  const vpnRpcInitRef = React.useRef(false)
  // Set to true when generateCertsViaWorker has spawned workers, provisioned
  // ML-DSA keys + certs in the worker softhsm, and written cert PEMs to FS.
  // Start Daemon then skips engine.init and goes straight to engine.start().
  const dualWorkerReadyRef = React.useRef(false)

  // VPN RPC state: session mapping + per-call sign/verify context
  const vpnStateRef = React.useRef<{
    sessions: Map<number, number> // logical slotId per softhsmv3 session handle
    signMechType: number
    signHKey: number
    verifyMechType: number
    verifyHKey: number
  }>({
    sessions: new Map(),
    signMechType: 0,
    signHKey: 0,
    verifyMechType: 0,
    verifyHKey: 0,
  })

  const [authMode, setAuthMode] = useState<'psk' | 'dual'>(() => {
    const p = new URLSearchParams(window.location.search).get('vpnAuth')
    return p === 'dual' ? 'dual' : 'psk'
  })
  const canCompareProposals =
    authMode === 'psk' && selectedMode !== 'classical' && !vpnKemProposalOverride
  const activeResponderKemSize = canCompareProposals ? (responderKemSize ?? kemSize) : kemSize
  const responderKemOverride = canCompareProposals
    ? buildKemOverrideProposal(selectedMode, activeResponderKemSize)
    : undefined
  // RFC 8784 post-quantum pre-shared key (off by default). Empty value = that peer has no PPK.
  const [ppkEnabled, setPpkEnabled] = useState(false)
  const [ppkId, setPpkId] = useState('pqc-ppk-1')
  const [initialPpk] = useState(randomPpk)
  const [clientPpk, setClientPpk] = useState(initialPpk)
  const [serverPpk, setServerPpk] = useState(initialPpk)
  const [ppkRequired, setPpkRequired] = useState(false)
  // Composite run: give the responder a certificate for the initiator that is NOT the one the
  // initiator signs with, to see the refusal.
  const [compositeWrongCert, setCompositeWrongCert] = useState(false)
  const [compositeWrongRespCert, setCompositeWrongRespCert] = useState(false)
  // The options of the run now on screen, taken when it started: the proof reads these, not the
  // form, and the log it reads is cleared at the same moment.
  const [runSnapshot, setRunSnapshot] = useState<{
    ppk: {
      enabled: boolean
      id: string
      initiatorHasSecret: boolean
      responderHasSecret: boolean
      required: boolean
    }
    rekey: { enabled: boolean; secs: number }
    hybrid: boolean
  } | null>(null)
  // Timed rekey of the running tunnel (off by default), started by the initiator.
  const [rekeyEnabled, setRekeyEnabled] = useState(false)
  const [rekeySecs, setRekeySecs] = useState(5)
  const [clientPsk, setClientPsk] = useState('pqc-wasm-demo-key-2026')
  const [serverPsk, setServerPsk] = useState('pqc-wasm-demo-key-2026')
  const pskMismatch = clientPsk !== serverPsk
  // What the engine gets for RFC 8784 and the rekey (undefined = off). A PPK needs an id; an
  // empty value for one peer means that peer has no PPK, which is how "required but missing"
  // is set up.
  const ppkOptions = React.useMemo(
    () =>
      ppkEnabled && ppkId.trim()
        ? {
            id: ppkId.trim(),
            initiatorSecret: clientPpk,
            responderSecret: serverPpk,
            required: ppkRequired,
          }
        : undefined,
    [ppkEnabled, ppkId, clientPpk, serverPpk, ppkRequired]
  )
  // "Required" with no value on either peer is not a PPK run at all: the engine only applies the
  // requirement to a peer that holds a PPK, so nothing would be enforced. Do not start it.
  const ppkNothingToRequire = !!ppkOptions?.required && !clientPpk && !serverPpk
  const rekeyOptions = React.useMemo(
    () =>
      rekeyEnabled && rekeySecs >= 2
        ? { ikeSecs: Math.round(rekeySecs) + 3, childSecs: Math.round(rekeySecs) }
        : undefined,
    [rekeyEnabled, rekeySecs]
  )
  // A run begins: forget the previous run's lines and snapshot the options it uses.
  const beginRun = useCallback(() => {
    setSsLogs([])
    setRunSnapshot({
      ppk: {
        enabled: !!ppkOptions,
        id: ppkOptions?.id ?? '',
        initiatorHasSecret: !!ppkOptions?.initiatorSecret,
        responderHasSecret: !!ppkOptions?.responderSecret,
        required: !!ppkOptions?.required,
      },
      rekey: { enabled: !!rekeyOptions, secs: Math.round(rekeySecs) },
      hybrid: selectedMode === 'hybrid',
    })
  }, [ppkOptions, rekeyOptions, rekeySecs, selectedMode])

  // Key Gen State for Client. Certificate mode starts with ML-DSA on both
  // peers so the post-quantum IKE_AUTH runs without the learner changing
  // anything. Each daemon signs with whatever key type its peer was given
  // (generateCertsViaWorker).
  const [clientAlg, setClientAlg] = useState('ML-DSA')
  const [clientSize, setClientSize] = useState('65')
  const [clientClassAlg, setClientClassAlg] = useState('RSA-3072')

  // Key Gen State for Server
  const [serverAlg, setServerAlg] = useState('ML-DSA')
  const [serverSize, setServerSize] = useState('65')
  const [serverClassAlg, setServerClassAlg] = useState('RSA-3072')
  const compositeRun = clientAlg === 'COMPOSITE' && serverAlg === 'COMPOSITE'
  // Composite keys live in the daemon, not in the token, and the engine was tested with the same
  // composite on both peers: choosing it on one peer sets the other, leaving it leaves both.
  const changeAuthAlg = (side: 'client' | 'server', id: string) => {
    const setAlg = side === 'client' ? setClientAlg : setServerAlg
    const setSize = side === 'client' ? setClientSize : setServerSize
    const otherAlg = side === 'client' ? serverAlg : clientAlg
    const setOtherAlg = side === 'client' ? setServerAlg : setClientAlg
    const setOtherSize = side === 'client' ? setServerSize : setClientSize
    const defaultSize =
      id === 'SLH-DSA' ? '128' : id === 'COMPOSITE' ? COMPOSITE_VARIANTS[0].id : '65'
    setAlg(id)
    if (id !== 'RSA') setSize(defaultSize)
    if (id === 'COMPOSITE') {
      setOtherAlg('COMPOSITE')
      setOtherSize(defaultSize)
    } else if (otherAlg === 'COMPOSITE') {
      setOtherAlg(id)
      if (id !== 'RSA') setOtherSize(defaultSize)
    }
  }

  // Cert pre-provisioning state (C8): certs must be generated before starting the daemon
  const [certData, setCertData] = useState<{
    initCert: string
    respCert: string
    initCkaId?: string
    respCkaId?: string
  } | null>(null)
  const [certGenLoading, setCertGenLoading] = useState(false)
  const [savedSessionBanner, setSavedSessionBanner] = useState<string | null>(null)
  const [sessionHistoryOpen, setSessionHistoryOpen] = useState(false)
  useScrollToWhenOpen(sessionHistoryOpen, 'vpn-session-history')
  const [sessionHistory, setSessionHistory] = useState<
    Array<{
      id: string
      createdAt: number
      mode: IKEv2Mode
      authMode: 'psk' | 'dual'
      clientVariant: string
      serverVariant: string
    }>
  >([])
  const [benchmarkRunning, setBenchmarkRunning] = useState(false)
  const [benchmarkResults, setBenchmarkResults] = useState<Array<{
    algorithm: string
    keygenMs: number
    signMs: number
    certBytes: number
    pubBytes: number
  }> | null>(null)
  const [showCertInspector, setShowCertInspector] = useState(false)
  useScrollToWhenOpen(showCertInspector, 'vpn-cert-inspector')
  const [certInspectorText, setCertInspectorText] = useState<string | null>(null)

  const scrollRef = React.useRef<HTMLDivElement>(null)

  // Single PKCS#11 module — softhsmv3 is statically linked.
  // Both slots (0=initiator keys, 1=responder keys) are accessible via one C_Initialize.
  // Build strongswan.conf dynamically to inject MTU (fragment_size)
  const buildCharonConf = useCallback((_authMode: 'psk' | 'dual', fragMtu: number) => {
    // Plugin list compiled into pqctoday-hsm/strongswan-wasm-v2-shims (verify via
    // scripts/verify-strongswan-plugins.sh). Listing a plugin not compiled in is
    // silently ignored. aes/sha1/sha2/hmac MUST be listed even though openssl
    // also provides them — strongSwan's IKE engine looks up transforms by named
    // plugin, and without these `IKE version 2 not supported` aborts the run.
    const pluginList =
      'pem pkcs1 pkcs8 x509 pubkey pkcs11 nonce aes sha1 sha2 hmac kdf openssl random constraints revocation compsigs'
    return `charon {
  threads = 4
  fragment_size = ${fragMtu}
  integrity_test = no
  load_modular = no
  load = ${pluginList}
  plugins {
    pkcs11 {
      use_hasher = no
      use_rng = yes
      use_dh = yes
      use_ecc = yes
      modules {
        softhsm {
          path = libsofthsmv3.so
          # Auto-login the pkcs11 session at module load. Without this,
          # C_GenerateKeyPair (used for ML-KEM keygen in IKE_SA_INIT) returns
          # CKR_USER_NOT_LOGGED_IN. PIN must match wasm_hsm_init.c USER_PIN.
          pin = 1234
          # We provision certs as PEM files in /etc/ipsec.d/certs (written by
          # the worker's WASM FS preRun OR via WRITE_FILES post-INIT). Setting
          # load_certs = no keeps the SKID lookup linkage clean: charon reads
          # the cert from the filesystem, computes its SKID, then asks the
          # PKCS#11 module to find a private key with CKA_ID = that SKID.
          load_certs = no
        }
      }
    }
  }
  filelog {
    stderr {
      time_format = %H:%M:%S
      default = 1
      mgr = 1
      ike = 2
      net = 1
      enc = 1
      cfg = 2
      lib = 2
    }
  }
}`
  }, [])

  // Build ipsec.conf from role + KE mode + auth mode + fragmentation flag.
  // keyIdHex: when present (dual auth + ML-DSA), emit leftid=@#<hex> + rightid=@#<hex>
  // so charon's credential_manager.c::get_private hits the ID_KEY_ID fast path
  // (get_private_by_keyid → find_lib_by_keyid by CKA_ID) instead of the broken
  // cert-driven lookup chain.
  const buildIpsecConf = useCallback(
    (
      role: 'initiator' | 'responder',
      mode: IKEv2Mode,
      auth: 'psk' | 'dual',
      frag: boolean,
      kemSizeArg: KemSize,
      keyIdHex?: { left: string; right: string }
    ) => {
      // strongSwan 6.x proposal grammar (RFC 9370 multiple-key-exchange):
      //   pure-pqc:  aes256-sha256-mlkemNNN            — ML-KEM in IKE_SA_INIT only
      //   classical: aes256-sha256-ecp256              — IKE_SA_INIT only
      //   hybrid:    aes256-sha256-ecp256-ke1_mlkemNNN — ECP-256 in IKE_SA_INIT,
      //              then a real IKE_INTERMEDIATE round with ML-KEM as
      //              Additional KE 1 (RFC 9242/9370, draft-ietf-ipsecme-ikev2-mlkem
      //              Appendix A), real C_Encapsulate/DecapsulateKey on the HSM.
      // NNN is the selected ML-KEM parameter set (512/768/1024) — this text is
      // display-only (see the "Raw Config" tab note below), but must match the
      // real negotiated size so it's not misleading; the real value is driven
      // by kemOverrideProposal/WASM_IKE_PROPOSAL, not by this string.
      const modeIke = `${ikeProposal(mode, kemSizeArg, ikeSuite)}!`
      const left = role === 'initiator' ? '192.168.0.1' : '192.168.0.2'
      const right = role === 'initiator' ? '192.168.0.2' : '192.168.0.1'
      const auto = role === 'initiator' ? 'start' : 'route'
      const myCert = role === 'initiator' ? 'initiator' : 'responder'
      const peerCert = role === 'initiator' ? 'responder' : 'initiator'
      // Use leftcert= for all cert types — PKCS#11 plugin locates private key via CKA_ID
      const leftAuthStr = `  leftcert=/etc/ipsec.d/certs/${myCert}.crt`
      const rightAuthStr = `  rightcert=/etc/ipsec.d/certs/${peerCert}.crt`

      // Auth modes:
      //   psk:  pre-shared key only — fast, no certs.
      //   dual: pubkey-only via ML-DSA (or RSA) cert. Drops PSK so charon does
      //         a real IKE_AUTH round signed via C_Sign on the HSM. Private key
      //         stays in softhsmv3; pkcs11 plugin matches CKA_ID to cert SKID.
      //
      // When keyIdHex is provided (dual + ML-DSA flow), force ID_KEY_ID identity
      // via leftid=@#<hex>/rightid=@#<hex>. credential_manager.c::get_private
      // sees ID_KEY_ID and enters the fast path get_private_by_keyid → direct
      // CKA_ID match in PKCS#11. Bypasses the cert→pubkey→fingerprint chain.
      const idLines = keyIdHex ? `  leftid=@#${keyIdHex.left}\n  rightid=@#${keyIdHex.right}\n` : ''
      const authLines =
        auth === 'psk'
          ? `  leftauth=psk\n  right=${right}\n  rightauth=psk`
          : `  leftauth=pubkey\n${leftAuthStr}\n${idLines}  right=${right}\n  rightauth=pubkey\n${rightAuthStr}`
      return `config setup\n  strictcrlpolicy=no\nconn %default\n  ikelifetime=60m\n  keylife=20m\n  rekeymargin=3m\n  keyingtries=1\nconn host-host\n  left=${left}\n  leftsubnet=${left}/32\n${authLines}\n  rightsubnet=${right}/32\n  type=tunnel\n  ike=${modeIke}\n  esp=${ESP_PROPOSAL}!\n  auto=${auto}\n  fragmentation=${frag ? 'yes' : 'no'}`
    },
    [clientAlg, serverAlg, ikeSuite]
  )

  const [activeInitConfig, setActiveInitConfig] = useState(() => buildCharonConf('psk', 1500))
  const [activeRespConfig, setActiveRespConfig] = useState(() => buildCharonConf('psk', 1500))
  const [activeInitIpsec, setActiveInitIpsec] = useState(() =>
    buildIpsecConf('initiator', selectedMode, 'psk', true, kemSize)
  )
  const [activeRespIpsec, setActiveRespIpsec] = useState(() =>
    buildIpsecConf('responder', selectedMode, 'psk', true, kemSize)
  )

  // Rebuild ipsec.conf and strongswan.conf whenever KE mode, KEM size, auth mode, MTU, or fragmentation changes.
  React.useEffect(() => {
    setActiveInitIpsec(
      buildIpsecConf('initiator', selectedMode, authMode, allowFragmentation, kemSize)
    )
    setActiveRespIpsec(
      buildIpsecConf(
        'responder',
        selectedMode,
        authMode,
        allowFragmentation,
        activeResponderKemSize
      )
    )

    const updatedCharon = buildCharonConf(authMode, mtu)
    setActiveInitConfig(updatedCharon)
    setActiveRespConfig(updatedCharon)
  }, [
    selectedMode,
    kemSize,
    activeResponderKemSize,
    authMode,
    mtu,
    allowFragmentation,
    buildIpsecConf,
    buildCharonConf,
  ])

  React.useEffect(() => {
    const handleLog = (log: StrongSwanLog) => {
      // Filter out softhsm mechanism enumeration — pkcs11 plugin logs every
      // supported mechanism (~80) per worker per init, drowning the panel
      // log. These all follow the pattern "<size_low>-<size_high> [ <FLAGS> ]"
      // anywhere in the line, e.g.:
      //   00[CFG]       RSA_PKCS 512-16384 [ ENCR DECR SIGN VRFY WRAP UNWRAP ]
      //   00[CFG]       (62) 128-256 [ SIGN VRFY ]
      //   00[CFG]       SHA256 0-0 [ DGST ]
      // The "[ FLAGS ]" pattern with uppercase bracket contents distinguishes
      // mechanism dumps from other lines containing brackets (like
      // "wasm[1] state change" or "192.168.0.1[500]").
      const isMechDump = /\d+-\d+\s+\[\s+([A-Z][A-Z_]*\s*)+\]/.test(log.text)
      if (isMechDump) return
      setSsLogs((prev) => {
        const next = [...prev, log]
        return next.length > 500 ? next.slice(next.length - 500) : next
      })
      if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight
      }

      // Auto-advance UI slideshow based on actual charon log output
      const text = log.text.toLowerCase()

      if (log.role && /\bchild_sa\b.* established with spis\b/.test(text)) {
        const role = log.role
        setChildSaRoles((previous) => new Set(previous).add(role))
      }
      if (log.role && text.includes('no_proposal_chosen')) setProposalRejected(true)

      // Basic IKEv2 heuristic log parser mapping
      if (text.includes('initiating ike_sa')) {
        setCurrentStep(1)
      } else if (
        text.includes('parsing ike_sa_init response') ||
        text.includes('parsed ike_sa_init response')
      ) {
        setCurrentStep(2)
      } else if (text.includes('authentication of') && text.includes('successful')) {
        setCurrentStep(stepsLengthRef.current - 1)
      } else if (text.includes('ike_sa') && text.includes('established between')) {
        setCurrentStep(stepsLengthRef.current - 1)
        setCharonFailed(false)
        // The CHILD_SA is now negotiated for real (stub kernel allocates SPIs;
        // charon logs "CHILD_SA wasm-child{1} established with SPIs …"), so no
        // synthetic CREATE_CHILD_SA narration is injected anymore.
      } else if (
        text.includes('establishing ike_sa failed') ||
        text.includes('fatal error') ||
        text.includes('error:') ||
        text.includes('signature validation failed')
      ) {
        setCharonFailed(true)
      }
    }
    const handleState = (state: StrongSwanState) => {
      setSsState(state)
      if (state === 'UNINITIALIZED' || state === 'LOADING') {
        setChildSaRoles(new Set())
        setProposalRejected(false)
      }
      setSsErrorMsg(state === 'ERROR' ? strongSwanEngine.lastError : null)
    }

    // Map mech codes to friendly names for the PKCS#11 panel. Crypto-only ops.
    const PKCS11_MECH_NAMES: Record<number, string> = {
      0x00000000: 'CKM_RSA_PKCS_KEY_PAIR_GEN',
      0x00000001: 'CKM_RSA_PKCS',
      0x00000006: 'CKM_SHA1_RSA_PKCS',
      0x00000040: 'CKM_SHA256_RSA_PKCS',
      0x00000041: 'CKM_SHA384_RSA_PKCS',
      0x00000042: 'CKM_SHA512_RSA_PKCS',
      0x00000220: 'CKM_SHA_1',
      0x00000221: 'CKM_SHA_1_HMAC',
      0x00000250: 'CKM_SHA256',
      0x00000251: 'CKM_SHA256_HMAC',
      0x00000256: 'CKM_SHA224_HMAC',
      0x00000260: 'CKM_SHA384',
      0x00000261: 'CKM_SHA384_HMAC',
      0x00000270: 'CKM_SHA512',
      0x00000271: 'CKM_SHA512_HMAC',
      0x00000350: 'CKM_GENERIC_SECRET_KEY_GEN',
      0x00001080: 'CKM_AES_KEY_GEN',
      0x00001082: 'CKM_AES_CBC',
      0x00001086: 'CKM_AES_CTR',
      0x00001087: 'CKM_AES_GCM',
      0x00001088: 'CKM_AES_CCM',
      // Verified against pqctoday-hsm/src/lib/pkcs11/pkcs11t.h (PKCS#11 v3.2):
      0x0000000f: 'CKM_ML_KEM_KEY_PAIR_GEN',
      0x00000017: 'CKM_ML_KEM',
      0x0000001c: 'CKM_ML_DSA_KEY_PAIR_GEN',
      0x0000001d: 'CKM_ML_DSA',
    }

    const handlePkcs11Trace = (ev: Pkcs11TraceEvent) => {
      // Tag must match the [initiator]/[responder] filter used by the
      // per-token Pkcs11LogPanel render (hsmLog.filter on args.includes).
      const role = ev.role
      const sessStr = ev.sess ? `hSession=${ev.sess}` : ''
      const mechStr = ev.mech
        ? `mech=${PKCS11_MECH_NAMES[ev.mech] || `0x${ev.mech.toString(16).toUpperCase()}`}`
        : ''
      let args = ''
      switch (ev.op) {
        case 'C_GenerateKeyPair':
          args = `${sessStr} ${mechStr} pubAttrs=${ev.inA} priAttrs=${ev.inB} → hPub=${ev.outA} hPri=${ev.outB}`
          break
        case 'C_GenerateKey':
          args = `${sessStr} ${mechStr} attrs=${ev.inA} → hKey=${ev.outA}`
          break
        case 'C_SignInit':
        case 'C_VerifyInit':
        case 'C_EncryptInit':
        case 'C_DecryptInit':
          args = `${sessStr} ${mechStr} hKey=${ev.inA}`
          break
        case 'C_Sign':
          args = `${sessStr} dataLen=${ev.inA} → sigLen=${ev.outA}`
          break
        case 'C_Verify':
          args = `${sessStr} dataLen=${ev.inA} sigLen=${ev.inB}`
          break
        case 'C_DigestInit':
          args = `${sessStr} ${mechStr}`
          break
        case 'C_Digest':
          args = `${sessStr} dataLen=${ev.inA} → digestLen=${ev.outA}`
          break
        case 'C_DeriveKey':
          args = `${sessStr} ${mechStr} hBaseKey=${ev.inA} attrs=${ev.inB} → hKey=${ev.outA}`
          break
        case 'C_Encrypt':
          args = `${sessStr} dataLen=${ev.inA} → encLen=${ev.outA}`
          break
        case 'C_Decrypt':
          args = `${sessStr} encLen=${ev.inA} → dataLen=${ev.outA}`
          break
        case 'C_GenerateRandom':
          args = `${sessStr} len=${ev.inA}`
          break
        case 'C_EncapsulateKey':
        case 'C_EncapsulateKey(size)':
          args = `${sessStr} ${mechStr} hPub=${ev.inA} → ct_len=${ev.outA}${ev.outB ? ` hSecret=${ev.outB}` : ''}`
          break
        case 'C_DecapsulateKey':
          args = `${sessStr} ${mechStr} hPri=${ev.inA} ct_len=${ev.inB} → hSecret=${ev.outA}`
          break
        default:
          args = `${sessStr} ${mechStr} a=${ev.inA} b=${ev.inB}`
      }
      addHsmLog({
        id: Date.now() + Math.floor(Math.random() * 1000),
        timestamp: new Date().toISOString().split('T')[1]?.split('.')[0] || '',
        fn: ev.op,
        args: `[${role}] ${args.trim()}`,
        rvName: ev.rv === 0 ? 'CKR_OK' : `0x${ev.rv.toString(16).toUpperCase()}`,
        rvHex: `0x${ev.rv.toString(16).padStart(8, '0').toUpperCase()}`,
        ok: ev.rv === 0,
        ms: 0,
      })

      // Surface ML-KEM keys generated inside the worker softhsm so they
      // appear in the per-tab Established Keys panel — same way the
      // RPC-mode handler used to (cmdId 92 path), but driven from trace
      // events now that the worker handles KEM ops locally.
      if (ev.rv !== 0) return
      const slotIdForRole = role === 'initiator' ? 0 : 1
      const wasmCtx: 'worker-init' | 'worker-resp' =
        role === 'initiator' ? 'worker-init' : 'worker-resp'
      const ts = new Date().toISOString()
      // CKM_ML_KEM_KEY_PAIR_GEN = 0x0F, CKM_ML_KEM = 0x17 (PKCS#11 v3.2 standard).
      // Trace-captured handles live in the worker's softhsmv3 instance, NOT in
      // the panel's rawM. Tag with wasmContext so HsmKeyInspector routes attribute
      // reads through strongSwanEngine.pkcs11(role, 'getKeyAttributes', …) instead
      // of querying panel WASM (which would return CKR_OBJECT_HANDLE_INVALID).
      // Real negotiated size for THIS session — set from the ML-KEM Size UI
      // control at Start Daemon time (see kemSizeRef) and only changed via a
      // full session reset (handleKemSizeChange), so it always matches
      // whatever keys these trace events actually belong to.
      const kemVariant = `ML-KEM-${kemSizeRef.current}`
      // These keys live inside the strongSwan worker's own softhsmv3, not the
      // panel's M — there is no WASM module handle here to read a real
      // CKA_UNIQUE_ID from (the worker RPC has no find-by-UID today; noted
      // as an out-of-scope follow-up in the panes remediation plan). Synthesize
      // an identity from the trace event's own (session, handle) pair instead —
      // stable enough for dedup/removal within one worker's lifetime, but NOT a
      // real durable UID and NOT re-resolvable the way a panel-WASM key is.
      if (ev.op === 'C_GenerateKeyPair' && ev.mech === 0x0f) {
        addHsmKey({
          handle: ev.outA,
          family: 'ml-kem',
          role: 'public',
          label: `${kemVariant} Public Key`,
          variant: kemVariant,
          engine: 'rust',
          generatedAt: ts,
          slotId: slotIdForRole,
          sessionHandle: ev.sess,
          wasmContext: wasmCtx,
          uniqueId: `worker:${wasmCtx}:${ev.sess}:${ev.outA}`,
        })
        addHsmKey({
          handle: ev.outB,
          family: 'ml-kem',
          role: 'private',
          label: `${kemVariant} Private Key`,
          variant: kemVariant,
          engine: 'rust',
          generatedAt: ts,
          slotId: slotIdForRole,
          sessionHandle: ev.sess,
          wasmContext: wasmCtx,
          uniqueId: `worker:${wasmCtx}:${ev.sess}:${ev.outB}`,
        })
      } else if (ev.op === 'C_EncapsulateKey' && ev.mech === 0x17 && ev.outB) {
        addHsmKey({
          handle: ev.outB,
          family: 'ml-kem',
          role: 'secret',
          label: `ML-KEM Session Key (encap)`,
          variant: kemVariant,
          engine: 'rust',
          generatedAt: ts,
          slotId: slotIdForRole,
          sessionHandle: ev.sess,
          wasmContext: wasmCtx,
          uniqueId: `worker:${wasmCtx}:${ev.sess}:${ev.outB}`,
        })
      } else if (ev.op === 'C_DecapsulateKey' && ev.mech === 0x17) {
        addHsmKey({
          handle: ev.outA,
          family: 'ml-kem',
          role: 'secret',
          label: `ML-KEM Session Key (decap)`,
          variant: kemVariant,
          engine: 'rust',
          generatedAt: ts,
          slotId: slotIdForRole,
          sessionHandle: ev.sess,
          wasmContext: wasmCtx,
          uniqueId: `worker:${wasmCtx}:${ev.sess}:${ev.outA}`,
        })
      }
    }

    strongSwanEngine.addLogListener(handleLog)
    strongSwanEngine.addStateListener(handleState)
    strongSwanEngine.addPkcs11TraceListener(handlePkcs11Trace)

    // Wire up RPC handler — dispatches charon's PKCS#11 calls into softhsmv3 in real time.
    // Both arrays alias the same SharedArrayBuffer so writes are immediately visible to the worker.
    strongSwanEngine.setRpcHandler((sab, workerRole) => {
      const flagView = new Int32Array(sab, 0, 12)
      const p = new Int32Array(sab, 48) // payload i32 view (same as rpcPayloadI32 in worker)
      const payloadView = new Uint8Array(sab, 48) // payload byte view
      const cmdId = Atomics.load(flagView, 0)

      const M = moduleRef.current
      if (!M) {
        Atomics.store(flagView, 2, 0x05) // CKR_GENERAL_ERROR
        Atomics.store(flagView, 1, 2)
        Atomics.notify(flagView, 1, 1)
        strongSwanEngine.dispatchLog({
          level: 'error',
          text: `[RPC] cmd=${cmdId}: softhsmv3 not initialized — please initialize the HSM first`,
        })
        return
      }

      const state = vpnStateRef.current
      const argP0 = p[0] >>> 0 // capture BEFORE switch mutates p[0]
      const argP2 = p[2] >>> 0 // capture BEFORE switch mutates p[2] (used by cmdId 4 wantList)
      let rv = 0 // CKR_OK default

      try {
        switch (cmdId) {
          // ── C_Initialize ─────────────────────────────────────────────────────
          case 0: {
            const r = M._C_Initialize(0) >>> 0
            rv = r === 0x191 ? 0 : r // CKR_CRYPTOKI_ALREADY_INITIALIZED → OK
            strongSwanEngine.dispatchLog({
              level: 'info',
              text: `[RPC] C_Initialize → rv=0x${rv.toString(16)} (raw=0x${r.toString(16)})`,
            })
            break
          }

          // ── C_Finalize ───────────────────────────────────────────────────────
          case 1:
            rv = 0
            break

          // ── C_GetSlotList ────────────────────────────────────────────────────
          // Each worker sees exactly ONE slot — its own reserved slot (logical ID 0).
          // C_GetSlotInfo is NOT intercepted; it goes to the worker's local softhsmv3
          // which wasm_hsm_init always initialises with slot 0 present. Returning only
          // slot 0 avoids any cross-slot confusion: the initiator worker never touches
          // the responder slot and vice versa. Real slot mapping happens in C_OpenSession.
          case 4: {
            const wantList = p[2]
            p[0] = 1 // exactly one slot per worker
            if (wantList) {
              p[1] = 0 // logical slot 0 — always; maps to worker's own real slot in C_OpenSession
            }
            rv = 0
            break
          }

          // ── C_GetTokenInfo ───────────────────────────────────────────────────
          // Write a minimal CK_TOKEN_INFO (160 bytes) into payload[4..164].
          // CKF_TOKEN_INITIALIZED=0x400 | CKF_RNG=0x01 | CKF_USER_PIN_INITIALIZED=0x08
          // CKF_LOGIN_REQUIRED is intentionally cleared — we auto-login in C_OpenSession.
          case 6: {
            const slotId6 = p[0] >>> 0
            payloadView.fill(0x20, 4, 100) // space-pad label/mfr/model/serial (TOKEN_INFO bytes 0-95)
            payloadView.fill(0, 100, 164) // zero numeric fields (TOKEN_INFO bytes 96-159)
            // Write 32-byte token label (CK_TOKEN_INFO field at offset 0 within the struct)
            const tokenLabel = workerRole === 'initiator' ? 'PQC-Initiator' : 'PQC-Responder'
            const labelBytes = new TextEncoder().encode(tokenLabel.padEnd(32, ' ').slice(0, 32))
            payloadView.set(labelBytes, 4) // payload byte 4 = TOKEN_INFO byte 0 (label field)
            const dv = new DataView(sab, 48 + 4) // DataView over TOKEN_INFO struct (starts at payload byte 4)
            dv.setUint32(96, 0x409, true) // flags: TOKEN_INITIALIZED|RNG|USER_PIN_INITIALIZED
            dv.setUint32(100, 0xffffffff, true) // ulMaxSessionCount = CK_EFFECTIVELY_INFINITE
            dv.setUint32(104, 0, true) // ulSessionCount (current)
            dv.setUint32(108, 0xffffffff, true) // ulMaxRwSessionCount = CK_EFFECTIVELY_INFINITE
            dv.setUint32(112, 0, true) // ulRwSessionCount (current)
            dv.setUint32(116, 255, true) // ulMaxPinLen
            dv.setUint32(120, 4, true) // ulMinPinLen
            dv.setUint32(124, 0xffffffff, true) // ulTotalPublicMemory = CK_UNAVAILABLE
            dv.setUint32(128, 0xffffffff, true) // ulFreePublicMemory = CK_UNAVAILABLE
            dv.setUint32(132, 0xffffffff, true) // ulTotalPrivateMemory = CK_UNAVAILABLE
            dv.setUint32(136, 0xffffffff, true) // ulFreePrivateMemory = CK_UNAVAILABLE
            rv = 0
            strongSwanEngine.dispatchLog({
              level: 'info',
              text: `[RPC] C_GetTokenInfo slotId=${slotId6} → label='${tokenLabel}' flags=0x409 ulMaxSess=∞`,
            })
            break
          }

          // ── C_GetMechanismList ───────────────────────────────────────────────
          case 7: {
            const mechs = [
              0x00,
              0x01,
              0x06,
              0x40,
              0x43, // RSA_PKCS_KEY_PAIR_GEN, RSA_PKCS, SHA1_RSA_PKCS, SHA256_RSA_PKCS, SHA256_RSA_PKCS_PSS
              0x1040,
              0x1050, // EC_KEY_PAIR_GEN, ECDH1_DERIVE — required by pkcs11_dh for ECP_256 key exchange
              0x000f,
              0x0017, // CKM_ML_KEM_KEY_PAIR_GEN, CKM_ML_KEM
              0x001c, // CKM_ML_DSA_KEY_PAIR_GEN
            ]
            const wantList7 = p[2]
            p[0] = mechs.length
            if (wantList7)
              mechs.forEach((m, i) => {
                p[1 + i] = m
              })
            rv = 0
            break
          }

          // ── C_OpenSession ─────────────────────────────────────────────────────
          // Charon sees only one slot (logical 0) per worker (see C_GetSlotList above).
          // Route to the correct real slot in the main-thread softhsmv3 based on the
          // worker's role — initiator always uses its reserved slot, responder likewise.
          case 12: {
            const slotId12 = p[0] >>> 0
            const flags12 = p[1] >>> 0
            // Each worker owns exactly one slot; workerRole decides which real slot to open.
            const realSlot12 =
              workerRole === 'initiator' ? vpnSlotsRef.current.init : vpnSlotsRef.current.resp
            const sessPtr = M._malloc(4)
            const r12 =
              M._C_OpenSession(realSlot12, CKF_RW_SESSION | CKF_SERIAL_SESSION, 0, 0, sessPtr) >>> 0
            if (r12 === 0) {
              const hSess = M.getValue(sessPtr, 'i32') >>> 0
              const pinBytes = new TextEncoder().encode('user1234')
              const pinPtr = M._malloc(pinBytes.length)
              M.HEAPU8.set(pinBytes, pinPtr)
              const loginRv = M._C_Login(hSess, CKU_USER, pinPtr, pinBytes.length) >>> 0
              M._free(pinPtr)
              p[0] = hSess
              state.sessions.set(hSess, slotId12)
              // Capture responder's first session for server HsmKeyInspector
              if (workerRole === 'responder' && !serverSessionRef.current)
                serverSessionRef.current = hSess
              strongSwanEngine.dispatchLog({
                level: 'info',
                text: `[RPC] C_OpenSession slotId=${slotId12} flags=0x${flags12.toString(16)} → hSess=${hSess} loginRv=0x${loginRv.toString(16)}`,
              })
            } else {
              strongSwanEngine.dispatchLog({
                level: 'error',
                text: `[RPC] C_OpenSession slotId=${slotId12} FAILED rv=0x${r12.toString(16)}`,
              })
            }
            M._free(sessPtr)
            rv = r12
            break
          }

          // ── C_CloseSession ───────────────────────────────────────────────────
          case 13: {
            const hSess13 = p[0] >>> 0
            state.sessions.delete(hSess13)
            M._C_CloseSession(hSess13)
            rv = 0
            strongSwanEngine.dispatchLog({
              level: 'info',
              text: `[RPC] C_CloseSession hSess=${hSess13}`,
            })
            break
          }

          // ── C_Login ── already logged in during OpenSession ──────────────────
          case 18:
            rv = 0x100
            break // CKR_USER_ALREADY_LOGGED_IN

          // ── C_Logout ─────────────────────────────────────────────────────────
          case 19:
            rv = 0
            break

          // ── C_GetAttributeValue ───────────────────────────────────────────────
          // Two-pass softhsmv3 call: first get sizes (NULL pValue), then values.
          // Worker already serialised attrCount types+capacities into payload.
          case 24: {
            const hSess24 = p[0] >>> 0
            const hObj = p[1] >>> 0
            const attrCount = p[2] >>> 0
            const types: number[] = []
            for (let i = 0; i < attrCount; i++) types.push(p[3 + i * 2] >>> 0)

            // Pass 1: null pValue → get actual sizes
            const tpl1 = M._malloc(attrCount * 12)
            types.forEach((t, i) => {
              M.setValue(tpl1 + i * 12, t, 'i32')
              M.setValue(tpl1 + i * 12 + 4, 0, 'i32')
              M.setValue(tpl1 + i * 12 + 8, 0, 'i32')
            })
            M._C_GetAttributeValue(hSess24, hObj, tpl1, attrCount)
            const sizes = types.map((_, i) => M.getValue(tpl1 + i * 12 + 8, 'i32') >>> 0)
            M._free(tpl1)

            // Pass 2: allocate buffers and fill
            const valPtrs = sizes.map((s) => (s > 0 ? M._malloc(s) : 0))
            const tpl2 = M._malloc(attrCount * 12)
            types.forEach((t, i) => {
              M.setValue(tpl2 + i * 12, t, 'i32')
              M.setValue(tpl2 + i * 12 + 4, valPtrs[i], 'i32')
              M.setValue(tpl2 + i * 12 + 8, sizes[i], 'i32')
            })
            rv = M._C_GetAttributeValue(hSess24, hObj, tpl2, attrCount) >>> 0

            // Serialize: write actual lengths into payload[3+i*2], values after header
            const byteBase = (3 + attrCount * 2) * 4
            let bytePos = 0
            types.forEach((_, i) => {
              const len = M.getValue(tpl2 + i * 12 + 8, 'i32') >>> 0
              p[3 + i * 2] = len
              if (valPtrs[i] && len > 0) {
                payloadView.set(M.HEAPU8.subarray(valPtrs[i], valPtrs[i] + len), byteBase + bytePos)
              }
              bytePos += len
              if (valPtrs[i]) M._free(valPtrs[i])
            })
            M._free(tpl2)
            break
          }

          // ── C_FindObjectsInit ─────────────────────────────────────────────────
          case 26: {
            const hSess26 = p[0] >>> 0
            const attrCount26 = p[1] >>> 0
            const byteBase26 = (2 + attrCount26 * 2) * 4
            let bytePos26 = 0

            const tplPtr26 = M._malloc(attrCount26 * 12)
            for (let i = 0; i < attrCount26; i++) {
              const attrType = p[2 + i * 2]
              const attrLen = p[3 + i * 2]

              M.setValue(tplPtr26 + i * 12, attrType, 'i32')
              if (attrLen > 0) {
                const valPtr = M._malloc(attrLen)
                M.HEAPU8.set(
                  payloadView.subarray(byteBase26 + bytePos26, byteBase26 + bytePos26 + attrLen),
                  valPtr
                )
                M.setValue(tplPtr26 + i * 12 + 4, valPtr, 'i32')
              } else {
                M.setValue(tplPtr26 + i * 12 + 4, 0, 'i32')
              }
              M.setValue(tplPtr26 + i * 12 + 8, attrLen, 'i32')
              bytePos26 += attrLen
            }

            rv = M._C_FindObjectsInit(hSess26, tplPtr26, attrCount26) >>> 0

            for (let i = 0; i < attrCount26; i++) {
              const valPtr = M.getValue(tplPtr26 + i * 12 + 4, 'i32')
              if (valPtr) M._free(valPtr)
            }
            M._free(tplPtr26)
            strongSwanEngine.dispatchLog({
              level: rv === 0 ? 'info' : 'error',
              text: `[RPC] C_FindObjectsInit hSess=${hSess26} attrCount=${attrCount26} → rv=0x${rv.toString(16)}`,
            })
            break
          }

          // ── C_FindObjects ─────────────────────────────────────────────────────
          case 27: {
            const hSess27 = p[0] >>> 0
            const maxCount27 = p[1] >>> 0
            const handlesPtr = M._malloc(maxCount27 * 4)
            const countPtr = M._malloc(4)
            rv = M._C_FindObjects(hSess27, handlesPtr, maxCount27, countPtr) >>> 0

            if (rv === 0) {
              const foundCount = M.getValue(countPtr, 'i32') >>> 0
              p[0] = foundCount
              for (let i = 0; i < foundCount; i++) {
                p[1 + i] = M.getValue(handlesPtr + i * 4, 'i32') >>> 0
              }
              strongSwanEngine.dispatchLog({
                level: 'info',
                text: `[RPC] C_FindObjects maxCount=${maxCount27} found=${foundCount} (worker=${workerRole})`,
              })
            } else {
              strongSwanEngine.dispatchLog({
                level: 'error',
                text: `[RPC] C_FindObjects failed rv=0x${rv.toString(16)}`,
              })
            }
            M._free(handlesPtr)
            M._free(countPtr)
            break
          }

          // ── C_FindObjectsFinal ────────────────────────────────────────────────
          case 28: {
            const hSess28 = p[0] >>> 0
            rv = M._C_FindObjectsFinal(hSess28) >>> 0
            break
          }

          // ── C_SignInit ────────────────────────────────────────────────────────
          // Call softhsmv3 immediately; signing state lives in the WASM session object.
          case 42: {
            const hSess42 = p[0] >>> 0
            const mechType42 = p[1] >>> 0
            const paramLen42 = p[2] >>> 0
            const hKey42 = p[3] >>> 0
            const mechPtr42 = M._malloc(12)
            M.setValue(mechPtr42, mechType42, 'i32')
            if (paramLen42 > 0) {
              const paramPtr42 = M._malloc(paramLen42)
              M.HEAPU8.set(payloadView.subarray(16, 16 + paramLen42), paramPtr42)
              M.setValue(mechPtr42 + 4, paramPtr42, 'i32')
              M.setValue(mechPtr42 + 8, paramLen42, 'i32')
              rv = M._C_SignInit(hSess42, mechPtr42, hKey42) >>> 0
              M._free(paramPtr42)
            } else {
              M.setValue(mechPtr42 + 4, 0, 'i32')
              M.setValue(mechPtr42 + 8, 0, 'i32')
              rv = M._C_SignInit(hSess42, mechPtr42, hKey42) >>> 0
            }
            M._free(mechPtr42)
            strongSwanEngine.dispatchLog({
              level: rv === 0 ? 'info' : 'error',
              text: `[RPC] C_SignInit hSess=${hSess42} mech=0x${mechType42.toString(16)} hKey=${hKey42} → rv=0x${rv.toString(16)}`,
            })
            break
          }

          // ── C_Sign ───────────────────────────────────────────────────────────
          // wantSig=0: return buffer-size hint without signing (preserves WASM signing state).
          // wantSig=1: call softhsmv3 C_Sign; write signature into payload[4..].
          case 43: {
            const hSess43 = p[0] >>> 0
            const dataLen43 = p[1] >>> 0
            const wantSig43 = p[2]
            if (!wantSig43) {
              p[0] = 4096 // conservative size estimate; charon allocates this much
              rv = 0
              strongSwanEngine.dispatchLog({
                level: 'info',
                text: `[RPC] C_Sign hSess=${hSess43} sizeQuery → hint=4096`,
              })
            } else {
              const dataPtr43 = M._malloc(dataLen43)
              M.HEAPU8.set(payloadView.subarray(12, 12 + dataLen43), dataPtr43)
              const sigBufPtr43 = M._malloc(4096)
              const sigLenPtr43 = M._malloc(4)
              M.setValue(sigLenPtr43, 4096, 'i32')
              rv = M._C_Sign(hSess43, dataPtr43, dataLen43, sigBufPtr43, sigLenPtr43) >>> 0
              const sigLen43 = M.getValue(sigLenPtr43, 'i32') >>> 0
              p[0] = sigLen43
              if (rv === 0 && sigLen43 > 0) {
                payloadView.set(M.HEAPU8.subarray(sigBufPtr43, sigBufPtr43 + sigLen43), 4)
              }
              M._free(dataPtr43)
              M._free(sigBufPtr43)
              M._free(sigLenPtr43)
              strongSwanEngine.dispatchLog({
                level: rv === 0 ? 'info' : 'error',
                text: `[RPC] C_Sign hSess=${hSess43} dataLen=${dataLen43} → sigLen=${sigLen43} rv=0x${rv.toString(16)}`,
              })
            }
            break
          }

          // ── C_VerifyInit ──────────────────────────────────────────────────────
          case 48: {
            const hSess48 = p[0] >>> 0
            const mechType48 = p[1] >>> 0
            const paramLen48 = p[2] >>> 0
            const hKey48 = p[3] >>> 0
            const mechPtr48 = M._malloc(12)
            M.setValue(mechPtr48, mechType48, 'i32')
            if (paramLen48 > 0) {
              const paramPtr48 = M._malloc(paramLen48)
              M.HEAPU8.set(payloadView.subarray(16, 16 + paramLen48), paramPtr48)
              M.setValue(mechPtr48 + 4, paramPtr48, 'i32')
              M.setValue(mechPtr48 + 8, paramLen48, 'i32')
              rv = M._C_VerifyInit(hSess48, mechPtr48, hKey48) >>> 0
              M._free(paramPtr48)
            } else {
              M.setValue(mechPtr48 + 4, 0, 'i32')
              M.setValue(mechPtr48 + 8, 0, 'i32')
              rv = M._C_VerifyInit(hSess48, mechPtr48, hKey48) >>> 0
            }
            M._free(mechPtr48)
            strongSwanEngine.dispatchLog({
              level: rv === 0 ? 'info' : 'error',
              text: `[RPC] C_VerifyInit hSess=${hSess48} mech=0x${mechType48.toString(16)} hKey=${hKey48} → rv=0x${rv.toString(16)}`,
            })
            break
          }

          // ── C_Verify ──────────────────────────────────────────────────────────
          case 49: {
            const hSess49 = p[0] >>> 0
            const dataLen49 = p[1] >>> 0
            const sigLen49 = p[2] >>> 0
            const dataPtr49 = M._malloc(dataLen49)
            const sigPtr49 = M._malloc(sigLen49)
            M.HEAPU8.set(payloadView.subarray(12, 12 + dataLen49), dataPtr49)
            M.HEAPU8.set(payloadView.subarray(12 + dataLen49, 12 + dataLen49 + sigLen49), sigPtr49)
            rv = M._C_Verify(hSess49, dataPtr49, dataLen49, sigPtr49, sigLen49) >>> 0
            M._free(dataPtr49)
            M._free(sigPtr49)
            strongSwanEngine.dispatchLog({
              level: rv === 0 ? 'info' : 'error',
              text: `[RPC] C_Verify hSess=${hSess49} dataLen=${dataLen49} sigLen=${sigLen49} → rv=0x${rv.toString(16)}`,
            })
            break
          }

          // ── C_GenerateKeyPair ────────────────────────────────────────────────
          case 59: {
            const hSess59 = p[0] >>> 0
            const mechType59 = p[1] >>> 0
            const pubCount59 = p[2] >>> 0
            const privCount59 = p[3] >>> 0

            const mechPtr59 = M._malloc(12)
            M.setValue(mechPtr59, mechType59, 'i32')
            M.setValue(mechPtr59 + 4, 0, 'i32') // param ptr
            M.setValue(mechPtr59 + 8, 0, 'i32') // param len

            const deserializeTpl = (count: number, startHdrOff: number, byteBase: number) => {
              const tplPtr = M._malloc(count * 12)
              let byteOff = 0
              let hdrOff = startHdrOff
              for (let i = 0; i < count; i++) {
                const type = p[hdrOff++]
                const valLen = p[hdrOff++]
                M.setValue(tplPtr + i * 12, type, 'i32')
                if (valLen > 0) {
                  const valPtr = M._malloc(valLen)
                  M.HEAPU8.set(
                    payloadView.subarray(byteBase + byteOff, byteBase + byteOff + valLen),
                    valPtr
                  )
                  M.setValue(tplPtr + i * 12 + 4, valPtr, 'i32')
                } else {
                  M.setValue(tplPtr + i * 12 + 4, 0, 'i32')
                }
                M.setValue(tplPtr + i * 12 + 8, valLen, 'i32')
                byteOff += valLen > 0 ? valLen : 0
              }
              return { tplPtr, totalBytes: byteOff }
            }

            const byteBase59 = (4 + (pubCount59 + privCount59) * 2) * 4
            const pubTpl = deserializeTpl(pubCount59, 4, byteBase59)
            const privTpl = deserializeTpl(
              privCount59,
              4 + pubCount59 * 2,
              byteBase59 + pubTpl.totalBytes
            )

            const pubKeyPtr = M._malloc(4)
            const privKeyPtr = M._malloc(4)

            // Inject CKA_TOKEN=CK_TRUE into both templates so generated keys are token
            // objects that survive C_CloseSession and can be inspected afterwards.
            // Strategy: allocate an extended array (n+1 entries), copy the original entries
            // (sharing their valPtrs — do NOT free them via the extended array), then add the
            // CKA_TOKEN entry with its own boolPtr at the end.
            const injectTokenFlag = (srcTplPtr: number, srcCount: number) => {
              const extTplPtr = M._malloc((srcCount + 1) * 12)
              M.HEAPU8.set(M.HEAPU8.subarray(srcTplPtr, srcTplPtr + srcCount * 12), extTplPtr)
              const boolPtr = M._malloc(1)
              M.HEAPU8[boolPtr] = 1 // CK_TRUE
              M.setValue(extTplPtr + srcCount * 12, 0x00000001, 'i32') // CKA_TOKEN
              M.setValue(extTplPtr + srcCount * 12 + 4, boolPtr, 'i32') // pValue
              M.setValue(extTplPtr + srcCount * 12 + 8, 1, 'i32') // ulValueLen (CK_BBOOL)
              return { extTplPtr, boolPtr }
            }
            const extPub = injectTokenFlag(pubTpl.tplPtr, pubCount59)
            const extPriv = injectTokenFlag(privTpl.tplPtr, privCount59)

            // ML-KEM public key: CKA_PARAMETER_SET (0x061d) has ck3 flag = MUST be in
            // generate template. charon's pkcs11_kem.c (strongswan-pkcs11 fix, 2026-08-31)
            // now derives this from the negotiated group via kem_parameter_set() and sends
            // it as a real attribute in pubTpl/extPub above — no injection needed here.
            // (Previously this block unconditionally appended a hardcoded
            // CKA_PARAMETER_SET=CKP_ML_KEM_768 duplicate for mechType59===0x000f; harmless
            // at the time because softhsmv3's extractParameterSet() takes the first
            // matching attribute, but stale now that the real one is always present.)
            const finalPubPtr = extPub.extTplPtr
            const finalPubCount = pubCount59 + 1

            rv =
              M._C_GenerateKeyPair(
                hSess59,
                mechPtr59,
                finalPubPtr,
                finalPubCount,
                extPriv.extTplPtr,
                privCount59 + 1,
                pubKeyPtr,
                privKeyPtr
              ) >>> 0

            // Free extended arrays only (NOT their shared valPtrs 0..n-1 — those belong to originals)
            M._free(extPub.boolPtr)
            M._free(extPub.extTplPtr)
            M._free(extPriv.boolPtr)
            M._free(extPriv.extTplPtr)

            if (rv === 0) {
              p[0] = M.getValue(pubKeyPtr, 'i32') >>> 0
              p[1] = M.getValue(privKeyPtr, 'i32') >>> 0
              // Register keys in the context so the Key Inspector populates
              const isEC = mechType59 === 0x1040
              const isMlDsa = mechType59 === 0x001c
              const isMlKem = mechType59 === 0x000f
              const family = isEC ? 'ecdh' : isMlDsa ? 'ml-dsa' : isMlKem ? 'ml-kem' : 'rsa'
              const variant = isEC ? 'P-256' : isMlDsa ? 'ML-DSA' : isMlKem ? 'ML-KEM' : 'RSA'
              const keyLabel = isEC ? 'ECDH' : isMlDsa ? 'ML-DSA' : isMlKem ? 'ML-KEM' : 'RSA'
              const ts = new Date().toISOString()
              const keySlotId = workerRole === 'initiator' ? 0 : 1
              const keySession = keySlotId === 0 ? hSessionRef.current : serverSessionRef.current
              registerKey(M, keySession, {
                handle: p[0],
                family,
                role: 'public',
                label: `${keyLabel} Public Key`,
                variant,
                engine: 'rust',
                generatedAt: ts,
                sessionHandle: keySession,
              })
              registerKey(M, keySession, {
                handle: p[1],
                family,
                role: 'private',
                label: `${keyLabel} Private Key`,
                variant,
                engine: 'rust',
                generatedAt: ts,
                sessionHandle: keySession,
              })
            }

            M._free(mechPtr59)
            const freeTplVals = (tplPtr: number, count: number) => {
              for (let i = 0; i < count; i++) {
                const valPtr = M.getValue(tplPtr + i * 12 + 4, 'i32')
                if (valPtr) M._free(valPtr)
              }
              M._free(tplPtr)
            }
            freeTplVals(pubTpl.tplPtr, pubCount59)
            freeTplVals(privTpl.tplPtr, privCount59)
            M._free(pubKeyPtr)
            M._free(privKeyPtr)

            strongSwanEngine.dispatchLog({
              level: rv === 0 ? 'info' : 'error',
              text: `[RPC] C_GenerateKeyPair hSess=${hSess59} mech=0x${mechType59.toString(16)} → rv=0x${rv.toString(16)}`,
            })
            break
          }

          // ── C_EncapsulateKey ────────────────────────────────────────────────
          case 68: {
            const hSess68 = p[0] >>> 0
            const mechType68 = p[1] >>> 0
            const hKey68 = p[2] >>> 0
            const wantCt = p[3]

            const mechPtr68 = M._malloc(12)
            M.setValue(mechPtr68, mechType68, 'i32')
            M.setValue(mechPtr68 + 4, 0, 'i32')
            M.setValue(mechPtr68 + 8, 0, 'i32')

            if (!wantCt) {
              const ctLenPtr = M._malloc(4)
              const dummyKeyPtr68 = M._malloc(4) // phKey must be non-NULL even for size query (softhsmv3 guards phKey before size-query path)
              // softhsmv3 8-param: (hSess, pMech, hPubKey, pTemplate=NULL, ulAttrCount=0, pCiphertext=NULL, pulCtLen, phKey=NULL)
              rv =
                M._C_EncapsulateKey(
                  hSess68,
                  mechPtr68,
                  hKey68,
                  0,
                  0,
                  0,
                  ctLenPtr,
                  dummyKeyPtr68
                ) >>> 0
              if (rv === 0) p[0] = M.getValue(ctLenPtr, 'i32') >>> 0
              M._free(ctLenPtr)
              M._free(dummyKeyPtr68)
              strongSwanEngine.dispatchLog({
                level: rv === 0 ? 'info' : 'error',
                text: `[RPC] C_EncapsulateKey SizeQuery hSess=${hSess68} hKey=${hKey68} → rv=0x${rv.toString(16)} len=${p[0]}`,
              })
            } else {
              const ctLenPtr = M._malloc(4)
              M.setValue(ctLenPtr, 4096, 'i32')
              const ctBufPtr = M._malloc(4096)
              const hSecretKeyPtr = M._malloc(4)
              const kemTmpl68 = buildKemSecretKeyTmpl(M)
              // softhsmv3 8-param: (hSess, pMech, hPubKey, pTemplate, ulAttrCount, pCiphertext, pulCtLen, phKey)
              rv =
                M._C_EncapsulateKey(
                  hSess68,
                  mechPtr68,
                  hKey68,
                  kemTmpl68.tpl,
                  kemTmpl68.count,
                  ctBufPtr,
                  ctLenPtr,
                  hSecretKeyPtr
                ) >>> 0
              if (rv === 0) {
                const ctLen = M.getValue(ctLenPtr, 'i32') >>> 0
                p[0] = ctLen
                p[1] = M.getValue(hSecretKeyPtr, 'i32') >>> 0
                if (ctLen > 0) {
                  payloadView.set(M.HEAPU8.subarray(ctBufPtr, ctBufPtr + ctLen), 8)
                }
              }
              M._free(ctLenPtr)
              M._free(ctBufPtr)
              M._free(hSecretKeyPtr)
              kemTmpl68.free()
              strongSwanEngine.dispatchLog({
                level: rv === 0 ? 'info' : 'error',
                text: `[RPC] C_EncapsulateKey Exec hSess=${hSess68} hKey=${hKey68} → rv=0x${rv.toString(16)} len=${p[0]} secKey=${p[1]}`,
              })
            }
            M._free(mechPtr68)
            break
          }

          // ── C_DecapsulateKey ────────────────────────────────────────────────
          case 69: {
            const hSess69 = p[0] >>> 0
            const mechType69 = p[1] >>> 0
            const hKey69 = p[2] >>> 0
            const ctLen69 = p[3] >>> 0

            const mechPtr69 = M._malloc(12)
            M.setValue(mechPtr69, mechType69, 'i32')
            M.setValue(mechPtr69 + 4, 0, 'i32')
            M.setValue(mechPtr69 + 8, 0, 'i32')

            const ctBufPtr69 = M._malloc(ctLen69)
            if (ctLen69 > 0) {
              M.HEAPU8.set(payloadView.subarray(16, 16 + ctLen69), ctBufPtr69)
            }

            const hSecretKeyPtr69 = M._malloc(4)
            const kemTmpl69 = buildKemSecretKeyTmpl(M)
            // softhsmv3 8-param: (hSess, pMech, hPrivKey, pTemplate, ulAttrCount, pCiphertext, ulCtLen, phKey)
            rv =
              M._C_DecapsulateKey(
                hSess69,
                mechPtr69,
                hKey69,
                kemTmpl69.tpl,
                kemTmpl69.count,
                ctBufPtr69,
                ctLen69,
                hSecretKeyPtr69
              ) >>> 0

            if (rv === 0) {
              p[0] = M.getValue(hSecretKeyPtr69, 'i32') >>> 0
            }

            M._free(mechPtr69)
            M._free(ctBufPtr69)
            M._free(hSecretKeyPtr69)
            kemTmpl69.free()
            strongSwanEngine.dispatchLog({
              level: rv === 0 ? 'info' : 'error',
              text: `[RPC] C_DecapsulateKey Exec hSess=${hSess69} hKey=${hKey69} → rv=0x${rv.toString(16)} secKey=${p[0]}`,
            })
            break
          }

          case 90: {
            // C_GenerateRandom — p[0]=hSess, p[1]=len → bytes at payloadView[8..]
            const hSess90 = p[0] >>> 0
            const len90 = p[1] >>> 0
            if (len90 > 0) {
              const bufPtr90 = M._malloc(len90)
              rv = M._C_GenerateRandom(hSess90, bufPtr90, len90) >>> 0
              if (rv === 0) payloadView.set(M.HEAPU8.subarray(bufPtr90, bufPtr90 + len90), 8)
              M._free(bufPtr90)
            }
            strongSwanEngine.dispatchLog({
              level: rv === 0 ? 'info' : 'error',
              text: `[RPC] C_GenerateRandom hSess=${hSess90} len=${len90} → rv=0x${rv.toString(16)}`,
            })
            break
          }

          case 91: {
            // C_DeriveKey (ECDH1_DERIVE) — p[0..7]=hSess/mechType/baseKey/attrCount/mechParamType/kdf/sharedDataLen/pubDataLen
            // pubkey bytes at payloadView[byteBase..], template values follow
            const hSess91 = p[0] >>> 0
            const mechType91 = p[1] >>> 0
            const baseKey91 = p[2] >>> 0
            const attrCount91 = p[3] >>> 0
            const mechParamType91 = p[4] >>> 0 // 1 = ECDH1_DERIVE_PARAMS
            const kdf91 = p[5] >>> 0
            const pubDataLen91 = p[7] >>> 0
            const byteBase91 = (8 + attrCount91 * 2) * 4

            if (mechParamType91 === 1 && pubDataLen91 > 0) {
              const PARAMS_SIZE = 20 // sizeof(CK_ECDH1_DERIVE_PARAMS) in 32-bit WASM
              const paramsPtr91 = M._malloc(PARAMS_SIZE + pubDataLen91)
              const pubkeyPtr91 = paramsPtr91 + PARAMS_SIZE
              M.HEAPU8.set(new Uint8Array(sab, 48 + byteBase91, pubDataLen91), pubkeyPtr91)
              M.setValue(paramsPtr91, kdf91, 'i32')
              M.setValue(paramsPtr91 + 4, 0, 'i32') // ulSharedDataLen
              M.setValue(paramsPtr91 + 8, 0, 'i32') // pSharedData = NULL
              M.setValue(paramsPtr91 + 12, pubDataLen91, 'i32')
              M.setValue(paramsPtr91 + 16, pubkeyPtr91, 'i32')

              const mechPtr91 = M._malloc(12)
              M.setValue(mechPtr91, mechType91, 'i32')
              M.setValue(mechPtr91 + 4, paramsPtr91, 'i32')
              M.setValue(mechPtr91 + 8, PARAMS_SIZE, 'i32')

              const tplPtr91 = M._malloc(attrCount91 * 12)
              let byteOff91 = pubDataLen91
              for (let i = 0; i < attrCount91; i++) {
                const t91 = p[8 + i * 2] >>> 0
                const l91 = p[9 + i * 2] >>> 0
                M.setValue(tplPtr91 + i * 12, t91, 'i32')
                if (l91 > 0) {
                  const vPtr91 = M._malloc(l91)
                  M.HEAPU8.set(new Uint8Array(sab, 48 + byteBase91 + byteOff91, l91), vPtr91)
                  M.setValue(tplPtr91 + i * 12 + 4, vPtr91, 'i32')
                  byteOff91 += l91
                } else {
                  M.setValue(tplPtr91 + i * 12 + 4, 0, 'i32')
                }
                M.setValue(tplPtr91 + i * 12 + 8, l91, 'i32')
              }

              const newKeyPtr91 = M._malloc(4)
              rv =
                M._C_DeriveKey(
                  hSess91,
                  mechPtr91,
                  baseKey91,
                  tplPtr91,
                  attrCount91,
                  newKeyPtr91
                ) >>> 0
              if (rv === 0) p[0] = M.getValue(newKeyPtr91, 'i32') >>> 0

              M._free(paramsPtr91)
              M._free(mechPtr91)
              M._free(tplPtr91)
              M._free(newKeyPtr91)

              // Extract raw ECDH shared secret bytes for UI display (same pattern as ML-KEM cases 92/93)
              if (rv === 0) {
                const CKA_VALUE = 0x00000011
                const valLenPtr91 = M._malloc(12)
                M.setValue(valLenPtr91 + 0, CKA_VALUE, 'i32')
                M.setValue(valLenPtr91 + 4, 0, 'i32')
                M.setValue(valLenPtr91 + 8, 0, 'i32')
                M._C_GetAttributeValue(hSess91, p[0], valLenPtr91, 1)
                const secretLen91 = M.getValue(valLenPtr91 + 8, 'i32') >>> 0
                let secretHex91 = ''
                if (secretLen91 > 0 && secretLen91 < 10000) {
                  const valBuf91 = M._malloc(secretLen91)
                  M.setValue(valLenPtr91 + 4, valBuf91, 'i32')
                  M._C_GetAttributeValue(hSess91, p[0], valLenPtr91, 1)
                  secretHex91 = Array.from(M.HEAPU8.subarray(valBuf91, valBuf91 + secretLen91))
                    .map((b) => b.toString(16).padStart(2, '0'))
                    .join('')
                  M._free(valBuf91)
                }
                M._free(valLenPtr91)
                const fp91 = secretHex91.slice(0, 6)
                const ecdhRole = workerRole === 'initiator' ? 'initiator' : 'responder'
                if (secretHex91) {
                  setKemSecrets((prev) => ({
                    ...prev,
                    [ecdhRole]: { hex: secretHex91, kcv: fp91 },
                  }))
                }
                strongSwanEngine.dispatchLog({
                  level: 'info',
                  text: `[RPC] ECDH shared secret (${secretLen91} B): 0x${secretHex91 || '(read failed)'}${fp91 ? ` | FP: 0x${fp91}` : ''}`,
                })
              }
            } else {
              rv = 0x50 // CKR_FUNCTION_NOT_SUPPORTED — unsupported mech param type
            }

            strongSwanEngine.dispatchLog({
              level: rv === 0 ? 'info' : 'error',
              text: `[RPC] C_DeriveKey hSess=${hSess91} mech=0x${mechType91.toString(16)} base=${baseKey91} attrCnt=${attrCount91} → rv=0x${rv.toString(16)} newKey=${p[0]}`,
            })
            break
          }

          // ── C_CreateObject (cmdId 30) ─────────────────────────────────────────
          // Responder imports initiator's ML-KEM public key before C_EncapsulateKey.
          // p[0]=hSess, p[1]=attrCount; p[2+i*2]=type, p[3+i*2]=len per attr.
          // Byte values at byteBase=(2+attrCount*2)*4. Output: p[0]=hObject.
          case 30: {
            const hSess30 = p[0] >>> 0
            const cnt30 = p[1] >>> 0
            const byteBase30 = (2 + cnt30 * 2) * 4
            const tplPtr30 = M._malloc(cnt30 * 12)
            let byteOff30 = 0
            for (let i = 0; i < cnt30; i++) {
              const attrType30 = p[2 + i * 2] >>> 0
              const attrLen30 = p[3 + i * 2] >>> 0
              M.setValue(tplPtr30 + i * 12, attrType30, 'i32')
              if (attrLen30 > 0) {
                const valPtr30 = M._malloc(attrLen30)
                M.HEAPU8.set(
                  payloadView.subarray(byteBase30 + byteOff30, byteBase30 + byteOff30 + attrLen30),
                  valPtr30
                )
                M.setValue(tplPtr30 + i * 12 + 4, valPtr30, 'i32')
                byteOff30 += attrLen30
              } else {
                M.setValue(tplPtr30 + i * 12 + 4, 0, 'i32')
              }
              M.setValue(tplPtr30 + i * 12 + 8, attrLen30, 'i32')
            }
            const hObjPtr30 = M._malloc(4)
            rv = M._C_CreateObject(hSess30, tplPtr30, cnt30, hObjPtr30) >>> 0
            if (rv === 0) p[0] = M.getValue(hObjPtr30, 'i32') >>> 0
            for (let i = 0; i < cnt30; i++) {
              const vp = M.getValue(tplPtr30 + i * 12 + 4, 'i32')
              if (vp) M._free(vp)
            }
            M._free(tplPtr30)
            M._free(hObjPtr30)
            strongSwanEngine.dispatchLog({
              level: rv === 0 ? 'info' : 'error',
              text: `[RPC] C_CreateObject hSess=${hSess30} attrCount=${cnt30} → rv=0x${rv.toString(16)} hObject=${p[0]}`,
            })
            break
          }

          // ── C_EncapsulateKey (cmdId 92, PKCS#11 v3.0) ────────────────────────
          // Responder-side ML-KEM encapsulation against imported initiator pubkey.
          // p[0]=hSess, p[1]=mechType, p[2]=hPublicKey, p[3]=wantCt (0=sizeQuery, 1=full).
          // Output: p[0]=ctLen, p[1]=hSecretKey; ciphertext at payloadView[16..].
          case 92: {
            const hSess92 = p[0] >>> 0
            const mechType92 = p[1] >>> 0
            const hKey92 = p[2] >>> 0
            const wantCt92 = p[3]
            const mechPtr92 = M._malloc(12)
            M.setValue(mechPtr92, mechType92, 'i32')
            M.setValue(mechPtr92 + 4, 0, 'i32')
            M.setValue(mechPtr92 + 8, 0, 'i32')
            if (!wantCt92) {
              const ctLenPtr92 = M._malloc(4)
              const dummyKeyPtr92 = M._malloc(4) // phKey must be non-NULL even for size query (softhsmv3 guards phKey before size-query path)
              // softhsmv3 C_EncapsulateKey has 8 params (PKCS#11 v3.2):
              // (hSession, pMechanism, hPublicKey, pTemplate, ulAttrCount, pCiphertext, pulCiphertextLen, phKey)
              rv =
                M._C_EncapsulateKey(
                  hSess92,
                  mechPtr92,
                  hKey92,
                  0,
                  0,
                  0,
                  ctLenPtr92,
                  dummyKeyPtr92
                ) >>> 0
              if (rv === 0) p[0] = M.getValue(ctLenPtr92, 'i32') >>> 0
              M._free(ctLenPtr92)
              M._free(dummyKeyPtr92)
              strongSwanEngine.dispatchLog({
                level: rv === 0 ? 'info' : 'error',
                text: `[RPC] C_EncapsulateKey(92) SizeQuery hSess=${hSess92} hKey=${hKey92} → rv=0x${rv.toString(16)} len=${p[0]}`,
              })
            } else {
              const ctLenPtr92 = M._malloc(4)
              M.setValue(ctLenPtr92, 4096, 'i32')
              const ctBufPtr92 = M._malloc(4096)
              const hSecretKeyPtr92 = M._malloc(4)
              const kemTmpl92 = buildKemSecretKeyTmpl(M)
              // softhsmv3 8-param: (hSess, pMech, hPubKey, pTemplate, ulAttrCount, pCiphertext, pulCtLen, phKey)
              rv =
                M._C_EncapsulateKey(
                  hSess92,
                  mechPtr92,
                  hKey92,
                  kemTmpl92.tpl,
                  kemTmpl92.count,
                  ctBufPtr92,
                  ctLenPtr92,
                  hSecretKeyPtr92
                ) >>> 0
              if (rv === 0) {
                const ctLen92 = M.getValue(ctLenPtr92, 'i32') >>> 0
                p[0] = ctLen92
                p[1] = M.getValue(hSecretKeyPtr92, 'i32') >>> 0
                if (ctLen92 > 0)
                  payloadView.set(M.HEAPU8.subarray(ctBufPtr92, ctBufPtr92 + ctLen92), 16)
                // Extract raw shared secret bytes via C_GetAttributeValue(CKA_VALUE)
                // CKA_SENSITIVE=FALSE allows plaintext read — same path charon uses for SKEYSEED
                const CKA_VALUE = 0x00000011
                const valLenPtr92 = M._malloc(12)
                M.setValue(valLenPtr92 + 0, CKA_VALUE, 'i32')
                M.setValue(valLenPtr92 + 4, 0, 'i32')
                M.setValue(valLenPtr92 + 8, 0, 'i32')
                const getAttrRv92 = M._C_GetAttributeValue(hSess92, p[1], valLenPtr92, 1)
                const secretLen92 = M.getValue(valLenPtr92 + 8, 'i32')
                let secretHex92 = ''
                if (getAttrRv92 === 0 && secretLen92 > 0 && secretLen92 < 10000) {
                  const valBuf92 = M._malloc(secretLen92)
                  M.setValue(valLenPtr92 + 4, valBuf92, 'i32')
                  M._C_GetAttributeValue(hSess92, p[1], valLenPtr92, 1)
                  secretHex92 = Array.from(M.HEAPU8.subarray(valBuf92, valBuf92 + secretLen92))
                    .map((b) => b.toString(16).padStart(2, '0'))
                    .join('')
                  M._free(valBuf92)
                }
                M._free(valLenPtr92)
                // First 3 bytes of the raw secret as a comparison fingerprint
                const fp92 = secretHex92.slice(0, 6)
                // Case 92 always runs on the responder worker
                setKemSecrets((prev) => ({
                  ...prev,
                  responder: { hex: secretHex92, kcv: fp92 },
                }))
                const keySlotId92 = workerRole === 'initiator' ? 0 : 1
                const keySession92 =
                  keySlotId92 === 0 ? hSessionRef.current : serverSessionRef.current
                // Look up CKA_UNIQUE_ID on hSess92 — the session the key was
                // just created/read on, proven valid above — but store the
                // panel's own tracked session (keySession92) as sessionHandle,
                // matching what HsmKeyTable/HsmKeyInspector re-resolve against.
                registerKey(M, hSess92, {
                  handle: p[1],
                  family: 'ml-kem',
                  role: 'secret',
                  label: `ML-KEM Session Key${fp92 ? ` FP:${fp92}` : secretHex92 ? ` — ${secretHex92.slice(0, 16)}…` : ''}`,
                  variant: `ML-KEM-${kemSizeRef.current}`,
                  engine: 'rust',
                  generatedAt: new Date().toISOString(),
                  sessionHandle: keySession92,
                })
                strongSwanEngine.dispatchLog({
                  level: 'info',
                  text: `[RPC] ML-KEM shared secret (${secretLen92} B): 0x${secretHex92 || '(read failed)'}${fp92 ? ` | FP: 0x${fp92}` : ''}`,
                })
              }
              M._free(ctLenPtr92)
              M._free(ctBufPtr92)
              M._free(hSecretKeyPtr92)
              kemTmpl92.free()
              strongSwanEngine.dispatchLog({
                level: rv === 0 ? 'info' : 'error',
                text: `[RPC] C_EncapsulateKey(92) Exec hSess=${hSess92} hKey=${hKey92} → rv=0x${rv.toString(16)} ctLen=${p[0]} secKey=${p[1]}`,
              })
            }
            M._free(mechPtr92)
            break
          }

          // ── C_DecapsulateKey (cmdId 93, PKCS#11 v3.0) ────────────────────────
          // Initiator-side ML-KEM decapsulation of ciphertext from responder.
          // p[0]=hSess, p[1]=mechType, p[2]=hPrivKey, p[3]=ctLen; CT at payloadView[16..].
          // Output: p[0]=hSecretKey.
          case 93: {
            const hSess93 = p[0] >>> 0
            const mechType93 = p[1] >>> 0
            const hKey93 = p[2] >>> 0
            const ctLen93 = p[3] >>> 0
            const mechPtr93 = M._malloc(12)
            M.setValue(mechPtr93, mechType93, 'i32')
            M.setValue(mechPtr93 + 4, 0, 'i32')
            M.setValue(mechPtr93 + 8, 0, 'i32')
            const ctBufPtr93 = M._malloc(Math.max(ctLen93, 1))
            if (ctLen93 > 0) M.HEAPU8.set(payloadView.subarray(16, 16 + ctLen93), ctBufPtr93)
            const hSecretKeyPtr93 = M._malloc(4)
            const kemTmpl93 = buildKemSecretKeyTmpl(M)
            // softhsmv3 8-param: (hSess, pMech, hPrivKey, pTemplate, ulAttrCount, pCiphertext, ulCtLen, phKey)
            rv =
              M._C_DecapsulateKey(
                hSess93,
                mechPtr93,
                hKey93,
                kemTmpl93.tpl,
                kemTmpl93.count,
                ctBufPtr93,
                ctLen93,
                hSecretKeyPtr93
              ) >>> 0
            if (rv === 0) {
              p[0] = M.getValue(hSecretKeyPtr93, 'i32') >>> 0
              // Extract raw shared secret bytes — must match responder's encapsulated value
              const CKA_VALUE = 0x00000011
              const valLenPtr93 = M._malloc(12)
              M.setValue(valLenPtr93 + 0, CKA_VALUE, 'i32')
              M.setValue(valLenPtr93 + 4, 0, 'i32')
              M.setValue(valLenPtr93 + 8, 0, 'i32')
              const getAttrRv93 = M._C_GetAttributeValue(hSess93, p[0], valLenPtr93, 1)
              const secretLen93 = M.getValue(valLenPtr93 + 8, 'i32')
              let secretHex93 = ''
              if (getAttrRv93 === 0 && secretLen93 > 0 && secretLen93 < 10000) {
                const valBuf93 = M._malloc(secretLen93)
                M.setValue(valLenPtr93 + 4, valBuf93, 'i32')
                M._C_GetAttributeValue(hSess93, p[0], valLenPtr93, 1)
                secretHex93 = Array.from(M.HEAPU8.subarray(valBuf93, valBuf93 + secretLen93))
                  .map((b) => b.toString(16).padStart(2, '0'))
                  .join('')
                M._free(valBuf93)
              }
              M._free(valLenPtr93)
              // First 3 bytes of the raw secret as a comparison fingerprint
              const fp93 = secretHex93.slice(0, 6)
              // Case 93 always runs on the initiator worker
              setKemSecrets((prev) => ({
                ...prev,
                initiator: { hex: secretHex93, kcv: fp93 },
              }))
              const keySlotId93 = workerRole === 'initiator' ? 0 : 1
              const keySession93 =
                keySlotId93 === 0 ? hSessionRef.current : serverSessionRef.current
              // See the case-92 handler above: look up on hSess93 (proven
              // valid, just used), store keySession93 as sessionHandle.
              registerKey(M, hSess93, {
                handle: p[0],
                family: 'ml-kem',
                role: 'secret',
                label: `ML-KEM Session Key${fp93 ? ` FP:${fp93}` : secretHex93 ? ` — ${secretHex93.slice(0, 16)}…` : ''}`,
                variant: `ML-KEM-${kemSizeRef.current}`,
                engine: 'rust',
                generatedAt: new Date().toISOString(),
                sessionHandle: keySession93,
              })
              strongSwanEngine.dispatchLog({
                level: 'info',
                text: `[RPC] ML-KEM shared secret (${secretLen93} B): 0x${secretHex93 || '(read failed)'}${fp93 ? ` | FP: 0x${fp93}` : ''}`,
              })
            }
            M._free(mechPtr93)
            M._free(ctBufPtr93)
            M._free(hSecretKeyPtr93)
            kemTmpl93.free()
            strongSwanEngine.dispatchLog({
              level: rv === 0 ? 'info' : 'error',
              text: `[RPC] C_DecapsulateKey(93) hSess=${hSess93} hKey=${hKey93} ctLen=${ctLen93} → rv=0x${rv.toString(16)} secKey=${p[0]}`,
            })
            // Hybrid mode: ECP-256 runs in IKE_SA_INIT and this ML-KEM
            // decapsulation is the Additional KE 1 round of a REAL
            // IKE_INTERMEDIATE exchange (RFC 9370 ke1_mlkemNNN) — charon logs
            // the round itself, so no synthetic narration is injected.
            break
          }

          default:
            rv = 0x54 // CKR_FUNCTION_NOT_SUPPORTED — do not silently succeed for unknown commands
            strongSwanEngine.dispatchLog({
              level: 'error',
              text: `[RPC] Unknown PKCS#11 command cmdId=${cmdId} → CKR_FUNCTION_NOT_SUPPORTED (0x54)`,
            })
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err)
        strongSwanEngine.dispatchLog({ level: 'error', text: `[RPC cmd=${cmdId}] ${msg}` })
        rv = 0x50 // CKR_FUNCTION_NOT_SUPPORTED
      }

      const PKCS11_FN: Record<number, string> = {
        0: 'C_Initialize',
        1: 'C_Finalize',
        4: 'C_GetSlotList',
        6: 'C_GetTokenInfo',
        7: 'C_GetMechanismList',
        12: 'C_OpenSession',
        13: 'C_CloseSession',
        18: 'C_Login',
        19: 'C_Logout',
        24: 'C_GetAttributeValue',
        26: 'C_FindObjectsInit',
        27: 'C_FindObjects',
        28: 'C_FindObjectsFinal',
        30: 'C_CreateObject',
        42: 'C_SignInit',
        43: 'C_Sign',
        48: 'C_VerifyInit',
        49: 'C_Verify',
        59: 'C_GenerateKeyPair',
        68: 'C_EncapsulateKey',
        69: 'C_DecapsulateKey',
        90: 'C_GenerateRandom',
        91: 'C_DeriveKey',
        92: 'C_EncapsulateKey(v3)',
        93: 'C_DecapsulateKey(v3)',
      }
      // Per-function label for the first argument (captured before switch mutated p[0])
      const PKCS11_ARG0: Record<number, string> = {
        0: '',
        1: '',
        4: `tokenPresent=${argP2}`,
        6: `slotId=${argP0}`,
        7: `slotId=${argP0}`,
        12: `slotId=${argP0}`,
        13: `hSession=${argP0}`,
        18: `hSession=${argP0}`,
        19: `hSession=${argP0}`,
        24: `hSession=${argP0}`,
        26: `hSession=${argP0}`,
        27: `hSession=${argP0}`,
        28: `hSession=${argP0}`,
        30: `hSession=${argP0}`,
        42: `hSession=${argP0}`,
        43: `hSession=${argP0}`,
        48: `hSession=${argP0}`,
        49: `hSession=${argP0}`,
        59: `hSession=${argP0}`,
        68: `hSession=${argP0}`,
        69: `hSession=${argP0}`,
        90: `hSession=${argP0}`,
        91: `hSession=${argP0}`,
        92: `hSession=${argP0}`,
        93: `hSession=${argP0}`,
      }
      // Skip internal plumbing from the PKCS#11 log panel — these are not crypto operations.
      // C_GetAttributeValue is used for key material extraction and is already summarised in
      // the crypto op log entries above. The others are bookkeeping with no educational value.
      const VPN_LOG_SKIP = new Set([
        24, // C_GetAttributeValue — key extraction plumbing
        1, // C_Finalize — bookkeeping
        19, // C_Logout — bookkeeping
        28, // C_FindObjectsFinal — bookkeeping (FindInit/FindObjects still shown)
      ])
      if (!VPN_LOG_SKIP.has(cmdId)) {
        addHsmLog({
          id: Date.now() + Math.floor(Math.random() * 1000),
          timestamp: new Date().toISOString().split('T')[1]?.split('.')[0] || '',
          fn: PKCS11_FN[cmdId] ?? `C_Unknown_${cmdId}`,
          args: `[${workerRole}] ${PKCS11_ARG0[cmdId] ?? `arg0=${argP0}`}`,
          rvName: rv === 0 ? 'CKR_OK' : `0x${rv.toString(16)}`,
          rvHex: `0x${rv.toString(16).padStart(8, '0')}`,
          ok: rv === 0,
          ms: 0,
        })
      }

      Atomics.store(flagView, 2, rv)
      Atomics.store(flagView, 1, 2)
      Atomics.notify(flagView, 1, 1)
    })

    return () => {
      strongSwanEngine.removeLogListener(handleLog)
      strongSwanEngine.removeStateListener(handleState)
      strongSwanEngine.removePkcs11TraceListener(handlePkcs11Trace)
      strongSwanEngine.setRpcHandler(() => {})
      strongSwanEngine.destroy()
    }
  }, [moduleRef, hSessionRef, addHsmLog, addHsmKey])

  const exchange = useMemo(
    () => buildIkeV2Exchange(selectedMode, kemSize, ikeSuite === 'cnsa2' ? 384 : 256),
    [selectedMode, kemSize, ikeSuite]
  )
  const modeConfig = IKE_V2_MODES.find((m) => m.id === selectedMode)
  // Describe the requested selector proposal, qualifying arbitrary raw overrides.
  const keAlgorithmLabel = vpnExchangeLabel(selectedMode, kemSize, vpnKemProposalOverride, ikeSuite)

  // Displayed auth algorithm per side. PSK carries no CERT payload; cert
  // ("dual") mode is dominated by the certificate + AUTH signature bytes.
  const initiatorAuthAlg =
    authMode === 'psk' ? 'PSK' : authKeyLabel(clientAlg, clientSize, clientClassAlg)
  const responderAuthAlg =
    authMode === 'psk' ? 'PSK' : authKeyLabel(serverAlg, serverSize, serverClassAlg)

  const steps = useMemo(() => {
    if (!exchange) return []
    // Re-size the IKE_AUTH SK payload for cert-based auth (IKE_AUTH_SK_BYTES);
    // the static exchange data models the PSK baseline.
    const sizeAuth = (msg: IKEv2Message, alg: string): IKEv2Message => {
      const sk = IKE_AUTH_SK_BYTES[alg]
      if (alg === 'PSK' || !sk) return msg
      return {
        ...msg,
        payloads: msg.payloads.map((p) =>
          p.abbreviation === 'SK'
            ? {
                ...p,
                sizeBytes: sk,
                description: `ID, CERT (${alg}), AUTH, SA, TSi, TSr (encrypted)`,
              }
            : p
        ),
      }
    }
    const result = [
      {
        label: 'IKE_SA_INIT Request',
        direction: 'right' as const,
        message: exchange.ikeSaInit.initiator,
      },
      {
        label: 'IKE_SA_INIT Response',
        direction: 'left' as const,
        message: exchange.ikeSaInit.responder,
      },
    ]

    if (exchange.ikeIntermediate) {
      result.push(
        {
          label: 'IKE_INTERMEDIATE Request',
          direction: 'right' as const,
          message: exchange.ikeIntermediate.initiator,
        },
        {
          label: 'IKE_INTERMEDIATE Response',
          direction: 'left' as const,
          message: exchange.ikeIntermediate.responder,
        }
      )
    }

    result.push(
      {
        label: 'IKE_AUTH Request',
        direction: 'right' as const,
        message: sizeAuth(exchange.ikeAuth.initiator, initiatorAuthAlg),
      },
      {
        label: 'IKE_AUTH Response',
        direction: 'left' as const,
        message: sizeAuth(exchange.ikeAuth.responder, responderAuthAlg),
      }
    )
    return result
  }, [exchange, initiatorAuthAlg, responderAuthAlg])

  // Wire totals for the stats tiles — derived from the rendered steps so
  // cert-auth IKE_AUTH sizing is reflected (exchange.totalBytes is PSK-baseline).
  const wireTotals = useMemo(() => {
    const sum = (filter: (d: 'right' | 'left') => boolean) =>
      steps
        .filter((s) => filter(s.direction))
        .reduce((a, s) => a + s.message.payloads.reduce((x, p) => x + p.sizeBytes, 0), 0)
    return { total: sum(() => true), initiator: sum((d) => d === 'right') }
  }, [steps])

  // RFC 7383 §2.5.1: only messages carrying an Encrypted (SK) payload can be
  // fragmented. IKE_SA_INIT precedes key establishment, so it can never use
  // SKF — an oversized SA_INIT must survive IP-layer fragmentation or fail.
  const canFragment = (label: string) => !label.startsWith('IKE_SA_INIT')

  // Keep a ref to steps.length that is always current without adding steps to the
  // useEffect dependency array (which would re-subscribe log/state listeners on every mode change).
  const stepsLengthRef = React.useRef(steps.length)
  stepsLengthRef.current = steps.length

  const hasCrashed = charonFailed || proposalRejected || ssState === 'ERROR'
  const modeledMtuExceeded = useMemo(() => {
    if (exchange && steps.length > 0) {
      const stepData = steps[currentStep]
      if (stepData) {
        const payloadSize = stepData.message.payloads.reduce((acc, p) => acc + p.sizeBytes, 0)
        if (payloadSize > mtu && !allowFragmentation) {
          return true
        }
      }
    }
    return false
  }, [currentStep, mtu, allowFragmentation, exchange, steps])

  const tunnelUp = childSaRoles.size === 2 && !hasCrashed

  // Every setting that shapes the exchange. The run may only be saved with the
  // settings it was established with: `currentStep` survives changes to auth,
  // algorithms, MTU or fragmentation, so `tunnelUp` alone would let a run be
  // saved under settings that never ran.
  const runSettingsKey = [
    selectedMode,
    kemSize,
    activeResponderKemSize,
    authMode,
    clientAlg,
    clientSize,
    clientClassAlg,
    serverAlg,
    serverSize,
    serverClassAlg,
    mtu,
    allowFragmentation,
    ikeSuite,
  ].join('|')
  const [establishedWith, setEstablishedWith] = useState<string | null>(null)
  useEffect(() => {
    setEstablishedWith((prev) => (tunnelUp ? (prev ?? runSettingsKey) : null))
  }, [tunnelUp, runSettingsKey])
  const runSavable = tunnelUp && establishedWith === runSettingsKey

  /** This exchange as a VPN simulator run for the operations pack. Saving
   * again (e.g. after changing the mode) replaces the previous run. */
  const buildRunArtifact = useCallback(() => {
    const run: VpnSimRunInputs = {
      keyExchange: keAlgorithmLabel,
      initiatorAuth: initiatorAuthAlg,
      responderAuth: responderAuthAlg,
      mtu,
      fragmentation: allowFragmentation,
      messages: steps.map((s) => ({
        label: s.label,
        bytes: s.message.payloads.reduce((a, p) => a + p.sizeBytes, 0),
      })),
      totalBytes: wireTotals.total,
      ranAt: Date.now(),
      executionNotes: VPN_SIM_EXECUTION_NOTES,
    }
    return {
      type: 'vpn-sim-run' as const,
      moduleId: 'vpn-sim',
      title: `VPN simulator run: ${keAlgorithmLabel}, ${initiatorAuthAlg} auth`,
      data: vpnSimRunMarkdown(run),
      inputs: run,
    }
  }, [
    keAlgorithmLabel,
    initiatorAuthAlg,
    responderAuthAlg,
    mtu,
    allowFragmentation,
    steps,
    wireTotals.total,
  ])

  const handleReset = useCallback(() => {
    setCurrentStep(0)
    setSsLogs([])
    setRunSnapshot(null)
    setCharonFailed(false)
    setCertData(null)
    setKemSecrets({})
    // Reset slot init guard so the next Generate Certs / Start Daemon gets fresh slots.
    vpnRpcInitRef.current = false
    // The workers that held the provisioned ML-DSA keys are about to be
    // terminated, so Start Daemon must not try to reuse them.
    dualWorkerReadyRef.current = false
    strongSwanEngine.destroy()

    // Close the PKCS#11 sessions THIS panel opened. Previously Reset dropped
    // only React state, so every re-run leaked another set of open sessions
    // into the shared softhsmv3 module for the lifetime of the /playground
    // route — the mode-change path below already did this, Reset never did.
    //
    // Deliberately NOT C_Finalize: the module is a shared singleton
    // (HsmContext, TokenSetupPanel, HybridSignatures and useHSM all hold it),
    // so finalizing here would tear the token out from under the HSM Workshop
    // whenever both are mounted. Whole-token teardown stays with
    // PlaygroundProvider's clearSoftHSMCache() on route unmount, which is the
    // only place that actually owns it.
    void (async () => {
      try {
        const M = await getSoftHSMRustModule()
        for (const hSess of vpnStateRef.current.sessions.keys()) {
          try {
            M._C_CloseSession(hSess)
          } catch {
            // Best-effort: a stale handle from a previous run is expected here.
          }
          // Drop any key registered against this session — otherwise it
          // lingers in the registry pointing at a session that no longer
          // exists (the orphan-after-Reset gap the panes remediation plan
          // called out).
          forgetSession(hSess)
        }
      } catch {
        // Module never loaded (Reset before any run) — nothing to close.
      }
    })()
    // The two panel-level sessions may carry registered keys even if they
    // aren't (or aren't yet) members of vpnStateRef's own session map.
    forgetSession(hSessionRef.current)
    forgetSession(serverSessionRef.current)
    vpnStateRef.current.sessions.clear()
    vpnSlotsRef.current = { init: 0, resp: 1 }
    // Don't re-init here — user must click "Start Daemon" to pass configs.
  }, [vpnRpcInitRef, vpnSlotsRef, forgetSession, hSessionRef, serverSessionRef])

  // Provision RSA-3072 key pairs into softhsmv3 and build self-signed X.509 certs.
  // The private key is generated on the HSM and never exported — cert is signed via
  // C_Sign (CKM_SHA256_RSA_PKCS). @peculiar/asn1-x509 handles TBSCertificate DER.
  // This mirrors real-world HSM provisioning: keys exist before the IKE daemon starts.
  const generateCerts = useCallback(async () => {
    setCertGenLoading(true)
    try {
      // ── 1. Initialize softhsmv3 slots (first run only; idempotent on regenerate) ─
      if (!vpnRpcInitRef.current) {
        // The VPN sim pins ONE engine for the whole run. Both the cert
        // provisioning below and the SAB-RPC dispatcher must operate on the
        // same softhsm instance — handles from one module are meaningless in
        // another — so moduleRef.current is replaced globally here rather than
        // following the user's HsmContext engine selector.
        //
        // That engine is the Rust build. It used to be the C++ fork, on the
        // grounds that "the Rust build stubs C_SetAttributeValue
        // (→ CKR_NOT_IMPL=0x70)" — which we need, because CKA_ID must be set
        // to SHA-1(raw_pubkey_bytes) on ML-DSA keys after keygen so charon's
        // pkcs11 plugin can find the private key by KEYID_PUBKEY_SHA1
        // fingerprint at IKE_AUTH time. That claim came from a capability map
        // in a duplicate loader that had drifted from the engine, not from the
        // engine itself; e2e/rust-setattributevalue.local.spec.ts drives the
        // shipped Rust wasm and round-trips CKA_ID through
        // C_SetAttributeValue to keep the correction honest.
        const rawM = await getSoftHSMRustModule()
        if (moduleRef.current && moduleRef.current !== rawM) {
          strongSwanEngine.dispatchLog({
            level: 'info',
            text: '[CERT] Pinning the VPN run to the softhsmv3 Rust engine (cert provisioning and the RPC dispatcher must share one instance).',
          })
        }
        moduleRef.current = rawM
        rawM._C_Initialize(0) // idempotent — CKR_CRYPTOKI_ALREADY_INITIALIZED is OK

        const getRawSlots = (M: typeof rawM) => {
          const MAX = 32
          const listPtr = M._malloc(MAX * 4)
          const cntPtr = M._malloc(4)
          M.setValue(cntPtr, MAX, 'i32')
          const rv = M._C_GetSlotList(0, listPtr, cntPtr) >>> 0
          const cnt = rv === 0 ? M.getValue(cntPtr, 'i32') >>> 0 : 0
          const ids: number[] = []
          for (let i = 0; i < cnt; i++) ids.push(M.getValue(listPtr + i * 4, 'i32') >>> 0)
          M._free(listPtr)
          M._free(cntPtr)
          return ids
        }
        const ensureEmptySlot = (M: typeof rawM) => {
          const cntPtr = M._malloc(4)
          M._C_GetSlotList(0, 0, cntPtr)
          M._free(cntPtr)
        }

        // Single-slot pattern (mirroring the working ML-KEM flow): charon's
        // pkcs11_manager only enumerates one token-present slot when the
        // engine doesn't auto-extend on probe. Putting BOTH initiator and
        // responder ML-DSA keypairs in the SAME slot means charon's
        // find_lib_by_keyid (after KEYID_PUBKEY_SHA1 fingerprint computation)
        // can locate either key by its CKA_ID. Each role gets its own
        // CKA_ID = SHA-1(its_own_pubkey) via the post-keygen
        // C_SetAttributeValue step in updateMlDsaCkaId.
        ensureEmptySlot(rawM)
        const slots0 = getRawSlots(rawM)
        const sharedSlot = slots0[slots0.length - 1]
        hsm_initToken(rawM, sharedSlot, '1234', 'PQC VPN Tokens')
        forgetSlot(sharedSlot)
        const realInitSlot = sharedSlot
        const realRespSlot = sharedSlot
        const hSessInit = hsm_openUserSession(rawM, sharedSlot, '1234', 'user1234')
        const hSessResp = hSessInit

        vpnSlotsRef.current = { init: realInitSlot, resp: realRespSlot }
        hSessionRef.current = hSessInit
        serverSessionRef.current = hSessResp
        vpnRpcInitRef.current = true
        if (!moduleRef.current) moduleRef.current = rawM
      }

      // ── 2. Generate key pairs on softhsmv3 (RSA or ML-DSA per UI selection) ─────
      const M = moduleRef.current!
      const hSessInit = hSessionRef.current
      const hSessResp = serverSessionRef.current
      const { init: realInitSlot, resp: realRespSlot } = vpnSlotsRef.current
      const ts = new Date().toISOString()

      type RsaVariant = 'RSA-2048' | 'RSA-3072' | 'RSA-4096'
      const provisionKeys = (
        alg: string,
        size: string,
        rsaChoice: string,
        hSess: number,
        label: string
      ): {
        pubHandle: number
        privHandle: number
        family: 'rsa' | 'ml-dsa'
        variant: RsaVariant | 'ML-DSA-44' | 'ML-DSA-65' | 'ML-DSA-87'
        mldsaVariant?: 44 | 65 | 87
        keyId?: Uint8Array
      } => {
        if (alg === 'ML-DSA') {
          const v = (parseInt(size, 10) as 44 | 65 | 87) || 65
          // 20-byte random CKA_ID — stamped into the key objects at keygen time and
          // into the X.509 SubjectKeyIdentifier extension so strongSwan's pkcs11
          // plugin can locate the private key via C_FindObjects({CKA_ID=ski}).
          const keyId = crypto.getRandomValues(new Uint8Array(20))
          const keys = hsm_generateMLDSAKeyPair(M, hSess, v, true, true, keyId)
          return {
            pubHandle: keys.pubHandle,
            privHandle: keys.privHandle,
            family: 'ml-dsa',
            variant: `ML-DSA-${v}` as 'ML-DSA-44' | 'ML-DSA-65' | 'ML-DSA-87',
            mldsaVariant: v,
            keyId,
          }
        }
        // Honour the size the learner picked (was fixed at 3072 whatever the menu said).
        const rsaBits = rsaBitsFromChoice(rsaChoice)
        const keys = hsm_generateRSAKeyPair(M, hSess, rsaBits, false, label, true)
        return {
          pubHandle: keys.pubHandle,
          privHandle: keys.privHandle,
          family: 'rsa',
          variant: `RSA-${rsaBits}` as RsaVariant,
        }
      }

      const initKeys = provisionKeys(
        clientAlg,
        clientSize,
        clientClassAlg,
        hSessInit,
        'vpn-initiator'
      )
      const respKeys = provisionKeys(
        serverAlg,
        serverSize,
        serverClassAlg,
        hSessResp,
        'vpn-responder'
      )

      // ── Diagnostic: dump panel softhsm slot list as charon will see it ──────────
      // Goal: confirm our VPN init/resp slots are visible to C_GetSlotList(tokenPresent=TRUE).
      // If charon enumerates only one of them, we'll see it here too.
      try {
        for (const tokenPresent of [1, 0]) {
          const cntPtr = M._malloc(4)
          M.setValue(cntPtr, 32, 'i32')
          const listPtr = M._malloc(32 * 4)
          const lrv = M._C_GetSlotList(tokenPresent, listPtr, cntPtr) >>> 0
          const cnt = lrv === 0 ? M.getValue(cntPtr, 'i32') >>> 0 : 0
          const ids: number[] = []
          for (let i = 0; i < cnt; i++) ids.push(M.getValue(listPtr + i * 4, 'i32') >>> 0)
          M._free(listPtr)
          M._free(cntPtr)
          strongSwanEngine.dispatchLog({
            level: 'info',
            text: `[DIAG] C_GetSlotList(tokenPresent=${tokenPresent}) rv=0x${lrv.toString(16)} count=${cnt} ids=[${ids.join(',')}]`,
          })
          if (tokenPresent === 1) {
            for (const id of ids) {
              // Packed wasm32 CK_TOKEN_INFO is 160 bytes. Fields we care about:
              //   label[32] @ offset 0, manufacturerID[32] @ 32, model[16] @ 64, serialNumber[16] @ 80
              const tiPtr = M._malloc(600)
              M.HEAPU8.fill(0, tiPtr, tiPtr + 600)
              const trv = M._C_GetTokenInfo(id, tiPtr) >>> 0
              const readPadded = (off: number, len: number) => {
                const bytes = M.HEAPU8.subarray(tiPtr + off, tiPtr + off + len)
                return new TextDecoder().decode(bytes).replace(/\s+$/, '').replace(/\0+$/, '')
              }
              const label = trv === 0 ? readPadded(0, 32) : '?'
              const model = trv === 0 ? readPadded(64, 16) : '?'
              M._free(tiPtr)
              strongSwanEngine.dispatchLog({
                level: 'info',
                text: `[DIAG]   slot ${id}: rv=0x${trv.toString(16)} label='${label}' model='${model}'`,
              })
            }
          }
        }
        strongSwanEngine.dispatchLog({
          level: 'info',
          text: `[DIAG] panel-side slot refs: realInitSlot=${realInitSlot} realRespSlot=${realRespSlot} hSessInit=${hSessInit} hSessResp=${hSessResp}`,
        })
      } catch (diagErr) {
        strongSwanEngine.dispatchLog({
          level: 'error',
          text: `[DIAG] slot dump failed: ${diagErr instanceof Error ? diagErr.message : String(diagErr)}`,
        })
      }

      // Named distinctly from HsmContext's registerKey (in scope via the
      // destructure above) — this is a local convenience wrapper around it,
      // not a redefinition.
      const regVpnKey = (keys: typeof initKeys, hSess: number, role: 'public' | 'private') => {
        registerKey(M, hSess, {
          handle: role === 'public' ? keys.pubHandle : keys.privHandle,
          family: keys.family,
          role,
          label: `${keys.variant} ${role === 'public' ? 'Public' : 'Private'} Key`,
          variant: keys.variant,
          engine: 'rust',
          generatedAt: ts,
          sessionHandle: hSess,
        })
      }
      regVpnKey(initKeys, hSessInit, 'public')
      regVpnKey(initKeys, hSessInit, 'private')
      regVpnKey(respKeys, hSessResp, 'public')
      regVpnKey(respKeys, hSessResp, 'private')

      strongSwanEngine.dispatchLog({
        level: 'info',
        text: `[CERT] Provisioning evaluated for softhsmv3 — initSlot=${realInitSlot} respSlot=${realRespSlot}`,
      })

      // ── 3. Build self-signed X.509 certs — private keys never leave softhsmv3 ─────
      const buildCert = async (
        keys: typeof initKeys,
        hSess: number,
        cn: string
      ): Promise<string> =>
        keys.family === 'ml-dsa'
          ? buildHsmMlDsaSelfSignedCert(
              M,
              hSess,
              keys.pubHandle,
              keys.privHandle,
              keys.mldsaVariant!,
              cn,
              'PQC-Simulation',
              keys.keyId
            )
          : buildHsmSelfSignedCert(M, hSess, keys.pubHandle, keys.privHandle, cn, 'PQC-Simulation')

      const initCert = await buildCert(initKeys, hSessInit, 'vpn-initiator')
      const respCert = await buildCert(respKeys, hSessResp, 'vpn-responder')

      const toHex = (bytes?: Uint8Array) =>
        bytes ? Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('') : undefined
      const initHex = toHex(initKeys.keyId)
      const respHex = toHex(respKeys.keyId)
      setCertData({
        initCert,
        respCert,
        initCkaId: initHex,
        respCkaId: respHex,
      })

      // Rebuild ipsec.conf with leftid=@#<hex>/rightid=@#<hex> for ML-DSA so
      // charon's get_private hits the ID_KEY_ID fast path. From each role's
      // POV: left = self, right = peer.
      if (authMode === 'dual' && initHex && respHex) {
        const newInitIpsec = buildIpsecConf(
          'initiator',
          selectedMode,
          'dual',
          allowFragmentation,
          kemSize,
          { left: initHex, right: respHex }
        )
        const newRespIpsec = buildIpsecConf(
          'responder',
          selectedMode,
          'dual',
          allowFragmentation,
          kemSize,
          { left: respHex, right: initHex }
        )
        setActiveInitIpsec(newInitIpsec)
        setActiveRespIpsec(newRespIpsec)
        strongSwanEngine.dispatchLog({
          level: 'info',
          text: `[CERT] ipsec.conf updated with leftid=@#${initHex.slice(0, 8)}…/rightid=@#${respHex.slice(0, 8)}… for ID_KEY_ID fast path.`,
        })
      }

      const algLabel = (keys: typeof initKeys) => keys.variant
      strongSwanEngine.dispatchLog({
        level: 'info',
        text: `[CERT] Certs signed by softhsmv3 — initiator=${algLabel(initKeys)} responder=${algLabel(respKeys)}. Private keys remain in HSM. Click Run IKEv2 exchange to begin.`,
      })
    } catch (err: unknown) {
      setSabError(translateCryptoError(err instanceof Error ? err.message : String(err)))
    } finally {
      setCertGenLoading(false)
    }
  }, [
    moduleRef,
    hSessionRef,
    serverSessionRef,
    vpnRpcInitRef,
    vpnSlotsRef,
    addHsmKey,
    clientAlg,
    clientSize,
    clientClassAlg,
    serverAlg,
    serverSize,
    serverClassAlg,
    selectedMode,
    kemSize,
    authMode,
    allowFragmentation,
    buildIpsecConf,
  ])

  /**
   * VPN dual-mode (ML-DSA) cert provisioning that runs against the WORKER's
   * softhsmv3 instances (one per role) — not the panel's. This ensures that
   * when charon's strongswan-pkcs11 plugin queries its local softhsm for the
   * ML-DSA private key via C_FindObjects(CKA_ID=ski) at IKE_AUTH time, the
   * key is actually there. Resolves the two-instance softhsm split called
   * out in pqctoday-hsm/CHANGELOG.md:64.
   */
  const generateCertsViaWorker = useCallback(async () => {
    setCertGenLoading(true)
    beginRun()
    try {
      // Each peer keeps its own ML-DSA parameter set (the responder used to
      // silently take the initiator's).
      const clientVariant = (parseInt(clientSize, 10) as 44 | 65 | 87) || 65
      const serverVariant = (parseInt(serverSize, 10) as 44 | 65 | 87) || 65
      // RSA sizes come from the RSA choice ("RSA-3072"), kept per peer.
      const clientLabel =
        clientAlg === 'RSA'
          ? `RSA-${rsaBitsFromChoice(clientClassAlg)}`
          : authKeyLabel(clientAlg, clientSize, clientClassAlg)
      const serverLabel =
        serverAlg === 'RSA'
          ? `RSA-${rsaBitsFromChoice(serverClassAlg)}`
          : authKeyLabel(serverAlg, serverSize, serverClassAlg)
      const slhBitsOf = (alg: string, size: string): SlhBits | null =>
        alg === 'SLH-DSA' ? (parseInt(size, 10) as SlhBits) || 128 : null

      // Pre-generate CKA_IDs BEFORE engine.init. Emscripten's getenv() reads
      // from a snapshot taken during preRun (Module instantiation, triggered
      // by INIT). Setting ENV after preRun (via START payload) is too late —
      // wasm_setup_config's getenv("WASM_LOCAL_KEYID") returns NULL and the
      // ID_KEY_ID identity branch never runs. Generating the keyIds up front
      // and passing them in INIT is the only way to get them into the C-side
      // env table by the time _main() runs.
      const initCkaId = crypto.getRandomValues(new Uint8Array(20))
      const respCkaId = crypto.getRandomValues(new Uint8Array(20))
      const toHex = (b: Uint8Array) =>
        Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('')
      // Composite keys are not in the token, so they have no CKA_ID identity: the daemons name
      // each other by key fingerprint (empty key ids leave WASM_LOCAL/REMOTE_KEYID unset).
      const initKeyIdHex = compositeRun ? '' : toHex(initCkaId)
      const respKeyIdHex = compositeRun ? '' : toHex(respCkaId)

      // Step 1: Spawn workers in spawn-only mode (token init via wasm_hsm_init
      // alg_type=2 → no RSA keygen). Configs include strongswan.conf,
      // ipsec.conf, ipsec.secrets but NOT the cert files yet — we'll write
      // them via writeFiles after they're built.
      const initSecrets = `: PSK "${clientPsk}"\n`
      const respSecrets = `: PSK "${serverPsk}"\n`

      // Rebuild ipsec.conf inline with auth='dual' so the conf charon reads
      // has leftauth=pubkey + leftcert=... — bypasses any staleness in
      // activeInitIpsec/activeRespIpsec state. Same call signature as the
      // useEffect at line 954 uses; verified at line 908.
      const initIpsec = buildIpsecConf(
        'initiator',
        selectedMode,
        'dual',
        allowFragmentation,
        kemSize
      )
      const respIpsec = buildIpsecConf(
        'responder',
        selectedMode,
        'dual',
        allowFragmentation,
        kemSize
      )

      strongSwanEngine.dispatchLog({
        level: 'info',
        text: `[CERT-WORKER] Spawning workers (spawn-only) for in-worker key provisioning... (ipsec.conf=${initIpsec.length} chars dual-mode)`,
      })
      strongSwanEngine.setKeySpec(2, 0, 0) // alg_type=2 → token init only
      const ready = strongSwanEngine.init(
        {
          'strongswan.conf': activeInitConfig,
          'ipsec.conf': initIpsec,
          'ipsec.secrets': initSecrets,
        },
        {
          'strongswan.conf': activeRespConfig,
          'ipsec.conf': respIpsec,
          'ipsec.secrets': respSecrets,
        },
        { initPsk: clientPsk, respPsk: serverPsk },
        false,
        selectedMode === 'pure-pqc' || selectedMode === 'hybrid' ? 1 : 0,
        {
          phase: 'spawn-only',
          authMode: 'dual',
          keyIds: { initKeyId: initKeyIdHex, respKeyId: respKeyIdHex },
          compositeKeys: compositeRun,
          // Real KEM-size wiring (2026-08-31): ENV must be set by preRun, before
          // _main() runs — this spawn-only init is the ONLY init() call in the
          // dual+ML-DSA flow (dualWorkerReadyRef's later start() reuses these
          // already-spawned workers), so kemOverride has to land here to take
          // effect for that flow at all.
          kemOverride: kemOverrideProposal,
          ppk: ppkOptions,
          rekey: rekeyOptions,
        }
      )
      await ready
      strongSwanEngine.dispatchLog({
        level: 'info',
        text: `[CERT-WORKER] Workers ready. Provisioning ${clientLabel} and ${serverLabel} keys + certs in each worker's token...`,
      })

      // Step 2: For each role, open a session, login, generate ML-DSA keypair,
      // extract pubkey bytes, build TBS + sign via worker.
      // softhsmv3 slot IDs: wasm_hsm_init initializes slot 0 (charon-left)
      // for initiator and slot 1 (charon-right) for responder.
      const provisionRole = async (
        role: 'initiator' | 'responder',
        cn: string,
        ckaId: Uint8Array,
        variant: 44 | 65 | 87,
        rsaBits: 2048 | 3072 | 4096 | null,
        slhBits: SlhBits | null
      ): Promise<{ certPem: string; ckaId: Uint8Array }> => {
        if (compositeRun) {
          // The daemon builds the composite key and a self-signed certificate itself and writes
          // them to its own filesystem; the token is not involved.
          const variantInfo = compositeVariant(role === 'initiator' ? clientSize : serverSize)
          const gen = await strongSwanEngine.pkcs11(
            role,
            'wasm_gen_composite',
            {
              type: variantInfo.id,
              dn: `CN=${cn}, O=PQC-Simulation`,
              days: 3650,
              keyPath: `/etc/ipsec.d/private/${role}.key`,
              certPath: `/etc/ipsec.d/certs/${role}.crt`,
              ca: false,
            },
            300_000
          )
          if (gen.rv !== 0)
            throw new Error(`${role} composite key and certificate generation failed`)
          strongSwanEngine.dispatchLog({
            level: 'info',
            text: `[CERT-WORKER] ${role} ${variantInfo.id}: composite key held in the daemon (not in the token), certificate ${(gen.data.pem as string).length} chars of PEM`,
          })
          return { certPem: gen.data.pem as string, ckaId }
        }
        // softhsmv3's slot IDs are NOT 0/1 — wasm_hsm_init discovers
        // empty slots via C_GetSlotList. Ask the worker for the actual IDs
        // (only token-present slots).
        const list = await strongSwanEngine.pkcs11(role, 'C_GetSlotList', {
          tokenPresent: true,
        })
        if (list.rv !== 0) throw new Error(`${role} C_GetSlotList rv=0x${list.rv.toString(16)}`)
        const slotIds = (list.data.slots as number[]) || []
        if (slotIds.length === 0) throw new Error(`${role} C_GetSlotList returned no slots`)
        const slot = slotIds[0] // use the first token-present slot for our keys
        strongSwanEngine.dispatchLog({
          level: 'info',
          text: `[CERT-WORKER] ${role} discovered slot=${slot} (of ${slotIds.length} initialized)`,
        })
        const open = await strongSwanEngine.pkcs11(role, 'C_OpenSession', { slot })
        if (open.rv !== 0) throw new Error(`${role} C_OpenSession rv=0x${open.rv.toString(16)}`)
        const hSess = open.data.hSess as number

        const login = await strongSwanEngine.pkcs11(role, 'C_Login', {
          hSess,
          userType: 1,
          pin: '1234',
        })
        // CKR_USER_ALREADY_LOGGED_IN (0x100) is OK — token was already logged
        // in by wasm_hsm_init's setup path.
        if (login.rv !== 0 && login.rv !== 0x100)
          throw new Error(`${role} C_Login rv=0x${login.rv.toString(16)}`)

        if (rsaBits !== null) {
          // RSA: generated and used inside this worker's token, like ML-DSA, so
          // charon can find the private key at IKE_AUTH. Key generation at 4096
          // bits can take a while in WASM, hence the longer wait.
          const genRsa = await strongSwanEngine.pkcs11(
            role,
            'C_GenerateKeyPair_RSA',
            { hSess, bits: rsaBits, ckaId: Array.from(ckaId) },
            300_000
          )
          if (genRsa.rv !== 0)
            throw new Error(`${role} C_GenerateKeyPair (RSA) rv=0x${genRsa.rv.toString(16)}`)
          const hPubRsa = genRsa.data.hPub as number
          const hPriRsa = genRsa.data.hPri as number
          const readAttr = async (attrType: number) => {
            const r = await strongSwanEngine.pkcs11(role, 'C_GetAttributeValue', {
              hSess,
              hObj: hPubRsa,
              attrType,
            })
            if (r.rv !== 0) throw new Error(`${role} C_GetAttributeValue rv=0x${r.rv.toString(16)}`)
            return new Uint8Array(r.data.value as number[])
          }
          const modulus = await readAttr(0x00000120) // CKA_MODULUS
          const exponent = await readAttr(0x00000122) // CKA_PUBLIC_EXPONENT
          const tbsDer = buildRsaTbsCertificate(modulus, exponent, cn, 'PQC-Simulation', ckaId)
          const signed = await strongSwanEngine.pkcs11(role, 'C_Sign_RSA', {
            hSess,
            hPri: hPriRsa,
            data: Array.from(tbsDer),
          })
          if (signed.rv !== 0) throw new Error(`${role} C_Sign rv=0x${signed.rv.toString(16)}`)
          const rsaCertPem = assembleRsaCertificatePem(
            tbsDer,
            new Uint8Array(signed.data.sig as number[])
          )
          const rsaTs = new Date().toISOString()
          const rsaSlotId = role === 'initiator' ? 0 : 1
          for (const [handle, keyRole] of [
            [hPubRsa, 'public'],
            [hPriRsa, 'private'],
          ] as const) {
            addHsmKey({
              handle,
              family: 'rsa',
              role: keyRole,
              label: `RSA-${rsaBits} ${keyRole === 'public' ? 'Public' : 'Private'} Key (worker)`,
              variant: `RSA-${rsaBits}`,
              wasmContext: role === 'initiator' ? 'worker-init' : 'worker-resp',
              engine: 'rust',
              generatedAt: rsaTs,
              slotId: rsaSlotId,
              sessionHandle: hSess,
              uniqueId: `worker:${role}:${hSess}:${handle}`,
            })
          }
          return { certPem: rsaCertPem, ckaId }
        }

        if (slhBits !== null) {
          // SLH-DSA (FIPS 205): same shape as ML-DSA. The key is made and used inside this
          // daemon's own token; the page builds the TBS and the token signs it.
          const slhName = `SLH-DSA-SHA2-${slhBits}s`
          const genSlh = await strongSwanEngine.pkcs11(
            role,
            'C_GenerateKeyPair_SLHDSA',
            { hSess, variant: slhBits, ckaId: Array.from(ckaId) },
            300_000
          )
          if (genSlh.rv !== 0)
            throw new Error(`${role} C_GenerateKeyPair_SLHDSA rv=0x${genSlh.rv.toString(16)}`)
          const hPubSlh = genSlh.data.hPub as number
          const hPriSlh = genSlh.data.hPri as number
          const slhVal = await strongSwanEngine.pkcs11(role, 'C_GetAttributeValue', {
            hSess,
            hObj: hPubSlh,
            attrType: 0x00000011,
          })
          if (slhVal.rv !== 0)
            throw new Error(`${role} C_GetAttributeValue rv=0x${slhVal.rv.toString(16)}`)
          const slhPub = new Uint8Array(slhVal.data.value as number[])
          const slhCertPem = await buildMlDsaSelfSignedCertAsync(
            slhPub,
            { oid: SLH_DSA_OID[slhBits], der: SLH_DSA_ALG_DER[slhBits] },
            cn,
            'PQC-Simulation',
            async (tbs) => {
              const r = await strongSwanEngine.pkcs11(
                role,
                'C_Sign_SLHDSA',
                { hSess, hPri: hPriSlh, data: Array.from(tbs) },
                300_000
              )
              if (r.rv !== 0) throw new Error(`${role} C_Sign rv=0x${r.rv.toString(16)}`)
              const sig = new Uint8Array(r.data.sig as number[])
              strongSwanEngine.dispatchLog({
                level: 'info',
                text: `[CERT-WORKER] ${role} ${slhName}: certificate signed in the token, signature ${sig.length} B, public key ${slhPub.length} B`,
              })
              return sig
            },
            ckaId
          )
          const slhTs = new Date().toISOString()
          const slhSlotId = role === 'initiator' ? 0 : 1
          for (const [handle, keyRole] of [
            [hPubSlh, 'public'],
            [hPriSlh, 'private'],
          ] as const) {
            addHsmKey({
              handle,
              family: 'slh-dsa',
              role: keyRole,
              label: `${slhName} ${keyRole === 'public' ? 'Public' : 'Private'} Key (worker)`,
              variant: slhName,
              engine: 'rust',
              generatedAt: slhTs,
              slotId: slhSlotId,
              sessionHandle: hSess,
              uniqueId: `worker:${role}:${hSess}:${handle}`,
            })
          }
          return { certPem: slhCertPem, ckaId }
        }

        const gen = await strongSwanEngine.pkcs11(role, 'C_GenerateKeyPair_MLDSA', {
          hSess,
          variant,
          ckaId: Array.from(ckaId),
        })
        if (gen.rv !== 0)
          throw new Error(`${role} C_GenerateKeyPair_MLDSA rv=0x${gen.rv.toString(16)}`)
        const hPub = gen.data.hPub as number
        const hPri = gen.data.hPri as number

        // Extract raw ML-DSA public-key bytes via C_GetAttributeValue(CKA_VALUE).
        // Worker's CKA_EXTRACTABLE=TRUE on the public key allows this.
        const CKA_VALUE = 0x00000011
        const getVal = await strongSwanEngine.pkcs11(role, 'C_GetAttributeValue', {
          hSess,
          hObj: hPub,
          attrType: CKA_VALUE,
        })
        if (getVal.rv !== 0)
          throw new Error(`${role} C_GetAttributeValue rv=0x${getVal.rv.toString(16)}`)
        const pubKeyBytes = new Uint8Array(getVal.data.value as number[])

        const certPem = await buildMlDsaSelfSignedCertAsync(
          pubKeyBytes,
          variant,
          cn,
          'PQC-Simulation',
          async (tbs) => {
            const r = await strongSwanEngine.pkcs11(role, 'C_Sign_MLDSA', {
              hSess,
              hPri,
              data: Array.from(tbs),
            })
            if (r.rv !== 0) throw new Error(`${role} C_Sign rv=0x${r.rv.toString(16)}`)
            return new Uint8Array(r.data.sig as number[])
          },
          ckaId
        )

        // Surface keys in the HSM panel for visibility. These are worker-RPC
        // keys (strongSwanEngine.pkcs11 dispatch, no panel M in scope) — same
        // out-of-scope-for-UID-resolution case as the trace-event handler
        // above; synthesize an identity from (session, handle) instead.
        const ts = new Date().toISOString()
        const workerSlotId = role === 'initiator' ? 0 : 1
        addHsmKey({
          handle: hPub,
          family: 'ml-dsa',
          role: 'public',
          label: `ML-DSA-${variant} Public Key (worker)`,
          variant: `ML-DSA-${variant}` as 'ML-DSA-44' | 'ML-DSA-65' | 'ML-DSA-87',
          engine: 'rust',
          generatedAt: ts,
          slotId: workerSlotId,
          sessionHandle: hSess,
          uniqueId: `worker:${role}:${hSess}:${hPub}`,
        })
        addHsmKey({
          handle: hPri,
          family: 'ml-dsa',
          role: 'private',
          label: `ML-DSA-${variant} Private Key (worker)`,
          variant: `ML-DSA-${variant}` as 'ML-DSA-44' | 'ML-DSA-65' | 'ML-DSA-87',
          engine: 'rust',
          generatedAt: ts,
          slotId: workerSlotId,
          sessionHandle: hSess,
          uniqueId: `worker:${role}:${hSess}:${hPri}`,
        })

        return { certPem, ckaId }
      }

      const initResult = await provisionRole(
        'initiator',
        'vpn-initiator',
        initCkaId,
        clientVariant,
        clientAlg === 'RSA' ? rsaBitsFromChoice(clientClassAlg) : null,
        slhBitsOf(clientAlg, clientSize)
      )
      const respResult = await provisionRole(
        'responder',
        'vpn-responder',
        respCkaId,
        serverVariant,
        serverAlg === 'RSA' ? rsaBitsFromChoice(serverClassAlg) : null,
        slhBitsOf(serverAlg, serverSize)
      )

      // Step 3: Land cert PEMs in BOTH workers (each peer needs its own cert
      // and the other peer's cert for trust).
      // Mirror demo: the INITIATOR is handed a different certificate for the responder. The
      // responder then accepts the initiator and may log "established" before the initiator
      // rejects the responder's AUTH.
      let respCertSeenByInitiator = respResult.certPem
      if (compositeRun && compositeWrongRespCert) {
        const other = await strongSwanEngine.pkcs11(
          'initiator',
          'wasm_gen_composite',
          {
            type: compositeVariant(serverSize).id,
            dn: 'CN=other-responder, O=PQC-Simulation',
            days: 3650,
            keyPath: '/tmp/other-responder.key',
            certPath: '/tmp/other-responder.crt',
            ca: false,
          },
          300_000
        )
        if (other.rv !== 0) throw new Error('initiator could not make the substitute certificate')
        respCertSeenByInitiator = other.data.pem as string
        strongSwanEngine.dispatchLog({
          level: 'info',
          text: '[CERT-WORKER] initiator was given a different certificate for the responder (refusal demo)',
        })
      }
      strongSwanEngine.writeFiles('initiator', {
        '/etc/ipsec.d/certs/initiator.crt': initResult.certPem,
        '/etc/ipsec.d/certs/responder.crt': respCertSeenByInitiator,
      })
      // Refusal demo: the responder is handed a DIFFERENT composite certificate as "the
      // initiator's" (same variant, another key), so it holds no trusted key for the signer.
      let initCertSeenByResponder = initResult.certPem
      if (compositeRun && compositeWrongCert) {
        const other = await strongSwanEngine.pkcs11(
          'responder',
          'wasm_gen_composite',
          {
            type: compositeVariant(clientSize).id,
            dn: 'CN=other-initiator, O=PQC-Simulation',
            days: 3650,
            keyPath: '/tmp/other-initiator.key',
            certPath: '/tmp/other-initiator.crt',
            ca: false,
          },
          300_000
        )
        if (other.rv !== 0) throw new Error('responder could not make the substitute certificate')
        initCertSeenByResponder = other.data.pem as string
        strongSwanEngine.dispatchLog({
          level: 'info',
          text: '[CERT-WORKER] responder was given a different certificate for the initiator (refusal demo)',
        })
      }
      strongSwanEngine.writeFiles('responder', {
        '/etc/ipsec.d/certs/responder.crt': respResult.certPem,
        '/etc/ipsec.d/certs/initiator.crt': initCertSeenByResponder,
      })

      setCertData({
        initCert: initResult.certPem,
        respCert: respResult.certPem,
        initCkaId: initKeyIdHex,
        respCkaId: respKeyIdHex,
      })

      dualWorkerReadyRef.current = true
      strongSwanEngine.dispatchLog({
        level: 'info',
        text: `[CERT-WORKER] ${clientLabel} (initiator) and ${serverLabel} (responder) certs provisioned ${compositeRun ? 'in the daemons' : 'in worker softhsm'}. Click Run IKEv2 exchange.`,
      })
    } catch (err: unknown) {
      const msg = translateCryptoError(err instanceof Error ? err.message : String(err))
      strongSwanEngine.dispatchLog({ level: 'error', text: `[CERT-WORKER] ${msg}` })
      // A strongSwan load failure already shows in the status badge with a
      // Retry button; it is not a browser-support problem.
      if (strongSwanEngine.getState() !== 'ERROR') setSabError(msg)
    } finally {
      setCertGenLoading(false)
    }
  }, [
    clientAlg,
    serverAlg,
    clientClassAlg,
    serverClassAlg,
    activeInitConfig,
    activeRespConfig,
    addHsmKey,
    allowFragmentation,
    buildIpsecConf,
    clientPsk,
    clientSize,
    selectedMode,
    kemSize,
    kemOverrideProposal,
    ppkOptions,
    rekeyOptions,
    beginRun,
    compositeRun,
    compositeWrongCert,
    compositeWrongRespCert,
    serverPsk,
    serverSize,
  ])

  // Retry after the engine reports ERROR: full reset (terminates the workers,
  // closes this panel's sessions), then re-run the step that loads strongSwan.
  // Certificate mode loads it in Generate Certs; PSK mode loads it in Start
  // Daemon, which is clicked once the reset has re-rendered the idle controls.
  const startDaemonBtnRef = useRef<HTMLButtonElement>(null)
  const [retryStartPending, setRetryStartPending] = useState(false)
  const handleRetry = useCallback(() => {
    setSabError(null)
    handleReset()
    if (authMode === 'dual') {
      void generateCertsViaWorker()
    } else {
      setRetryStartPending(true)
    }
  }, [handleReset, authMode, generateCertsViaWorker])
  useEffect(() => {
    if (!retryStartPending || ssState !== 'UNINITIALIZED' || currentStep !== 0) return
    setRetryStartPending(false)
    startDaemonBtnRef.current?.click()
  }, [retryStartPending, ssState, currentStep])

  // Benchmark keygen + self-sign across RSA-3072 and ML-DSA-{44,65,87}.
  // Reuses the initiator session if already initialized; otherwise initializes it first.
  const benchmarkBlocked =
    authMode === 'dual' && [clientAlg, serverAlg].some((a) => a === 'SLH-DSA' || a === 'COMPOSITE')
  const runBenchmarkMatrix = useCallback(async () => {
    setBenchmarkRunning(true)
    try {
      // Ensure a session exists (piggyback on generateCerts's init flow if needed)
      if (!vpnRpcInitRef.current) {
        await generateCerts()
      }
      const M = moduleRef.current
      const hSess = hSessionRef.current
      if (!M || !hSess) {
        setSabError('HSM session not ready for benchmarking.')
        return
      }

      type Combo =
        { label: string; kind: 'rsa' } | { label: string; kind: 'mldsa'; variant: 44 | 65 | 87 }
      const combos: Combo[] = [
        { label: 'RSA-3072', kind: 'rsa' },
        { label: 'ML-DSA-44', kind: 'mldsa', variant: 44 },
        { label: 'ML-DSA-65', kind: 'mldsa', variant: 65 },
        { label: 'ML-DSA-87', kind: 'mldsa', variant: 87 },
      ]

      const out: Array<{
        algorithm: string
        keygenMs: number
        signMs: number
        certBytes: number
        pubBytes: number
      }> = []

      for (const combo of combos) {
        const t0 = performance.now()
        const keys =
          combo.kind === 'rsa'
            ? hsm_generateRSAKeyPair(M, hSess, 3072, false, `bench-${combo.label}`, true)
            : hsm_generateMLDSAKeyPair(
                M,
                hSess,
                combo.variant,
                true,
                true,
                crypto.getRandomValues(new Uint8Array(20))
              )
        const keygenMs = performance.now() - t0

        const t1 = performance.now()
        const certPem =
          combo.kind === 'rsa'
            ? buildHsmSelfSignedCert(
                M,
                hSess,
                keys.pubHandle,
                keys.privHandle,
                `bench-${combo.label}`,
                'Bench'
              )
            : buildHsmMlDsaSelfSignedCert(
                M,
                hSess,
                keys.pubHandle,
                keys.privHandle,
                combo.variant,
                `bench-${combo.label}`,
                'Bench',
                crypto.getRandomValues(new Uint8Array(20))
              )
        const signMs = performance.now() - t1

        const certBytes = new TextEncoder().encode(certPem).length
        // ML-DSA public-key sizes per FIPS 204; RSA-3072 SPKI ≈ 398 B
        const MLDSA_PK: Record<44 | 65 | 87, number> = { 44: 1312, 65: 1952, 87: 2592 }
        const pubBytes = combo.kind === 'rsa' ? 398 : MLDSA_PK[combo.variant]

        out.push({
          algorithm: combo.label,
          keygenMs: Math.round(keygenMs * 10) / 10,
          signMs: Math.round(signMs * 10) / 10,
          certBytes,
          pubBytes,
        })
      }

      setBenchmarkResults(out)
    } catch (err: unknown) {
      setSabError(translateCryptoError(err instanceof Error ? err.message : String(err)))
    } finally {
      setBenchmarkRunning(false)
    }
  }, [generateCerts, moduleRef, hSessionRef, vpnRpcInitRef])

  const inspectCert = useCallback(
    async (role: 'initiator' | 'responder') => {
      if (!certData) return
      const pem = role === 'initiator' ? certData.initCert : certData.respCert
      try {
        const res = await openSSLService.execute('openssl x509 -noout -text -in cert.pem', [
          { name: 'cert.pem', data: new TextEncoder().encode(pem) },
        ])
        setCertInspectorText(res.stdout || 'No output from openssl x509')
      } catch (err: unknown) {
        setCertInspectorText(translateCryptoError(err instanceof Error ? err.message : String(err)))
      }
      setShowCertInspector(true)
    },
    [certData]
  )

  const handleModeChange = useCallback(
    (mode: IKEv2Mode) => {
      // Destroy running daemon — config changes require restart
      strongSwanEngine.destroy()
      setSsLogs([])
      setRunSnapshot(null)
      setSelectedMode(mode)
      setIkeSuite('default')
      setCurrentStep(0)
      setCharonFailed(false)
      // Reset VPN slot state so the next Start Daemon initializes fresh slots for the new mode.
      // Without this, stale vpnSlotsRef from a previous dual-auth run (e.g., {init:2,resp:3})
      // would be used for pure-PQC mode, causing wrong session mapping.
      vpnRpcInitRef.current = false
      vpnSlotsRef.current = { init: 0, resp: 1 }
      for (const hSess of vpnStateRef.current.sessions.keys()) forgetSession(hSess)
      forgetSession(hSessionRef.current)
      forgetSession(serverSessionRef.current)
      vpnStateRef.current.sessions.clear()
      setCertData(null)
      setKemSecrets({})
    },
    [vpnRpcInitRef, vpnSlotsRef, forgetSession, hSessionRef, serverSessionRef]
  )

  // Same full reset as handleModeChange — a KEM size change is a proposal
  // change just like a mode change, and stale kemSecrets/certData/slot state
  // from a previous size would otherwise mislabel the next run's results.
  const handleKemSizeChange = useCallback(
    (size: KemSize) => {
      strongSwanEngine.destroy()
      setSsLogs([])
      setRunSnapshot(null)
      setKemSize(size)
      setIkeSuite('default')
      setCurrentStep(0)
      setCharonFailed(false)
      vpnRpcInitRef.current = false
      vpnSlotsRef.current = { init: 0, resp: 1 }
      for (const hSess of vpnStateRef.current.sessions.keys()) forgetSession(hSess)
      forgetSession(hSessionRef.current)
      forgetSession(serverSessionRef.current)
      vpnStateRef.current.sessions.clear()
      setCertData(null)
      setKemSecrets({})
    },
    [vpnRpcInitRef, vpnSlotsRef, forgetSession, hSessionRef, serverSessionRef]
  )

  // The CNSA 2.0 profile draft's algorithms: hybrid with P-384 then ML-KEM-1024, AES-256-GCM and
  // SHA-384 for IKE, ML-DSA-87 certificates on both peers.
  const applyCnsaProfile = useCallback(() => {
    handleModeChange('hybrid')
    setKemSize(1024)
    setResponderKemSize(null)
    setAuthMode('dual')
    setClientAlg('ML-DSA')
    setClientSize('87')
    setServerAlg('ML-DSA')
    setServerSize('87')
    setAllowFragmentation(true)
    setIkeSuite('cnsa2')
  }, [handleModeChange])

  // An exercise (or ?vpnPreset=) opens the panel with its options chosen. Runs once.
  const presetRef = React.useRef<VpnPreset | undefined>(
    VPN_PRESETS.find((id) => id === new URLSearchParams(window.location.search).get('vpnPreset')) ??
      initialPreset
  )
  React.useEffect(() => {
    const preset = presetRef.current
    presetRef.current = undefined
    if (!preset) return
    const bothPeers = (alg: string, size: string) => {
      setAuthMode('dual')
      setClientAlg(alg)
      setClientSize(size)
      setServerAlg(alg)
      setServerSize(size)
    }
    if (preset === 'ml-dsa') bothPeers('ML-DSA', '65')
    if (preset === 'slh-dsa') bothPeers('SLH-DSA', '128')
    if (preset === 'composite') bothPeers('COMPOSITE', COMPOSITE_VARIANTS[0].id)
    if (preset === 'ppk') {
      setPpkEnabled(true)
      setPpkRequired(true)
    }
    if (preset === 'rekey') setRekeyEnabled(true)
    if (preset === 'cnsa2') applyCnsaProfile()
  }, [applyCnsaProfile])

  // E2E autostart: click Start Daemon automatically when ?vpnAutostart=1
  React.useEffect(() => {
    if (!autostartRef.current) return
    autostartRef.current = false // one-shot
    const timer = setTimeout(() => {
      const btn = document.querySelector<HTMLButtonElement>('[data-testid="vpn-start-daemon"]')
      if (btn && !btn.disabled) btn.click()
    }, 2000) // wait for panel to fully render
    return () => clearTimeout(timer)
  }, [])

  // E2E cert+daemon autostart: ?vpnCertAutostart=1 — clicks Generate Certs, then polls
  // until Start Daemon is enabled and clicks it. Used for zero-click dual auth E2E tests.
  React.useEffect(() => {
    if (!certAutostartRef.current) return
    certAutostartRef.current = false // one-shot
    const t1 = setTimeout(() => {
      const btn = document.querySelector<HTMLButtonElement>('[data-testid="vpn-gen-certs"]')
      if (btn && !btn.disabled) btn.click()
    }, 2000)
    const poll = setInterval(() => {
      const startBtn = document.querySelector<HTMLButtonElement>('[data-testid="vpn-start-daemon"]')
      if (startBtn && !startBtn.disabled) {
        clearInterval(poll)
        startBtn.click()
      }
    }, 1000)
    const safety = setTimeout(() => clearInterval(poll), 120_000)
    return () => {
      clearTimeout(t1)
      clearInterval(poll)
      clearTimeout(safety)
    }
  }, [])

  return (
    <div className="space-y-6">
      <ChromiumGateBanner feature="PQC VPN simulation" />

      {vpnKemProposalOverride && (
        <p
          role="note"
          aria-label="Custom VPN proposal scope"
          className="text-xs text-muted-foreground border border-border rounded-lg p-3 break-words"
        >
          Custom proposal requested: <code>{vpnKemProposalOverride}</code>. The normal-mode
          descriptions, exchange diagram and generated configurations below are selector examples,
          not a record of this custom negotiation. Inspect the actual negotiation trace; no exchange
          order or secret assignment is inferred from the raw override.
        </p>
      )}

      {/* Learn section — mirrors SshSimulationPanel's SshLearnSection placement */}
      <VpnLearnSection />

      {/* Scope-transparency banner — what is real vs. simulated in this panel */}
      <div className="p-3 border border-border rounded-lg bg-muted/20 text-xs">
        <div className="font-bold text-foreground mb-2 flex items-center gap-2">
          <ShieldAlert size={14} className="text-status-info" />
          What is real vs. simulated in this panel
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1 text-muted-foreground">
          <div>
            <span className="inline-block px-1.5 py-0.5 rounded type-small bg-status-success/15 text-status-success border border-status-success/30 mr-1">
              REAL
            </span>
            PKCS#11 v3.2 on <strong>softhsmv3 WASM</strong>: key generation, C_Sign,
            C_EncapsulateKey, C_DecapsulateKey.
          </div>
          <div>
            <span className="inline-block px-1.5 py-0.5 rounded type-small bg-status-success/15 text-status-success border border-status-success/30 mr-1">
              REAL
            </span>
            RSA-2048/3072/4096, ML-DSA-44/65/87 and SLH-DSA-SHA2-128s/192s/256s key generation and
            self-signed X.509 on the HSM; SKID/CKA_ID wired for PKCS#11 lookup. Composite ML-DSA
            keys and certificates are made inside the VPN daemon instead, because strongSwan 6.2.0
            cannot use composite keys from a token.
          </div>
          <div>
            <span className="inline-block px-1.5 py-0.5 rounded type-small bg-status-success/15 text-status-success border border-status-success/30 mr-1">
              REAL
            </span>
            Charon (strongSwan 6.2.0): proposal parser (ML-KEM transforms 35/36/37) and certificate
            loader (RFC 9881 ML-DSA OIDs, RFC 10073 composites). SLH-DSA certificates use support
            added in this build; the strongSwan 6.2.0 release notes do not list SLH-DSA.
          </div>
          <div>
            <span className="inline-block px-1.5 py-0.5 rounded type-small bg-status-success/15 text-status-success border border-status-success/30 mr-1">
              REAL
            </span>
            Options: the RFC 8784 post-quantum pre-shared key and the timed rekey (CREATE_CHILD_SA,
            with IKE_FOLLOWUP_KE in hybrid mode) run in the daemons; the proof panel quotes their
            own log lines.
          </div>
          <div>
            <span className="inline-block px-1.5 py-0.5 rounded type-small bg-status-success/15 text-status-success border border-status-success/30 mr-1">
              REAL
            </span>
            Cross-worker ML-KEM round-trip (Alice/Bob workers share a real 32 B secret). OpenSSL{' '}
            <code>x509 -text</code> cert inspector.
          </div>
          <div>
            <span className="inline-block px-1.5 py-0.5 rounded type-small bg-status-success/15 text-status-success border border-status-success/30 mr-1">
              REAL
            </span>
            IKE wire protocol: charon serializes real IKE_SA_INIT / IKE_INTERMEDIATE / IKE_AUTH
            messages and exchanges them between the two workers over a SharedArrayBuffer wire —
            inspect the bytes in Message sequence. (The step diagram&apos;s payload sizes are a
            teaching model from <code className="type-small mx-0.5">ikev2Constants.ts</code>.)
          </div>
          <div>
            <span className="inline-block px-1.5 py-0.5 rounded type-small bg-status-success/15 text-status-success border border-status-success/30 mr-1">
              Capture limit
            </span>
            Fragmentation settings request RFC 7383 behavior. A retained SKF header alone does not
            establish peer support negotiation, fragment validity or successful reassembly. Evaluate
            those capabilities with packet and peer outcome checks in your production tools.
          </div>
          <div>
            <span className="inline-block px-1.5 py-0.5 rounded type-small bg-status-success/15 text-status-success border border-status-success/30 mr-1">
              REAL
            </span>
            CHILD_SA: negotiated in IKE_AUTH with real ESP key derivation (SPIs come from a stub
            kernel). No ESP data plane yet — no user traffic actually crosses the tunnel.
          </div>
          <div>
            <span className="inline-block px-1.5 py-0.5 rounded type-small bg-status-warning/15 text-status-warning border border-status-warning/30 mr-1">
              Simulated
            </span>
            Step auto-advance: driven by log-string heuristics, not by charon bus events.
          </div>
          <div>
            <span className="inline-block px-1.5 py-0.5 rounded type-small bg-status-success/15 text-status-success border border-status-success/30 mr-1">
              REAL
            </span>
            {authMode === 'dual'
              ? compositeRun
                ? 'IKE_AUTH: charon uses AUTH_CLASS_PUBKEY and signs with a composite key held in the daemon itself. The PKCS#11 token does not hold that key, so there is no C_Sign call for it.'
                : 'IKE_AUTH: charon uses AUTH_CLASS_PUBKEY; C_SignInit/C_Sign run inside each daemon, in its statically-linked softhsmv3 token.'
              : 'IKE_AUTH: charon authenticates both peers with the pre-shared key (AUTH_CLASS_PSK). No signature is made in this mode; choose Certificate to sign with ML-DSA, SLH-DSA, composite ML-DSA or RSA.'}
          </div>
          <div className="md:col-span-2 mt-1 pt-1 border-t border-border type-small">
            <strong className="text-foreground">Roadmap:</strong> remaining work is the ESP data
            plane (userspace libipsec port) so payload traffic actually crosses the CHILD_SA. For a
            kernel-backed deployment today, use the &ldquo;Launch full-fidelity sandbox&rdquo;
            button in the Config tab (runs real strongSwan 6.x in Docker).
          </div>
        </div>
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        {sabError ? (
          <span className="type-small inline-flex items-center gap-1.5 rounded-[4px] bg-status-error/10 px-2.5 py-0.5 font-semibold tracking-wide text-status-error">
            <span className="h-1.5 w-1.5 rounded-full bg-status-error" />
            {/SharedArrayBuffer/i.test(sabError)
              ? 'SharedArrayBuffer unavailable — requires a Chromium-based browser with cross-origin isolation'
              : 'VPN simulation error — see details below'}
          </span>
        ) : ssState === 'UNINITIALIZED' ? (
          <span
            data-testid="vpn-engine-status"
            className="type-small inline-flex items-center gap-1.5 rounded-[4px] bg-muted px-2.5 py-0.5 font-semibold tracking-wide text-muted-foreground"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
            Ready: click Generate Certs or Run IKEv2 exchange
          </span>
        ) : ssState === 'LOADING' ? (
          <span
            data-testid="vpn-engine-status"
            className="type-small inline-flex items-center gap-1.5 rounded-[4px] bg-muted px-2.5 py-0.5 font-semibold tracking-wide text-muted-foreground"
          >
            <Loader2 size={10} className="animate-spin" />
            Compiling strongSwan WASM ({loadElapsedSec}s) — can take up to ~2 minutes on first load…
          </span>
        ) : ssState === 'ERROR' ? (
          <>
            <span
              data-testid="vpn-engine-status"
              className="type-small inline-flex items-center gap-1.5 rounded-[4px] bg-status-error/10 px-2.5 py-0.5 font-semibold tracking-wide text-status-error"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-status-error" />
              strongSwan WASM failed to start
            </span>
            <Button
              variant="ghost"
              onClick={handleRetry}
              className="max-md:min-h-touch px-2.5 py-0.5 rounded-full border border-status-error/30 text-xs font-medium text-status-error hover:bg-status-error/10"
              data-testid="vpn-engine-retry"
            >
              Retry
            </Button>
            {ssErrorMsg && (
              <span className="text-xs text-muted-foreground break-words">{ssErrorMsg}</span>
            )}
          </>
        ) : ssState === 'RUNNING' ? (
          <span className="type-small inline-flex items-center gap-1.5 rounded-[4px] bg-status-success/10 px-2.5 py-0.5 font-semibold tracking-wide text-status-success">
            <span className="h-1.5 w-1.5 rounded-full bg-status-success" />
            Daemon running
          </span>
        ) : (
          <span className="type-small inline-flex items-center gap-1.5 rounded-[4px] bg-status-success/10 px-2.5 py-0.5 font-semibold tracking-wide text-status-success">
            <span className="h-1.5 w-1.5 rounded-full bg-status-success" />
            strongSwan WASM ready
          </span>
        )}
      </div>
      {showInstructions && (
        <div className="mb-4 flex items-start gap-3 rounded-lg border border-border bg-muted/50 px-4 py-3">
          <div className="mt-0.5 shrink-0 text-primary">
            <Info size={16} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground">How to run a PQC VPN handshake</p>
            <ol className="mt-1 list-decimal pl-4 text-sm text-muted-foreground space-y-0.5">
              <li>Choose a VPN mode (Classical / Hybrid / Pure-PQC)</li>
              <li>
                For Dual Cert auth: click <strong>Generate Certs</strong> first
              </li>
              <li>
                Click <strong>Run IKEv2 exchange</strong> and watch the IKEv2 exchange
              </li>
            </ol>
          </div>
          <div
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') setShowInstructions(false)
            }}
            aria-label="Dismiss instructions"
            className="ml-auto shrink-0 text-muted-foreground hover:text-foreground"
            onClick={() => setShowInstructions(false)}
          >
            <X size={14} />
          </div>
        </div>
      )}
      <Tabs
        value={lens}
        onValueChange={(v) => setLens(v === 'config' ? 'config' : 'form')}
        className="w-full"
      >
        <TabsList className="mb-4">
          <TabsTrigger value="form">Form</TabsTrigger>
          <TabsTrigger value="config">Config</TabsTrigger>
        </TabsList>

        <TabsContent value="form" className="mt-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-card border border-border p-4 rounded-xl">
            <div className="space-y-3">
              <div className="type-eyebrow font-bold text-muted-foreground">Key Exchange Mode</div>
              <div className="flex flex-wrap gap-2">
                {IKE_V2_MODES.map((mode) => (
                  <Button
                    variant="ghost"
                    key={mode.id}
                    onClick={() => handleModeChange(mode.id)}
                    aria-pressed={selectedMode === mode.id}
                    className={`max-md:min-h-touch px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border ${
                      selectedMode === mode.id
                        ? 'bg-primary/20 border-primary/50 text-primary'
                        : 'bg-muted/50 border-border text-muted-foreground hover:bg-muted'
                    }`}
                  >
                    {selectedMode === mode.id
                      ? mode.label.replace('ECP-256', classicalGroupLabel(ikeSuite))
                      : mode.label}
                  </Button>
                ))}
              </div>
              {modeConfig && (
                <p className="type-small text-muted-foreground">
                  {modeConfig.description.replaceAll('ECP-256', classicalGroupLabel(ikeSuite))}
                </p>
              )}

              <div className="type-eyebrow font-bold pt-2 text-muted-foreground">
                CNSA 2.0 profile
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="ghost"
                  data-testid="vpn-cnsa-preset"
                  aria-pressed={ikeSuite === 'cnsa2'}
                  onClick={() =>
                    ikeSuite === 'cnsa2' ? handleModeChange('hybrid') : applyCnsaProfile()
                  }
                  className={`max-md:min-h-touch px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border ${
                    ikeSuite === 'cnsa2'
                      ? 'bg-primary/20 border-primary/50 text-primary'
                      : 'bg-muted/50 border-border text-muted-foreground hover:bg-muted'
                  }`}
                >
                  {ikeSuite === 'cnsa2'
                    ? 'Back to the workshop default'
                    : 'Use the CNSA 2.0 algorithms'}
                </Button>
              </div>
              {ikeSuite === 'cnsa2' ? (
                <div data-testid="vpn-cnsa-checks" className="space-y-1 type-small">
                  <ul className="space-y-0.5">
                    {cnsaChecks({
                      mode: selectedMode,
                      size: kemSize,
                      suite: ikeSuite,
                      initiatorAuth: initiatorAuthAlg,
                      responderAuth: responderAuthAlg,
                      fragmentation: allowFragmentation,
                      ppkBytes: ppkOptions
                        ? Math.min(ppkBytes(clientPpk), ppkBytes(serverPpk))
                        : undefined,
                    }).map((c) => (
                      <li
                        key={c.label}
                        data-state={c.ok === null ? 'not-shown' : c.ok ? 'match' : 'differs'}
                      >
                        <span
                          className={
                            c.ok === null
                              ? 'text-muted-foreground'
                              : c.ok
                                ? 'text-status-success'
                                : 'text-status-warning'
                          }
                        >
                          {c.ok === null ? '– not shown here' : c.ok ? '✓ matches' : '✗ differs'}
                        </span>{' '}
                        <span className="text-foreground">{c.label}</span>
                        <span className="text-muted-foreground">: {c.requirement}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-muted-foreground">
                    These are the algorithm choices of <em>draft-guthrie-cnsa2-ipsec-profile-06</em>{' '}
                    (8 December 2026), an Independent Submission for US National Security Systems,
                    not an IETF standard. Matching them is not compliance: the draft also sets
                    certificate and message rules this workshop does not check, and the
                    workshop&apos;s certificates are self-signed.
                    {rekeyEnabled &&
                      ' The optional rekey also differs: the draft puts ML-KEM-1024 in the CREATE_CHILD_SA key exchange itself, while this build repeats P-384 there and adds ML-KEM-1024 in IKE_FOLLOWUP_KE.'}
                  </p>
                </div>
              ) : (
                <p className="type-small text-muted-foreground">
                  Sets hybrid mode with P-384 then ML-KEM-1024, AES-256-GCM with SHA-384 for IKE,
                  and ML-DSA-87 certificates on both peers. Without it, IKE runs with ECP-256,
                  AES-256-CBC and SHA-256. The IPsec (ESP) algorithm is AES-256-GCM either way.
                </p>
              )}

              <div
                className={`type-eyebrow font-bold pt-2 ${selectedMode === 'classical' ? 'text-muted-foreground/80' : 'text-muted-foreground'}`}
              >
                ML-KEM Size
              </div>
              <div
                className="flex flex-wrap gap-2"
                data-testid="vpn-kem-size-group"
                aria-disabled={selectedMode === 'classical'}
              >
                {([512, 768, 1024] as const).map((size) => (
                  <Button
                    variant="ghost"
                    key={size}
                    data-testid={`vpn-kem-size-${size}`}
                    disabled={selectedMode === 'classical'}
                    onClick={() => handleKemSizeChange(size)}
                    aria-pressed={kemSize === size}
                    className={`max-md:min-h-touch px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border disabled:opacity-40 disabled:cursor-not-allowed ${
                      kemSize === size && selectedMode !== 'classical'
                        ? 'bg-primary/20 border-primary/50 text-primary'
                        : 'bg-muted/50 border-border text-muted-foreground hover:bg-muted'
                    }`}
                  >
                    ML-KEM-{size}
                  </Button>
                ))}
              </div>
              {canCompareProposals && (
                <div className="block text-sm space-y-1">
                  <span className="block font-semibold">Responder ML-KEM requirement</span>
                  <FilterDropdown
                    noContainer
                    hideDefaultOption
                    ariaLabel="Responder ML-KEM requirement"
                    selectedId={String(responderKemSize ?? 'match')}
                    items={[
                      { id: 'match', label: 'Match the initiator' },
                      { id: '512', label: 'Require ML-KEM-512' },
                      { id: '768', label: 'Require ML-KEM-768' },
                      { id: '1024', label: 'Require ML-KEM-1024' },
                    ]}
                    onSelect={(val) => {
                      const value = Number(val)
                      handleReset()
                      setResponderKemSize(
                        value === 512 || value === 768 || value === 1024 ? value : null
                      )
                    }}
                  />
                </div>
              )}
              <p className="type-small text-muted-foreground">
                {selectedMode === 'classical'
                  ? 'Classical mode uses ECDH/MODP key exchange, not ML-KEM — this selector has no effect.'
                  : `NIST ${KEM_NIST_LEVEL[kemSize]} · encapsulation key ${KEM_PUBKEY_BYTES[kemSize].toLocaleString()} B · ciphertext ${KEM_CIPHERTEXT_BYTES[kemSize].toLocaleString()} B (FIPS 203). These are the initiator proposal sizes. The daemon log shows whether the peers agree.`}
              </p>
            </div>

            <div className="space-y-4">
              <div className="type-eyebrow font-bold text-muted-foreground">
                Network Constraints
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <label htmlFor="mtuSlider">Maximum Transmission Unit (MTU)</label>
                  <span className="font-bold font-mono">{mtu} Bytes</span>
                </div>
                <input
                  type="range"
                  id="mtuSlider"
                  min="500"
                  max="4000"
                  step="100"
                  value={mtu}
                  onChange={(e) => setMtu(parseInt(e.target.value))}
                  className="w-full max-md:min-h-touch accent-primary"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="fragToggle"
                  checked={allowFragmentation}
                  onChange={(e) => setAllowFragmentation(e.target.checked)}
                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary accent-primary"
                />
                <label htmlFor="fragToggle" className="max-md:min-h-touch text-sm font-medium">
                  Enable IKE Message Fragmentation (RFC 7383)
                </label>
              </div>
              <p className="type-small text-muted-foreground mt-1">
                PQC key exchange payloads are 3–24× larger than classical DH (ML-KEM-{kemSize}
                encapsulation key: {KEM_PUBKEY_BYTES[kemSize].toLocaleString()} B vs.{' '}
                {classicalGroupLabel(ikeSuite)}: {ikeSuite === 'cnsa2' ? 96 : 64} B), often
                exceeding UDP MTU. RFC 7383 splits oversized SK-carrying IKE messages into fragments
                reassembled before processing — IKE_SA_INIT itself can never be fragmented.
              </p>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="config" className="mt-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="type-eyebrow flex justify-between font-bold text-muted-foreground">
                <span>strongswan.conf (Initiator)</span>
              </div>
              <textarea
                aria-label="strongswan.conf (Initiator)"
                value={activeInitConfig}
                onChange={(e) => setActiveInitConfig(e.target.value)}
                className="w-full h-24 bg-transparent border border-border rounded-lg type-code font-mono p-3 text-muted-foreground focus:outline-none focus:border-primary"
                spellCheck={false}
              />
              <div className="type-eyebrow flex justify-between font-bold text-muted-foreground mt-2">
                <span>strongswan.conf (Responder)</span>
              </div>
              <textarea
                aria-label="strongswan.conf (Responder)"
                value={activeRespConfig}
                onChange={(e) => setActiveRespConfig(e.target.value)}
                className="w-full h-24 bg-transparent border border-border rounded-lg type-code font-mono p-3 text-muted-foreground focus:outline-none focus:border-primary"
                spellCheck={false}
              />
            </div>
            <div className="space-y-2">
              <div className="type-eyebrow flex justify-between font-bold text-muted-foreground">
                <span>ipsec.conf (Initiator)</span>
              </div>
              <textarea
                aria-label="ipsec.conf (Initiator)"
                value={activeInitIpsec}
                onChange={(e) => setActiveInitIpsec(e.target.value)}
                className="w-full h-24 bg-transparent border border-border rounded-lg type-code font-mono p-3 text-muted-foreground focus:outline-none focus:border-primary"
                spellCheck={false}
              />
              <div className="type-eyebrow flex justify-between font-bold text-muted-foreground mt-2">
                <span>ipsec.conf (Responder)</span>
              </div>
              <textarea
                aria-label="ipsec.conf (Responder)"
                value={activeRespIpsec}
                onChange={(e) => setActiveRespIpsec(e.target.value)}
                className="w-full h-24 bg-transparent border border-border rounded-lg type-code font-mono p-3 text-muted-foreground focus:outline-none focus:border-primary"
                spellCheck={false}
              />
              {selectedMode !== 'classical' && (
                <p className="type-small text-muted-foreground italic mt-1">
                  ML-KEM proposal strings (e.g. <code>aes256-mlkem768-sha384!</code>) parse
                  successfully against charon&apos;s proposal engine in the WASM binary (ML-KEM
                  transform IDs 35/36/37 per draft-ietf-ipsecme-ikev2-mlkem are recognized). The
                  daemon negotiates the proposal for real; note the running config comes from the
                  WASM backend&apos;s proposal mode, so edits to this text are display-only.
                </p>
              )}
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3 p-3 border border-border rounded-lg bg-muted/30">
            <div className="text-xs text-muted-foreground">
              Download the current configuration as a .zip bundle: a swanctl.conf with every option
              chosen here, strongswan.conf, the legacy ipsec.conf, and the pre-shared keys or sample
              certificates. A study aid for a lab host, not for production: the keys are not secret,
              and the certificates&apos; private keys stay in the browser.
            </div>
            <Button
              variant="outline"
              className="text-xs whitespace-nowrap"
              onClick={async () => {
                const { exportVpnConfigBundle } = await import('./vpn/configExport')
                await exportVpnConfigBundle({
                  mode: selectedMode,
                  authMode,
                  mtu,
                  allowFragmentation,
                  clientAlg,
                  clientSize,
                  clientClassAlg,
                  serverAlg,
                  serverSize,
                  serverClassAlg,
                  clientPsk,
                  serverPsk,
                  initiatorProposal:
                    kemOverrideProposal ?? ikeProposal(selectedMode, kemSize, ikeSuite),
                  responderProposal:
                    responderKemOverride ??
                    kemOverrideProposal ??
                    ikeProposal(selectedMode, kemSize, ikeSuite),
                  ppk: ppkOptions,
                  rekey: rekeyOptions,
                  strongswanConfInit: activeInitConfig,
                  strongswanConfResp: activeRespConfig,
                  ipsecConfInit: activeInitIpsec,
                  ipsecConfResp: activeRespIpsec,
                  initiatorCertPem: certData?.initCert ?? null,
                  responderCertPem: certData?.respCert ?? null,
                  initiatorCkaId: certData?.initCkaId ?? null,
                  responderCkaId: certData?.respCkaId ?? null,
                })
              }}
            >
              Download config bundle (.zip)
            </Button>
          </div>

          <div className="mt-3 p-3 border border-border rounded-lg bg-muted/30">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
              <div className="text-xs text-muted-foreground">
                Benchmark keygen + self-sign across RSA-3072 and ML-DSA-{'{44,65,87}'} on the live
                softhsmv3 session. Mirrors the sandbox
                <code className="type-small mx-1">/api/run/vpn/matrix</code> endpoint at the
                cert-path level.
              </div>
              <GateReason when={!browserSupport.supported} className="mt-0">
                The matrix needs a Chromium-based browser (Chrome, Edge or Brave) for the live
                softhsmv3 session.
              </GateReason>
              {benchmarkBlocked && (
                <p data-testid="vpn-benchmark-blocked" className="type-small text-muted-foreground">
                  The matrix prepares its session from the selected key type and supports RSA and
                  ML-DSA only. Choose RSA or ML-DSA for both peers to run it.
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  className="text-xs whitespace-nowrap"
                  disabled={benchmarkRunning || !browserSupport.supported || benchmarkBlocked}
                  onClick={runBenchmarkMatrix}
                >
                  {benchmarkRunning ? 'Benchmarking…' : 'Run algorithm matrix'}
                </Button>
                <Button
                  variant="ghost"
                  className="max-md:min-h-touch text-xs whitespace-nowrap border border-border"
                  onClick={async () => {
                    try {
                      const { launchFullFidelityVpn, isSandboxAvailable } =
                        await import('./vpn/sandboxLauncher')
                      if (!isSandboxAvailable()) {
                        setSavedSessionBanner(
                          'Sandbox orchestrator not configured (VITE_SANDBOX_ORCHESTRATOR_URL). This panel is WASM-only.'
                        )
                        setTimeout(() => setSavedSessionBanner(null), 6000)
                        return
                      }
                      await launchFullFidelityVpn()
                    } catch (err: unknown) {
                      setSavedSessionBanner(
                        translateCryptoError(err instanceof Error ? err.message : String(err))
                      )
                      setTimeout(() => setSavedSessionBanner(null), 6000)
                    }
                  }}
                >
                  Launch full-fidelity sandbox
                </Button>
                <Button
                  variant="ghost"
                  className="max-md:min-h-touch text-xs whitespace-nowrap border border-border"
                  onClick={async () => {
                    const { listSessions } = await import('./vpn/sessionStore')
                    const all = await listSessions()
                    setSessionHistory(
                      all.map((r) => ({
                        id: r.id,
                        createdAt: r.createdAt,
                        mode: r.mode,
                        authMode: r.authMode,
                        clientVariant: r.clientVariant,
                        serverVariant: r.serverVariant,
                      }))
                    )
                    setSessionHistoryOpen(true)
                  }}
                >
                  History
                </Button>
                <Button
                  variant="ghost"
                  className="max-md:min-h-touch text-xs whitespace-nowrap border border-border"
                  onClick={async () => {
                    const { saveSession, newSessionId } = await import('./vpn/sessionStore')
                    const id = newSessionId()
                    await saveSession({
                      id,
                      createdAt: Date.now(),
                      mode: selectedMode,
                      authMode,
                      initiatorKemSize: kemSize,
                      responderKemSize: canCompareProposals ? responderKemSize : null,
                      clientVariant: authKeyLabel(clientAlg, clientSize, clientClassAlg),
                      serverVariant: authKeyLabel(serverAlg, serverSize, serverClassAlg),
                      mtu,
                      allowFragmentation,
                      strongswanConfInit: activeInitConfig,
                      strongswanConfResp: activeRespConfig,
                      ipsecConfInit: activeInitIpsec,
                      ipsecConfResp: activeRespIpsec,
                      clientPsk,
                      serverPsk,
                      ikeSuite,
                      ppk: ppkEnabled
                        ? {
                            id: ppkId,
                            clientSecret: clientPpk,
                            serverSecret: serverPpk,
                            required: ppkRequired,
                          }
                        : undefined,
                      rekeySecs: rekeyEnabled ? rekeySecs : undefined,
                      initiatorCertPem: certData?.initCert,
                      responderCertPem: certData?.respCert,
                      initiatorCkaId: certData?.initCkaId,
                      responderCkaId: certData?.respCkaId,
                    })
                    setSavedSessionBanner(`Session saved (id ${id.slice(-8)})`)
                    setTimeout(() => setSavedSessionBanner(null), 4000)
                  }}
                >
                  Save session
                </Button>
              </div>
            </div>
            {savedSessionBanner && (
              <div className="type-small text-status-success mb-2">{savedSessionBanner}</div>
            )}
            {benchmarkResults && benchmarkResults.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full type-small">
                  <thead>
                    <tr className="text-left text-muted-foreground">
                      <th className="py-1 pr-3 font-bold">Algorithm</th>
                      <th className="py-1 pr-3 font-bold text-right">Keygen (ms)</th>
                      <th className="py-1 pr-3 font-bold text-right">Self-sign (ms)</th>
                      <th className="py-1 pr-3 font-bold text-right">Cert size (B)</th>
                      <th className="py-1 pr-3 font-bold text-right">Public key (B)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {benchmarkResults.map((r) => (
                      <tr key={r.algorithm} className="border-t border-border">
                        <td className="py-1 pr-3 font-mono">{r.algorithm}</td>
                        <td className="py-1 pr-3 text-right">{r.keygenMs}</td>
                        <td className="py-1 pr-3 text-right">{r.signMs}</td>
                        <td className="py-1 pr-3 text-right">{r.certBytes.toLocaleString()}</td>
                        <td className="py-1 pr-3 text-right">{r.pubBytes.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {modeledMtuExceeded && !hasCrashed && (
        <p className="text-xs text-status-warning">
          The illustrated packet exceeds the selected MTU with fragmentation disabled. The live
          daemon outcome appears below.
        </p>
      )}
      {hasCrashed && (
        <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-xl flex items-center justify-between text-destructive">
          <div className="flex items-center gap-3">
            <ShieldAlert size={24} />
            <div>
              <h2 className="type-section-title text-destructive">Tunnel initialization failed</h2>
              <p className="text-xs opacity-80">
                {proposalRejected
                  ? 'The daemon reported NO_PROPOSAL_CHOSEN. The peers did not agree on a proposal.'
                  : 'Check the charon.log panel for the reported daemon or negotiation error.'}
              </p>
            </div>
          </div>
          <RoleButton onClick={handleReset}>{verbLabel('startOver')}</RoleButton>
        </div>
      )}

      {sabError && (
        <div className="p-4 bg-status-error/10 border border-status-error/30 rounded-xl flex items-center justify-between text-status-error my-4">
          <div className="flex items-center gap-3">
            <ShieldAlert size={24} />
            <div>
              <h2 className="type-section-title text-status-error">
                Execution Environment Unsupported
              </h2>
              <p className="text-xs opacity-80 max-w-[600px] mt-1 line-clamp-2">{sabError}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            onClick={() => setSabError(null)}
            className="max-md:min-h-touch px-3 py-1.5 bg-status-error/20 rounded hover:bg-status-error/30 text-sm font-bold transition-colors shrink-0"
          >
            Dismiss
          </Button>
        </div>
      )}

      <GlossaryAutoWrap>
        <p className="mb-1 type-small font-medium text-muted-foreground sm:hidden">
          Scroll sideways to follow the full handshake →
        </p>
        {/* a11y (WS14, 2026-08-21): the inner grid is `min-w-[480px]`, so this
            wrapper does scroll below ~480px. Verified 2026-08-21: axe does NOT
            currently flag it — the grid holds 4 focusable buttons, so it passes
            on `focusable-content` (same shape as WireTreeView.tsx). This is
            defensive: the pass depends on those buttons staying focusable, and
            `tabIndex={0}` makes the region keyboard-scrollable regardless. */}
        <div
          className={`overflow-x-auto relative ${hasCrashed ? 'opacity-50 pointer-events-none' : ''}`}
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- required by WCAG: a scrollable region with no focusable content is unreachable by keyboard; making a scrollable region focusable is axe's documented fix for `scrollable-region-focusable` (same pattern as ui/ScrollFadeContainer.tsx). Applied defensively here — see the comment above for why the rule does not currently match.
          tabIndex={0}
          role="region"
          aria-label="IKEv2 handshake diagram — initiator and responder message exchange"
          data-testid="vpn-handshake-diagram"
        >
          <div className="grid grid-cols-[1fr_auto_1fr] gap-4 items-start min-w-[480px]">
            <div>
              <div className="text-center mb-4">
                <div className="inline-block px-4 py-2 rounded-lg bg-primary/10 border border-primary/30">
                  <span className="text-sm font-bold text-primary">Initiator (Client)</span>
                </div>
              </div>
              <div className="space-y-3">
                {steps.map((step, idx) =>
                  step.direction === 'right' ? (
                    <div
                      key={step.label}
                      className={`transition-all duration-300 ${
                        idx <= currentStep ? 'opacity-100' : 'opacity-30'
                      }`}
                    >
                      <div className="text-xs font-bold text-foreground mb-2 flex items-center gap-2">
                        {step.label}
                        {idx === currentStep &&
                          allowFragmentation &&
                          step.message.payloads.reduce((a, p) => a + p.sizeBytes, 0) > mtu && (
                            <span className="type-eyebrow px-1.5 py-0.5 bg-status-warning/20 text-status-warning rounded font-bold border border-status-warning/30">
                              {canFragment(step.label) ? 'Fragmented' : 'Over MTU'}
                            </span>
                          )}
                      </div>
                      <div className="space-y-1.5 relative">
                        {(() => {
                          const totalSize = step.message.payloads.reduce(
                            (a, p) => a + p.sizeBytes,
                            0
                          )
                          if (totalSize > mtu && allowFragmentation && canFragment(step.label)) {
                            // Each fragment repeats the 28 B IKE header + 8 B SKF header
                            // plus IV/ICV/padding, so the usable payload per fragment is
                            // smaller than the MTU (RFC 7383 §2.5).
                            const FRAG_OVERHEAD = 64
                            const fragPayload = Math.max(1, mtu - FRAG_OVERHEAD)
                            const numFragments = Math.ceil(totalSize / fragPayload)
                            return Array.from({ length: numFragments }).map((_, fIdx) => (
                              <PayloadCard
                                key={`${step.label}-frag-${fIdx}`}
                                payload={{
                                  name: 'Encrypted Fragment',
                                  abbreviation: `SKF (${fIdx + 1}/${numFragments})`,
                                  sizeBytes:
                                    fIdx === numFragments - 1
                                      ? (totalSize % fragPayload || fragPayload) + FRAG_OVERHEAD
                                      : mtu,
                                  description: `Encrypted Fragment Payload (RFC 7383); each fragment repeats the IKE + SKF headers.`,
                                }}
                                index={fIdx}
                                highlighted={idx === currentStep}
                              />
                            ))
                          }
                          const cards = step.message.payloads.map((payload, pIdx) => (
                            <PayloadCard
                              key={`${step.label}-${pIdx}`}
                              payload={payload}
                              index={pIdx}
                              highlighted={idx === currentStep}
                              isFragmented={modeledMtuExceeded && idx === currentStep}
                            />
                          ))
                          if (totalSize > mtu && !canFragment(step.label)) {
                            return (
                              <React.Fragment key={`${step.label}-no-frag`}>
                                {cards}
                                <div className="p-2 rounded border border-status-warning/40 bg-status-warning/10 type-small text-status-warning leading-relaxed">
                                  {totalSize.toLocaleString()} B exceeds the {mtu} B MTU, but RFC
                                  7383 cannot help here: SKF fragmentation only applies to messages
                                  carrying an SK payload, and IKE_SA_INIT runs before any keys
                                  exist. Real deployments must survive IP-layer fragmentation (often
                                  dropped by middleboxes) or the handshake fails — the core
                                  ML-KEM-in-SA_INIT deployment problem.
                                </div>
                              </React.Fragment>
                            )
                          }
                          return cards
                        })()}
                      </div>
                    </div>
                  ) : (
                    <div key={step.label} className="h-4" />
                  )
                )}
              </div>
            </div>

            <div className="flex flex-col items-center gap-3 pt-14 border-x border-border/30 px-4">
              {steps.map((step, idx) => (
                <div
                  key={step.label}
                  className={`flex flex-col items-center justify-center transition-all duration-300 ${
                    idx <= currentStep ? 'opacity-100' : 'opacity-20'
                  }`}
                  style={{ minHeight: '60px' }}
                >
                  {step.direction === 'right' ? (
                    <ArrowRight size={20} className="text-primary mb-1" />
                  ) : (
                    <ArrowLeft size={20} className="text-secondary mb-1" />
                  )}

                  {idx === currentStep &&
                    allowFragmentation &&
                    canFragment(step.label) &&
                    step.message.payloads.reduce((a, p) => a + p.sizeBytes, 0) > mtu && (
                      <div className="flex gap-1">
                        <span className="w-1.5 h-1.5 bg-warning rounded-full"></span>
                        <span className="w-1.5 h-1.5 bg-warning rounded-full delay-75"></span>
                        <span className="w-1.5 h-1.5 bg-warning rounded-full delay-150"></span>
                      </div>
                    )}
                </div>
              ))}
            </div>

            <div>
              <div className="text-center mb-4">
                <div className="inline-block px-4 py-2 rounded-lg bg-secondary/10 border border-secondary/30">
                  <span className="text-sm font-bold text-secondary">Responder (Gateway)</span>
                </div>
              </div>
              <div className="space-y-3">
                {steps.map((step, idx) =>
                  step.direction === 'left' ? (
                    <div
                      key={step.label}
                      className={`transition-all duration-300 ${
                        idx <= currentStep ? 'opacity-100' : 'opacity-30'
                      }`}
                    >
                      <div className="text-xs font-bold text-foreground mb-2 flex items-center gap-2">
                        {step.label}
                        {idx === currentStep &&
                          allowFragmentation &&
                          step.message.payloads.reduce((a, p) => a + p.sizeBytes, 0) > mtu && (
                            <span className="type-eyebrow px-1.5 py-0.5 bg-status-warning/20 text-status-warning rounded font-bold border border-status-warning/30">
                              {canFragment(step.label) ? 'Assembled' : 'Over MTU'}
                            </span>
                          )}
                      </div>
                      <div className="space-y-1.5">
                        {(() => {
                          const totalSize = step.message.payloads.reduce(
                            (a, p) => a + p.sizeBytes,
                            0
                          )
                          if (totalSize > mtu && allowFragmentation && canFragment(step.label)) {
                            // Each fragment repeats the 28 B IKE header + 8 B SKF header
                            // plus IV/ICV/padding, so the usable payload per fragment is
                            // smaller than the MTU (RFC 7383 §2.5).
                            const FRAG_OVERHEAD = 64
                            const fragPayload = Math.max(1, mtu - FRAG_OVERHEAD)
                            const numFragments = Math.ceil(totalSize / fragPayload)
                            return Array.from({ length: numFragments }).map((_, fIdx) => (
                              <PayloadCard
                                key={`${step.label}-frag-${fIdx}`}
                                payload={{
                                  name: 'Encrypted Fragment',
                                  abbreviation: `SKF (${fIdx + 1}/${numFragments})`,
                                  sizeBytes:
                                    fIdx === numFragments - 1
                                      ? (totalSize % fragPayload || fragPayload) + FRAG_OVERHEAD
                                      : mtu,
                                  description: `Encrypted Fragment Payload (RFC 7383); each fragment repeats the IKE + SKF headers.`,
                                }}
                                index={fIdx}
                                highlighted={idx === currentStep}
                              />
                            ))
                          }
                          const cards = step.message.payloads.map((payload, pIdx) => (
                            <PayloadCard
                              key={`${step.label}-${pIdx}`}
                              payload={payload}
                              index={pIdx}
                              highlighted={idx === currentStep}
                              isFragmented={modeledMtuExceeded && idx === currentStep}
                            />
                          ))
                          if (totalSize > mtu && !canFragment(step.label)) {
                            return (
                              <React.Fragment key={`${step.label}-no-frag`}>
                                {cards}
                                <div className="p-2 rounded border border-status-warning/40 bg-status-warning/10 type-small text-status-warning leading-relaxed">
                                  {totalSize.toLocaleString()} B exceeds the {mtu} B MTU, but RFC
                                  7383 cannot help here: SKF fragmentation only applies to messages
                                  carrying an SK payload, and IKE_SA_INIT runs before any keys
                                  exist. Real deployments must survive IP-layer fragmentation (often
                                  dropped by middleboxes) or the handshake fails — the core
                                  ML-KEM-in-SA_INIT deployment problem.
                                </div>
                              </React.Fragment>
                            )
                          }
                          return cards
                        })()}
                      </div>
                    </div>
                  ) : (
                    <div key={step.label} className="h-4" />
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      </GlossaryAutoWrap>

      <div className="flex flex-wrap items-center justify-between gap-2 mt-4 bg-muted/30 p-2 rounded-lg border border-border">
        <Button
          variant="ghost"
          onClick={() => setCurrentStep((s) => Math.max(0, s - 1))}
          disabled={currentStep === 0 || hasCrashed}
          className="max-md:min-h-touch px-4 py-2 rounded border border-border hover:bg-muted disabled:opacity-50 text-sm transition-colors"
        >
          &larr; Previous Phase
        </Button>
        <div className="text-xs font-semibold tracking-wide text-muted-foreground bg-background px-3 py-1 rounded-full border border-border flex items-center gap-2">
          <span>
            Sequence {currentStep + 1} of {steps.length}
          </span>
          <span
            className={`type-eyebrow px-2 py-0.5 rounded ${ssState === 'RUNNING' ? 'bg-success/20 text-foreground' : 'bg-muted text-muted-foreground'}`}
          >
            Daemon: {ssState}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="ghost"
            onClick={handleReset}
            className="max-md:min-h-touch max-md:min-w-touch p-2 border border-border rounded hover:bg-muted"
            title={verbLabel('startOver')}
            aria-label={verbLabel('startOver')}
          >
            <RotateCcw size={16} />
          </Button>
          {currentStep === 0 && (ssState === 'UNINITIALIZED' || ssState === 'READY') && (
            <div className="flex gap-2 items-center">
              <label
                htmlFor="vpn-psk"
                className="type-small text-muted-foreground whitespace-nowrap"
              >
                PSK:
              </label>
              <input
                id="vpn-psk"
                type="text"
                value={clientPsk}
                onChange={(e) => {
                  setClientPsk(e.target.value)
                  setServerPsk(e.target.value)
                }}
                className="w-40 max-md:min-h-touch type-code px-1.5 py-0.5 rounded border border-border bg-background font-mono"
                placeholder="Pre-shared key"
              />
              {pskMismatch && <span className="type-small text-status-warning">mismatch</span>}
            </div>
          )}
          {currentStep === 0 && (ssState === 'UNINITIALIZED' || ssState === 'READY') ? (
            <div className="flex items-center gap-2 flex-wrap">
              {authMode === 'dual' && (
                <>
                  <Button
                    data-testid="vpn-gen-certs"
                    variant="ghost"
                    onClick={generateCertsViaWorker}
                    disabled={certGenLoading || ppkNothingToRequire}
                    className="max-md:min-h-touch px-4 py-2 bg-secondary text-secondary-foreground hover:text-secondary-foreground font-bold rounded shadow-sm hover:bg-secondary/90 text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {certGenLoading
                      ? 'Generating…'
                      : certData
                        ? 'Regenerate Certs'
                        : 'Generate Certs'}
                  </Button>
                  {certData && (
                    <>
                      {certData.initCert && (
                        <Button
                          variant="ghost"
                          onClick={() => inspectCert('initiator')}
                          className="max-md:min-h-touch px-3 py-2 border border-border rounded text-xs font-medium hover:bg-muted transition-colors"
                        >
                          Inspect Initiator certificate
                        </Button>
                      )}
                      {certData.respCert && (
                        <Button
                          variant="ghost"
                          onClick={() => inspectCert('responder')}
                          className="max-md:min-h-touch px-3 py-2 border border-border rounded text-xs font-medium hover:bg-muted transition-colors"
                        >
                          Inspect Responder certificate
                        </Button>
                      )}
                    </>
                  )}
                </>
              )}
              <Button
                variant="default"
                onClick={async () => {
                  if (authMode === 'dual' && !certData) return
                  if (typeof SharedArrayBuffer === 'undefined') {
                    setSabError(
                      'SharedArrayBuffer is disabled in this environment. The full WASM PQC Proxy requires strict Cross-Origin Isolation (or a Chromium-based browser) to marshal memory contexts. Please check your browser or iframe security settings.'
                    )
                    return
                  }

                  try {
                    // Pass user's key algorithm selection to the worker
                    // algType: 1=RSA, 2=ML-DSA. size: RSA bits or ML-DSA level.
                    const algType = clientAlg === 'ML-DSA' ? 2 : 1
                    const slot0Size =
                      algType === 2 ? parseInt(clientSize) || 65 : rsaBitsFromChoice(clientClassAlg)
                    const slot1Size =
                      algType === 2 ? parseInt(serverSize) || 65 : rsaBitsFromChoice(serverClassAlg)
                    strongSwanEngine.setKeySpec(algType, slot0Size, slot1Size)

                    // Ensure the page-side softhsmv3 is initialized and
                    // both VPN tokens (initiator + responder) are ready in their own slots.
                    // NOTE: moduleRef.current may already be set by another HSM panel —
                    // we guard with vpnRpcInitRef, not moduleRef.
                    {
                      // Same as generateCerts: pin the Rust engine so the
                      // SAB-RPC dispatcher and the cert provisioning operate on
                      // the same softhsm instance.
                      const rawM = await getSoftHSMRustModule()
                      if (moduleRef.current && moduleRef.current !== rawM) {
                        strongSwanEngine.dispatchLog({
                          level: 'info',
                          text: '[VPN] Pinning the VPN run to the softhsmv3 Rust engine (the page-side key panels use one instance).',
                        })
                      }
                      moduleRef.current = rawM
                      rawM._C_Initialize(0) // idempotent — CKR_CRYPTOKI_ALREADY_INITIALIZED is OK

                      if (!vpnRpcInitRef.current) {
                        // ── Slot discovery facts ───────────────────────────────────────────────
                        // softhsmv3 WASM uses sequential integer slot IDs (0, 1, 2, ...).
                        // isTokenPresent() always returns true, so C_GetSlotList(1) and (0)
                        // return the same slots. Uninitialized tokens appear at the BACK of
                        // the list. A direct list query (skip NULL/count query first) has no
                        // side effects — the count query is what adds new empty slots.
                        // After C_InitToken(slotId), the slot ID is UNCHANGED.

                        // Direct list query: pass a large buffer, skip the NULL/count call.
                        // This reads the current slot list without triggering new-slot insertion.
                        const getRawSlots = (M: typeof rawM) => {
                          const MAX = 32
                          const listPtr = M._malloc(MAX * 4)
                          const cntPtr = M._malloc(4)
                          M.setValue(cntPtr, MAX, 'i32')
                          const rv = M._C_GetSlotList(0, listPtr, cntPtr) >>> 0
                          const cnt = rv === 0 ? M.getValue(cntPtr, 'i32') >>> 0 : 0
                          const ids: number[] = []
                          for (let i = 0; i < cnt; i++)
                            ids.push(M.getValue(listPtr + i * 4, 'i32') >>> 0)
                          M._free(listPtr)
                          M._free(cntPtr)
                          return ids
                        }

                        // NULL/count query: triggers softhsmv3 to add a new empty slot if
                        // all current tokens are initialized (so there's always one free slot).
                        const ensureEmptySlot = (M: typeof rawM) => {
                          const cntPtr = M._malloc(4)
                          M._C_GetSlotList(0, 0, cntPtr)
                          M._free(cntPtr)
                        }

                        // Single-slot pattern (mirroring the working ML-KEM flow).
                        // Both initiator + responder ML-DSA keys live in the SAME
                        // softhsm slot, distinguished by their CKA_ID = SHA-1(pubkey).
                        ensureEmptySlot(rawM)
                        const slots0 = getRawSlots(rawM)
                        const sharedSlot = slots0[slots0.length - 1]
                        hsm_initToken(rawM, sharedSlot, '1234', 'PQC VPN Tokens')
                        forgetSlot(sharedSlot)
                        const realInitSlot = sharedSlot
                        const realRespSlot = sharedSlot

                        const hSessInit = hsm_openUserSession(rawM, sharedSlot, '1234', 'user1234')
                        const hSessResp = hSessInit

                        vpnSlotsRef.current = { init: realInitSlot, resp: realRespSlot }
                        hSessionRef.current = hSessInit
                        serverSessionRef.current = hSessResp
                        vpnRpcInitRef.current = true

                        strongSwanEngine.dispatchLog({
                          level: 'info',
                          text: `[HSM] page-side softhsmv3 ready — initSlot=${realInitSlot} respSlot=${realRespSlot}`,
                        })
                      } else {
                        // Slots already initialized by generateCerts (pre-provisioning flow).
                        // Key pairs are already in the HSM and Key Inspector — do not regenerate.
                        strongSwanEngine.dispatchLog({
                          level: 'info',
                          text: `[HSM] reusing page-side VPN slots — initSlot=${vpnSlotsRef.current.init} respSlot=${vpnSlotsRef.current.resp}`,
                        })
                      }

                      if (!moduleRef.current) moduleRef.current = rawM
                    }

                    // proposalMode: 0 = classical (ecp256), 1 = pure-pqc, 2 = hybrid.
                    // For pure-pqc and hybrid the exact proposal (ML-KEM size, and the
                    // ecp256-ke1_mlkemNNN hybrid order) comes from kemOverrideProposal.
                    const proposalMode =
                      selectedMode === 'hybrid' ? 2 : selectedMode === 'pure-pqc' ? 1 : 0

                    // Diagnostic: log which branch is taken + state at click time.
                    // Branch selection is fragile — easy to land on PSK fallback by
                    // accident if dualWorkerReadyRef wasn't set or certData is missing.
                    strongSwanEngine.dispatchLog({
                      level: 'info',
                      text: `[START] click — authMode=${authMode} clientAlg=${clientAlg} serverAlg=${serverAlg} dualWorkerReady=${dualWorkerReadyRef.current} certData=${certData ? `set(initCkaId=${certData.initCkaId?.slice(0, 12)}…/respCkaId=${certData.respCkaId?.slice(0, 12)}…)` : 'null'}`,
                    })

                    if (authMode === 'dual' && !dualWorkerReadyRef.current) {
                      // Certificates from another flow (a benchmark run or a loaded
                      // session) belong to keys the daemons cannot reach. Make fresh
                      // keys and certificates in the daemon tokens, then stop so the
                      // next click starts from the new state.
                      strongSwanEngine.dispatchLog({
                        level: 'info',
                        text: '[CERT] Making keys and certificates in the daemon tokens first. Click Run IKEv2 exchange again when they are ready.',
                      })
                      await generateCertsViaWorker()
                      return
                    }

                    if (dualWorkerReadyRef.current) {
                      // Workers were already spawned + provisioned by
                      // generateCertsViaWorker (dual+ML-DSA flow): keys live
                      // in the in-process softhsm, certs already on FS.
                      // Pass keyIds so wasm_setup_config builds ID_KEY_ID
                      // identities and charon hits the get_private_by_keyid
                      // fast path against the in-process softhsm.
                      const keyIds =
                        certData && certData.initCkaId && certData.respCkaId
                          ? {
                              initKeyId: certData.initCkaId,
                              respKeyId: certData.respCkaId,
                            }
                          : undefined
                      strongSwanEngine.dispatchLog({
                        level: 'info',
                        text: `[CERT] Workers already provisioned for certificate auth. keyIds=${keyIds ? `init=${keyIds.initKeyId.slice(0, 12)}…/resp=${keyIds.respKeyId.slice(0, 12)}…` : 'none (the daemons name each other by key fingerprint)'}`,
                      })
                      strongSwanEngine.start(keyIds)
                    } else {
                      beginRun()
                      strongSwanEngine.init(
                        { 'strongswan.conf': activeInitConfig, 'ipsec.conf': activeInitIpsec },
                        { 'strongswan.conf': activeRespConfig, 'ipsec.conf': activeRespIpsec },
                        { initPsk: clientPsk, respPsk: serverPsk },
                        false,
                        proposalMode,
                        {
                          authMode,
                          fragmentation: allowFragmentation,
                          childSa: true,
                          kemOverride: kemOverrideProposal,
                          responderKemOverride,
                          ppk: ppkOptions,
                          rekey: rekeyOptions,
                        }
                      )
                    }
                    setCurrentStep(1)
                  } catch (err: unknown) {
                    setSabError(
                      translateCryptoError(err instanceof Error ? err.message : String(err))
                    )
                  }
                }}
                disabled={
                  ppkNothingToRequire ||
                  (authMode === 'dual'
                    ? !certData // certs ready → workers already up, browser is fine
                    : !browserSupport.supported)
                }
                className="px-4 py-2 font-bold rounded shadow-sm text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                data-testid="vpn-start-daemon"
                ref={startDaemonBtnRef}
              >
                {verbLabel('run', 'IKEv2 exchange')}
              </Button>
              {authMode === 'dual' && !certData && (
                <p className="type-small text-muted-foreground">Generate certificates first.</p>
              )}
              {ppkNothingToRequire && (
                <p data-testid="vpn-ppk-nothing" className="type-small text-status-warning">
                  A PPK is required but neither peer has a PPK value, so there is nothing to
                  require. Give at least one peer a value, or clear “require”.
                </p>
              )}
              {authMode === 'dual' &&
                certData &&
                clientAlg === 'ML-DSA' &&
                serverAlg === 'ML-DSA' && (
                  <p className="type-small text-muted-foreground">
                    ML-DSA cert auth runs end-to-end: charon uses AUTH_CLASS_PUBKEY, looks up the
                    private key via CKA_ID=cert SKID in the statically-linked softhsmv3, and signs
                    IKE_AUTH with C_Sign (ML-DSA).
                  </p>
                )}
            </div>
          ) : (
            <>
              <Button
                variant="ghost"
                onClick={() => setCurrentStep((s) => Math.min(steps.length - 1, s + 1))}
                disabled={true}
                className="max-md:min-h-touch px-4 py-2 bg-primary/50 text-primary-foreground font-bold rounded shadow-sm opacity-50 cursor-not-allowed text-sm transition-colors"
                data-testid="vpn-status-button"
              >
                {hasCrashed
                  ? 'Tunnel Failed'
                  : tunnelUp
                    ? 'Tunnel Established'
                    : 'Awaiting Negotiation...'}
              </Button>
              <p className="type-small text-muted-foreground">
                The UI advances automatically based on daemon log output.
              </p>
            </>
          )}
        </div>
      </div>

      <div className="border border-border/50 rounded-xl overflow-hidden bg-muted/30 pb-2">
        <div className="bg-muted px-4 py-1.5 text-xs font-mono font-bold border-b border-border text-muted-foreground flex justify-between items-center">
          <span>charon.log</span>
          <div className="flex items-center gap-2">
            <span>WASM IKEv2 KEM Daemon</span>
            <Button
              variant="ghost"
              className={`max-md:min-h-touch px-2 py-0.5 rounded type-small border transition-colors ${
                logCopied
                  ? 'bg-success/20 border-success text-success'
                  : 'bg-background/50 hover:bg-background border-border/50'
              }`}
              onClick={() => {
                const text = ssLogs.map((l) => `[${l.level}] ${l.text}`).join('\n')
                navigator.clipboard.writeText(text).then(() => {
                  setLogCopied(true)
                  setTimeout(() => setLogCopied(false), 1500)
                })
              }}
              title="Copy logs to clipboard"
            >
              {logCopied ? '✓ Copied' : 'Copy'}
            </Button>
          </div>
        </div>
        <div
          ref={scrollRef}
          className="p-3 h-[180px] overflow-y-auto font-mono type-code leading-relaxed"
        >
          {ssLogs.length === 0 ? (
            <div className="text-muted-foreground/80 italic">Awaiting daemon initialization...</div>
          ) : (
            ssLogs.map((log, i) => {
              const phase = getIkePhase(log.text, selectedMode)
              return (
                <div
                  key={i}
                  data-role={log.role}
                  className={log.level === 'error' ? 'text-destructive' : 'text-foreground'}
                >
                  <span className="text-muted-foreground mr-2">
                    [{new Date().toISOString().split('T')[1]?.split('.')[0]}]
                  </span>
                  {log.role && (
                    <span className="type-small px-1 py-0.5 rounded mr-1.5 bg-muted text-muted-foreground">
                      {log.role === 'initiator' ? 'I' : 'R'}
                    </span>
                  )}
                  {phase && (
                    <span
                      className={`type-small px-1 py-0.5 rounded mr-1.5 font-bold ${IKE_PHASE_CLASS[phase]}`}
                    >
                      {phase}
                    </span>
                  )}
                  {log.text}
                </div>
              )
            })
          )}
        </div>
      </div>

      <div className="mt-3">
        {runSnapshot && (
          <VpnRunProof
            logs={ssLogs}
            ppk={runSnapshot.ppk}
            rekey={runSnapshot.rekey}
            hybrid={runSnapshot.hybrid}
          />
        )}
      </div>

      <div className="pt-4 border-t border-border space-y-3">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <ArrowRight size={16} /> Message sequence
        </h2>
        <p className="type-small text-muted-foreground -mt-2">
          Real IKE messages routed between the two charon WASM workers. Click a packet to inspect
          its ISAKMP header and hex dump.
        </p>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
          <VpnWireVisualization
            tunnelEstablished={tunnelUp}
            mtu={mtu}
            fragmentationEnabled={allowFragmentation}
          />
          <VpnPacketInspector />
        </div>
        <div
          className="text-xs text-muted-foreground space-y-1"
          role="note"
          aria-label="Current peer authentication requests"
        >
          <p>Current initiator authentication request: {initiatorAuthAlg}.</p>
          <p>Current responder authentication request: {responderAuthAlg}.</p>
          <p>Authentication outcome for each peer: Not assessed by this capture summary.</p>
          {tunnelUp && establishedWith !== runSettingsKey && (
            <p>
              Current selections differ from the completed run; retained packets are not evidence of
              these new requests.
            </p>
          )}
        </div>
        <VpnScorecard
          tunnelEstablished={runSavable}
          keMode={selectedMode}
          authAlg={initiatorAuthAlg}
          fragmentationEnabled={allowFragmentation}
          mtu={mtu}
          kemSize={kemSize}
        />
      </div>

      <div className="pt-4 border-t border-border">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="type-section-title flex items-center gap-2">
            <Cpu size={16} /> Tunnel Statistics
          </h2>
          <SaveToOperationsPack
            build={buildRunArtifact}
            disabled={!runSavable}
            disabledReason="Run the exchange with the current settings until the tunnel is established, then save it."
            testId="vpn-sim-save-to-pack"
          />
        </div>
        {vpnKemProposalOverride && (
          <p
            role="note"
            aria-label="Custom VPN statistics scope"
            className="text-xs text-muted-foreground mb-3"
          >
            For a custom override, the selector-derived round trips, NIST level and quantum-safe
            badges below are normal-mode examples, not established outcomes of that custom
            negotiation. Inspect the actual trace; these labels do not establish its algorithms or
            protection.
          </p>
        )}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div
            className={`p-3 rounded-xl border flex flex-col justify-center items-center ${tunnelUp ? 'bg-success/10 border-success/30' : 'bg-card border-border'}`}
          >
            <span className={`type-stat ${tunnelUp ? 'text-success' : ''}`}>
              {hasCrashed ? (
                '--'
              ) : tunnelUp ? (
                <CheckCircle className="inline-block text-success" />
              ) : (
                '...'
              )}
            </span>
            <span className="type-eyebrow text-muted-foreground font-bold mt-1">Status</span>
          </div>
          <div className="p-3 rounded-xl bg-card border border-border flex flex-col justify-center items-center">
            <span className="type-stat">{wireTotals.total.toLocaleString()}</span>
            <span className="type-eyebrow text-muted-foreground font-bold mt-1">Total Bytes</span>
          </div>
          <div className="p-3 rounded-xl bg-card border border-border flex flex-col justify-center items-center">
            <span className="type-stat">{wireTotals.initiator.toLocaleString()}</span>
            <span className="type-eyebrow text-muted-foreground font-bold mt-1">
              Initiator Bytes
            </span>
          </div>
          <div className="p-3 rounded-xl bg-card border border-border flex flex-col justify-center items-center">
            <span className="type-stat">{exchange.roundTrips}</span>
            <span className="type-eyebrow text-muted-foreground font-bold mt-1">Round Trips</span>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
          <div className="p-3 rounded-xl bg-card border border-border flex flex-col justify-center items-center">
            <span className="text-sm font-bold font-mono">
              {selectedMode === 'classical' ? 'N/A' : KEM_NIST_LEVEL[kemSize]}
            </span>
            <span className="type-eyebrow text-muted-foreground font-bold mt-1">
              NIST Sec. Level
            </span>
          </div>
          <div className="p-3 rounded-xl bg-card border border-border flex flex-col justify-center items-start overflow-hidden">
            <span className="type-code font-bold font-mono break-words w-full">
              {keAlgorithmLabel}
            </span>
            <span className="type-eyebrow text-muted-foreground font-bold mt-1">
              Requested KE Proposal
            </span>
          </div>
          <div className="p-3 rounded-xl bg-card border border-border flex flex-col justify-center items-start overflow-hidden">
            <span className="type-code font-bold font-mono truncate w-full">
              {initiatorAuthAlg === responderAuthAlg
                ? initiatorAuthAlg
                : `${initiatorAuthAlg} / ${responderAuthAlg}`}
            </span>
            <span className="type-eyebrow text-muted-foreground font-bold mt-1">
              Auth Algorithm
            </span>
          </div>
          <div
            className={`p-3 rounded-xl border flex flex-col justify-center items-center ${selectedMode === 'classical' ? 'bg-status-warning/10 border-status-warning/30' : 'bg-status-success/10 border-status-success/30'}`}
          >
            <span
              className={`text-sm font-bold ${selectedMode === 'classical' ? 'text-status-warning' : 'text-status-success'}`}
            >
              {selectedMode === 'classical' ? 'No' : 'KEX ✓'}
            </span>
            <span className="type-eyebrow text-muted-foreground font-bold mt-1">Quantum-Safe</span>
          </div>
        </div>
      </div>

      {(kemSecrets.responder || kemSecrets.initiator) && (
        <div className="pt-4 border-t border-border">
          <h3 className="type-block-title flex items-center gap-2 mb-3">
            <ShieldAlert size={16} /> ML-KEM Shared Secret Verification
          </h3>
          {(() => {
            const rHex = kemSecrets.responder?.hex ?? ''
            const iHex = kemSecrets.initiator?.hex ?? ''
            const rKcv = kemSecrets.responder?.kcv ?? ''
            const iKcv = kemSecrets.initiator?.kcv ?? ''
            const bothReady = rHex.length > 0 && iHex.length > 0
            const hexMatch = bothReady && rHex === iHex
            return (
              <div className="space-y-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(['responder', 'initiator'] as const).map((side) => {
                    const hex = side === 'responder' ? rHex : iHex
                    const kcv = side === 'responder' ? rKcv : iKcv
                    return (
                      <div
                        key={side}
                        className="rounded-xl border border-border bg-card p-3 space-y-1"
                      >
                        <div className="type-eyebrow font-bold text-muted-foreground">
                          {side === 'responder' ? 'Server (Encapsulated)' : 'Client (Decapsulated)'}
                        </div>
                        {hex ? (
                          <>
                            <div className="font-mono type-code break-all leading-relaxed text-foreground bg-muted/40 rounded p-2">
                              {hex}
                            </div>
                            <div className="flex items-center gap-2 type-small">
                              <span className="text-muted-foreground font-bold">FP:</span>
                              <span className="font-mono font-bold text-primary">
                                0x{kcv || '—'}
                              </span>
                            </div>
                          </>
                        ) : (
                          <div className="type-small text-muted-foreground italic">
                            Awaiting KEM…
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
                {bothReady && (
                  <div
                    className={`flex items-center gap-2 rounded-lg px-3 py-2 type-small font-bold border ${
                      hexMatch
                        ? 'bg-status-success/10 border-status-success/30 text-status-success'
                        : 'bg-status-error/10 border-status-error/30 text-status-error'
                    }`}
                  >
                    {hexMatch ? (
                      <>
                        <CheckCircle size={14} />
                        Shared secrets match — FP: 0x{rKcv} ✓ SKEYSEED derivation is consistent
                      </>
                    ) : (
                      <>
                        <ShieldAlert size={14} />
                        MISMATCH — FP server: 0x{rKcv} / client: 0x{iKcv}
                      </>
                    )}
                  </div>
                )}
              </div>
            )
          })()}
        </div>
      )}

      {(kemSecrets.responder || kemSecrets.initiator) && selectedMode !== 'classical' && (
        <div className="pt-4 border-t border-border">
          <h3 className="type-block-title flex items-center gap-2 mb-3">
            <KeyRound size={16} /> SKEYSEED Key Derivation
          </h3>
          <div className="rounded-xl border border-border bg-card p-4 space-y-3">
            <pre className="type-code font-mono bg-muted/40 rounded-lg p-3 overflow-x-auto whitespace-pre-wrap break-all leading-relaxed">
              {vpnDerivationExample(
                selectedMode,
                kemSize,
                kemSecrets.responder?.hex ?? '…',
                vpnKemProposalOverride,
                ikeSuite
              )}
            </pre>
            <p className="type-small text-muted-foreground">
              Teaching example for the normal selector proposal, not an independent check of key
              derivation. Custom proposal overrides require inspection of their actual negotiation
              trace.
            </p>
            <div className="type-small text-muted-foreground space-y-1">
              {vpnKemProposalOverride ? (
                <p>The normal selector explanation below does not describe a custom override.</p>
              ) : selectedMode === 'pure-pqc' ? (
                <>
                  <p>
                    All session key material (SK_e, SK_a, SK_d) is derived exclusively from the
                    ML-KEM shared secret — fully quantum-safe from the first exchange.
                  </p>
                  <p className="text-muted-foreground">
                    Spec: draft-ietf-ipsecme-ikev2-mlkem §5 · RFC 7296 §2.14
                  </p>
                </>
              ) : (
                <>
                  <p>
                    After each IKE_INTERMEDIATE, SKEYSEED is re-derived keyed by the previous SK_d —
                    chaining the secrets so an attacker must break{' '}
                    <span className="font-semibold text-foreground">both</span> the classical ECDH
                    and ML-KEM-{kemSize} exchanges to recover the final keys. Either alone is
                    insufficient.
                  </p>
                  <p className="text-muted-foreground">
                    Spec: draft-ietf-ipsecme-ikev2-mlkem §5 · RFC 9370 §2.2.2 · RFC 7296 §2.14
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="pt-6 mt-6 border-t border-border">
        <div className="bg-card border rounded-lg overflow-hidden shadow-sm">
          <div className="bg-muted/30 px-4 py-2 border-b flex items-center justify-between">
            <h3 className="type-block-title flex items-center gap-2">
              <Cpu size={16} /> PKCS#11 Cryptographic Diagnostic Boundary
            </h3>
            <div className="text-xs text-muted-foreground flex items-center gap-1">
              {ssState !== 'UNINITIALIZED' ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-status-success"></span>
                  In-worker softhsmv3 tokens active
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-muted-foreground/40"></span>
                  HSM: Awaiting Start
                </>
              )}
            </div>
          </div>

          <div className="p-4">
            {ssState === 'UNINITIALIZED' && (
              <div className="mb-4 p-3 border border-border rounded-lg bg-muted/30 space-y-2">
                <div className="text-xs font-semibold">Authentication Mode</div>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    onClick={() => setAuthMode('psk')}
                    aria-pressed={authMode === 'psk'}
                    className={`max-md:min-h-touch px-3 py-1 rounded text-xs font-medium border transition-colors ${authMode === 'psk' ? 'bg-primary/20 border-primary/50 text-primary' : 'bg-muted/50 border-border text-muted-foreground hover:bg-muted'}`}
                  >
                    PSK Only
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => setAuthMode('dual')}
                    aria-pressed={authMode === 'dual'}
                    className={`max-md:min-h-touch px-3 py-1 rounded text-xs font-medium border transition-colors ${authMode === 'dual' ? 'bg-primary/20 border-primary/50 text-primary' : 'bg-muted/50 border-border text-muted-foreground hover:bg-muted'}`}
                  >
                    Certificate (pubkey)
                  </Button>
                </div>
                {authMode === 'dual' && (
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-start gap-2 p-2 rounded border border-status-warning/40 bg-status-warning/10 type-small text-foreground">
                      <ShieldAlert size={12} className="text-status-warning mt-0.5 shrink-0" />
                      <span>
                        {clientAlg === 'ML-DSA' && serverAlg === 'ML-DSA' ? (
                          <>
                            <span className="font-semibold text-status-warning">
                              ML-DSA cert generation and the IKE handshake are both real.
                            </span>{' '}
                            Generate Certs produces real ML-DSA-{clientSize} (client) and ML-DSA-
                            {serverSize} (server) X.509 certificates in the worker softhsmv3
                            (visible in Inspect + HSM Key panels + PKCS#11 log), and the daemon runs
                            the ML-DSA handshake end-to-end: charon looks up the private key via
                            CKA_ID and signs IKE_AUTH with C_Sign (CKM_ML_DSA) in its in-process
                            softhsmv3.
                          </>
                        ) : compositeRun ? (
                          <>
                            <span className="font-semibold text-status-warning">
                              Composite ML-DSA: use in IKEv2 is not yet standardized.
                            </span>{' '}
                            Generate Certs makes a{' '}
                            {authKeyLabel(clientAlg, clientSize, clientClassAlg)} key and
                            self-signed certificate inside each VPN daemon. The handshake below is a
                            real run; read the result from the daemon lines (
                            <em>
                              authentication of '…' with {compositeVariant(clientSize).method}{' '}
                              successful
                            </em>
                            ).
                          </>
                        ) : clientAlg !== 'RSA' && serverAlg !== 'RSA' ? (
                          <>
                            <span className="font-semibold text-status-warning">
                              Post-quantum signatures on both peers.
                            </span>{' '}
                            Generate Certs makes{' '}
                            {authKeyLabel(clientAlg, clientSize, clientClassAlg)} (client) and{' '}
                            {authKeyLabel(serverAlg, serverSize, serverClassAlg)} (server) X.509
                            certificates inside each daemon's softhsmv3, and charon signs IKE_AUTH
                            with C_Sign in that token.
                          </>
                        ) : clientAlg !== 'RSA' || serverAlg !== 'RSA' ? (
                          <>
                            <span className="font-semibold text-status-warning">
                              {`Mixed RSA and ${clientAlg === 'RSA' ? serverAlg : clientAlg}: auth is NOT fully quantum-safe.`}
                            </span>{' '}
                            The handshake runs, but one peer still proves its identity with RSA, a
                            classical algorithm. Select ML-DSA for both peers below to make
                            authentication quantum-safe.
                          </>
                        ) : (
                          <>
                            <span className="font-semibold text-status-warning">
                              Auth is NOT quantum-safe.
                            </span>{' '}
                            Both certificates use RSA, a classical algorithm. Select ML-DSA for both
                            peers below to sign IKE_AUTH with ML-DSA.
                          </>
                        )}
                      </span>
                    </div>
                    <p className="type-small text-muted-foreground">
                      Certificate (pubkey) auth — the PSK is not used in this mode. True RFC 4739
                      multiple-auth (PSK and certificate in one exchange) is not executed by this
                      build. In production, use CA-signed certificates from a trusted PKI.
                    </p>
                  </div>
                )}
                <label className="max-md:min-h-touch flex items-center gap-2 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={showQkdNote}
                    onChange={(e) => setShowQkdNote(e.target.checked)}
                    className="w-3 h-3 accent-primary"
                  />
                  <span className="text-xs text-muted-foreground">
                    Where a quantum-safe pre-shared key can come from
                    <span className="ml-1 type-small">(informational — not simulated)</span>
                  </span>
                </label>
                {showQkdNote && (
                  <div className="type-small text-muted-foreground space-y-1 p-2 bg-muted/20 rounded border border-border">
                    <p className="font-semibold text-foreground">
                      Getting a post-quantum pre-shared key (PPK) to both peers
                    </p>
                    <p>
                      This is about the RFC 8784 PPK in the options below, which is mixed into the
                      IPsec keys. The ordinary PSK only proves who the peers are, so distributing it
                      in a quantum-safe way does not protect recorded traffic. RFC 8784 leaves the
                      distribution of the PPK outside IKEv2.
                    </p>
                    <p>
                      <span className="font-medium">Out of band</span> — generate at least 256 bits
                      with a good random number generator and carry the value to both gateways
                      through a channel you already trust. A quantum random number generator is one
                      possible entropy source; it does not solve the delivery.
                    </p>
                    <p>
                      <span className="font-medium">QKD (Quantum Key Distribution)</span> —
                      dedicated optical hardware gives both sites the same key material, and
                      eavesdropping on the link is detectable. A gateway can fetch those keys over
                      ETSI GS QKD 014, a REST interface for key delivery. It needs QKD equipment and
                      a suitable link between the sites.
                    </p>
                    <p>
                      <span className="font-medium">Wrapped with a post-quantum KEM</span> — send
                      the PPK over an ordinary network protected by a key from ML-KEM. NIST SP
                      800-227 gives recommendations for using KEMs; ETSI GS QKD 014 does not cover
                      this case.
                    </p>
                  </div>
                )}
              </div>
            )}
            {ssState === 'UNINITIALIZED' && (
              <div
                data-testid="vpn-run-options"
                className="mb-4 p-3 border border-border rounded-lg bg-muted/30 space-y-3"
              >
                <div className="space-y-2">
                  <div className="text-xs font-semibold">
                    Post-quantum pre-shared key (RFC 8784), optional
                  </div>
                  <label className="max-md:min-h-touch flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      data-testid="vpn-ppk-enable"
                      checked={ppkEnabled}
                      onChange={(e) => setPpkEnabled(e.target.checked)}
                      className="w-3 h-3 accent-primary"
                    />
                    <span className="text-xs text-foreground">
                      Mix a post-quantum pre-shared key (PPK) into the IKE keys
                    </span>
                  </label>
                  <p className="type-small text-muted-foreground">
                    RFC 8784 mixes the PPK into SK_d, SK_pi and SK_pr. The IPsec (CHILD_SA) keys and
                    the keys of any IKE SA made by rekeying the first one derive from SK_d, and the
                    AUTH payloads use SK_pi and SK_pr, so those keys and the peer authentication
                    depend on the PPK. The encryption and integrity keys of the first IKE SA (SK_ei,
                    SK_er, SK_ai, SK_ar) are not changed by the PPK, so what that first IKE SA
                    carries (identities, traffic selectors) is only as quantum-safe as its key
                    exchange. RFC 9867, a later specification, addresses that; it is not implemented
                    here.
                  </p>
                  {ppkEnabled && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <label htmlFor="vpn-ppk-id" className="block type-small font-semibold mb-1">
                          PPK id
                        </label>
                        <Input
                          id="vpn-ppk-id"
                          data-testid="vpn-ppk-id"
                          value={ppkId}
                          onChange={(e) => setPpkId(e.target.value)}
                          className="font-mono"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="vpn-ppk-client"
                          className="block type-small font-semibold mb-1"
                        >
                          Client PPK value
                        </label>
                        <Input
                          id="vpn-ppk-client"
                          data-testid="vpn-ppk-client"
                          value={clientPpk}
                          onChange={(e) => setClientPpk(e.target.value)}
                          className="font-mono"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="vpn-ppk-server"
                          className="block type-small font-semibold mb-1"
                        >
                          Server PPK value
                        </label>
                        <Input
                          id="vpn-ppk-server"
                          data-testid="vpn-ppk-server"
                          value={serverPpk}
                          onChange={(e) => setServerPpk(e.target.value)}
                          className="font-mono"
                        />
                      </div>
                      <label className="max-md:min-h-touch md:col-span-3 flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          data-testid="vpn-ppk-required"
                          checked={ppkRequired}
                          onChange={(e) => setPpkRequired(e.target.checked)}
                          className="w-3 h-3 accent-primary"
                        />
                        <span className="text-xs text-foreground">
                          Require the PPK: each peer refuses an IKE_SA that does not use it
                        </span>
                      </label>
                      <div className="md:col-span-3 flex flex-wrap items-center gap-2">
                        <Button
                          variant="outline"
                          className="text-xs"
                          data-testid="vpn-ppk-random"
                          onClick={() => {
                            const value = randomPpk()
                            setClientPpk(value)
                            setServerPpk(value)
                          }}
                        >
                          New random value for both peers
                        </Button>
                        <span className="type-small text-muted-foreground">
                          The starting value is 256 random bits made in your browser. RFC 8784 calls
                          at least 256 bits of entropy the strongest practice; a phrase you type has
                          far less.
                        </span>
                      </div>
                      <p className="type-small text-muted-foreground md:col-span-3">
                        Leave a value empty to give that peer no PPK. With “require” chosen, a peer
                        without a value is refused: the peer that does hold the PPK insists on it.
                        Two different values also make the exchange fail. If neither peer has a
                        value there is no PPK at all, so a required PPK cannot be run. The reason
                        shown for a refusal is the daemon's own log line.
                      </p>
                    </div>
                  )}
                </div>
                {authMode === 'dual' && compositeRun && (
                  <label className="max-md:min-h-touch flex items-center gap-2 cursor-pointer border-t border-border pt-3">
                    <input
                      type="checkbox"
                      data-testid="vpn-composite-wrong-resp-cert"
                      checked={compositeWrongRespCert}
                      onChange={(e) => setCompositeWrongRespCert(e.target.checked)}
                      className="w-3 h-3 accent-primary"
                    />
                    <span className="text-xs text-foreground">
                      Give the initiator a different certificate for the responder (the exchange
                      should be refused)
                    </span>
                  </label>
                )}
                {authMode === 'dual' && compositeRun && (
                  <label className="max-md:min-h-touch flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      data-testid="vpn-composite-wrong-cert"
                      checked={compositeWrongCert}
                      onChange={(e) => setCompositeWrongCert(e.target.checked)}
                      className="w-3 h-3 accent-primary"
                    />
                    <span className="text-xs text-foreground">
                      Give the responder a different certificate for the initiator (the exchange
                      should be refused)
                    </span>
                  </label>
                )}
                <div className="space-y-2 border-t border-border pt-3">
                  <div className="text-xs font-semibold">Rekey the running tunnel, optional</div>
                  <label className="max-md:min-h-touch flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      data-testid="vpn-rekey-enable"
                      checked={rekeyEnabled}
                      onChange={(e) => setRekeyEnabled(e.target.checked)}
                      className="w-3 h-3 accent-primary"
                    />
                    <span className="text-xs text-foreground">
                      Rekey the tunnel after it comes up (CREATE_CHILD_SA, RFC 7296)
                    </span>
                  </label>
                  {rekeyEnabled && (
                    <div className="flex items-end gap-3 flex-wrap">
                      <div className="w-32">
                        <label
                          htmlFor="vpn-rekey-secs"
                          className="block type-small font-semibold mb-1"
                        >
                          Seconds
                        </label>
                        <Input
                          id="vpn-rekey-secs"
                          data-testid="vpn-rekey-secs"
                          type="number"
                          min={2}
                          max={60}
                          value={rekeySecs}
                          onChange={(e) =>
                            setRekeySecs(Math.min(60, Math.max(2, Number(e.target.value) || 2)))
                          }
                        />
                      </div>
                      <p className="type-small text-muted-foreground flex-1 min-w-[16rem]">
                        The initiator rekeys the CHILD_SA this many seconds after the IKE_SA is
                        established, and the IKE_SA 3 seconds later. The daemon lines below show
                        what each rekey exchanged.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
            <Tabs defaultValue="client" className="w-full">
              <TabsList className="mb-4 grid grid-cols-2 w-full max-w-[400px]">
                <TabsTrigger
                  value="client"
                  className="gap-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary"
                >
                  <ShieldAlert size={16} /> Client Token (Slot 1)
                </TabsTrigger>
                <TabsTrigger
                  value="server"
                  className="gap-2 data-[state=active]:bg-secondary/10 data-[state=active]:text-secondary"
                >
                  <ShieldAlert size={16} /> Server Token (Slot 2)
                </TabsTrigger>
              </TabsList>

              <TabsContent value="client" className="space-y-4">
                {ssState === 'UNINITIALIZED' && (
                  <div className="mb-4 p-3 border border-border rounded-lg bg-muted/30 space-y-3">
                    <div>
                      <label htmlFor="vpn-client-psk" className="block text-xs font-semibold mb-1">
                        Client PSK
                      </label>
                      <input
                        id="vpn-client-psk"
                        type="text"
                        value={clientPsk}
                        onChange={(e) => setClientPsk(e.target.value)}
                        className="w-full max-md:min-h-touch text-xs px-2 py-1.5 rounded border border-border bg-background font-mono"
                        placeholder="Pre-shared key"
                      />
                      {pskMismatch && (
                        <p className="type-small text-status-warning mt-1">
                          PSK does not match server — IKE AUTH will fail
                        </p>
                      )}
                      <p className="type-small text-muted-foreground mt-1">
                        This key only authenticates the two peers. It is not mixed into the session
                        keys. The separate post-quantum pre-shared key of RFC 8784 is set in the
                        “Post-quantum pre-shared key” options above.
                      </p>
                    </div>
                    <div>
                      <div className="text-xs font-semibold mb-2">Authentication Key Type</div>
                      <div className="flex gap-2 items-center flex-wrap">
                        <FilterDropdown
                          items={[
                            { id: 'ML-DSA', label: 'ML-DSA (PQC)' },
                            { id: 'SLH-DSA', label: 'SLH-DSA (PQC, hash-based)' },
                            {
                              id: 'COMPOSITE',
                              label: 'Composite ML-DSA (use in IKEv2 not yet standardized)',
                            },
                            { id: 'RSA', label: 'RSA (Classical)' },
                          ]}
                          selectedId={clientAlg}
                          onSelect={(id) => changeAuthAlg('client', id)}
                          ariaLabel="Client authentication key type"
                          hideDefaultOption
                          noContainer
                          size="sm"
                        />
                        {clientAlg === 'COMPOSITE' ? (
                          <FilterDropdown
                            items={COMPOSITE_VARIANTS.map((v) => ({ id: v.id, label: v.label }))}
                            selectedId={clientSize}
                            onSelect={(id) => {
                              setClientSize(id)
                              // Same composite on both peers.
                              setServerSize(id)
                            }}
                            ariaLabel="Client composite ML-DSA variant"
                            hideDefaultOption
                            noContainer
                            size="sm"
                          />
                        ) : clientAlg === 'SLH-DSA' ? (
                          <FilterDropdown
                            items={[
                              {
                                id: '128',
                                label: `SLH-DSA-SHA2-128s (signature ${SIGNATURE_BYTES['SLH-DSA-SHA2-128s'].toLocaleString('en-US')} B)`,
                              },
                              {
                                id: '192',
                                label: `SLH-DSA-SHA2-192s (signature ${SIGNATURE_BYTES['SLH-DSA-SHA2-192s'].toLocaleString('en-US')} B)`,
                              },
                              {
                                id: '256',
                                label: `SLH-DSA-SHA2-256s (signature ${SIGNATURE_BYTES['SLH-DSA-SHA2-256s'].toLocaleString('en-US')} B)`,
                              },
                            ]}
                            selectedId={clientSize}
                            onSelect={(id) => setClientSize(id)}
                            ariaLabel="Client SLH-DSA parameter set"
                            hideDefaultOption
                            noContainer
                            size="sm"
                          />
                        ) : clientAlg === 'ML-DSA' ? (
                          <FilterDropdown
                            items={[
                              { id: '44', label: 'ML-DSA-44' },
                              { id: '65', label: 'ML-DSA-65' },
                              { id: '87', label: 'ML-DSA-87' },
                            ]}
                            selectedId={clientSize}
                            onSelect={(id) => setClientSize(id)}
                            ariaLabel="Client ML-DSA parameter set"
                            hideDefaultOption
                            noContainer
                            size="sm"
                          />
                        ) : (
                          <FilterDropdown
                            items={['RSA-2048', 'RSA-3072', 'RSA-4096']}
                            selectedId={clientClassAlg}
                            onSelect={(id) => setClientClassAlg(id)}
                            ariaLabel="Client RSA key size"
                            hideDefaultOption
                            noContainer
                            size="sm"
                          />
                        )}
                        <span className="type-small text-muted-foreground mr-4">
                          {clientAlg === 'COMPOSITE'
                            ? 'Key generated in the VPN daemon'
                            : 'Keys generated in worker HSM'}
                        </span>
                      </div>
                      {clientAlg === 'COMPOSITE' && (
                        <div
                          data-testid="vpn-client-composite-note"
                          className="mt-2 p-2 bg-warning/10 border border-status-warning/30 rounded flex items-start gap-2 max-w-[500px]"
                        >
                          <FlaskConical className="text-status-warning shrink-0 mt-0.5" size={14} />
                          <div className="type-small text-status-warning font-medium leading-tight space-y-1">
                            <p>
                              Composite ML-DSA signs with an ML-DSA key and a classical key
                              together; the certificate format is RFC 10073. Using it for IKEv2
                              authentication is not yet standardized (the IETF work is{' '}
                              <em>draft-ietf-ipsecme-pq-hybrid-auth</em>, an early working-group
                              draft). This workshop shows only what the daemon logs and does not
                              claim to follow that draft.
                            </p>
                            <p>
                              The composite private key is generated and held inside the VPN daemon,
                              not in the PKCS#11 token: strongSwan 6.2.0 loads composite keys only
                              from a key blob and has no token path for them. ML-DSA, RSA and
                              SLH-DSA keys stay in the token. These certificates carry no
                              SubjectKeyIdentifier, so the log names each peer by its key
                              fingerprint, not by subject.
                            </p>
                          </div>
                        </div>
                      )}
                      {clientAlg === 'SLH-DSA' && (
                        <div
                          data-testid="vpn-client-slh-note"
                          className="mt-2 p-2 bg-warning/10 border border-status-warning/30 rounded flex items-start gap-2 max-w-[500px]"
                        >
                          <FlaskConical className="text-status-warning shrink-0 mt-0.5" size={14} />
                          <div className="type-small text-status-warning font-medium leading-tight">
                            SLH-DSA is a hash-based signature (FIPS 205). Its signatures are larger
                            than ML-DSA's (ML-DSA-65: 3,309 B; ML-DSA-87: 4,627 B), so the
                            certificate and the AUTH payload each carry one and IKE_AUTH is split
                            into many fragments (RFC 7383). The authentication rules follow{' '}
                            <em>draft-ietf-ipsecme-ikev2-pqc-auth</em>, which is in the RFC Editor
                            queue and not yet an RFC; it reuses the Digital Signature method of RFC
                            7427.
                          </div>
                        </div>
                      )}
                      {clientAlg === 'ML-DSA' && (
                        <div className="mt-2 p-2 bg-warning/10 border border-status-warning/30 rounded flex items-start gap-2 max-w-[500px]">
                          <FlaskConical className="text-status-warning shrink-0 mt-0.5" size={14} />
                          <div className="type-small text-status-warning font-medium leading-tight">
                            ML-DSA signs IKE_AUTH through the existing Digital Signature
                            authentication method (RFC 7427), so no new IANA number is needed. The
                            rules are in <em>draft-ietf-ipsecme-ikev2-pqc-auth</em>, which is in the
                            RFC Editor queue and not yet an RFC.
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="mb-4 p-4 border border-border bg-muted/30 rounded-xl relative overflow-hidden">
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary"></div>
                  <div className="text-xs font-mono mb-2 flex items-center justify-between text-foreground">
                    <span className="font-semibold">Client Identity Parameter Mapping</span>
                    <span className="type-small bg-primary/20 text-primary px-2 py-0.5 rounded">
                      {authMode === 'psk' ? 'leftauth=psk' : 'leftauth=pubkey'}
                    </span>
                  </div>
                  <pre className="text-xs text-foreground font-mono">
                    {activeInitIpsec
                      .split('\n')
                      .filter((l: string) => l.includes('left'))
                      .map((l: string) => l.trim())
                      .join('\n')}
                  </pre>
                </div>
              </TabsContent>

              <TabsContent value="server" className="space-y-4">
                {ssState === 'UNINITIALIZED' && (
                  <div className="mb-4 p-3 border border-border rounded-lg bg-muted/30 space-y-3">
                    <div>
                      <label htmlFor="vpn-server-psk" className="block text-xs font-semibold mb-1">
                        Server PSK
                      </label>
                      <input
                        id="vpn-server-psk"
                        type="text"
                        value={serverPsk}
                        onChange={(e) => setServerPsk(e.target.value)}
                        className="w-full max-md:min-h-touch text-xs px-2 py-1.5 rounded border border-border bg-background font-mono"
                        placeholder="Pre-shared key"
                      />
                      {pskMismatch && (
                        <p className="type-small text-status-warning mt-1">
                          PSK does not match client — IKE AUTH will fail
                        </p>
                      )}
                      <p className="type-small text-muted-foreground mt-1">
                        This key only authenticates the two peers. It is not mixed into the session
                        keys. The separate post-quantum pre-shared key of RFC 8784 is set in the
                        “Post-quantum pre-shared key” options above.
                      </p>
                    </div>
                    <div>
                      <div className="text-xs font-semibold mb-2">Authentication Key Type</div>
                      <div className="flex gap-2 items-center flex-wrap">
                        <FilterDropdown
                          items={[
                            { id: 'ML-DSA', label: 'ML-DSA (PQC)' },
                            { id: 'SLH-DSA', label: 'SLH-DSA (PQC, hash-based)' },
                            {
                              id: 'COMPOSITE',
                              label: 'Composite ML-DSA (use in IKEv2 not yet standardized)',
                            },
                            { id: 'RSA', label: 'RSA (Classical)' },
                          ]}
                          selectedId={serverAlg}
                          onSelect={(id) => changeAuthAlg('server', id)}
                          ariaLabel="Server authentication key type"
                          hideDefaultOption
                          noContainer
                          size="sm"
                        />
                        {serverAlg === 'COMPOSITE' ? (
                          <FilterDropdown
                            items={COMPOSITE_VARIANTS.map((v) => ({ id: v.id, label: v.label }))}
                            selectedId={serverSize}
                            onSelect={(id) => {
                              setServerSize(id)
                              // Same composite on both peers.
                              setClientSize(id)
                            }}
                            ariaLabel="Server composite ML-DSA variant"
                            hideDefaultOption
                            noContainer
                            size="sm"
                          />
                        ) : serverAlg === 'SLH-DSA' ? (
                          <FilterDropdown
                            items={[
                              {
                                id: '128',
                                label: `SLH-DSA-SHA2-128s (signature ${SIGNATURE_BYTES['SLH-DSA-SHA2-128s'].toLocaleString('en-US')} B)`,
                              },
                              {
                                id: '192',
                                label: `SLH-DSA-SHA2-192s (signature ${SIGNATURE_BYTES['SLH-DSA-SHA2-192s'].toLocaleString('en-US')} B)`,
                              },
                              {
                                id: '256',
                                label: `SLH-DSA-SHA2-256s (signature ${SIGNATURE_BYTES['SLH-DSA-SHA2-256s'].toLocaleString('en-US')} B)`,
                              },
                            ]}
                            selectedId={serverSize}
                            onSelect={(id) => setServerSize(id)}
                            ariaLabel="Server SLH-DSA parameter set"
                            hideDefaultOption
                            noContainer
                            size="sm"
                          />
                        ) : serverAlg === 'ML-DSA' ? (
                          <FilterDropdown
                            items={[
                              { id: '44', label: 'ML-DSA-44' },
                              { id: '65', label: 'ML-DSA-65' },
                              { id: '87', label: 'ML-DSA-87' },
                            ]}
                            selectedId={serverSize}
                            onSelect={(id) => setServerSize(id)}
                            ariaLabel="Server ML-DSA parameter set"
                            hideDefaultOption
                            noContainer
                            size="sm"
                          />
                        ) : (
                          <FilterDropdown
                            items={['RSA-2048', 'RSA-3072', 'RSA-4096']}
                            selectedId={serverClassAlg}
                            onSelect={(id) => setServerClassAlg(id)}
                            ariaLabel="Server RSA key size"
                            hideDefaultOption
                            noContainer
                            size="sm"
                          />
                        )}
                        <span className="type-small text-muted-foreground mr-4">
                          {serverAlg === 'COMPOSITE'
                            ? 'Key generated in the VPN daemon'
                            : 'Keys generated in worker HSM'}
                        </span>
                      </div>
                      {serverAlg === 'COMPOSITE' && (
                        <div
                          data-testid="vpn-server-composite-note"
                          className="mt-2 p-2 bg-warning/10 border border-status-warning/30 rounded flex items-start gap-2 max-w-[500px]"
                        >
                          <FlaskConical className="text-status-warning shrink-0 mt-0.5" size={14} />
                          <div className="type-small text-status-warning font-medium leading-tight space-y-1">
                            <p>
                              Composite ML-DSA signs with an ML-DSA key and a classical key
                              together; the certificate format is RFC 10073. Using it for IKEv2
                              authentication is not yet standardized (the IETF work is{' '}
                              <em>draft-ietf-ipsecme-pq-hybrid-auth</em>, an early working-group
                              draft). This workshop shows only what the daemon logs and does not
                              claim to follow that draft.
                            </p>
                            <p>
                              The composite private key is generated and held inside the VPN daemon,
                              not in the PKCS#11 token: strongSwan 6.2.0 loads composite keys only
                              from a key blob and has no token path for them. ML-DSA, RSA and
                              SLH-DSA keys stay in the token. These certificates carry no
                              SubjectKeyIdentifier, so the log names each peer by its key
                              fingerprint, not by subject.
                            </p>
                          </div>
                        </div>
                      )}
                      {serverAlg === 'SLH-DSA' && (
                        <div
                          data-testid="vpn-server-slh-note"
                          className="mt-2 p-2 bg-warning/10 border border-status-warning/30 rounded flex items-start gap-2 max-w-[500px]"
                        >
                          <FlaskConical className="text-status-warning shrink-0 mt-0.5" size={14} />
                          <div className="type-small text-status-warning font-medium leading-tight">
                            SLH-DSA is a hash-based signature (FIPS 205). Its signatures are larger
                            than ML-DSA's (ML-DSA-65: 3,309 B; ML-DSA-87: 4,627 B), so the
                            certificate and the AUTH payload each carry one and IKE_AUTH is split
                            into many fragments (RFC 7383). The authentication rules follow{' '}
                            <em>draft-ietf-ipsecme-ikev2-pqc-auth</em>, which is in the RFC Editor
                            queue and not yet an RFC; it reuses the Digital Signature method of RFC
                            7427.
                          </div>
                        </div>
                      )}
                      {serverAlg === 'ML-DSA' && (
                        <div className="mt-2 p-2 bg-warning/10 border border-status-warning/30 rounded flex items-start gap-2 max-w-[500px]">
                          <FlaskConical className="text-status-warning shrink-0 mt-0.5" size={14} />
                          <div className="type-small text-status-warning font-medium leading-tight">
                            ML-DSA signs IKE_AUTH through the existing Digital Signature
                            authentication method (RFC 7427), so no new IANA number is needed. The
                            rules are in <em>draft-ietf-ipsecme-ikev2-pqc-auth</em>, which is in the
                            RFC Editor queue and not yet an RFC.
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="mb-4 p-4 border border-border bg-muted/30 rounded-xl relative overflow-hidden">
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-secondary"></div>
                  <div className="text-xs font-mono mb-2 flex items-center justify-between text-foreground">
                    <span className="font-semibold">Server Identity Parameter Mapping</span>
                    <span className="type-small bg-secondary/20 text-secondary px-2 py-0.5 rounded">
                      {authMode === 'psk' ? 'rightauth=psk' : 'rightauth=pubkey'}
                    </span>
                  </div>
                  <pre className="text-xs text-foreground font-mono">
                    {activeInitIpsec
                      .split('\n')
                      .filter((l: string) => l.includes('right'))
                      .map((l: string) => l.trim())
                      .join('\n')}
                  </pre>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>

      {/* Comparison panel — mirrors SshSimulationPanel's SshComparisonPanel placement */}
      <VpnComparisonPanel selectedMode={selectedMode} />

      <div className="pt-4 border-t border-border">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <BookOpen size={16} /> Related Standards
        </h2>
        <div className="flex flex-wrap gap-2 text-xs">
          {VPN_STANDARDS.map((std) => (
            <Link
              key={std.ref}
              to={`/library?ref=${encodeURIComponent(std.ref)}`}
              className="text-primary hover:underline font-medium"
              target="_blank"
              rel="noopener noreferrer"
            >
              {std.label} →
            </Link>
          ))}
        </div>
      </div>

      {/* Certificate inspection: opens in the page, under the panel */}
      {showCertInspector && (
        <ClosedSection
          id="vpn-cert-inspector"
          title="Certificate Inspector — generated sample certificate"
          open={showCertInspector}
          onOpenChange={setShowCertInspector}
          className="mt-4"
        >
          {certInspectorText ? (
            <pre className="type-code font-mono text-foreground whitespace-pre-wrap break-all leading-relaxed">
              {certInspectorText}
            </pre>
          ) : (
            <p className="text-muted-foreground text-sm">Loading certificate details…</p>
          )}
        </ClosedSection>
      )}

      {sessionHistoryOpen && (
        <ClosedSection
          id="vpn-session-history"
          title="VPN Session History"
          count={sessionHistory.length}
          open={sessionHistoryOpen}
          onOpenChange={setSessionHistoryOpen}
          className="mt-4"
        >
          <div className="space-y-2">
            {sessionHistory.length === 0 && (
              <p className="text-xs text-muted-foreground italic">
                No saved sessions yet. Click &quot;Save session&quot; above to capture the current
                configuration.
              </p>
            )}
            {sessionHistory.map((row) => (
              <div
                key={row.id}
                className="flex items-center justify-between gap-3 p-2 border border-border rounded-lg bg-muted/30"
              >
                <div className="type-small leading-tight">
                  <div className="font-bold text-foreground">
                    {row.mode} · {row.authMode} · {row.clientVariant} / {row.serverVariant}
                  </div>
                  <div className="text-muted-foreground">
                    {formatDateTime(row.createdAt)} · id <code>{row.id.slice(-8)}</code>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="outline"
                    className="type-small px-2 py-1 h-auto"
                    onClick={async () => {
                      const { listSessions } = await import('./vpn/sessionStore')
                      const all = await listSessions()
                      const rec = all.find((s) => s.id === row.id)
                      if (!rec) return
                      // A loaded session starts from a clean slate: daemons still running, and
                      // keys they hold, belong to the previous settings.
                      handleReset()
                      setSelectedMode(rec.mode)
                      setAuthMode(rec.authMode)
                      setKemSize(rec.initiatorKemSize ?? 768)
                      setResponderKemSize(rec.responderKemSize ?? null)
                      setIkeSuite(rec.ikeSuite ?? 'default')
                      setMtu(rec.mtu)
                      setAllowFragmentation(rec.allowFragmentation)
                      setActiveInitConfig(rec.strongswanConfInit)
                      setActiveRespConfig(rec.strongswanConfResp)
                      setActiveInitIpsec(rec.ipsecConfInit)
                      setActiveRespIpsec(rec.ipsecConfResp)
                      setClientPsk(rec.clientPsk)
                      setServerPsk(rec.serverPsk)
                      setPpkEnabled(!!rec.ppk)
                      setPpkRequired(!!rec.ppk?.required)
                      if (rec.ppk) {
                        setPpkId(rec.ppk.id)
                        setClientPpk(rec.ppk.clientSecret)
                        setServerPpk(rec.ppk.serverSecret)
                      }
                      setRekeyEnabled(rec.rekeySecs != null)
                      if (rec.rekeySecs != null) setRekeySecs(rec.rekeySecs)
                      setCompositeWrongCert(false)
                      setCompositeWrongRespCert(false)
                      if (rec.initiatorCertPem && rec.responderCertPem) {
                        setCertData({
                          initCert: rec.initiatorCertPem,
                          respCert: rec.responderCertPem,
                          initCkaId: rec.initiatorCkaId,
                          respCkaId: rec.responderCkaId,
                        })
                      }
                      const client = parseAuthKeyLabel(rec.clientVariant)
                      if (client) {
                        setClientAlg(client.alg)
                        if (client.size) setClientSize(client.size)
                        if (client.classAlg) setClientClassAlg(client.classAlg)
                      }
                      const server = parseAuthKeyLabel(rec.serverVariant)
                      if (server) {
                        setServerAlg(server.alg)
                        if (server.size) setServerSize(server.size)
                        if (server.classAlg) setServerClassAlg(server.classAlg)
                      }
                      setSessionHistoryOpen(false)
                      setSavedSessionBanner(`Loaded session ${row.id.slice(-8)}`)
                      setTimeout(() => setSavedSessionBanner(null), 4000)
                    }}
                  >
                    Load
                  </Button>
                  <Button
                    variant="ghost"
                    className="max-md:min-h-touch type-small px-2 py-1 h-auto text-status-error"
                    onClick={async () => {
                      const { deleteSession, listSessions } = await import('./vpn/sessionStore')
                      await deleteSession(row.id)
                      const all = await listSessions()
                      setSessionHistory(
                        all.map((r) => ({
                          id: r.id,
                          createdAt: r.createdAt,
                          mode: r.mode,
                          authMode: r.authMode,
                          clientVariant: r.clientVariant,
                          serverVariant: r.serverVariant,
                        }))
                      )
                    }}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-start">
            <Button
              variant="ghost"
              onClick={async () => {
                if (!confirm('Delete all saved VPN sessions?')) return
                const { clearSessions } = await import('./vpn/sessionStore')
                await clearSessions()
                setSessionHistory([])
              }}
              className="max-md:min-h-touch px-3 py-1.5 text-xs text-status-error hover:bg-status-error/10 transition-colors"
            >
              Clear all
            </Button>
          </div>
        </ClosedSection>
      )}
    </div>
  )
}
