export const typography = {
  h1: { fontSize: 32, fontWeight: '700' },
  h2: { fontSize: 24, fontWeight: '700' },
  h3: { fontSize: 18, fontWeight: '600' },

  body: { fontSize: 16, fontWeight: '400' },
  bodyBold: { fontSize: 16, fontWeight: '600' },

  small: { fontSize: 13, fontWeight: '400' },
  tiny: { fontSize: 11, fontWeight: '400' },
}

export const textStyles = theme => ({
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.palette.text,
  },
  subtitle: {
    fontSize: 16,
    color: theme.palette.textSecondary,
  },
  body: {
    fontSize: 14,
    color: theme.palette.text,
  },
})

