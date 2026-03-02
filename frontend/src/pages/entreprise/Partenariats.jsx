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
  Avatar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment,
  Tabs,
  Tab,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import PeopleIcon from '@mui/icons-material/People'
import HandshakeIcon from '@mui/icons-material/Handshake'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import CancelIcon from '@mui/icons-material/Cancel'
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty'
import { api } from '../../services/api'

const Partenariats = ({ user }) => {
  const [tabValue, setTabValue] = useState(0)
  const [openDialog, setOpenDialog] = useState(false)
  const [openDetailsDialog, setOpenDetailsDialog] = useState(false)
  const [selectedPartenariat, setSelectedPartenariat] = useState(null)
  const [influenceurs, setInfluenceurs] = useState([])
  const [partenariats, setPartenariats] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [selectedInfluenceur, setSelectedInfluenceur] = useState(null)
  const [formData, setFormData] = useState({
    typeCommission: 'pourcentage',
    valeurCommission: 1,
    nombreUtilisations: 20,
    dureeValeur: 6,
    dureeUnite: 'mois',
    reduction: 10
  })
  const [offres, setOffres] = useState([])

  useEffect(() => {
    fetchInfluenceurs()
    fetchPartenariats()
    fetchOffres()
  }, [])

  const fetchInfluenceurs = async () => {
    try {
      setLoading(true)
      const response = await fetch('http://192.168.43.35:8000/api/influenceurs/', {
        headers: {
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem('user')).access}`
        }
      })
      const data = await response.json()
      setInfluenceurs(Array.isArray(data) ? data : data.results || [])
    } catch (err) {
      console.error('Erreur:', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchPartenariats = async () => {
    try {
      const data = await api.getPartenariats()
      console.log('Partenariats reçus:', data)
      setPartenariats(Array.isArray(data) ? data : data.results || [])
    } catch (err) {
      console.error('Erreur:', err)
    }
  }

  const fetchOffres = async () => {
    try {
      const data = await api.getOffres()
      setOffres(Array.isArray(data) ? data : data.results || [])
    } catch (err) {
      console.error('Erreur:', err)
    }
  }

  const handleProposerPartenariat = (influenceur) => {
    setSelectedInfluenceur(influenceur)
    setOpenDialog(true)
  }

  const handleVoirDetails = (partenariat) => {
    setSelectedPartenariat(partenariat)
    setOpenDetailsDialog(true)
  }

  const handleSubmit = async () => {
    try {
      // Vérifier si l'offre existe déjà
      let offre = offres.find(o => o.reduction === formData.reduction)
      
      if (!offre) {
        // Calculer la date de fin de l'offre (même durée que le partenariat)
        const offreDebut = new Date()
        const offreFin = new Date(offreDebut)
        
        if (formData.dureeUnite === 'jours') {
          offreFin.setDate(offreFin.getDate() + parseInt(formData.dureeValeur))
        } else if (formData.dureeUnite === 'mois') {
          offreFin.setMonth(offreFin.getMonth() + parseInt(formData.dureeValeur))
        } else if (formData.dureeUnite === 'ans') {
          offreFin.setFullYear(offreFin.getFullYear() + parseInt(formData.dureeValeur))
        }
        
        // Créer l'offre seulement si elle n'existe pas
        const offreData = {
          nom: `-${formData.reduction}%`,
          type_reduction: 'pourcentage',
          reduction: formData.reduction,
          date_debut: offreDebut.toISOString().split('T')[0],
          date_fin: offreFin.toISOString().split('T')[0],
          actif: true
        }
        offre = await api.createOffre(offreData)
      }
      
      const today = new Date()
      const dateFin = new Date(today)
      
      // Calculer la date de fin en fonction de l'unité
      if (formData.dureeUnite === 'jours') {
        dateFin.setDate(dateFin.getDate() + parseInt(formData.dureeValeur))
      } else if (formData.dureeUnite === 'mois') {
        dateFin.setMonth(dateFin.getMonth() + parseInt(formData.dureeValeur))
      } else if (formData.dureeUnite === 'ans') {
        dateFin.setFullYear(dateFin.getFullYear() + parseInt(formData.dureeValeur))
      }
      
      const partenariatData = {
        influenceur: selectedInfluenceur.id,
        type_commission: formData.typeCommission,
        valeur_commission: parseFloat(formData.valeurCommission),
        offre: offre.id,
        date_debut: today.toISOString().split('T')[0],
        date_fin: dateFin.toISOString().split('T')[0]
      }
      
      if (formData.typeCommission === 'montant_fixe') {
        partenariatData.nombre_utilisations = parseInt(formData.nombreUtilisations)
      }
      
      await api.createPartenariat(partenariatData)
      alert('Partenariat proposé avec succès !')
      setOpenDialog(false)
      setFormData({
        typeCommission: 'pourcentage',
        valeurCommission: 1,
        nombreUtilisations: 20,
        dureeValeur: 6,
        dureeUnite: 'mois',
        reduction: 10
      })
      fetchPartenariats()
      fetchOffres()
    } catch (err) {
      alert('Erreur lors de la proposition')
      console.error(err)
    }
  }

  const handleUpdateStatut = async (id, statut) => {
    try {
      await api.updatePartenariat(id, { statut })
      alert('Statut mis à jour')
      fetchPartenariats()
    } catch (err) {
      alert('Erreur lors de la mise à jour')
    }
  }

  const getStatutChip = (statut) => {
    const config = {
      en_cours: { label: 'En cours', color: 'success', icon: <CheckCircleIcon /> },
      demande: { label: 'Demandé', color: 'warning', icon: <HourglassEmptyIcon /> },
      annule: { label: 'Refusé', color: 'error', icon: <CancelIcon /> },
      termine: { label: 'Terminé', color: 'default', icon: <CancelIcon /> }
    }
    const { label, color, icon } = config[statut] || config.demande
    return <Chip label={label} color={color} size="small" icon={icon} />
  }

  const filteredInfluenceurs = influenceurs.filter(inf => 
    inf.user?.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inf.user?.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inf.pseudo?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <Box sx={{ pt: 2 }}>
      <Container maxWidth="lg">
          <Typography variant="h4" align="center" gutterBottom sx={{ mb: 3 }}>
            Partenariats
          </Typography>

          <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}>
            <Tab label="Mes Partenariats" />
            <Tab label="Proposer un partenariat" />
          </Tabs>

          {tabValue === 0 && (
            <Box>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Influenceur</TableCell>
                      <TableCell>Type Commission</TableCell>
                      <TableCell>Valeur</TableCell>
                      <TableCell>Offre</TableCell>
                      <TableCell>Statut</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {partenariats.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center">
                          Aucun partenariat
                        </TableCell>
                      </TableRow>
                    ) : (
                      partenariats.map((p) => (
                        <TableRow key={p.id}>
                          <TableCell>{p.influenceur_pseudo || 'N/A'}</TableCell>
                          <TableCell>
                            {p.type_commission === 'pourcentage' ? 'Pourcentage' : 'Montant fixe'}
                          </TableCell>
                          <TableCell>
                            {p.type_commission === 'pourcentage' 
                              ? `${p.valeur_commission}% par utilisation` 
                              : `${p.valeur_commission} FCFA pour ${p.nombre_utilisations} utilisations`}
                          </TableCell>
                          <TableCell>
                            {p.offre_nom ? `Réduction de ${p.offre_nom} sur tous les articles` : 'N/A'}
                          </TableCell>
                          <TableCell>{getStatutChip(p.statut)}</TableCell>
                          <TableCell>
                            <Button 
                              size="small" 
                              variant="outlined"
                              onClick={() => handleVoirDetails(p)}
                            >
                              Détails
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}

          {tabValue === 1 && (
            <Box>
              <TextField
                fullWidth
                placeholder="Rechercher un influenceur..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                sx={{ mb: 4 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  )
                }}
              />

              {loading ? (
                <Typography align="center" sx={{ py: 4 }}>Chargement...</Typography>
              ) : filteredInfluenceurs.length === 0 ? (
                <Typography align="center" sx={{ py: 4 }}>Aucun influenceur trouvé</Typography>
              ) : (
                <Grid container spacing={3}>
                  {filteredInfluenceurs.map((influenceur) => (
                    <Grid item xs={12} sm={6} md={4} key={influenceur.id}>
                      <Card 
                        sx={{ 
                          height: '100%',
                          border: '2px solid #e5e7eb',
                          borderRadius: 2,
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            transform: 'translateY(-4px)',
                            boxShadow: '0 12px 24px rgba(0,0,0,0.1)',
                            borderColor: '#059669'
                          }
                        }}
                      >
                        <CardContent sx={{ textAlign: 'center', p: 3 }}>
                          <Avatar
                            src={influenceur.user?.photo}
                            sx={{ 
                              width: 100, 
                              height: 100, 
                              mx: 'auto', 
                              mb: 2,
                              bgcolor: '#059669'
                            }}
                          >
                            {influenceur.pseudo?.[0] || influenceur.user?.prenom?.[0] || 'I'}
                          </Avatar>
                          
                          <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                            {influenceur.pseudo || `${influenceur.user?.prenom} ${influenceur.user?.nom}`}
                          </Typography>
                          
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                            <PeopleIcon sx={{ fontSize: 20, color: '#6b7280', mr: 0.5 }} />
                            <Typography variant="body2" color="text.secondary">
                              {influenceur.abonnes?.toLocaleString() || 0} abonnés
                            </Typography>
                          </Box>
                          
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            {influenceur.plateforme || 'Plateforme'}
                          </Typography>
                          
                          <Button
                            variant="contained"
                            fullWidth
                            startIcon={<HandshakeIcon />}
                            sx={{ 
                              bgcolor: '#059669',
                              '&:hover': { bgcolor: '#047857' }
                            }}
                            onClick={() => handleProposerPartenariat(influenceur)}
                          >
                            Proposer un partenariat
                          </Button>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}
            </Box>
          )}
        
      </Container>

      {/* Dialog pour proposer un partenariat */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Proposer un partenariat à {selectedInfluenceur?.pseudo || selectedInfluenceur?.user?.prenom}
        </DialogTitle>
        <DialogContent>
          <Box component="form" sx={{ mt: 2 }}>
            <FormControl fullWidth margin="normal">
              <InputLabel>Type de commission</InputLabel>
              <Select
                value={formData.typeCommission}
                label="Type de commission"
                onChange={(e) => setFormData({...formData, typeCommission: e.target.value})}
              >
                <MenuItem value="pourcentage">Pourcentage par utilisation</MenuItem>
                <MenuItem value="montant_fixe">Montant fixe</MenuItem>
              </Select>
            </FormControl>

            {formData.typeCommission === 'pourcentage' ? (
              <FormControl fullWidth margin="normal">
                <InputLabel>Pourcentage par utilisation</InputLabel>
                <Select
                  value={formData.valeurCommission}
                  label="Pourcentage par utilisation"
                  onChange={(e) => setFormData({...formData, valeurCommission: e.target.value})}
                >
                  {[1, 2, 3, 5, 10, 15, 20].map(val => (
                    <MenuItem key={val} value={val}>{val}% par utilisation</MenuItem>
                  ))}
                </Select>
              </FormControl>
            ) : (
              <>
                <TextField
                  fullWidth
                  label="Montant (FCFA)"
                  type="number"
                  margin="normal"
                  value={formData.valeurCommission}
                  onChange={(e) => setFormData({...formData, valeurCommission: e.target.value})}
                  placeholder="Ex: 5000"
                  inputProps={{ min: 0, step: 100 }}
                />
                <FormControl fullWidth margin="normal">
                  <InputLabel>Nombre d'utilisations</InputLabel>
                  <Select
                    value={formData.nombreUtilisations}
                    label="Nombre d'utilisations"
                    onChange={(e) => setFormData({...formData, nombreUtilisations: e.target.value})}
                  >
                    {[10, 20, 30, 50, 100].map(val => (
                      <MenuItem key={val} value={val}>{val} utilisations</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </>
            )}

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

            <FormControl fullWidth margin="normal" required>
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

            <Typography variant="body2" color="text.secondary" sx={{ mt: 2, p: 2, bgcolor: '#f0f9ff', borderRadius: 1 }}>
              {formData.typeCommission === 'pourcentage' ? (
                <><strong>{formData.valeurCommission}% de commission sur chaque utilisation</strong><br/>Offre: <strong>-{formData.reduction}%</strong></>
              ) : (
                <><strong>{formData.valeurCommission.toLocaleString()} FCFA pour {formData.nombreUtilisations} utilisations</strong><br/>Offre: <strong>-{formData.reduction}%</strong></>
              )}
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
            Proposer le partenariat
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog pour voir les détails d'un partenariat */}
      <Dialog open={openDetailsDialog} onClose={() => setOpenDetailsDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ pb: 1 }}>
          Détails du partenariat
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          {selectedPartenariat && (
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Typography variant="caption" color="text.secondary">Influenceur</Typography>
                <Typography variant="body1" fontWeight="600">{selectedPartenariat.influenceur_pseudo || 'N/A'}</Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">Type de commission</Typography>
                <Typography variant="body2">
                  {selectedPartenariat.type_commission === 'pourcentage' ? 'Pourcentage' : 'Montant fixe'}
                </Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">Statut</Typography>
                <Box sx={{ mt: 0.5 }}>
                  {getStatutChip(selectedPartenariat.statut)}
                </Box>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="caption" color="text.secondary">Valeur de la commission</Typography>
                <Typography variant="body2">
                  {selectedPartenariat.type_commission === 'pourcentage' 
                    ? `${selectedPartenariat.valeur_commission}% par utilisation` 
                    : `${selectedPartenariat.valeur_commission} FCFA pour ${selectedPartenariat.nombre_utilisations} utilisations`}
                </Typography>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="caption" color="text.secondary">Offre</Typography>
                <Typography variant="body2">
                  Réduction de {selectedPartenariat.offre_nom || 'N/A'} sur tous les articles
                </Typography>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="caption" color="text.secondary">Durée du partenariat</Typography>
                <Typography variant="body2">
                  Du {selectedPartenariat.date_debut ? new Date(selectedPartenariat.date_debut).toLocaleDateString('fr-FR') : 'N/A'} au {selectedPartenariat.date_fin ? new Date(selectedPartenariat.date_fin).toLocaleDateString('fr-FR') : 'N/A'}
                </Typography>
              </Grid>

              <Grid item xs={12}>
                <Paper sx={{ p: 2, bgcolor: '#f0f9ff', borderRadius: 1 }}>
                  <Typography variant="body2" color="primary" fontWeight="600">
                    {selectedPartenariat.type_commission === 'pourcentage' ? (
                      `${selectedPartenariat.valeur_commission}% de commission sur chaque utilisation`
                    ) : (
                      `${selectedPartenariat.valeur_commission?.toLocaleString()} FCFA pour ${selectedPartenariat.nombre_utilisations} utilisations`
                    )}
                  </Typography>
                </Paper>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpenDetailsDialog(false)} variant="contained">
            Fermer
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default Partenariats
