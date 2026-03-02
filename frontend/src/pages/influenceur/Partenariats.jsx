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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Fade,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  InputAdornment
} from '@mui/material'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import PendingIcon from '@mui/icons-material/Pending'
import CancelIcon from '@mui/icons-material/Cancel'
import AddIcon from '@mui/icons-material/Add'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import { keyframes } from '@emotion/react'
import api from '../../services/api'

const floatAnimation = keyframes`
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-5px);
  }
`

// Composant pour les actions de partenariat
const PartenariatActions = ({ partenariat, onAccepter, onRefuser }) => {
  const [prix, setPrix] = useState('')
  const [showPrixField, setShowPrixField] = useState(false)

  const handleAccepterClick = () => {
    if (!showPrixField) {
      setShowPrixField(true)
      return
    }
    onAccepter(partenariat.id, parseFloat(prix))
  }

  return (
    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
      {showPrixField && (
        <TextField
          label="Prix de la carte"
          type="number"
          value={prix}
          onChange={(e) => setPrix(e.target.value)}
          size="small"
          sx={{ minWidth: 150 }}
          InputProps={{
            endAdornment: <InputAdornment position="end">FCFA</InputAdornment>
          }}
          placeholder="Ex: 5000"
          required
        />
      )}
      <Button 
        variant="contained" 
        sx={{ 
          bgcolor: '#10B981', 
          borderRadius: '50px', 
          px: 4, 
          '&:hover': { bgcolor: '#059669' } 
        }} 
        onClick={handleAccepterClick}
      >
        {showPrixField ? 'Confirmer' : 'Accepter'}
      </Button>
      <Button 
        variant="outlined" 
        color="error" 
        sx={{ borderRadius: '50px', px: 4 }} 
        onClick={() => onRefuser(partenariat.id)}
      >
        Refuser
      </Button>
    </Box>
  )
}

const Partenariats = ({ user }) => {
  const navigate = useNavigate()
  const [filtre, setFiltre] = useState('tous')
  const [openDialog, setOpenDialog] = useState(false)
  const [openDetailsDialog, setOpenDetailsDialog] = useState(false)
  const [selectedPartenariat, setSelectedPartenariat] = useState(null)
  const [loading, setLoading] = useState(true)
  const [partenariats, setPartenariats] = useState([])
  const [stats, setStats] = useState({
    total: 0,
    actifs: 0,
    revenusTotaux: 'O F',
    scansTotaux: 0,
    tauxAcceptation: '0%'
  })

  useEffect(() => {
    fetchPartenariats()
  }, [])

  const fetchPartenariats = async () => {
    try {
      setLoading(true)
      const data = await api.getPartenariats()
      const partenariatsList = data?.results ? data.results : (Array.isArray(data) ? data : [])
      console.log('Partenariats reçus:', partenariatsList)
      setPartenariats(partenariatsList)
      
      // Récupérer les statistiques depuis l'API
      try {
        const statsData = await api.getStatistiquesInfluenceur()
        console.log('Statistiques reçues:', statsData)
        const actifs = partenariatsList.filter(p => p.statut === 'en_cours').length
        const total = partenariatsList.length
        setStats({
          total,
          actifs,
          revenusTotaux: (statsData.totalCommission || 0).toLocaleString() + ' FCFA',
          scansTotaux: statsData.totalScans || 0,
          tauxAcceptation: total > 0 ? Math.round((actifs / total) * 100) + '%' : '0%'
        })
      } catch (statsError) {
        console.error('Erreur lors du chargement des statistiques:', statsError)
        const actifs = partenariatsList.filter(p => p.statut === 'en_cours').length
        const total = partenariatsList.length
        setStats({
          total,
          actifs,
          revenusTotaux: '0 FCFA',
          scansTotaux: 0,
          tauxAcceptation: total > 0 ? Math.round((actifs / total) * 100) + '%' : '0%'
        })
      }
    } catch (err) {
      console.error('Erreur lors du chargement des partenariats:', err)
      setPartenariats([])
    } finally {
      setLoading(false)
    }
  }

  const filteredPartenariats = partenariats.filter(p => {
    if (filtre === 'tous') return true
    if (filtre === 'actifs') return p.statut === 'en_cours'
    if (filtre === 'demandes') return p.statut === 'demande'
    if (filtre === 'refuses') return p.statut === 'annule'
    return true
  })
  const getStatutChip = (statut) => {
    const config = {
      en_cours: { label: 'En cours', color: 'success', icon: <CheckCircleIcon /> },
      demande: { label: 'En attente', color: 'warning', icon: <PendingIcon /> },
      annule: { label: 'Refusé', color: 'error', icon: <CancelIcon /> },
      termine: { label: 'Terminé', color: 'default', icon: <CancelIcon /> }
    }
    const { label, color, icon } = config[statut] || config.demande
    return <Chip label={label} color={color} size="small" icon={icon} />
  }
  
  const handleAnnuler = async (id) => {
    try {
      await api.updatePartenariat(id, { statut: 'termine' })
      fetchPartenariats()
    } catch (err) {
      console.error('Erreur:', err)
    }
  }
  
  const handleAccepter = async (id, prix) => {
    if (!prix || prix <= 0) {
      alert('Veuillez saisir un prix valide pour la carte')
      return
    }
    try {
      await api.accepterPartenariat(id, { prix_carte: prix })
      fetchPartenariats()
    } catch (err) {
      console.error('Erreur:', err)
      alert('Erreur lors de l\'acceptation du partenariat')
    }
  }
  
  const handleRefuser = async (id) => {
    try {
      await api.refuserPartenariat(id)
      fetchPartenariats()
    } catch (err) {
      console.error('Erreur:', err)
    }
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#ebf0f6', pt: 2 }}>
        <Container maxWidth="lg">
          <Fade in timeout={1000}>
            <Box sx={{position: 'relative', zIndex: 1, align : 'center'}}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
                <Box sx={{
                  width: 80, height: 80, borderRadius: '50%', 
                  background: 'rgba(255,255,255,0.2)', display: 'flex', 
                  alignItems: 'center', justifyContent: 'center', mr: 4, 
                  animation: `${floatAnimation} 3s ease-in-out infinite`
                }}>
                  <TrendingUpIcon sx={{ fontSize: 40 }} />
                </Box>
                <Box>
                  <Typography variant="h2" sx={{ fontWeight: 700, mb: 1 }}>
                    Mes Partenariats
                  </Typography>
                  <Typography variant="h6" sx={{ opacity: 0.9 }}>
                    Gérez vos collaborations et maximisez vos revenus
                  </Typography>
                </Box>
              </Box>

              <Typography variant="h5" sx={{ mb: 6, maxWidth: 800, opacity: 0.9, lineHeight: 1.8 }}>
                Collaborez avec des entreprises de renom, acceptez des propositions avantageuses et suivez les performances de vos partenariats en temps réel.
              </Typography>

              {/* Stats Cards */}
              <Grid container spacing={3} sx={{ mb: 6 }}>
                {[
                  { label: 'Partenariats', value: stats.total, change: `${stats.actifs} actifs`, color: '#4F46E5' },
                  { label: 'Revenus totaux', value: stats.revenusTotaux, color: '#059669' },
                  { label: 'Scans totaux', value: stats.scansTotaux, color: '#DC2626' },
                  { label: 'Taux acceptation', value: stats.tauxAcceptation, color: '#7C3AED' }
                ].map((stat, index) => (
                  <Grid item xs={6} md={3} key={index}>
                    <Paper sx={{ p:3, bgcolor:'rgba(255,255,255,0.1)', backdropFilter:'blur(10px)', borderRadius:3, border:'1px solid rgba(255,255,255,0.2)', height: '100%', display: 'flex', flexDirection: 'column' }}>
                      <Typography variant="h3" sx={{ fontWeight:700, mb:1, color:stat.color, wordBreak: 'break-word' }}>{stat.value}</Typography>
                      <Typography variant="body2" sx={{ opacity:0.8, mb:1 }}>{stat.label}</Typography>
                      {stat.change && <Chip label={stat.change} size="small" sx={{ bgcolor:'rgba(255,255,255,0.2)', color:'white', fontWeight:600, mt: 'auto' }}/>}
                    </Paper>
                  </Grid>
                ))}
              </Grid>

              <Box sx={{ display:'flex', gap:2 }}>
                <Button
                  variant="contained"
                  size="large"
                  sx={{ bgcolor:'white', color:'#4F46E5', px:4, py:1.5, borderRadius:'50px', fontWeight:600,
                    '&:hover': { bgcolor:'#f7fafc', transform:'translateY(-2px)' }, transition:'all 0.3s ease'
                  }}
                  onClick={() => setOpenDialog(true)}
                >
                  <AddIcon sx={{ mr:1 }} /> Demander un partenariat
                </Button>
              </Box>
            </Box>
          </Fade>
        </Container>
      

      {/* Main Content */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        {/* Filtres et liste */}
        <Paper sx={{ p:4, borderRadius:4, bgcolor:'white', border:'1px solid rgba(0,0,0,0.05)', mb:6 }}>
          <Box sx={{ display:'flex', justifyContent:'space-between', alignItems:'center', mb:4 }}>
            <Typography variant="h4" sx={{ fontWeight:700, color:'#1e293b' }}>Tous les partenariats</Typography>
            <FormControl sx={{ minWidth:200 }}>
              <InputLabel>Filtrer par statut</InputLabel>
              <Select value={filtre} label="Filtrer par statut" onChange={(e) => setFiltre(e.target.value)}>
                <MenuItem value="tous">Tous les partenariats</MenuItem>
                <MenuItem value="actifs">Partenariats actifs</MenuItem>
                <MenuItem value="demandes">Demandes en attente</MenuItem>
                <MenuItem value="refuses">Partenariats refusés</MenuItem>
              </Select>
            </FormControl>
          </Box>

          {loading ? (
            <Box sx={{ textAlign:'center', py:8 }}>
              <Typography variant="h5" sx={{ mb:2, color:'#64748b' }}>Chargement...</Typography>
            </Box>
          ) : filteredPartenariats.length === 0 ? (
            <Box sx={{ textAlign:'center', py:8 }}>
              <Typography variant="h5" sx={{ mb:2, color:'#64748b' }}>Aucun partenariat correspondant</Typography>
              <Typography sx={{ color:'#94a3b8', mb:4 }}>Aucun partenariat ne correspond au filtre sélectionné.</Typography>
              <Button variant="contained" sx={{ bgcolor:'#4F46E5' }} onClick={()=>setFiltre('tous')}>Voir tous les partenariats</Button>
            </Box>
          ) : (
            <Grid container spacing={4}>
              {filteredPartenariats.map((partenariat,index)=>(
                <Grid item xs={12} key={partenariat.id}>
                  <Fade in timeout={800+index*200}>
                    <Card sx={{ 
                      borderRadius:2, 
                      border: `1px solid ${
                        partenariat.statut === 'en_cours' ? '#10B981' :
                        partenariat.statut === 'demande' ? '#F59E0B' :
                        partenariat.statut === 'annule' ? '#EF4444' :
                        '#6B7280'
                      }`, 
                      transition:'all 0.3s ease',
                      '&:hover': { 
                        transform:'translateY(-2px)', 
                        boxShadow: `0 8px 16px ${
                          partenariat.statut === 'en_cours' ? 'rgba(16, 185, 129, 0.2)' :
                          partenariat.statut === 'demande' ? 'rgba(245, 158, 11, 0.2)' :
                          partenariat.statut === 'annule' ? 'rgba(239, 68, 68, 0.2)' :
                          'rgba(107, 114, 128, 0.2)'
                        }` 
                      } 
                    }}>
                      <CardContent sx={{ p:2.5 }}>
                        <Box sx={{ display:'flex', justifyContent:'space-between', alignItems:'start', mb:2 }}>
                          <Box sx={{ display:'flex', alignItems:'center', gap:3 }}>
                            <Avatar sx={{ width:50, height:50, bgcolor:`rgba(5, 150, 105, 0.2)`, color:'#059669', fontSize:'1.25rem', fontWeight:600 }}>
                              {partenariat.entreprise_nom?.[0] || 'E'}
                            </Avatar>
                            <Box>
                              <Typography variant="h6" sx={{ fontWeight:700, color:'#059669', mb:0.5 }}>
                                Partenariat avec {partenariat.entreprise_nom || 'Entreprise'}
                              </Typography>
                              <Box sx={{ display:'flex', alignItems:'center', gap:3 }}>
                                {getStatutChip(partenariat.statut)}
                                <Typography variant="body2" sx={{ color:'#64748b' }}>
                                  {partenariat.date_debut ? `Démarré le ${new Date(partenariat.date_debut).toLocaleDateString()}` : 'En attente de démarrage'}
                                </Typography>
                              </Box>
                            </Box>
                          </Box>

                          {partenariat.statut==='en_cours' && (
                            <Box sx={{ textAlign:'right' }}>
                              <Typography variant="h6" sx={{ fontWeight:700, color:'#059669' }}>
                                {partenariat.commission_calculee ? `${partenariat.commission_calculee.toLocaleString()} FCFA` : '0 FCFA'}
                              </Typography>
                              <Typography variant="caption" sx={{ color:'#64748b' }}>Commission</Typography>
                            </Box>
                          )}
                        </Box>

                        <Grid container spacing={2}>
                          <Grid item xs={12} md={4}><Box sx={{p:3,bgcolor:'#f8fafc',borderRadius:3}}>
                            <Typography variant="caption" sx={{ color:'#64748b', mb:0.5, display:'block' }}>Type de commission</Typography>
                            <Typography variant="body2" sx={{ fontWeight:600 }}>
                              {partenariat.type_commission === 'pourcentage' ? 'Pourcentage' : 'Montant fixe'}
                            </Typography>
                          </Box></Grid>

                          <Grid item xs={12} md={4}><Box sx={{p:3,bgcolor:'#f8fafc',borderRadius:3}}>
                            <Typography variant="caption" sx={{ color:'#64748b', mb:0.5, display:'block' }}>Valeur commission</Typography>
                            <Typography variant="body2" sx={{ fontWeight:600 }}>
                              {partenariat.type_commission === 'pourcentage' 
                                ? `${partenariat.valeur_commission}% par utilisation`
                                : `${partenariat.valeur_commission}F pour ${partenariat.nombre_utilisations} utilisations`}
                            </Typography>
                          </Box></Grid>

                          <Grid item xs={12} md={4}><Box sx={{p:3,bgcolor:'#f8fafc',borderRadius:3}}>
                            <Typography variant="caption" sx={{ color:'#64748b', mb:0.5, display:'block' }}>Durée</Typography>
                            <Typography variant="body2" sx={{ fontWeight:600 }}>
                              {partenariat.date_fin ? `Jusqu'au ${new Date(partenariat.date_fin).toLocaleDateString()}` : 'Non définie'}
                            </Typography>
                          </Box></Grid>
                        </Grid>

                        {/* Actions selon statut */}
                        <Box sx={{ mt:2, display:'flex', gap:2, alignItems:'center' }}>
                          {partenariat.statut==='en_cours' && (
                            <Button variant="outlined" size="small" sx={{ borderRadius:'50px', px:3, borderColor: '#4F46E5', color: '#4F46E5' }} onClick={()=>{ setSelectedPartenariat(partenariat); setOpenDetailsDialog(true); }}>Détails</Button>
                          )}
                          {partenariat.statut==='demande' && (
                            <PartenariatActions 
                              partenariat={partenariat} 
                              onAccepter={handleAccepter} 
                              onRefuser={handleRefuser} 
                            />
                          )}
                          {partenariat.statut==='annule' && (
                            <Typography variant="caption" sx={{ color:'#64748b', fontStyle: 'italic' }}>Partenariat refusé</Typography>
                          )}
                        </Box>
                      </CardContent>
                    </Card>
                  </Fade>
                </Grid>
              ))}
            </Grid>
          )}
        </Paper>

      </Container>

      {/* Dialog détails partenariat */}
      <Dialog open={openDetailsDialog} onClose={()=>setOpenDetailsDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Détails du partenariat</DialogTitle>
        <DialogContent>
          {selectedPartenariat && (
            <Box sx={{ mt: 2 }}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>Entreprise: {selectedPartenariat.entreprise_nom}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Paper sx={{ p: 2, bgcolor: '#f8fafc' }}>
                    <Typography variant="body2" color="textSecondary">Commission totale</Typography>
                    <Typography variant="h5" color="primary">
                      {selectedPartenariat.commission_calculee ? `${selectedPartenariat.commission_calculee.toLocaleString()} FCFA` : '0 FCFA'}
                    </Typography>
                    <Typography variant="caption" color="textSecondary" sx={{ mt: 1, display: 'block' }}>
                      Calculée depuis les ventes de cartes
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={12}>
                  <Paper sx={{ p: 2, bgcolor: '#f8fafc' }}>
                    <Typography variant="body2" color="textSecondary" gutterBottom>Type de commission</Typography>
                    <Typography variant="body1">{selectedPartenariat.type_commission === 'pourcentage' ? 'Pourcentage' : 'Montant fixe'}</Typography>
                  </Paper>
                </Grid>
                <Grid item xs={12}>
                  <Paper sx={{ p: 2, bgcolor: '#f8fafc' }}>
                    <Typography variant="body2" color="textSecondary" gutterBottom>Valeur commission</Typography>
                    <Typography variant="body1">
                      {selectedPartenariat.type_commission === 'pourcentage' 
                        ? `${selectedPartenariat.valeur_commission}% par utilisation`
                        : `${selectedPartenariat.valeur_commission}F pour ${selectedPartenariat.nombre_utilisations} utilisations`}
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={12}>
                  <Paper sx={{ p: 2, bgcolor: '#f8fafc' }}>
                    <Typography variant="body2" color="textSecondary" gutterBottom>Période</Typography>
                    <Typography variant="body1">
                      Du {selectedPartenariat.date_debut ? new Date(selectedPartenariat.date_debut).toLocaleDateString() : 'N/A'} au {selectedPartenariat.date_fin ? new Date(selectedPartenariat.date_fin).toLocaleDateString() : 'Non définie'}
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={()=>setOpenDetailsDialog(false)}>Fermer</Button>
        </DialogActions>
      </Dialog>

      {/* Dialog demander un partenariat */}
      <Dialog open={openDialog} onClose={()=>setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Demander un nouveau partenariat</DialogTitle>
        <DialogContent>
          <Box sx={{ mt:2 }}>
            <TextField fullWidth label="Nom de l'entreprise" margin="normal" placeholder="Ex: Boutique Fashion"/>
            <TextField fullWidth label="Votre proposition" margin="normal" multiline rows={4} placeholder="Décrivez votre proposition de collaboration..."/>
            <TextField fullWidth label="Commission souhaitée" margin="normal" placeholder="Ex: 5,000F pour 10 utilisations"/>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={()=>setOpenDialog(false)}>Annuler</Button>
          <Button variant="contained" sx={{ bgcolor:'#4F46E5' }} onClick={()=>setOpenDialog(false)}>Envoyer la demande</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default Partenariats
