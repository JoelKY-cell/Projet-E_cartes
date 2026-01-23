import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  Box,
  Button,
  IconButton,
  Avatar,
  Collapse,
  Paper,
  Typography,
  Fade,
  alpha,
  useMediaQuery,
  useTheme,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText
} from '@mui/material'
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown'
import MenuIcon from '@mui/icons-material/Menu'
import CloseIcon from '@mui/icons-material/Close'

const StickyRibbon = ({ user, links, showProfile = true }) => {
  const [showRibbon, setShowRibbon] = useState(true)
  const [scrolled, setScrolled] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const getRibbonStyle = () => {
    const baseColor = user?.type === 'influenceur' ? '#4F46E5' : 
                     user?.type === 'entreprise' ? '#059669' : 
                     user?.type === 'client' ? '#DC2626' : '#2D3748'

    return {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 1100,
      background: scrolled 
        ? `linear-gradient(135deg, ${baseColor} 0%, ${alpha(baseColor, 0.95)} 100%)`
        : `linear-gradient(135deg, ${alpha(baseColor, 0.95)} 0%, ${alpha(baseColor, 0.85)} 100%)`,
      color: 'white',
      boxShadow: scrolled ? '0 10px 30px rgba(0, 0, 0, 0.1)' : 'none',
      backdropFilter: 'blur(10px)',
      WebkitBackdropFilter: 'blur(10px)',
      transition: 'all 0.3s ease'
    }
  }

  if (isMobile) {
    return (
      <>
        <Paper elevation={0} sx={getRibbonStyle()}>
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            p: 2,
            minHeight: '56px'
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <IconButton
                size="large"
                sx={{ 
                  color: 'white',
                  bgcolor: 'rgba(255, 255, 255, 0.1)',
                  '&:hover': {
                    bgcolor: 'rgba(255, 255, 255, 0.2)'
                  }
                }}
                onClick={() => setDrawerOpen(true)}
              >
                <MenuIcon />
              </IconButton>
              
              {showProfile && user && (
                <Avatar 
                  sx={{ 
                    width: 36, 
                    height: 36, 
                    bgcolor: 'rgba(255, 255, 255, 0.2)',
                    border: '2px solid rgba(255, 255, 255, 0.3)',
                    cursor: 'pointer'
                  }}
                  onClick={() => navigate(`/${user.type}/home`)}
                >
                  <Typography variant="body2" fontWeight="600">
                    {user.prenom ? user.prenom[0] : user.email[0]}
                  </Typography>
                </Avatar>
              )}
            </Box>

            <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1.1rem' }}>
              E_CARTES
            </Typography>

            <IconButton
              size="small"
              sx={{ 
                color: 'white',
                bgcolor: 'rgba(255, 255, 255, 0.1)',
                '&:hover': {
                  bgcolor: 'rgba(255, 255, 255, 0.2)'
                }
              }}
              onClick={() => setShowRibbon(!showRibbon)}
            >
              {showRibbon ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
            </IconButton>
          </Box>
        </Paper>

        {/* Drawer mobile */}
        <Drawer
          anchor="left"
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          sx={{
            '& .MuiDrawer-paper': {
              width: 280,
              bgcolor: '#1e293b',
              color: 'white'
            }
          }}
        >
          <Box sx={{ p: 2, display: 'flex', justifyContent: 'flex-end' }}>
            <IconButton onClick={() => setDrawerOpen(false)} sx={{ color: 'white' }}>
              <CloseIcon />
            </IconButton>
          </Box>
          
          <List>
            {links.map((link) => (
              <ListItem
                key={link.path}
                button
                onClick={() => {
                  navigate(link.path)
                  setDrawerOpen(false)
                }}
                sx={{
                  bgcolor: location.pathname === link.path ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                  '&:hover': {
                    bgcolor: 'rgba(255, 255, 255, 0.05)'
                  }
                }}
              >
                <ListItemText 
                  primary={link.label}
                  primaryTypographyProps={{
                    fontWeight: location.pathname === link.path ? 600 : 400
                  }}
                />
              </ListItem>
            ))}
          </List>
        </Drawer>
      </>
    )
  }

  // Version desktop
  return (
    <Paper elevation={0} sx={getRibbonStyle()}>
      <Collapse in={showRibbon}>
        <Fade in={showRibbon}>
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            p: 2,
            px: 4
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              {showProfile && user && (
                <Avatar 
                  sx={{ 
                    width: 40, 
                    height: 40, 
                    bgcolor: 'rgba(255, 255, 255, 0.2)',
                    border: '2px solid rgba(255, 255, 255, 0.3)',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'scale(1.1)',
                      bgcolor: 'rgba(255, 255, 255, 0.3)'
                    }
                  }}
                  onClick={() => navigate(`/${user.type}/home`)}
                >
                  <Typography variant="body1" fontWeight="600">
                    {user.prenom ? user.prenom[0] : user.email[0]}
                  </Typography>
                </Avatar>
              )}
              
              <Box sx={{ display: 'flex', gap: 1 }}>
                {links.map((link) => (
                  <Button
                    key={link.path}
                    variant={location.pathname === link.path ? 'contained' : 'text'}
                    sx={{
                      color: 'white',
                      bgcolor: location.pathname === link.path ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
                      borderRadius: '50px',
                      px: 3,
                      py: 1,
                      fontWeight: 600,
                      textTransform: 'none',
                      fontSize: '0.95rem',
                      '&:hover': {
                        bgcolor: 'rgba(255, 255, 255, 0.15)',
                        transform: 'translateY(-1px)'
                      },
                      transition: 'all 0.3s ease',
                      minWidth: 'auto'
                    }}
                    onClick={() => navigate(link.path)}
                  >
                    {link.label}
                  </Button>
                ))}
              </Box>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <IconButton
                size="small"
                sx={{ 
                  color: 'white',
                  bgcolor: 'rgba(255, 255, 255, 0.1)',
                  '&:hover': {
                    bgcolor: 'rgba(255, 255, 255, 0.2)'
                  }
                }}
                onClick={() => setShowRibbon(!showRibbon)}
              >
                {showRibbon ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
              </IconButton>
            </Box>
          </Box>
        </Fade>
      </Collapse>
      
      {!showRibbon && (
        <Fade in={!showRibbon}>
          <IconButton
            size="small"
            sx={{ 
              color: 'white',
              position: 'absolute',
              top: 8,
              right: 8,
              bgcolor: 'rgba(255, 255, 255, 0.1)',
              '&:hover': {
                bgcolor: 'rgba(255, 255, 255, 0.2)'
              }
            }}
            onClick={() => setShowRibbon(true)}
          >
            <KeyboardArrowDownIcon />
          </IconButton>
        </Fade>
      )}
    </Paper>
  )
}

export default StickyRibbon