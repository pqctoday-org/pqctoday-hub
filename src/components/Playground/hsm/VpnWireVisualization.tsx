// SPDX-License-Identifier: AGPL-3.0-only
import React, { useMemo } from 'react'
import { useVpnPacketStore, type VpnPacket } from '@/store/useVpnPacketStore'
import { EXCHANGE_TYPE } from '@/utils/isakmp'
import { formatBytes } from '@/lib/format'
import { Chip, EmptyState, TimelineLanes, type TimelineLane } from '@/components/grammar'

interface VpnWireVisualizationProps {
  /** When true, the sequence says the tunnel is established. */
  tunnelEstablished: boolean
  /** Active MTU; packets with bytes.length > mtu are fragmented or dropped. */
  mtu: number
  /** When false, oversized packets are dropped instead of fragmented. */
  fragmentationEnabled: boolean
}

const INITIATOR_IP = '192.168.0.1'

/** The packet's own name on the wire, as the capture labels it. */
const classifyPacket = (packet: VpnPacket, mtu: number, fragmentationEnabled: boolean): string => {
  const exchangeType = packet.header?.exchangeType ?? 0
  const oversized = packet.bytes.length > mtu
  if (oversized && exchangeType === EXCHANGE_TYPE.IKE_SA_INIT) {
    // RFC 7383 cannot fragment IKE_SA_INIT (no SK payload yet) — an
    // over-MTU SA_INIT survives only via IP-layer fragmentation.
    return 'IP-fragmented'
  }
  if (oversized && !fragmentationEnabled) return 'Dropped'
  if (oversized) return 'Fragmented'
  if (exchangeType === EXCHANGE_TYPE.IKE_SA_INIT) return 'SA_INIT'
  if (exchangeType === EXCHANGE_TYPE.IKE_INTERMEDIATE) return 'INT'
  if (exchangeType === EXCHANGE_TYPE.IKE_AUTH) return 'AUTH'
  return packet.header?.exchangeName ?? '?'
}

/**
 * The IKEv2 capture as a message sequence (block 8, the same part the TLS simulator uses): one
 * lane for the initiator, one for the responder, each packet numbered in order with its size.
 * Selecting a packet opens it in the packet inspector.
 */
export const VpnWireVisualization: React.FC<VpnWireVisualizationProps> = ({
  tunnelEstablished,
  mtu,
  fragmentationEnabled,
}) => {
  const packets = useVpnPacketStore((s) => s.packets)
  const selectPacket = useVpnPacketStore((s) => s.selectPacket)
  const selectedIndex = useVpnPacketStore((s) => s.selectedIndex)

  const totalBytesInFlight = useMemo(
    () => packets.reduce((sum, p) => sum + p.bytes.length, 0),
    [packets]
  )

  const lanes: TimelineLane[] = (['initiator', 'responder'] as const).map((party) => ({
    id: party,
    label: party === 'initiator' ? 'Initiator' : 'Responder',
    items: packets.flatMap((packet, idx) =>
      (packet.srcIp === INITIATOR_IP) === (party === 'initiator')
        ? [
            {
              id: String(idx),
              label: classifyPacket(packet, mtu, fragmentationEnabled),
              date: null,
              tag: String(idx),
              seq: idx + 1,
              chips: <Chip family="category" word={formatBytes(packet.bytes.length)} />,
            },
          ]
        : []
    ),
  }))

  return (
    <div className="flex flex-col gap-2" data-testid="vpn-wire-viz">
      {packets.length === 0 ? (
        <EmptyState thing="messages" reason="not-recorded" />
      ) : (
        <TimelineLanes
          sequence
          title="Message sequence"
          lanes={lanes}
          emptyThing="messages"
          selectedId={selectedIndex >= 0 ? String(selectedIndex) : undefined}
          onOpen={(tag) => selectPacket(Number(tag))}
        />
      )}
      <p className="type-small flex flex-wrap items-center gap-2 text-muted-foreground">
        <span>
          In flight:{' '}
          <span className="type-code text-foreground">{formatBytes(totalBytesInFlight)}</span>
        </span>
        <span>
          Packets: <span className="type-code text-foreground">{packets.length}</span>
        </span>
        {tunnelEstablished && <Chip family="category" word="Tunnel established" />}
      </p>
    </div>
  )
}
