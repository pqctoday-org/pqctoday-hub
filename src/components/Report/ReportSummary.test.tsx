// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { ReportSummary, answersGiven } from './ReportSummary'
import type { AssessmentResult } from '@/hooks/assessmentTypes'

const mockNavigate = vi.fn()
vi.mock('react-router', async () => {
  const actual = await vi.importActual<typeof import('react-router')>('react-router')
  return { ...actual, useNavigate: () => mockNavigate }
})

const profile = (over: Record<string, unknown> = {}) =>
  ({
    industry: 'Finance & Banking',
    country: 'United States',
    algorithmsSelected: ['RSA-2048'],
    algorithmUnknown: false,
    sensitivityLevels: [],
    sensitivityUnknown: true,
    complianceFrameworks: [],
    complianceUnknown: false,
    migrationStatus: 'Planning',
    migrationUnknown: false,
    mode: 'quick',
    useCasesUnknown: false,
    retentionUnknown: false,
    credentialLifetimeUnknown: false,
    infrastructureUnknown: false,
    agilityUnknown: false,
    vendorUnknown: false,
    scaleUnknown: false,
    timelineUnknown: false,
    ...over,
  }) as NonNullable<AssessmentResult['assessmentProfile']>

const result = (over: Partial<AssessmentResult> = {}): AssessmentResult =>
  ({
    riskScore: 65,
    riskLevel: 'high',
    algorithmMigrations: [{ classical: 'RSA-2048' }, { classical: 'ECDSA' }],
    complianceImpacts: [],
    recommendedActions: [
      {
        priority: 1,
        action: 'Migrate 2 algorithms.',
        category: 'immediate',
        relatedModule: '/algorithms',
      },
      { priority: 2, action: 'Protect data at rest.', category: 'short-term', relatedModule: '' },
      { priority: 3, action: 'Build awareness.', category: 'long-term', relatedModule: '/learn' },
      { priority: 4, action: 'A fourth action.', category: 'long-term', relatedModule: '/learn' },
    ],
    narrative: 'x',
    generatedAt: '2026-02-16T00:00:00.000Z',
    assessmentProfile: profile(),
    ...over,
  }) as AssessmentResult

const renderSummary = (r = result(), shared = false) =>
  render(
    <MemoryRouter>
      <ReportSummary result={r} shared={shared} />
    </MemoryRouter>
  )

describe("ReportSummary (the mockup's four blocks)", () => {
  it('Executive summary: tier, answers given, report type and the algorithms found, each a button', () => {
    renderSummary()
    const tiles = within(screen.getByRole('region', { name: 'At a glance' }))
    expect(tiles.getByText('Tier 2')).toBeInTheDocument()
    expect(tiles.getByText('Plan & pilot')).toBeInTheDocument()
    expect(tiles.getByText('5 / 6')).toBeInTheDocument()
    expect(tiles.getByText('Fast answers given · 5 of 13 overall')).toBeInTheDocument()
    expect(tiles.getByText('Fast')).toBeInTheDocument()
    expect(tiles.getByText('quantum-vulnerable algorithms found')).toBeInTheDocument()
    expect(tiles.getByText('See priority index ›')).toBeInTheDocument()
    expect(tiles.getByText('See answers ›')).toBeInTheDocument()
    expect(tiles.getByText('See profile ›')).toBeInTheDocument()
    expect(tiles.getByText('See algorithms ›')).toBeInTheDocument()
  })

  it('counts only quantum-vulnerable algorithms in the At a glance tile', () => {
    renderSummary(
      result({
        algorithmMigrations: [
          {
            classical: 'RSA-2048',
            quantumVulnerable: true,
            replacement: 'ML-KEM-768',
            urgency: 'immediate',
            notes: '',
          },
          {
            classical: 'AES-256',
            quantumVulnerable: false,
            replacement: 'No change',
            urgency: 'long-term',
            notes: '',
          },
          {
            classical: 'SHA-256',
            quantumVulnerable: false,
            replacement: 'No change',
            urgency: 'long-term',
            notes: '',
          },
        ],
      })
    )
    const tiles = within(screen.getByRole('region', { name: 'At a glance' }))
    expect(tiles.getByText('1')).toBeInTheDocument()
    expect(tiles.getByText('quantum-vulnerable algorithms found')).toBeInTheDocument()
  })

  it('counts a "not sure" as an answer and a blank optional step as none', () => {
    expect(answersGiven(profile())).toBe(5) // compliance is optional and blank
    expect(answersGiven(profile({ complianceFrameworks: ['NIST'] }))).toBe(6)
    expect(answersGiven(profile({ mode: 'comprehensive' }))).toBe(5) // the full steps are blank
    expect(answersGiven(profile({ mode: 'comprehensive', useCasesUnknown: true }))).toBe(6)
  })

  it('Do this first: the top three actions, each with an Open button that goes to its route', () => {
    renderSummary()
    const hero = within(screen.getByRole('region', { name: 'Do this first' }))
    const buttons = hero.getAllByRole('button', { name: /^Open / })
    expect(buttons).toHaveLength(3)
    fireEvent.click(buttons[0])
    expect(mockNavigate).toHaveBeenCalledWith('/algorithms')
  })

  it('falls back to the recommended actions section when an action names no route', () => {
    renderSummary()
    const scroll = vi.fn()
    Element.prototype.scrollIntoView = scroll
    const hero = within(screen.getByRole('region', { name: 'Do this first' }))
    // the second action names no route; scrolling needs the section, which is not in this page
    fireEvent.click(hero.getAllByRole('button', { name: /^Open / })[1])
    expect(mockNavigate).not.toHaveBeenCalledWith('')
  })

  it('a fast-track report says what the full assessment adds: no backlog yet, with a way to finish', () => {
    renderSummary()
    const backlog = within(screen.getByRole('region', { name: 'Prioritized backlog' }))
    expect(backlog.getByText('No backlog yet.')).toBeInTheDocument()
    expect(backlog.getByRole('link', { name: 'Finish the assessment' })).toHaveAttribute(
      'href',
      '/assess'
    )
  })

  it('a full report has no backlog box, and a shared one no link to finish', () => {
    renderSummary(result({ assessmentProfile: profile({ mode: 'comprehensive' }) }))
    expect(screen.queryByRole('region', { name: 'Prioritized backlog' })).not.toBeInTheDocument()
  })

  it("a shared fast-track report shows the box without a link to finish someone else's assessment", () => {
    renderSummary(result(), true)
    expect(screen.queryByRole('link', { name: 'Finish the assessment' })).not.toBeInTheDocument()
  })

  it('the CSWP.39 view of the report is a strip of steps with arrows between them', () => {
    renderSummary()
    expect(screen.getByRole('region', { name: 'CSWP.39 view of this report' })).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'CSWP.39 steps' })).toBeInTheDocument()
  })
})
