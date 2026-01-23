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
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import QrCodeIcon from '@mui/icons-material/QrCode'
import DeleteIcon from '@mui/icons-material/Delete'
import api from '../../services/api'

const Cartes = ({ user }) => {
  const [openDialog, setOpenDialog] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    type: 'standard',
    reduction: 10,
    prix: '',
    dureeValeur: 30,
    dureeUnite: 'jours'
  })
  const [cartes, setCartes] = useState([])

  useEffect(() => {
    fetchCartes()
  }, [])

  const fetchCartes = async () => {
    try {
      setLoading(true)
      const data = await api.getCartes()
      console.log('Cartes reçues:', data)
      const cartesArray = data?.results ? data.results : (Array.isArray(data) ? data : [])
      setCartes(cartesArray)
      setError('')
    } catch (err) {
      setError('Erreur lors du chargement des cartes')
      console.error(err)
      setCartes([])
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (carteId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette carte ?')) {
      return
    }
    
    try {
      await api.deleteCarte(carteId)
      fetchCartes()
    } catch (err) {
      setError('Erreur lors de la suppression de la carte')
      console.error('Erreur:', err)
    }
  }

  const handleSubmit = async () => {
    try {
      const offreData = {
        nom: `-${formData.reduction}%`,
        type_reduction: 'pourcentage',
        reduction: formData.reduction,
        date_debut: new Date().toISOString().split('T')[0],
        date_fin: new Date(Date.now() + 365*24*60*60*1000).toISOString().split('T')[0],
        actif: true
      }
      const offre = await api.createOffre(offreData)
      
      // Convertir la durée en jours
      let dureeJours = formData.dureeValeur
      if (formData.dureeUnite === 'mois') {
        dureeJours = formData.dureeValeur * 30
      } else if (formData.dureeUnite === 'annees') {
        dureeJours = formData.dureeValeur * 365
      }
      
      const carteData = {
        nom: `Carte ${formData.type}`,
        type: formData.type,
        offre: offre.id,
        prix: parseFloat(formData.prix) || 0,
        duree_validite_jours: dureeJours
      }
      await api.createCarte(carteData)
      
      setOpenDialog(false)
      setFormData({ 
        type: 'standard', 
        reduction: 10,
        prix: '',
        dureeValeur: 30,
        dureeUnite: 'jours'
      })
      fetchCartes()
    } catch (err) {
      setError('Erreur lors de la création de la carte')
      console.error('Erreur:', err)
    }
  }

  return (
    <>
      <Box sx={{ pt: 2 }}>
        <Container maxWidth="lg">
          <Paper elevation={3} sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
              <Typography variant="h4">Mes Cartes</Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                sx={{ bgcolor: '#059669' }}
                onClick={() => setOpenDialog(true)}
              >
                Créer une carte
              </Button>
            </Box>

            {loading ? (
              <Typography align="center" sx={{ py: 4 }}>Chargement...</Typography>
            ) : error ? (
              <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>
            ) : cartes.length === 0 ? (
              <Typography align="center" sx={{ py: 4 }}>Aucune carte créée</Typography>
            ) : (
              <Grid container spacing={3}>
                {cartes.map((carte) => (
                <Grid item xs={12} md={4} key={carte.id}>
                  <Card 
                    sx={{ 
                      height: '100%', 
                      border: '2px solid #059669',
                      borderRadius: 2,
                      boxShadow: '0 4px 6px rgba(5, 150, 105, 0.1)'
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
                      
                      <Box sx={{ 
                        position: 'absolute', 
                        bottom: 16, 
                        left: 16
                      }}>
                        <IconButton
                          size="small"
                          onClick={() => handleDelete(carte.id)}
                          sx={{ 
                            bgcolor: '#fee2e2',
                            '&:hover': { bgcolor: '#fecaca' }
                          }}
                        >
                          <DeleteIcon sx={{ fontSize: 18, color: '#dc2626' }} />
                        </IconButton>
                      </Box>
                      <Chip 
                        label={carte.statut === 'active' ? 'Active' : 'Inactive'} 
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
                          Carte {carte.type}
                        </Typography>
                        <Typography variant="body2" align="center" sx={{ mt: 1, color: '#6b7280' }}>
                          {carte.offre_nom || 'Offre'} sur tous les articles
                        </Typography>
                        <Box sx={{ 
                          mt: 2, 
                          bgcolor: '#059669', 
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
                    </CardContent>
                  </Card>
                </Grid>
                ))}
              </Grid>
            )}
          </Paper>
        </Container>
      </Box>

      {/* Dialog pour créer une carte */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Créer une nouvelle carte</DialogTitle>
        <DialogContent>
          <Box component="form" sx={{ mt: 2 }}>
            <FormControl fullWidth margin="normal">
              <InputLabel>Type de carte</InputLabel>
              <Select
                value={formData.type}
                label="Type de carte"
                onChange={(e) => setFormData({...formData, type: e.target.value})}
              >
                <MenuItem value="standard">Standard</MenuItem>
                <MenuItem value="vip">VIP</MenuItem>
                <MenuItem value="premium">Premium</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth margin="normal">
              <InputLabel>Réduction (%)</InputLabel>
              <Select
                value={formData.reduction}
                label="Réduction (%)"
                onChange={(e) => setFormData({...formData, reduction: e.target.value})}
              >
                {[5, 10, 15, 20, 25, 30, 40, 50].map(val => (
                  <MenuItem key={val} value={val}>-{val}% sur tous les articles</MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="Prix (FCFA)"
              type="number"
              margin="normal"
              value={formData.prix}
              onChange={(e) => setFormData({...formData, prix: e.target.value})}
              placeholder="Ex: 5000"
              required
            />
            <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
              <TextField
                label="Durée"
                type="number"
                value={formData.dureeValeur}
                onChange={(e) => setFormData({...formData, dureeValeur: parseInt(e.target.value) || 1})}
                sx={{ flex: 1 }}
                required
              />
              <FormControl sx={{ flex: 1 }}>
                <InputLabel>Unité</InputLabel>
                <Select
                  value={formData.dureeUnite}
                  label="Unité"
                  onChange={(e) => setFormData({...formData, dureeUnite: e.target.value})}
                >
                  <MenuItem value="jours">Jours</MenuItem>
                  <MenuItem value="mois">Mois</MenuItem>
                  <MenuItem value="annees">Années</MenuItem>
                </Select>
              </FormControl>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2, p: 2, bgcolor: '#f0f9ff', borderRadius: 1 }}>
              Offre : <strong>-{formData.reduction}%</strong>
              <br />
              Durée de validité : <strong>{formData.dureeValeur} {formData.dureeUnite}</strong>
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Annuler</Button>
          <Button 
            onClick={handleSubmit}
            variant="contained"
            sx={{ bgcolor: '#059669' }}
          >
            Créer la carte
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default Cartes