// src/pages/auth/Login.jsx
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  Grid,
  Divider
} from '@mui/material'
import PersonIcon from '@mui/icons-material/Person'
import BusinessIcon from '@mui/icons-material/Business'
import GroupIcon from '@mui/icons-material/Group'
import { api } from '../../services/api'

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      console.log('Tentative de connexion avec:', formData.email)
      const data = await api.login(formData.email, formData.password)
      
      console.log('Réponse API:', data)
      
      // Vérifier que l'utilisateur a bien été sauvegardé
      const user = JSON.parse(localStorage.getItem('user') || '{}')
      console.log('User dans localStorage:', user)
      
      if (user && user.type) {
        console.log('Type d\'utilisateur:', user.type)
        
        // Redirection selon le type d'utilisateur
        switch (user.type) {
          case 'entreprise':
            console.log('Redirection vers /entreprise/EntrepriseHome')
            navigate('/entreprise/EntrepriseHome')
            break
          case 'influenceur':
            console.log('Redirection vers /influenceur/InfluenceurHome')
            navigate('/influenceur/InfluenceurHome')
            break
          case 'client':
            console.log('Redirection vers /client/ClientHome')
            navigate('/client/ClientHome')
            break
          default:
            console.log('Type inconnu, redirection vers /')
            navigate('/')
        }
      } else {
        setError('Erreur lors de la récupération du profil utilisateur')
        console.error('User type non trouvé:', user)
      }
    } catch (err) {
      console.error('Erreur de connexion:', err)
      setError(err.message || 'Erreur de connexion. Vérifiez vos identifiants.')
    } finally {
      setLoading(false)
    }
  }

  const handleQuickLogin = (type) => {
    // Pré-remplir avec des identifiants de test si en développement
    if (process.env.NODE_ENV === 'development') {
      switch (type) {
        case 'client':
          setFormData({
            email: 'client@test.com',
            password: 'test123'
          })
          break
        case 'entreprise':
          setFormData({
            email: 'entreprise@test.com',
            password: 'test123'
          })
          break
        case 'influenceur':
          setFormData({
            email: 'influenceur@test.com',
            password: 'test123'
          })
          break
      }
    }
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#f0f2f5', p: 4 }}>
      <Paper elevation={24} sx={{ display: 'flex', maxWidth: 650, width: '100%', maxHeight: '70vh', borderRadius: 4, overflow: 'hidden' }}>
        {/* Image à gauche */}
        <Box sx={{ 
          flex: 1, 
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          p: 3,
          position: 'relative'
        }}>
          <Box sx={{ position: 'absolute', top: '10%', left: '10%', width: 80, height: 80, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.1)' }} />
          <Box sx={{ position: 'absolute', bottom: '15%', right: '15%', width: 120, height: 120, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.1)' }} />
          
          <Box sx={{ zIndex: 1, textAlign: 'center' }}>
            <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'white', mb: 1.5 }}>
              E-Cartes
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)', mb: 2 }}>
              Bienvenue
            </Typography>
            <Box sx={{ 
              width: 120, 
              height: 120, 
              bgcolor: 'rgba(255,255,255,0.2)', 
              borderRadius: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto'
            }}>
              <PersonIcon sx={{ fontSize: 60, color: 'white', opacity: 0.8 }} />
            </Box>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)', mt: 2 }}>
              Connectez-vous pour gérer vos cartes de fidélité
            </Typography>
          </Box>
        </Box>

        {/* Formulaire à droite */}
        <Box sx={{ flex: 1, p: 2.5 }}>
          <Box sx={{ textAlign: 'center', mb: 2 }}>
            <Box sx={{ bgcolor: '#667eea', borderRadius: '50%', p: 1.2, display: 'inline-flex', mb: 1.5 }}>
              <PersonIcon sx={{ fontSize: 28, color: 'white' }} />
            </Box>
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
              Connexion
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Accédez à votre compte
            </Typography>
          </Box>

          <Paper elevation={3} sx={{ p: 2, borderRadius: 3 }}>
            {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

            <Box component="form" onSubmit={handleSubmit}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                sx={{ mb: 2 }}
                size="small"
              />
              <TextField
                fullWidth
                label="Mot de passe"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                sx={{ mb: 2 }}
                size="small"
              />

              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={loading}
                sx={{ py: 1.2, bgcolor: '#667eea', '&:hover': { bgcolor: '#5568d3' } }}
              >
                {loading ? 'Connexion...' : 'Se connecter'}
              </Button>
            </Box>

            <Box sx={{ mt: 2, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                Pas de compte ?{' '}
                <Link to="/auth/Register" style={{ textDecoration: 'none', color: '#667eea', fontWeight: 'bold' }}>
                  S'inscrire
                </Link>
              </Typography>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Grid container spacing={1}>
              <Grid item xs={4}>
                <Button fullWidth size="small" variant="outlined" onClick={() => navigate('/auth/Register?type=client')} startIcon={<PersonIcon />} sx={{ textTransform: 'none' }}>Client</Button>
              </Grid>
              <Grid item xs={4}>
                <Button fullWidth size="small" variant="outlined" onClick={() => navigate('/auth/Register?type=entreprise')} startIcon={<BusinessIcon />} sx={{ textTransform: 'none' }}>Entreprise</Button>
              </Grid>
              <Grid item xs={4}>
                <Button fullWidth size="small" variant="outlined" onClick={() => navigate('/auth/Register?type=influenceur')} startIcon={<GroupIcon />} sx={{ textTransform: 'none' }}>Influenceur</Button>
              </Grid>
            </Grid>
          </Paper>
        </Box>
      </Paper>
    </Box>
  )
}

export default Login