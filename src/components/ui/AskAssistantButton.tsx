// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { Bot } from 'lucide-react'
import { RoleButton } from '@/components/grammar'
import { useAskAssistant } from '@/hooks/useAskAssistant'

interface AskAssistantButtonProps {
  question: string
  variant?: 'icon' | 'text'
  label?: string
  className?: string
}

export const AskAssistantButton: React.FC<AskAssistantButtonProps> = ({
  question,
  variant = 'icon',
  label = 'Ask Assistant',
  className,
}) => {
  const askAssistant = useAskAssistant()

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    askAssistant(question)
  }

  if (variant === 'text') {
    return (
      <RoleButton
        emphasis="quiet"
        dense
        onClick={handleClick}
        className={className}
        aria-label={label}
        title={label}
      >
        <Bot size={12} aria-hidden="true" />
        {label}
      </RoleButton>
    )
  }

  return (
    <RoleButton
      emphasis="quiet"
      dense
      onClick={handleClick}
      className={className}
      aria-label={label}
      title={label}
    >
      <Bot size={14} aria-hidden="true" />
    </RoleButton>
  )
}
