// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo } from 'react'

import { AlertTriangle, ArrowRight } from 'lucide-react'

import { PickerField } from '@/components/grammar'
import { NotSureToggle } from './NotSureToggle'
import { toggledValue } from './toggledValue'

import { Link } from 'react-router'
import { useAssessmentStore } from '../../../store/useAssessmentStore'
import { usePersonaStore } from '../../../store/usePersonaStore'
import { ALGORITHM_DB } from '../../../hooks/assessmentData'
import { getPersonaStepContent } from '../../../data/personaWizardHints'

import { PersonaHint } from './PersonaHint'
import { useAlgorithmChipsByCategory } from '@/data/cryptoAlgorithmChips'

import type { EmbeddedStepProps } from '../redesign/assessFlowModel'
import { CbomImportPanel } from '../CbomImportPanel'

interface CryptoCategory {
  id: string
  label: string
}

const CRYPTO_CATEGORIES: CryptoCategory[] = [
  { id: 'Key Exchange', label: 'Key Exchange' },
  { id: 'Signatures', label: 'Signatures' },
  { id: 'Symmetric Encryption', label: 'Symmetric Encryption' },
  { id: 'Hash & MAC', label: 'Hash & MAC' },
]

const Step3Crypto = ({ hideHeading = false, hideHints = false }: EmbeddedStepProps = {}) => {
  const {
    currentCrypto,
    currentCryptoCategories,
    toggleCrypto,
    toggleCryptoCategory,
    cryptoUnknown,
    setCryptoUnknown,
  } = useAssessmentStore()
  const industry = useAssessmentStore((s) => s.industry)

  const persona = usePersonaStore((s) => s.selectedPersona)
  const experienceLevel = usePersonaStore((s) => s.experienceLevel)
  const stepContent = getPersonaStepContent(persona, 'crypto', experienceLevel, industry)

  const algosByCategory = useAlgorithmChipsByCategory()

  // The vocabulary a CBOM is matched against is this step's OWN option list,
  // flattened — so the importer can never offer an algorithm the wizard has no
  // chip for.
  const cbomOptions = useMemo(
    () => Object.values(algosByCategory).flatMap((chips) => chips.map((c) => c.storedKey)),
    [algosByCategory]
  )

  const handleCategoryToggle = (cat: CryptoCategory) => {
    const alreadySelected = currentCryptoCategories.includes(cat.id)
    toggleCryptoCategory(cat.id)
    if (alreadySelected) {
      // Clear specific algos belonging to this category
      const algosInCat = algosByCategory[cat.id] ?? []
      algosInCat.forEach((a) => {
        if (currentCrypto.includes(a.storedKey)) toggleCrypto(a.storedKey)
      })
    }
  }

  return (
    <div className="space-y-4">
      {!hideHeading && (
        <>
          <h3 className="type-block-title">
            {stepContent.title ?? 'What cryptography do you use today?'}
          </h3>
          <p className="text-sm text-muted-foreground">
            {stepContent.description ??
              'Select the algorithm categories your systems use. Optionally narrow to specific algorithms within each category.'}
          </p>
        </>
      )}

      {!hideHints && <PersonaHint stepKey="crypto" />}

      {/* Smart defaults escape hatch */}
      <NotSureToggle
        pressed={cryptoUnknown}
        onToggle={setCryptoUnknown}
        hint="Your inventory is recorded as unknown. The report uses conservative exposure assumptions and recommends identifying which algorithms your services and dependencies actually use."
      />

      {/* CBOM import — available to technical roles who routinely produce or inspect a CycloneDX CBOM. */}
      {(persona === 'developer' || persona === 'architect' || persona === 'ops') && (
        <CbomImportPanel
          options={cbomOptions}
          selected={currentCrypto}
          onApply={(algorithms) => {
            // Selecting an algorithm requires its category to be open, or the
            // chip has nowhere to render — mirror what a click would have done.
            for (const algo of algorithms) {
              const cat = CRYPTO_CATEGORIES.find((c) =>
                (algosByCategory[c.id] ?? []).some((a) => a.storedKey === algo)
              )
              if (cat && !currentCryptoCategories.includes(cat.id)) toggleCryptoCategory(cat.id)
              if (!currentCrypto.includes(algo)) toggleCrypto(algo)
            }
          }}
        />
      )}

      {/* Algorithm categories — check chips (several choices) */}
      <PickerField
        multi
        id="assess-crypto-categories"
        label="Algorithm category selection"
        options={CRYPTO_CATEGORIES.map((cat) => ({ value: cat.id, label: cat.label }))}
        value={currentCryptoCategories}
        onChange={(next) => {
          const changed = toggledValue(currentCryptoCategories, next)
          const cat = CRYPTO_CATEGORIES.find((c) => c.id === changed)
          if (cat) handleCategoryToggle(cat)
        }}
      />

      {/* Per-category specific algorithm chips */}
      {currentCryptoCategories.length > 0 && (
        <div className="space-y-3 pt-2">
          {CRYPTO_CATEGORIES.filter((cat) => currentCryptoCategories.includes(cat.id)).map(
            (cat) => {
              const algos = algosByCategory[cat.id] ?? []
              if (algos.length === 0) return null
              const inCategory = currentCrypto.filter((k) => algos.some((a) => a.storedKey === k))
              return (
                <div key={cat.id} className="rounded-xl border border-border bg-muted/10 p-3">
                  <PickerField
                    multi
                    id={`assess-crypto-${cat.id}`}
                    label={`${cat.label} — specific algorithms (none selected = all included)`}
                    options={algos.map((algo) => ({
                      value: algo.storedKey,
                      label: algo.displayLabel,
                      icon: ALGORITHM_DB[algo.storedKey]?.quantumVulnerable ? (
                        <AlertTriangle size={10} aria-hidden="true" />
                      ) : undefined,
                    }))}
                    value={inCategory}
                    onChange={(next) => {
                      const changed = toggledValue(inCategory, next)
                      if (changed) toggleCrypto(changed)
                    }}
                  />
                </div>
              )
            }
          )}
        </div>
      )}

      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <AlertTriangle size={12} className="text-warning" />= Quantum-vulnerable algorithm
        </p>
        <Link
          to="/algorithms"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-primary hover:underline flex items-center gap-1"
        >
          <ArrowRight size={12} />
          Compare algorithms
        </Link>
      </div>
    </div>
  )
}

export { Step3Crypto }
