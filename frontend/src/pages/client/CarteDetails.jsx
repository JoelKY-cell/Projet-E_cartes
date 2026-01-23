import { useParams, useNavigate } from 'react-router-dom'
import {
  Container,
  Typography,
  Box,
  Paper,
  Button,
  Card,
  CardContent,
  CircularProgress
} from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import QRCode from 'react-qr-code'
import { useEffect, useState } from 'react'
import { api } from '../../services/api'

const CarteDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [carte, setCarte] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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

  if (loading) {
    return (
      <Container maxWidth="sm" sx={{ mt: 8, textAlign: 'center' }}>
        <CircularProgress />
      </Container>
    )
  }

  if (error) {
    return (
      <Container maxWidth="sm" sx={{ mt: 8 }}>
        <Typography color="error">{error}</Typography>
        <Button onClick={() => navigate('/client/mes-cartes')} sx={{ mt: 2 }}>
          Retour aux cartes
        </Button>
      </Container>
    )
  }

  return (
    <Container maxWidth="sm" sx={{ mt: 8, mb: 8 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/client/mes-cartes')}
          sx={{ mb: 3 }}
        >
          Retour
        </Button>

        <Typography variant="h4" align="center" gutterBottom>
          Votre Carte
        </Typography>

        <Card sx={{ mb: 4 }}>
          <CardContent sx={{ p: 4, textAlign: 'center' }}>
            <Box sx={{
              p: 3,
              bgcolor: 'white',
              borderRadius: 2,
              mb: 3,
              display: 'inline-block',
              border: '1px solid #e0e0e0'
            }}>
              <QRCode value={carte.code || ''} size={200} />
            </Box>

            <Box sx={{ mb: 3 }}>
              <Typography variant="h5" color="primary" gutterBottom>
                {carte.entreprise_nom || 'Entreprise'}
              </Typography>
              <Typography variant="h6" gutterBottom>
                {carte.offre_nom || 'Offre spéciale'}
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                Code: {carte.code}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Type: {carte.type}
              </Typography>
              <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                Scans: {carte.scan_count || 0} / Utilisations restantes: {carte.utilisations_restantes || 0}
              </Typography>
            </Box>

            <Typography variant="body2" color="textSecondary" sx={{ fontStyle: 'italic' }}>
              Présentez ce QR code en caisse pour bénéficier de la réduction
            </Typography>
          </CardContent>
        </Card>

        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
          <Button
            variant="outlined"
            onClick={() => navigate('/client/mes-cartes')}
            sx={{ color: '#DC2626', borderColor: '#DC2626' }}
          >
            Retour aux cartes
          </Button>
        </Box>
      </Paper>
    </Container>
  )
}

export default CarteDetails
