// src/pages/auth/Register.jsx
import { useState, useEffect } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  Tabs,
  Tab,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Grid
} from '@mui/material'
import PersonIcon from '@mui/icons-material/Person'
import BusinessIcon from '@mui/icons-material/Business'
import GroupIcon from '@mui/icons-material/Group'
import { api } from '../../services/api'

const Register = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [activeTab, setActiveTab] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  
  // Récupérer le type d'inscription depuis l'URL
  const queryParams = new URLSearchParams(location.search)
  const initialType = queryParams.get('type') || 'client'
  
  const [userType, setUserType] = useState(initialType)
  const [formData, setFormData] = useState({
    // Champs communs
    email: '',
    password: '',
    password2: '',
    nom: '',
    prenom: '',
    telephone: '',
    
    // Champs entreprise
    secteur: '',
    adresse: '',
    ville: '',
    
    // Champs influenceur
    pseudo: '',
    plateforme: 'instagram',
    abonnes: '',
    lien_profil: ''
  })

  useEffect(() => {
    // Définir l'onglet actif selon le type
    const tabIndex = userType === 'client' ? 0 : userType === 'entreprise' ? 1 : 2
    setActiveTab(tabIndex)
  }, [userType])

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue)
    const types = ['client', 'entreprise', 'influenceur']
    setUserType(types[newValue])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      // Validation
      if (!formData.email || !formData.password || !formData.nom || !formData.prenom) {
        throw new Error('Veuillez remplir tous les champs obligatoires')
      }
      if (formData.password !== formData.password2) {
        throw new Error('Les mots de passe ne correspondent pas')
      }
      if (formData.password.length < 6) {
        throw new Error('Le mot de passe doit contenir au moins 6 caractères')
      }

      let response
      const cleanData = { ...formData }

      if (userType === 'client') {
        response = await api.registerClient(cleanData)
      } else if (userType === 'influenceur') {
        if (!cleanData.pseudo) {
          throw new Error('Le pseudo est requis pour les influenceurs')
        }
        response = await api.registerInfluenceur(cleanData)
      } else {
        // Entreprise
        if (!cleanData.secteur || !cleanData.ville) {
          throw new Error('Veuillez remplir tous les champs obligatoires pour l\'entreprise')
        }
        response = await api.register({
          ...cleanData,
          type: 'entreprise'
        })
      }

      console.log('Inscription réussie:', response)
      setSuccess('Inscription réussie ! Redirection vers la page de connexion...')
      
      // Rediriger vers la page de connexion après 2 secondes
      setTimeout(() => {
        navigate('/auth/Login')
      }, 2000)

    } catch (err) {
      console.error('Erreur d\'inscription:', err)
      setError(err.message || 'Erreur lors de l\'inscription')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value
    })
  }

  const getIcon = () => {
    if (userType === 'client') return <PersonIcon sx={{ fontSize: 60, color: 'white', opacity: 0.8 }} />
    if (userType === 'entreprise') return <BusinessIcon sx={{ fontSize: 60, color: 'white', opacity: 0.8 }} />
    return <GroupIcon sx={{ fontSize: 60, color: 'white', opacity: 0.8 }} />
  }

  const getGradient = () => {
    if (userType === 'client') return 'linear-gradient(135deg, #DC2626 0%, #B91C1C 100%)'
    if (userType === 'entreprise') return 'linear-gradient(135deg, #059669 0%, #047857 100%)'
    return 'linear-gradient(135deg, #4F46E5 0%, #4338CA 100%)'
  }

  const getColor = () => {
    if (userType === 'client') return '#DC2626'
    if (userType === 'entreprise') return '#059669'
    return '#4F46E5'
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#f0f2f5', p: 4 }}>
      <Paper elevation={24} sx={{ display: 'flex', maxWidth: 700, width: '100%', maxHeight: '80vh', borderRadius: 4, overflow: 'hidden' }}>
        <Box sx={{ 
          flex: 1, 
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          background: getGradient(),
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
              Rejoignez-nous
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
              {getIcon()}
            </Box>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)', mt: 2 }}>
              Créez votre compte facilement
            </Typography>
          </Box>
        </Box>

        <Box sx={{ flex: 1, p: 2.5, overflow: 'auto', maxHeight: '80vh' }}>
          <Box sx={{ textAlign: 'center', mb: 2 }}>
            <Box sx={{ bgcolor: getColor(), borderRadius: '50%', p: 1.2, display: 'inline-flex', mb: 1.5 }}>
              {userType === 'client' ? <PersonIcon sx={{ fontSize: 28, color: 'white' }} /> :
               userType === 'entreprise' ? <BusinessIcon sx={{ fontSize: 28, color: 'white' }} /> :
               <GroupIcon sx={{ fontSize: 28, color: 'white' }} />}
            </Box>
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
              Inscription
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Compte {userType === 'entreprise' ? 'entreprise' : userType === 'influenceur' ? 'influenceur' : 'client'}
            </Typography>
          </Box>

          <Paper elevation={3} sx={{ p: 2, borderRadius: 3 }}>
            <Tabs value={activeTab} onChange={handleTabChange} centered sx={{ mb: 2 }}>
          <Tab icon={<PersonIcon />} label="Client" />
          <Tab icon={<BusinessIcon />} label="Entreprise" />
          <Tab icon={<GroupIcon />} label="Influenceur" />
        </Tabs>

        {error && (
          <Alert 
            severity="error" 
            sx={{ mb: 3 }}
            onClose={() => setError('')}
          >
            {error}
          </Alert>
        )}

        {success && (
          <Alert 
            severity="success" 
            sx={{ mb: 3 }}
          >
            {success}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          {/* Champs communs */}
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Prénom *"
                name="prenom"
                value={formData.prenom}
                onChange={handleChange}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Nom *"
                name="nom"
                value={formData.nom}
                onChange={handleChange}
                required
              />
            </Grid>
          </Grid>

          <TextField
            fullWidth
            label="Email *"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            sx={{ mt: 2, mb: 2 }}
          />

          <TextField
            fullWidth
            label="Téléphone"
            name="telephone"
            value={formData.telephone}
            onChange={handleChange}
            sx={{ mb: 2 }}
          />

          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Mot de passe *"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Confirmer le mot de passe *"
                type="password"
                name="password2"
                value={formData.password2}
                onChange={handleChange}
                required
              />
            </Grid>
          </Grid>

          {/* Champs spécifiques selon le type */}
          {userType === 'entreprise' && (
            <>
              <TextField
                fullWidth
                label="Secteur d'activité *"
                name="secteur"
                value={formData.secteur}
                onChange={handleChange}
                required
                sx={{ mt: 2, mb: 2 }}
              />

              <TextField
                fullWidth
                label="Adresse"
                name="adresse"
                value={formData.adresse}
                onChange={handleChange}
                sx={{ mb: 2 }}
              />

              <TextField
                fullWidth
                label="Ville *"
                name="ville"
                value={formData.ville}
                onChange={handleChange}
                required
              />
            </>
          )}

          {userType === 'influenceur' && (
            <>
              <TextField
                fullWidth
                label="Pseudo *"
                name="pseudo"
                value={formData.pseudo}
                onChange={handleChange}
                required
                sx={{ mt: 2, mb: 2 }}
              />

              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Plateforme principale *</InputLabel>
                <Select
                  name="plateforme"
                  value={formData.plateforme}
                  onChange={handleChange}
                  label="Plateforme principale *"
                >
                  <MenuItem value="instagram">Instagram</MenuItem>
                  <MenuItem value="tiktok">TikTok</MenuItem>
                  <MenuItem value="youtube">YouTube</MenuItem>
                  <MenuItem value="facebook">Facebook</MenuItem>
                </Select>
              </FormControl>

              <TextField
                fullWidth
                label="Nombre d'abonnés"
                type="number"
                name="abonnes"
                value={formData.abonnes}
                onChange={handleChange}
                sx={{ mb: 2 }}
              />

              <TextField
                fullWidth
                label="Lien du profil"
                name="lien_profil"
                value={formData.lien_profil}
                onChange={handleChange}
              />
            </>
          )}

              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={loading}
                sx={{ mt: 2, py: 1.2, bgcolor: getColor(), '&:hover': { opacity: 0.9 } }}
              >
            {loading ? 'Inscription en cours...' : 'S\'inscrire'}
          </Button>
            </Box>

            <Box sx={{ mt: 2, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                Déjà un compte ?{' '}
                <Link to="/auth/Login" style={{ textDecoration: 'none', color: getColor(), fontWeight: 'bold' }}>
                  Se connecter
                </Link>
              </Typography>
            </Box>
          </Paper>
        </Box>
      </Paper>
    </Box>
  )
}

export default Register