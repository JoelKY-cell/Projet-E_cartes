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
  Button,
  Chip,
  Alert
} from '@mui/material'
import QrCodeIcon from '@mui/icons-material/QrCode'
import VisibilityIcon from '@mui/icons-material/Visibility'
import api from '../../services/api'

const MesCartes = ({ user }) => {
  const navigate = useNavigate()
  const [cartes, setCartes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const colors = ['#1976d2', '#d32f2f', '#388e3c', '#f57c00', '#7b1fa2', '#0097a7']
  const getCardColor = (index) => colors[index % colors.length]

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
                {cartes.map((carte, index) => (
                  <Grid item xs={12} md={4} key={carte.id}>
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
                        {/* Offre en haut à droite */}
                        <Box sx={{ 
                          position: 'absolute', 
                          top: 16, 
                          right: 16,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1,
                          bgcolor: `${getCardColor(index)}15`,
                          px: 2,
                          py: 0.5,
                          borderRadius: 2
                        }}>
                          <QrCodeIcon sx={{ color: getCardColor(index), fontSize: 18 }} />
                          <Typography variant="body2" fontWeight="bold" sx={{ color: getCardColor(index) }}>
                            {carte.offre_nom || 'Offre'}
                          </Typography>
                        </Box>
                        
                        {/* Statut en bas à gauche */}
                        <Chip 
                          label={carte.statut === 'active' ? 'Active' : 'Expirée'} 
                          color={carte.statut === 'active' ? 'success' : 'default'}
                          size="small"
                          sx={{ 
                            position: 'absolute',
                            bottom: 80,
                            left: 16,
                            fontWeight: 600
                          }}
                        />
                        
                        {/* Contenu principal */}
                        <Box sx={{ 
                          display: 'flex', 
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          height: 200,
                          mt: 2
                        }}>
                          <Typography variant="h4" align="center" sx={{ 
                            color: getCardColor(index),
                            fontWeight: 700,
                            mb: 2
                          }}>
                            {carte.entreprise_nom || 'Entreprise'}
                          </Typography>
                          
                          <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                            Type: {carte.type}
                          </Typography>
                          
                          <Typography variant="body2" color="textSecondary">
                            Code: {carte.code}
                          </Typography>
                        </Box>
                        
                        {/* Bouton Afficher */}
                        <Button
                          variant="contained"
                          fullWidth
                          startIcon={<VisibilityIcon />}
                          sx={{ 
                            mt: 2,
                            bgcolor: getCardColor(index),
                            py: 1.5,
                            borderRadius: 2,
                            fontWeight: 600,
                            '&:hover': { 
                              bgcolor: getCardColor(index),
                              opacity: 0.9
                            }
                          }}
                          onClick={() => navigate(`/client/carte/${carte.id}`)}
                        >
                          Afficher la carte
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

export default MesCartes
