// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-non-literal-fs-filename, security/detect-non-literal-regexp */
import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const REPO_ROOT = path.resolve(__dirname, '../..')
const SRC_ROOT = path.join(REPO_ROOT, 'src')

// Assemble needles dynamically so this guard file itself never embeds forbidden literals.
const FORBIDDEN_PROVENANCE_NEEDLES = [
  ['pqctoday', 'priv'].join('-'),
  ['local', 'evidence', 'cache'].join('-'),
]

function walkFiles(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === 'archive') continue
      walkFiles(full, out)
    } else if (entry.isFile()) {
      out.push(full)
    }
  }
  return out
}

/** Tokenize a glob pattern into a RegExp without chained replacements corrupting earlier tokens. */
function globToRegExp(glob: string): RegExp {
  let re = '^'
  let i = 0
  while (i < glob.length) {
    const ch = glob[i]!
    if (ch === '*') {
      if (glob[i + 1] === '*') {
        if (glob[i + 2] === '/') {
          re += '(?:.*/)?'
          i += 3
        } else {
          re += '.*'
          i += 2
        }
      } else {
        re += '[^/]*'
        i += 1
      }
    } else if (ch === '?') {
      re += '[^/]'
      i += 1
    } else if (ch === '{') {
      const close = glob.indexOf('}', i + 1)
      if (close !== -1) {
        const alts = glob
          .slice(i + 1, close)
          .split(',')
          .map((s) => s.replace(/[.+^${}()|[\]\\]/g, '\\$&'))
        re += `(?:${alts.join('|')})`
        i = close + 1
      } else {
        re += '\\{'
        i += 1
      }
    } else {
      re += ch.replace(/[.+^${}()|[\]\\]/g, '\\$&')
      i += 1
    }
  }
  re += '$'
  return new RegExp(re)
}

function extractImportMetaGlobs(source: string): string[] {
  const patterns: string[] = []
  const callRe = /import\.meta\.glob(?:<[^>]*>)?\s*\(\s*(\[[\s\S]*?\]|'[^']+'|"[^"]+")/g
  for (const match of source.matchAll(callRe)) {
    const arg = match[1] ?? ''
    for (const strMatch of arg.matchAll(/['"]([^'"]+)['"]/g)) {
      const pattern = strMatch[1]
      if (pattern && !pattern.startsWith('!')) {
        patterns.push(pattern)
      }
    }
  }
  return patterns
}

function resolveGlobMatches(callerFile: string, pattern: string): string[] {
  const callerDir = path.dirname(callerFile)
  const resolvedPattern = pattern.startsWith('@/')
    ? path.join(SRC_ROOT, pattern.slice(2))
    : pattern.startsWith('/')
      ? path.join(REPO_ROOT, pattern.slice(1))
      : path.resolve(callerDir, pattern)

  const normPattern = resolvedPattern.split(path.sep).join('/')
  const firstWildcard = normPattern.search(/[*?{]/)
  const baseDir =
    firstWildcard === -1
      ? path.dirname(normPattern)
      : normPattern.slice(0, normPattern.lastIndexOf('/', firstWildcard))

  if (!baseDir || !fs.existsSync(baseDir)) return []
  const re = globToRegExp(normPattern)
  return walkFiles(baseDir).filter((f) => re.test(f.split(path.sep).join('/')))
}

function stripTsComments(content: string): string {
  return content.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\])\/\/.*$/gm, '$1')
}

describe('import.meta.glob provenance guard (C6)', () => {
  it('globToRegExp handles **/, *, ?, and {a,b} braces accurately', () => {
    const re = globToRegExp('/repo/src/data/**/*.json')
    expect(re.test('/repo/src/data/a.json')).toBe(true)
    expect(re.test('/repo/src/data/sub/dir/b.json')).toBe(true)
    expect(re.test('/repo/src/data/sub/b.ts')).toBe(false)

    const braceRe = globToRegExp('/repo/src/*.{ts,json}')
    expect(braceRe.test('/repo/src/foo.ts')).toBe(true)
    expect(braceRe.test('/repo/src/foo.json')).toBe(true)
    expect(braceRe.test('/repo/src/foo.md')).toBe(false)
  })

  it('ensures no production import.meta.glob matches a src/ file with private-path provenance strings', () => {
    const srcFiles = walkFiles(SRC_ROOT).filter(
      (f) => /\.(ts|tsx|js|jsx|mjs|cjs)$/.test(f) && !/\.(test|spec)\.[a-z]+$/.test(f)
    )

    let globsChecked = 0
    let srcFilesMatched = 0
    const violations: string[] = []

    for (const file of srcFiles) {
      const source = fs.readFileSync(file, 'utf8')
      if (!source.includes('import.meta.glob')) continue

      const patterns = extractImportMetaGlobs(source)
      for (const pattern of patterns) {
        globsChecked += 1
        const matchedFiles = resolveGlobMatches(file, pattern)
        for (const matched of matchedFiles) {
          // Guard targets files under src/ (test vectors, data modules, etc.); public manifests
          // are governed separately by the distribution leak check.
          if (!matched.startsWith(SRC_ROOT)) continue
          if (/\.(png|webp|jpg|jpeg|gif|ico|woff2?|ttf|wasm|bin|pdf)$/i.test(matched)) continue
          srcFilesMatched += 1
          const raw = fs.readFileSync(matched, 'utf8')
          const scanText = /\.(ts|tsx|js|jsx|mjs|cjs)$/.test(matched) ? stripTsComments(raw) : raw
          for (const needle of FORBIDDEN_PROVENANCE_NEEDLES) {
            if (scanText.includes(needle)) {
              violations.push(
                `${path.relative(REPO_ROOT, file)} glob "${pattern}" matches ${path.relative(REPO_ROOT, matched)} containing forbidden provenance token`
              )
            }
          }
        }
      }
    }

    expect(globsChecked).toBeGreaterThan(5)
    expect(srcFilesMatched).toBeGreaterThan(10)
    expect(violations).toEqual([])
  })

  it('ensures vector provenance JSONs under src/data/{acvp,kat,validation} contain no private-path tokens', () => {
    const dirs = ['acvp', 'kat', 'validation'].map((d) => path.join(SRC_ROOT, 'data', d))
    const jsonFiles = dirs.flatMap((d) => walkFiles(d)).filter((f) => f.endsWith('.json'))
    expect(jsonFiles.length).toBeGreaterThan(0)

    const violations: string[] = []
    for (const file of jsonFiles) {
      const raw = fs.readFileSync(file, 'utf8')
      for (const needle of FORBIDDEN_PROVENANCE_NEEDLES) {
        if (raw.includes(needle)) {
          violations.push(path.relative(REPO_ROOT, file))
        }
      }
    }
    expect(violations).toEqual([])
  })
})
