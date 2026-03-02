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
    <Box sx={{ minHeight: '100vh', bgcolor: '#f8fafc', py: 3 }}>
        <Container maxWidth="lg">
            <Box sx={{ mb: 3 }}>
              <Typography variant="h5" sx={{ fontWeight: 700, color: '#111827', mb: 0.5 }}>
                Gérer votre abonnement
              </Typography>
              <Typography variant="caption" sx={{ color: '#6b7280' }}>
                Choisissez l'abonnement qui correspond le mieux à vos besoins.
              </Typography>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 1.5, py: 0.5 }}>{error}</Alert>}
            {success && <Alert severity="success" sx={{ mb: 2, borderRadius: 1.5, py: 0.5 }}>{success}</Alert>}

            <Grid container spacing={2} sx={{ mb: 3 }}>
              {plans.map((plan) => {
                const isActuel = plan.id === abonnementActuel
                
                return (
                  <Grid item xs={12} md={4} key={plan.id}>
                    <Card
                      elevation={0}
                      sx={{
                        height: '100%',
                        position: 'relative',
                        border: isActuel ? '2px solid #059669' : '1px solid #e5e7eb',
                        borderRadius: 1.5,
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          transform: 'translateY(-2px)',
                          boxShadow: '0 8px 16px rgba(0,0,0,0.08)'
                        }
                      }}
                    >
                      {plan.populaire && (
                        <Chip
                          label="Populaire"
                          size="small"
                          sx={{
                            position: 'absolute',
                            top: 8,
                            right: 8,
                            bgcolor: '#059669',
                            color: 'white',
                            fontWeight: 600,
                            fontSize: '0.65rem',
                            height: 20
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
                            top: 8,
                            left: 8,
                            fontWeight: 600,
                            fontSize: '0.65rem',
                            height: 20
                          }}
                        />
                      )}

                      <CardContent sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
                        <Typography variant="subtitle1" align="center" sx={{ fontWeight: 700, color: '#111827', mb: 0.5, mt: plan.populaire || isActuel ? 1.5 : 0 }}>
                          {plan.nom}
                        </Typography>

                        <Typography variant="h5" align="center" sx={{ fontWeight: 700, color: '#059669', my: 1.5 }}>
                          {plan.prix}
                        </Typography>

                        <Typography variant="caption" color="textSecondary" align="center" sx={{ mb: 2, fontSize: '0.75rem' }}>
                          {plan.description}
                        </Typography>

                        <List sx={{ flexGrow: 1, mb: 1.5, py: 0 }}>
                          {plan.fonctionnalites.map((fonctionnalite, index) => (
                            <ListItem key={index} sx={{ px: 0, py: 0.25 }}>
                              <ListItemIcon sx={{ minWidth: 28 }}>
                                <CheckCircleIcon sx={{ fontSize: 16, color: '#059669' }} />
                              </ListItemIcon>
                              <ListItemText 
                                primary={fonctionnalite} 
                                primaryTypographyProps={{ variant: 'body2', fontSize: '0.8rem', color: '#374151' }}
                              />
                            </ListItem>
                          ))}
                        </List>

                        <Button
                          variant={isActuel ? "outlined" : "contained"}
                          fullWidth
                          size="small"
                          sx={{
                            mt: 'auto',
                            py: 0.75,
                            borderRadius: 1,
                            bgcolor: isActuel ? 'transparent' : '#059669',
                            color: isActuel ? '#059669' : 'white',
                            borderColor: '#059669',
                            fontWeight: 600,
                            textTransform: 'none',
                            fontSize: '0.85rem',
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
                          {isActuel ? 'Actuel' : 'Choisir'}
                        </Button>
                      </CardContent>
                    </Card>
                  </Grid>
                )
              })}
            </Grid>

            <Paper elevation={0} sx={{ p: 2, borderRadius: 1.5, border: '1px solid #e5e7eb', bgcolor: '#f0fdf4' }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#111827', mb: 1.5 }}>
                Informations sur votre abonnement
              </Typography>
              <Grid container spacing={1.5}>
                <Grid item xs={12} md={3}>
                  <Typography variant="caption" sx={{ color: '#6b7280', mb: 0.25, display: 'block', fontSize: '0.7rem' }}>
                    Abonnement actuel
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#059669', fontWeight: 600, fontSize: '0.9rem' }}>
                    {plans.find(p => p.id === abonnementActuel)?.nom || 'Aucun'}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={3}>
                  <Typography variant="caption" sx={{ color: '#6b7280', mb: 0.25, display: 'block', fontSize: '0.7rem' }}>
                    Tarif
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: '#111827', fontSize: '0.9rem' }}>
                    {plans.find(p => p.id === abonnementActuel)?.prix || 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={3}>
                  <Typography variant="caption" sx={{ color: '#6b7280', mb: 0.25, display: 'block', fontSize: '0.7rem' }}>
                    Fin de l'abonnement
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: '#111827', fontSize: '0.9rem' }}>
                    {new Date(new Date().setMonth(new Date().getMonth() + 1)).toLocaleDateString('fr-FR')}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={3}>
                  <Typography variant="caption" sx={{ color: '#6b7280', mb: 0.25, display: 'block', fontSize: '0.7rem' }}>
                    Statut
                  </Typography>
                  <Chip label="Actif" color="success" size="small" sx={{ fontWeight: 600, height: 20, fontSize: '0.7rem' }} />
                </Grid>
              </Grid>
            </Paper>
        </Container>

        <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 1.5 } }}>
          <DialogTitle sx={{ fontWeight: 700, fontSize: '1.1rem', pb: 1 }}>
            Changer d'abonnement
          </DialogTitle>
          <DialogContent sx={{ pt: 1 }}>
            <Typography sx={{ mb: 0.5, fontSize: '0.9rem' }}>
              Êtes-vous sûr de vouloir passer à l'abonnement <strong>{plans.find(p => p.id === selectedPlan)?.nom}</strong> ?
            </Typography>
            <Typography variant="caption" color="textSecondary" sx={{ fontSize: '0.75rem' }}>
              Votre nouvel abonnement sera actif immédiatement.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ p: 1.5, pt: 0 }}>
            <Button onClick={() => setOpenDialog(false)} sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.85rem' }}>
              Annuler
            </Button>
            <Button 
              onClick={handleChangerAbonnement} 
              variant="contained"
              sx={{ bgcolor: '#059669', textTransform: 'none', fontWeight: 600, px: 2, fontSize: '0.85rem', '&:hover': { bgcolor: '#047857' } }}
            >
              Confirmer
            </Button>
          </DialogActions>
        </Dialog>
    </Box>
  )
}

export default Abonnements
