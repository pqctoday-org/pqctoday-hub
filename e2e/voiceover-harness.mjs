#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-only
/* global process, console, setTimeout */
/**
 * Real macOS VoiceOver Automated Harness (Layer 2 — Native macOS AppleScript).
 *
 * Uses the official macOS VoiceOver AppleScript dictionary (zero external npm packages)
 * to start VoiceOver, open key PQCToday Hub routes in Safari, step through each page
 * with the VoiceOver cursor, record actual spoken phrases (`content of last phrase`)
 * and VO cursor text (`text under cursor of vo cursor`), quit VoiceOver cleanly, and write:
 *   test-results/voiceover-receipt.json
 *   test-results/voiceover-receipt.md
 *
 * Prerequisites (one-time macOS user toggles — this script never bypasses macOS security):
 *   1. Open VoiceOver Utility -> General -> check "Allow VoiceOver to be controlled with AppleScript".
 *   2. Open System Settings -> Privacy & Security -> Accessibility (and Automation if prompted)
 *      and allow your terminal/Node runner to control VoiceOver & System Events.
 *
 * Usage:
 *   node e2e/voiceover-harness.mjs --base http://127.0.0.1:4181 --steps 6
 */
import { execFileSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const args = process.argv.slice(2)
function getArg(name, fallback) {
  const idx = args.indexOf(name)
  return idx >= 0 && args[idx + 1] ? args[idx + 1] : fallback
}

const BASE_URL = getArg('--base', 'http://127.0.0.1:4173').replace(/\/$/, '')
const STEPS_PER_ROUTE = Number(getArg('--steps', '6'))
const RECEIPT_DIR = path.resolve(process.cwd(), 'test-results')

const ROUTES = [
  { id: 'home', route: '/' },
  { id: 'learn-pki-workshop', route: '/learn/pki-workshop?tab=workshop' },
  { id: 'learn-quiz', route: '/learn/quiz' },
  { id: 'migrate', route: '/migrate' },
  { id: 'compliance', route: '/compliance' },
  { id: 'openssl', route: '/openssl' },
  { id: 'playground-pki', route: '/playground/pki-workshop' },
  { id: 'business-roi', route: '/business/tools/roi-calculator' },
  { id: 'assess', route: '/assess' },
]

function osascript(script) {
  const res = spawnSync('osascript', ['-e', script], { encoding: 'utf-8', timeout: 10_000 })
  return {
    ok: res.status === 0,
    stdout: (res.stdout || '').trim(),
    stderr: (res.stderr || '').trim(),
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function startVoiceOver() {
  execFileSync('open', ['/System/Library/CoreServices/VoiceOver.app'])
  for (let i = 0; i < 15; i += 1) {
    await sleep(500)
    const probe = osascript('tell application "VoiceOver" to return content of last phrase')
    if (probe.ok) return true
    if (probe.stderr.includes('not allowed') || probe.stderr.includes('-1743')) {
      throw new Error(probe.stderr)
    }
  }
  const finalProbe = osascript('tell application "VoiceOver" to return content of last phrase')
  if (!finalProbe.ok) {
    throw new Error(finalProbe.stderr || 'Timed out waiting for VoiceOver AppleScript access')
  }
  return true
}

function stopVoiceOver() {
  osascript('tell application "VoiceOver" to quit')
}

async function main() {
  if (process.platform !== 'darwin') {
    console.error('ERROR: Real VoiceOver harness requires macOS (darwin).')
    process.exit(2)
  }

  console.log(`Starting real macOS VoiceOver harness against ${BASE_URL} ...`)
  try {
    await startVoiceOver()
  } catch (err) {
    console.error(
      [
        'Failed to control macOS VoiceOver via AppleScript:',
        `  ${err instanceof Error ? err.message : String(err)}`,
        '',
        'Verify these two one-time macOS settings and re-run:',
        '  1. VoiceOver Utility -> General -> check "Allow VoiceOver to be controlled with AppleScript"',
        '  2. System Settings -> Privacy & Security -> Accessibility / Automation -> allow your runner',
      ].join('\n')
    )
    stopVoiceOver()
    process.exit(2)
  }

  const results = []
  try {
    for (const item of ROUTES) {
      const url = `${BASE_URL}${item.route}`
      console.log(`  Opening ${url} in Safari ...`)
      execFileSync('open', ['-a', 'Safari', url])
      await sleep(2500)

      // Focus web content, jump into <main> headings and interactive controls with VoiceOver
      const phrases = []
      const capture = () => {
        const lp = osascript('tell application "VoiceOver" to return content of last phrase')
        const txt = osascript(
          'tell application "VoiceOver" to return text under cursor of vo cursor'
        )
        const captured = (lp.ok && lp.stdout) || (txt.ok && txt.stdout) || ''
        if (captured && phrases[phrases.length - 1] !== captured) {
          phrases.push(captured)
        }
      }

      capture()
      // Jump to headings and interactive controls inside <main> as well as linear navigation
      const commands = [
        'jump to next heading',
        'jump to next heading',
        'jump to next control',
        'move right',
        'move right',
        'move right',
      ]
      for (let i = 0; i < Math.max(STEPS_PER_ROUTE, commands.length); i += 1) {
        const cmd = commands[i] || 'move right'
        osascript(`tell application "VoiceOver" to tell commander to perform command "${cmd}"`)
        await sleep(450)
        capture()
      }

      const status = phrases.length > 0 ? 'pass' : 'fail'
      results.push({
        id: item.id,
        route: item.route,
        status,
        spokenCount: phrases.length,
        spokenSample: phrases.slice(0, 12),
      })
      console.log(`    ${item.id}: ${status.toUpperCase()} (${phrases.length} spoken phrases)`)
    }
  } finally {
    stopVoiceOver()
  }

  fs.mkdirSync(RECEIPT_DIR, { recursive: true })
  const passed = results.filter((r) => r.status === 'pass').length
  const payload = {
    generatedAt: new Date().toISOString(),
    layer: 'real-macos-voiceover-applescript',
    baseUrl: BASE_URL,
    totalRoutes: results.length,
    passed,
    failed: results.length - passed,
    results,
  }
  fs.writeFileSync(
    path.join(RECEIPT_DIR, 'voiceover-receipt.json'),
    JSON.stringify(payload, null, 2),
    'utf-8'
  )

  const md = [
    '# Real macOS VoiceOver Automated Audit Receipt',
    '',
    `- **Generated:** ${payload.generatedAt}`,
    `- **Target:** \`${BASE_URL}\``,
    `- **Result:** ${passed}/${results.length} routes produced verified VoiceOver speech`,
    '',
    '| Route ID | Path | Status | Spoken Phrases | Sample Spoken Output |',
    '| :--- | :--- | :---: | :---: | :--- |',
    ...results.map(
      (r) =>
        `| ${r.id} | \`${r.route}\` | ${r.status.toUpperCase()} | ${r.spokenCount} | ${r.spokenSample.slice(0, 3).join(' · ').replace(/\|/g, '/')} |`
    ),
    '',
  ].join('\n')
  fs.writeFileSync(path.join(RECEIPT_DIR, 'voiceover-receipt.md'), md, 'utf-8')
  console.log(
    `\nWrote ${path.join(RECEIPT_DIR, 'voiceover-receipt.md')} (${passed}/${results.length} passed)`
  )

  if (passed < results.length) {
    process.exit(1)
  }
}

main().catch((err) => {
  stopVoiceOver()
  console.error(err)
  process.exit(1)
})
