// SPDX-License-Identifier: AGPL-3.0-only
import { Fragment } from 'react'
import { COUNTRY_ALIASES } from '@/data/countryAliases'
import { ALL_JURISDICTION_ENTRIES } from '@/data/jurisdictionsData'
import { CountryFlag } from './CountryFlag'

const byLabel = new Map<string, string>()
for (const { code, name, flagCode } of ALL_JURISDICTION_ENTRIES) {
  if (code === 'EU') continue
  for (const label of [code, name, flagCode]) byLabel.set(label.toLowerCase(), flagCode)
}
for (const [alias, name] of Object.entries(COUNTRY_ALIASES)) {
  const flag = byLabel.get(name.toLowerCase())
  if (flag) byLabel.set(alias.toLowerCase(), flag)
}

const listedPlaces = (label: string): string[] => label.split(/[;/]/).map((place) => place.trim())

export function JurisdictionFlags({ label }: { label: string }) {
  const codes = [
    ...new Set(
      listedPlaces(label)
        .map((place) => byLabel.get(place.toLowerCase()))
        .filter(Boolean)
    ),
  ]
  if (!codes.length) return null
  return (
    <span className="inline-flex shrink-0 items-center gap-1 align-middle" aria-hidden="true">
      {codes.map(
        (code) => code && <CountryFlag key={code} code={code} alt="" width={16} height={12} />
      )}
    </span>
  )
}

export function JurisdictionLabel({ label }: { label: string }) {
  return (
    <span className="inline-flex max-w-full items-center gap-1 align-middle">
      <JurisdictionFlags label={label} />
      <span className="min-w-0 truncate">{label}</span>
    </span>
  )
}

export function JurisdictionList({ countries }: { countries: string[] }) {
  return (
    <span>
      {countries.slice(0, 3).map((country, index) => (
        <Fragment key={`${country}:${index}`}>
          {index > 0 && ', '}
          <JurisdictionLabel label={country} />
        </Fragment>
      ))}
      {countries.length > 3 && ` +${countries.length - 3}`}
    </span>
  )
}
