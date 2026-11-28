// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import {
  Key,
  FileText,
  Shield,
  Settings,
  Lock,
  Database,
  FileArchive,
  Info,
  Hash,
  Cpu,
} from 'lucide-react'
import { useOpenSSLStore } from '../store'
import { logEvent } from '../../../utils/analytics'
import { ChoiceChips, type ChoiceChipOption } from '@/components/grammar'
import type { OpenSSLCategory } from '../categories'

// Single source of truth lives in ../categories; kept as a named alias so the
// existing WorkbenchCategory importers (e.g. WorkbenchPresets) stay unchanged.
export type WorkbenchCategory = OpenSSLCategory

interface WorkbenchToolbarProps {
  category: string
  setCategory: (category: WorkbenchCategory) => void
}

/** The operations of the picker, in the order the Studio has always listed them. */
const OPERATIONS: {
  value: WorkbenchCategory | 'logs'
  label: string
  /** The analytics name (kept as it was when each operation was its own button). */
  event: string
  icon: React.ReactNode
}[] = [
  { value: 'genpkey', label: 'Key Generation', event: 'Key Generation', icon: <Key size={16} /> },
  { value: 'req', label: 'CSR (Request)', event: 'CSR', icon: <FileText size={16} /> },
  { value: 'x509', label: 'Certificate', event: 'Certificate', icon: <Shield size={16} /> },
  { value: 'dgst', label: 'Sign / Verify', event: 'Sign/Verify', icon: <Settings size={16} /> },
  { value: 'rand', label: 'Random Data', event: 'Random Data', icon: <Shield size={16} /> },
  { value: 'enc', label: 'Encryption', event: 'Encryption', icon: <Lock size={16} /> },
  { value: 'hash', label: 'Hashing', event: 'Hashing', icon: <Hash size={16} /> },
  { value: 'kem', label: 'Key Encap', event: 'KEM', icon: <Database size={16} /> },
  { value: 'pkcs12', label: 'PKCS#12 Bundle', event: 'PKCS#12', icon: <FileArchive size={16} /> },
  { value: 'lms', label: 'LMS (HSS)', event: 'LMS (HSS)', icon: <Shield size={16} /> },
  { value: 'pkcs11', label: 'PKCS#11 (HSM)', event: 'PKCS#11 (HSM)', icon: <Cpu size={16} /> },
  {
    value: 'configutl',
    label: 'Config Audit',
    event: 'Config Audit',
    icon: <Settings size={16} />,
  },
  { value: 'kdf', label: 'Key Derivation', event: 'Key Derivation', icon: <Key size={16} /> },
  { value: 'version', label: 'Version Info', event: 'Version Info', icon: <Info size={16} /> },
  { value: 'logs', label: 'Operation Logs', event: 'Logs', icon: <FileText size={16} /> },
]

const OPERATION_OPTIONS: ChoiceChipOption[] = OPERATIONS.map((o) => ({
  value: o.value,
  label: o.label,
  icon: o.icon,
}))

export const WorkbenchToolbar: React.FC<WorkbenchToolbarProps> = ({ category, setCategory }) => {
  const { activeTab, setActiveTab } = useOpenSSLStore()

  const choose = (value: string) => {
    const op = OPERATIONS.find((o) => o.value === value)
    if (!op) return
    if (op.value === 'logs') {
      setActiveTab('logs')
    } else {
      setCategory(op.value)
      setActiveTab('terminal')
    }
    logEvent('OpenSSL Studio', 'Select Category', op.event)
  }

  return (
    <div className="space-y-4">
      <span className="text-sm font-bold text-muted-foreground uppercase tracking-wider block">
        1. Select Operation
      </span>
      <ChoiceChips
        label="Operation"
        options={OPERATION_OPTIONS}
        value={activeTab === 'logs' ? 'logs' : category}
        onChange={choose}
      />
    </div>
  )
}
