// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The four `/playground/*` pages that are not served by the shared `:toolId` route (Interactive,
 * PKCS#11 HSM, KMIP control plane, Docker overview), drawn in the same tool frame as every other
 * Playground page. Each keeps its own working surface; the frame adds the header, the brief, the
 * record bar and the next steps.
 */
import * as React from 'react'
import { useLocation, useNavigate } from 'react-router'
import { playgroundCatalogReturn } from '@/hooks/usePlaygroundCatalogState'
import { FEATURE_PLAYGROUNDS } from '../cryptoLabMeta'
import { WORKSHOP_TOOLS } from '../workshopRegistry'
import { RegistryToolFrame } from '../PlaygroundToolRoute'
import { PlaygroundToolFrame } from './PlaygroundToolFrame'
import { PlaygroundView } from '../PlaygroundView'
import { HsmPlayground } from '../HsmPlayground'
import { KmipPlaygroundView } from '../kmip/KmipPlaygroundView'
import { DockerPlaygroundView, DOCKER_OVERVIEW_BRIEF } from '../DockerPlaygroundView'

const featureText = (to: string) => FEATURE_PLAYGROUNDS.find((f) => f.to === to)?.description ?? ''

/** A full playground that has no registry entry: its name and one line come from the feature card. */
function FeatureFrame({
  routeKey,
  name,
  children,
  brief,
}: {
  routeKey: string
  name: string
  children: React.ReactNode
  brief?: string
}) {
  const location = useLocation()
  const navigate = useNavigate()
  const catalogReturn = playgroundCatalogReturn(location.state)
  return (
    <PlaygroundToolFrame
      routeKey={routeKey}
      name={name}
      category="Full playgrounds"
      brief={{ whatYouWillDo: brief ?? featureText(`/playground/${routeKey}`) }}
      exitInLayout={routeKey !== 'docker'}
      back={
        catalogReturn
          ? {
              label: 'Back to tool results',
              onBack: () =>
                navigate(catalogReturn.to, { state: catalogReturn.state, replace: true }),
            }
          : undefined
      }
    >
      {children}
    </PlaygroundToolFrame>
  )
}

export function InteractiveFrame({ children }: { children: React.ReactNode }) {
  return (
    <FeatureFrame routeKey="interactive" name="Interactive Playground">
      {children}
    </FeatureFrame>
  )
}

export function HsmFrame({ children }: { children: React.ReactNode }) {
  return (
    <FeatureFrame routeKey="hsm" name="PKCS#11 HSM Playground">
      {children}
    </FeatureFrame>
  )
}

export function DockerFrame({ brief, children }: { brief: string; children: React.ReactNode }) {
  return (
    <FeatureFrame routeKey="docker" name="PQC Docker Sandbox" brief={brief}>
      {children}
    </FeatureFrame>
  )
}

/** The KMIP control plane is a registry tool (`cacp-kmip`) served at `/playground/cacp`. */
export function KmipFrame({ children }: { children: React.ReactNode }) {
  const location = useLocation()
  const navigate = useNavigate()
  const tool = WORKSHOP_TOOLS.find((t) => t.id === 'cacp-kmip')
  if (!tool) throw new Error('The tool registry has no KMIP control plane entry')
  const catalogReturn = playgroundCatalogReturn(location.state)
  return (
    <RegistryToolFrame
      tool={tool}
      exitInLayout
      back={
        catalogReturn
          ? {
              label: 'Back to tool results',
              onBack: () =>
                navigate(catalogReturn.to, { state: catalogReturn.state, replace: true }),
            }
          : undefined
      }
    >
      {children}
    </RegistryToolFrame>
  )
}

export const InteractivePage = () => (
  <InteractiveFrame>
    <PlaygroundView />
  </InteractiveFrame>
)
export const HsmPage = () => (
  <HsmFrame>
    <HsmPlayground />
  </HsmFrame>
)
export const KmipPage = () => (
  <KmipFrame>
    <KmipPlaygroundView />
  </KmipFrame>
)
export const DockerPage = () => (
  <DockerFrame brief={DOCKER_OVERVIEW_BRIEF}>
    <DockerPlaygroundView />
  </DockerFrame>
)
