// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { Settings } from 'lucide-react'
import { useOpenSSLStore } from '../store'
import { RoleButton } from '@/components/grammar'

export const WorkbenchHeader: React.FC = () => {
  const config = useOpenSSLStore((s) => s.files.find((file) => file.name === 'openssl.cnf'))
  const setEditingFile = useOpenSSLStore((s) => s.setEditingFile)

  return (
    <RoleButton
      emphasis="quiet"
      disabled={!config}
      onClick={() => config && setEditingFile(config)}
      title="Edit OpenSSL Config (openssl.cnf)"
    >
      <Settings size={14} aria-hidden="true" /> Edit config
    </RoleButton>
  )
}
