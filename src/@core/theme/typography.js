const typography = fontFamily => ({
  fontFamily:
    typeof fontFamily === 'undefined' || fontFamily === ''
      ? [
          '"Public Sans"',
          'sans-serif',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          '"Helvetica Neue"',
          'Arial',
          'sans-serif',
          '"Apple Color Emoji"',
          '"Segoe UI Emoji"',
          '"Segoe UI Symbol"'
        ].join(',')
      : fontFamily,
  fontSize: 13.125,
  h1: {
    fontSize: '2.875rem',
    fontWeight: 500,
    lineHeight: 1.47826
  },
  h2: {
    fontSize: '2.375rem',
    fontWeight: 500,
    lineHeight: 1.47368421
  },
  h3: {
    fontSize: '1.75rem',
    fontWeight: 500,
    lineHeight: 1.5
  },
  h4: {
    fontSize: '1.5rem',
    fontWeight: 500,
    lineHeight: 1.58334
  },
  h5: {
    fontSize: '1.125rem',
    fontWeight: 500,
    lineHeight: 1.5556
  },
  h6: {
    fontSize: '0.9375rem',
    fontWeight: 500,
    lineHeight: 1.46667
  },
  subtitle1: {
    fontSize: '0.9375rem',
    lineHeight: 1.46667
  },
  subtitle2: {
    fontSize: '0.8125rem',
    fontWeight: 400,
    lineHeight: 1.53846154
  },
  body1: {
    fontSize: '0.9375rem',
    lineHeight: 1.46667
  },
  body2: {
    fontSize: '0.8125rem',
    lineHeight: 1.53846154
  },
  button: {
    fontSize: '0.9375rem',
    lineHeight: 1.46667,
    textTransform: 'none'
  },
  caption: {
    fontSize: '0.8125rem',
    lineHeight: 1.38462,
    letterSpacing: '0.025rem'
  },
  overline: {
    fontSize: '0.75rem',
    lineHeight: 1.16667,
    letterSpacing: '0.05rem'
  },

  // Custom Typography
  body1Medium: { fontSize: '0.9375rem', fontWeight: 500, lineHeight: 1.46667 },
  body2Medium: { fontSize: '0.8125rem', fontWeight: 500, lineHeight: 1.53846154 },
  ButtonLarge: { fontSize: '1.0625rem', fontWeight: 500, lineHeight: 1.52941 },
  ButtonMedium: { fontSize: '0.9375rem', fontWeight: 500, lineHeight: 1.46667 },
  ButtonSmall: { fontSize: '0.8125rem', fontWeight: 500, lineHeight: 1.38462 },
  InputLabel: { fontSize: '0.8125rem', fontWeight: 400, lineHeight: 1.15385 },
  HelperText: { fontSize: '0.8125rem', fontWeight: 400, lineHeight: 1 },
  InputTextLarge: { fontSize: '1.0625rem', fontWeight: 400, lineHeight: 1.64706 },
  InputText: { fontSize: '0.9375rem', fontWeight: 400, lineHeight: 1.6 },
  InputTextSmall: { fontSize: '0.8125rem', fontWeight: 400, lineHeight: 1.69231 },
  AvatarInitials: { fontSize: '0.9375rem', fontWeight: 400, lineHeight: 1.2 },
  Chip: { fontSize: '0.8125rem', fontWeight: 400, lineHeight: 1.53846 },
  Tooltip: { fontSize: '0.8125rem', fontWeight: 500, lineHeight: 1.53846 },
  AlertTitle: { fontSize: '1.125rem', fontWeight: 500, lineHeight: 1.33333 },
  TableHeader: { fontSize: '0.75rem', fontWeight: 500, lineHeight: 2 },
  BadgeLabel: { fontSize: '0.8125rem', fontWeight: 500, lineHeight: 1.53846 },
  Toast: { fontSize: '0.9375rem', fontWeight: 400, lineHeight: 1.46667 },
  mini: { fontSize: '0.625rem', fontWeight: 400, lineHeight: 1.46667 },
  mini500: { fontSize: '0.625rem', fontWeight: 600, lineHeight: 1.46667 }
})

export default typography
