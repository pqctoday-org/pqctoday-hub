// SPDX-License-Identifier: AGPL-3.0-only
import { Component, type ErrorInfo, type ReactNode } from 'react'
import { StickerCard, StoryButton } from '@/components/storybook'
import { Expander } from '@/components/grammar/FixedLines'
import {
  ENGINE_LOAD_MESSAGE,
  ENGINE_LOAD_TITLE,
  hasReloadedForUpdate,
  isEngineLoadError,
  isNetworkFetchError,
  isStaleBuildError,
  MANUAL_REFRESH_STEPS,
  OFFLINE_MESSAGE,
  reloadOnceForUpdate,
  reloadPage,
  resetSavedFiles,
  shortBuildId,
  STILL_OLD_MESSAGE,
  STILL_OLD_TITLE,
  UPDATED_MESSAGE,
} from '@/utils/updateReload'

/**
 * The next step once a reload has not helped (or cannot help): remove the saved
 * files and load the current version. Progress in localStorage is kept.
 */
function ResetSavedFilesCard({ title, message }: { title: string; message: string }) {
  const build = shortBuildId()
  return (
    <StickerCard
      as="section"
      role="alert"
      tone="highlight"
      padding="roomy"
      className="mx-4 my-8 max-w-xl sm:mx-auto"
    >
      <h2 className="type-section-title">{title}</h2>
      <p className="mt-2 text-foreground">{message}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <StoryButton onClick={resetSavedFiles}>Reset saved files and reload</StoryButton>
        <StoryButton variant="secondary" onClick={reloadPage}>
          Reload
        </StoryButton>
      </div>
      <Expander compact title="Still not working?" className="mt-5">
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {MANUAL_REFRESH_STEPS.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ul>
      </Expander>
      {build && <p className="mt-4 text-xs text-muted-foreground">Version {build}</p>}
    </StickerCard>
  )
}

interface Props {
  children?: ReactNode
  fallback?: ReactNode | ((retry: () => void) => ReactNode)
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo)
    // A split file the new release removed: fetch the new page once. If that
    // does not help (second failure), the message below stays on screen.
    if (isStaleBuildError(error)) reloadOnceForUpdate(error)
  }

  private retry = () => {
    const { error } = this.state
    if (isStaleBuildError(error) || isNetworkFetchError(error)) reloadPage()
    else this.setState({ hasError: false, error: null })
  }

  public render() {
    if (!this.state.hasError) return this.props.children

    const { error } = this.state
    const offline = typeof navigator !== 'undefined' && navigator.onLine === false

    // Files saved from an older release: the reset card wins over a boundary's own
    // fallback (the Learn catalogue, the Playground, learning activities), whose
    // retry would only reload into the same saved files. Offline it is never
    // offered: there is nothing new to load, and the reset would remove the
    // offline copy.
    if (!offline && isEngineLoadError(error)) {
      return <ResetSavedFilesCard title={ENGINE_LOAD_TITLE} message={ENGINE_LOAD_MESSAGE} />
    }
    // The one automatic reload already happened in this window and the page came
    // back with the same failure: a plain reload will not help, offer the reset.
    // (On the first failure componentDidCatch is reloading the page right now.)
    if (!offline && isStaleBuildError(error) && hasReloadedForUpdate()) {
      return <ResetSavedFilesCard title={STILL_OLD_TITLE} message={STILL_OLD_MESSAGE} />
    }

    if (typeof this.props.fallback === 'function') return this.props.fallback(this.retry)
    if (this.props.fallback) return this.props.fallback

    if (isStaleBuildError(error)) {
      return (
        <StickerCard
          as="section"
          role="alert"
          tone="highlight"
          padding="roomy"
          className="mx-4 my-8 max-w-xl sm:mx-auto"
        >
          <h2 className="type-section-title">
            {offline ? 'You are offline' : 'A new version is ready'}
          </h2>
          <p className="mt-2 text-foreground">{offline ? OFFLINE_MESSAGE : UPDATED_MESSAGE}</p>
          <StoryButton className="mt-5" onClick={this.retry}>
            Reload
          </StoryButton>
        </StickerCard>
      )
    }

    return (
      <StickerCard
        as="section"
        role="alert"
        padding="roomy"
        className="mx-4 my-8 max-w-xl border-destructive sm:mx-auto"
      >
        <h2 className="type-section-title">Something went wrong</h2>
        <p className="mt-2 text-foreground">{error?.message || 'Unknown error'}</p>
        <StoryButton variant="secondary" className="mt-5" onClick={this.retry}>
          Try again
        </StoryButton>
      </StickerCard>
    )
  }
}
