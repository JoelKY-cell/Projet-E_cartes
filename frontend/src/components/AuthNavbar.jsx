import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Box, Avatar, Typography, IconButton, alpha, useMediaQuery, useTheme, Drawer, List, ListItem, ListItemButton, ListItemText } from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import LogoutIcon from '@mui/icons-material/Logout'
import HomeIcon from '@mui/icons-material/Home'
import PeopleIcon from '@mui/icons-material/People'
import HandshakeIcon from '@mui/icons-material/Handshake'
import BarChartIcon from '@mui/icons-material/BarChart'
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner'
import CreditCardIcon from '@mui/icons-material/CreditCard'
import SubscriptionsIcon from '@mui/icons-material/Subscriptions'
import HistoryIcon from '@mui/icons-material/History'
import BusinessIcon from '@mui/icons-material/Business'
import PersonIcon from '@mui/icons-material/Person'
import AccountCircleIcon from '@mui/icons-material/AccountCircle'

const DRAWER_WIDTH = 180

const AuthNavbar = ({ user, onLogout }) => {
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))

  const getNavLinks = () => {
    switch (user.type) {
      case 'influenceur':
        return [
          { label: 'Accueil', path: '/influenceur/home', icon: <HomeIcon /> },
          { label: 'Communauté', path: '/influenceur/communaute', icon: <PeopleIcon /> },
          { label: 'Partenariats', path: '/influenceur/partenariats', icon: <HandshakeIcon /> },
          { label: 'Statistiques', path: '/influenceur/statistiques', icon: <BarChartIcon /> },
          
        ]
      case 'entreprise':
        return [
          { label: 'Accueil', path: '/entreprise/home', icon: <HomeIcon /> },
          { label: 'Scanner une carte', path: '/entreprise/scanner', icon: <QrCodeScannerIcon /> },
          { label: 'Partenariats', path: '/entreprise/partenariats', icon: <HandshakeIcon /> },
          { label: 'Cartes', path: '/entreprise/cartes', icon: <CreditCardIcon /> },
          { label: 'Abonnements', path: '/entreprise/abonnements', icon: <SubscriptionsIcon /> },
          { label: 'Statistiques', path: '/entreprise/statistiques', icon: <BarChartIcon /> },
          
        ]
      case 'client':
        return [
          { label: 'Accueil', path: '/client/home', icon: <HomeIcon /> },
          { label: 'Mes Cartes', path: '/client/mes-cartes', icon: <CreditCardIcon /> },
          { label: 'Cartes Entreprises', path: '/client/cartes-entreprises', icon: <BusinessIcon /> },
          { label: 'Cartes Influenceurs', path: '/client/cartes-influenceurs', icon: <PersonIcon /> },
          { label: 'Historique', path: '/client/historique', icon: <HistoryIcon /> },
          
        ]
      default:
        return []
    }
  }

  const getColor = () => {
    return user?.type === 'influenceur' ? '#4F46E5' : 
           user?.type === 'entreprise' ? '#059669' : 
           user?.type === 'client' ? '#DC2626' : '#2D3748'
  }

  const drawerContent = (
    <Box sx={{ 
      height: '100%', 
      display: 'flex', 
      flexDirection: 'column',
      background: `linear-gradient(180deg, ${getColor()} 0%, ${alpha(getColor(), 0.9)} 100%)`,
      color: 'white'
    }}>
      {/* Header */}
      <Box sx={{ p: 1.5, textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <Avatar 
          sx={{ 
            width: 40, 
            height: 40, 
            mx: 'auto',
            mb: 0.5,
            bgcolor: 'rgba(255, 255, 255, 0.2)',
            border: '2px solid rgba(255, 255, 255, 0.3)',
            fontSize: '1rem',
            fontWeight: 600
          }}
        >
          {user.prenom ? user.prenom[0] : user.email[0]}
        </Avatar>
        <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.8rem' }}>
          {user.prenom || user.nom || 'Utilisateur'}
        </Typography>
      </Box>

      {/* Navigation */}
      <List sx={{ flex: 1, py: 1, px: 0.5 }}>
        {getNavLinks().map((link) => (
          <ListItem key={link.path} disablePadding>
            <ListItemButton
              onClick={() => {
                navigate(link.path)
                if (isMobile) setMobileOpen(false)
              }}
              sx={{
                borderRadius: 1,
                bgcolor: location.pathname === link.path ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
                '&:hover': {
                  bgcolor: location.pathname === link.path ? 'rgba(255, 255, 255, 0.25)' : 'rgba(255, 255, 255, 0.1)'
                },
                py: 0.75,
                px: 1.5,
                mb: 0.5,
                minHeight: 0
              }}
            >
              <Box sx={{ mr: 1, display: 'flex', alignItems: 'center', fontSize: '1.1rem' }}>
                {link.icon}
              </Box>
              <ListItemText 
                primary={link.label}
                primaryTypographyProps={{
                  fontWeight: location.pathname === link.path ? 600 : 400,
                  fontSize: '0.8rem'
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      {/* Logout */}
      <Box sx={{ p: 1, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <ListItemButton
          onClick={() => {
            onLogout()
            navigate('/')
          }}
          sx={{
            borderRadius: 1,
            bgcolor: 'rgba(255, 255, 255, 0.1)',
            '&:hover': {
              bgcolor: 'rgba(255, 255, 255, 0.2)'
            },
            py: 0.75,
            px: 1.5,
            minHeight: 0
          }}
        >
          <Box sx={{ mr: 1, display: 'flex', alignItems: 'center', fontSize: '1.1rem' }}>
            <LogoutIcon />
          </Box>
          <ListItemText 
            primary="Déconnexion"
            primaryTypographyProps={{
              fontWeight: 600,
              fontSize: '0.8rem'
            }}
          />
        </ListItemButton>
      </Box>
    </Box>
  )

  return (
    <Box sx={{ display: 'flex' }}>
      {/* Mobile: Hamburger + Drawer */}
      {isMobile && (
        <>
          <Box sx={{ 
            position: 'fixed', 
            top: 0, 
            left: 0, 
            right: 0, 
            zIndex: 1100,
            bgcolor: getColor(),
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: 2
          }}>
            <IconButton
              onClick={() => setMobileOpen(true)}
              sx={{ color: 'white' }}
            >
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              E_CARTES
            </Typography>
            <Box sx={{ width: 40 }} />
          </Box>
          <Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={() => setMobileOpen(false)}
            sx={{
              '& .MuiDrawer-paper': {
                width: DRAWER_WIDTH,
                boxSizing: 'border-box'
              }
            }}
          >
            {drawerContent}
          </Drawer>
        </>
      )}

      {/* Desktop: Permanent Drawer */}
      {!isMobile && (
        <Drawer
          variant="permanent"
          sx={{
            width: DRAWER_WIDTH,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: DRAWER_WIDTH,
              boxSizing: 'border-box',
              border: 'none'
            }
          }}
        >
          {drawerContent}
        </Drawer>
      )}
    </Box>
  )
}

export default AuthNavbar
