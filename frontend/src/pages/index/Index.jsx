import { useState, useEffect, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  Container,
  Typography,
  Box,
  Paper,
  Grid,
  Button,
  Fade,
  Chip,
  Avatar,
  Card,
  CardContent,
  CardActions,
  alpha,
  useTheme,
  useMediaQuery,
  AppBar,
  Toolbar
} from '@mui/material'
import PersonIcon from '@mui/icons-material/Person'
import PeopleIcon from '@mui/icons-material/People'
import BusinessIcon from '@mui/icons-material/Business'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import StarIcon from '@mui/icons-material/Star'
import SecurityIcon from '@mui/icons-material/Security'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import QrCodeIcon from '@mui/icons-material/QrCode'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import DownloadIcon from '@mui/icons-material/Download'
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag'
import MicIcon from '@mui/icons-material/Mic'
import StorefrontIcon from '@mui/icons-material/Storefront'
import EmailIcon from '@mui/icons-material/Email'
import { keyframes } from '@emotion/react'

// Animations
const floatAnimation = keyframes`
  0%, 100% {
    transform: translateY(0px) rotate(0deg);
  }
  50% {
    transform: translateY(-20px) rotate(5deg);
  }
`

const pulseAnimation = keyframes`
  0% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(99, 102, 241, 0.4);
  }
  70% {
    transform: scale(1.05);
    box-shadow: 0 0 0 20px rgba(99, 102, 241, 0);
  }
  100% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(99, 102, 241, 0);
  }
`

const qrPulse = keyframes`
  0% {
    box-shadow: 0 0 0 0 rgba(37, 99, 235, 0.7);
  }
  70% {
    box-shadow: 0 0 0 20px rgba(37, 99, 235, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(37, 99, 235, 0);
  }
`

const slideInLeft = keyframes`
  from {
    opacity: 0;
    transform: translateX(-50px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
`

const slideInRight = keyframes`
  from {
    opacity: 0;
    transform: translateX(50px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
`

const Index = () => {
  const navigate = useNavigate()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
  const [visibleSections, setVisibleSections] = useState({
    client: false,
    influenceur: false,
    entreprise: false,
    qr: false
  })

  const clientRef = useRef(null)
  const influenceurRef = useRef(null)
  const entrepriseRef = useRef(null)
  const qrRef = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisibleSections(prev => ({
              ...prev,
              [entry.target.dataset.section]: true
            }))
          }
        })
      },
      {
        threshold: 0.1,
        rootMargin: '0px'
      }
    )

    const sections = [clientRef, influenceurRef, entrepriseRef, qrRef].filter(Boolean)
    sections.forEach(ref => {
      if (ref.current) observer.observe(ref.current)
    })

    return () => observer.disconnect()
  }, [])

  const userTypes = [
    {
      id: 1,
      title: "Client",
      icon: <PersonIcon sx={{ fontSize: 80 }} />,
      iconComponent: <ShoppingBagIcon sx={{ fontSize: 80 }} />,
      gradient: "linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)",
      description: "Profitez de réductions exclusives et découvrez de nouvelles offres",
      features: ["Cartes personnalisées", "Suivi des économies", "Offres en temps réel"],
      buttonColor: "#2563EB",
      image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 2,
      title: "Influenceur",
      icon: <PeopleIcon sx={{ fontSize: 80 }} />,
      iconComponent: <MicIcon sx={{ fontSize: 80 }} />,
      gradient: "linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)",
      description: "Monétisez votre communauté avec des cartes partenaires",
      features: ["Gestion de communauté", "Partenariats rémunérés", "Statistiques détaillées"],
      buttonColor: "#4F46E5",
      image: "https://images.unsplash.com/photo-1559136555-9303baea8ebd?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 3,
      title: "Entreprise",
      icon: <BusinessIcon sx={{ fontSize: 80 }} />,
      iconComponent: <StorefrontIcon sx={{ fontSize: 80 }} />,
      gradient: "linear-gradient(135deg, #1D4ED8 0%, #3B82F6 100%)",
      description: "Augmentez vos ventes avec des cartes intelligentes",
      features: ["Création de cartes", "Analyse de performance", "Collaboration influenceurs"],
      buttonColor: "#1E40AF",
      image: "https://images.unsplash.com/photo-1556761175-b413da4baf72?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
    }
  ]

  return (
    <Box sx={{ bgcolor: '#f8fafc' }}>
      {/* Navbar */}
      <AppBar position="sticky" sx={{ bgcolor: 'white', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', top: 0, zIndex: 1100 }}>
        <Container maxWidth="lg">
          <Toolbar sx={{ justifyContent: 'space-between', py: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#1e293b' }}>
              E_CARTES
            </Typography>
            
            <Box sx={{ display: 'flex', gap: 3 }}>
              <Button
                onClick={() => navigate('/auth/client')}
                sx={{
                  color: '#000000',
                  fontWeight: 600,
                  textTransform: 'none',
                  '&:hover': { bgcolor: '#e49579' }
                }}
              >
                Client
              </Button>
              <Button
                onClick={() => navigate('/auth/influenceur')}
                sx={{
                  color: '#000000',
                  fontWeight: 600,
                  textTransform: 'none',
                  '&:hover': { bgcolor: '#7c7cf0' }
                }}
              >
                Influenceur
              </Button>
              <Button
                onClick={() => navigate('/auth/entreprise')}
                sx={{
                  color: '#000000',
                  fontWeight: 600,
                  textTransform: 'none',
                  '&:hover': { bgcolor: '#90f1ad' }
                }}
              >
                Entreprise
              </Button>
              <Button 
                variant="contained"
                startIcon={<EmailIcon />}
                component="a"
                href="mailto:joelkyras3@gmail.com"
                sx={{
                  bgcolor: '#ffffff',
                  color: '#000000',
                  textTransform: 'none',
                  fontWeight: 600,
                  px: 3,
                  '&:hover': { bgcolor: '#69748380' },
                  marginLeft: 25,
                  textAlign:"right"
                }}
              >
                Nous contacter
              </Button>
            </Box>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Hero Section */}
      <Box
        sx={{
          color: 'white',
          py: { xs: 10, md: 14 },
          position: 'relative',
          overflow: 'hidden',
          backgroundImage: 'url(https://images.unsplash.com/photo-1556742111-a301076d9d18?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80&brightness=1.1)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.75) 0%, rgba(51, 65, 85, 0.70) 100%)',
            pointerEvents: 'none'
          }
        }}
      >
        <Container maxWidth="lg">
          <Fade in timeout={1000}>
            <Box sx={{ textAlign: 'center', position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '60vh' }}>
              <Box>
                <Typography
                  variant="overline"
                  sx={{
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    letterSpacing: 2,
                    color: '#a5b4fc',
                    mb: 3,
                    display: 'block'
                  }}
                >
                  PLATEFORME INNOVANTE
                </Typography>
              </Box>
              
              <Box>
                <Typography
                  variant="h2"
                  sx={{
                    fontSize: { xs: '1.1rem', md: '1.5rem' },
                    fontWeight: 600,
                    mb: 2,
                    color: '#e2e8f0',
                    maxWidth: 700,
                    mx: 'auto'
                  }}
                >
                  La révolution des cartes de réduction intelligentes
                </Typography>
                
                <Typography
                  variant="body1"
                  sx={{
                    maxWidth: 650,
                    mx: 'auto',
                    mb: 4,
                    fontSize: { xs: '0.9rem', md: '1rem' },
                    color: '#cbd5e1',
                    lineHeight: 1.6,
                    px: { xs: 2, md: 0 }
                  }}
                >
                  Connectez clients, influenceurs et entreprises pour des expériences shopping uniques.
                </Typography>
                
                <Button
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForwardIcon />}
                  sx={{
                    px: 4,
                    py: 1.2,
                    borderRadius: '12px',
                    bgcolor: 'white',
                    color: '#1e293b',
                    fontSize: '0.95rem',
                    fontWeight: 700,
                    textTransform: 'none',
                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.2)',
                    '&:hover': {
                      bgcolor: '#f8fafc',
                      transform: 'translateY(-2px)',
                      boxShadow: '0 15px 50px rgba(0, 0, 0, 0.3)'
                    },
                    transition: 'all 0.3s ease'
                  }}
                  onClick={() => document.getElementById('client-section').scrollIntoView({ behavior: 'smooth' })}
                >
                  Découvrir
                </Button>
              </Box>

              {/* Stats Section */}
              <Grid container spacing={2} sx={{ mt: 4, maxWidth: 800, mx: 'auto' }}>
                <Grid item xs={12} sm={4}>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 800, color: 'white', mb: 0.5, fontSize: { xs: '1.5rem', md: '2rem' } }}>
                      3
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#cbd5e1', fontSize: '0.85rem' }}>
                      Types d'utilisateurs
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 800, color: 'white', mb: 0.5, fontSize: { xs: '1.5rem', md: '2rem' } }}>
                      100%
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#cbd5e1', fontSize: '0.85rem' }}>
                      Digital
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 800, color: 'white', mb: 0.5, fontSize: { xs: '1.5rem', md: '2rem' } }}>
                      24/7
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#cbd5e1', fontSize: '0.85rem' }}>
                      Disponible
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          </Fade>
        </Container>
      </Box>

      {/* Section Client */}
      <Box 
        id="client-section" 
        ref={clientRef}
        data-section="client"
        sx={{ 
          py: { xs: 6, md: 8 },
          position: 'relative',
          bgcolor: '#EFF6FF'
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={{ xs: 4, md: 8 }} alignItems="center">
            <Grid item xs={12} md={6}>
              <Fade in={visibleSections.client} timeout={300}>
                <Box sx={{ animation: visibleSections.client ? `${slideInLeft} 0.5s ease-out` : 'none' }}>
                  <Chip 
                    label="Pour les consommateurs" 
                    sx={{ mb: 3, px: 2, py: 1, fontSize: '0.9rem', fontWeight: 600, bgcolor: '#DBEAFE', color: '#1E40AF' }}
                  />
                  <Typography
                    variant="h2"
                    sx={{
                      fontSize: { xs: '2.5rem', md: '3.5rem' },
                      fontWeight: 800,
                      mb: 3,
                      color: '#1E40AF'
                    }}
                  >
                    Pour les Clients
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      mb: 4,
                      fontSize: '1.1rem',
                      lineHeight: 1.8,
                      color: '#4b5563'
                    }}
                  >
                    Accédez à des réductions exclusives et découvrez de nouvelles offres grâce à nos 
                    cartes intelligentes. Suivez vos économies en temps réel et profitez d'avantages 
                    personnalisés selon vos préférences d'achat.
                  </Typography>
                  
                  <Box sx={{ mb: 4 }}>
                    {userTypes[0].features.map((feature, idx) => (
                      <Box
                        key={idx}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          mb: 2.5,
                          p: 2.5,
                          borderRadius: 3,
                          bgcolor: '#EFF6FF',
                          border: '1px solid #DBEAFE',
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            bgcolor: '#BFDBFE',
                            transform: 'translateX(5px)'
                          }
                        }}
                      >
                        <CheckCircleIcon sx={{ color: '#1E40AF', mr: 2 }} />
                        <Typography sx={{ fontWeight: 500, color: '#1E3A8A' }}>
                          {feature}
                        </Typography>
                      </Box>
                    ))}
                  </Box>

                  <Button
                    variant="contained"
                    size="large"
                    endIcon={<ShoppingBagIcon />}
                    sx={{
                      px: 5,
                      py: 1.5,
                      borderRadius: '50px',
                      bgcolor: '#DC2626',
                      fontSize: '1.1rem',
                      fontWeight: 600,
                      '&:hover': {
                        bgcolor: '#b91c1c',
                        transform: 'translateY(-2px)',
                        boxShadow: '0 10px 20px rgba(220, 38, 38, 0.3)'
                      },
                      transition: 'all 0.3s ease'
                    }}
                    onClick={() => navigate('/auth/client')}
                  >
                    Je suis un client
                  </Button>
                </Box>
              </Fade>
            </Grid>

            <Grid item xs={12} md={6}>
              <Fade in={visibleSections.client} timeout={300}>
                <Box 
                  sx={{ 
                    animation: visibleSections.client ? `${slideInRight} 0.5s ease-out` : 'none',
                    position: 'relative'
                  }}
                >
                  <Box
                    sx={{
                      width: '100%',
                      height: { xs: 300, md: 500 },
                      borderRadius: 4,
                      backgroundImage: `url(${userTypes[0].image})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      boxShadow: '0 25px 50px rgba(220, 38, 38, 0.2)',
                      position: 'relative',
                      overflow: 'hidden',
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'linear-gradient(45deg, rgba(220, 38, 38, 0.1) 0%, transparent 100%)'
                      }
                    }}
                  />
                  <Box
                    sx={{
                      position: 'absolute',
                      bottom: -20,
                      right: -20,
                      width: 150,
                      height: 150,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #FF6B6B 0%, #FF8E53 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      animation: `${floatAnimation} 10s ease-in-out infinite`
                    }}
                  >
                    <ShoppingBagIcon sx={{ fontSize: 60 }} />
                  </Box>
                </Box>
              </Fade>
            </Grid>
          </Grid>

          {/* Comment ça marche - Client */}
          <Box sx={{ mt: 6, textAlign: 'center' }}>
            <Typography variant="h4" sx={{ mb: 3, fontWeight: 700, color: '#1e293b' }}>
              Comment utiliser votre carte ?
            </Typography>
            <Grid container spacing={3} alignItems="center" justifyContent="center">
              <Grid item xs={12} sm={3}>
                <Box sx={{ textAlign: 'center' }}>
                  <Box sx={{ 
                    width: 80, 
                    height: 80, 
                    borderRadius: '50%', 
                    bgcolor: '#fef2f2', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 2
                  }}>
                    <ShoppingBagIcon sx={{ fontSize: 40, color: '#DC2626' }} />
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b' }}>1. Votre carte</Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Box
                  sx={{
                    width: 120,
                    height: 120,
                    borderRadius: 3,
                    border: '3px solid #DC2626',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    position: 'relative',
                    bgcolor: '#ffffff',
                    animation: `${qrPulse} 2s infinite`
                  }}
                >
                  <QrCodeIcon sx={{ fontSize: 60, color: '#DC2626' }} />
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: '3px',
                      bgcolor: '#DC2626',
                      animation: `${keyframes`
                        0% { top: 0; opacity: 0.8; }
                        50% { opacity: 1; }
                        100% { top: 100%; opacity: 0.8; }
                      `} 2s infinite`
                    }}
                  />
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b', mt: 2 }}>2. Scan</Typography>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Box sx={{ textAlign: 'center' }}>
                  <Box sx={{ 
                    width: 80, 
                    height: 80, 
                    borderRadius: '50%', 
                    bgcolor: '#f0fdf4', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 2
                  }}>
                    <StorefrontIcon sx={{ fontSize: 40, color: '#059669' }} />
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b' }}>3. Réduction</Typography>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </Container>
      </Box>

      {/* Section Influenceur */}
      <Box 
        id="influenceur-section" 
        ref={influenceurRef}
        data-section="influenceur"
        sx={{ 
          py: { xs: 6, md: 8 },
          position: 'relative',
          bgcolor: '#f5f3ff'
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={{ xs: 4, md: 8 }} alignItems="center" direction={{ xs: 'column-reverse', md: 'row' }}>
            <Grid item xs={12} md={6}>
              <Fade in={visibleSections.influenceur} timeout={300}>
                <Box 
                  sx={{ 
                    animation: visibleSections.influenceur ? `${slideInLeft} 0.5s ease-out` : 'none',
                    position: 'relative'
                  }}
                >
                  <Box
                    sx={{
                      width: '100%',
                      height: { xs: 300, md: 500 },
                      borderRadius: 4,
                      backgroundImage: `url(${userTypes[1].image})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      boxShadow: '0 25px 50px rgba(79, 70, 229, 0.2)',
                      position: 'relative',
                      overflow: 'hidden',
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'linear-gradient(45deg, rgba(79, 70, 229, 0.1) 0%, transparent 100%)'
                      }
                    }}
                  />
                  <Box
                    sx={{
                      position: 'absolute',
                      top: -20,
                      left: -20,
                      width: 120,
                      height: 120,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      animation: `${floatAnimation} 8s ease-in-out infinite`
                    }}
                  >
                    <MicIcon sx={{ fontSize: 50 }} />
                  </Box>
                </Box>
              </Fade>
            </Grid>

            <Grid item xs={12} md={6}>
              <Fade in={visibleSections.influenceur} timeout={300}>
                <Box sx={{ animation: visibleSections.influenceur ? `${slideInRight} 0.5s ease-out` : 'none' }}>
                  <Chip 
                    label="Pour les créateurs de contenu" 
                    color="primary" 
                    sx={{ mb: 3, px: 2, py: 1, fontSize: '0.9rem', fontWeight: 600 }}
                  />
                  <Typography
                    variant="h2"
                    sx={{
                      fontSize: { xs: '2.5rem', md: '3.5rem' },
                      fontWeight: 800,
                      mb: 3,
                      color: '#4F46E5'
                    }}
                  >
                    Pour les Influenceurs
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      mb: 4,
                      fontSize: '1.1rem',
                      lineHeight: 1.8,
                      color: '#4b5563'
                    }}
                  >
                    Monétisez votre audience avec nos cartes partenaires uniques. Proposez des réductions 
                    exclusives à votre communauté et générez des revenus passifs tout en offrant de la 
                    valeur à vos followers.
                  </Typography>
                  
                  <Box sx={{ mb: 4 }}>
                    {userTypes[1].features.map((feature, idx) => (
                      <Box
                        key={idx}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          mb: 2.5,
                          p: 2.5,
                          borderRadius: 3,
                          bgcolor: '#eef2ff',
                          border: '1px solid #e0e7ff',
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            bgcolor: '#c7d2fe',
                            transform: 'translateX(5px)'
                          }
                        }}
                      >
                        <CheckCircleIcon sx={{ color: '#4F46E5', mr: 2 }} />
                        <Typography sx={{ fontWeight: 500, color: '#3730a3' }}>
                          {feature}
                        </Typography>
                      </Box>
                    ))}
                  </Box>

                  <Button
                    variant="contained"
                    size="large"
                    endIcon={<PeopleIcon />}
                    sx={{
                      px: 5,
                      py: 1.5,
                      borderRadius: '50px',
                      bgcolor: '#4F46E5',
                      fontSize: '1.1rem',
                      fontWeight: 600,
                      '&:hover': {
                        bgcolor: '#4338ca',
                        transform: 'translateY(-2px)',
                        boxShadow: '0 10px 20px rgba(79, 70, 229, 0.3)'
                      },
                      transition: 'all 0.3s ease'
                    }}
                    onClick={() => navigate('/auth/influenceur')}
                  >
                    Je suis un influenceur
                  </Button>
                </Box>
              </Fade>
            </Grid>
          </Grid>

          {/* Comment ça marche - Influenceur */}
          <Box sx={{ mt: 6, textAlign: 'center' }}>
            <Typography variant="h4" sx={{ mb: 3, fontWeight: 700, color: '#1e293b' }}>
              Comment créer vos cartes ?
            </Typography>
            <Grid container spacing={3} alignItems="center" justifyContent="center">
              <Grid item xs={12} sm={3}>
                <Box sx={{ textAlign: 'center' }}>
                  <Box sx={{ 
                    width: 80, 
                    height: 80, 
                    borderRadius: '50%', 
                    bgcolor: '#eef2ff', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 2
                  }}>
                    <BusinessIcon sx={{ fontSize: 40, color: '#4F46E5' }} />
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b' }}>1. Partenariat</Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Box
                  sx={{
                    width: 120,
                    height: 120,
                    borderRadius: 3,
                    border: '3px solid #4F46E5',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    position: 'relative',
                    bgcolor: '#ffffff',
                    animation: `${qrPulse} 2s infinite`
                  }}
                >
                  <QrCodeIcon sx={{ fontSize: 60, color: '#4F46E5' }} />
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: '3px',
                      bgcolor: '#4F46E5',
                      animation: `${keyframes`
                        0% { top: 0; opacity: 0.8; }
                        50% { opacity: 1; }
                        100% { top: 100%; opacity: 0.8; }
                      `} 2s infinite`
                    }}
                  />
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b', mt: 2 }}>2. Carte générée</Typography>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Box sx={{ textAlign: 'center' }}>
                  <Box sx={{ 
                    width: 80, 
                    height: 80, 
                    borderRadius: '50%', 
                    bgcolor: '#fef2f2', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 2
                  }}>
                    <PeopleIcon sx={{ fontSize: 40, color: '#DC2626' }} />
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b' }}>3. Communauté</Typography>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </Container>
      </Box>

      {/* Section Entreprise */}
      <Box 
        id="entreprise-section" 
        ref={entrepriseRef}
        data-section="entreprise"
        sx={{ 
          py: { xs: 6, md: 8 },
          position: 'relative',
          bgcolor: '#EFF6FF'
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={{ xs: 4, md: 8 }} alignItems="center">
            <Grid item xs={12} md={6}>
              <Fade in={visibleSections.entreprise} timeout={300}>
                <Box sx={{ animation: visibleSections.entreprise ? `${slideInLeft} 0.5s ease-out` : 'none' }}>
                  <Chip 
                    label="Pour les entreprises" 
                    sx={{ mb: 3, px: 2, py: 1, fontSize: '0.9rem', fontWeight: 600, bgcolor: '#DBEAFE', color: '#1E40AF' }}
                  />
                  <Typography
                    variant="h2"
                    sx={{
                      fontSize: { xs: '2.5rem', md: '3.5rem' },
                      fontWeight: 800,
                      mb: 3,
                      color: '#1E40AF'
                    }}
                  >
                    Pour les Entreprises
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      mb: 4,
                      fontSize: '1.1rem',
                      lineHeight: 1.8,
                      color: '#4b5563'
                    }}
                  >
                    Boostez vos ventes avec nos cartes intelligentes. Créez des campagnes marketing 
                    ciblées, collaborez avec des influenceurs et analysez les performances en temps réel 
                    pour maximiser votre retour sur investissement.
                  </Typography>
                  
                  <Box sx={{ mb: 4 }}>
                    {userTypes[2].features.map((feature, idx) => (
                      <Box
                        key={idx}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          mb: 2.5,
                          p: 2.5,
                          borderRadius: 3,
                          bgcolor: '#EFF6FF',
                          border: '1px solid #DBEAFE',
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            bgcolor: '#BFDBFE',
                            transform: 'translateX(5px)'
                          }
                        }}
                      >
                        <CheckCircleIcon sx={{ color: '#1E40AF', mr: 2 }} />
                        <Typography sx={{ fontWeight: 500, color: '#1E3A8A' }}>
                          {feature}
                        </Typography>
                      </Box>
                    ))}
                  </Box>

                  <Button
                    variant="contained"
                    size="large"
                    endIcon={<BusinessIcon />}
                    sx={{
                      px: 5,
                      py: 1.5,
                      borderRadius: '50px',
                      bgcolor: '#1E40AF',
                      fontSize: '1.1rem',
                      fontWeight: 600,
                      '&:hover': {
                        bgcolor: '#1E3A8A',
                        transform: 'translateY(-2px)',
                        boxShadow: '0 10px 20px rgba(30, 64, 175, 0.3)'
                      },
                      transition: 'all 0.3s ease'
                    }}
                    onClick={() => navigate('/auth/entreprise')}
                  >
                    Je suis une entreprise
                  </Button>
                </Box>
              </Fade>
            </Grid>

            <Grid item xs={12} md={6}>
              <Fade in={visibleSections.entreprise} timeout={300}>
                <Box 
                  sx={{ 
                    animation: visibleSections.entreprise ? `${slideInRight} 0.5s ease-out` : 'none',
                    position: 'relative'
                  }}
                >
                  <Box
                    sx={{
                      width: '100%',
                      height: { xs: 300, md: 500 },
                      borderRadius: 4,
                      backgroundImage: `url(${userTypes[2].image})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      boxShadow: '0 25px 50px rgba(30, 64, 175, 0.2)',
                      position: 'relative',
                      overflow: 'hidden',
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'linear-gradient(45deg, rgba(30, 64, 175, 0.1) 0%, transparent 100%)'
                      }
                    }}
                  />
                  <Box
                    sx={{
                      position: 'absolute',
                      bottom: -30,
                      right: -30,
                      width: 180,
                      height: 180,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      animation: `${floatAnimation} 12s ease-in-out infinite`
                    }}
                  >
                    <StorefrontIcon sx={{ fontSize: 70 }} />
                  </Box>
                </Box>
              </Fade>
            </Grid>
          </Grid>

          {/* Comment ça marche - Entreprise */}
          <Box sx={{ mt: 6, textAlign: 'center' }}>
            <Typography variant="h4" sx={{ mb: 3, fontWeight: 700, color: '#1e293b' }}>
              Comment valider les cartes ?
            </Typography>
            <Grid container spacing={3} alignItems="center" justifyContent="center">
              <Grid item xs={12} sm={3}>
                <Box sx={{ textAlign: 'center' }}>
                  <Box sx={{ 
                    width: 80, 
                    height: 80, 
                    borderRadius: '50%', 
                    bgcolor: '#EFF6FF', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 2
                  }}>
                    <ShoppingBagIcon sx={{ fontSize: 40, color: '#1E40AF' }} />
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b' }}>1. Client arrive</Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Box
                  sx={{
                    width: 120,
                    height: 120,
                    borderRadius: 3,
                    border: '3px solid #1E40AF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    position: 'relative',
                    bgcolor: '#ffffff',
                    animation: `${qrPulse} 2s infinite`
                  }}
                >
                  <QrCodeIcon sx={{ fontSize: 60, color: '#1E40AF' }} />
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: '3px',
                      bgcolor: '#1E40AF',
                      animation: `${keyframes`
                        0% { top: 0; opacity: 0.8; }
                        50% { opacity: 1; }
                        100% { top: 100%; opacity: 0.8; }
                      `} 2s infinite`
                    }}
                  />
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b', mt: 2 }}>2. Vous scannez</Typography>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Box sx={{ textAlign: 'center' }}>
                  <Box sx={{ 
                    width: 80, 
                    height: 80, 
                    borderRadius: '50%', 
                    bgcolor: '#EFF6FF', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 2
                  }}>
                    <CheckCircleIcon sx={{ fontSize: 40, color: '#1E40AF' }} />
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b' }}>3. Validé</Typography>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </Container>
      </Box>

      {/* Section QR Code */}
      <Box 
        ref={qrRef}
        data-section="qr"
        sx={{ 
          py: { xs: 6, md: 8 },
          bgcolor: '#eff6ff',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <Container maxWidth="lg">
          <Fade in={visibleSections.qr} timeout={300}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography
                variant="h2"
                sx={{
                  fontSize: { xs: '2rem', md: '2.5rem' },
                  fontWeight: 800,
                  mb: 2,
                  color: '#1e293b'
                }}
              >
                E_CARTES
              </Typography>
              <Typography
                variant="h6"
                sx={{
                  mb: 4,
                  color: '#64748b',
                  maxWidth: 600,
                  mx: 'auto'
                }}
              >
                Obtenez votre Code QR personnalisé
              </Typography>

              <Box
                sx={{
                  display: 'inline-block',
                  p: 6,
                  borderRadius: 4,
                  bgcolor: 'white',
                  boxShadow: '0 20px 60px rgba(0, 0, 0, 0.1)',
                  animation: visibleSections.qr ? `${floatAnimation} 8s ease-in-out infinite` : 'none'
                }}
              >
                <Box
                  sx={{
                    width: 250,
                    height: 250,
                    borderRadius: 3,
                    bgcolor: '#ffffff',
                    border: '4px solid #2563eb',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    animation: `${qrPulse} 2s infinite`,
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: -10,
                      left: -10,
                      right: -10,
                      bottom: -10,
                      borderRadius: '20px',
                      background: 'linear-gradient(45deg, #2563eb, #3b82f6, #60a5fa)',
                      zIndex: -1,
                      opacity: 0.3
                    }
                  }}
                >
                  <Box sx={{ position: 'relative', width: '80%', height: '80%' }}>
                    <Box sx={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(21, 1fr)',
                      gap: '2px',
                      width: '100%',
                      height: '100%'
                    }}>
                      {Array.from({ length: 441 }).map((_, i) => (
                        <Box
                          key={i}
                          sx={{
                            bgcolor: Math.random() > 0.5 ? '#000000' : 'transparent',
                            borderRadius: '1px'
                          }}
                        />
                      ))}
                    </Box>
                    
                    <Box sx={{ 
                      position: 'absolute', 
                      top: 0, 
                      left: 0, 
                      width: '28%', 
                      height: '28%',
                      border: '3px solid #2563eb',
                      borderRight: 'none',
                      borderBottom: 'none'
                    }} />
                    <Box sx={{ 
                      position: 'absolute', 
                      top: 0, 
                      right: 0, 
                      width: '28%', 
                      height: '28%',
                      border: '3px solid #2563eb',
                      borderLeft: 'none',
                      borderBottom: 'none'
                    }} />
                    <Box sx={{ 
                      position: 'absolute', 
                      bottom: 0, 
                      left: 0, 
                      width: '28%', 
                      height: '28%',
                      border: '3px solid #2563eb',
                      borderRight: 'none',
                      borderTop: 'none'
                    }} />
                    
                    <Box
                      sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: 40,
                        height: 40,
                        borderRadius: '50%',
                        bgcolor: '#2563eb',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white'
                      }}
                    >
                      <QrCodeIcon />
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Box>
          </Fade>
        </Container>
      </Box>

      {/* Footer */}
      <Box sx={{ py: 6, bgcolor: '#1e293b', color: 'white' }}>
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            <Grid item xs={12} md={4}>
              <Typography variant="h5" sx={{ mb: 3, fontWeight: 800 }}>
                E_CARTES
              </Typography>
              <Typography variant="body2" sx={{ color: '#94a3b8', lineHeight: 1.8 }}>
                La plateforme innovante de cartes de réduction intelligentes qui connecte clients, 
                influenceurs et entreprises pour une expérience shopping unique.
              </Typography>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>
                Contact
              </Typography>
              <Typography variant="body2" sx={{ color: '#94a3b8', mb: 1 }}>
                📧 joelkyras3@gmail.com
              </Typography>
              <Typography variant="body2" sx={{ color: '#94a3b8' }}>
                📞 +226 64993441
              </Typography>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>
                Accès rapide
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Link 
                  to="/auth/client" 
                  style={{ 
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1
                  }}
                >
                  <ArrowForwardIcon sx={{ fontSize: 16, color: '#DC2626' }} />
                  <Typography variant="body2" sx={{ color: '#94a3b8', '&:hover': { color: 'white' } }}>
                    Je suis un client
                  </Typography>
                </Link>
                <Link 
                  to="/auth/influenceur" 
                  style={{ 
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1
                  }}
                >
                  <ArrowForwardIcon sx={{ fontSize: 16, color: '#4F46E5' }} />
                  <Typography variant="body2" sx={{ color: '#94a3b8', '&:hover': { color: 'white' } }}>
                    Je suis un influenceur
                  </Typography>
                </Link>
                <Link 
                  to="/auth/entreprise" 
                  style={{ 
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1
                  }}
                >
                  <ArrowForwardIcon sx={{ fontSize: 16, color: '#1E40AF' }} />
                  <Typography variant="body2" sx={{ color: '#94a3b8', '&:hover': { color: 'white' } }}>
                    Je suis une entreprise
                  </Typography>
                </Link>
              </Box>
            </Grid>
          </Grid>
          
          <Box sx={{ 
            mt: 6, 
            pt: 4, 
            borderTop: '1px solid rgba(255, 255, 255, 0.1)', 
            textAlign: 'center' 
          }}>
            <Typography variant="body2" sx={{ color: '#94a3b8' }}>
              © {new Date().getFullYear()} E_CARTES Platform. Tous droits réservés.
            </Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  )
}

export default Index