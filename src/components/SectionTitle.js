import React from 'react'

import SafeText from './SafeText'
import useTheme from '../hooks/useTheme'
import { spacing } from '../theme/spacing'
import { typography } from '../theme/typography'

export default function SectionTitle({ children }) {
  const { theme } = useTheme()

  return (
    <SafeText
      style={{
        ...typography.h2,
        color: theme.palette.text,
        marginBottom: spacing.md,
        marginTop: spacing.lg,
      }}
    >
      {children}
    </SafeText>
  )
}

