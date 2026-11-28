// SPDX-License-Identifier: AGPL-3.0-only
import { afterEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { useVpnPacketStore, type VpnPacket } from '@/store/useVpnPacketStore'
import { EXCHANGE_TYPE } from '@/utils/isakmp'
import { VpnWireVisualization } from './VpnWireVisualization'

const packet = (seq: number, srcIp: string, size: number, exchangeType: number): VpnPacket =>
  ({
    seq,
    srcIp,
    dstIp: srcIp === '192.168.0.1' ? '192.168.0.2' : '192.168.0.1',
    bytes: new Uint8Array(size),
    header: { exchangeType, exchangeName: 'X' },
  }) as unknown as VpnPacket

afterEach(() => useVpnPacketStore.setState({ packets: [], selectedIndex: -1 }))

describe('the IKEv2 capture as a message sequence', () => {
  it('numbers the packets in order, each in its party lane with its size', () => {
    useVpnPacketStore.setState({
      packets: [
        packet(1, '192.168.0.1', 1200, EXCHANGE_TYPE.IKE_SA_INIT),
        packet(2, '192.168.0.2', 1400, EXCHANGE_TYPE.IKE_SA_INIT),
        packet(3, '192.168.0.1', 300, EXCHANGE_TYPE.IKE_AUTH),
      ],
    })
    render(<VpnWireVisualization tunnelEstablished mtu={1500} fragmentationEnabled />)
    const rows = screen.getAllByRole('listitem').filter((li) => li.dataset.lane)
    expect(rows.map((r) => r.dataset.lane)).toEqual(['initiator', 'responder', 'initiator'])
    expect(rows[0]).toHaveTextContent(/1.*SA_INIT.*1,200 B/)
    expect(rows[2]).toHaveTextContent(/3.*AUTH.*300 B/)
    expect(screen.getByText('Tunnel established')).toBeInTheDocument()
  })

  it('names what the MTU does to an oversized packet, and opens a packet in the inspector', () => {
    useVpnPacketStore.setState({
      packets: [
        packet(1, '192.168.0.1', 2000, EXCHANGE_TYPE.IKE_AUTH),
        packet(2, '192.168.0.2', 2000, EXCHANGE_TYPE.IKE_AUTH),
      ],
    })
    const { rerender } = render(
      <VpnWireVisualization tunnelEstablished={false} mtu={1280} fragmentationEnabled />
    )
    expect(screen.getAllByRole('button', { name: 'Fragmented' })).toHaveLength(2)
    rerender(
      <VpnWireVisualization tunnelEstablished={false} mtu={1280} fragmentationEnabled={false} />
    )
    expect(screen.getAllByRole('button', { name: 'Dropped' })).toHaveLength(2)
    fireEvent.click(screen.getAllByRole('button', { name: 'Dropped' })[1])
    expect(useVpnPacketStore.getState().selectedIndex).toBe(1)
    expect(
      screen.getAllByRole('listitem').filter((li) => li.getAttribute('aria-current') === 'true')
    ).toHaveLength(1)
  })

  it('says there are no messages yet before a capture', () => {
    render(<VpnWireVisualization tunnelEstablished={false} mtu={1500} fragmentationEnabled />)
    expect(screen.getByText(/No messages yet/)).toBeInTheDocument()
  })
})
