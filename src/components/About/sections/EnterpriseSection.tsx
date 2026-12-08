// SPDX-License-Identifier: AGPL-3.0-only
import { Mail, Container, AppWindow } from 'lucide-react'
import { ClosedSection } from '@/components/grammar'
import { SANDBOX_ACCESS_URL } from '@/components/Playground/cryptoLabMeta'
import {
  SANDBOX_NAMED_TOOLS,
  SANDBOX_NAMED_USE_CASES,
  SANDBOX_SCENARIO_COUNT,
  SANDBOX_TRACK_LABELS,
  joinWithAnd,
} from '@/data/sandboxSummary'

const EMBEDDING_MODE_REQUEST_URL = `${SANDBOX_ACCESS_URL}&title=%5BEmbedding+Mode%5D+`

export function EnterpriseSection() {
  return (
    <ClosedSection id="enterprise" title="Enterprise">
      <div className="prose prose-invert max-w-none space-y-8">
              {/* Sandbox section */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Container size={18} className="text-primary flex-shrink-0" />
                  <h3 className="type-block-title text-heading">
                    Sandbox — Advanced Scenario Testing
                  </h3>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  The <strong className="text-foreground">Sandbox</strong> section of the Crypto
                  Workshop provides {SANDBOX_SCENARIO_COUNT} real-world PQC migration scenarios
                  powered by actual open-source tools running inside isolated Docker containers
                  &mdash; {SANDBOX_NAMED_TOOLS.join(', ')} and more. Each scenario targets a
                  concrete enterprise use case such as{' '}
                  {joinWithAnd(SANDBOX_NAMED_USE_CASES.map((u) => u.label))}.
                </p>
                <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground list-disc list-inside">
                  <li>
                    <strong className="text-foreground">On-demand containers</strong> &mdash; each
                    scenario spins up an isolated environment and is destroyed after the session.
                  </li>
                  <li>
                    <strong className="text-foreground">Real tools, real protocols</strong> &mdash;
                    the scenarios run the real programs: actual TLS handshakes, IKEv2 key exchanges
                    and PKCS#11 calls.
                  </li>
                  <li>
                    <strong className="text-foreground">
                      {SANDBOX_TRACK_LABELS.length} tracks
                    </strong>{' '}
                    &mdash; {joinWithAnd(SANDBOX_TRACK_LABELS)}.
                  </li>
                </ul>
                <div className="mt-4 p-3 rounded-lg bg-primary/5 border border-primary/20 text-sm text-muted-foreground">
                  Sandbox access is available upon request. Contact us to provision your
                  environment:
                  <div className="mt-3">
                    <a
                      href={SANDBOX_ACCESS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 hover:bg-primary/20 text-foreground text-sm font-medium rounded-lg transition-colors border border-primary/20"
                    >
                      <Mail size={15} />
                      Request sandbox access
                    </a>
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div className="border-t border-border" />

              {/* Embedding Mode section */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <AppWindow size={18} className="text-primary flex-shrink-0" />
                  <h3 className="type-block-title text-heading">Embedding Mode</h3>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  PQC Today offers a powerful{' '}
                  <strong className="text-foreground">Embedding Mode</strong> that allows
                  organizations and vendors to integrate tailored sections of the platform directly
                  into their own native workflows, dashboards, or documentation — with no coding
                  required. Configuration is handled through a visual web designer during
                  onboarding.
                </p>
                <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground list-disc list-inside">
                  <li>
                    <strong className="text-foreground">Zero-Trust Architecture</strong> &mdash; The
                    embed mode utilizes a strict ECDSA PKI Signature scheme. Content and tools are
                    only rendered if explicitly permitted by a cryptographically signed vendor
                    certificate.
                  </li>
                  <li>
                    <strong className="text-foreground">postMessage Bridge</strong> &mdash;
                    Communication between the host page and the embedded platform is handled
                    exclusively via secure cross-origin postMessage — no external API calls.
                  </li>
                  <li>
                    <strong className="text-foreground">Visual Designer</strong> &mdash; Choose
                    which modules and tools are visible, set the theme, and configure difficulty
                    ceilings — all through a no-code web designer, no development work needed.
                  </li>
                </ul>
                <div className="mt-4 p-3 rounded-lg bg-primary/5 border border-primary/20 text-sm text-muted-foreground">
                  Embedding Mode requires a registered digital vendor signature and a formal
                  onboarding process. To get started:
                  <div className="mt-3">
                    <a
                      href={EMBEDDING_MODE_REQUEST_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 hover:bg-primary/20 text-foreground text-sm font-medium rounded-lg transition-colors border border-primary/20"
                    >
                      <Mail size={15} />
                      Request embedding access
                    </a>
                  </div>
                </div>
              </div>
      </div>
    </ClosedSection>
  )
}
