import { useParams, useNavigate } from 'react-router-dom'
import {
  Container,
  Typography,
  Box,
  Paper,
  Button,
  Card,
  CardContent,
  CircularProgress,
  useMediaQuery,
  useTheme
} from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import QRCode from 'react-qr-code'
import { useEffect, useState } from 'react'
import { api } from '../../services/api'

const CarteDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const [carte, setCarte] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [qrSize, setQrSize] = useState(280)

  useEffect(() => {
    const updateQrSize = () => {
      if (window.innerWidth < 600) {
        setQrSize(120)
      } else if (window.innerWidth < 900) {
        setQrSize(180)
      } else {
        setQrSize(280)
      }
    }
    updateQrSize()
    window.addEventListener('resize', updateQrSize)
    return () => window.removeEventListener('resize', updateQrSize)
  }, [])

  useEffect(() => {
    const fetchCarte = async () => {
      try {
        const data = await api.getCarte(id)
        setCarte(data)
      } catch (err) {
        setError('Impossible de récupérer les informations de la carte.')
      } finally {
        setLoading(false)
      }
    }

    fetchCarte()
  }, [id])

  const getCardGradient = (type, nom) => {
    // Cartes de partenariat en vert
    if (nom?.toLowerCase().includes('partenariat')) {
      return 'linear-gradient(135deg, #059669 0%, #047857 100%)'
    }
    
    switch(type?.toLowerCase()) {
      case 'standard':
        return 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)'
      case 'vip':
        return 'linear-gradient(135deg, #1f2937 0%, #4b5563 100%)'
      case 'premium':
        return 'linear-gradient(135deg, #b45309 0%, #fbbf24 100%)'
      default:
        return 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)'
    }
  }

  if (loading) {
    return (
      <Container maxWidth="sm" sx={{ mt: { xs: 7, md: 8 }, textAlign: 'center' }}>
        <CircularProgress />
      </Container>
    )
  }

  if (error) {
    return (
      <Container maxWidth="sm" sx={{ mt: { xs: 7, md: 8 } }}>
        <Typography color="error">{error}</Typography>
        <Button onClick={() => navigate('/client/mes-cartes')} sx={{ mt: 2 }}>
          Retour aux cartes
        </Button>
      </Container>
    )
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#f8fafc', py: { xs: 1, md: 2 } }}>
      <Container maxWidth="lg">
        <Paper elevation={3} sx={{ p: { xs: 2, md: 3 } }}>
          <Typography variant={{ xs: 'h6', md: 'h5' }} align="center" gutterBottom sx={{ mb: { xs: 2, md: 3 } }}>
            Votre Carte
          </Typography>

          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <Box 
              sx={{ 
                position: 'relative',
                width: '100%',
                maxWidth: { xs: '100%', md: 750 },
                height: { xs: 200, sm: 280, md: 380 },
                borderRadius: 3,
                background: getCardGradient(carte.type, carte.carte_template_nom),
                boxShadow: '0 8px 20px rgba(0, 0, 0, 0.25)',
                p: { xs: 2, md: 3 },
                color: 'white',
                overflow: 'hidden'
              }}
            >
              {/* Cercles décoratifs */}
              <Box sx={{ 
                position: 'absolute',
                width: { xs: 200, md: 350 },
                height: { xs: 200, md: 350 },
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.1)',
                top: { xs: -80, md: -120 },
                right: { xs: -80, md: -120 }
              }} />
              <Box sx={{ 
                position: 'absolute',
                width: { xs: 150, md: 250 },
                height: { xs: 150, md: 250 },
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.08)',
                bottom: { xs: -50, md: -80 },
                left: { xs: -50, md: -80 }
              }} />

              {/* QR Code grand à droite */}
              <Box sx={{ 
                position: 'absolute',
                top: '50%',
                right: { xs: 10, sm: 20, md: 30 },
                transform: 'translateY(-50%)',
                bgcolor: 'white',
                borderRadius: { xs: 2, md: 3 },
                p: { xs: 0.8, sm: 1, md: 1.5 },
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <QRCode 
                  value={carte.code_unique || carte.code || ''} 
                  size={qrSize}
                  level="H" 
                />
              </Box>

              {/* Contenu de la carte */}
              <Box sx={{ position: 'relative', zIndex: 1, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', maxWidth: { xs: '55%', md: '50%' } }}>
                <Box>
                  <Typography variant={{ xs: 'body1', sm: 'h6', md: 'h4' }} sx={{ fontWeight: 700, mb: { xs: 0.5, md: 1.5 } }}>
                    Carte {carte.type}
                  </Typography>
                  <Typography variant={{ xs: 'caption', sm: 'body2', md: 'h6' }} sx={{ opacity: 0.95, mb: { xs: 0.3, md: 0.5 }, display: { xs: 'none', sm: 'block' } }}>
                    {carte.carte_template_nom || carte.entreprise_nom || 'Entreprise'}
                  </Typography>
                  <Typography variant={{ xs: 'caption', sm: 'body2', md: 'body1' }} sx={{ opacity: 0.9, display: { xs: 'none', sm: 'block' } }}>
                    {carte.offre_nom || 'Offre spéciale'}
                  </Typography>
                </Box>

                {/* Numéro de carte */}
                <Typography variant={{ xs: 'body2', sm: 'body1', md: 'h5' }} sx={{ letterSpacing: { xs: 2, md: 5 }, fontWeight: 500, my: { xs: 1, md: 2 } }}>
                  •••• {carte.id.toString().padStart(4, '0')}
                </Typography>

                {/* Informations bas de carte */}
                <Box>
                  <Typography variant="caption" sx={{ opacity: 0.7, textTransform: 'uppercase', fontSize: { xs: '0.6rem', md: '0.7rem' } }}>
                    Scans
                  </Typography>
                  <Typography variant={{ xs: 'h6', md: 'h5' }} sx={{ fontWeight: 700 }}>
                    {carte.scan_count || 0}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'center', mt: { xs: 2, md: 3 } }}>
            <Button
              variant="outlined"
              onClick={() => navigate('/client/mes-cartes')}
              sx={{ color: '#DC2626', borderColor: '#DC2626' }}
              size="medium"
            >
              Retour aux cartes
            </Button>
          </Box>
        </Paper>
      </Container>
    </Box>
  )
}

export default CarteDetails
