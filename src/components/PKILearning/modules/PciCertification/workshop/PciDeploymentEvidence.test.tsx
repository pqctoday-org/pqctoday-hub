// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { PciDeploymentEvidence } from './PciDeploymentEvidence'

const result = () => screen.getByRole('status', { name: 'Sample PIN device evidence' })
const check = () =>
  fireEvent.click(screen.getByRole('button', { name: 'Check sample device evidence' }))

const chooseFirmware = (version: string) => {
  fireEvent.click(screen.getByRole('button', { name: 'Deployed Orrin N7 firmware' }))
  fireEvent.click(screen.getByRole('option', { name: version }))
}

describe('PIN device evidence for the FIPS-validated firmware', () => {
  it('does not ask for a PTS listing when the FIPS validation covers the sample', () => {
    render(<PciDeploymentEvidence onResult={() => {}} />)
    chooseFirmware('3.1.0')
    fireEvent.click(screen.getByRole('checkbox'))
    check()
    expect(result()).toHaveTextContent('The FIPS validation covers this sample’s device check')
    expect(result()).toHaveTextContent('no PTS listing for 3.1.0 is shown')
    expect(result()).not.toHaveTextContent('Request the listing')
  })

  it('still asks for the listing until the FIPS configuration is documented', () => {
    render(<PciDeploymentEvidence onResult={() => {}} />)
    chooseFirmware('3.1.0')
    check()
    expect(result()).toHaveTextContent('Request the listing for the deployed version.')
  })
})
