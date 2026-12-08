// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import {
  SERVICE_GROUPS,
  SERVICE_PHASES,
  migrationServices,
  toService,
} from '@/data/migrateServicesData'
import { MIGRATE_TABS, tabFromParam } from './migrateTabs'
import { ServicesTab } from './ServicesTab'
import { filterServices, serviceViewerRecord } from './servicesHelpers'

describe('migration services data', () => {
  it('loads active services, each with a known group, a page link and at least one phase', () => {
    expect(migrationServices.length).toBeGreaterThan(10)
    const phaseIds = new Set<string>(SERVICE_PHASES.map((p) => p.id))
    for (const s of migrationServices) {
      expect(SERVICE_GROUPS).toContain(s.group)
      expect(s.url).toMatch(/^https:\/\//)
      expect(s.phases.length).toBeGreaterThan(0)
      for (const p of s.phases) expect(phaseIds.has(p)).toBe(true)
    }
    expect(new Set(migrationServices.map((s) => s.serviceId)).size).toBe(migrationServices.length)
  })

  it('drops retired rows and rows with an unknown group, and ignores unknown phases', () => {
    const base = {
      service_id: 'SVC-X',
      company: 'Acme',
      service_group: 'Advisory',
      service_name: 'X',
      description: 'd',
      url: 'https://example.com',
      page_date: '',
      hq_country: '',
      phases: 'assess, nonsense,plan',
      vendor_id: '',
      last_verified_date: '2026-12-07',
      status: 'active',
    }
    expect(toService(base)?.phases).toEqual(['assess', 'plan'])
    expect(toService({ ...base, status: 'deprecated' })).toBeNull()
    expect(toService({ ...base, service_group: 'Products' })).toBeNull()
  })
})

describe('ServicesTab', () => {
  it('is a Migrate tab with its own address', () => {
    expect(MIGRATE_TABS.map((t) => t.key)).toContain('services')
    expect(tabFromParam('migration-services')).toBe('services')
  })

  it('filters by group, phase and search text', () => {
    const advisory = filterServices(migrationServices, 'Advisory', null, '')
    expect(advisory.length).toBeGreaterThan(0)
    expect(advisory.every((s) => s.group === 'Advisory')).toBe(true)
    const monitor = filterServices(migrationServices, null, 'monitor', '')
    expect(monitor.every((s) => s.phases.includes('monitor'))).toBe(true)
    expect(filterServices(migrationServices, null, null, 'trail of bits')).toHaveLength(1)
  })

  it('builds a viewer record with the phases in words and the service page link', () => {
    const s = migrationServices[0]
    const record = serviceViewerRecord(s)
    expect(record.typeLabel).toBe('Service')
    expect(record.facts?.find((f) => f.key === 'phases')?.value).toContain(
      SERVICE_PHASES.find((p) => p.id === s.phases[0])!.label
    )
  })

  it('renders the list grouped by service type', () => {
    render(
      <MemoryRouter>
        <ServicesTab />
      </MemoryRouter>
    )
    expect(screen.getAllByText('Migration services').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Accenture').length).toBeGreaterThan(0)
  })
})
