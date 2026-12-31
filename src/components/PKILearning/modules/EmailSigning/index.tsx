// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { lazy, Suspense } from 'react'
import { ShieldCheck, PenLine, Lock, FlaskConical } from 'lucide-react'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import manifest from './manifest'
import { EmailSigningIntroduction } from './components/EmailSigningIntroduction'
import { EmailSigningExercises } from './components/EmailSigningExercises'
import { CmsKemSequenceVisual } from './components/EmailSigningVisuals'
import { SMIMECertViewer } from './workshop/SMIMECertViewer'
import { CMSSigningDemo } from './workshop/CMSSigningDemo'
import { CMSEncryptionDemo } from './workshop/CMSEncryptionDemo'

const LiveHSMProvider = lazy(() =>
  import('./workshop/LiveHSMProvider').then((m) => ({ default: m.LiveHSMProvider }))
)

const PARTS: WorkshopPart[] = [
  {
    id: 'smime-cert',
    title: 'Step 1: S/MIME Certificates',
    description: 'Compare classical and PQC certificate structures for email signing.',
    icon: ShieldCheck,
    frame: {
      shows:
        'Field-by-field size and encoding differences between captured RSA-3072 with RSA-PSS and ML-DSA-65 signed-email samples, from the certificate to the MIME entity, plus the S/MIME certificate extensions.',
      limits:
        'It measures two fixed captured samples, each with one self-signed certificate, no chain and a fictional message, so the sizes are not typical of your mail. Inspect the applicable certificate profile, message attributes and peer capabilities with your own tools: a capabilities advertisement alone does not establish usable algorithm support or interoperability.',
      withYourTools:
        'Save the smime.p7s attachment of a signed message from your mail client and run openssl cms -cmsout -print -inform DER -in smime.p7s to read the algorithm identifiers and certificate it carries.',
    },
  },
  {
    id: 'cms-signing',
    title: 'Step 2: CMS Signing',
    description: 'Walk through the CMS SignedData workflow and ASN.1 structure.',
    icon: PenLine,
    frame: {
      shows:
        'The four stages of building a CMS SignedData for ECDSA and for ML-DSA-65 against its ASN.1 tree: the structure is the same for both, but the algorithm identifiers (including the digest: SHA-256 with ECDSA here, SHA-512 with ML-DSA-65), the digest length and the sizes of the signature and certificate change, as RFC 5652 intended and RFC 9882 defines for ML-DSA.',
      limits:
        'The tree is a fixed reference structure and no message is signed here. The known-answer checks below run real FIPS 204 and FIPS 203 operations in the browser, but they do not parse CMS, encode signed attributes, process MIME or test interoperability.',
      withYourTools:
        'Sign a test file with openssl cms -sign -in msg.txt -signer cert.pem -inkey key.pem -outform DER -out msg.p7s, then print it with openssl cms -cmsout -print -inform DER -in msg.p7s and match the fields to the tree.',
    },
  },
  {
    id: 'cms-encryption',
    title: 'Step 3: CMS Encryption',
    description:
      'Compare RSA key transport with KEM-based encryption (RFC 9629) using AuthEnvelopedData.',
    icon: Lock,
    frame: {
      shows:
        'How a CMS AuthEnvelopedData changes when RSA key transport is replaced by an ML-KEM KEMRecipientInfo (RFC 9629), which a sender can carry next to the RSA recipient entry for the same recipient during the transition.',
      limits:
        'The structure and stages are a fixed reference and nothing is encrypted here. KEMRecipientInfo is a new OtherRecipientInfo type that existing CMS code is expected to skip, but you must test how your own clients react. Plain EnvelopedData gives confidentiality only, which is why modern S/MIME uses AuthEnvelopedData with an AEAD cipher.',
      withYourTools:
        'Take an encrypted test message from your own mail system, save its smime.p7m part and print it with openssl cms -cmsout -print -inform DER -in smime.p7m to see which recipient info types it carries.',
    },
  },
  {
    id: 'live-hsm',
    title: 'Step 4: Live HSM Provider',
    description:
      'Check CMS worker/provider initialization, then inspect the separate sample-operation outputs.',
    icon: FlaskConical,
    frame: {
      shows:
        'Whether the bundled OpenSSL 4.1.1 worker and PKCS#11 provider start in this browser, and then real ML-DSA-65 signing, ML-KEM encryption and dual-signature runs through that provider with a software token key.',
      limits:
        'The token is a software token inside the browser, so a pass does not establish physical-HSM protection, deployed trust or support for every mechanism. A start-up check is not an operation result, and the sample PIN is a public fictional value.',
      withYourTools:
        'Repeat the worked recipe in your own OpenSSL with your provider configured, using a token key you created, then compare the recovered bytes with the input file.',
    },
  },
]

export const EmailSigningModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    title="Email & Document Signing (S/MIME, CMS)"
    description="Master CMS structures for email signing and encryption — from classical S/MIME to post-quantum KEMs."
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<CmsKemSequenceVisual />} />}
    learn={(api) => <EmailSigningIntroduction onNavigateToWorkshop={() => api.goToWorkshop()} />}
    exercises={(api) => (
      <EmailSigningExercises
        onNavigateToWorkshop={() => api.goToWorkshop()}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step)}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <SMIMECertViewer key={`smime-cert-${configKey}`} />
        case 1:
          return <CMSSigningDemo key={`cms-signing-${configKey}`} />
        case 2:
          return <CMSEncryptionDemo key={`cms-encryption-${configKey}`} />
        case 3:
          return (
            <Suspense
              fallback={
                <div className="text-sm text-muted-foreground">Loading Live HSM Provider…</div>
              }
            >
              <LiveHSMProvider key={`live-hsm-${configKey}`} />
            </Suspense>
          )
        default:
          return null
      }
    }}
  />
)
