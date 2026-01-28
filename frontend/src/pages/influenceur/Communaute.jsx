import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Container,
  Typography,
  Box,
  Paper,
  Grid,
  Card,
  CardContent,
  Chip,
  Avatar,
  Button,
  LinearProgress,
  Fade,
  IconButton,
  CircularProgress
} from '@mui/material'
import PeopleIcon from '@mui/icons-material/People'
import QrCodeIcon from '@mui/icons-material/QrCode'
import ShareIcon from '@mui/icons-material/Share'
import AddIcon from '@mui/icons-material/Add'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import { keyframes } from '@emotion/react'
import api from '../../services/api'

const floatAnimation = keyframes`
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-5px);
  }
`

const Communaute = ({ user }) => {
  const navigate = useNavigate()
  const [cartes, setCartes] = useState([])
  const [loading, setLoading] = useState(true)
  const [topFollowers, setTopFollowers] = useState([])
  const [stats, setStats] = useState({
    engagement: '0%',
    cartesActives: 0,
    scansTotal: 0
  })

  useEffect(() => {
    fetchStatistiques()
    fetchCartes()
    fetchTopClients()
  }, [])

  const fetchStatistiques = async () => {
    try {
      const data = await api.getStatistiquesInfluenceur()
      console.log('Statistiques influenceur:', data)
      setStats({
        engagement: data.tauxConversion || '0%',
        cartesActives: data.cartes?.length || 0,
        scansTotal: data.totalScans || 0
      })
    } catch (err) {
      console.error('Erreur lors du chargement des statistiques:', err)
    }
  }

  const fetchCartes = async () => {
    try {
      setLoading(true)
      const data = await api.getCartesInfluenceurs()
      console.log('Cartes influenceur reçues:', data)
      const cartesArray = data?.results ? data.results : (Array.isArray(data) ? data : [])
      setCartes(cartesArray)
    } catch (err) {
      console.error('Erreur lors du chargement des cartes:', err)
      setCartes([])
    } finally {
      setLoading(false)
    }
  }

  const fetchTopClients = async () => {
    try {
      const data = await api.getTopClientsInfluenceur()
      console.log('Top clients reçus:', data)
      setTopFollowers(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Erreur lors du chargement des top clients:', err)
      setTopFollowers([])
    }
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#ebf0f6', pt: 2 }}>
        <Container maxWidth="lg">
          <Fade in timeout={1000}>
            <Box sx={{ position: 'relative', zIndex: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
                <PeopleIcon sx={{ fontSize: 60, mr: 3, animation: `${floatAnimation} 3s ease-in-out infinite` }} />
                <Box>
                  <Typography variant="h2" sx={{ fontWeight: 700, mb: 1 }}>
                    Ma Communauté
                  </Typography>
                  <Typography variant="h6" sx={{ opacity: 0.9 }}>
                    Gérez et engagez votre audience
                  </Typography>
                </Box>
              </Box>

              <Typography variant="h5" sx={{ mb: 6, maxWidth: 800, opacity: 0.9, lineHeight: 1.8 }}>
                Gérez vos cartes communautaires issues de vos partenariats. 
                Découvrez comment vos clients interagissent avec vos cartes et maximisez votre impact.
              </Typography>

              {/* Stats Cards */}
              <Grid container spacing={3} sx={{ mb: 6 }}>
                {[
                  { label: "Taux de conversion", value: `${stats.engagement}%`, change: '', color: '#059669' },
                  { label: 'Cartes actives', value: stats.cartesActives, change: '', color: '#DC2626' },
                  { label: 'Scans totaux', value: stats.scansTotal, change: '', color: '#7C3AED' }
                ].map((stat, index) => (
                  <Grid item xs={12} md={4} key={index}>
                    <Paper
                      sx={{
                        p: 3,
                        bgcolor: 'rgba(255, 255, 255, 0.1)',
                        backdropFilter: 'blur(10px)',
                        borderRadius: 3,
                        border: '1px solid rgba(255, 255, 255, 0.2)'
                      }}
                    >
                      <Typography variant="h3" sx={{ fontWeight: 700, mb: 1, color: stat.color }}>
                        {stat.value}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.8, mb: 1 }}>
                        {stat.label}
                      </Typography>
                      {stat.change && (
                        <Chip
                          label={stat.change}
                          size="small"
                          sx={{
                            bgcolor: 'rgba(255, 255, 255, 0.2)',
                            color: 'white',
                            fontWeight: 600
                          }}
                        />
                      )}
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </Box>
          </Fade>
        </Container>
      

      {/* Main Content */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Grid container spacing={8}>
          {/* Profil Section */}
          <Grid item xs={12}>
            <Fade in timeout={800}>
              <Paper
                sx={{
                  p: 6,
                  borderRadius: 4,
                  bgcolor: 'white',
                  border: '1px solid rgba(0, 0, 0, 0.05)',
                  boxShadow: '0 20px 40px rgba(0, 0, 0, 0.05)'
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 6 }}>
                  <Avatar
                    sx={{
                      width: 120,
                      height: 120,
                      mr: 4,
                      border: '4px solid #4F46E5',
                      bgcolor: '#4F46E5'
                    }}
                  >
                    <Typography variant="h3">
                      {user?.prenom ? user.prenom[0] : user?.email ? user.email[0] : 'U'}
                    </Typography>
                  </Avatar>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
                      {user?.prenom || ''} {user?.nom || ''}
                    </Typography>
                    <Typography variant="h6" sx={{ color: '#64748b', mb: 3 }}>
                      Influenceur {user?.genre === 'homme' ? 'spécialisé' : 'spécialisée'} dans la mode et les technologies
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 2 }}>
                      <Button
                        variant="contained"
                        startIcon={<ShareIcon />}
                        sx={{
                          bgcolor: '#4F46E5',
                          borderRadius: '50px',
                          px: 4,
                          '&:hover': {
                            bgcolor: '#4338CA',
                            transform: 'translateY(-2px)'
                          },
                          transition: 'all 0.3s ease'
                        }}
                      >
                        Partager mon profil
                      </Button>
                      <Button
                        variant="outlined"
                        sx={{
                          borderColor: '#4F46E5',
                          color: '#4F46E5',
                          borderRadius: '50px',
                          px: 4,
                          '&:hover': {
                            borderColor: '#4338CA',
                            bgcolor: 'rgba(79, 70, 229, 0.04)'
                          }
                        }}
                      >
                        Modifier le profil
                      </Button>
                    </Box>
                  </Box>
                </Box>

                <Typography variant="body1" sx={{ color: '#64748b', lineHeight: 1.8, mb: 6 }}>
                  Vous avez actuellement <strong>{stats.cartesActives} cartes communautaires actives</strong> issues de vos partenariats. 
                  Ces cartes permettent à vos clients de bénéficier d'offres exclusives chez vos partenaires. 
                  Votre taux de conversion de {stats.engagement}% montre l'impact réel de vos recommandations.
                </Typography>
              </Paper>
            </Fade>
          </Grid>

          {/* Cartes Communautaires Section */}
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
              <Typography variant="h3" sx={{ fontWeight: 700, color: '#1e293b' }}>
                Mes Cartes Communautaires
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                sx={{
                  bgcolor: '#4F46E5',
                  borderRadius: '50px',
                  px: 4,
                  '&:hover': {
                    bgcolor: '#4338CA',
                    transform: 'translateY(-2px)'
                  },
                  transition: 'all 0.3s ease'
                }}
                onClick={() => navigate('/influenceur/partenariats')}
              >
                Nouvelle carte
              </Button>
            </Box>

            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress />
              </Box>
            ) : cartes.length === 0 ? (
              <Paper sx={{ p: 8, textAlign: 'center', borderRadius: 4 }}>
                <Typography variant="h5" sx={{ mb: 2, color: '#64748b' }}>
                  Aucune carte communautaire pour le moment
                </Typography>
                <Typography sx={{ color: '#94a3b8', mb: 4 }}>
                  Proposez des partenariats pour créer vos premières cartes
                </Typography>
                <Button
                  variant="contained"
                  sx={{
                    bgcolor: '#4F46E5',
                    borderRadius: '50px',
                    px: 4
                  }}
                  onClick={() => navigate('/influenceur/partenariats')}
                >
                  Proposer un partenariat
                </Button>
              </Paper>
            ) : (
              <Grid container spacing={4}>
                {cartes.map((carte, index) => {
                  const getCardGradient = (type, nom) => {
                    // Cartes de partenariat en vert
                    if (nom?.toLowerCase().includes('partenariat')) {
                      return 'linear-gradient(135deg, #059669 0%, #047857 100%)'
                    }
                    
                    const gradients = {
                      'standard': 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
                      'vip': 'linear-gradient(135deg, #1f2937 0%, #4b5563 100%)',
                      'premium': 'linear-gradient(135deg, #b45309 0%, #fbbf24 100%)'
                    }
                    return gradients[type?.toLowerCase()] || gradients['standard']
                  }
                  
                  return (
                    <Grid item xs={12} sm={7} md={5} key={carte.id}>
                      <Fade in timeout={800 + index * 200}>
                        <Box 
                          sx={{ 
                            position: 'relative',
                            height: 250,
                            borderRadius: 3,
                            background: getCardGradient(carte.type, carte.carte_template_nom || carte.entreprise_nom),
                            boxShadow: '0 8px 20px rgba(0, 0, 0, 0.25)',
                            p: 3,
                            color: 'white',
                            overflow: 'hidden'
                          }}
                        >
                          {/* Cercles décoratifs */}
                          <Box sx={{ 
                            position: 'absolute',
                            width: 300,
                            height: 300,
                            borderRadius: '50%',
                            background: 'rgba(255, 255, 255, 0.1)',
                            top: -100,
                            right: -100
                          }} />
                          <Box sx={{ 
                            position: 'absolute',
                            width: 200,
                            height: 200,
                            borderRadius: '50%',
                            background: 'rgba(255, 255, 255, 0.08)',
                            bottom: -50,
                            left: -50
                          }} />

                          {/* QR Code */}
                          <Box sx={{ 
                            position: 'absolute',
                            top: 20,
                            right: 20,
                            bgcolor: 'white',
                            borderRadius: 2,
                            p: 1,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            <QrCodeIcon sx={{ color: '#000', fontSize: 40 }} />
                          </Box>

                          {/* Bouton Partager en bas à droite */}
                          <Button
                            variant="contained"
                            startIcon={<ShareIcon />}
                            sx={{ 
                              position: 'absolute',
                              bottom: 20,
                              right: 20,
                              bgcolor: 'rgba(255, 255, 255, 0.2)',
                              color: 'white',
                              px: 2,
                              py: 1,
                              borderRadius: 2,
                              fontWeight: 600,
                              '&:hover': { 
                                bgcolor: 'rgba(255, 255, 255, 0.3)'
                              },
                              zIndex: 2
                            }}
                          >
                            Partager
                          </Button>

                          {/* Contenu de la carte */}
                          <Box sx={{ position: 'relative', zIndex: 1, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                            <Box>
                              <Chip 
                                label={carte.statut === 'active' ? 'Active' : 'Inactive'} 
                                color={carte.statut === 'active' ? 'success' : 'default'}
                                size="small"
                                sx={{ mb: 2 }}
                              />
                              <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
                                {carte.entreprise_nom || 'Entreprise'}
                              </Typography>
                              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                {carte.offre_nom || 'Offre'}
                              </Typography>
                            </Box>

                            {/* Numéro de carte */}
                            <Typography variant="h5" sx={{ letterSpacing: 4, fontWeight: 500, my: 2 }}>
                              •••• •••• •••• {carte.id.toString().padStart(4, '0')}
                            </Typography>

                            {/* Informations bas de carte */}
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                              <Box>
                                <Typography variant="caption" sx={{ opacity: 0.7, textTransform: 'uppercase', fontSize: '0.65rem' }}>
                                  Scans
                                </Typography>
                                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                                  {carte.scan_count || 0}
                                </Typography>
                              </Box>
                            </Box>
                          </Box>
                        </Box>
                      </Fade>
                    </Grid>
                  )
                })}
              </Grid>
            )}
          </Grid>

          {/* Top Followers */}
          <Grid item xs={12}>
            <Paper
              sx={{
                p: 6,
                borderRadius: 4,
                bgcolor: 'white',
                border: '1px solid rgba(0, 0, 0, 0.05)'
              }}
            >
              <Typography variant="h4" sx={{ fontWeight: 700, mb: 4, color: '#1e293b' }}>
                Top Clients
              </Typography>
              {topFollowers.length === 0 ? (
                <Typography align="center" sx={{ py: 4, color: '#64748b' }}>
                  Aucun client n'a encore acheté vos cartes
                </Typography>
              ) : (
                <Grid container spacing={3}>
                  {topFollowers.map((follower, index) => (
                    <Grid item xs={12} md={4} key={index}>
                      <Paper
                        sx={{
                          p: 3,
                          borderRadius: 3,
                          bgcolor: '#f8fafc',
                          border: '1px solid rgba(0, 0, 0, 0.05)',
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            transform: 'translateY(-5px)',
                            bgcolor: '#f1f5f9'
                          }
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                          <Avatar
                            sx={{
                              width: 60,
                              height: 60,
                              mr: 2,
                              bgcolor: '#4F46E5'
                            }}
                          >
                            {follower.name[0]}
                          </Avatar>
                          <Box>
                            <Typography variant="h6" sx={{ fontWeight: 600 }}>
                              {follower.name}
                            </Typography>
                            <Typography variant="body2" sx={{ color: '#64748b' }}>
                              {follower.since}
                            </Typography>
                          </Box>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <TrendingUpIcon sx={{ color: '#4F46E5', fontSize: 20 }} />
                            <Typography variant="body1" sx={{ fontWeight: 600 }}>
                              {follower.scans} scans
                            </Typography>
                          </Box>
                          <Chip
                            label="Actif"
                            size="small"
                            sx={{
                              bgcolor: '#4F46E5',
                              color: 'white',
                              fontWeight: 600
                            }}
                          />
                        </Box>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              )}
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  )
}

export default Communaute