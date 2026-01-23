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
  Chip
} from '@mui/material'
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'
import QrCodeIcon from '@mui/icons-material/QrCode'
import api from '../../services/api'

const CartesEntreprises = ({ user }) => {
  const [cartes, setCartes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchCartes()
  }, [])

  const fetchCartes = async () => {
    try {
      // Utiliser l'endpoint spécifique pour les cartes disponibles
      const data = await api.getCartesDisponibles()
      console.log('Données reçues:', data)
      const cartesArray = data?.results ? data.results : (Array.isArray(data) ? data : [])
      console.log('Cartes disponibles:', cartesArray)
      setCartes(cartesArray)
    } catch (err) {
      console.error('Erreur:', err)
      // Si l'endpoint n'existe pas, utiliser getCartes() sans filtre
      try {
        const data = await api.getCartes()
        const cartesArray = data?.results ? data.results : (Array.isArray(data) ? data : [])
        setCartes(cartesArray)
      } catch (err2) {
        setError('Impossible de récupérer les cartes.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleAcheter = async (carteId) => {
    try {
      const response = await api.acheterCarte(carteId)
      alert('Achat validé ! Votre carte est maintenant disponible dans "Mes Cartes".')
      fetchCartes()
    } catch (err) {
      alert('Erreur lors de l\'achat: ' + (err.message || 'Erreur inconnue'))
    }
  }

  if (loading) return <Typography align="center" sx={{ mt: 8 }}>Chargement...</Typography>
  if (error) return <Typography align="center" sx={{ mt: 8, color: 'red' }}>{error}</Typography>

  return (
    <Box sx={{  pt: 2 }}>
        <Container maxWidth="lg">
          
            <Typography variant="h4" align="center" gutterBottom sx={{ mb: 4 }}>
              Cartes d'Entreprises
            </Typography>

            <Grid container spacing={3}>
              {cartes.map((carte) => (
                <Grid item xs={12} md={4} key={carte.id}>
                  <Card 
                    sx={{ 
                      height: '100%', 
                      border: '2px solid #059669',
                      borderRadius: 2,
                      boxShadow: '0 4px 6px rgba(5, 150, 105, 0.1)',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: '0 12px 24px rgba(5, 150, 105, 0.2)'
                      }
                    }}
                  >
                    <CardContent sx={{ position: 'relative' }}>
                      <Box sx={{ 
                        position: 'absolute', 
                        top: 16, 
                        right: 16,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5
                      }}>
                        <QrCodeIcon sx={{ color: '#059669', fontSize: 20 }} />
                      </Box>
                      
                      <Chip 
                        label={carte.statut === 'active' ? 'Disponible' : 'Indisponible'} 
                        color={carte.statut === 'active' ? 'success' : 'default'}
                        size="small"
                        sx={{ mb: 2 }}
                      />
                      
                      <Box sx={{ 
                        display: 'flex', 
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: 120,
                        mt: 2
                      }}>
                        <Typography variant="h5" align="center" color="primary" sx={{ fontWeight: 600 }}>
                          Carte {carte.entreprise_nom || 'Entreprise'} {carte.type}
                        </Typography>
                        <Typography variant="body2" align="center" sx={{ mt: 1, color: '#6b7280' }}>
                          {carte.offre_nom || 'Offre'} sur tous les articles
                        </Typography>
                        <Box sx={{ 
                          mt: 2, 
                          bgcolor: '#f13434', 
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
                          mt: 3,
                          bgcolor: '#059669',
                          py: 1.5,
                          borderRadius: 2,
                          fontWeight: 600,
                          '&:hover': { 
                            bgcolor: '#047857'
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
        </Container>
    </Box>
  )
}

export default CartesEntreprises
