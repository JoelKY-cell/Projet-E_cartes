import { createTheme } from '@mui/material/styles'

const uiTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#0F766E',
      dark: '#115E59',
      light: '#2DD4BF'
    },
    secondary: {
      main: '#EA580C',
      dark: '#C2410C',
      light: '#FB923C'
    },
    success: {
      main: '#15803D'
    },
    warning: {
      main: '#CA8A04'
    },
    error: {
      main: '#B91C1C'
    },
    background: {
      default: '#F6FAF9',
      paper: '#FFFFFF'
    },
    text: {
      primary: '#112A2A',
      secondary: '#385458'
    }
  },
  shape: {
    borderRadius: 14
  },
  typography: {
    fontFamily: '"Manrope", "Segoe UI", sans-serif',
    h1: {
      fontFamily: '"Space Grotesk", "Segoe UI", sans-serif',
      fontWeight: 700,
      letterSpacing: '-0.02em'
    },
    h2: {
      fontFamily: '"Space Grotesk", "Segoe UI", sans-serif',
      fontWeight: 700,
      letterSpacing: '-0.02em'
    },
    h3: {
      fontFamily: '"Space Grotesk", "Segoe UI", sans-serif',
      fontWeight: 700,
      letterSpacing: '-0.01em'
    },
    h4: {
      fontFamily: '"Space Grotesk", "Segoe UI", sans-serif',
      fontWeight: 650
    },
    button: {
      textTransform: 'none',
      fontWeight: 650
    }
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundImage:
            'radial-gradient(circle at 10% -10%, rgba(45, 212, 191, 0.20) 0%, transparent 42%), radial-gradient(circle at 90% -20%, rgba(251, 146, 60, 0.16) 0%, transparent 40%)'
        }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          paddingInline: 18,
          boxShadow: 'none'
        },
        contained: {
          boxShadow: '0 8px 20px rgba(15, 118, 110, 0.24)',
          '&:hover': {
            boxShadow: '0 12px 28px rgba(15, 118, 110, 0.30)'
          }
        }
      }
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          border: '1px solid rgba(17, 42, 42, 0.08)',
          backgroundImage: 'none'
        }
      }
    },
    MuiCard: {
      styleOverrides: {
        root: {
          border: '1px solid rgba(17, 42, 42, 0.08)',
          boxShadow: '0 10px 28px rgba(17, 42, 42, 0.08)'
        }
      }
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: 'rgba(255, 255, 255, 0.86)',
          backdropFilter: 'blur(10px)',
          color: '#112A2A',
          boxShadow: '0 8px 24px rgba(17, 42, 42, 0.08)'
        }
      }
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          borderRight: '1px solid rgba(17, 42, 42, 0.08)'
        }
      }
    }
  }
})

export default uiTheme
