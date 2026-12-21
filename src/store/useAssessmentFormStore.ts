// SPDX-License-Identifier: AGPL-3.0-only
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { AssessmentInput, TimelineMilestone } from '../hooks/assessmentTypes'
import { usePersonaStore } from './usePersonaStore'
import { useHistoryStore } from './useHistoryStore'
import { computeSmartDefaults } from '../components/Assess/smartDefaults'
import { pullLegacyAssessmentState, runLegacyAssessmentMigrations } from './assessmentMigration'
import { findReferenceEstate } from '../data/assessmentScenarios'
import { milestoneForPressure, sanitizeTimelineMilestone } from '../utils/timelineMilestone'

export type AssessmentMode = 'quick' | 'comprehensive'
export type AssessmentStatus = 'not-started' | 'in-progress' | 'complete'

export interface AssessmentFormState {
  currentStep: number
  assessmentMode: AssessmentMode | null
  /**
   * Set when the answers came from a REFERENCE ESTATE rather than from the
   * reader's own systems — B+ remediation 4.4 (2026-08-10). Holds the estate id
   * (`assessmentScenarios.ts`), or null for a normal run.
   *
   * The report reads this and labels itself. That labelling is the entire point
   * of storing it: the report is exportable, and an exported PDF has no memory
   * of how it was produced, so a scenario run that looked identical to a real
   * one would eventually be quoted as if it were a finding about a real estate.
   */
  scenarioEstateId: string | null
  industry: string
  country: string
  /** Further jurisdictions that also regulate the organisation; `country` stays the main one. */
  additionalCountries: string[]
  currentCrypto: string[]
  currentCryptoCategories: string[]
  cryptoUnknown: boolean
  dataSensitivity: string[]
  sensitivityUnknown: boolean
  complianceRequirements: string[]
  complianceUnknown: boolean
  migrationStatus: AssessmentInput['migrationStatus'] | ''
  migrationUnknown: boolean
  cryptoUseCases: string[]
  useCasesUnknown: boolean
  dataRetention: string[]
  retentionUnknown: boolean
  credentialLifetime: string[]
  credentialLifetimeUnknown: boolean
  systemCount: NonNullable<AssessmentInput['systemCount']> | ''
  teamSize: NonNullable<AssessmentInput['teamSize']> | ''
  scaleUnknown: boolean
  cryptoAgility: NonNullable<AssessmentInput['cryptoAgility']> | ''
  agilityUnknown: boolean
  infrastructure: string[]
  infrastructureUnknown: boolean
  infrastructureSubCategories: Record<string, string[]>
  cryptoLibraries: string[]
  infraAutomation: string[]
  vendorDependency: NonNullable<AssessmentInput['vendorDependency']> | ''
  vendorUnknown: boolean
  timelinePressure: NonNullable<AssessmentInput['timelinePressure']> | ''
  /** The published milestone picked in the timeline step, when one was; null otherwise. */
  timelineMilestone: TimelineMilestone | null
  timelineUnknown: boolean
  importComplianceSelection: boolean
  importProductSelection: boolean
  assessmentStatus: AssessmentStatus
  lastWizardUpdate: string | null

  // Actions
  setStep: (step: number) => void
  setAssessmentMode: (mode: AssessmentMode | null) => void
  /** Load a reference estate's answers wholesale, marking the run as a scenario. */
  loadReferenceEstate: (estateId: string) => void
  setIndustry: (industry: string) => void
  setCountry: (country: string) => void
  toggleAdditionalCountry: (country: string) => void
  toggleCrypto: (algo: string) => void
  toggleCryptoCategory: (cat: string) => void
  setCryptoUnknown: (val: boolean) => void
  toggleDataSensitivity: (level: string) => void
  setSensitivityUnknown: (val: boolean) => void
  toggleCompliance: (framework: string) => void
  setComplianceRequirements: (requirements: string[]) => void
  setComplianceUnknown: (val: boolean) => void
  setMigrationStatus: (status: AssessmentInput['migrationStatus']) => void
  setMigrationUnknown: (val: boolean) => void
  toggleCryptoUseCase: (useCase: string) => void
  setUseCasesUnknown: (val: boolean) => void
  toggleDataRetention: (value: string) => void
  setRetentionUnknown: (val: boolean) => void
  toggleCredentialLifetime: (value: string) => void
  setCredentialLifetimeUnknown: (val: boolean) => void
  setSystemCount: (count: NonNullable<AssessmentInput['systemCount']>) => void
  setTeamSize: (size: NonNullable<AssessmentInput['teamSize']>) => void
  setScaleUnknown: (val: boolean) => void
  setCryptoAgility: (agility: NonNullable<AssessmentInput['cryptoAgility']>) => void
  setAgilityUnknown: (val: boolean) => void
  toggleInfrastructure: (item: string) => void
  setInfrastructureUnknown: (val: boolean) => void
  setInfrastructureSubCategory: (layer: string, cats: string[]) => void
  toggleCryptoLibrary: (lib: string) => void
  toggleInfraAutomation: (tool: string) => void
  setVendorDependency: (dep: NonNullable<AssessmentInput['vendorDependency']>) => void
  setVendorUnknown: (val: boolean) => void
  /** Sets the summary value; the milestone is kept only when one is passed with it. */
  setTimelinePressure: (
    pressure: NonNullable<AssessmentInput['timelinePressure']>,
    milestone?: TimelineMilestone | null
  ) => void
  setTimelineUnknown: (val: boolean) => void
  setImportComplianceSelection: (val: boolean) => void
  setImportProductSelection: (val: boolean) => void
  setAssessmentStatus: (status: AssessmentStatus) => void // Internal proxy sync
  editFromStep: (step: number) => void
  reset: () => void
  getInput: () => AssessmentInput | null
}

const INITIAL_STATE = {
  currentStep: 0,
  assessmentMode: null as AssessmentMode | null,
  scenarioEstateId: null as string | null,
  industry: '',
  country: '',
  additionalCountries: [] as string[],
  currentCrypto: [] as string[],
  currentCryptoCategories: [] as string[],
  cryptoUnknown: false,
  dataSensitivity: [] as string[],
  sensitivityUnknown: false,
  complianceRequirements: [] as string[],
  complianceUnknown: false,
  migrationStatus: '' as AssessmentInput['migrationStatus'] | '',
  migrationUnknown: false,
  cryptoUseCases: [] as string[],
  useCasesUnknown: false,
  dataRetention: [] as string[],
  retentionUnknown: false,
  credentialLifetime: [] as string[],
  credentialLifetimeUnknown: false,
  systemCount: '' as NonNullable<AssessmentInput['systemCount']> | '',
  teamSize: '' as NonNullable<AssessmentInput['teamSize']> | '',
  scaleUnknown: false,
  cryptoAgility: '' as NonNullable<AssessmentInput['cryptoAgility']> | '',
  agilityUnknown: false,
  infrastructure: [] as string[],
  infrastructureUnknown: false,
  infrastructureSubCategories: {} as Record<string, string[]>,
  cryptoLibraries: [] as string[],
  infraAutomation: [] as string[],
  vendorDependency: '' as NonNullable<AssessmentInput['vendorDependency']> | '',
  vendorUnknown: false,
  timelinePressure: '' as NonNullable<AssessmentInput['timelinePressure']> | '',
  timelineMilestone: null as TimelineMilestone | null,
  timelineUnknown: false,
  importComplianceSelection: true,
  importProductSelection: true,
  assessmentStatus: 'not-started' as AssessmentStatus,
  lastWizardUpdate: null as string | null,
}

function hasAnyUnknown(state: AssessmentFormState): boolean {
  return (
    state.cryptoUnknown ||
    state.sensitivityUnknown ||
    state.complianceUnknown ||
    state.migrationUnknown ||
    state.useCasesUnknown ||
    state.retentionUnknown ||
    state.credentialLifetimeUnknown ||
    state.scaleUnknown ||
    state.agilityUnknown ||
    state.infrastructureUnknown ||
    state.vendorUnknown ||
    state.timelineUnknown
  )
}

function applyDefaultsToUnknownSteps(
  state: AssessmentFormState,
  defaults: ReturnType<typeof computeSmartDefaults>,
  updates: Record<string, unknown>
) {
  if (state.cryptoUnknown) {
    updates.currentCrypto = defaults.currentCrypto
    updates.currentCryptoCategories = defaults.currentCryptoCategories
  }
  if (state.sensitivityUnknown) updates.dataSensitivity = defaults.dataSensitivity
  if (state.complianceUnknown) updates.complianceRequirements = defaults.complianceRequirements
  if (state.migrationUnknown) updates.migrationStatus = defaults.migrationStatus
  if (state.useCasesUnknown) updates.cryptoUseCases = defaults.cryptoUseCases
  if (state.retentionUnknown) updates.dataRetention = defaults.dataRetention
  if (state.credentialLifetimeUnknown) updates.credentialLifetime = defaults.credentialLifetime
  if (state.scaleUnknown) {
    updates.systemCount = defaults.systemCount
    updates.teamSize = defaults.teamSize
  }
  if (state.agilityUnknown) updates.cryptoAgility = defaults.cryptoAgility
  if (state.infrastructureUnknown) {
    updates.infrastructure = defaults.infrastructure
    updates.infrastructureSubCategories = {}
  }
  if (state.vendorUnknown) updates.vendorDependency = defaults.vendorDependency
  if (state.timelineUnknown) {
    updates.timelinePressure = defaults.timelinePressure
    updates.timelineMilestone = null
  }
}

export const useAssessmentFormStore = create<AssessmentFormState>()(
  persist(
    (set, get) => ({
      ...INITIAL_STATE,

      setStep: (step) => set({ currentStep: step, lastWizardUpdate: new Date().toISOString() }),

      /**
       * Load a reference estate wholesale. Starts from INITIAL_STATE rather
       * than merging: a scenario has to be the estate it says it is, not the
       * reader's half-finished answers with an estate poured over them —
       * otherwise the report's own caveat ("produced from a reference estate")
       * would be false in a way nobody could see.
       */
      loadReferenceEstate: (estateId) => {
        const estate = findReferenceEstate(estateId)
        if (!estate) return
        set({
          ...INITIAL_STATE,
          ...estate.answers,
          scenarioEstateId: estate.id,
          // The estate brings its own frameworks and products: don't let the Compliance or
          // Infrastructure step overwrite them from the visitor's unrelated Compliance/Migrate
          // selections on mount.
          importComplianceSelection: false,
          importProductSelection: false,
          assessmentMode: 'comprehensive' as AssessmentMode,
          assessmentStatus: 'in-progress' as const,
          currentStep: 0,
          lastWizardUpdate: new Date().toISOString(),
        })
      },

      setAssessmentMode: (mode) => {
        const state = get()
        const updates: Partial<AssessmentFormState> = {
          assessmentMode: mode,
          assessmentStatus: 'in-progress' as const,
          lastWizardUpdate: new Date().toISOString(),
        }
        // When switching comprehensive → quick, clear fields the quick-mode
        // wizard never asks about so they don't silently influence scoring.
        if (state.assessmentMode === 'comprehensive' && mode === 'quick') {
          updates.cryptoUseCases = []
          updates.useCasesUnknown = false
          updates.dataRetention = []
          updates.retentionUnknown = false
          updates.credentialLifetime = []
          updates.credentialLifetimeUnknown = false
          updates.systemCount = ''
          updates.teamSize = ''
          updates.scaleUnknown = false
          updates.cryptoAgility = ''
          updates.agilityUnknown = false
          updates.infrastructure = []
          updates.infrastructureSubCategories = {}
          updates.infrastructureUnknown = false
          updates.cryptoLibraries = []
          updates.infraAutomation = []
          updates.vendorDependency = ''
          updates.vendorUnknown = false
          updates.timelinePressure = ''
          updates.timelineMilestone = null
          updates.timelineUnknown = false
        }
        set(updates)
        try {
          useHistoryStore.getState().addEvent({
            type: 'assessment_started',
            timestamp: Date.now(),
            title: `Started ${mode} risk assessment`,
            route: '/assess',
          })
        } catch {
          /* history push may fail if store not ready */
        }
      },

      setIndustry: (industry) => {
        const state = get()
        const { selectedPersona: persona, experienceLevel } = usePersonaStore.getState()
        const updates: Record<string, unknown> = {
          industry,
          complianceRequirements: [],
          complianceUnknown: false,
          lastWizardUpdate: new Date().toISOString(),
        }
        if (hasAnyUnknown(state)) {
          const defaults = computeSmartDefaults(
            industry,
            state.country,
            persona,
            experienceLevel,
            true
          )
          applyDefaultsToUnknownSteps(state, defaults, updates)
        }
        set(updates)
      },

      setCountry: (country) => {
        const state = get()
        const { selectedPersona: persona, experienceLevel } = usePersonaStore.getState()
        const updates: Record<string, unknown> = {
          country,
          // The main jurisdiction is never also an additional one.
          additionalCountries: state.additionalCountries.filter((c) => c !== country),
          complianceRequirements: [],
          complianceUnknown: false,
          lastWizardUpdate: new Date().toISOString(),
        }
        // A milestone belongs to the country whose list it was picked from.
        if (country !== state.country) updates.timelineMilestone = null
        if (hasAnyUnknown(state)) {
          const defaults = computeSmartDefaults(
            state.industry,
            country,
            persona,
            experienceLevel,
            true
          )
          applyDefaultsToUnknownSteps(state, defaults, updates)
        }
        set(updates)
      },

      toggleAdditionalCountry: (country) =>
        set((state) => ({
          additionalCountries: state.additionalCountries.includes(country)
            ? state.additionalCountries.filter((c) => c !== country)
            : [...state.additionalCountries, country],
          lastWizardUpdate: new Date().toISOString(),
        })),

      toggleCrypto: (algo) =>
        set((state) => ({
          cryptoUnknown: false,
          currentCrypto: state.currentCrypto.includes(algo)
            ? state.currentCrypto.filter((a) => a !== algo)
            : [...state.currentCrypto, algo],
          lastWizardUpdate: new Date().toISOString(),
        })),

      toggleCryptoCategory: (cat) =>
        set((state) => ({
          cryptoUnknown: false,
          currentCryptoCategories: state.currentCryptoCategories.includes(cat)
            ? state.currentCryptoCategories.filter((c) => c !== cat)
            : [...state.currentCryptoCategories, cat],
          lastWizardUpdate: new Date().toISOString(),
        })),

      setCryptoUnknown: (val) => {
        if (val) {
          const { industry, country } = get()
          const { selectedPersona: persona, experienceLevel } = usePersonaStore.getState()
          const defaults = computeSmartDefaults(industry, country, persona, experienceLevel, true)
          set({
            cryptoUnknown: true,
            currentCrypto: defaults.currentCrypto,
            currentCryptoCategories: defaults.currentCryptoCategories,
            lastWizardUpdate: new Date().toISOString(),
          })
        } else {
          set({
            cryptoUnknown: false,
            currentCrypto: [],
            currentCryptoCategories: [],
            lastWizardUpdate: new Date().toISOString(),
          })
        }
      },

      toggleDataSensitivity: (level) =>
        set((state) => ({
          sensitivityUnknown: false,
          dataSensitivity: state.dataSensitivity.includes(level)
            ? state.dataSensitivity.filter((l) => l !== level)
            : [...state.dataSensitivity, level],
          lastWizardUpdate: new Date().toISOString(),
        })),

      setSensitivityUnknown: (val) => {
        if (val) {
          const { industry, country } = get()
          const { selectedPersona: persona, experienceLevel } = usePersonaStore.getState()
          const defaults = computeSmartDefaults(industry, country, persona, experienceLevel)
          set({
            sensitivityUnknown: true,
            dataSensitivity: defaults.dataSensitivity,
            lastWizardUpdate: new Date().toISOString(),
          })
        } else {
          set({
            sensitivityUnknown: false,
            dataSensitivity: [],
            lastWizardUpdate: new Date().toISOString(),
          })
        }
      },

      toggleCompliance: (framework) =>
        set((state) => ({
          complianceUnknown: false,
          complianceRequirements: state.complianceRequirements.includes(framework)
            ? state.complianceRequirements.filter((f) => f !== framework)
            : [...state.complianceRequirements, framework],
          lastWizardUpdate: new Date().toISOString(),
        })),

      setComplianceRequirements: (requirements) =>
        set({
          complianceRequirements: requirements,
          complianceUnknown: false,
          lastWizardUpdate: new Date().toISOString(),
        }),

      setComplianceUnknown: (val) => {
        if (val) {
          const { industry, country } = get()
          const { selectedPersona: persona, experienceLevel } = usePersonaStore.getState()
          const defaults = computeSmartDefaults(industry, country, persona, experienceLevel)
          set({
            complianceUnknown: true,
            complianceRequirements: defaults.complianceRequirements,
            lastWizardUpdate: new Date().toISOString(),
          })
        } else {
          set({
            complianceUnknown: false,
            complianceRequirements: [],
            lastWizardUpdate: new Date().toISOString(),
          })
        }
      },

      setMigrationStatus: (status) =>
        set({
          migrationStatus: status,
          migrationUnknown: false,
          lastWizardUpdate: new Date().toISOString(),
        }),

      setMigrationUnknown: (val) => {
        if (val) {
          const { industry, country } = get()
          const { selectedPersona: persona, experienceLevel } = usePersonaStore.getState()
          const defaults = computeSmartDefaults(industry, country, persona, experienceLevel)
          set({
            migrationUnknown: true,
            migrationStatus: defaults.migrationStatus,
            lastWizardUpdate: new Date().toISOString(),
          })
        } else {
          set({
            migrationUnknown: false,
            migrationStatus: '',
            lastWizardUpdate: new Date().toISOString(),
          })
        }
      },

      toggleCryptoUseCase: (useCase) =>
        set((state) => ({
          useCasesUnknown: false,
          cryptoUseCases: state.cryptoUseCases.includes(useCase)
            ? state.cryptoUseCases.filter((u) => u !== useCase)
            : [...state.cryptoUseCases, useCase],
          lastWizardUpdate: new Date().toISOString(),
        })),

      setUseCasesUnknown: (val) => {
        if (val) {
          const { industry, country } = get()
          const { selectedPersona: persona, experienceLevel } = usePersonaStore.getState()
          const defaults = computeSmartDefaults(industry, country, persona, experienceLevel, true)
          set({
            useCasesUnknown: true,
            cryptoUseCases: defaults.cryptoUseCases,
            lastWizardUpdate: new Date().toISOString(),
          })
        } else {
          set({
            useCasesUnknown: false,
            cryptoUseCases: [],
            lastWizardUpdate: new Date().toISOString(),
          })
        }
      },

      toggleDataRetention: (value) =>
        set((state) => ({
          retentionUnknown: false,
          dataRetention: state.dataRetention.includes(value)
            ? state.dataRetention.filter((r) => r !== value)
            : [...state.dataRetention, value],
          lastWizardUpdate: new Date().toISOString(),
        })),

      setRetentionUnknown: (val) => {
        if (val) {
          const { industry, country } = get()
          const { selectedPersona: persona, experienceLevel } = usePersonaStore.getState()
          const defaults = computeSmartDefaults(industry, country, persona, experienceLevel)
          set({
            retentionUnknown: true,
            dataRetention: defaults.dataRetention,
            lastWizardUpdate: new Date().toISOString(),
          })
        } else {
          set({
            retentionUnknown: false,
            dataRetention: [],
            lastWizardUpdate: new Date().toISOString(),
          })
        }
      },

      toggleCredentialLifetime: (value) =>
        set((state) => ({
          credentialLifetimeUnknown: false,
          credentialLifetime: state.credentialLifetime.includes(value)
            ? state.credentialLifetime.filter((v) => v !== value)
            : [...state.credentialLifetime, value],
          lastWizardUpdate: new Date().toISOString(),
        })),

      setCredentialLifetimeUnknown: (val) => {
        if (val) {
          const { industry, country } = get()
          const { selectedPersona: persona, experienceLevel } = usePersonaStore.getState()
          const defaults = computeSmartDefaults(industry, country, persona, experienceLevel)
          set({
            credentialLifetimeUnknown: true,
            credentialLifetime: defaults.credentialLifetime,
            lastWizardUpdate: new Date().toISOString(),
          })
        } else {
          set({
            credentialLifetimeUnknown: false,
            credentialLifetime: [],
            lastWizardUpdate: new Date().toISOString(),
          })
        }
      },

      setSystemCount: (count) =>
        set({
          systemCount: count,
          scaleUnknown: false,
          lastWizardUpdate: new Date().toISOString(),
        }),

      setTeamSize: (size) =>
        set({ teamSize: size, scaleUnknown: false, lastWizardUpdate: new Date().toISOString() }),

      setScaleUnknown: (val) => {
        if (val) {
          const { industry, country } = get()
          const { selectedPersona: persona, experienceLevel } = usePersonaStore.getState()
          const defaults = computeSmartDefaults(industry, country, persona, experienceLevel)
          set({
            scaleUnknown: true,
            systemCount: defaults.systemCount,
            teamSize: defaults.teamSize,
            lastWizardUpdate: new Date().toISOString(),
          })
        } else {
          set({
            scaleUnknown: false,
            systemCount: '',
            teamSize: '',
            lastWizardUpdate: new Date().toISOString(),
          })
        }
      },

      setCryptoAgility: (agility) =>
        set({
          cryptoAgility: agility,
          agilityUnknown: false,
          lastWizardUpdate: new Date().toISOString(),
        }),

      setAgilityUnknown: (val) => {
        if (val) {
          const { industry, country } = get()
          const { selectedPersona: persona, experienceLevel } = usePersonaStore.getState()
          const defaults = computeSmartDefaults(industry, country, persona, experienceLevel)
          set({
            agilityUnknown: true,
            cryptoAgility: defaults.cryptoAgility,
            lastWizardUpdate: new Date().toISOString(),
          })
        } else {
          set({
            agilityUnknown: false,
            cryptoAgility: '',
            lastWizardUpdate: new Date().toISOString(),
          })
        }
      },

      toggleInfrastructure: (item) =>
        set((state) => {
          const alreadySelected = state.infrastructure.includes(item)
          const newInfra = alreadySelected
            ? state.infrastructure.filter((i) => i !== item)
            : [...state.infrastructure, item]
          const newSubCats = { ...state.infrastructureSubCategories }
          if (alreadySelected) delete newSubCats[item]
          return {
            infrastructureUnknown: false,
            infrastructure: newInfra,
            infrastructureSubCategories: newSubCats,
            lastWizardUpdate: new Date().toISOString(),
          }
        }),

      setInfrastructureUnknown: (val) => {
        if (val) {
          const { industry, country } = get()
          const { selectedPersona: persona, experienceLevel } = usePersonaStore.getState()
          const defaults = computeSmartDefaults(industry, country, persona, experienceLevel, true)
          set({
            infrastructureUnknown: true,
            infrastructure: defaults.infrastructure,
            infrastructureSubCategories: {},
            lastWizardUpdate: new Date().toISOString(),
          })
        } else {
          set({
            infrastructureUnknown: false,
            infrastructure: [],
            infrastructureSubCategories: {},
            lastWizardUpdate: new Date().toISOString(),
          })
        }
      },

      setInfrastructureSubCategory: (layer, cats) =>
        set((state) => ({
          infrastructureSubCategories: { ...state.infrastructureSubCategories, [layer]: cats },
          lastWizardUpdate: new Date().toISOString(),
        })),

      toggleCryptoLibrary: (lib) =>
        set((state) => ({
          cryptoLibraries: state.cryptoLibraries.includes(lib)
            ? state.cryptoLibraries.filter((l) => l !== lib)
            : [...state.cryptoLibraries, lib],
          lastWizardUpdate: new Date().toISOString(),
        })),

      toggleInfraAutomation: (tool) =>
        set((state) => ({
          infraAutomation: state.infraAutomation.includes(tool)
            ? state.infraAutomation.filter((t) => t !== tool)
            : [...state.infraAutomation, tool],
          lastWizardUpdate: new Date().toISOString(),
        })),

      setVendorDependency: (dep) =>
        set({
          vendorDependency: dep,
          vendorUnknown: false,
          lastWizardUpdate: new Date().toISOString(),
        }),

      setVendorUnknown: (val) => {
        if (val) {
          const { industry, country } = get()
          const { selectedPersona: persona, experienceLevel } = usePersonaStore.getState()
          const defaults = computeSmartDefaults(industry, country, persona, experienceLevel)
          set({
            vendorUnknown: true,
            vendorDependency: defaults.vendorDependency,
            lastWizardUpdate: new Date().toISOString(),
          })
        } else {
          set({
            vendorUnknown: false,
            vendorDependency: '',
            lastWizardUpdate: new Date().toISOString(),
          })
        }
      },

      setTimelinePressure: (pressure, milestone) =>
        set({
          timelinePressure: pressure,
          timelineMilestone: milestoneForPressure(pressure, milestone),
          timelineUnknown: false,
          lastWizardUpdate: new Date().toISOString(),
        }),

      setTimelineUnknown: (val) => {
        if (val) {
          const { industry, country } = get()
          const { selectedPersona: persona, experienceLevel } = usePersonaStore.getState()
          const defaults = computeSmartDefaults(industry, country, persona, experienceLevel)
          set({
            timelineUnknown: true,
            timelinePressure: defaults.timelinePressure,
            timelineMilestone: null,
            lastWizardUpdate: new Date().toISOString(),
          })
        } else {
          set({
            timelineUnknown: false,
            timelinePressure: '',
            timelineMilestone: null,
            lastWizardUpdate: new Date().toISOString(),
          })
        }
      },

      setImportComplianceSelection: (val) =>
        set({ importComplianceSelection: val, lastWizardUpdate: new Date().toISOString() }),

      setImportProductSelection: (val) =>
        set({ importProductSelection: val, lastWizardUpdate: new Date().toISOString() }),

      setAssessmentStatus: (status) => set({ assessmentStatus: status }),

      editFromStep: (step) => set({ assessmentStatus: 'in-progress' as const, currentStep: step }),

      reset: () =>
        set({
          ...INITIAL_STATE,
        }),

      getInput: () => {
        const state = get()
        if (
          !state.industry ||
          (state.dataSensitivity.length === 0 && !state.sensitivityUnknown) ||
          !state.migrationStatus
        )
          return null
        const input: AssessmentInput = {
          industry: state.industry,
          currentCrypto: state.currentCrypto,
          dataSensitivity: state.dataSensitivity,
          complianceRequirements: state.complianceRequirements,
          migrationStatus: state.migrationStatus as AssessmentInput['migrationStatus'],
        }
        if (state.scenarioEstateId) input.scenarioEstateId = state.scenarioEstateId
        if (state.currentCryptoCategories.length > 0)
          input.currentCryptoCategories = state.currentCryptoCategories
        if (state.cryptoUnknown) input.currentCryptoUnknown = true
        if (state.sensitivityUnknown) input.sensitivityUnknown = true
        if (state.country) input.country = state.country
        if (state.additionalCountries.length > 0)
          input.additionalCountries = state.additionalCountries
        if (state.complianceUnknown) input.complianceUnknown = true
        if (state.cryptoUseCases.length > 0) input.cryptoUseCases = state.cryptoUseCases
        if (state.useCasesUnknown) input.useCasesUnknown = true
        if (state.dataRetention.length > 0) input.dataRetention = state.dataRetention
        if (state.retentionUnknown) input.retentionUnknown = true
        if (state.credentialLifetime.length > 0) input.credentialLifetime = state.credentialLifetime
        if (state.credentialLifetimeUnknown) input.credentialLifetimeUnknown = true
        if (state.systemCount)
          input.systemCount = state.systemCount as NonNullable<AssessmentInput['systemCount']>
        if (state.teamSize)
          input.teamSize = state.teamSize as NonNullable<AssessmentInput['teamSize']>
        if (state.scaleUnknown) input.scaleUnknown = true
        if (state.cryptoAgility)
          input.cryptoAgility = state.cryptoAgility as NonNullable<AssessmentInput['cryptoAgility']>
        if (state.infrastructure.length > 0) input.infrastructure = state.infrastructure
        if (state.infrastructureUnknown) input.infrastructureUnknown = true
        if (Object.keys(state.infrastructureSubCategories).length > 0)
          input.infrastructureSubCategories = state.infrastructureSubCategories
        // The toolchain answers belong to the full assessment; a quick run never asks them.
        // The mode can be null while a persona's recommended full track is running (the
        // wizard applies it without writing it), so only an explicit quick run drops them.
        if (state.assessmentMode !== 'quick') {
          if (state.cryptoLibraries.length > 0) input.cryptoLibraries = state.cryptoLibraries
          if (state.infraAutomation.length > 0) input.infraAutomation = state.infraAutomation
        }
        if (state.vendorDependency)
          input.vendorDependency = state.vendorDependency as NonNullable<
            AssessmentInput['vendorDependency']
          >
        if (state.vendorUnknown) input.vendorUnknown = true
        if (state.migrationUnknown) input.migrationUnknown = true
        if (state.timelinePressure)
          input.timelinePressure = state.timelinePressure as NonNullable<
            AssessmentInput['timelinePressure']
          >
        const timelineMilestone = milestoneForPressure(
          state.timelinePressure,
          state.timelineMilestone
        )
        if (timelineMilestone) input.timelineMilestone = timelineMilestone
        if (state.timelineUnknown) input.timelineUnknown = true
        if (state.agilityUnknown) input.agilityUnknown = true
        const persona = usePersonaStore.getState().selectedPersona
        if (persona) input.persona = persona
        return input
      },
    }),
    {
      name: 'pqc-assessment-form',
      storage: createJSONStorage(() => localStorage),
      version: 4,
      migrate: (persistedState: unknown, version: number) => {
        let state = (persistedState ?? {}) as Record<string, unknown>

        // V0 Migration: Safely inherit from old pqc-assessment persistence if we have no state
        if (version === 0 && Object.keys(state).length === 0) {
          const legacy = pullLegacyAssessmentState()
          if (legacy) {
            state = runLegacyAssessmentMigrations(legacy.state, legacy.version)
          }
        }

        // V1 Guard: if industry is unset but wizard advanced past step 0,
        // clamp back to step 0 so industry selection is always completed before
        // compliance frameworks are shown (prevents unfiltered GSMA / all-frameworks display).
        if (!state.industry && ((state.currentStep as number) ?? 0) > 0) {
          state = { ...state, currentStep: 0 }
        }

        // V2: Add cryptoLibraries and infraAutomation toolchain arrays (Top-10 #10)
        if (version < 2) {
          if (!Array.isArray(state.cryptoLibraries)) state.cryptoLibraries = []
          if (!Array.isArray(state.infraAutomation)) state.infraAutomation = []
        }

        // V3: add the optional timeline milestone. An old saved state has none,
        // so it stays valid with the pair empty; anything else is checked.
        if (version < 3) {
          state.timelineMilestone = sanitizeTimelineMilestone(state.timelineMilestone)
        }

        // V4: the reference-estate label now survives a reload. A state saved before
        // it was kept simply has none — nothing else about it changes.
        if (version < 4) {
          if (typeof state.scenarioEstateId !== 'string') state.scenarioEstateId = null
        }

        return state
      },
      partialize: (state) => ({
        currentStep: state.currentStep,
        assessmentMode: state.assessmentMode,
        scenarioEstateId: state.scenarioEstateId,
        industry: state.industry,
        country: state.country,
        additionalCountries: state.additionalCountries,
        currentCrypto: state.currentCrypto,
        currentCryptoCategories: state.currentCryptoCategories,
        cryptoUnknown: state.cryptoUnknown,
        dataSensitivity: state.dataSensitivity,
        sensitivityUnknown: state.sensitivityUnknown,
        complianceRequirements: state.complianceRequirements,
        complianceUnknown: state.complianceUnknown,
        migrationStatus: state.migrationStatus,
        migrationUnknown: state.migrationUnknown,
        cryptoUseCases: state.cryptoUseCases,
        useCasesUnknown: state.useCasesUnknown,
        dataRetention: state.dataRetention,
        retentionUnknown: state.retentionUnknown,
        credentialLifetime: state.credentialLifetime,
        credentialLifetimeUnknown: state.credentialLifetimeUnknown,
        systemCount: state.systemCount,
        teamSize: state.teamSize,
        scaleUnknown: state.scaleUnknown,
        cryptoAgility: state.cryptoAgility,
        agilityUnknown: state.agilityUnknown,
        infrastructure: state.infrastructure,
        infrastructureUnknown: state.infrastructureUnknown,
        infrastructureSubCategories: state.infrastructureSubCategories,
        cryptoLibraries: state.cryptoLibraries,
        infraAutomation: state.infraAutomation,
        vendorDependency: state.vendorDependency,
        vendorUnknown: state.vendorUnknown,
        timelinePressure: state.timelinePressure,
        timelineMilestone: state.timelineMilestone,
        timelineUnknown: state.timelineUnknown,
        importComplianceSelection: state.importComplianceSelection,
        importProductSelection: state.importProductSelection,
        assessmentStatus: state.assessmentStatus,
        lastWizardUpdate: state.lastWizardUpdate,
      }),
      onRehydrateStorage: () => (_state, error) => {
        if (error) console.error('Assessment form store rehydration failed:', error)
      },
    }
  )
)

/**
 * A reference-estate run is labelled as one only while its answers are the estate's.
 * The first time the reader changes an answer the label is dropped, so a report that is
 * no longer the estate is never exported as if it were. Loading an estate and `reset`
 * change the id itself, so they are not mistaken for an edit.
 */
const NON_ANSWER_KEYS = new Set([
  'currentStep',
  'assessmentMode',
  'scenarioEstateId',
  'assessmentStatus',
  'lastWizardUpdate',
  'importComplianceSelection',
  'importProductSelection',
])
const ANSWER_KEYS = Object.keys(INITIAL_STATE).filter((k) => !NON_ANSWER_KEYS.has(k))
function answerFingerprint(state: AssessmentFormState): string {
  return JSON.stringify(ANSWER_KEYS.map((k) => state[k as keyof AssessmentFormState]))
}
useAssessmentFormStore.subscribe((state, prev) => {
  if (!state.scenarioEstateId || state.scenarioEstateId !== prev.scenarioEstateId) return
  if (answerFingerprint(state) !== answerFingerprint(prev)) {
    useAssessmentFormStore.setState({ scenarioEstateId: null })
  }
})
