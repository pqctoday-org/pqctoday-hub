// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState } from 'react'
import { BarChart2, Info, Zap, AlertTriangle, Building2, Activity } from 'lucide-react'
import {
  BENCHMARK_DATA,
  NETWORK_PROFILE_LABELS,
  ALGORITHM_SET_LABELS,
  PRODUCTION_TLS_KPIS,
  PRODUCTION_VPN_KPIS,
  ENVIRONMENT_SCENARIOS,
  TRAFFIC_PATTERNS,
  type AlgorithmSet,
  type NetworkProfile,
  type EnvironmentScenario,
  type TrafficPattern,
} from '../data/testingConstants'
import { Button } from '@/components/ui/button'
import { Expander } from '@/components/grammar'
import { formatDuration } from '@/lib/format'

// Retain the module's existing illustrative TCP payload-size assumption.
const SAMPLE_MSS_BYTES = 1460

const METRICS = [
  {
    key: 'tlsHandshakeMs',
    label: 'TLS Handshake',
    unit: 'ms',
    maxVal: 1600,
    description: 'Full TLS 1.3 handshake latency (ClientHello → Finished)',
  },
  {
    key: 'saSetupMs',
    label: 'IKEv2 SA Setup',
    unit: 'ms',
    maxVal: 100000,
    description: 'IKEv2 Security Association establishment (4 messages)',
  },
  {
    key: 'certSizeKb',
    label: 'Certificate Size',
    unit: 'KB',
    maxVal: 20,
    description:
      'Modeled certificate size (affects the Certificate message flight, not ClientHello)',
  },
  {
    key: 'clientHelloBytes',
    label: 'ClientHello Size',
    unit: 'B',
    maxVal: 1600,
    description: 'TLS ClientHello byte count (segment estimates assume a 1,460 B MSS)',
  },
] as const

type MetricKey = (typeof METRICS)[number]['key']

const ALG_SETS: AlgorithmSet[] = ['classical', 'hybrid', 'pure-pqc']

const formatVal = (val: number, unit: string) => {
  if (unit === 'ms') return formatDuration(val, 'ms')
  if (unit === 'KB') return `${val}KB`
  return `${val} B`
}

const formatProductionVal = (val: number, unit: string) => {
  if (unit === 'ms') return val >= 1000 ? `${(val / 1000).toFixed(1)}s` : `${val.toFixed(1)}ms`
  if (val >= 10000) return `${(val / 1000).toFixed(1)}K`
  if (val >= 1000) return `${(val / 1000).toFixed(2)}K`
  return val.toFixed(val < 10 ? 2 : 0)
}

const barWidth = (val: number, maxVal: number) => Math.min(100, (val / maxVal) * 100)

const formatRelativeChange = (classical: number, hybrid: number): string => {
  if (classical === 0) return 'Relative change cannot be calculated: classical value is zero'
  const change = ((hybrid - classical) / classical) * 100
  const direction = change > 0 ? 'increase' : change < 0 ? 'decrease' : 'change'
  return `${Math.abs(change).toFixed(2)}% ${direction} vs classical`
}

const formatPairValue = (value: number) =>
  value.toLocaleString('en-US', { maximumSignificantDigits: 12 })

const ALG_BAR_COLORS: Record<AlgorithmSet, string> = {
  classical: 'bg-status-warning',
  hybrid: 'bg-status-info',
  'pure-pqc': 'bg-status-success',
}

export const PerformanceBenchmarkDesigner: React.FC = () => {
  const [networkProfile, setNetworkProfile] = useState<NetworkProfile>('wan')
  const [selectedMetric, setSelectedMetric] = useState<MetricKey>('tlsHandshakeMs')
  const [showInsight, setShowInsight] = useState(false)
  const [envScenario, setEnvScenario] = useState<EnvironmentScenario>('clean-path')
  const [trafficPattern, setTrafficPattern] = useState<TrafficPattern>('steady-state')

  const metric = METRICS.find((m) => m.key === selectedMetric)!

  return (
    <div className="space-y-6">
      {/* Tool banner */}
      <div className="flex items-start gap-3 p-3 rounded-lg bg-primary/5 border border-primary/20">
        <BarChart2 size={16} className="text-primary mt-0.5 shrink-0" />
        <p className="text-xs text-muted-foreground">
          <span className="font-semibold text-foreground">Illustrative comparison:</span> Explore
          stored performance examples for Classical, Hybrid PQC and Pure PQC. This activity does not
          execute benchmarks; selected profiles and adjustments are planning assumptions.
        </p>
      </div>

      {/* Network profile selector */}
      <div className="space-y-2">
        <span className="text-sm font-medium text-foreground">Network Profile:</span>
        <div className="grid sm:grid-cols-3 gap-2">
          {(
            Object.entries(NETWORK_PROFILE_LABELS) as [
              NetworkProfile,
              (typeof NETWORK_PROFILE_LABELS)[NetworkProfile],
            ][]
          ).map(([id, info]) => (
            <Button
              variant="ghost"
              size="tile"
              key={id}
              onClick={() => setNetworkProfile(id)}
              className={`max-md:min-h-touch text-left p-3 rounded-lg border transition-all ${
                networkProfile === id
                  ? 'bg-primary/10 border-primary/40'
                  : 'bg-muted/30 border-border hover:border-border/80'
              }`}
            >
              <div className="font-semibold text-xs text-foreground mb-0.5">{info.label}</div>
              <div className="text-xs text-muted-foreground">{info.description}</div>
            </Button>
          ))}
        </div>
      </div>

      {/* Metric selector */}
      <div className="space-y-2">
        <span className="text-sm font-medium text-foreground">Measurement Metric:</span>
        <div className="flex flex-wrap gap-2">
          {METRICS.map((m) => (
            <Button
              variant="ghost"
              key={m.key}
              onClick={() => setSelectedMetric(m.key)}
              className={`max-md:min-h-touch text-xs px-3 py-1.5 rounded-full border transition-colors ${
                selectedMetric === m.key
                  ? 'bg-primary text-primary-foreground border-primary font-semibold'
                  : 'bg-background/60 text-muted-foreground border-border hover:border-primary/50'
              }`}
            >
              {m.label}
            </Button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground pl-1">{metric.description}</p>
      </div>

      {/* Bar chart comparison */}
      <div className="space-y-4">
        <h3 className="type-block-title">
          {metric.label} — {NETWORK_PROFILE_LABELS[networkProfile].label}
        </h3>

        {ALG_SETS.map((alg) => {
          const data = BENCHMARK_DATA[alg][networkProfile]
          const raw = data[selectedMetric] as number
          const pct = barWidth(raw, metric.maxVal)
          const info = ALGORITHM_SET_LABELS[alg]

          return (
            <div key={alg} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <div>
                  <span className={`font-semibold ${info.color}`}>{info.label}</span>
                  <span className="text-muted-foreground ml-2">{info.description}</span>
                </div>
                <span className={`font-mono font-bold tabular-nums ${info.color}`}>
                  {formatVal(raw, metric.unit)}
                </span>
              </div>
              <div className="h-6 bg-muted rounded-full overflow-hidden">
                <div
                  className={`h-full ${ALG_BAR_COLORS[alg]} transition-all duration-700 flex items-center px-2`}
                  style={{ width: `${pct}%` }}
                >
                  {pct > 20 && (
                    <span className="text-xs text-primary-foreground font-semibold">
                      {formatVal(raw, metric.unit)}
                    </span>
                  )}
                </div>
              </div>
              {selectedMetric === 'clientHelloBytes' && (
                <p
                  role="note"
                  aria-label={`${info.label} ClientHello segment estimate`}
                  className="text-xs text-muted-foreground"
                >
                  Client → server: {data.clientHelloBytes.toLocaleString()} modeled ClientHello
                  bytes require at least {Math.ceil(data.clientHelloBytes / SAMPLE_MSS_BYTES)} TCP{' '}
                  {Math.ceil(data.clientHelloBytes / SAMPLE_MSS_BYTES) === 1
                    ? 'segment'
                    : 'segments'}
                  , assuming a 1,460 B MSS. This lower bound assumes these bytes are packed into TCP
                  payloads; additional framing or coalesced data can increase the count. This is not
                  a measured packet trace. Segmentation alone does not establish an added RTT:
                  inspect each direction&apos;s actual flight bytes, send/receive windows and loss
                  with your production tools.
                </p>
              )}
              {selectedMetric === 'certSizeKb' && (
                <p
                  role="note"
                  aria-label={`${info.label} Certificate flight scope`}
                  className="text-xs text-muted-foreground"
                >
                  Server → client: modeled certificate size {formatVal(raw, metric.unit)} in this
                  server-authentication example, not the complete Certificate message or server
                  flight. The chain, framing and other handshake messages also contribute. Use
                  captured per-direction flight bytes and actual TCP windows to assess segmentation
                  and RTT; this modeled size does not determine them.
                </p>
              )}
            </div>
          )
        })}
      </div>

      {/* Key insights panel */}
      <Expander
        open={showInsight}
        onOpenChange={setShowInsight}
        title={
          <span className="flex items-center gap-2 text-primary">
            <Info size={14} aria-hidden="true" />
            {showInsight ? 'Hide' : 'Show'} key insights for this profile
          </span>
        }
      >
        <div className="space-y-3 pt-2">
          <Insight
            label="TCP-to-TLS overhead dominates"
            text={`A TCP handshake plus a TLS 1.3 handshake takes two round trips (${NETWORK_PROFILE_LABELS[networkProfile].rttMs * 2}ms at ${NETWORK_PROFILE_LABELS[networkProfile].rttMs}ms network RTT) before application data flows — crypto cost is usually <5% of total (our estimate). PQC's main impact is byte size, not computation.`}
          />
          {selectedMetric === 'saSetupMs' && networkProfile === 'wan' && (
            <Insight
              label="IKEv2 pure-PQC cliff"
              text={`In this stored model, IKEv2 SA setup rises from 240ms (classical) to 12,626ms (pure PQC) on WAN, about 53×, while hybrid stays at 380ms (1.6×). These are planning assumptions, not a benchmark run: test hybrid and pure-PQC VPN configurations on your own gateways before choosing.`}
            />
          )}
          {selectedMetric === 'saSetupMs' && networkProfile === 'satellite' && (
            <Insight
              label="Satellite pure-PQC renders VPN unusable"
              text="In this model, pure PQC SA setup reaches 95 seconds on satellite links, which would make a site-to-site VPN unusable. Hybrid stays at 7.2 seconds (this module's planning assumption, not a measurement). For satellite links, defer pure-PQC IPSec and use hybrid ML-KEM in IKEv2 (an IETF Internet-Draft awaiting publication as an RFC, draft-ietf-ipsecme-ikev2-mlkem) once your gateways support it."
            />
          )}
          {networkProfile === 'lan' && (
            <Insight
              label="LAN overhead is small for TLS"
              text="In this model, TLS handshake time on LAN rises by 25% for hybrid PQC and 50% for pure PQC, a few milliseconds. IKEv2 SA setup rises much more: 38ms to 68ms for hybrid and 380ms for pure PQC. Measure both before enabling PQC."
            />
          )}
          <Insight
            label="Large ClientHellos span several segments"
            text={`A ClientHello of about 1,500 B spans two TCP segments at a 1,460 B MSS, which is inside the initial window of up to 10 segments (14,600 B) that RFC 6928 applies in the first round-trip time. A flight larger than that window, such as a 17 KB pure ML-DSA-65 certificate chain (a planning assumption), takes more than one round trip. Real sizes depend on what else the client sends, so a hybrid ClientHello can also fit in one segment. Some middleboxes assume the ClientHello fits in one packet, so measure with your own load balancers. One round trip on the selected network profile is ${NETWORK_PROFILE_LABELS[networkProfile].rttMs}ms.`}
          />
        </div>
      </Expander>

      {/* Throughput comparison */}
      <div className="p-3 rounded-lg bg-muted border border-border">
        <div className="flex items-center gap-2 mb-3">
          <Zap size={13} className="text-primary" />
          <span className="text-xs font-semibold text-foreground">Sustained Throughput Impact</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center text-xs">
          {ALG_SETS.map((alg) => {
            const pct = BENCHMARK_DATA[alg][networkProfile].throughputPct
            const info = ALGORITHM_SET_LABELS[alg]
            return (
              <div key={alg}>
                <div className={`type-stat ${info.color}`}>{pct}%</div>
                <div className="text-muted-foreground">{info.label}</div>
                <div className="text-muted-foreground type-small">of classical</div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ─── Production-Scale KPIs (VIAVI TeraVM) ─────────────────────── */}
      <div className="pt-4 border-t border-border space-y-4">
        <div className="flex items-start gap-3 p-3 rounded-lg bg-status-warning/5 border border-status-warning/20">
          <Activity size={16} className="text-status-warning mt-0.5 shrink-0" />
          <p className="text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">Illustrative KPI adjustments:</span>{' '}
            Stored reference values are attributed to VIAVI&apos;s Testing, Measuring and Managing
            PQC Migration white paper; those source figures are not independently verified here. The
            controls apply the arithmetic below, not a reproduced benchmark or a validated capacity,
            queue or offered-load model.
          </p>
        </div>
        <p className="text-xs text-muted-foreground">
          TLS latency is multiplied by the selected environment factor. TLS rates are divided by
          both environment and traffic factors. VPN latency is multiplied by the environment factor
          and VPN rates divided by it; the traffic control does not change VPN values. These
          authored adjustments do not measure how a deployment responds to load.
        </p>

        {/* Environment scenario selector */}
        <div className="space-y-2">
          <span className="text-sm font-medium text-foreground flex items-center gap-2">
            <Building2 size={14} className="text-muted-foreground" />
            Network Environment:
          </span>
          <div className="grid sm:grid-cols-3 gap-2">
            {(
              Object.entries(ENVIRONMENT_SCENARIOS) as [
                EnvironmentScenario,
                (typeof ENVIRONMENT_SCENARIOS)[EnvironmentScenario],
              ][]
            ).map(([id, info]) => (
              <Button
                variant="ghost"
                key={id}
                onClick={() => setEnvScenario(id)}
                className={`max-md:min-h-touch text-left p-3 rounded-lg border transition-all h-auto ${
                  envScenario === id
                    ? 'bg-primary/10 border-primary/40'
                    : 'bg-muted/30 border-border hover:border-border/80'
                }`}
              >
                <div className="font-semibold text-xs text-foreground mb-0.5">{info.label}</div>
                <div className="text-xs text-muted-foreground whitespace-normal">
                  {id === 'ngfw-inspection'
                    ? '2× crypto overhead per hop'
                    : id === 'multi-hop-proxy'
                      ? '3× crypto overhead in this model (NGFW+SGW+DLP)'
                      : 'Baseline — no middlebox overhead'}
                </div>
              </Button>
            ))}
          </div>
        </div>

        {/* Traffic pattern selector */}
        <div className="space-y-2">
          <span className="text-sm font-medium text-foreground flex items-center gap-2">
            <Activity size={14} className="text-muted-foreground" />
            Traffic Pattern:
          </span>
          <div className="grid sm:grid-cols-3 gap-2">
            {(
              Object.entries(TRAFFIC_PATTERNS) as [
                TrafficPattern,
                (typeof TRAFFIC_PATTERNS)[TrafficPattern],
              ][]
            ).map(([id, info]) => (
              <Button
                variant="ghost"
                size="tile"
                key={id}
                onClick={() => setTrafficPattern(id)}
                className={`max-md:min-h-touch text-left p-3 rounded-lg border transition-all h-auto ${
                  trafficPattern === id
                    ? 'bg-primary/10 border-primary/40'
                    : 'bg-muted/30 border-border hover:border-border/80'
                }`}
              >
                <div className="font-semibold text-xs text-foreground mb-0.5">{info.label}</div>
                <div className="text-xs text-muted-foreground whitespace-normal">
                  {id === 'burst-login-storm'
                    ? '5× connection spike'
                    : id === 'microservice-chatter'
                      ? '10× connection multiplier'
                      : 'Persistent connections'}
                </div>
              </Button>
            ))}
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Relative change = (Hybrid − Classical) / Classical × 100. The classical value is the
          denominator. Percentages use the adjusted values shown below each comparison, rather than
          the rounded chart labels. An increase or decrease describes that metric, not a security or
          overall performance grade.
        </p>

        {/* TLS KPI table */}
        <div className="space-y-3">
          <h3 className="type-block-title">
            HTTP + TLS arithmetic illustration — {ENVIRONMENT_SCENARIOS[envScenario].label}
            {trafficPattern !== 'steady-state' && ` × ${TRAFFIC_PATTERNS[trafficPattern].label}`}
          </h3>
          <div className="space-y-2">
            {PRODUCTION_TLS_KPIS.map((kpi) => {
              const envMul = ENVIRONMENT_SCENARIOS[envScenario].overheadMultiplier
              const trafMul = TRAFFIC_PATTERNS[trafficPattern].connectionMultiplier
              const isLatency = kpi.unit === 'ms'
              // Latency metrics scale with environment multiplier and traffic pattern
              // Rate metrics scale inversely with environment multiplier
              const adjustedClassical = isLatency
                ? kpi.classical * envMul
                : kpi.classical / envMul / trafMul
              const adjustedHybrid = isLatency ? kpi.hybrid * envMul : kpi.hybrid / envMul / trafMul

              const maxBar = isLatency
                ? Math.max(adjustedHybrid, 1)
                : Math.max(adjustedClassical, 1)

              return (
                <div key={kpi.label} className="p-2 rounded bg-muted/50">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-xs font-medium text-foreground">{kpi.label}</span>
                    <span className="type-small text-muted-foreground">{kpi.unit}</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="type-small text-status-warning w-14 shrink-0">
                        Classical
                      </span>
                      <div className="flex-1 h-4 bg-background rounded overflow-hidden">
                        <div
                          className="h-full bg-status-warning transition-all duration-500"
                          style={{
                            width: `${Math.min(100, (adjustedClassical / maxBar) * 100)}%`,
                          }}
                        />
                      </div>
                      <span className="type-code font-mono text-foreground w-20 text-right tabular-nums">
                        {formatProductionVal(adjustedClassical, kpi.unit)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="type-small text-status-info w-14 shrink-0">Hybrid</span>
                      <div className="flex-1 h-4 bg-background rounded overflow-hidden">
                        <div
                          className="h-full bg-status-info transition-all duration-500"
                          style={{
                            width: `${Math.min(100, (adjustedHybrid / maxBar) * 100)}%`,
                          }}
                        />
                      </div>
                      <span className="type-code font-mono text-foreground w-20 text-right tabular-nums">
                        {formatProductionVal(adjustedHybrid, kpi.unit)}
                      </span>
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground mt-2 break-words">
                    <div>{formatRelativeChange(adjustedClassical, adjustedHybrid)}</div>
                    <div>
                      Classical {formatPairValue(adjustedClassical)} {kpi.unit} → Hybrid{' '}
                      {formatPairValue(adjustedHybrid)} {kpi.unit}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* VPN KPI table */}
        <div className="space-y-3">
          <h3 className="type-block-title">
            IKEv2 IPSec VPN arithmetic illustration — {ENVIRONMENT_SCENARIOS[envScenario].label}
          </h3>
          <div className="space-y-2">
            {PRODUCTION_VPN_KPIS.map((kpi) => {
              const envMul = ENVIRONMENT_SCENARIOS[envScenario].overheadMultiplier
              const isLatency = kpi.unit === 'ms'
              const adjustedClassical = isLatency ? kpi.classical * envMul : kpi.classical / envMul
              const adjustedHybrid = isLatency ? kpi.hybrid * envMul : kpi.hybrid / envMul
              const maxBar = isLatency
                ? Math.max(adjustedHybrid, 1)
                : Math.max(adjustedClassical, 1)

              return (
                <div key={kpi.label} className="p-2 rounded bg-muted/50">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-xs font-medium text-foreground">{kpi.label}</span>
                    <span className="type-small text-muted-foreground">{kpi.unit}</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="type-small text-status-warning w-14 shrink-0">
                        Classical
                      </span>
                      <div className="flex-1 h-4 bg-background rounded overflow-hidden">
                        <div
                          className="h-full bg-status-warning transition-all duration-500"
                          style={{
                            width: `${Math.min(100, (adjustedClassical / maxBar) * 100)}%`,
                          }}
                        />
                      </div>
                      <span className="type-code font-mono text-foreground w-20 text-right tabular-nums">
                        {formatProductionVal(adjustedClassical, kpi.unit)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="type-small text-status-info w-14 shrink-0">Hybrid</span>
                      <div className="flex-1 h-4 bg-background rounded overflow-hidden">
                        <div
                          className="h-full bg-status-info transition-all duration-500"
                          style={{
                            width: `${Math.min(100, (adjustedHybrid / maxBar) * 100)}%`,
                          }}
                        />
                      </div>
                      <span className="type-code font-mono text-foreground w-20 text-right tabular-nums">
                        {formatProductionVal(adjustedHybrid, kpi.unit)}
                      </span>
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground mt-2 break-words">
                    <div>{formatRelativeChange(adjustedClassical, adjustedHybrid)}</div>
                    <div>
                      Classical {formatPairValue(adjustedClassical)} {kpi.unit} → Hybrid{' '}
                      {formatPairValue(adjustedHybrid)} {kpi.unit}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Environment impact callout */}
        {envScenario !== 'clean-path' && (
          <div className="flex items-start gap-2 p-3 rounded-lg bg-status-warning/10 border border-status-warning/30">
            <AlertTriangle size={14} className="text-status-warning mt-0.5 shrink-0" />
            <p className="text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">
                {ENVIRONMENT_SCENARIOS[envScenario].label}:
              </span>{' '}
              {ENVIRONMENT_SCENARIOS[envScenario].description}
            </p>
          </div>
        )}
        {trafficPattern !== 'steady-state' && (
          <div className="flex items-start gap-2 p-3 rounded-lg bg-status-info/10 border border-status-info/30">
            <Activity size={14} className="text-status-info mt-0.5 shrink-0" />
            <p className="text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">
                {TRAFFIC_PATTERNS[trafficPattern].label}:
              </span>{' '}
              {TRAFFIC_PATTERNS[trafficPattern].description}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

const Insight: React.FC<{ label: string; text: string }> = ({ label, text }) => (
  <div>
    <p className="text-xs font-semibold text-foreground mb-0.5">{label}</p>
    <p className="text-xs text-muted-foreground">{text}</p>
  </div>
)
