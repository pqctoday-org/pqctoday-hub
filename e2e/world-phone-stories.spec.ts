// SPDX-License-Identifier: AGPL-3.0-only
// Phones show the City as a list of places and a flat map. The stories about cabs, robots and drones
// open from their buildings, and each kind of machine has its own marker on the map.
import { test, expect } from '@playwright/test'

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'pqc-disclaimer-storage',
      JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 1 })
    )
    localStorage.setItem(
      'pqc-version-storage',
      JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
    )
    // Not a first visit: the World's introduction card stays closed.
    localStorage.setItem(
      'pqc-world-intro-storage',
      JSON.stringify({ state: { hasSeenWorldIntro: true }, version: 1 })
    )
  })
})

const QUANTUM = 'See what happens: Quantum break'
const AI = 'See what happens: AI-assisted attack'

const STORIES = [
  {
    building: 'Street & car',
    useCase: /Telematics & connected-car APIs — authentication/,
    kind: QUANTUM,
    title: 'The cabs obey a false control center',
  },
  {
    building: 'Street & car',
    useCase: /Telematics & connected-car APIs — authentication/,
    kind: AI,
    title: 'The real control center sends false orders',
  },
  {
    building: 'Street & car',
    useCase: /ECU secure boot & OTA update signing/,
    kind: AI,
    title: 'A harmful update carries the genuine signature',
  },
  {
    building: 'Street & car',
    useCase: /V2X message signing/,
    kind: AI,
    title: 'Honest cabs are voted out',
  },
  {
    building: 'Smart home & factory floor',
    useCase: /Robot fleet command authentication/,
    kind: QUANTUM,
    title: 'The robots obey a false controller',
  },
  {
    building: 'Smart home & factory floor',
    useCase: /Robot fleet command authentication/,
    kind: AI,
    title: 'A robot is talked into it',
  },
  {
    building: 'Airport',
    useCase: /Drone command link and identification/,
    kind: QUANTUM,
    title: 'Recorded drone flights are read later',
  },
  {
    building: 'Airport',
    useCase: /Drone command link and identification/,
    kind: AI,
    title: 'A false sign lands the drone',
  },
]

for (const { building, useCase, kind, title } of STORIES) {
  test(`on a phone, "${title}" opens from ${building}`, async ({ page }) => {
    await page.goto('/world?level=city&mode=quantum')
    await page
      .getByRole('button', { name: new RegExp(`^${building}`) })
      .first()
      .tap()
    await page.getByRole('button', { name: useCase }).first().tap()
    await page.getByRole('button', { name: kind }).tap()

    const story = page.locator('[data-world-story]').first()
    await expect(story.getByRole('heading', { name: title })).toBeVisible()
    for (let step = 1; step <= 5; step++) {
      await story.getByRole('button', { name: new RegExp(`^Step ${step}:`) }).tap()
      await expect(story.getByText(new RegExp(`STEP ${step} OF 5`, 'i'))).toBeVisible()
      const picture = story.locator('img').first()
      await expect
        .poll(() => picture.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth))
        .toBe(960)
    }
  })
}

const MARKERS = [
  { marker: /^Cabs/, useCase: 'Telematics & connected-car APIs — authentication' },
  { marker: /^Rovers/, useCase: 'Robot fleet command authentication' },
  { marker: /^Robots/, useCase: 'Robot fleet command authentication' },
  { marker: /^Drones/, useCase: 'Drone command link and identification' },
]

for (const { marker, useCase } of MARKERS) {
  test(`on a phone, the map marker ${marker.source.slice(1)} opens "${useCase}"`, async ({
    page,
  }) => {
    await page.goto('/world?level=city&mode=quantum')
    await page.getByRole('tab', { name: 'Map' }).tap()
    const button = page.getByRole('button', { name: marker })
    const box = await button.boundingBox()
    expect(box?.height).toBeGreaterThanOrEqual(44)
    await button.tap()
    const sheet = page.getByTestId('mobile-world-building-sheet')
    await expect(sheet.getByRole('heading', { name: useCase })).toBeVisible()
    await sheet.getByRole('button', { name: QUANTUM }).tap()
    await expect(page.locator('[data-world-story]').first()).toBeVisible()
  })
}
