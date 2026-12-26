// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState } from 'react'
import { Plus, Trash2, AlertTriangle, Shield, ShieldAlert, ShieldCheck } from 'lucide-react'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  SENSITIVITY_TIERS,
  RETENTION_CONFIGS,
  ASSET_TYPES,
  AVAILABLE_INDUSTRIES,
  DEFAULT_ASSETS,
  computeAssetHndlRiskYear,
  formatConfidentialityPeriod,
  NO_THRESHOLD_YEAR_LABEL,
  CURRENT_YEAR,
  ESTIMATED_CRQC_YEAR,
  type DataAsset,
  type ConfidentialityPeriod,
  type SensitivityTier,
  type AssetType,
  type RetentionPeriod,
} from '../data/sensitivityConstants'
import { COMPLIANCE_MANDATES } from '../data/industryComplianceData'
import { TagChip } from '@/components/grammar'

interface AssetInventoryBuilderProps {
  assets: DataAsset[]
  onAssetsChange: (assets: DataAsset[]) => void
  crqcYear?: number
  onCrqcYearChange?: (year: number) => void
}

function SensitivityBadge({ tier }: { tier: SensitivityTier }) {
  const config = SENSITIVITY_TIERS.find((t) => t.id === tier)
  if (!config) return null
  return (
    <TagChip
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border ${config.colorClass} ${config.bgClass} ${config.borderClass}`}
    >
      {tier === 'critical' && <ShieldAlert size={10} />}
      {tier === 'high' && <Shield size={10} />}
      {tier === 'medium' && <ShieldCheck size={10} />}
      {config.label}
    </TagChip>
  )
}

function HndlIndicator({ asset, crqcYear }: { asset: DataAsset; crqcYear: number }) {
  if (asset.confidentialityPeriod === 'not-applicable')
    return <span className="text-xs text-muted-foreground">Not applicable</span>
  const riskYear = computeAssetHndlRiskYear(asset, crqcYear)
  if (riskYear === null)
    return <span className="text-xs text-status-error font-bold">{NO_THRESHOLD_YEAR_LABEL}</span>
  const isAtRisk = riskYear <= CURRENT_YEAR
  return (
    <span
      className={`text-xs font-mono ${isAtRisk ? 'text-status-error font-bold' : 'text-muted-foreground'}`}
    >
      {isAtRisk ? (
        <span className="flex items-center gap-1">
          <AlertTriangle size={12} />
          {riskYear} (at risk)
        </span>
      ) : (
        `${riskYear}`
      )}
    </span>
  )
}

export const AssetInventoryBuilder: React.FC<AssetInventoryBuilderProps> = ({
  assets,
  onAssetsChange,
  crqcYear = ESTIMATED_CRQC_YEAR,
  onCrqcYearChange,
}) => {
  const [name, setName] = useState('')
  const [assetType, setAssetType] = useState<AssetType>('data-store')
  const [sensitivityTier, setSensitivityTier] = useState<SensitivityTier>('medium')
  const [retentionPeriod, setRetentionPeriod] = useState<RetentionPeriod>('1-5y')
  const [confidentialityPeriod, setConfidentialityPeriod] = useState<ConfidentialityPeriod>()
  const [currentEncryption, setCurrentEncryption] = useState('')
  const [businessOwner, setBusinessOwner] = useState('')
  const [industry, setIndustry] = useState(AVAILABLE_INDUSTRIES[0])
  const [complianceFlags, setComplianceFlags] = useState<string[]>([])
  const [error, setError] = useState('')

  const toggleFlag = (id: string) => {
    setComplianceFlags((prev) => (prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]))
  }

  const handleAdd = () => {
    if (!name.trim()) {
      setError('Asset name is required')
      return
    }
    setError('')
    const newAsset: DataAsset = {
      id: `asset-${Date.now()}`,
      name: name.trim(),
      assetType,
      sensitivityTier,
      retentionPeriod,
      confidentialityPeriod,
      currentEncryption: currentEncryption.trim() || 'Not specified',
      businessOwner: businessOwner.trim() || 'Unassigned',
      industry,
      // Only the laws and standards the learner ticked, in the module's list order.
      complianceFlags: COMPLIANCE_MANDATES.filter((m) => complianceFlags.includes(m.id)).map(
        (m) => m.id
      ),
    }
    onAssetsChange([...assets, newAsset])
    setName('')
    setCurrentEncryption('')
    setBusinessOwner('')
    setConfidentialityPeriod(undefined)
    // Applicability belongs to one asset: do not carry the ticks over to the next one.
    setComplianceFlags([])
  }

  const handleRemove = (id: string) => {
    onAssetsChange(assets.filter((a) => a.id !== id))
  }

  const handleReset = () => {
    if (confirm('Reset to default example assets?')) {
      onAssetsChange([...DEFAULT_ASSETS])
    }
  }

  const assetTypeItems = ASSET_TYPES.map((t) => ({ id: t.id, label: t.label }))
  const sensitivityItems = SENSITIVITY_TIERS.map((t) => ({ id: t.id, label: t.label }))
  const retentionItems = RETENTION_CONFIGS.map((r) => ({ id: r.id, label: r.label }))
  const industryItems = AVAILABLE_INDUSTRIES.map((i) => ({ id: i, label: i }))

  return (
    <div className="space-y-6">
      {/* CRQC Year Scenario Slider */}
      {onCrqcYearChange && (
        <div className="rounded-2xl border border-border bg-card p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-foreground">
              CRQC Arrival Scenario: <span className="text-primary">{crqcYear}</span>
            </span>
            {crqcYear !== ESTIMATED_CRQC_YEAR && (
              <Button
                variant="ghost"
                onClick={() => onCrqcYearChange(ESTIMATED_CRQC_YEAR)}
                className="max-md:min-h-touch text-xs text-muted-foreground hover:text-foreground underline"
              >
                Reset to {ESTIMATED_CRQC_YEAR}
              </Button>
            )}
          </div>
          <input
            type="range"
            min={2028}
            max={2042}
            step={1}
            value={crqcYear}
            onChange={(e) => onCrqcYearChange(Number(e.target.value))}
            className="max-md:min-h-touch w-full accent-primary"
            aria-label="Assumed CRQC arrival year"
          />
          <div className="flex justify-between type-small text-muted-foreground">
            <span>2028 (earlier)</span>
            <span>2034 (module default)</span>
            <span>2042 (later)</span>
          </div>
          <p className="type-small text-muted-foreground">
            Drag to explore how CRQC timing moves each asset&apos;s HNDL threshold year. The HNDL
            Risk Year column updates live for each asset.
          </p>
        </div>
      )}

      {/* Add Asset Form */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <h3 className="type-block-title">Add Data Asset</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label htmlFor="asset-name" className="text-xs text-muted-foreground mb-1 block">
              Asset Name *
            </label>
            <Input
              id="asset-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Customer PII Database"
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            />
            {error && <p className="text-xs text-status-error mt-1">{error}</p>}
          </div>

          <div>
            <label htmlFor="asset-encryption" className="text-xs text-muted-foreground mb-1 block">
              Current Encryption
            </label>
            <Input
              id="asset-encryption"
              value={currentEncryption}
              onChange={(e) => setCurrentEncryption(e.target.value)}
              placeholder="e.g. RSA-2048 + AES-256-GCM"
            />
          </div>

          <div>
            <label htmlFor="asset-owner" className="text-xs text-muted-foreground mb-1 block">
              Business Owner
            </label>
            <Input
              id="asset-owner"
              value={businessOwner}
              onChange={(e) => setBusinessOwner(e.target.value)}
              placeholder="e.g. Data Engineering"
            />
          </div>

          <div className="space-y-3">
            <div>
              <div className="text-xs text-muted-foreground mb-1">Asset Type</div>
              <FilterDropdown
                items={assetTypeItems}
                selectedId={assetType}
                onSelect={(id) => setAssetType(id as AssetType)}
                defaultLabel="Select type"
                noContainer
              />
            </div>
          </div>

          <div>
            <div className="text-xs text-muted-foreground mb-1">Sensitivity Tier</div>
            <FilterDropdown
              items={sensitivityItems}
              selectedId={sensitivityTier}
              onSelect={(id) => setSensitivityTier(id as SensitivityTier)}
              defaultLabel="Select tier"
              noContainer
            />
          </div>

          <div>
            <div className="text-xs text-muted-foreground mb-1">Retention Period</div>
            <FilterDropdown
              items={retentionItems}
              selectedId={retentionPeriod}
              onSelect={(id) => setRetentionPeriod(id as RetentionPeriod)}
              defaultLabel="Select period"
              ariaLabel="Retention period"
              hideDefaultOption
              noContainer
            />
          </div>

          <div>
            <div className="mb-1 text-xs text-muted-foreground">Confidentiality Period</div>
            <FilterDropdown
              items={[
                { id: 'retention', label: 'Use retention as estimate' },
                ...retentionItems,
                { id: 'not-applicable', label: 'Not applicable (signing or verification only)' },
              ]}
              selectedId={confidentialityPeriod ?? 'retention'}
              onSelect={(id) =>
                setConfidentialityPeriod(
                  id === 'retention' ? undefined : (id as ConfidentialityPeriod)
                )
              }
              defaultLabel="Choose confidentiality period"
              ariaLabel="Confidentiality period"
              hideDefaultOption
              noContainer
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Estimate how long the data must stay private, including any copies.
            </p>
          </div>

          <div className="md:col-span-2">
            <div className="text-xs text-muted-foreground mb-1">Industry</div>
            <FilterDropdown
              items={industryItems}
              selectedId={industry}
              onSelect={setIndustry}
              defaultLabel="Select industry"
              noContainer
            />
          </div>

          <fieldset
            className="md:col-span-2 min-w-0 border-0 p-0 m-0"
            aria-describedby="asset-flags-help"
          >
            <legend className="text-xs text-muted-foreground mb-1">
              Applicable laws and standards
            </legend>
            <p id="asset-flags-help" className="type-small text-muted-foreground mb-2">
              Tick the laws and standards you have confirmed apply to this asset. An asset with none
              ticked is scored without a legal mandate.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1">
              {COMPLIANCE_MANDATES.map((m) => (
                <label
                  key={m.id}
                  className="flex items-start gap-2 rounded px-1 py-1.5 cursor-pointer hover:bg-muted/30 max-md:min-h-touch max-md:items-center"
                >
                  <input
                    type="checkbox"
                    checked={complianceFlags.includes(m.id)}
                    onChange={() => toggleFlag(m.id)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-primary max-md:mt-0 max-md:h-5 max-md:w-5"
                  />
                  <span className="text-xs text-foreground">
                    {m.name} <span className="text-muted-foreground">{m.fullName}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <Button onClick={handleAdd} variant="outline" className="flex items-center gap-2">
          <Plus size={16} /> Add Asset
        </Button>
      </div>

      {/* Asset Table */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="type-block-title">Asset Inventory ({assets.length})</h3>
          <Button
            onClick={handleReset}
            variant="ghost"
            className="max-md:min-h-touch text-xs text-muted-foreground"
          >
            Reset to examples
          </Button>
        </div>

        {assets.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            No assets added yet. Use the form above to add your first asset.
          </p>
        ) : (
          <div
            className="relative overflow-x-auto"
            role="region"
            aria-label="Asset inventory table"
            // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- This named horizontal table region needs keyboard scrolling.
            tabIndex={0}
          >
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground">
                  <th className="text-left py-2 pr-4 font-medium">Asset</th>
                  <th className="text-left py-2 pr-4 font-medium">Type</th>
                  <th className="text-left py-2 pr-4 font-medium">Sensitivity</th>
                  <th className="text-left py-2 pr-4 font-medium">Retention</th>
                  <th className="text-left py-2 pr-4 font-medium">Confidentiality</th>
                  <th className="text-left py-2 pr-4 font-medium">HNDL Risk Year</th>
                  <th className="text-left py-2 pr-4 font-medium">Industry</th>
                  <th className="text-left py-2 pr-4 font-medium">Encryption</th>
                  <th className="text-left py-2 pr-4 font-medium">Laws and standards</th>
                  <th className="py-2 font-medium" scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {assets.map((asset) => {
                  const typeConfig = ASSET_TYPES.find((t) => t.id === asset.assetType)
                  const retConfig = RETENTION_CONFIGS.find((r) => r.id === asset.retentionPeriod)
                  return (
                    <tr
                      key={asset.id}
                      className="border-b border-border/50 hover:bg-muted/20 transition-colors"
                    >
                      <td className="py-3 pr-4 font-medium text-foreground">{asset.name}</td>
                      <td className="py-3 pr-4 text-muted-foreground text-xs">
                        {typeConfig?.label ?? asset.assetType}
                      </td>
                      <td className="py-3 pr-4">
                        <SensitivityBadge tier={asset.sensitivityTier} />
                      </td>
                      <td className="py-3 pr-4 text-muted-foreground text-xs">
                        {retConfig?.label ?? asset.retentionPeriod}
                      </td>
                      <td className="py-3 pr-4 text-xs text-muted-foreground">
                        {formatConfidentialityPeriod(asset)}
                      </td>
                      <td className="py-3 pr-4">
                        <HndlIndicator asset={asset} crqcYear={crqcYear} />
                      </td>
                      <td className="py-3 pr-4 text-muted-foreground text-xs">{asset.industry}</td>
                      <td className="py-3 pr-4 text-muted-foreground text-xs font-mono">
                        {asset.currentEncryption}
                      </td>
                      <td className="py-3 pr-4 text-muted-foreground text-xs">
                        {asset.complianceFlags.length > 0
                          ? asset.complianceFlags
                              .map((f) => COMPLIANCE_MANDATES.find((m) => m.id === f)?.name ?? f)
                              .join(', ')
                          : 'Not stated'}
                      </td>
                      <td className="py-3">
                        <Button
                          variant="ghost"
                          onClick={() => handleRemove(asset.id)}
                          className="max-md:min-h-touch max-md:min-w-touch p-1 h-auto text-muted-foreground hover:text-status-error"
                          aria-label={`Remove ${asset.name}`}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {assets.length > 0 && (
          <div className="text-xs text-muted-foreground">
            <strong className="text-foreground">HNDL Risk Year</strong> is the threshold year for
            newly captured data: assumed CRQC year (
            <span className="font-mono text-primary">{crqcYear}</span>) − required confidentiality
            lifetime. This tool uses the selected confidentiality period as that lifetime, falling
            back to the retention period when none is set; assets marked Not applicable are
            excluded. An indefinite need has no threshold year: a captured copy stays exposed
            whenever it was taken. Data captured in year <em>c</em> would still need confidentiality
            at the CRQC year when <em>c</em> + lifetime ≥ CRQC year (sample: captured 2027 + 7 years
            = 2034). Assets showing <span className="text-status-error font-bold">at risk</span>{' '}
            have a threshold year that has already been reached, so data captured today with that
            lifetime would be exposed if recorded while protected only by quantum-vulnerable key
            establishment. This tool does not collect when or whether any data was captured, so it
            cannot show that anything is already in an adversary&apos;s possession. Use the scenario
            slider above to explore how CRQC timing shifts the threshold.
          </div>
        )}
      </div>

      {/* What to look for */}
      <div className="bg-muted/30 rounded-lg p-4 border border-primary/20 text-sm text-foreground/80">
        <p className="font-semibold text-foreground mb-1">What to look for in your inventory:</p>
        <ul className="space-y-1 list-disc list-inside text-xs text-muted-foreground">
          <li>
            Assets with <strong>Critical</strong> sensitivity and <strong>25+ year</strong>{' '}
            retention are strong candidates to migrate first; Step 4 also weighs compliance and, for
            data that must stay private, the HNDL window
          </li>
          <li>
            Key material (root CA keys, HSM-protected secrets) is often rated Critical; confirm it
            from what the key protects, how long that trust lasts and how the key can be replaced
          </li>
          <li>
            Short-lived certificates (under 1 year) limit how long a forged signature on that key
            would be useful, but the confidentiality of recorded sessions depends on the
            key-establishment mode, so they still need migration planning
          </li>
          <li>
            In Step 4, the Sensitivity Scoring Engine will calculate a composite urgency score for
            each asset
          </li>
        </ul>
      </div>
    </div>
  )
}
