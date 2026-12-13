// SPDX-License-Identifier: AGPL-3.0-only
import type { WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { KeyRound, Send, RefreshCw, Layers, Inbox, FileSearch } from 'lucide-react'

export const MODULE_ID = 'pki-enrollment-protocols'

export type WorkshopStep = WorkshopPart

export const WORKSHOP_STEPS: WorkshopPart[] = [
  {
    id: 'keygen',
    title: 'Step 1: Generate End-Entity Key',
    description:
      'Create an ML-DSA or ML-KEM key pair with the OpenSSL engine running in your browser.',
    icon: KeyRound,
    frame: {
      shows:
        'A real ML-DSA or ML-KEM key pair, at the security level you pick, created by OpenSSL in your browser and shown as PEM.',
      limits:
        "The key is created in the OpenSSL WebAssembly engine's memory, not in a hardware module; it never leaves your browser and exists only for this session. Production enrollment needs a vetted HSM and an audited issuance process.",
      withYourTools:
        'Create a post-quantum key with openssl genpkey -algorithm ML-DSA-65 -out key.pem, and decide where your policy allows that private key to live.',
    },
  },
  {
    id: 'cmp-ir',
    title: 'Step 2: CMP Initial Request (ir)',
    description:
      'Run a CMP initial request (ir) in-process against the in-WASM mock CA to obtain an X.509 certificate for your key.',
    icon: Send,
    frame: {
      shows:
        "A genuine CMP initial request and response, processed in-process by OpenSSL, that ends in a certificate for the Step 1 key signed by the mock CA's ML-DSA-65 root.",
      limits:
        'The CA is a mock server inside the browser, with a root generated for the workshop and cached in IndexedDB. There are no sockets, no real authentication and no CA policy.',
      withYourTools:
        'Run openssl cmp -cmd ir against a test CA, with -server, -newkey and -certout set, and compare the certificate it returns with your request.',
    },
  },
  {
    id: 'est-enroll',
    title: 'Step 3: EST simpleenroll',
    description:
      'POST a PKCS#10 CSR to a simulated /.well-known/est/simpleenroll endpoint (RFC 7030).',
    icon: Inbox,
    frame: {
      shows:
        'The artifacts of an EST simpleenroll call: a signed PKCS#10 request and the PKCS#7 response that carries the issued certificate.',
      limits:
        'No HTTPS request is made and no EST authentication or authorization takes place. The certificate comes from the local CMP-backed mock CA, and OpenSSL has no EST client.',
      withYourTools:
        'Post a base64 DER request with curl to the /.well-known/est/simpleenroll path of a test EST server, and decode what comes back.',
    },
  },
  {
    id: 'cmp-kur',
    title: 'Step 4: ML-KEM certificate key update',
    description:
      'Authorize a fresh ML-KEM key update with a separate signing identity, recover the encrypted certificate and confirm its hash.',
    icon: RefreshCw,
    frame: {
      shows:
        'A key update where the new ML-KEM-768 certificate is returned encrypted, then recovered, hash-confirmed and completed.',
      limits:
        'A fictional ML-DSA-65 identity authorizes the update and both roles run in your browser against a sample server. It does not validate any deployed CA or its policies.',
      withYourTools:
        "Test your CA's key update with rejected cases too, such as a wrong signer, a modified encrypted certificate and a missing confirmation, using openssl cmp -cmd kur.",
    },
  },
  {
    id: 'composite',
    title: 'Step 5: Parallel certificate issuance',
    description:
      'Inspect separate ECDSA and post-quantum certificate outputs under the sample ML-DSA CA.',
    icon: Layers,
    frame: {
      shows:
        'A new ECDSA P-256 leaf issued under the sample ML-DSA-65 CA, set beside the post-quantum leaf from Step 2 or 3 when you ran one.',
      limits:
        'It creates no composite certificate and nothing binds the two leaves together. The chain checks pass for each leaf alone, with no policy that requires both.',
      withYourTools:
        'List which of your validators can accept a chain with a post-quantum CA, then run openssl verify -CAfile ca.pem leaf.pem for each leaf type.',
    },
  },
  {
    id: 'cert-viewer',
    title: 'Step 6: Inspect Issued Certificate',
    description: 'Decode the issued cert with `openssl x509 -text -noout` and validate the chain.',
    icon: FileSearch,
    frame: {
      shows:
        'The certificate from the earlier step decoded in full, and its chain verified against the mock CA root.',
      limits:
        'It shows only the certificate issued in this session, and the verification runs against the same mock CA root made for the workshop. It checks no revocation status and no real-world trust.',
      withYourTools:
        'Read a certificate from your own CA with openssl x509 -in cert.pem -text -noout, and confirm the signature algorithm and issuer match what you expect.',
    },
  },
]

export const CA_ROOT_KEY_PATH = '/ca.key.pem'
export const CA_ROOT_CERT_PATH = '/ca.cert.pem'
export const EE_KEY_PATH = '/ee.key.pem'
export const EE_CERT_PATH = '/ee.cert.pem'

/** ML-DSA-65 — OpenSSL 3.5+ genpkey identifier */
export const ML_DSA_ALG = 'ML-DSA-65'
/** ML-KEM-768 — OpenSSL 3.5+ genpkey identifier */
export const ML_KEM_ALG = 'ML-KEM-768'
