// SPDX-License-Identifier: AGPL-3.0-only
/** A filter value that the page does not have is named, on both sides, and never changes the list. */
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import '@testing-library/jest-dom'
import { AI_LIST_ADDED, aiListNewLine } from './aiListNew'
import { ThreatsDashboard } from './ThreatsDashboard'
import { canonicalThreatParams, resolveProtocolParam } from './threatsUrlParams'
import { unknownLinkValues } from './unknownLinkValues'

vi.mock('@/hooks/useIsMobileShell', () => ({ useIsMobileShell: () => false }))

const Probe = () => <span data-testid="probe">{useLocation().search}</span>
const show = (search: string) =>
  render(
    <MemoryRouter initialEntries={[`/threats${search}`]}>
      <ThreatsDashboard />
      <Probe />
    </MemoryRouter>
  )

describe('an unknown filter value in a link', () => {
  it.each([
    ['?protocol=bogus', 'No protocol called "bogus" in this list, so that filter is off.'],
    ['?class=bogus', 'No class called "bogus" in this list, so that filter is off.'],
    ['?criticality=bogus', 'No severity called "bogus" in this list, so that filter is off.'],
    [
      '?side=ai&kind=bogus',
      'No kind of attack called "bogus" in this list, so that filter is off.',
    ],
    ['?industry=Nope,Insurance', 'No industry called "Nope" in this list, so it is left out.'],
  ])('%s is named', async (search, line) => {
    show(search)
    expect(await screen.findByTestId('deeplink-notice-not-found')).toHaveTextContent(line)
  })

  it('filters nothing, and its key goes when the line is dismissed', async () => {
    show('?class=bogus&q=')
    await screen.findByTestId('deeplink-notice-not-found')
    expect(document.body.textContent).toMatch(/Showing (\d+) of \1\b/)
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss notice' }))
    await waitFor(() => expect(screen.getByTestId('probe')).not.toHaveTextContent('class'))
    expect(screen.queryByTestId('deeplink-notice-not-found')).not.toBeInTheDocument()
  })

  it.each([
    '?protocol=tls-https',
    '?protocol=TLS',
    '?severity=all',
    '?class=HNDL',
    '?type=all',
    '',
  ])('"%s" is known: no line', async (search) => {
    show(search)
    await waitFor(() => expect(document.body.textContent).toMatch(/Showing \d+ of/))
    expect(screen.queryByTestId('deeplink-notice-not-found')).not.toBeInTheDocument()
  })

  it('names every unknown value of one link, and cuts a long one', () => {
    const params = new URLSearchParams({ a: 'x'.repeat(60), b: 'no', c: 'yes' })
    const off = { known: (v: string) => v === 'yes' }
    const found = unknownLinkValues(params, [
      { key: 'a', name: 'first', ...off },
      { key: 'b', name: 'second', ...off },
      { key: 'c', name: 'third', ...off },
    ])
    expect(found?.keys).toEqual(['a', 'b'])
    expect(found?.message).toContain(`"${'x'.repeat(40)}…"`)
    expect(found?.message).toContain('No second called "no"')
  })
})

describe('link values that are understood', () => {
  const LABELS = ['TLS / HTTPS', 'PKI / X.509', 'S/MIME & email', 'DNSSEC / BGP / RPKI', 'SSH']
  it('takes one word of a protocol label when only one label has it', () => {
    expect(resolveProtocolParam('TLS', LABELS)).toBe('TLS / HTTPS')
    expect(resolveProtocolParam('bgp', LABELS)).toBe('DNSSEC / BGP / RPKI')
    expect(resolveProtocolParam('x', LABELS)).toBeNull()
    expect(resolveProtocolParam('tls', ['TLS / HTTPS', 'TLS / mail'])).toBeNull()
  })
  it('carries an unknown old severity so that the page can name it', () => {
    const next = canonicalThreatParams(new URLSearchParams('criticality=bogus'), ['High'])
    expect(next.toString()).toBe('severity=bogus')
  })
})

describe('the new AI list', () => {
  const daysAfter = (n: number) =>
    new Date(new Date(`${AI_LIST_ADDED}T12:00:00`).getTime() + n * 86_400_000)
  it('says that it is new, and when it came, and stops by itself', () => {
    expect(aiListNewLine(daysAfter(0))).toBe('This list is new: it was added in Jan 2027.')
    expect(aiListNewLine(daysAfter(29))).not.toBeNull()
    expect(aiListNewLine(daysAfter(31))).toBeNull()
  })
})
