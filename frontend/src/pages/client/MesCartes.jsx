import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Container,
  Typography,
  Box,
  Grid,
  Button,
  Alert
} from '@mui/material'
import VisibilityIcon from '@mui/icons-material/Visibility'
import api from '../../services/api'
import CarteDisplay from '../../components/CarteDisplay'

const MesCartes = ({ user }) => {
  const navigate = useNavigate()
  const [cartes, setCartes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchCartes()
  }, [])

  const fetchCartes = async () => {
    try {
      const data = await api.getCartes()
      const cartesArray = data?.results ? data.results : (Array.isArray(data) ? data : [])
      setCartes(cartesArray)
    } catch (err) {
      setError('Impossible de récupérer vos cartes.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box sx={{ pt: 2 }}>
        <Container maxWidth="lg">
          {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
          
            <Typography variant="h4" align="center" gutterBottom sx={{ mb: 4 }}>
              Mes Cartes
            </Typography>

            {loading ? (
              <Typography align="center" sx={{ py: 8 }}>
                
              </Typography>
            ) : cartes.length === 0 ? (
              <Typography align="center" color="textSecondary" sx={{ py: 8 }}>
                Vous n'avez aucune carte pour le moment.
              </Typography>
            ) : (
              <Grid container spacing={3}>
                {cartes.map((carte) => (
                  <Grid item xs={12} sm={7} md={5} key={carte.id}>
                    <CarteDisplay 
                      carte={carte}
                      hidePrix={true}
                      actionButton={
                        <Button
                          variant="contained"
                          startIcon={<VisibilityIcon />}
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
                          onClick={() => navigate(`/client/carte/${carte.id}`)}
                        >
                          Afficher
                        </Button>
                      }
                    />
                  </Grid>
                ))}
              </Grid>
            )}

        </Container>
    </Box>
  )
}

export default MesCartes
