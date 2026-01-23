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
  Chip
} from '@mui/material'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'

const Abonnements = ({ user }) => {
  const [abonnements, setAbonnements] = useState([])
  const [facturation, setFacturation] = useState({})

  return (
    <Box sx={{ mt: 8, pt: 2 }}>
        <Container maxWidth="lg">
          <Paper elevation={3} sx={{ p: 4 }}>
            <Typography variant="h4" gutterBottom sx={{ mb: 4 }}>
              Gérer votre abonnement
            </Typography>

            <Typography paragraph sx={{ mb: 4 }}>
              Choisissez l'abonnement qui correspond le mieux à vos besoins. Vous pouvez changer d'abonnement à tout moment.
            </Typography>

            <Grid container spacing={4}>
              {abonnements.map((abonnement) => (
                <Grid item xs={12} md={4} key={abonnement.id}>
                  <Card
                    sx={{
                      height: '100%',
                      position: 'relative',
                      border: abonnement.actuel ? '2px solid #059669' : '1px solid #e0e0e0',
                      transform: abonnement.populaire ? 'scale(1.05)' : 'none',
                      transition: 'transform 0.3s'
                    }}
                  >
                    {abonnement.populaire && (
                      <Chip
                        label="Le plus populaire"
                        color="primary"
                        sx={{
                          position: 'absolute',
                          top: -12,
                          right: 20,
                          bgcolor: '#059669',
                          color: 'white'
                        }}
                      />
                    )}

                    {abonnement.actuel && (
                      <Chip
                        label="Actuel"
                        color="success"
                        sx={{
                          position: 'absolute',
                          top: -12,
                          left: 20
                        }}
                      />
                    )}

                    <CardContent sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
                      <Typography variant="h5" gutterBottom align="center">
                        {abonnement.nom}
                      </Typography>

                      <Typography variant="h4" gutterBottom align="center" color="primary">
                        {abonnement.prix}
                      </Typography>

                      <Typography variant="body2" color="textSecondary" align="center" gutterBottom>
                        {abonnement.description}
                      </Typography>

                      <List sx={{ mt: 2, flexGrow: 1 }}>
                        {abonnement.fonctionnalites.map((fonctionnalite, index) => (
                          <ListItem key={index} sx={{ px: 0 }}>
                            <ListItemIcon sx={{ minWidth: 36 }}>
                              <CheckCircleIcon color="success" />
                            </ListItemIcon>
                            <ListItemText primary={fonctionnalite} />
                          </ListItem>
                        ))}
                      </List>

                      <Button
                        variant={abonnement.actuel ? "outlined" : "contained"}
                        fullWidth
                        sx={{
                          mt: 'auto',
                          bgcolor: abonnement.actuel ? 'transparent' : '#059669',
                          color: abonnement.actuel ? '#059669' : 'white',
                          borderColor: '#059669'
                        }}
                        onClick={() => handleChangerAbonnement(abonnement.id)}
                        disabled={abonnement.actuel}
                      >
                        {abonnement.actuel ? 'Abonnement actuel' : 'Choisir cet abonnement'}
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {/* Section de facturation */}
            <Paper elevation={2} sx={{ p: 3, mt: 4 }}>
              <Typography variant="h6" gutterBottom>
                Informations de facturation
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="textSecondary">
                    Prochaine facturation
                  </Typography>
                  <Typography>
                    {facturation.prochaineFacturation?.toLocaleDateString('fr-FR')}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="textSecondary">
                    Montant
                  </Typography>
                  <Typography>{facturation.montant}</Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="textSecondary">
                    Mode de paiement
                  </Typography>
                  <Typography>{facturation.modePaiement}</Typography>
                </Grid>
              </Grid>
            </Paper>
          </Paper>
        </Container>
    </Box>
  )
}

export default Abonnements
