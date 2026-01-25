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
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import api from '../../services/api'

const Abonnements = ({ user }) => {
  const [abonnementActuel, setAbonnementActuel] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [openDialog, setOpenDialog] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState(null)

  const plans = [
    {
      id: 'basique',
      nom: 'Basique',
      prix: '5 000 FCFA/mois',
      description: 'Pour les petites entreprises',
      populaire: false,
      fonctionnalites: [
        'Jusqu\'à 50 cartes de fidélité',
        'Statistiques avancées',
        'Support 24/7',
        'Personnalisation des cartes',
        'Jusqu\'à 20 partenariats avec les influenceurs',
      ]
    },
    {
      id: 'pro',
      nom: 'Pro',
      prix: '15 000 FCFA/mois',
      description: 'Pour les entreprises en croissance',
      populaire: true,
      fonctionnalites: [
        'Cartes illimitées',
        'Scans illimités',
        'Statistiques complètes',
        'Support 24/7',
        'Personnalisation avancée',
        'Partenariats illimités avec les influenceurs',
      ]
    },
    {
      id: 'entreprise',
      nom: 'Entreprise',
      prix: 'Sur devis',
      description: 'Pour les grandes entreprises',
      fonctionnalites: [
        'Tout du plan Pro',
        'Multi-utilisateurs',
        'Gestionnaire de compte dédié',
        'Formation personnalisée',
        'Intégration personnalisée',
      ]
    }
  ]

  useEffect(() => {
    fetchAbonnement()
  }, [])

  const fetchAbonnement = async () => {
    try {
      setLoading(true)
      const profile = await api.getProfile()
      
      if (profile.entreprise) {
        setAbonnementActuel(profile.entreprise.type_abonnement || 'basique')
      } else {
        setAbonnementActuel('basique')
      }
    } catch (err) {
      console.error('Erreur:', err)
      setError('Erreur lors du chargement de l\'abonnement')
      setAbonnementActuel('basique')
    } finally {
      setLoading(false)
    }
  }

  const handleOpenDialog = (planId) => {
    if (planId === abonnementActuel) return
    setSelectedPlan(planId)
    setOpenDialog(true)
  }

  const handleChangerAbonnement = async () => {
    try {
      setError('')
      setSuccess('')
      
      await api.updateProfile({
        entreprise: {
          type_abonnement: selectedPlan
        }
      })
      
      setAbonnementActuel(selectedPlan)
      setSuccess(`Abonnement changé avec succès vers ${plans.find(p => p.id === selectedPlan)?.nom}`)
      setOpenDialog(false)
      setSelectedPlan(null)
    } catch (err) {
      console.error('Erreur:', err)
      setError('Erreur lors du changement d\'abonnement')
    }
  }

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f8fafc', py: 6 }}>
        <Container maxWidth="lg">
            <Box sx={{ mb: 6 }}>
              <Typography variant="h3" sx={{ fontWeight: 700, color: '#111827', mb: 2 }}>
                Gérer votre abonnement
              </Typography>
              <Typography variant="body1" sx={{ color: '#6b7280', fontSize: '1.1rem' }}>
                Choisissez l'abonnement qui correspond le mieux à vos besoins. Vous pouvez changer d'abonnement à tout moment.
              </Typography>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}
            {success && <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>{success}</Alert>}

            <Grid container spacing={4} sx={{ mb: 6 }}>
              {plans.map((plan) => {
                const isActuel = plan.id === abonnementActuel
                
                return (
                  <Grid item xs={12} md={4} key={plan.id}>
                    <Card
                      elevation={0}
                      sx={{
                        height: '100%',
                        position: 'relative',
                        border: isActuel ? '3px solid #059669' : '1px solid #e5e7eb',
                        borderRadius: 3,
                        transform: plan.populaire ? 'scale(1.05)' : 'none',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          transform: plan.populaire ? 'scale(1.05)' : 'translateY(-8px)',
                          boxShadow: '0 20px 40px rgba(0,0,0,0.12)'
                        }
                      }}
                    >
                      {plan.populaire && (
                        <Chip
                          label="Le plus populaire"
                          size="small"
                          sx={{
                            position: 'absolute',
                            top: 16,
                            right: 16,
                            bgcolor: '#059669',
                            color: 'white',
                            fontWeight: 600
                          }}
                        />
                      )}

                      {isActuel && (
                        <Chip
                          label="Actuel"
                          color="success"
                          size="small"
                          sx={{
                            position: 'absolute',
                            top: 16,
                            left: 16,
                            fontWeight: 600
                          }}
                        />
                      )}

                      <CardContent sx={{ p: 4, height: '100%', display: 'flex', flexDirection: 'column' }}>
                        <Typography variant="h5" align="center" sx={{ fontWeight: 700, color: '#111827', mb: 2, mt: plan.populaire || isActuel ? 3 : 0 }}>
                          {plan.nom}
                        </Typography>

                        <Typography variant="h3" align="center" sx={{ fontWeight: 700, color: '#059669', my: 3 }}>
                          {plan.prix}
                        </Typography>

                        <Typography variant="body2" color="textSecondary" align="center" sx={{ mb: 4 }}>
                          {plan.description}
                        </Typography>

                        <List sx={{ flexGrow: 1, mb: 2 }}>
                          {plan.fonctionnalites.map((fonctionnalite, index) => (
                            <ListItem key={index} sx={{ px: 0, py: 1 }}>
                              <ListItemIcon sx={{ minWidth: 36 }}>
                                <CheckCircleIcon sx={{ fontSize: 22, color: '#059669' }} />
                              </ListItemIcon>
                              <ListItemText 
                                primary={fonctionnalite} 
                                primaryTypographyProps={{ variant: 'body2', color: '#374151' }}
                              />
                            </ListItem>
                          ))}
                        </List>

                        <Button
                          variant={isActuel ? "outlined" : "contained"}
                          fullWidth
                          size="large"
                          sx={{
                            mt: 'auto',
                            py: 1.5,
                            borderRadius: 2,
                            bgcolor: isActuel ? 'transparent' : '#059669',
                            color: isActuel ? '#059669' : 'white',
                            borderColor: '#059669',
                            fontWeight: 600,
                            textTransform: 'none',
                            fontSize: '1rem',
                            '&:hover': {
                              bgcolor: isActuel ? 'rgba(5, 150, 105, 0.08)' : '#047857',
                              borderColor: '#047857'
                            },
                            '&:disabled': {
                              bgcolor: 'transparent',
                              borderColor: '#059669',
                              color: '#059669'
                            }
                          }}
                          onClick={() => handleOpenDialog(plan.id)}
                          disabled={isActuel}
                        >
                          {isActuel ? 'Abonnement actuel' : 'Choisir cet abonnement'}
                        </Button>
                      </CardContent>
                    </Card>
                  </Grid>
                )
              })}
            </Grid>

            <Paper elevation={0} sx={{ p: 4, borderRadius: 3, border: '1px solid #e5e7eb', bgcolor: '#f0fdf4' }}>
              <Typography variant="h5" sx={{ fontWeight: 700, color: '#111827', mb: 3 }}>
                Informations sur votre abonnement
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} md={3}>
                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>
                    Abonnement actuel
                  </Typography>
                  <Typography variant="h6" sx={{ color: '#059669', fontWeight: 600 }}>
                    {plans.find(p => p.id === abonnementActuel)?.nom || 'Aucun'}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={3}>
                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>
                    Tarif
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: '#111827' }}>
                    {plans.find(p => p.id === abonnementActuel)?.prix || 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={3}>
                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>
                    Fin de l'abonnement
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: '#111827' }}>
                    {new Date(new Date().setMonth(new Date().getMonth() + 1)).toLocaleDateString('fr-FR')}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={3}>
                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>
                    Statut
                  </Typography>
                  <Chip label="Actif" color="success" sx={{ fontWeight: 600 }} />
                </Grid>
              </Grid>
            </Paper>
        </Container>

        <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
          <DialogTitle sx={{ fontWeight: 700, fontSize: '1.5rem' }}>
            Changer d'abonnement
          </DialogTitle>
          <DialogContent>
            <Typography sx={{ mb: 2 }}>
              Êtes-vous sûr de vouloir passer à l'abonnement <strong>{plans.find(p => p.id === selectedPlan)?.nom}</strong> ?
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Votre nouvel abonnement sera actif immédiatement.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 0 }}>
            <Button onClick={() => setOpenDialog(false)} sx={{ textTransform: 'none', fontWeight: 600 }}>
              Annuler
            </Button>
            <Button 
              onClick={handleChangerAbonnement} 
              variant="contained"
              sx={{ bgcolor: '#059669', textTransform: 'none', fontWeight: 600, px: 3, '&:hover': { bgcolor: '#047857' } }}
            >
              Confirmer
            </Button>
          </DialogActions>
        </Dialog>
    </Box>
  )
}

export default Abonnements
