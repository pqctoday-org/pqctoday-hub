// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { Link } from 'react-router'
import { ExternalLink } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button-variants'
import { SMIMECertViewer } from './workshop/SMIMECertViewer'
import { CMSSigningDemo } from './workshop/CMSSigningDemo'
import { CMSEncryptionDemo } from './workshop/CMSEncryptionDemo'
import { LiveHSMProvider } from './workshop/LiveHSMProvider'
import { StepSections, type SectionSpec } from '@/components/Playground/toolFrame/StepSections'

const SECTIONS: Omit<SectionSpec, 'render'>[] = [
  {
    id: 'smime-certs',
    title: 'Step 1 — S/MIME Certificates',
    description: 'X.509 certificate structure and S/MIME signing trust model',
  },
  {
    id: 'cms-signing',
    title: 'Step 2 — CMS Signing Protocol',
    description: 'How CMS SignedData wraps and signs message content',
  },
  {
    id: 'cms-encryption',
    title: 'Step 3 — CMS Encryption Protocol',
    description: 'CMS AuthEnvelopedData with KEMRecipientInfo key transport',
  },
  {
    id: 'live-hsm',
    title: 'Step 4 — Live HSM Demos (ML-DSA · ML-KEM · Dual-Sign)',
    description:
      'Real OpenSSL 4.1.1 WASM sign+verify and encrypt+decrypt with optional softhsmv3 PKCS#11 HSM routing. Provider init banner gates the HSM toggle.',
  },
]

const DEMOS: Record<string, () => React.ReactNode> = {
  'smime-certs': () => <SMIMECertViewer />,
  'cms-signing': () => <CMSSigningDemo />,
  'cms-encryption': () => <CMSEncryptionDemo />,
  'live-hsm': () => <LiveHSMProvider />,
}

export const EmailSigningPlayground: React.FC<{ initialStep?: number }> = ({ initialStep }) => (
  <div className="space-y-4">
    <div className="rounded-md border border-primary/30 bg-primary/5 p-3 text-sm text-foreground/80">
      Full S/MIME &amp; CMS workshop — real OpenSSL 4.1.1 WASM sign+verify and encrypt+decrypt with
      optional softhsmv3 PKCS#11 HSM routing.{' '}
      <Link
        to="/learn/email-signing?tab=workshop"
        className="text-primary underline underline-offset-2"
      >
        Open the full learn module for guided walkthroughs and quizzes.
      </Link>
    </div>

    <StepSections
      label="S/MIME and CMS workshop steps"
      sections={SECTIONS.map((s) => ({ ...s, render: DEMOS[s.id] }))}
      defaultId="live-hsm"
      initialStep={initialStep}
    />

    <div className="pt-2 border-t border-border">
      <Link
        to="/learn/email-signing"
        className={buttonVariants({ variant: 'outline', className: 'gap-1' })}
      >
        Open full module <ExternalLink size={14} aria-hidden="true" />
      </Link>
    </div>
  </div>
)
