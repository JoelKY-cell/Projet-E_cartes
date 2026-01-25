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
  Alert,
  FormControlLabel,
  Radio,
  RadioGroup
} from '@mui/material'
import BusinessIcon from '@mui/icons-material/Business'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import { api } from '../../services/api'

const AuthEntreprise = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    nom: '',
    email: '',
    password: '',
    abonnement: 'basique'
  })
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const abonnements = [
    { 
      id: 'basique', 
      nom: 'Basique', 
      prix: '5,000 FCFA/mois',
      description: 'Idéal pour les petites entreprises',
      fonctionnalites: [
        'Jusqu\'à 100 cartes fidélité',
        'Scanner QR Code',
        'Statistiques de base',
        'Support par email'
      ]
    },
    { 
      id: 'pro', 
      nom: 'Pro', 
      prix: '15,000 FCFA/mois',
      description: 'Pour les entreprises en croissance',
      fonctionnalites: [
        'Jusqu\'à 500 cartes fidélité',
        'Scanner QR Code',
        'Statistiques avancées',
        'Partenariats avec influenceurs',
        'Support prioritaire'
      ]
    },
    { 
      id: 'entreprise', 
      nom: 'Entreprise', 
      prix: '30,000 FCFA/mois',
      description: 'Solution complète pour grandes entreprises',
      fonctionnalites: [
        'Cartes fidélité illimitées',
        'Scanner QR Code',
        'Statistiques complètes',
        'Partenariats illimités',
        'API personnalisée',
        'Support 24/7'
      ]
    }
  ]

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      let data

      if (isLogin) {
        data = await api.login(formData.email, formData.password)
        if (data?.user?.type !== 'entreprise') {
          setError('Aucune entreprise ne possède ces informations')
          setLoading(false)
          return
        }
      } else {
        data = await api.register({
          nom: formData.nom,
          email: formData.email,
          password: formData.password,
          abonnement: formData.abonnement,
          type: 'entreprise'
        })
      }

      if (data?.user) {
        onLogin(data.user)
        navigate('/entreprise/EntrepriseHome')
      }
    } catch (err) {
      setError(err.message || 'Erreur lors de la connexion')
    } finally {
      setLoading(false)
    }
  }

  const abonnementSelectionne = abonnements.find(a => a.id === formData.abonnement)

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#f0f2f5', p: 4 }}>
      <Paper elevation={24} sx={{ display: 'flex', maxWidth: !isLogin ? 1100 : 750, width: '100%', maxHeight: '85vh', borderRadius: 4, overflow: 'hidden', transition: 'max-width 0.3s ease' }}>
        <Box sx={{ 
          flex: 1, 
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
          p: 3,
          position: 'relative'
        }}>
          <Box sx={{ position: 'absolute', top: '10%', left: '10%', width: 80, height: 80, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.1)' }} />
          <Box sx={{ position: 'absolute', bottom: '15%', right: '15%', width: 120, height: 120, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.1)' }} />
          
          <Box sx={{ zIndex: 1, textAlign: 'center' }}>
            <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'white', mb: 1.5 }}>
              E-Cartes Entreprise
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
              <BusinessIcon sx={{ fontSize: 60, color: 'white', opacity: 0.8 }} />
            </Box>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)', mt: 2 }}>
              Fidélisez vos clients
            </Typography>
          </Box>
        </Box>

        <Box sx={{ flex: 1, p: 2.5, overflow: 'auto', maxHeight: '85vh' }}>
          <Box sx={{ textAlign: 'center', mb: 2 }}>
            <Box sx={{ bgcolor: '#059669', borderRadius: '50%', p: 1.2, display: 'inline-flex', mb: 1.5 }}>
              <BusinessIcon sx={{ fontSize: 28, color: 'white' }} />
            </Box>
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
              {isLogin ? 'Connexion Entreprise' : 'Inscription Entreprise'}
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
              <TextField
                fullWidth
                label="Nom de l'entreprise"
                margin="normal"
                value={formData.nom}
                onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                required
                size="small"
              />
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

            {!isLogin && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="subtitle2" mb={1}>Choisissez votre forfait</Typography>
                <RadioGroup
                  value={formData.abonnement}
                  onChange={(e) => setFormData({ ...formData, abonnement: e.target.value })}
                >
                  {abonnements.map(a => (
                    <Paper
                      key={a.id}
                      sx={{
                        p: 1.5,
                        mb: 1,
                        border: `2px solid ${formData.abonnement === a.id ? '#059669' : '#e5e7eb'}`
                      }}
                    >
                      <FormControlLabel
                        value={a.id}
                        control={<Radio />}
                        label={`${a.nom} – ${a.prix}`}
                      />
                    </Paper>
                  ))}
                </RadioGroup>
              </Box>
            )}

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={loading}
              sx={{ mt: 3, mb: 2, py: 1.5, bgcolor: '#059669', '&:hover': { bgcolor: '#047857' } }}
            >
              {loading ? 'Veuillez patienter...' : isLogin ? 'Se connecter' : "Créer mon compte"}
            </Button>

            </Box>

            <Typography align="center" sx={{ mt: 2 }}>
              <Link to="/" style={{ color: '#059669', fontSize: '0.875rem' }}>
                Retour à l'accueil
              </Link>
            </Typography>
          </Paper>
        </Box>

        {/* Section des détails du forfait (visible uniquement en mode inscription) */}
        {!isLogin && (
          <Box sx={{ 
            width: 350, 
            bgcolor: '#f9fafb', 
            p: 3, 
            overflow: 'auto',
            borderLeft: '1px solid #e5e7eb'
          }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', color: '#059669' }}>
              Votre forfait sélectionné
            </Typography>
            
            <Paper elevation={2} sx={{ p: 2.5, mb: 2, bgcolor: 'white', borderRadius: 2 }}>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', color: '#111827' }}>
                {abonnementSelectionne?.nom}
              </Typography>
              <Typography variant="h4" sx={{ color: '#059669', fontWeight: 'bold', mb: 1 }}>
                {abonnementSelectionne?.prix}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {abonnementSelectionne?.description}
              </Typography>
            </Paper>

            <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 'bold', mb: 1.5 }}>
              Fonctionnalités incluses :
            </Typography>
            <Box>
              {abonnementSelectionne?.fonctionnalites.map((fonc, index) => (
                <Box key={index} sx={{ display: 'flex', alignItems: 'flex-start', mb: 1.5 }}>
                  <CheckCircleIcon sx={{ fontSize: 20, color: '#059669', mr: 1, mt: 0.2 }} />
                  <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
                    {fonc}
                  </Typography>
                </Box>
              ))}
            </Box>

            <Paper elevation={1} sx={{ p: 2, mt: 3, bgcolor: '#ecfdf5', border: '1px solid #059669' }}>
              <Typography variant="caption" sx={{ display: 'block', color: '#065f46', fontWeight: 500 }}>
                💡 Vous pourrez changer de forfait à tout moment depuis votre espace entreprise.
              </Typography>
            </Paper>
          </Box>
        )}
      </Paper>
    </Box>
  )
}

export default AuthEntreprise
