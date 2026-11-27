// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { Database, FileSignature, Lock, Key as KeyIcon } from 'lucide-react'
import { DataInput } from '../DataInput'
import { useOperationsContext } from '../contexts/OperationsContext'

/** The message and signature the signing operations use. Shown above Sign & verify. */
export const SigningDataFields: React.FC = () => {
  const { dataToSign, setDataToSign, signature, setSignature } = useOperationsContext()
  return (
    <div className="space-y-6">
      <h4 className="text-sm font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
        <FileSignature size={14} /> Signing & Verification
      </h4>
      <DataInput
        label="Data to Sign / Verify"
        value={dataToSign}
        onChange={setDataToSign}
        placeholder="Enter message to sign..."
      />
      <DataInput
        label="Signature"
        value={signature}
        onChange={setSignature}
        placeholder="Signature will appear here..."
        inputType="binary"
      />
    </div>
  )
}

/** The message, its decrypted copy and the shared secret the encryption operations use. Shown above Encrypt & KEM. */
export const EncryptionDataFields: React.FC<{ withSharedSecret?: boolean }> = ({
  withSharedSecret = false,
}) => {
  const { dataToEncrypt, setDataToEncrypt, decryptedData, setDecryptedData, sharedSecret } =
    useOperationsContext()
  return (
    <div className="space-y-6">
      <h4 className="text-sm font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
        <Lock size={14} /> Encryption & Decryption
      </h4>
      <DataInput
        label="Data to Encrypt"
        value={dataToEncrypt}
        onChange={setDataToEncrypt}
        placeholder="Enter message to encrypt..."
      />
      <DataInput
        label="Decrypted Data"
        value={decryptedData}
        onChange={setDecryptedData}
        placeholder="Decrypted message will appear here..."
        readOnly={true}
      />
      {withSharedSecret && (
        <div className="mt-8 border-t border-border pt-6">
          <h4 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-muted-foreground">
            <KeyIcon size={14} /> Shared Secret (ML-KEM)
          </h4>
          <DataInput
            label="Established Shared Secret"
            value={sharedSecret}
            onChange={() => {}} // Read-only mostly
            readOnly={true}
            placeholder="Shared secret will appear here after encapsulation..."
            height="h-16"
            inputType="binary"
          />
        </div>
      )}
    </div>
  )
}

/** All the data the operations use, on one screen (the phone's Data tab). */
export const DataTab: React.FC = () => (
  <div className="w-full animate-fade-in">
    <h3 className="text-lg font-bold text-foreground flex items-center gap-2 border-b border-border pb-2 mb-6">
      <Database size={18} className="text-accent" /> Data Management
    </h3>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-6">
      <SigningDataFields />
      <EncryptionDataFields withSharedSecret />
    </div>
  </div>
)
