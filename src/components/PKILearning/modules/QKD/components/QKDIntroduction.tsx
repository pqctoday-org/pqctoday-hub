// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import React from 'react'
import { useSectionAnchors } from '@/components/PKILearning/common/LearnSection'
import { ReaderSection } from '@/components/PKILearning/common/ReaderSection'
import { Link } from 'react-router'
import { Shield, Radio, Zap, AlertTriangle, Key, Server, Globe, Satellite } from 'lucide-react'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { RoleButton } from '@/components/grammar'

interface QKDIntroductionProps {
  onNavigateToWorkshop: () => void
}

export const QKDIntroduction: React.FC<QKDIntroductionProps> = ({ onNavigateToWorkshop }) => {
  useSectionAnchors()

  return (
    <div className="space-y-6 w-full">
      {/* Section 1: What is QKD? */}
      <ReaderSection sectionId="what-is-qkd">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Shield size={20} /> What is Quantum Key Distribution?
        </h2>
        <p className="text-foreground/80 leading-relaxed">
          <InlineTooltip term="QKD">Quantum Key Distribution (QKD)</InlineTooltip> is a method of
          distributing encryption keys using the laws of quantum physics rather than mathematical
          hardness assumptions. Unlike{' '}
          <InlineTooltip term="Post-Quantum Cryptography">PQC</InlineTooltip>, which relies on
          computationally hard problems, QKD derives its security from the{' '}
          <InlineTooltip term="No-Cloning Theorem">no-cloning theorem</InlineTooltip> (an unknown
          quantum state cannot be copied) and the principle that measuring a quantum state
          inevitably disturbs it. This gives <strong>information-theoretic security</strong>. That
          guarantee is for the key exchange, in theory. It carries over to the data only with
          one-time-pad encryption (a random key as long as the message, used once); if the QKD key
          is used with AES, the data has only the computational security of AES.
        </p>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-muted/50 rounded-lg p-3 border border-border">
            <div className="text-sm font-bold text-status-error mb-1">Classical KEM</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>Security from mathematical hardness</li>
              <li>Runs on standard networks</li>
              <li>Broken by large quantum computers running Shor&apos;s algorithm</li>
            </ul>
          </div>
          <div className="bg-muted/50 rounded-lg p-3 border border-border">
            <div className="text-sm font-bold text-primary mb-1">PQC</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>Security from quantum-hard problems</li>
              <li>Runs on standard networks</li>
              <li>Believed secure against quantum attacks</li>
            </ul>
          </div>
          <div className="bg-muted/50 rounded-lg p-3 border border-border">
            <div className="text-sm font-bold text-success mb-1">QKD</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>Security from physics (information-theoretic)</li>
              <li>Requires dedicated quantum channel</li>
              <li>Provably secure in a theoretical model</li>
            </ul>
          </div>
        </div>
        <SectionQuestions section="what-is-qkd" />
      </ReaderSection>

      {/* Section 2: BB84 Protocol */}
      <section data-section-id="bb84" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Radio size={20} /> The BB84 Protocol
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-4">
          <InlineTooltip term="BB84">BB84</InlineTooltip>, proposed by Bennett and Brassard in 1984,
          was the first QKD protocol. It uses single photons encoded in two conjugate bases (two
          ways to prepare and measure a photon, where measuring in the wrong one gives a random
          result) to establish a shared secret key between two parties (Alice and Bob). An
          eavesdropper (Eve) who measures the photons causes errors that Alice and Bob can detect.
        </p>
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-full bg-primary/20 text-primary flex items-center justify-center text-sm font-bold shrink-0">
              1
            </div>
            <div>
              <div className="text-sm font-bold text-foreground">Qubit Preparation</div>
              <p className="text-xs text-muted-foreground">
                Alice generates random bits and encodes each in a randomly chosen basis: rectilinear
                (+) with states ↕/↔, or diagonal (x) with states ⤢/⤡. She sends the photons to Bob
                over a quantum channel.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-full bg-primary/20 text-primary flex items-center justify-center text-sm font-bold shrink-0">
              2
            </div>
            <div>
              <div className="text-sm font-bold text-foreground">Measurement</div>
              <p className="text-xs text-muted-foreground">
                Bob independently chooses a random basis (+ or x) for each photon and measures it.
                When his basis matches Alice&apos;s, the result is deterministic. When it
                doesn&apos;t, the result is random.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-full bg-primary/20 text-primary flex items-center justify-center text-sm font-bold shrink-0">
              3
            </div>
            <div>
              <div className="text-sm font-bold text-foreground">Basis Reconciliation</div>
              <p className="text-xs text-muted-foreground">
                Alice and Bob publicly compare which basis they used for each position (without
                revealing the bit values). They keep only the positions where both used the same
                basis — the <InlineTooltip term="Sifted Key">sifted key</InlineTooltip> (~50% of the
                bits that Bob detects).
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-full bg-destructive/20 text-destructive flex items-center justify-center text-sm font-bold shrink-0">
              4
            </div>
            <div>
              <div className="text-sm font-bold text-foreground">Eavesdropper Detection</div>
              <p className="text-xs text-muted-foreground">
                They sacrifice a random sample of the sifted key to check for errors. If the{' '}
                <InlineTooltip term="QBER">QBER (Quantum Bit Error Rate)</InlineTooltip> exceeds
                ~11% (the limit in the idealized analysis; a real system can need a lower one), they
                discard the key: the errors could come from an eavesdropper or from noise, and no
                secret key can be guaranteed.
              </p>
            </div>
          </div>
        </div>
        <p className="text-sm text-foreground/80 leading-relaxed mt-4">
          The public channel that Alice and Bob talk over must be authenticated, for example with a
          pre-shared key or post-quantum signatures. Otherwise an attacker in the middle can pose as
          each of them. If the key is kept, error correction then removes the remaining differences,
          and privacy amplification shortens the key to cut what an eavesdropper might know about
          it.
        </p>
        <SectionQuestions section="bb84" />
      </section>

      {/* Section 3: State of the Art */}
      <ReaderSection sectionId="state-of-the-art">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Zap size={20} /> State of the Art
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-4">
          QKD technology has matured significantly since the first demonstration in 1989 (IBM
          Research, The early days of experimental quantum cryptography). Today, commercial systems
          are deployed by governments and telecom operators worldwide, though significant
          constraints remain.
        </p>
        {/* WS7: horizontally-scrollable table with no focusable content — axe
            `scrollable-region-focusable`. tabIndex makes it keyboard-scrollable. */}
        <div
          className="overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- required by WCAG: a scrollable region with no focusable content is unreachable by keyboard; axe's documented fix for `scrollable-region-focusable` (same pattern as VpnSimulationPanel.tsx).
          tabIndex={0}
          role="region"
          aria-label="QKD technology comparison table"
        >
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-2 text-muted-foreground font-medium">Technology</th>
                <th className="text-left p-2 text-muted-foreground font-medium">Max Distance</th>
                <th className="text-left p-2 text-muted-foreground font-medium">Key Rate</th>
                <th className="text-left p-2 text-muted-foreground font-medium">Maturity</th>
              </tr>
            </thead>
            <tbody className="text-foreground/80">
              <tr className="border-b border-border/50">
                <td className="p-2 font-medium">Fiber (single link)</td>
                <td className="p-2">~100 km typical, up to ~150 km</td>
                <td className="p-2">Up to ~1 Mbps (short), ~300 kbps at 50 km</td>
                <td className="p-2">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-success/10 text-success border border-success/20">
                    Commercial
                  </span>
                </td>
              </tr>
              <tr className="border-b border-border/50">
                <td className="p-2 font-medium">Fiber (trusted nodes)</td>
                <td className="p-2">
                  &gt;2,000 km on one route; network of &gt;10,000 km in China (2025)
                </td>
                <td className="p-2">Limited by the slowest link in the chain</td>
                <td className="p-2">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-success/10 text-success border border-success/20">
                    Deployed
                  </span>
                </td>
              </tr>
              <tr className="border-b border-border/50">
                <td className="p-2 font-medium">Satellite</td>
                <td className="p-2">12,900 km (2025)</td>
                <td className="p-2">~1 to 48 kbps (only during short passes in low Earth orbit)</td>
                <td className="p-2">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-warning/10 text-warning border border-warning/20">
                    Demonstrated
                  </span>
                </td>
              </tr>
              <tr>
                <td className="p-2 font-medium">Free-space (urban)</td>
                <td className="p-2">~10 km</td>
                <td className="p-2">Weather-dependent</td>
                <td className="p-2">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                    Research
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted-foreground mt-3">
          Notable milestones: Micius satellite (China, 2016), Beijing-Shanghai 2,000 km backbone
          (2017), BT/Toshiba commercial metro network (UK, 2022).
        </p>
        <SectionQuestions section="state-of-the-art" />
      </ReaderSection>

      {/* Section 4: Satellite QKD */}
      <ReaderSection sectionId="satellite-qkd">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Satellite size={20} /> Satellite QKD
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-4">
          Commercial fiber QKD links typically reach about 100 km (some 150 km), because photon loss
          in optical fiber grows exponentially; research has gone further at very low key rates.{' '}
          <InlineTooltip term="Trusted Node">Trusted node</InlineTooltip> chains can extend range,
          but each relay is a potential point of compromise. Satellite QKD bypasses this fundamental
          constraint: free-space optical links through vacuum suffer no fiber absorption, and the
          atmosphere is thin (~10–20 km), meaning a low-Earth-orbit satellite pass traverses a
          relatively short atmospheric path. This makes satellites the leading approach for
          intercontinental and trans-oceanic quantum key distribution — including
          Earth-to-satellite, satellite-to-ground, and inter-satellite links.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          <div className="bg-muted/50 rounded-lg p-3 border border-border">
            <div className="text-sm font-bold text-primary mb-2">Trusted-Node Satellite Relay</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>Satellite acts as a moving trusted node between ground stations</li>
              <li>Generates separate keys with each ground station, then relays</li>
              <li>
                Demonstrated by Micius (China–Austria, 7,600 km; Liao et al., Satellite-Relayed
                Intercontinental Quantum Network)
              </li>
              <li>Simpler to implement with current technology</li>
              <li>Satellite must be physically secured (compromise exposes keys)</li>
            </ul>
          </div>
          <div className="bg-muted/50 rounded-lg p-3 border border-border">
            <div className="text-sm font-bold text-success mb-2">
              Entanglement-Based Satellite QKD
            </div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>
                Satellite distributes <InlineTooltip term="Entanglement">entangled</InlineTooltip>{' '}
                photon pairs to two ground stations
              </li>
              <li>
                The key arises only when the two stations measure their photons, so no key material
                ever exists on the satellite itself
              </li>
              <li>Eliminates the trusted-node vulnerability entirely</li>
              <li>Demonstrated by Micius over 1,120 km (2020)</li>
              <li>More technically demanding; requires high-fidelity photon sources</li>
            </ul>
          </div>
        </div>

        <h3 className="type-block-title mb-2">Key Satellite QKD Initiatives</h3>
        {/* WS7: horizontally-scrollable table with no focusable content — axe
            `scrollable-region-focusable`. tabIndex makes it keyboard-scrollable. */}
        <div
          className="overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- required by WCAG: a scrollable region with no focusable content is unreachable by keyboard; axe's documented fix for `scrollable-region-focusable` (same pattern as VpnSimulationPanel.tsx).
          tabIndex={0}
          role="region"
          aria-label="Satellite QKD initiatives table"
        >
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-2 text-muted-foreground font-medium">Program</th>
                <th className="text-left p-2 text-muted-foreground font-medium">Country</th>
                <th className="text-left p-2 text-muted-foreground font-medium">Operator</th>
                <th className="text-left p-2 text-muted-foreground font-medium">Status</th>
                <th className="text-left p-2 text-muted-foreground font-medium hidden sm:table-cell">
                  Key Achievement
                </th>
              </tr>
            </thead>
            <tbody className="text-foreground/80">
              <tr className="border-b border-border/50">
                <td className="p-2 font-medium">Micius (QUESS)</td>
                <td className="p-2">China</td>
                <td className="p-2 text-xs">CAS / USTC</td>{' '}
                <td className="p-2">
                  {' '}
                  <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border">
                    {' '}
                    Ended, January 2026{' '}
                  </span>{' '}
                </td>
                <td className="p-2 text-xs hidden sm:table-cell">
                  First satellite QKD; intercontinental key exchange (2017)
                </td>
              </tr>
              <tr className="border-b border-border/50">
                <td className="p-2 font-medium">EAGLE-1 / EuroQCI</td>
                <td className="p-2">EU</td>
                <td className="p-2 text-xs">ESA / SES</td>
                <td className="p-2">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-warning/10 text-warning border border-warning/20">
                    Planned
                  </span>
                </td>
                <td className="p-2 text-xs hidden sm:table-cell">
                  Pan-European satellite + terrestrial QKD infrastructure
                </td>
              </tr>
              <tr className="border-b border-border/50">
                <td className="p-2 font-medium">QEYSSat</td>
                <td className="p-2">Canada</td>
                <td className="p-2 text-xs">CSA / U. Waterloo IQC</td>
                <td className="p-2">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-warning/10 text-warning border border-warning/20">
                    Planned
                  </span>
                </td>
                <td className="p-2 text-xs hidden sm:table-cell">
                  Microsatellite QKD demonstrator
                </td>
              </tr>
              <tr className="border-b border-border/50">
                <td className="p-2 font-medium">SOCRATES</td>
                <td className="p-2">Japan</td>
                <td className="p-2 text-xs">NICT</td>
                <td className="p-2">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border">
                    Completed
                  </span>
                </td>
                <td className="p-2 text-xs hidden sm:table-cell">
                  Microsatellite; space-to-ground quantum communication (2016)
                </td>
              </tr>
              <tr className="border-b border-border/50">
                <td className="p-2 font-medium">SpooQy-1</td>
                <td className="p-2">Singapore</td>
                <td className="p-2 text-xs">NUS CQT</td>
                <td className="p-2">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border">
                    Completed
                  </span>
                </td>
                <td className="p-2 text-xs hidden sm:table-cell">
                  CubeSat; entangled photon pairs generated in orbit (2019)
                </td>
              </tr>
              <tr>
                <td className="p-2 font-medium">QKDSat</td>
                <td className="p-2">UK</td>
                <td className="p-2 text-xs">ESA / Honeywell UK</td>
                <td className="p-2">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-warning/10 text-warning border border-warning/20">
                    Planned
                  </span>
                </td>
                <td className="p-2 text-xs hidden sm:table-cell">
                  UK industry satellite QKD mission
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="text-xs text-muted-foreground mt-3">
          Explore all satellite and terrestrial deployments interactively in the Workshop tab (Part
          3: Global Deployments).
        </p>
        <SectionQuestions section="satellite-qkd" />
      </ReaderSection>

      {/* Section 5: Limitations & Agency Positions */}
      <ReaderSection sectionId="limitations-nist-position" className="border-l-4 border-l-warning">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <AlertTriangle size={20} /> Limitations &amp; Agency Positions
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-4">
          While QKD offers unique theoretical security guarantees, it faces significant practical
          limitations. National security agencies (NSA, BSI, ANSSI, NCSC) have expressed skepticism
          about QKD as a general-purpose solution, recommending PQC for most use cases.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          <div className="bg-success/5 rounded-lg p-3 border border-success/20">
            <div className="text-sm font-bold text-success mb-2">Strengths</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>Information-theoretic security (not based on computational assumptions)</li>
              <li>Forward secrecy — past keys remain secure even if future technology advances</li>
              <li>Eavesdropping detection built into the protocol</li>
              <li>Complements PQC as an additional security layer</li>
            </ul>
          </div>
          <div className="bg-destructive/5 rounded-lg p-3 border border-destructive/20">
            <div className="text-sm font-bold text-destructive mb-2">Limitations</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>
                <strong>Distance:</strong> ~100 to 150 km of fiber without trusted nodes
              </li>
              <li>
                <strong>Trusted nodes:</strong> a compromised relay exposes every key that passes
                through it
              </li>
              <li>
                <strong>Cost:</strong> often dedicated fiber, single-photon sources and detectors,
                specialized hardware
              </li>
              <li>
                <strong>Side channels:</strong> real devices have implementation vulnerabilities
              </li>
              <li>
                <strong>Key rate:</strong> orders of magnitude lower than classical methods
              </li>
              <li>
                <strong>No authentication:</strong> QKD itself does not authenticate parties
              </li>
            </ul>
          </div>
        </div>
        <div className="bg-muted/50 rounded-lg p-4 border border-border space-y-3">
          <div>
            <div className="text-sm font-bold text-foreground mb-1">
              NSA Position on QKD (CNSA 2.0 FAQ v2.2, October 2026)
            </div>
            <p className="text-xs text-muted-foreground italic">
              &quot;NSA does not generally consider QKD a practical security solution for protecting
              NSS. NSS owners should not use or research QKD at this time without consulting NSA
              directly.&quot;
            </p>
            <p className="text-xs text-muted-foreground mt-1.5">
              NSS means National Security Systems. The FAQ adds that QKD only distributes keys, so
              it is just one part of a cryptographic system, that it addresses only some security
              threats, and that it needs significant engineering changes to NSS communications
              systems. In earlier QKD guidance (2020), NSA called cryptography based on mathematical
              algorithms a better alternative.
            </p>
          </div>
          <div className="border-t border-border/60 pt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <div className="text-xs font-bold text-foreground mb-1">
                BSI (Germany) &amp; ANSSI (France)
              </div>
              <p className="text-xs text-muted-foreground">
                A 2024 paper by ANSSI, BSI and the Dutch and Swedish agencies says QKD can in
                practice only be considered for some niche uses, and that PQC and symmetric keying
                must be the primary solutions. BSI (TR-02102-1, 2026) does not recommend QKD
                protocols at this time. ANSSI (2022) accepts QKD in niche uses only as extra
                protection on top of algorithmic cryptography, not as a replacement.
              </p>
            </div>
            <div>
              <div className="text-xs font-bold text-foreground mb-1">NCSC (United Kingdom)</div>
              <p className="text-xs text-muted-foreground">
                In its August 2025 paper on quantum networking, NCSC says it will not support the
                use of QKD for government or military applications, and that PQC is the best
                mitigation. For other sectors, QKD should not be solely relied upon, and robust
                quantum-resistant authentication should be used with it. NCSC points to the missing
                authentication, added complexity and the difficulty of building secure
                implementations.
              </p>
            </div>
          </div>
        </div>
        <SectionQuestions section="limitations-nist-position" />
      </ReaderSection>

      {/* Section 6: QKD + Classical KEM */}
      <section data-section-id="integration" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Key size={20} /> QKD + PQC KEM Integration
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-4">
          In practice, QKD is most valuable when combined with{' '}
          <InlineTooltip term="Post-Quantum Cryptography">PQC</InlineTooltip> key encapsulation
          mechanisms. A hybrid approach uses both a QKD-derived key and a shared secret from{' '}
          <InlineTooltip term="ML-KEM">ML-KEM</InlineTooltip> (the NIST post-quantum key
          encapsulation standard), mixing them with HKDF (a hash-based key derivation function) so
          that security holds even if one source is compromised.
        </p>
        <div className="space-y-1.5">
          <div className="text-sm font-bold text-foreground mb-3">
            Hybrid Key Derivation Pipeline
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-2 text-xs text-muted-foreground">
            <div className="bg-primary/10 border border-primary/30 rounded px-3 py-2 text-center">
              <div className="font-bold text-primary">Quantum Channel</div>
              <div>QKD Secret (BB84)</div>
            </div>
            <div className="type-block-title text-muted-foreground">+</div>
            <div className="bg-primary/10 border border-primary/30 rounded px-3 py-2 text-center">
              <div className="font-bold text-primary">Classical Channel</div>
              <div>ML-KEM-768 Secret</div>
            </div>
            <div className="type-block-title text-muted-foreground">&rarr;</div>
            <div className="bg-success/10 border border-success/30 rounded px-3 py-2 text-center">
              <div className="font-bold text-success">HKDF-Extract</div>
              <div>Hybrid Secret Key</div>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-3">
            The combined key is secure as long as either the QKD channel OR the ML-KEM exchange
            remains unbroken — defense in depth.
          </p>
        </div>
        <SectionQuestions section="integration" />
      </section>

      {/* Section 7: QKD + HSM */}
      <section data-section-id="hsm-derivation" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Server size={20} /> QKD + HSM Integration
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-4">
          Hardware Security Modules (HSMs) play a critical role in QKD deployments by providing
          tamper-resistant storage for QKD-derived keys and managing the key lifecycle. The
          integration follows standard patterns of PKCS#11, the common programming interface for
          HSMs.
        </p>
        <div className="space-y-2">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground shrink-0">
              1
            </div>
            <p className="text-sm text-foreground/80">
              <strong>Key Generation:</strong> QKD hardware generates shared secret via BB84 or
              similar protocol between endpoints.
            </p>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground shrink-0">
              2
            </div>
            <p className="text-sm text-foreground/80">
              <strong>HSM Import:</strong> QKD-derived key material is imported into the HSM,
              ideally encrypted under a wrapping key (C_UnwrapKey). C_CreateObject also works, but
              the application then hands over the key in the clear.
            </p>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground shrink-0">
              3
            </div>
            <p className="text-sm text-foreground/80">
              <strong>Key Usage:</strong> Applications access QKD-derived keys through the HSM
              PKCS#11 API for encryption, MAC generation, or further key derivation.
            </p>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground shrink-0">
              4
            </div>
            <p className="text-sm text-foreground/80">
              <strong>Key Rotation:</strong> QKD continuously generates fresh keys; the HSM manages
              rotation and lifecycle (expiry, destruction).
            </p>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-3">
          Learn more about HSM operations and PKCS#11 workflows in the{' '}
          <Link to="/learn/hsm-pqc" className="text-primary hover:underline">
            HSM & PQC Operations module
          </Link>
          .
        </p>
        <SectionQuestions section="hsm-derivation" />
      </section>

      {/* Section 8: Telecom & Government Adoption */}
      <section data-section-id="deployment" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Globe size={20} /> Telecom &amp; Government Adoption
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-4">
          QKD is being adopted primarily by governments and telecom operators who need the highest
          levels of communication security. China leads with the world&apos;s largest QKD
          infrastructure, while Europe is building a pan-continental network through the{' '}
          <InlineTooltip term="EuroQCI">EuroQCI</InlineTooltip> (European Quantum Communication
          Infrastructure) initiative.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
          <div className="text-center space-y-1.5">
            <div className="type-stat">18</div>{' '}
            <div className="text-xs text-muted-foreground">Networks and Projects Listed Here</div>
          </div>
          <div className="text-center space-y-1.5">
            <div className="type-stat">27</div>
            <div className="text-xs text-muted-foreground">EU States in EuroQCI</div>
          </div>
          <div className="text-center space-y-1.5">
            <div className="type-stat">2,000 km</div>
            <div className="text-xs text-muted-foreground">
              Beijing to Shanghai QKD backbone (China), through trusted relay nodes
            </div>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          Explore the full interactive deployment database in the Workshop tab.
        </p>
        <SectionQuestions section="deployment" />
      </section>

      {/* CTA */}
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <RoleButton
          emphasis="primary"
          onClick={onNavigateToWorkshop}
          className="px-6 py-3 font-bold rounded-lg transition-colors flex items-center gap-2 justify-center"
        >
          <Radio size={18} /> Try the BB84 Simulator
        </RoleButton>
      </div>
      <ReadingCompleteButton />
    </div>
  )
}
