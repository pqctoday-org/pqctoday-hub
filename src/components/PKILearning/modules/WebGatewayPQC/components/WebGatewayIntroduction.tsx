// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import React from 'react'
import { useSectionAnchors } from '@/components/PKILearning/common/LearnSection'
import { Link } from 'react-router'
import {
  Globe,
  Shield,
  Network,
  RefreshCw,
  Zap,
  ArrowRight,
  AlertTriangle,
  Lock,
  Eye,
  EyeOff,
  Server,
  Building2,
} from 'lucide-react'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import {
  TERMINATION_PATTERNS,
  GATEWAY_VENDORS,
  HANDSHAKE_MITIGATIONS,
  HANDSHAKE_MITIGATIONS_NOTE,
  GATEWAY_FIGURES_NOTE,
} from '../data/gatewayData'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { RoleButton } from '@/components/grammar'
import { Button } from '@/components/ui/button'
import { SourcedSectionPanel } from '@/components/PKILearning/common/SourcedSection'
import { TERMINATION_POINT_SECTION } from '../data/terminationPointSection'

interface WebGatewayIntroductionProps {
  onNavigateToWorkshop: () => void
  onOpenWorkshopStep?: (step: number) => void
}

export const WebGatewayIntroduction: React.FC<WebGatewayIntroductionProps> = ({
  onNavigateToWorkshop,
  onOpenWorkshopStep,
}) => {
  useSectionAnchors()
  const openStep = (step: number) => () =>
    onOpenWorkshopStep ? onOpenWorkshopStep(step) : onNavigateToWorkshop()

  const productionVendors = GATEWAY_VENDORS.filter((v) => v.pqcStatus === 'production')
  const plannedVendors = GATEWAY_VENDORS.filter((v) => v.pqcStatus === 'planned')

  return (
    <div className="space-y-8 w-full">
      {/* Section 1: Web Gateway Architecture & TLS Termination Patterns */}
      <section data-section-id="architecture" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Network size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">
            Web Gateway Architecture &amp; TLS Termination Patterns
          </h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            Web gateways &mdash; <InlineTooltip term="Reverse Proxy">reverse proxies</InlineTooltip>
            , load balancers, <InlineTooltip term="WAF">WAFs</InlineTooltip>, and CDN edge nodes
            &mdash; are the primary{' '}
            <InlineTooltip term="TLS Termination">TLS termination</InlineTooltip> points in modern
            web infrastructure. They handle millions of TLS handshakes per day, making them the most
            impactful place to deploy{' '}
            <InlineTooltip term="Post-Quantum Cryptography">PQC</InlineTooltip>.
          </p>
          <p>
            Unlike application-level PQC (covered in{' '}
            <Link to="/learn/tls-basics" className="text-primary hover:underline">
              TLS Basics
            </Link>
            ), gateway-level deployment affects every client connection simultaneously. Upgrading a
            single reverse proxy to PQC hybrid can protect the client connections to thousands of
            services without modifying application code. The connections from the gateway to the
            backends are migrated separately.
          </p>

          <div className="p-4">
            <div className="text-xs font-bold text-foreground mb-3">
              Four TLS Termination Patterns
            </div>
            <div className="space-y-3">
              {TERMINATION_PATTERNS.map((pattern) => (
                <div key={pattern.id} className="flex items-start gap-3">
                  <div className="shrink-0 mt-0.5">
                    {pattern.wafCanInspect ? (
                      <Eye size={14} className="text-status-success" />
                    ) : (
                      <EyeOff size={14} className="text-status-error" />
                    )}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-foreground">{pattern.name}</div>
                    <p className="text-xs text-muted-foreground">{pattern.description}</p>
                    <div className="flex gap-4 mt-1 text-xs text-muted-foreground">
                      <span>Certs: {pattern.certsRequired}</span>
                      <span>WAF inspection: {pattern.wafCanInspect ? 'Yes' : 'No'}</span>
                      <span>Gateway holds key: {pattern.gatewayHoldsKey ? 'Yes' : 'No'}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-muted-foreground italic">
            Try the{' '}
            <Button
              variant="ghost"
              onClick={openStep(0)}
              className="text-primary hover:underline max-md:min-h-touch"
            >
              Topology Builder (Workshop Step 1)
            </Button>{' '}
            to construct your gateway architecture and the{' '}
            <Button
              variant="ghost"
              onClick={openStep(1)}
              className="text-primary hover:underline max-md:min-h-touch"
            >
              TLS Termination Patterns (Step 2)
            </Button>{' '}
            to compare these patterns side by side.
          </p>
        </div>
        <SectionQuestions section="architecture" />
      </section>

      {/* Section 2: Certificate Lifecycle at Edge Scale */}
      <section data-section-id="cert-lifecycle" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <RefreshCw size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">Certificate Lifecycle at Edge Scale</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            CDN and load balancer operators manage certificates at enormous scale. Migrating these
            certificates from classical algorithms (RSA-2048, ECDSA P-256) to{' '}
            <InlineTooltip term="ML-DSA">ML-DSA</InlineTooltip> requires careful operational
            planning.
          </p>
          <p>
            Today only the key exchange can be post-quantum on the public web. Browsers do not yet
            accept ML-DSA server certificates, and Chrome plans Merkle Tree Certificates, which
            replace large signatures with a short proof that the certificate is in a signed tree,
            instead of adding such certificates to its public root store. The ML-DSA certificate
            plans here apply to private certificate authorities (CAs), for example between the edge
            and your origin servers.
          </p>

          <div className="divide-y divide-border">
            {[
              {
                t: 'ACME Automation',
                d: "Automatic Certificate Management Environment (RFC 8555) is essential at scale. CAs must support PQC issuance for automated rotation to work. Let's Encrypt plans Merkle Tree Certificate support, with staging targeted for late 2026 and production readiness for 2027.",
              },
              {
                t: 'Certificate Transparency Impact',
                d: 'Certificate Transparency (CT) logs record publicly trusted certificates. They are built on RFC 6962; RFC 9162 describes an experimental version 2.0. PQC certificates are several times larger than classical ones, so logging them would raise CT log bandwidth and storage needs significantly.',
              },
              {
                t: 'Edge Memory Consumption',
                d: 'Caching larger PQC certificates and expanded session state can raise edge memory use at millions-of-connections scale. No published figure is used here, so measure it on your own traffic mix.',
              },
              {
                t: 'SAN Consolidation vs Isolation',
                d: 'Subject Alternative Name certificates covering multiple domains reduce the total cert count but increase blast radius if compromised. With PQC, the size trade-off shifts \u2014 fewer, larger certs may be preferable.',
              },
              {
                t: 'Certificate Pinning',
                d: 'Applications that pin specific certificate public keys (mobile apps, for example) will break during PQC migration unless pin sets are updated first. Plan pin deprecation before algorithm rotation.',
              },
            ].map((item) => (
              <div key={item.t} className="flex items-start gap-3 py-3">
                <Lock size={14} className="text-primary shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-medium text-foreground">{item.t}</div>
                  <p className="text-xs text-muted-foreground">{item.d}</p>
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs text-muted-foreground italic">
            Use the{' '}
            <Button
              variant="ghost"
              onClick={openStep(3)}
              className="text-primary hover:underline max-md:min-h-touch"
            >
              Certificate Rotation Planner (Workshop Step 4)
            </Button>{' '}
            to model your edge migration timeline.
          </p>
        </div>
        <SectionQuestions section="cert-lifecycle" />
      </section>

      {/* Section 3: PQC Handshake Performance & Session Optimization */}
      <section data-section-id="performance" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Zap size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">
            PQC Handshake Performance &amp; Session Optimization
          </h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            PQC algorithms produce larger keys and signatures, directly increasing TLS handshake
            size. At gateway scale (thousands of handshakes per second), bandwidth, CPU, memory and
            inspection behavior can all be affected; which one limits you depends on your gateway
            and traffic, so measure rather than assume.
          </p>

          <div className="p-4">
            <div className="text-xs font-bold text-foreground mb-3">
              Handshake Size Comparison (Full TLS 1.3, 2-cert chain)
            </div>
            <p className="type-small text-muted-foreground mb-2">
              Retained OpenSSL 3.6.3 captures, 9 November 2026: seven handshake-layer messages,
              including headers, leaf plus intermediate (root omitted); record/TCP/IP framing
              excluded. Modeled certificate alternatives are compared separately in the workshop.
            </p>
            <div className="space-y-2">
              {[
                {
                  label: 'Classical (X25519 + RSA-2048)',
                  size: '2,233 B',
                  color: 'bg-status-success',
                },
                {
                  label: 'Hybrid (X25519MLKEM768 + RSA-2048)',
                  size: '4,499 B',
                  color: 'bg-status-warning',
                },
                {
                  label: 'Pure PQC (ML-KEM-768 + ML-DSA-65)',
                  size: '16,944 B',
                  color: 'bg-status-error',
                },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${item.color} shrink-0`} />
                  <span className="text-xs text-foreground flex-1">{item.label}</span>
                  <span className="text-xs font-mono text-foreground">{item.size}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="text-xs font-bold text-foreground mb-2">Key Mitigations</div>
          <p className="text-xs text-muted-foreground mb-2">{HANDSHAKE_MITIGATIONS_NOTE}</p>
          <div className="divide-y divide-border">
            {HANDSHAKE_MITIGATIONS.map((m) => (
              <div key={m.id} className="flex items-start gap-3 py-3">
                <div className="text-xs font-mono text-status-success shrink-0 mt-0.5 w-24 text-right">
                  {m.effect}
                </div>
                <div>
                  <div className="text-sm font-medium text-foreground">{m.name}</div>
                  <p className="text-xs text-muted-foreground">{m.description}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{m.applicability}</p>
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs text-muted-foreground italic">
            Try the{' '}
            <Button
              variant="ghost"
              onClick={openStep(2)}
              className="text-primary hover:underline max-md:min-h-touch"
            >
              Handshake Budget Calculator (Workshop Step 3)
            </Button>{' '}
            to model your specific gateway scenario. {GATEWAY_FIGURES_NOTE}
          </p>
        </div>
        <SectionQuestions section="performance" />
      </section>

      {/* Section 4: WAF/IDS Inspection Challenges with PQC */}
      <section data-section-id="inspection" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Shield size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">WAF/IDS Inspection Challenges with PQC</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            Web Application Firewalls (WAFs) and Intrusion Detection Systems (IDS) rely on{' '}
            <InlineTooltip term="TLS Interception">TLS interception</InlineTooltip> to inspect
            traffic for threats, data loss, and compliance violations. PQC migration creates a
            decision point: if the gateway cannot negotiate post-quantum key exchange, sessions fall
            back to classical key exchange, or fail if the other side requires post-quantum. An
            inline device that cannot parse the larger ClientHello may drop or bypass them.
          </p>

          <div className="divide-y divide-border">
            {[
              {
                t: 'NGFW Hardware Buffer Limits',
                d: 'A firewall or other inspection device may limit how much of a TLS handshake it buffers or parses, and a larger post-quantum ClientHello or certificate flight can run into that limit. The limits and the failure behavior (drop the connection, skip inspection, or let the traffic through uninspected) differ by product and software version and no figure is assumed here, so test your own inspection path with a post-quantum handshake before enabling post-quantum key exchange in front of it.',
                icon: Server,
                iconColor: 'text-status-error',
              },
              {
                t: 'Passthrough Breaks Inspection',
                d: 'With TLS passthrough the gateway does not terminate the session, so a WAF or IDS behind it sees only encrypted traffic and cannot inspect the content. The client and the backend negotiate the key exchange and authentication end to end, so whether the session is post-quantum depends on what those two endpoints support, not on the passthrough hop. This creates an inspection blind spot, which is a separate matter from the quantum risk.',
                icon: AlertTriangle,
                iconColor: 'text-status-error',
              },
              {
                t: 'TLS Interception Boxes Must Upgrade',
                d: 'A device that terminates and re-establishes TLS for inspection runs two sessions, a client-facing one and a server-facing one, and each has to be migrated and checked separately. If the inspection device cannot negotiate post-quantum key exchange on a session, that session stays classical even when the other side is not, so verify each side.',
                icon: AlertTriangle,
                iconColor: 'text-status-warning',
              },
              {
                t: 'Hybrid Transition Strategy',
                d: 'During migration, use classical TLS at the inspection point (WAF/IDS) and PQC hybrid on the client-facing edge. This preserves inspection capability while protecting the internet-facing segment. Upgrade inspection infrastructure in phase two.',
                icon: Shield,
                iconColor: 'text-status-success',
              },
            ].map((item) => {
              const Icon = item.icon
              return (
                <div key={item.t} className="flex items-start gap-3 py-3">
                  <Icon size={14} className={`${item.iconColor} shrink-0 mt-0.5`} />
                  <div>
                    <div className="text-sm font-medium text-foreground">{item.t}</div>
                    <p className="text-xs text-muted-foreground">{item.d}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
        <SectionQuestions section="inspection" />
      </section>

      {/* Section 5: CDN Edge Deployment & Origin Shielding */}
      <section data-section-id="cdn-edge" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Globe size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">CDN Edge Deployment &amp; Origin Shielding</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          {/* RESTORED 2026-08-22, correcting an error made HERE on the same day. The original
              sentence "Cloudflare deployed X25519MLKEM768 in production in 2024" was dropped on
              the stated grounds that "our catalogue carries Cloudflare CIRCL, a Go crypto
              library, and nothing evidencing the CDN deployment". That was wrong — the search
              missed the row. pqc_product_catalog carries `Cloudflare Edge Network`,
              pqc_support "Yes (ML-KEM-768 hybrid TLS on global edge network)",
              pqc_status_canonical `available`, proof_url developers.cloudflare.com's PQC support
              page, proof_publication_date 2026-05-18. This module's own gatewayData.ts has
              carried `cloudflare-edge` at pqcStatus 'production' throughout.

              The YEAR is still not restored. The catalogue's release_date for that row is
              2025-01-01; "since late 2024" in its capability description refers to the browser
              defaults, not to Cloudflare. So the deployment is stated without a date rather than
              with one the proof does not carry. Dropping a supportable claim is the same class
              of error as keeping an unsupportable one — check the catalogue by row, not by
              vendor name.

              UPDATED 2026-10-30: the gatewayData.ts `cloudflare-edge` note now quotes
              Cloudflare's own April 2026 post (post-quantum encryption for all websites and
              APIs in 2022; over 65% of human traffic), which names no algorithm. */}
          <p>
            Content Delivery Networks deploy PQC at{' '}
            <InlineTooltip term="Edge PoP">edge Points of Presence (PoPs)</InlineTooltip>{' '}
            distributed globally. Cloudflare&apos;s edge network deploys X25519MLKEM768 hybrid key
            agreement in production across its global edge. AWS announced on 5 September 2025 that
            CloudFront supports hybrid post-quantum key establishment for client-to-edge connections
            across all existing TLS security policies, enabled by default with no customer
            configuration; it also launched a new TLS 1.3-only policy, TLSv1.3_2025. nginx supports
            X25519MLKEM768 through OpenSSL 3.5+. Browsers are further ahead than most gateways.
            Cloudflare&apos;s browser table lists post-quantum key agreement as the default for TLS
            in Chrome 131+, Edge 131+, Opera 116+, Firefox 132+ (desktop) and 145+ (Android), and
            Safari 26+; for QUIC/HTTP3 the same table gives Firefox 135+ (desktop). Cloudflare
            reports that 73% of human connections to its network use post-quantum encryption
            (Cloudflare, December 2026).
          </p>

          <div className="divide-y divide-border">
            {[
              {
                t: 'Origin Shielding',
                d: 'A designated edge node aggregates requests from other PoPs before forwarding to the origin server. This creates a natural PQC deployment boundary \u2014 the shield-to-origin connection can be upgraded to PQC independently of client-facing connections. Support on this leg differs by provider. Cloudflare can use post-quantum key agreement to origins that support it and accepts an ML-DSA private CA for origin certificates (Cloudflare documentation, December 2026). Its documentation also says the larger ClientHello is typically split across two packets, so test the devices in front of your origin. Akamai has a separate PQC to Origin setting, which is off by default.',
              },
              {
                t: 'Key Distribution',
                d: 'CDNs must distribute TLS private keys or certificate issuance authority across their edge PoPs. With PQC, larger key material increases distribution bandwidth. Some CDNs use keyless SSL architectures where private keys never leave a central HSM.',
              },
              {
                t: 'Last Mile Problem',
                d: 'CDN edge PQC only protects the client-to-edge segment if the client browser also supports PQC. The Cloudflare browser table lists Chrome, Edge, Firefox and Safari 26+ as negotiating post-quantum key agreement by default, but older browsers do not, so the edge keeps a classical fallback.',
              },
            ].map((item) => (
              <div key={item.t} className="flex items-start gap-3 py-3">
                <Globe size={14} className="text-primary shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-medium text-foreground">{item.t}</div>
                  <p className="text-xs text-muted-foreground">{item.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <SectionQuestions section="cdn-edge" />
      </section>

      {/* Section 6: Vendor-Specific PQC Migration Paths */}
      <section data-section-id="vendor-paths" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Building2 size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">Vendor-Specific PQC Migration Paths</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            Gateway vendor PQC readiness varies significantly. F5 BIG-IP carries ML-KEM hybrid key
            exchange from 17.5.1 (F5&apos;s configuration guide), with wider support in 21.1 (2026);
            Envoy supports hybrid PQC TLS in production. Broadcom Avi 31.2.1 introduced PQC support
            (pure ML-KEM, hybrid KEMs and ML-DSA); Imperva reports hybrid X25519 + ML-KEM-768 TLS
            for client-to-Imperva connections generally available from the start of 2026, and from
            Imperva to the origin since 4 October 2026; Zscaler Internet Access (ZIA) inline
            inspection supports hybrid PQC key exchange (Zscaler, 17 February 2026). Understanding
            each vendor&apos;s status and upgrade path is critical for planning &mdash; and version
            numbers here move quickly, so confirm against the vendor&apos;s own release notes before
            committing to a date. A FIPS entry in the table does not by itself mean that the
            certificate covers ML-KEM.
          </p>

          <div className="p-4">
            <div className="text-xs font-bold text-foreground mb-2">
              Example: hybrid key exchange on both legs (HAProxy)
            </div>
            <pre className="text-xs font-mono text-foreground whitespace-pre-wrap bg-muted/50 rounded-lg p-3 border border-border">
              {`global
  # client to gateway
  ssl-default-bind-curves X25519MLKEM768:X25519:P-256
  # gateway to origin
  ssl-default-server-curves X25519MLKEM768:X25519:P-256`}
            </pre>
            <p className="text-xs text-muted-foreground mt-2">
              The list is in priority order, and the classical groups stay as a fallback. It needs
              TLS 1.3 and a build whose TLS library has ML-KEM. The matching settings are
              ssl_ecdh_curve (client leg) and proxy_ssl_conf_command with the OpenSSL Groups command
              (origin leg) in nginx, and ssl_curves and proxy_ssl_curves in Kong (both directions).
            </p>
          </div>

          <div className="bg-muted/50 rounded-lg p-4 border border-border">
            <div className="text-xs font-bold text-foreground mb-3">
              Production PQC Support ({productionVendors.length} products)
            </div>
            <div
              className="overflow-x-auto"
              // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- required by WCAG: a scrollable region with no focusable content is unreachable by keyboard; making a scrollable region focusable is axe's documented fix for `scrollable-region-focusable` (same pattern as VpnSimulationPanel.tsx).
              tabIndex={0}
              role="region"
              aria-label="Production PQC support by vendor"
            >
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-left text-muted-foreground">
                    <th className="pb-2 pr-3">Product</th>
                    <th className="pb-2 pr-3">Version</th>
                    <th className="pb-2 pr-3">Algorithms</th>
                    <th className="pb-2">FIPS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {productionVendors.map((v) => (
                    <tr key={v.id}>
                      <td className="py-1.5 pr-3 font-medium text-foreground">{v.name}</td>
                      <td className="py-1.5 pr-3 text-muted-foreground">{v.pqcVersion}</td>
                      <td className="py-1.5 pr-3 font-mono text-muted-foreground">
                        {v.algorithms.join(', ') || '\u2014'}
                      </td>
                      <td className="py-1.5 text-muted-foreground">{v.fipsStatus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {plannedVendors.length > 0 && (
            <div className="bg-muted/50 rounded-lg p-4 border border-border">
              <div className="text-xs font-bold text-foreground mb-3">
                Planned / Roadmap ({plannedVendors.length} vendors)
              </div>
              <div className="space-y-2">
                {plannedVendors.map((v) => (
                  <div key={v.id} className="flex items-start gap-2">
                    <Server size={12} className="text-status-warning shrink-0 mt-0.5" />
                    <div>
                      <span className="text-sm font-medium text-foreground">{v.name}</span>
                      <span className="text-xs text-muted-foreground ml-2">{v.notes}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="text-xs text-muted-foreground italic">
            Use the{' '}
            <Button
              variant="ghost"
              onClick={openStep(4)}
              className="text-primary hover:underline max-md:min-h-touch"
            >
              Vendor Readiness Matrix (Workshop Step 5)
            </Button>{' '}
            to assess your specific gateway infrastructure against PQC readiness.
          </p>
        </div>
        <SectionQuestions section="vendor-paths" />
      </section>

      <SourcedSectionPanel section={TERMINATION_POINT_SECTION} />

      {/* Workshop CTA */}
      <div className="glass-panel p-6 border-l-4 border-l-primary">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-bold text-foreground">Ready to explore interactively?</div>
            <p className="text-xs text-muted-foreground mt-1">
              The workshop has 5 interactive steps: Topology Builder, TLS Termination Patterns,
              Handshake Budget Calculator, Certificate Rotation Planner, and Vendor Readiness
              Matrix.
            </p>
          </div>
          <RoleButton emphasis="primary" onClick={onNavigateToWorkshop} className="gap-2 shrink-0">
            Start Workshop
            <ArrowRight size={16} aria-hidden="true" />
          </RoleButton>
        </div>
      </div>

      {/* Reading complete */}
      <ReadingCompleteButton />
    </div>
  )
}
