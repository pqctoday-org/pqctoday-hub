// SPDX-License-Identifier: AGPL-3.0-only
import { useEffect } from 'react'
import { useTLSStore } from '@/store/tls-learning.store'
import {
  freshSampleIdentities,
  sampleCaForCertificate,
  shouldFollowSampleDefaultCa,
} from './sampleTrust'

/** Shared selection behavior for both existing TLS entry points; no trust inference. */
export function useSampleTrustDefaults(): void {
  const { clientConfig, serverConfig, setClientConfig, setServerConfig } = useTLSStore()
  useEffect(() => {
    const fresh = freshSampleIdentities(clientConfig, serverConfig)
    if (fresh) {
      setClientConfig({ certificates: fresh.client })
      setServerConfig({ certificates: fresh.server })
      return
    }
    const clientCa = sampleCaForCertificate(serverConfig.certificates.certPem) ?? ''
    if (
      shouldFollowSampleDefaultCa(clientConfig) &&
      ((clientConfig.certificates.caPem ?? '') !== clientCa ||
        clientConfig.trustSelection !== 'sample-default')
    ) {
      setClientConfig({
        trustSelection: 'sample-default',
        certificates: { ...clientConfig.certificates, caPem: clientCa },
      })
    }
    const serverCa = sampleCaForCertificate(clientConfig.certificates.certPem) ?? ''
    if (
      shouldFollowSampleDefaultCa(serverConfig) &&
      ((serverConfig.certificates.caPem ?? '') !== serverCa ||
        serverConfig.trustSelection !== 'sample-default')
    ) {
      setServerConfig({
        trustSelection: 'sample-default',
        certificates: { ...serverConfig.certificates, caPem: serverCa },
      })
    }
  }, [clientConfig, serverConfig, setClientConfig, setServerConfig])
}
