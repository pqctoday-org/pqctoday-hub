// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { HtmlSuffixFallback, stripHtmlSuffix } from './HtmlSuffixFallback'

function LocationEcho({ label }: { label: string }) {
  const loc = useLocation()
  return (
    <div data-testid="resolved">
      {label}:{loc.pathname}
      {loc.search}
      {loc.hash}
    </div>
  )
}

function renderFallback(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/" element={<LocationEcho label="home" />} />
        <Route path="/changelog" element={<LocationEcho label="changelog" />} />
        <Route path="/learn/:moduleId" element={<LocationEcho label="learn" />} />
        <Route path="*" element={<HtmlSuffixFallback />} />
      </Routes>
    </MemoryRouter>
  )
}

describe('stripHtmlSuffix', () => {
  it('strips .html from top-level and nested routes', () => {
    expect(stripHtmlSuffix('/changelog.html')).toBe('/changelog')
    expect(stripHtmlSuffix('/learn/hybrid-crypto.html')).toBe('/learn/hybrid-crypto')
    expect(stripHtmlSuffix('/CHANGELOG.HTML')).toBe('/CHANGELOG')
  })

  it('normalizes index.html to the directory route', () => {
    expect(stripHtmlSuffix('/index.html')).toBe('/')
    expect(stripHtmlSuffix('/about/index.html')).toBe('/about')
  })

  it('returns null for /404.html and extensionless paths', () => {
    expect(stripHtmlSuffix('/404.html')).toBeNull()
    expect(stripHtmlSuffix('/changelog')).toBeNull()
    expect(stripHtmlSuffix('/does-not-exist')).toBeNull()
  })
})

describe('HtmlSuffixFallback', () => {
  it('redirects /changelog.html to /changelog while preserving query and hash', () => {
    renderFallback('/changelog.html?role=architect#v4-230-0')
    expect(screen.getByTestId('resolved')).toHaveTextContent(
      'changelog:/changelog?role=architect#v4-230-0'
    )
  })

  it('redirects nested prerendered .html routes to their SPA route', () => {
    renderFallback('/learn/hybrid-crypto.html')
    expect(screen.getByTestId('resolved')).toHaveTextContent('learn:/learn/hybrid-crypto')
  })

  it('redirects /index.html to /', () => {
    renderFallback('/index.html')
    expect(screen.getByTestId('resolved')).toHaveTextContent('home:/')
  })

  it('renders NotFoundView for /404.html without redirecting', () => {
    renderFallback('/404.html')
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  })

  it('renders NotFoundView for an unknown .html path after stripping the suffix once', () => {
    renderFallback('/no-such-page.html')
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  })
})
