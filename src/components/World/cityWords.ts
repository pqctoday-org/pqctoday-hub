// SPDX-License-Identifier: AGPL-3.0-only
// Plain words for the names a City panel cannot avoid: protocols, algorithms, constructions and
// abbreviations. Identifiers from the records are turned into names here, never shown as they are.
import { PROTOCOL_MATRIX } from '@/data/pqcProtocolMatrix'

const PROTOCOL_NAMES = new Map(
  PROTOCOL_MATRIX.map((p) => [p.id, p.name.replace(/\s*\([^)]*\)$/, '')])
)

/** What each protocol is for, after its name: "TLS 1.3 (secure connections)". */
const PROTOCOL_USE: Readonly<Record<string, string>> = {
  x509: 'digital certificates',
  'tls-1-2': 'secure connections, older version',
  'tls-1-3': 'secure connections',
  'ike-ipsec': 'encrypted network tunnels',
  jose: 'signed web messages',
  cose: 'signed messages for small devices',
  pkcs11: 'commands to key vaults',
  ssh: 'remote login',
  kmip: 'managing keys between systems',
  'est-cmp': 'requesting certificates',
  sigstore: 'software signing',
  tpm: 'security chip in a computer',
  uefi: 'checks start-up software',
  'eap-radius': 'network sign-in',
  dnssec: 'signed internet addresses',
  smime: 'signed and encrypted email',
  openpgp: 'signed and encrypted email and files',
  wireguard: 'encrypted network tunnels',
  'signal-pqxdh': 'private messaging',
  mls: 'private group messaging',
  kerberos: 'office sign-in',
  'fido-2': 'passkeys',
  macsec: 'encrypted local network links',
  '5g-suci': 'hides a phone’s identity',
  'rpki-bgpsec': 'signed internet routes',
}

export function protocolInWords(id: string): string {
  const name = PROTOCOL_NAMES.get(id)
  // An id the site's protocol table does not know is described, never shown.
  if (!name) return 'another protocol'
  // eslint-disable-next-line security/detect-object-injection -- own-property check guards the lookup
  return Object.hasOwn(PROTOCOL_USE, id) ? `${name} (${PROTOCOL_USE[id]})` : name
}

/** An algorithm's name with what it does, for the closed row; opening the row explains it. */
const ALGORITHM_NAMES: Readonly<Record<string, string>> = {
  'RSA-sig': 'RSA (signatures)',
  'RSA-kex': 'RSA (sending a secret key)',
  ECDSA: 'ECDSA (signatures)',
  EdDSA: 'EdDSA (signatures)',
  Schnorr: 'Schnorr (signatures)',
  BLS: 'BLS (signatures that can be combined)',
  SM2: 'SM2 (Chinese national signatures)',
  ECDH: 'ECDH (agreeing on a key)',
  FFDH: 'Diffie-Hellman (agreeing on a key)',
  X25519: 'X25519 (agreeing on a key)',
  KZG: 'KZG (short proofs about data)',
  AES: 'AES (encryption)',
  '3DES': 'Triple DES (older encryption)',
  ChaCha20: 'ChaCha20 (encryption)',
  SNOW3G: 'SNOW 3G (radio encryption)',
  ZUC: 'ZUC (radio encryption)',
  SHA: 'SHA (digital fingerprints)',
  'ML-KEM': 'ML-KEM (agreeing on a key)',
  'Classic-McEliece': 'Classic McEliece (agreeing on a key)',
  'ML-DSA': 'ML-DSA (signatures)',
  'SLH-DSA': 'SLH-DSA (signatures)',
  'FN-DSA': 'FN-DSA (signatures)',
  LMS: 'LMS (signatures, mostly for software)',
  XMSS: 'XMSS (signatures, mostly for software)',
}

export function algorithmInWords(name: string): string {
  // eslint-disable-next-line security/detect-object-injection -- own-property check guards the lookup
  return Object.hasOwn(ALGORITHM_NAMES, name) ? ALGORITHM_NAMES[name] : name
}

/** The bare name: "RSA", "Triple DES". */
export const algorithmShort = (name: string): string => algorithmInWords(name).replace(/ \(.*$/, '')

/** How old and new algorithms are put together. */
const CONSTRUCTION_NAMES: Readonly<Record<string, string>> = {
  'Hybrid-KEM': 'An old and a new key exchange used together',
  'KEM-Key-Wrap': 'A new key exchange that protects other keys',
  'Composite-Sig': 'An old and a new signature joined in one',
  'Composite-KEM': 'An old and a new key exchange joined in one',
  'IKEv2-PPK': 'Network tunnels with an extra shared key',
  'IKEv2-Multi-KE': 'Network tunnels with several key exchanges',
  'SLH-DSA-MTL': 'Many records under one post-quantum signature',
  'KEM-Recipient': 'Email encrypted with a new key exchange',
  Rosenpass: 'Rosenpass, a post-quantum add-on for network tunnels',
  'PQ-Noise': 'Post-quantum version of the Noise handshake',
  PQXDH: 'Signal’s post-quantum chat start (PQXDH)',
  SPQR: 'Signal’s post-quantum key renewal (SPQR)',
  'Apple-PQ3': 'Apple’s post-quantum protection for iMessage (PQ3)',
  HPKE: 'Hybrid public-key encryption (HPKE)',
  'MLS-PQ-Combiner': 'Group messaging with an old and a new method together',
  'Merkle-Tree-Cert': 'Short proofs in place of large certificates',
  '3GPP-AKA': 'Mobile network sign-in with shared keys',
  'PQ-SUCI-Profile': 'Post-quantum way to hide a phone’s identity',
}

export function constructionInWords(id: string): string {
  // eslint-disable-next-line security/detect-object-injection -- own-property check guards the lookup
  return Object.hasOwn(CONSTRUCTION_NAMES, id) ? CONSTRUCTION_NAMES[id] : id.replace(/-/g, ' ')
}

const IN_GLOSSARY = [
  ...['CRQC', 'CBOM', 'HNDL', 'HNFL', 'PQC', 'HSM', 'KEM', 'PKI', 'KMS', 'CMVP', 'ACVP', 'TLS'],
  ...['VPN', 'SSH', 'TPM', 'UEFI', 'X.509', 'PKCS#11', 'KMIP', 'S/MIME', 'OpenPGP', 'ML-KEM'],
  ...['ML-DSA', 'SLH-DSA', 'FN-DSA', 'LMS', 'XMSS', 'HSS', 'RSA', 'ECDSA', 'ECDH', 'EdDSA', 'AES'],
  ...['3DES', 'SHA-256', 'CNSA 2.0', 'PCI DSS', 'EMV', 'Common Criteria', 'FIPS 140-3'],
  ...['FIPS 203', 'FIPS 204', 'FIPS 205', 'NIST', 'NSA', 'NIAP', 'CISA', 'IETF', 'GSMA', 'SCADA'],
  ...['EHR', 'SUCI', 'DNSSEC', 'eIDAS', 'Kerberos', 'MACsec', 'IPsec', 'IKEv2', 'JOSE', 'COSE'],
  ...['PQXDH', 'MLS', 'ECIES', 'BYOK', 'SAML', 'OAuth', 'OMB', 'AUTOSAR', 'BSI', 'ENISA', 'ETSI'],
  ...['EUCC', 'LAMPS', 'DRBG', 'mDL', 'C2PA', 'DICE', 'TCG', 'SLSA', 'WireGuard', 'CPDLC'],
  ...['DICOM', 'W3C', 'ISO', 'IEC', 'IEEE', 'HMAC', 'MPC', 'CMS', 'ECC', 'MILENAGE', 'OpenID4VP'],
  ...['OpenID4VCI', 'CBOR', 'SGX', 'CycloneDX'],
]

/** A word in a text → its entry in the Hub's glossary, which explains it where it stands. */
export const GLOSSARY_WORDS: Readonly<Record<string, string>> = {
  ...Object.fromEntries(IN_GLOSSARY.map((term) => [term, term])),
  'Shor’s algorithm': "Shor's algorithm",
  'Grover’s algorithm': "Grover's algorithm",
}

/** Abbreviations the glossary does not hold: written out in brackets at their first use. */
export const WRITTEN_OUT: Readonly<Record<string, string>> = {
  FIPS: 'US government standards',
  RFC: 'internet standard',
  CNSA: 'US national security algorithm rules',
  NSS: 'US national security systems',
  PCI: 'payment card industry',
  PIV: 'US federal staff smart card',
  EAP: 'network sign-in method',
  EUDI: 'European digital identity',
  ICAO: 'United Nations aviation agency',
  RPKI: 'signed internet routes',
  BGPsec: 'signed route paths',
  SEPP: 'gateway between mobile operators',
  OT: 'operational technology: the systems that run physical equipment',
  IoT: 'connected devices',
  WPA3: 'current Wi-Fi security',
  OCPP: 'language of charging stations',
  FRMCS: 'next railway radio',
  MAC: 'check value made with a shared key',
  ECDHE: 'elliptic-curve key exchange',
  API: 'interface between programs',
  APRA: 'Australian financial regulator',
  gNB: '5G mast',
  eUICC: 'embedded SIM chip',
  CUI: 'sensitive but unclassified US data',
  AdES: 'advanced electronic signature',
  CA: 'certificate authority',
  'C-ITS': 'cars and roads that exchange messages',
  DRM: 'copy protection',
  PAN: 'the card number',
  eMRTD: 'electronic passport',
  eMRTDs: 'electronic passports',
}

/** Every word a City panel explains; the panels' test reads this list. */
export const EXPLAINED_WORDS: readonly string[] = [
  ...Object.keys(GLOSSARY_WORDS),
  ...Object.keys(WRITTEN_OUT),
]

const alternatives = [...EXPLAINED_WORDS]
  .sort((a, b) => b.length - a.length)
  .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  // "FIPS 206" is one name: written out in the middle, it would read "FIPS (US government standards) 206".
  .map((k) => (k === 'FIPS' ? 'FIPS(?! \\d)' : k))
  .join('|')

/** Whole words only: not "TLS" in "DTLS", nor "RSA" in "RSASSA". A name joined to more letters is
 *  another name, so "ML-DSA-65" stays as it is. */
export const EXPLAINED_PATTERN = new RegExp(
  // eslint-disable-next-line security/detect-non-literal-regexp -- built from the lists above, escaped
  `(?<![\\w/#@.-])(${alternatives})(?![\\w#@]|[-_/]\\w)`,
  'g'
)
