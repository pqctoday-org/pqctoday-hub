// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState } from 'react'
import { Cpu, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { GRID_LINK_PROFILES, GRID_CRYPTO_MECHANISMS } from '../data/energyGridData'

export const SubstationMtuBudget: React.FC = () => {
  const [selectedLinkId, setSelectedLinkId] = useState<string>('goose-l2')
  const [selectedMechId, setSelectedMechId] = useState<string>('ml-dsa-44')
  const [appPayloadBytes, setAppPayloadBytes] = useState<number>(180)

  const link = GRID_LINK_PROFILES.find((l) => l.id === selectedLinkId) ?? GRID_LINK_PROFILES[0]
  const mech =
    GRID_CRYPTO_MECHANISMS.find((m) => m.id === selectedMechId) ?? GRID_CRYPTO_MECHANISMS[0]

  const totalFrameBytes = link.headerOverheadBytes + appPayloadBytes + mech.wirePayloadBytes
  const usablePayloadBytes = Math.max(1, link.mtuBytes - link.headerOverheadBytes)
  const fragmentsRequired = Math.ceil(
    (appPayloadBytes + mech.wirePayloadBytes) / usablePayloadBytes
  )
  const serializationMs = Number(
    (((totalFrameBytes * 8) / (link.throughputKbps * 1000)) * 1000).toFixed(2)
  )
  const estimatedLatencyMs = Number((serializationMs + mech.typicalComputeMs).toFixed(2))

  const exceedsMtu = totalFrameBytes > link.mtuBytes
  const exceedsLatency = estimatedLatencyMs > link.latencyBudgetMs
  const isL2NoFragFail = link.id === 'goose-l2' && exceedsMtu
  const isQuantumVulnerable = mech.quantumStatus === 'vulnerable'

  const verdict = (() => {
    if (isL2NoFragFail || exceedsLatency) {
      return {
        status: 'FAIL — Exceeds Hard Real-Time / Layer 2 Constraint',
        tone: 'border-status-error/50 bg-status-error/10 text-status-error',
        icon: <AlertTriangle size={17} className="shrink-0" />,
        guidance: isL2NoFragFail
          ? `${mech.label} adds ${mech.wirePayloadBytes.toLocaleString()} B on the wire (${totalFrameBytes.toLocaleString()} B total vs. ${link.mtuBytes.toLocaleString()} B L2 Ethernet MTU). Layer 2 GOOSE/SV frames cannot fragment. Use a symmetric MAC such as HMAC-SHA-256 (32 B) on the protection messages, and keep post-quantum signatures for work outside the loop, such as firmware signing.`
          : `Estimated ${estimatedLatencyMs} ms exceeds the ${link.latencyBudgetMs} ms budget on ${link.name}. Offload asymmetric operations to session setup and use symmetric MACs per message.${
              isQuantumVulnerable ? ` ${mech.label} is also broken by Shor’s algorithm.` : ''
            }`,
      }
    }
    if (isQuantumVulnerable) {
      return {
        status: exceedsMtu
          ? 'LEGACY — Needs Several Frames and Is Quantum-Vulnerable'
          : 'LEGACY — Fits Link Budget, but Quantum-Vulnerable',
        tone: 'border-status-warning/50 bg-status-warning/10 text-status-warning',
        icon: <ShieldAlert size={17} className="shrink-0" />,
        guidance: `${mech.label} ${
          exceedsMtu
            ? `needs ${fragmentsRequired} frames (${totalFrameBytes.toLocaleString()} B vs. ${link.mtuBytes.toLocaleString()} B MTU)`
            : `fits within the ${link.mtuBytes.toLocaleString()} B MTU and ${link.latencyBudgetMs.toLocaleString()} ms budget`
        }. It is broken by Shor’s algorithm and deprecated after 2030 under NIST IR 8547.`,
      }
    }
    if (exceedsMtu && mech.category === 'symmetric-mac') {
      return {
        status: 'CAUTION — Multi-Frame Fragmentation Required',
        tone: 'border-status-warning/50 bg-status-warning/10 text-status-warning',
        icon: <AlertTriangle size={17} className="shrink-0" />,
        guidance: `${mech.label} adds only ${mech.wirePayloadBytes} B, but with this payload the message needs ${fragmentsRequired} frames (${totalFrameBytes.toLocaleString()} B vs. ${link.mtuBytes.toLocaleString()} B MTU). A symmetric MAC is still the smallest option here; send shorter payloads to use fewer frames.`,
      }
    }
    if (exceedsMtu) {
      return {
        status: 'CAUTION — Multi-Frame Fragmentation Required',
        tone: 'border-status-warning/50 bg-status-warning/10 text-status-warning',
        icon: <AlertTriangle size={17} className="shrink-0" />,
        guidance: `${mech.label} requires ${fragmentsRequired} frames (${totalFrameBytes.toLocaleString()} B vs. ${link.mtuBytes.toLocaleString()} B MTU). Acceptable for infrequent control-plane session setup (TLS 1.3 / IKEv2 with RFC 7383 fragmentation) on IP links, but avoid per-message use on constrained ${link.name} links.`,
      }
    }
    if (mech.category === 'pqc-kem' && link.id === 'goose-l2') {
      return {
        status: 'CAUTION — Key Exchange Is Not a Per-Frame Authenticator',
        tone: 'border-status-warning/50 bg-status-warning/10 text-status-warning',
        icon: <AlertTriangle size={17} className="shrink-0" />,
        guidance: `${mech.label} fits the byte budget but is a key-encapsulation mechanism, not a per-frame message authenticator. Use it to set up sessions such as TLS, and keep a symmetric MAC such as HMAC-SHA-256 on each GOOSE/SV frame. GDOI group key distribution has no standard post-quantum option yet.`,
      }
    }
    return {
      status: 'PASS — Quantum-Safe & Within Link Budget',
      tone: 'border-status-success/50 bg-status-success/10 text-status-success',
      icon: <CheckCircle2 size={17} className="shrink-0" />,
      guidance: `${mech.label} fits in a single ${link.mtuBytes.toLocaleString()} B frame (${totalFrameBytes.toLocaleString()} B total) and completes in ~${estimatedLatencyMs} ms (within the ${link.latencyBudgetMs} ms budget). Keys for symmetric MACs still need a quantum-safe way to reach each device.`,
    }
  })()

  return (
    <div className="space-y-6">
      {/* Selectors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
          <h3 className="type-block-title">1. Select Utility Link Profile</h3>
          <div role="group" aria-label="Select utility link profile" className="space-y-2">
            {GRID_LINK_PROFILES.map((profile) => {
              const active = profile.id === link.id
              return (
                <Button
                  key={profile.id}
                  variant="ghost"
                  aria-pressed={active}
                  onClick={() => setSelectedLinkId(profile.id)}
                  className={`max-md:min-h-touch w-full h-auto flex-col items-stretch text-left rounded-lg border p-3 transition-colors ${
                    active
                      ? 'border-primary bg-primary/10 hover:bg-primary/15'
                      : 'border-border bg-muted/20 hover:border-primary/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <span className="text-xs font-bold text-foreground">{profile.name}</span>
                    <span className="type-code font-mono text-primary">
                      MTU {profile.mtuBytes} B · ≤{profile.latencyBudgetMs} ms
                    </span>
                  </div>
                  <p className="type-small font-normal text-muted-foreground mt-1">
                    {profile.protocol}
                  </p>
                </Button>
              )
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
          <h3 className="type-block-title">2. Select Cryptographic Mechanism</h3>
          <div role="group" aria-label="Select cryptographic mechanism" className="space-y-2">
            {GRID_CRYPTO_MECHANISMS.map((m) => {
              const active = m.id === mech.id
              return (
                <Button
                  key={m.id}
                  variant="ghost"
                  aria-pressed={active}
                  onClick={() => setSelectedMechId(m.id)}
                  className={`max-md:min-h-touch w-full h-auto flex-col items-stretch text-left rounded-lg border p-3 transition-colors ${
                    active
                      ? 'border-primary bg-primary/10 hover:bg-primary/15'
                      : 'border-border bg-muted/20 hover:border-primary/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <span className="text-xs font-bold text-foreground">{m.label}</span>
                    <span className="type-code font-mono font-normal text-muted-foreground">
                      Wire: {m.wirePayloadBytes.toLocaleString()} B
                    </span>
                  </div>
                  <p className="type-small font-normal text-muted-foreground mt-1">{m.standard}</p>
                </Button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Application Payload Slider */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="grid-app-payload-slider"
            className="text-sm font-semibold text-foreground"
          >
            Application Payload Size (GOOSE APDU / DNP3 / DLMS payload):{' '}
            <span className="text-primary font-mono">{appPayloadBytes} B</span>
          </label>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAppPayloadBytes(64)}
              className="h-7 text-xs max-md:min-h-touch"
            >
              Small (64 B)
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAppPayloadBytes(180)}
              className="h-7 text-xs max-md:min-h-touch"
            >
              Typical GOOSE (180 B)
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAppPayloadBytes(512)}
              className="h-7 text-xs max-md:min-h-touch"
            >
              Telemetry Block (512 B)
            </Button>
          </div>
        </div>
        <input
          id="grid-app-payload-slider"
          type="range"
          min={32}
          max={800}
          step={16}
          value={appPayloadBytes}
          onChange={(e) => setAppPayloadBytes(Number(e.target.value))}
          className="w-full accent-primary max-md:min-h-touch"
        />
      </div>

      {/* Verdict & Computed Breakdown */}
      <div className={`rounded-xl border p-4 space-y-2 ${verdict.tone}`} role="status">
        <div className="flex items-center gap-2 type-block-title">
          {verdict.icon}
          <span>{verdict.status}</span>
        </div>
        <p className="text-xs text-foreground/90 leading-relaxed">{verdict.guidance}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Total Frame Size</p>
          <p className="type-stat mt-1">{totalFrameBytes.toLocaleString()} B</p>
          <p className="type-small text-muted-foreground mt-1">
            Hdr {link.headerOverheadBytes} + App {appPayloadBytes} + Crypto {mech.wirePayloadBytes}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Frames / Fragments</p>
          <p
            className={`type-stat mt-1 ${exceedsMtu ? 'text-status-error' : 'text-status-success'}`}
          >
            {fragmentsRequired}x
          </p>
          <p className="type-small text-muted-foreground mt-1">
            Link MTU: {link.mtuBytes.toLocaleString()} B
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Est. Crypto + Wire Latency</p>
          <p
            className={`type-stat mt-1 ${exceedsLatency ? 'text-status-error' : 'text-foreground'}`}
          >
            {estimatedLatencyMs} ms
          </p>
          <p className="type-small text-muted-foreground mt-1">
            Budget: ≤{link.latencyBudgetMs.toLocaleString()} ms. Compute time is assumed, not
            measured.
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Public Key Size</p>
          <p className="type-stat mt-1">
            {mech.publicKeyBytes === 0 ? 'Symmetric' : `${mech.publicKeyBytes.toLocaleString()} B`}
          </p>
          <p className="type-small text-muted-foreground mt-1">
            {mech.quantumStatus === 'quantum-safe' ? 'Quantum-resistant' : 'Shor-vulnerable'}
          </p>
        </div>
      </div>

      {/* Mechanism Note */}
      <div className="rounded-2xl border border-border bg-card p-4 flex items-start gap-2.5 text-xs">
        <Cpu size={16} className="text-primary shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-foreground">{mech.label} Engineering Note</p>
          <p className="text-muted-foreground leading-relaxed">{mech.detail}</p>
        </div>
      </div>
    </div>
  )
}
