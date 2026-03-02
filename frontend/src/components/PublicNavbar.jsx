import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppBar, Toolbar, IconButton, Menu, MenuItem, Box, Typography, Button, Container } from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'

const PublicNavbar = () => {
  const [anchorEl, setAnchorEl] = useState(null)
  const navigate = useNavigate()

  const menuItems = [
    { label: 'Accueil', path: '/' },
    { label: 'Client', path: '/auth/client' },
    { label: 'Entreprise', path: '/auth/entreprise' },
    { label: 'Influenceur', path: '/auth/influenceur' }
  ]

  return (
    <AppBar position="sticky" elevation={0}>
      <Container maxWidth="lg">
        <Toolbar sx={{ px: { xs: 0.5, md: 1 }, gap: 1 }}>
          <IconButton
            size="large"
            edge="start"
            color="inherit"
            aria-label="menu"
            sx={{ display: { md: 'none' } }}
            onClick={(event) => setAnchorEl(event.currentTarget)}
          >
            <MenuIcon />
          </IconButton>

          <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
            {menuItems.map((item) => (
              <MenuItem
                key={item.path}
                onClick={() => {
                  navigate(item.path)
                  setAnchorEl(null)
                }}
              >
                {item.label}
              </MenuItem>
            ))}
          </Menu>

          <Typography
            variant="h6"
            sx={{ fontWeight: 800, letterSpacing: '-0.03em', cursor: 'pointer' }}
            onClick={() => navigate('/')}
          >
            E_CARTES
          </Typography>

          <Box sx={{ ml: 'auto', display: { xs: 'none', md: 'flex' }, gap: 1 }}>
            {menuItems.slice(1).map((item) => (
              <Button
                key={item.path}
                onClick={() => navigate(item.path)}
                color="inherit"
                sx={{
                  borderRadius: 999,
                  px: 2,
                  fontWeight: 700,
                  '&:hover': { bgcolor: 'rgba(15, 118, 110, 0.08)' }
                }}
              >
                {item.label}
              </Button>
            ))}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  )
}

export default PublicNavbar
