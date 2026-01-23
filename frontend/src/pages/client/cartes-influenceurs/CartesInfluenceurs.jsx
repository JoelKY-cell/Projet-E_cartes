import { useState, useEffect } from 'react'
import {
  Container,
  Typography,
  Box,
  Paper,
  Grid,
  Card,
  CardContent,
  Button,
  Avatar,
  Chip
} from '@mui/material'
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'
import PeopleIcon from '@mui/icons-material/People'
import QrCodeIcon from '@mui/icons-material/QrCode'
import api from '../../../services/api'

const CartesInfluenceurs = ({ user }) => {
  const [cartes, setCartes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const colors = ['#1976d2', '#d32f2f', '#388e3c', '#f57c00', '#7b1fa2', '#0097a7']
  const getCardColor = (index) => colors[index % colors.length]

  useEffect(() => {
    fetchCartesInfluenceurs()
  }, [])

  const fetchCartesInfluenceurs = async () => {
    try {
      // Récupérer les cartes créées suite aux partenariats acceptés
      const data = await api.getCartesInfluenceurs()
      console.log('Cartes influenceurs:', data)
      const cartesArray = data?.results ? data.results : (Array.isArray(data) ? data : [])
      setCartes(cartesArray)
    } catch (err) {
      console.error('Erreur:', err)
      setError('Impossible de récupérer les cartes d\'influenceurs.')
    } finally {
      setLoading(false)
    }
  }

  const handleAcheter = async (carteId) => {
    try {
      const response = await api.acheterCarte(carteId)
      alert('Achat validé ! Votre carte est maintenant disponible dans "Mes Cartes".')
      fetchCartesInfluenceurs()
    } catch (err) {
      alert('Erreur lors de l\'achat: ' + (err.message || 'Erreur inconnue'))
    }
  }

  if (loading) return <Typography align="center" sx={{ mt: 8 }}>Chargement...</Typography>
  if (error) return <Typography align="center" sx={{ mt: 8, color: 'red' }}>{error}</Typography>

  return (
    <Box sx={{ pt: 2 }}>
      <Container maxWidth="lg">
        <Typography variant="h4" align="center" gutterBottom sx={{ mb: 4 }}>
          Cartes d'Influenceurs
        </Typography>

        {cartes.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="h6" color="textSecondary">
              Aucune carte d'influenceur disponible pour le moment
            </Typography>
            <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
              Les cartes apparaîtront ici lorsque les influenceurs accepteront des partenariats
            </Typography>
          </Paper>
        ) : (
          <Grid container spacing={3}>
            {cartes.map((carte, index) => (
              <Grid item xs={12} md={6} lg={4} key={carte.id}>
                <Card sx={{ 
                  height: '100%',
                  border: `3px solid ${getCardColor(index)}`,
                  borderRadius: 3,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: `0 12px 24px ${getCardColor(index)}40`
                  }
                }}>
                  <CardContent sx={{ position: 'relative', p: 3 }}>
                    <Box sx={{ 
                      position: 'absolute', 
                      top: 16, 
                      right: 16,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5
                    }}>
                      <QrCodeIcon sx={{ color: getCardColor(index), fontSize: 20 }} />
                    </Box>

                    <Chip 
                      label="Disponible" 
                      color="success"
                      size="small"
                      sx={{ mb: 2 }}
                    />

                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, mt: 2 }}>
                      <Avatar sx={{ mr: 2, bgcolor: getCardColor(index), width: 50, height: 50 }}>
                        {carte.influenceur_nom?.[0] || 'I'}
                      </Avatar>
                      <Box>
                        <Typography fontWeight="600">{carte.influenceur_nom || 'Influenceur'}</Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <PeopleIcon sx={{ fontSize: 14, mr: 0.5, color: getCardColor(index) }} />
                          <Typography variant="body2" color="textSecondary">
                            {carte.communaute || 'Communauté'}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>

                    <Box sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      height: 120,
                      mb: 2
                    }}>
                      <Typography variant="h5" align="center" sx={{ 
                        color: getCardColor(index),
                        fontWeight: 700,
                        mb: 1
                      }}>
                        Carte {carte.entreprise_nom || 'Entreprise'} {carte.type || 'Entreprise'} 
                      </Typography>
                      <Typography align="center" variant="body2" color="textSecondary">
                        {carte.offre_nom || 'Offre spéciale'} sur tous les articles
                      </Typography>
                    </Box>

                    <Box sx={{ 
                      display: 'flex',
                      justifyContent: 'center',
                      mb: 3
                    }}>
                      <Box sx={{ 
                        bgcolor: getCardColor(index),
                        color: 'white', 
                        px: 3, 
                        py: 1, 
                        borderRadius: 2,
                        fontWeight: 'bold'
                      }}>
                        <Typography variant="h6" align="center">
                          {carte.prix ? `${carte.prix.toLocaleString()} FCFA` : 'Prix non défini'}
                        </Typography>
                      </Box>
                    </Box>

                    <Button
                      variant="contained"
                      fullWidth
                      startIcon={<ShoppingCartIcon />}
                      sx={{ 
                        bgcolor: getCardColor(index),
                        py: 1.5,
                        borderRadius: 2,
                        fontWeight: 600,
                        '&:hover': { 
                          bgcolor: getCardColor(index),
                          opacity: 0.9
                        }
                      }}
                      onClick={() => handleAcheter(carte.id)}
                    >
                      Acheter
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Container>
    </Box>
  )
}

export default CartesInfluenceurs