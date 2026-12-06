// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react'
import { ToggleLeft, RotateCcw, Shuffle, CheckCircle, XCircle, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getRandomBytes } from '@/utils/webCrypto'
import {
  groupResults,
  runAllTests,
  TEST_GROUP_STATUS,
  type TestResult,
} from '../utils/entropyTests'
import { BitMatrixGrid } from './BitMatrixGrid'

// 64 bytes: enough for the visual checks to react, far too few for any entropy
// estimate. The Adaptive Proportion health test runs on a partial window here
// (64 of the 512 samples SP 800-90B §4.4.2 specifies for 8-bit samples).
const SAMPLE_SIZE = 64

function createInitialSample() {
  return getRandomBytes(SAMPLE_SIZE)
}

export const BitFlipExperiment: React.FC = () => {
  const [original, setOriginal] = useState<Uint8Array>(createInitialSample)
  const originalRef = useRef(original)
  useEffect(() => {
    originalRef.current = original
  }, [original])
  const [data, setData] = useState<Uint8Array>(() => new Uint8Array(original))
  const [flippedBits, setFlippedBits] = useState<Set<number>>(() => new Set())

  // Results stay in their groups (Entropy remediation P0.4): no count across groups.
  const groups = useMemo(() => groupResults(runAllTests(data)), [data])

  const totalBits = SAMPLE_SIZE * 8
  const flipCount = flippedBits.size
  const flipPct = ((flipCount / totalBits) * 100).toFixed(1)

  const handleToggleBit = useCallback(
    (byteIdx: number, bitIdx: number) => {
      const globalBit = byteIdx * 8 + bitIdx
      const newData = new Uint8Array(data)
      // Toggle the bit
      const mask = 1 << (7 - bitIdx)
      newData[byteIdx] ^= mask

      const newFlipped = new Set(flippedBits)
      if (newFlipped.has(globalBit)) {
        newFlipped.delete(globalBit)
      } else {
        newFlipped.add(globalBit)
      }

      setData(newData)
      setFlippedBits(newFlipped)
    },
    [data, flippedBits]
  )

  const handleReset = useCallback(() => {
    setData(new Uint8Array(originalRef.current))
    setFlippedBits(new Set())
  }, [])

  const handleNewSample = useCallback(() => {
    const fresh = getRandomBytes(SAMPLE_SIZE)
    setOriginal(fresh)
    setData(new Uint8Array(fresh))
    setFlippedBits(new Set())
  }, [])

  const handleFlipRandom = useCallback(
    (pct: number) => {
      const numFlips = Math.ceil((totalBits * pct) / 100)
      const newData = new Uint8Array(data)
      const newFlipped = new Set(flippedBits)

      // Pick random unflipped bits to flip
      const available: number[] = []
      for (let i = 0; i < totalBits; i++) {
        if (!newFlipped.has(i)) available.push(i)
      }

      for (let f = 0; f < numFlips && available.length > 0; f++) {
        const idx = Math.floor(Math.random() * available.length)
        const globalBit = available[idx]
        available.splice(idx, 1)

        const byteIdx = Math.floor(globalBit / 8)
        const bitIdx = globalBit % 8
        const mask = 1 << (7 - bitIdx)
        newData[byteIdx] ^= mask
        newFlipped.add(globalBit)
      }

      setData(newData)
      setFlippedBits(newFlipped)
    },
    [data, flippedBits, totalBits]
  )

  const handleSetAllZeros = useCallback(() => {
    const newData = new Uint8Array(SAMPLE_SIZE)
    const newFlipped = new Set<number>()
    // Mark all bits that differ from original as flipped
    for (let b = 0; b < SAMPLE_SIZE; b++) {
      for (let bit = 0; bit < 8; bit++) {
        const mask = 1 << (7 - bit)
        if ((originalRef.current[b] & mask) !== (newData[b] & mask)) {
          newFlipped.add(b * 8 + bit)
        }
      }
    }
    setData(newData)
    setFlippedBits(newFlipped)
  }, [])

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <ToggleLeft size={20} className="text-primary" />
        <div>
          <h3 className="type-section-title">Bit Flipping Experiment</h3>
          <p className="text-xs text-muted-foreground">
            Click individual bits to toggle them and watch each group of checks react. Which kind of
            corruption do they notice, and which do they miss?
          </p>
        </div>
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={() => handleFlipRandom(5)} className="gap-1.5">
          <Shuffle size={12} />
          Flip 5%
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleFlipRandom(10)}
          className="gap-1.5"
        >
          <Shuffle size={12} />
          Flip 10%
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleFlipRandom(25)}
          className="gap-1.5"
        >
          <Shuffle size={12} />
          Flip 25%
        </Button>
        <Button variant="outline" size="sm" onClick={handleSetAllZeros} className="gap-1.5">
          <Zap size={12} />
          All Zeros
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleReset}
          className="gap-1.5 max-md:min-h-touch"
        >
          <RotateCcw size={12} />
          Reset
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleNewSample}
          className="gap-1.5 ml-auto max-md:min-h-touch"
        >
          New Sample
        </Button>
      </div>

      {/* Corruption counter */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Bits flipped:</span>
          <span
            className={`text-sm font-mono font-bold ${
              flipCount === 0
                ? 'text-foreground'
                : flipCount < totalBits * 0.1
                  ? 'text-warning'
                  : 'text-destructive'
            }`}
          >
            {flipCount} / {totalBits}
          </span>
          <span className="type-small text-muted-foreground">({flipPct}%)</span>
        </div>
        {/* Progress bar */}
        <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden max-w-48">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              flipCount === 0
                ? 'bg-primary'
                : flipCount < totalBits * 0.1
                  ? 'bg-warning'
                  : 'bg-destructive'
            }`}
            style={{ width: `${Math.min((flipCount / totalBits) * 100, 100)}%` }}
          />
        </div>
      </div>

      {/* Main content: grid + tests */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Bit matrix (interactive) */}
        <div className="glass-panel p-4">
          <BitMatrixGrid
            data={data}
            onToggleBit={handleToggleBit}
            flippedBits={flippedBits}
            bitOnly
          />
        </div>

        {/* Live results, one block per group — never totalled across groups */}
        <div className="glass-panel p-4 space-y-4">
          {groups.map((g) => (
            <div key={g.group} className="space-y-2">
              <h4 className="type-eyebrow text-muted-foreground">{g.label}</h4>
              <div className="space-y-2">
                {g.results.map((result) => (
                  <TestResultRow key={result.name} result={result} />
                ))}
              </div>
            </div>
          ))}
          <p className="type-small text-muted-foreground leading-relaxed">
            Visual checks describe these 64 B only and give no security verdict. The health tests
            treat each byte as a raw noise-source sample at an assumed H = 8 bits/sample; on browser
            output they are a demonstration only.
          </p>
        </div>
      </div>

      {/* Educational callout */}
      <div className="text-xs text-muted-foreground leading-relaxed border-t border-border pt-3 space-y-1">
        <p>
          <strong className="text-foreground">Try these experiments:</strong>
        </p>
        <ul className="list-disc list-inside space-y-0.5 ml-1">
          <li>
            Use &quot;Flip 10%&quot; a few times: random flips on random data leave random-looking
            data, so the checks rarely react.
          </li>
          <li>
            Click &quot;All Zeros&quot;: every visual check lands outside range and both health
            tests signal a failure — a stuck source is what the Repetition Count Test is for.
          </li>
          <li>
            Output checks only see structure. A degraded source that still emits unstructured output
            looks the same as a healthy one to them.
          </li>
        </ul>
      </div>
    </div>
  )
}

/** Compact result row, worded for the result's own group */
const TestResultRow: React.FC<{ result: TestResult }> = ({ result }) => (
  <div
    className={`flex items-center gap-3 rounded-lg px-3 py-2 border transition-colors duration-200 ${
      result.passed
        ? 'border-success/30 bg-status-success/5'
        : 'border-destructive/30 bg-status-error/5'
    }`}
  >
    {result.passed ? (
      <CheckCircle size={14} className="text-success shrink-0" />
    ) : (
      <XCircle size={14} className="text-destructive shrink-0" />
    )}
    <div className="flex-1 min-w-0">
      <span className="text-xs font-medium text-foreground">{result.name}</span>
      <span className="type-small text-muted-foreground ml-2">
        {result.passed ? TEST_GROUP_STATUS[result.group].ok : TEST_GROUP_STATUS[result.group].bad}
      </span>
    </div>
    <div className="type-code font-mono text-muted-foreground shrink-0">
      {result.value.toFixed(3)}
      <span className="text-muted-foreground"> / {result.threshold.toFixed(3)}</span>
    </div>
  </div>
)
