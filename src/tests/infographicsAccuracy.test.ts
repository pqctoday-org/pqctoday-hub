// SPDX-License-Identifier: AGPL-3.0-only
import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { MANIFESTS } from '@/components/PKILearning/manifest/registry'
import { MODULE_CATALOG } from '@/components/PKILearning/moduleData'
import { INFOGRAPHIC_SAMPLE_ASSUMPTIONS } from '@/components/PKILearning/common/curiousSummaryData'

const ROOT_DIR = path.resolve(__dirname, '../..')
const INFOGRAPHICS_DIR = path.join(ROOT_DIR, 'public/images/infographics')
const MODULES_DIR = path.join(ROOT_DIR, 'src/components/PKILearning/modules')

const INFOGRAPHIC_TARGET_MODULES = [
  'pki-enrollment-protocols',
  'tls-basics',
  'iot-pqc',
  'ot-pqc',
  'hsm-pqc',
  'migration-program',
  'emv-payment-pqc',
  'network-security-pqc',
  'pqc-testing-validation',
  'crypto-dev-apis',
  'pqc-hw-acceleration',
] as const

function readWebpDimensions(buf: Buffer): { width: number; height: number } {
  // Extended WebP (with transparency) stores size minus one in 24 bits; plain WebP uses 14 bits.
  return buf.toString('latin1', 12, 16) === 'VP8X'
    ? { width: buf.readUIntLE(24, 3) + 1, height: buf.readUIntLE(27, 3) + 1 }
    : { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff }
}

describe('Static infographics & visual summary accuracy gate', () => {
  const nonQuizCatalogIds = Object.keys(MODULE_CATALOG).filter((id) => id !== 'quiz')

  it('has one manifest per catalog module (including quiz)', () => {
    expect(nonQuizCatalogIds.length).toBeGreaterThan(0)
    expect(MANIFESTS.length).toBe(Object.keys(MODULE_CATALOG).length)
  })

  it('verifies every non-quiz catalog module has a valid image infographic in public/images/infographics/', () => {
    for (const moduleId of nonQuizCatalogIds) {
      const filePath = path.join(INFOGRAPHICS_DIR, `pqcstd_${moduleId}.webp`)
      expect(fs.existsSync(filePath), `Missing infographic for ${moduleId}: ${filePath}`).toBe(true)
      const stat = fs.statSync(filePath)
      expect(stat.size, `Empty infographic file for ${moduleId}`).toBeGreaterThan(10_000)

      const fd = fs.openSync(filePath, 'r')
      const header = Buffer.alloc(16)
      fs.readSync(fd, header, 0, 16, 0)
      fs.closeSync(fd)

      const isValidImageHeader =
        header.toString('latin1', 0, 4) === 'RIFF' && header.toString('latin1', 8, 12) === 'WEBP'
      expect(isValidImageHeader, `Invalid image header for ${moduleId}`).toBe(true)
    }
  })

  it('gives each target module a high-DPI infographic and a sample-assumptions note', () => {
    for (const moduleId of INFOGRAPHIC_TARGET_MODULES) {
      const filePath = path.join(INFOGRAPHICS_DIR, `pqcstd_${moduleId}.webp`)
      expect(fs.existsSync(filePath)).toBe(true)
      const buf = fs.readFileSync(filePath)
      const { width, height } = readWebpDimensions(buf)
      expect(width, `${moduleId} width (${width}) should be >= 800px`).toBeGreaterThanOrEqual(800)
      expect(height, `${moduleId} height (${height}) should be >= 400px`).toBeGreaterThanOrEqual(
        400
      )
      const assumption = INFOGRAPHIC_SAMPLE_ASSUMPTIONS[moduleId]
      expect(assumption, `Missing INFOGRAPHIC_SAMPLE_ASSUMPTIONS for ${moduleId}`).toBeDefined()
      expect(assumption.title.length).toBeGreaterThan(5)
      expect(assumption.assumptions.length).toBeGreaterThan(20)
    }
  })

  it('verifies every module directory has a non-empty curious-summary.md with structured headings', () => {
    const dirs = fs
      .readdirSync(MODULES_DIR, { withFileTypes: true })
      .filter((d) => d.isDirectory() && d.name !== 'Quiz')
      .map((d) => d.name)

    expect(dirs.length).toBeGreaterThanOrEqual(75)

    for (const dir of dirs) {
      const summaryPath = path.join(MODULES_DIR, dir, 'curious-summary.md')
      expect(fs.existsSync(summaryPath), `Missing curious-summary.md in ${dir}`).toBe(true)
      const text = fs.readFileSync(summaryPath, 'utf8').trim()
      expect(text.length, `Empty curious-summary.md in ${dir}`).toBeGreaterThan(100)
      expect(
        /^#{1,3}\s+\S+/m.test(text),
        `curious-summary.md in ${dir} must include markdown section headings`
      ).toBe(true)
    }
  })
})
