// SPDX-License-Identifier: AGPL-3.0-only
import { useState } from 'react'
import type { Step } from '../components/StepWizard'
import type { LogEntry } from '@/components/PKILearning/common/WorkshopOperationLog'
import { clampStep } from '@/utils/clampStep'
import { useInToolFrame } from '@/components/Playground/toolFrame/toolSession'
import { useStepAddress } from '@/components/Playground/toolFrame/useToolAddress'
import { stepIndexFromAddress } from '@/components/Playground/toolFrame/stepAddress'

interface UseStepWizardProps {
  steps: Step[]
  onBack: () => void
  initialStep?: number
}

export const useStepWizard = ({ steps, onBack, initialStep }: UseStepWizardProps) => {
  // On a Playground tool page the address (?step=, 1-based) opens the step it names, whatever the
  // tool was given; in a Learn workshop the caller's step stands.
  const inFrame = useInToolFrame()
  const [currentStep, setCurrentStep] = useState(() =>
    clampStep(initialStep ?? (inFrame ? stepIndexFromAddress() : undefined) ?? 0, steps.length)
  )
  useStepAddress(currentStep)
  const [isExecuting, setIsExecuting] = useState(false)
  const [output, setOutput] = useState<string | Record<string, string> | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isStepComplete, setIsStepComplete] = useState(false)
  // A7 — per-step operation log fueling the WorkshopOperationLog progress
  // bar. Consumers opt in by rendering <WorkshopOperationLog entries={logEntries} />.
  const [logEntries, setLogEntries] = useState<LogEntry[]>([])

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1)
      setIsStepComplete(false)
      // DO NOT clear output on next so logs accumulate
      setError(null)
    }
  }

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1)
      setIsStepComplete(false)
      // DO NOT clear output on back, user retains trace history
      setError(null)
    } else {
      onBack()
    }
  }

  const execute = async (action: () => Promise<string | Record<string, string>>) => {
    setIsExecuting(true)
    setError(null)
    const stepTitle = steps[currentStep]?.title ?? `Step ${currentStep + 1}`
    const opLabel = `${stepTitle}…`

    const startedAt = performance.now()
    setLogEntries((prev) => [...prev, { status: 'pending', message: opLabel }])

    try {
      const result = await action()

      setOutput((prev) => {
        const stepHeader = `[ STEP: ${steps[currentStep].title} ]`

        if (!prev) {
          if (typeof result === 'string') return stepHeader + '\n' + result
          const initialObj: Record<string, string> = {}
          for (const [k, v] of Object.entries(result)) {
            initialObj[k] = stepHeader + '\n' + v
          }
          return initialObj
        }

        // If both strings, prepend new result (newest at top)
        if (typeof prev === 'string' && typeof result === 'string') {
          return stepHeader + '\n' + result + '\n\n' + '━'.repeat(50) + '\n\n' + prev
        }

        // If both are objects (e.g. tabs) or mixed, append correctly
        const prevObj = typeof prev === 'string' ? { Output: prev } : prev
        const merged: Record<string, string> = { ...prevObj }

        const divider = '\n\n' + '━'.repeat(50) + '\n\n'

        if (typeof result === 'string') {
          // Generic string result should be visible in ALL current tabs to maintain flow continuity
          for (const key of Object.keys(merged)) {
            merged[key] = stepHeader + '\n' + result + divider + merged[key]
          }
        } else {
          // Merge objects (Prepend new results)
          for (const [key, val] of Object.entries(result)) {
            if (merged[key]) {
              merged[key] = stepHeader + '\n' + val + divider + merged[key]
            } else {
              merged[key] = stepHeader + '\n' + val
            }
          }
        }
        return merged
      })

      setIsStepComplete(true)
      setLogEntries((prev) => {
        const next = [...prev]
        next[next.length - 1] = {
          status: 'success',
          message: stepTitle,

          durationMs: Math.round(performance.now() - startedAt),
        }
        return next
      })
    } catch (err) {
      const msg = getErrorMessage(err)
      setError(msg)
      setLogEntries((prev) => {
        const next = [...prev]
        next[next.length - 1] = {
          status: 'error',
          message: `${stepTitle} — ${msg}`,

          durationMs: Math.round(performance.now() - startedAt),
        }
        return next
      })
    } finally {
      setIsExecuting(false)
    }
  }

  const reset = () => {
    setCurrentStep(0)
    setIsExecuting(false)
    setOutput(null)
    setError(null)
    setIsStepComplete(false)
    setLogEntries([])
  }

  return {
    currentStep,
    isExecuting,
    output,
    error,
    isStepComplete,
    logEntries,
    handleNext,
    handleBack,
    execute,
    reset,
    setOutput, // Expose setters if manual control is needed
    setError,
    setIsStepComplete,
  }
}

export const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) return error.message
  return String(error)
}
