// SPDX-License-Identifier: AGPL-3.0-only
import { Link } from 'react-router'
import { Zap, HardDrive, FlaskConical, Database } from 'lucide-react'
import { ClosedSection } from '@/components/grammar'

interface AlgorithmInfoSectionProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * "About this data": a closed section under the list (R-Depth), opened by the page's info control.
 * It used to be a pop-up; it holds reading content, so it is a section of the page.
 */
export function AlgorithmInfoSection({ open, onOpenChange }: AlgorithmInfoSectionProps) {
  return (
    <ClosedSection
      id="algorithm-about-data"
      title="About this data"
      summary="Performance and size data: how to read it, where it comes from, how to verify it"
      open={open}
      onOpenChange={onOpenChange}
      className="mt-6"
    >
      <div className="flex flex-col gap-2">
        {/* Performance Data */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Zap size={14} className="text-primary shrink-0" />
            <p className="uppercase text-[11px] font-extrabold tracking-[0.14em] text-heading">
              Performance Data
            </p>
          </div>
          <div className="space-y-2 pl-1">
            <div className="flex items-start gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                The catalogue contains historical relative estimates from several sources. They do
                not share one implementation, platform, compiler, operation, or measurement method,
                so they are shown only as{' '}
                <span className="font-medium text-foreground">illustrative source text</span>
                —not as a ranking or prediction.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                Compare performance only within a dataset that fixes the algorithm parameter set,
                operation, implementation commit, platform, build flags, units, sample method, and
                date. Run a representative benchmark on the target system before sizing or
                procurement decisions.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                The Hardware Acceleration learn module contains PQC Today measurements that do meet
                a shared-harness boundary. Those results remain a platform-specific case study and
                are visually separated from catalogue estimates.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                Stack RAM entries are coarse catalogue estimates. Some are family-level and lack an
                operation qualifier; do not treat them as device requirements.
              </p>
            </div>
          </div>
        </div>

        {/* Quick Reference */}
        <div className="bg-card border border-border rounded-2xl mb-6 p-4">
          <p className="uppercase mb-3 text-[11px] font-extrabold tracking-[0.14em] text-heading">
            Quick Reference
          </p>
          <div className="space-y-2 text-xs text-muted-foreground">
            <p>
              <span className="font-medium text-foreground">Security Levels:</span> Level 1 &asymp;
              AES-128, Level 3 &asymp; AES-192, Level 5 &asymp; AES-256. Higher levels resist more
              powerful quantum computers but require larger keys.
            </p>
            <p>
              <span className="font-medium text-foreground">Key Size Context:</span> ML-KEM-768 uses
              a 1.2KB public key vs RSA-2048&apos;s 256 B. Classic McEliece needs ~256KB &mdash; too
              large for most TLS handshakes.
            </p>
            <p>
              <span className="font-medium text-foreground">Signature Size Context:</span> ML-DSA-65
              produces 3.3KB signatures vs ECDSA P-256&apos;s 64 B. SLH-DSA can reach 8&ndash;50KB
              depending on variant.
            </p>
          </div>
        </div>

        {/* Size Data */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <HardDrive size={14} className="text-primary shrink-0" />
            <p className="uppercase text-[11px] font-extrabold tracking-[0.14em] text-heading">
              Size Data
            </p>
          </div>
          <div className="space-y-2 pl-1">
            <div className="flex items-start gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                Where the cited standard or parameter table defines a serialized object, sizes are
                shown in bytes. Blank or incomplete catalogue fields are reported as unavailable
                rather than converted to zero.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                Sourced from NIST FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), FIPS 205 (SLH-DSA)
                specifications and algorithm authors&apos; published parameter tables.
              </p>
            </div>
          </div>
        </div>

        {/* Verify It Yourself */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <FlaskConical size={14} className="text-primary shrink-0" />
            <p className="uppercase text-[11px] font-extrabold tracking-[0.14em] text-heading">
              Verify It Yourself
            </p>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed mb-3 pl-1">
            You can inspect sizes and collect local timings using two tools built into this app.
            Browser timings describe that browser, build, device, and run only:
          </p>
          <div className="space-y-2 pl-1">
            <div className="flex items-start gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                <Link to="/playground" className="font-medium text-primary hover:underline">
                  Playground
                </Link>{' '}
                &mdash; run ML-KEM, ML-DSA, SLH-DSA, and other PQC algorithms in-browser to see
                actual key and signature sizes, plus timing measurements.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                <Link to="/openssl" className="font-medium text-primary hover:underline">
                  OpenSSL Studio
                </Link>{' '}
                &mdash; execute OpenSSL commands against the in-browser WASM build to generate keys,
                sign data, and measure sizes directly.
              </p>
            </div>
          </div>
        </div>

        {/* Data Sources */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-3">
            <Database size={14} className="text-primary shrink-0" />
            <p className="uppercase text-[11px] font-extrabold tracking-[0.14em] text-heading">
              Data Sources
            </p>
          </div>
          <ul className="space-y-2 pl-1">
            {[
              'NIST FIPS 203 / 204 / 205 final specifications',
              'NIST PQC Standardization Round 3 evaluation reports',
              'Algorithm submission packages and reference implementations',
              'pqc_complete_algorithm_reference CSV (bundled with this app)',
            ].map((source, i) => (
              <li key={i} className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                <p className="text-xs text-muted-foreground leading-relaxed">{source}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </ClosedSection>
  )
}
