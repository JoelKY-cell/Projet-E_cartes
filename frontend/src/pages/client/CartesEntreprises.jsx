import { useState, useEffect } from 'react'
import {
  Container,
  Typography,
  Box,
  Grid,
  Button,
  Chip
} from '@mui/material'
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'
import api from '../../services/api'
import CarteDisplay from '../../components/CarteDisplay'

const CartesEntreprises = ({ user }) => {
  const [cartes, setCartes] = useState([])
  const [mesCartes, setMesCartes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchCartes()
    fetchMesCartes()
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

  const fetchMesCartes = async () => {
    try {
      const data = await api.getCartes()
      const cartesArray = data?.results ? data.results : (Array.isArray(data) ? data : [])
      setMesCartes(cartesArray)
    } catch (err) {
      console.error('Erreur lors de la récupération des cartes possédées:', err)
    }
  }

  const isPossede = (carteId) => {
    return mesCartes.some(c => c.carte_template === carteId || c.id === carteId)
  }

  const handleAcheter = async (carteId) => {
    if (isPossede(carteId)) {
      alert('Vous possédez déjà cette carte !')
      return
    }
    
    try {
      const response = await api.acheterCarte(carteId)
      alert('Achat validé ! Votre carte est maintenant disponible dans "Mes Cartes".')
      fetchCartes()
      fetchMesCartes()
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
              {cartes.map((carte) => {
                const possede = isPossede(carte.id)
                return (
                <Grid item xs={12} sm={7} md={5} key={carte.id}>
                  <CarteDisplay 
                    carte={carte}
                    actionButton={
                      possede ? (
                        <Chip
                          label="Possédé"
                          color="success"
                          sx={{ 
                            fontWeight: 600,
                            px: 2,
                            py: 1.5
                          }}
                        />
                      ) : (
                        <Button
                          variant="contained"
                          startIcon={<ShoppingCartIcon />}
                          sx={{ 
                            bgcolor: '#059669',
                            px: 2,
                            py: 1,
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
                      )
                    }
                  />
                </Grid>
              )})}
            </Grid>
        </Container>
    </Box>
  )
}

export default CartesEntreprises
