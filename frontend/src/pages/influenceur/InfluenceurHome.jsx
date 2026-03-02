// src/pages/influenceur/InfluenceurHome.jsx
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Container,
  Typography,
  Box,
  Paper,
  Grid,
  Button,
  CircularProgress,
  Alert,
  Avatar,
  Fade,
  Grow
} from '@mui/material'
import GroupIcon from '@mui/icons-material/Group'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn'
import HandshakeIcon from '@mui/icons-material/Handshake'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import { api } from '../../services/api'

const InfluenceurHome = () => {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [stats, setStats] = useState({
    totalPartenariats: 0,
    partenariatsActifs: 0,
    revenusTotaux: 0
  })

  const actions = [
    {
      title: 'Mes partenariats',
      description: 'Gérez vos collaborations avec les entreprises et suivez vos campagnes actives',
      icon: HandshakeIcon,
      color: '#059669',
      gradient: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
      path: '/influenceur/partenariats',
      buttonText: 'Voir mes partenariats'
    },
    {
      title: 'Communauté',
      description: 'Gérez votre communauté d\'abonnés et interagissez avec votre audience',
      icon: GroupIcon,
      color: '#2563eb',
      gradient: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
      path: '/influenceur/communaute',
      buttonText: 'Gérer la communauté'
    },
    {
      title: 'Statistiques',
      description: 'Analysez vos performances et suivez l\'évolution de votre engagement',
      icon: TrendingUpIcon,
      color: '#dc2626',
      gradient: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
      path: '/influenceur/statistiques',
      buttonText: 'Voir les statistiques'
    },
    {
      title: 'Revenus',
      description: 'Suivez vos revenus, commissions et historique de paiements',
      icon: MonetizationOnIcon,
      color: '#9333ea',
      gradient: 'linear-gradient(135deg, #9333ea 0%, #7e22ce 100%)',
      path: '/influenceur/statistiques',
      buttonText: 'Voir mes revenus'
    }
  ]

  useEffect(() => {
    loadUserData()
  }, [])

  const loadUserData = async () => {
    try {
      setLoading(true)
      
      // Récupérer l'utilisateur depuis localStorage
      const storedUser = JSON.parse(localStorage.getItem('user') || 'null')
      
      if (!storedUser) {
        navigate('/auth/Login')
        return
      }
      
      // Vérifier que c'est bien un influenceur
      if (storedUser.type !== 'influenceur') {
        setError('Accès réservé aux influenceurs')
        navigate('/auth/Login')
        return
      }
      
      setUser(storedUser)
      
      // Récupérer les données du dashboard
      try {
        const dashboardData = await api.getDashboard()
        setStats({
          totalPartenariats: dashboardData.total_partenariats || 0,
          partenariatsActifs: dashboardData.partenariats_actifs || 0,
          revenusTotaux: dashboardData.revenus_totaux || 0
        })
      } catch (dashboardError) {
        console.warn('Erreur lors du chargement du dashboard:', dashboardError)
        // Continuer même si le dashboard échoue
      }
      
    } catch (err) {
      console.error('Erreur lors du chargement des données:', err)
      setError('Erreur lors du chargement des données. Veuillez rafraîchir la page.')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <CircularProgress />
      </Box>
    )
  }

  if (error) {
    return (
      <Container sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    )
  }

  // Vérifier que user existe avant de l'utiliser
  if (!user) {
    return (
      <Container sx={{ mt: 4 }}>
        <Alert severity="warning">
          Utilisateur non trouvé. Veuillez vous reconnecter.
          <Button onClick={() => navigate('/auth/Login')} sx={{ ml: 2 }}>
            Se connecter
          </Button>
        </Alert>
      </Container>
    )
  }

  return (
    <Box sx={{ bgcolor: '#f8fafc', minHeight: '100vh', pb: 6 }}>
      <Container maxWidth="lg">
        {/* En-tête moderne */}
        <Fade in timeout={800}>
          <Box sx={{ pt: 5, pb: 4 }}>
            <Typography variant="h3" sx={{ fontWeight: 700, color: '#111827', mb: 1 }}>
              Bonjour, {user.pseudo || user.prenom || 'Influenceur'} ! 👋
            </Typography>
            <Typography variant="body1" sx={{ color: '#6b7280', fontSize: '1.1rem' }}>
              Gérez vos partenariats et votre communauté
            </Typography>
          </Box>
        </Fade>

        {/* Statistiques épurées */}
        <Grid container spacing={3} sx={{ mb: 6 }}>
          {[
            { label: 'Partenariats', value: stats.totalPartenariats, icon: HandshakeIcon, color: '#059669', bg: '#ecfdf5' },
            { label: 'Partenariats actifs', value: stats.partenariatsActifs, icon: TrendingUpIcon, color: '#2563eb', bg: '#eff6ff' },
            { label: 'Revenus totaux', value: `${stats.revenusTotaux.toLocaleString()} FCFA`, icon: MonetizationOnIcon, color: '#9333ea', bg: '#faf5ff' }
          ].map((stat, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Grow in timeout={800 + index * 200}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    border: '1px solid #e5e7eb',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 12px 24px rgba(0,0,0,0.1)'
                    }
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar sx={{ bgcolor: stat.bg, width: 40, height: 40 }}>
                      <stat.icon sx={{ color: stat.color, fontSize: 20 }} />
                    </Avatar>
                  </Box>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: '#111827', mb: 0.5 }}>
                    {stat.value}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#6b7280' }}>
                    {stat.label}
                  </Typography>
                </Paper>
              </Grow>
            </Grid>
          ))}
        </Grid>

        {/* Actions rapides modernes */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" sx={{ fontWeight: 700, color: '#111827', mb: 3 }}>
            Actions rapides
          </Typography>
          <Grid container spacing={3}>
            {actions.map((action, index) => (
              <Grid item xs={12} md={6} key={index}>
                <Grow in timeout={1000 + index * 200}>
                  <Paper
                    elevation={0}
                    sx={{
                      borderRadius: 3,
                      overflow: 'hidden',
                      border: '1px solid #e5e7eb',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: '0 20px 40px rgba(0,0,0,0.12)'
                      }
                    }}
                  >
                    <Box sx={{ display: 'flex', height: '100%' }}>
                      {/* Image représentative avec icône */}
                      <Box
                        sx={{
                          width: 180,
                          background: action.gradient,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          position: 'relative',
                          overflow: 'hidden'
                        }}
                      >
                        <Box
                          sx={{
                            position: 'absolute',
                            width: 120,
                            height: 120,
                            borderRadius: '50%',
                            bgcolor: 'rgba(255,255,255,0.1)',
                            top: -30,
                            right: -30
                          }}
                        />
                        <action.icon sx={{ fontSize: 80, color: 'white', opacity: 0.9, zIndex: 1 }} />
                      </Box>

                      {/* Contenu */}
                      <Box sx={{ flex: 1, p: 3, display: 'flex', flexDirection: 'column' }}>
                        <Typography variant="h6" sx={{ fontWeight: 700, color: '#111827', mb: 1 }}>
                          {action.title}
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#6b7280', mb: 3, flex: 1 }}>
                          {action.description}
                        </Typography>
                        <Button
                          variant="contained"
                          endIcon={<ArrowForwardIcon />}
                          onClick={() => navigate(action.path)}
                          sx={{
                            bgcolor: action.color,
                            alignSelf: 'flex-start',
                            textTransform: 'none',
                            fontWeight: 600,
                            px: 3,
                            '&:hover': {
                              bgcolor: action.color,
                              filter: 'brightness(0.9)'
                            }
                          }}
                        >
                          {action.buttonText}
                        </Button>
                      </Box>
                    </Box>
                  </Paper>
                </Grow>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Container>
    </Box>
  )
}

export default InfluenceurHome