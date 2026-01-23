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
  const [stats] = useState({
    totalAbonnes: '5,234',
    croissance: '+12%',
    engagement: '4.8%',
    cartesActives: 8
  })

  const topFollowers = [
    { name: 'Marie Diallo', since: 'Membre depuis 6 mois', scans: 24 },
    { name: 'Amadou Sow', since: 'Membre depuis 4 mois', scans: 18 },
    { name: 'Fatou Ndiaye', since: 'Membre depuis 3 mois', scans: 15 }
  ]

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
                Votre communauté de {stats.totalAbonnes} abonnés est votre force. 
                Découvrez comment ils interagissent avec vos cartes et maximisez votre impact.
              </Typography>

              {/* Stats Cards */}
              <Grid container spacing={3} sx={{ mb: 6 }}>
                {[
                  { label: 'Abonnés', value: stats.totalAbonnes, change: stats.croissance, color: '#4F46E5' },
                  { label: "Taux d'engagement", value: stats.engagement, change: '+0.5%', color: '#059669' },
                  { label: 'Cartes actives', value: stats.cartesActives, change: '+2', color: '#DC2626' },
                  { label: 'Scans totaux', value: '277', change: '+12%', color: '#7C3AED' }
                ].map((stat, index) => (
                  <Grid item xs={6} md={3} key={index}>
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
                      <Chip
                        label={stat.change}
                        size="small"
                        sx={{
                          bgcolor: 'rgba(255, 255, 255, 0.2)',
                          color: 'white',
                          fontWeight: 600
                        }}
                      />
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
                  Votre communauté compte actuellement <strong>{stats.totalAbonnes} abonnés fidèles</strong>. 
                  Ces personnes suivent vos recommandations et utilisent vos cartes communautaires pour 
                  bénéficier d'offres exclusives. Votre taux d'engagement de {stats.engagement} montre 
                  l'impact réel de vos recommandations.
                </Typography>

                {/* Growth Chart */}
                <Box sx={{ mb: 6 }}>
                  <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
                    Croissance de la communauté
                  </Typography>
                  <Box sx={{ bgcolor: '#f8fafc', p: 4, borderRadius: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                      <Typography variant="body1" sx={{ fontWeight: 600 }}>
                        Objectif : 10,000 abonnés
                      </Typography>
                      <Typography variant="body1" sx={{ color: '#4F46E5', fontWeight: 600 }}>
                        52% atteint
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={52}
                      sx={{
                        height: 12,
                        borderRadius: 6,
                        bgcolor: '#e2e8f0',
                        '& .MuiLinearProgress-bar': {
                          bgcolor: '#4F46E5',
                          borderRadius: 6
                        }
                      }}
                    />
                  </Box>
                </Box>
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
                  const couleurs = ['#4F46E5', '#059669', '#DC2626', '#7C3AED', '#F59E0B']
                  const couleur = couleurs[index % couleurs.length]
                  
                  return (
                    <Grid item xs={12} md={6} lg={4} key={carte.id}>
                      <Fade in timeout={800 + index * 200}>
                        <Card
                          sx={{
                            height: '100%',
                            borderRadius: 4,
                            overflow: 'hidden',
                            border: `2px solid ${couleur}20`,
                            transition: 'all 0.3s ease',
                            '&:hover': {
                              transform: 'translateY(-10px)',
                              boxShadow: `0 20px 40px ${couleur}20`
                            }
                          }}
                        >
                          <CardContent sx={{ p: 4, position: 'relative' }}>
                            {/* Offre badge */}
                            <Box
                              sx={{
                                position: 'absolute',
                                top: 20,
                                right: 20,
                                bgcolor: `${couleur}20`,
                                borderRadius: '50px',
                                px: 2,
                                py: 1,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1
                              }}
                            >
                              <QrCodeIcon sx={{ color: couleur, fontSize: 18 }} />
                              <Typography variant="caption" sx={{ color: couleur, fontWeight: 600 }}>
                                {carte.offre_nom || 'Offre'}
                              </Typography>
                            </Box>
                            
                            {/* Statut badge */}
                            <Chip 
                              label="Active" 
                              sx={{ 
                                bgcolor: `${couleur}20`,
                                color: couleur,
                                fontWeight: 600,
                                mb: 3
                              }}
                            />
                            
                            {/* Carte content */}
                            <Box sx={{ 
                              display: 'flex', 
                              flexDirection: 'column',
                              alignItems: 'center',
                              justifyContent: 'center',
                              height: 180,
                              mb: 3
                            }}>
                              <Typography variant="h3" align="center" sx={{ color: couleur, fontWeight: 700, mb: 2 }}>
                                Carte {carte.entreprise_nom || 'Entreprise'}
                              </Typography>
                              <Box sx={{ display: 'flex', gap: 4, mt: 2 }}>
                                <Box sx={{ textAlign: 'center' }}>
                                  <Typography variant="h5" sx={{ fontWeight: 700, color: couleur }}>
                                    {carte.utilisations_restantes || 0}
                                  </Typography>
                                  <Typography variant="caption" sx={{ color: '#64748b' }}>
                                    Utilisations
                                  </Typography>
                                </Box>
                                <Box sx={{ textAlign: 'center' }}>
                                  <Typography variant="h5" sx={{ fontWeight: 700, color: couleur }}>
                                    {carte.type}
                                  </Typography>
                                  <Typography variant="caption" sx={{ color: '#64748b' }}>
                                    Type
                                  </Typography>
                                </Box>
                              </Box>
                            </Box>
                            
                            {/* Actions */}
                            <Box sx={{ display: 'flex', gap: 2 }}>
                              <Button
                                variant="outlined"
                                fullWidth
                                sx={{
                                  borderColor: couleur,
                                  color: couleur,
                                  borderRadius: '50px',
                                  '&:hover': {
                                    borderColor: couleur,
                                    bgcolor: `${couleur}08`
                                  }
                                }}
                              >
                                Détails
                              </Button>
                              <Button
                                variant="contained"
                                fullWidth
                                sx={{
                                  bgcolor: couleur,
                                  borderRadius: '50px',
                                  '&:hover': {
                                    bgcolor: couleur,
                                    transform: 'translateY(-2px)'
                                  },
                                  transition: 'all 0.3s ease'
                                }}
                              >
                                Partager
                              </Button>
                            </Box>
                          </CardContent>
                        </Card>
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
                Top Followers
              </Typography>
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
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  )
}

export default Communaute