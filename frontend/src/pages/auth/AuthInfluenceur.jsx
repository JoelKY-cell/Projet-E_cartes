import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Tabs,
  Tab,
  Alert
} from '@mui/material'
import GroupIcon from '@mui/icons-material/Group'
import { api } from '../../services/api'

const AuthInfluenceur = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    nom: '',
    prenom: '',
    telephone: '',
    pseudo: '',
    plateforme: 'instagram',
    abonnes: 0,
    lien_profil: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      let data

      if (isLogin) {
        data = await api.login(formData.email, formData.password)
        if (data?.user?.type !== 'influenceur') {
          setError('Aucun influenceur ne possède ces informations')
          setLoading(false)
          return
        }
      } else {
        data = await api.registerInfluenceur({
          email: formData.email,
          password: formData.password,
          nom: formData.nom,
          prenom: formData.prenom,
          telephone: formData.telephone,
          pseudo: formData.pseudo,
          plateforme: formData.plateforme,
          abonnes: formData.abonnes,
          lien_profil: formData.lien_profil
        })
      }

      if (data?.user) {
        onLogin(data.user)
        navigate('/influenceur/InfluenceurHome')
      }
    } catch (err) {
      setError(err.message || 'Une erreur est survenue')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#f0f2f5', p: 4 }}>
      <Paper elevation={24} sx={{ display: 'flex', maxWidth: !isLogin ? 1100 : 750, width: '100%', maxHeight: '85vh', borderRadius: 4, overflow: 'hidden', transition: 'max-width 0.3s ease' }}>
        <Box sx={{ 
          flex: 1, 
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          background: 'linear-gradient(135deg, #4F46E5 0%, #4338CA 100%)',
          p: 3,
          position: 'relative'
        }}>
          <Box sx={{ position: 'absolute', top: '10%', left: '10%', width: 80, height: 80, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.1)' }} />
          <Box sx={{ position: 'absolute', bottom: '15%', right: '15%', width: 120, height: 120, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.1)' }} />
          
          <Box sx={{ zIndex: 1, textAlign: 'center' }}>
            <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'white', mb: 1.5 }}>
              E-Cartes Influenceur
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
              <GroupIcon sx={{ fontSize: 60, color: 'white', opacity: 0.8 }} />
            </Box>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)', mt: 2 }}>
              Monétisez votre influence
            </Typography>
          </Box>
        </Box>

        <Box sx={{ flex: 1, p: 2.5, overflow: 'auto', maxHeight: '85vh' }}>
          <Box sx={{ textAlign: 'center', mb: 2 }}>
            <Box sx={{ bgcolor: '#4F46E5', borderRadius: '50%', p: 1.2, display: 'inline-flex', mb: 1.5 }}>
              <GroupIcon sx={{ fontSize: 28, color: 'white' }} />
            </Box>
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
              {isLogin ? 'Connexion Influenceur' : 'Inscription Influenceur'}
            </Typography>
          </Box>

          <Paper elevation={3} sx={{ p: 2, borderRadius: 3 }}>
            <Tabs value={isLogin ? 0 : 1} onChange={(e, v) => setIsLogin(v === 0)} centered sx={{ mb: 2 }}>
            <Tab label="Connexion" />
            <Tab label="Inscription" />
          </Tabs>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <Box component="form" onSubmit={handleSubmit}>
            {!isLogin && (
              <>
                <TextField
                  fullWidth
                  label="Nom"
                  margin="normal"
                  value={formData.nom}
                  onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                  required
                  size="small"
                />
                <TextField
                  fullWidth
                  label="Prénom"
                  margin="normal"
                  value={formData.prenom}
                  onChange={(e) => setFormData({ ...formData, prenom: e.target.value })}
                  required
                  size="small"
                />
                <TextField
                  fullWidth
                  label="Téléphone"
                  margin="normal"
                  value={formData.telephone}
                  onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                  size="small"
                />
                <TextField
                  fullWidth
                  label="Pseudo"
                  margin="normal"
                  value={formData.pseudo}
                  onChange={(e) => setFormData({ ...formData, pseudo: e.target.value })}
                  required
                  size="small"
                />
                <TextField
                  fullWidth
                  label="Nombre d'abonnés"
                  type="number"
                  margin="normal"
                  value={formData.abonnes}
                  onChange={(e) => setFormData({ ...formData, abonnes: parseInt(e.target.value) || 0 })}
                  size="small"
                />
                <TextField
                  fullWidth
                  label="Lien du profil"
                  margin="normal"
                  value={formData.lien_profil}
                  onChange={(e) => setFormData({ ...formData, lien_profil: e.target.value })}
                  size="small"
                />
              </>
            )}

            <TextField
              fullWidth
              label="Email"
              type="email"
              margin="normal"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              size="small"
            />
            <TextField
              fullWidth
              label="Mot de passe"
              type="password"
              margin="normal"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              size="small"
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={loading}
              sx={{ mt: 3, mb: 2, py: 1.5, bgcolor: '#4F46E5', '&:hover': { bgcolor: '#4338CA' } }}
            >
              {loading ? 'Veuillez patienter...' : isLogin ? 'Se connecter' : "S'inscrire"}
            </Button>

            </Box>

            <Typography align="center" sx={{ mt: 2 }}>
              <Link to="/" style={{ color: '#4F46E5', fontSize: '0.875rem' }}>
                Retour à l'accueil
              </Link>
            </Typography>
          </Paper>
        </Box>
      </Paper>
    </Box>
  )
}

export default AuthInfluenceur
