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
import CarteDisplay from '../../components/CarteDisplay'

const Cartes = ({ user }) => {
  const [openDialog, setOpenDialog] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    type: 'standard',
    reduction: 10,
    prix: '',
    dureeValeur: 1,
    dureeUnite: 'mois'
  })
  const [cartes, setCartes] = useState([])
  const [offres, setOffres] = useState([])

  useEffect(() => {
    fetchCartes()
    fetchOffres()
  }, [])

  const fetchOffres = async () => {
    try {
      const data = await api.getOffres()
      const offresArray = data?.results ? data.results : (Array.isArray(data) ? data : [])
      setOffres(offresArray)
    } catch (err) {
      console.error('Erreur offres:', err)
    }
  }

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

  const handleSubmit = async () => {
    try {
      // Vérifier si l'offre existe déjà
      let offre = offres.find(o => o.reduction === formData.reduction)
      
      if (!offre) {
        // Créer l'offre seulement si elle n'existe pas
        const offreData = {
          nom: `-${formData.reduction}%`,
          type_reduction: 'pourcentage',
          reduction: formData.reduction,
          date_debut: new Date().toISOString().split('T')[0],
          date_fin: new Date(Date.now() + 365*24*60*60*1000).toISOString().split('T')[0],
          actif: true
        }
        offre = await api.createOffre(offreData)
      }
      
      // Convertir la durée en jours
      let dureeJours = formData.dureeValeur
      if (formData.dureeUnite === 'mois') {
        dureeJours = formData.dureeValeur * 30
      } else if (formData.dureeUnite === 'ans') {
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
        dureeValeur: 1,
        dureeUnite: 'mois'
      })
      fetchCartes()
      fetchOffres()
    } catch (err) {
      setError('Erreur lors de la création de la carte')
      console.error('Erreur:', err)
    }
  }

  return (
    <>
      <Box sx={{ pt: 2 }}>
        <Container maxWidth="lg">
        
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
              <Typography align="center" variant="h4">Mes Cartes</Typography>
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
                <Grid item xs={12} sm={6} md={4} key={carte.id}>
                  <CarteDisplay 
                    carte={carte}
                    showDelete={true}
                    onDelete={handleDelete}
                  />
                </Grid>
                ))}
              </Grid>
            )}
          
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
                onChange={(e) => setFormData({...formData, dureeValeur: e.target.value === '' ? '' : parseInt(e.target.value)})}
                sx={{ flex: 1 }}
                inputProps={{ min: 1 }}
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
                  <MenuItem value="ans">Ans</MenuItem>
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