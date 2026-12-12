// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { ArrowRight, BookOpen, Play } from 'lucide-react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { formatBytes } from '@/lib/format/units'
import { COOKIE_LIMIT_BYTES, SIZE_ROWS, base64urlLength } from '../data/workshopData'

interface WebCryptoPQCExercisesProps {
  onNavigateToWorkshop: (step?: number) => void
}

interface Exercise {
  id: string
  title: string
  description: string
  badge: string
  observe: string
  step: number
}

const dsaSig = SIZE_ROWS.find((r) => r.algorithm === 'ML-DSA-65' && r.object === 'Signature')!

const EXERCISES: Exercise[] = [
  {
    id: 'ask-your-browser',
    title: '1. Which post-quantum algorithms does your browser offer?',
    description:
      'Open Check Your Runtime and run the check. Note which names are offered, and whether the answer came from SubtleCrypto.supports() or from trying to generate a key.',
    badge: 'Runtime',
    observe:
      'The answer is for this browser and version only. A browser that offers ML-KEM-768 may still not offer ML-KEM-512 or the hybrid KEMs, so an application has to check each algorithm it needs rather than the browser name.',
    step: 0,
  },
  {
    id: 'same-answer',
    title: '2. Do both paths give the published answers?',
    description:
      'Open Native or Fallback, Same Result and run the test vectors. If your browser offers ML-KEM-768 and ML-DSA-65 natively, compare the two columns row by row.',
    badge: 'Vectors',
    observe:
      'A path counts only when every case matches the vector file byte for byte, including the cases Wycheproof marks invalid. The SLH-DSA rows run on the fallback only, because no runtime checked for this lesson offers SLH-DSA natively.',
    step: 1,
  },
  {
    id: 'cookie-budget',
    title: '3. What no longer fits in a cookie?',
    description:
      'Open Size Check and find the rows marked No. Then work out where your own application sends the same values today: in a cookie, a header, or a request body.',
    badge: 'Sizes',
    observe: `An ML-DSA-65 signature is ${formatBytes(dsaSig.bytes)}, ${base64urlLength(dsaSig.bytes).toLocaleString('en-US')} characters as base64url, more than the ${formatBytes(COOKIE_LIMIT_BYTES)} a cookie's name and value may use under rfc6265bis.`,
    step: 2,
  },
]

export const WebCryptoPQCExercises: FC<WebCryptoPQCExercisesProps> = ({ onNavigateToWorkshop }) => {
  const navigate = useNavigate()
  return (
    <div className="space-y-6 w-full">
      <div className="glass-panel p-6">
        <h2 className="type-section-title mb-2">Guided Exercises</h2>
        <p className="text-muted-foreground text-sm">
          Each exercise opens one workshop step in your own browser: what it offers natively,
          whether both paths give the published answers, and which post-quantum values outgrow a
          cookie.
        </p>
      </div>

      <div className="space-y-4">
        {EXERCISES.map((e) => (
          <div key={e.id} className="glass-panel p-5" data-testid={`exercise-${e.id}`}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="type-block-title">{e.title}</h3>
                  <span className="type-chip px-2 py-0.5 rounded border font-bold bg-primary/20 text-primary border-primary/50">
                    {e.badge}
                  </span>
                </div>
                <p className="text-sm text-foreground/80 mb-2">{e.description}</p>
                <p className="text-xs text-muted-foreground">
                  <strong>What to observe:</strong> {e.observe}
                </p>
              </div>
              <Button
                variant="ghost"
                onClick={() => onNavigateToWorkshop(e.step)}
                className="max-md:min-h-touch btn btn-primary flex items-center gap-2 px-4 py-2 shrink-0"
              >
                <Play size={14} fill="currentColor" /> Open the step
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className="glass-panel p-6 border-primary/20">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BookOpen size={24} className="text-primary" />
            <div>
              <h3 className="type-block-title">Test Your Knowledge</h3>
              <p className="text-sm text-muted-foreground">
                The PQC quiz has questions on the Modern Algorithms draft, fallbacks and web sizes.
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            onClick={() => navigate('/learn/quiz')}
            className="max-md:min-h-touch btn btn-secondary flex items-center gap-2 px-4 py-2"
          >
            Take Quiz <ArrowRight size={14} />
          </Button>
        </div>
      </div>
    </div>
  )
}
