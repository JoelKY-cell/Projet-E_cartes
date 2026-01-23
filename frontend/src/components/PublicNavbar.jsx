import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AppBar, Toolbar, IconButton, Menu, MenuItem, Box, Typography, Button } from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import HomeIcon from '@mui/icons-material/Home'
import LoginIcon from '@mui/icons-material/Login'
import PersonAddIcon from '@mui/icons-material/PersonAdd'

const PublicNavbar = () => {
  const [anchorEl, setAnchorEl] = useState(null)
  const navigate = useNavigate()

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  const menuItems = [
    { label: 'Accueil', path: '/' },
    { label: 'Client', path: '/auth/client' },
    { label: 'Entreprise', path: '/auth/entreprise' },
    { label: 'Influenceur', path: '/auth/influenceur' }
  ]

  return (
    <AppBar position="static" sx={{ bgcolor: '#2D3748' }}>
      <Toolbar>
        <IconButton
          size="large"
          edge="start"
          color="inherit"
          aria-label="menu"
          sx={{ mr: 2 }}
          onClick={handleMenu}
        >
          <MenuIcon />
        </IconButton>
        
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleClose}
        >
          {menuItems.map((item) => (
            <MenuItem
              key={item.path}
              onClick={() => {
                navigate(item.path)
                handleClose()
              }}
            >
              {item.label}
            </MenuItem>
          ))}
        </Menu>

        <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
          <HomeIcon sx={{ mr: 1 }} />
          <Typography variant="h6" component={Link} to="/" sx={{ color: 'white', textDecoration: 'none' }}>
            E_CARTES
          </Typography>
        </Box>
      </Toolbar>
    </AppBar>
  )
}

export default PublicNavbar
