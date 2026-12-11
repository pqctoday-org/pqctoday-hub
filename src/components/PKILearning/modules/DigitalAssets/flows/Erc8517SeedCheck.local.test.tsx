// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { Erc8517SeedCheck } from './Erc8517SeedCheck'

describe('ERC-8517 seed check panel', () => {
  it('derives the published test cases and shows that builders have no VRF seed', () => {
    render(<Erc8517SeedCheck />)
    fireEvent.click(screen.getByRole('button', { name: /ERC-8517, Draft/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Derive seeds' }))
    expect(screen.getByText('Account seed matches published test case 0')).toBeVisible()
    expect(screen.getByText(/Path m\/5326\/3600\/1\/0\/0/)).toBeVisible()
    expect(
      screen.getByText('aa81fb7ad2abaadad451a643181480e0c96b3edbfd71a09aea5fe5032072227e')
    ).toBeVisible()

    fireEvent.click(screen.getByRole('button', { name: 'Builder' }))
    fireEvent.click(screen.getByRole('button', { name: 'Derive seeds' }))
    expect(screen.getByText('Account seed matches published test case 2')).toBeVisible()
    expect(screen.getByText('none: builders have no VRF tree')).toBeVisible()

    fireEvent.change(screen.getByLabelText(/Chain ID/), { target: { value: '0' } })
    expect(screen.getByRole('button', { name: 'Derive seeds' })).toBeDisabled()
  })

  it('states that the draft covers validator and builder keys, not user-wallet ML-DSA keys', () => {
    render(<Erc8517SeedCheck />)
    fireEvent.click(screen.getByRole('button', { name: /ERC-8517, Draft/ }))
    expect(screen.getByText(/does not derive ML-DSA, Falcon or SLH-DSA keys/)).toBeVisible()
  })
})
