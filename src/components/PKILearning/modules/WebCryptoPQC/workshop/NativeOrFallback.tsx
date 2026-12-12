// SPDX-License-Identifier: AGPL-3.0-only
import { useEffect, useState, type FC } from 'react'
import { Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ResponsiveTable } from '@/components/ui/ResponsiveTable'
import { fallbackPath, nativeAvailable, nativePath, runVectors, type VectorTally } from './pqcPaths'

type Runs = { native: VectorTally[] | null; fallback: VectorTally[] }

const cell = (t: VectorTally | undefined, missing: string) =>
  !t ? (
    <span className="text-muted-foreground">{missing}</span>
  ) : (
    <span className={t.failed === 0 ? 'text-status-success' : 'text-status-error font-medium'}>
      {t.passed} of {t.passed + t.failed} match
      {t.failed ? ` (first failures: ${t.failedIds.join(', ')})` : ''}
    </span>
  )

/**
 * Step 2: the same published vectors through the native Web Cryptography API (where this browser
 * has it) and through the JavaScript fallback. A path passes only when every case matches.
 */
export const NativeOrFallback: FC = () => {
  const [native, setNative] = useState<boolean | null>(null)
  const [runs, setRuns] = useState<Runs | null>(null)
  const [running, setRunning] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let live = true
    nativeAvailable().then(
      (v) => live && setNative(v),
      () => live && setNative(false)
    )
    return () => {
      live = false
    }
  }, [])

  const run = async () => {
    setRunning(true)
    setError(null)
    try {
      const fallback = await runVectors(fallbackPath)
      const nat = native ? await runVectors(nativePath) : null
      setRuns({ native: nat, fallback })
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setRunning(false)
    }
  }

  const allPass = (ts: VectorTally[] | null) => !!ts && ts.every((t) => t.failed === 0)

  return (
    <section className="glass-panel p-6 space-y-4" data-testid="webcrypto-native-or-fallback">
      <p className="text-sm text-foreground" data-testid="native-status">
        {native === null
          ? 'Checking whether this browser offers ML-KEM-768 and ML-DSA-65 natively…'
          : native
            ? 'This browser offers ML-KEM-768 and ML-DSA-65 natively, so a web app would use the native path and keep the fallback for other browsers.'
            : 'This browser does not offer ML-KEM-768 and ML-DSA-65 natively, so a web app would use the JavaScript fallback here.'}
      </p>
      <Button type="button" variant="gradient" onClick={run} disabled={running || native === null}>
        <Play size={16} className="mr-2" />
        {running ? 'Running the vectors…' : 'Run the test vectors'}
      </Button>
      {error ? <p className="text-sm text-status-error">{error}</p> : null}
      {runs ? (
        <>
          <ResponsiveTable
            caption="Test vector results for each path"
            head={['Vector set', 'Native Web Cryptography API', 'JavaScript fallback (@webpqc)']}
            strongFirstColumn
            rows={runs.fallback.map((f, i) => [
              f.label,
              cell(
                runs.native?.[i],
                runs.native
                  ? 'Fallback only: no runtime checked for this lesson offers SLH-DSA natively'
                  : 'Not run: no native support here'
              ),
              cell(f, ''),
            ])}
            testId="vector-results-table"
          />
          <p className="text-sm text-foreground" data-testid="vector-verdict">
            {allPass(runs.fallback) && (runs.native === null || allPass(runs.native))
              ? runs.native
                ? 'For ML-KEM-768 and ML-DSA-65 both paths give the same answers as the published vectors, byte for byte, so either can serve the app. SLH-DSA-SHAKE-128f ran on the fallback only, and it matched too.'
                : 'The fallback gives the same answers as the published vectors, byte for byte. Open this step in a browser with native support to compare the two.'
              : 'At least one case did not match. A path that fails a published vector must not be used.'}
          </p>
        </>
      ) : null}
    </section>
  )
}
