// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import { RoleButton } from '@/components/grammar'
import { ToolSeedContext, useToolSeedStore } from './toolSeedContext'
import { useRegisterOpen } from './useRegisterOpen'

function Probe({ ids }: { ids: string[] }) {
  const { open, setOpen } = useRegisterOpen(ids)
  const location = useLocation()
  return (
    <div>
      <p data-testid="open">{open ?? 'none'}</p>
      <p data-testid="search">{location.search}</p>
      <RoleButton onClick={() => setOpen('b')}>open b</RoleButton>
      <RoleButton onClick={() => setOpen(null)}>close</RoleButton>
      <div data-register-row="b" />
    </div>
  )
}

function InFrame({ ids, start }: { ids: string[]; start: string }) {
  const store = useToolSeedStore()
  return (
    <MemoryRouter initialEntries={[start]}>
      <ToolSeedContext.Provider value={store.api}>
        <Probe ids={ids} />
      </ToolSeedContext.Provider>
    </MemoryRouter>
  )
}

describe('useRegisterOpen', () => {
  it('keeps the open row in ?open= inside the tool frame, and clears it', () => {
    render(<InFrame ids={['a', 'b']} start="/business/tools/risk-register" />)
    expect(screen.getByTestId('open')).toHaveTextContent('none')
    fireEvent.click(screen.getByText('open b'))
    expect(screen.getByTestId('open')).toHaveTextContent('b')
    expect(screen.getByTestId('search')).toHaveTextContent('?open=b')
    fireEvent.click(screen.getByText('close'))
    expect(screen.getByTestId('search')).toHaveTextContent('')
  })

  it('reads an address that names a row; a row that is not there reads as none open', () => {
    const { unmount } = render(<InFrame ids={['a', 'b']} start="/x?open=a" />)
    expect(screen.getByTestId('open')).toHaveTextContent('a')
    unmount()
    render(<InFrame ids={['a', 'b']} start="/x?open=gone" />)
    expect(screen.getByTestId('open')).toHaveTextContent('none')
  })

  it('keeps the row itself outside the frame (a Learn module that embeds the tool)', () => {
    render(
      <MemoryRouter>
        <Probe ids={['a', 'b']} />
      </MemoryRouter>
    )
    fireEvent.click(screen.getByText('open b'))
    expect(screen.getByTestId('open')).toHaveTextContent('b')
    expect(screen.getByTestId('search')).toHaveTextContent('')
  })
})
