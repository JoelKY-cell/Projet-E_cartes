import { useState, useEffect } from 'react'
import {
  Container,
  Typography,
  Box,
  Paper,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  LinearProgress,
  CircularProgress
} from '@mui/material'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import PeopleIcon from '@mui/icons-material/People'
import QrCodeIcon from '@mui/icons-material/QrCode'
import AttachMoneyIcon from '@mui/icons-material/AttachMoney'
import api from '../../services/api'

const Statistiques = ({ user }) => {
  const [statistiques, setStatistiques] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchStatistiques()
  }, [])

  const fetchStatistiques = async () => {
    try {
      setLoading(true)
      const data = await api.getStatistiquesEntreprise()
      setStatistiques(data)
    } catch (err) {
      console.error('Erreur:', err)
      setError('Erreur lors du chargement des statistiques')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Box sx={{ mt: 8, pt: 2, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    )
  }

  if (error || !statistiques) {
    return (
      <Box sx={{ mt: 8, pt: 2 }}>
        <Container maxWidth="lg">
          <Typography color="error">{error || 'Aucune donnée disponible'}</Typography>
        </Container>
      </Box>
    )
  }

  return (
    <Box sx={{ mt: 8, pt: 2 }}>
        <Container maxWidth="lg">
          <Paper elevation={3} sx={{ p: 4 }}>
            <Typography variant="h4" gutterBottom>
              Statistiques
            </Typography>

            {/* Cartes de statistiques globales */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} md={3}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <QrCodeIcon sx={{ mr: 1, color: '#059669' }} />
                      <Typography variant="h6">Total Scans</Typography>
                    </Box>
                    <Typography variant="h4" color="primary">
                      {statistiques.globales.totalScans}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={3}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <PeopleIcon sx={{ mr: 1, color: '#059669' }} />
                      <Typography variant="h6">Clients Uniques</Typography>
                    </Box>
                    <Typography variant="h4" color="primary">
                      {statistiques.globales.clientsUniques}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={3}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <TrendingUpIcon sx={{ mr: 1, color: '#059669' }} />
                      <Typography variant="h6">Cartes Actives</Typography>
                    </Box>
                    <Typography variant="h4" color="primary">
                      {statistiques.globales.cartesActives}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={3}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <AttachMoneyIcon sx={{ mr: 1, color: '#059669' }} />
                      <Typography variant="h6">Revenus</Typography>
                    </Box>
                    <Typography variant="h4" color="primary">
                      {statistiques.globales.revenus}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Statistiques par carte */}
            {statistiques?.cartes?.length > 0 && (
              <>
                <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
                  Performance par Carte
                </Typography>

                <TableContainer component={Paper} sx={{ mb: 4 }}>
                  <Table>
                    <TableHead>
                      <TableRow sx={{ bgcolor: '#059669' }}>
                        <TableCell sx={{ color: 'white' }}>Carte</TableCell>
                        <TableCell sx={{ color: 'white' }}>Nombre de Scans</TableCell>
                        <TableCell sx={{ color: 'white' }}>Taux de Conversion</TableCell>
                        <TableCell sx={{ color: 'white' }}>Performance</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {statistiques.cartes.map((carte) => (
                        <TableRow key={carte.id} hover>
                          <TableCell>
                            <Typography fontWeight="medium">{carte.nom}</Typography>
                          </TableCell>
                          <TableCell>{carte.scans}</TableCell>
                          <TableCell>{carte.conversion}</TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <Box sx={{ width: '100%', mr: 1 }}>
                                <LinearProgress 
                                  variant="determinate" 
                                  value={(carte.scans / Math.max(...statistiques.cartes.map(c => c.scans), 1)) * 100}
                                  sx={{ height: 10, borderRadius: 5 }}
                                />
                              </Box>
                              <Typography variant="body2">
                                {Math.round((carte.scans / Math.max(...statistiques.cartes.map(c => c.scans), 1)) * 100)}%
                              </Typography>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </>
            )}

            {/* Statistiques des partenariats */}
            {statistiques?.partenariats?.length > 0 && (
              <>
                <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
                  Performance des Partenariats
                </Typography>

                <Grid container spacing={3}>
                  {statistiques.partenariats.map((partenariat) => (
                    <Grid item xs={12} md={6} key={partenariat.id}>
                      <Card>
                        <CardContent>
                          <Typography variant="h6" gutterBottom>
                            {partenariat.influenceur}
                          </Typography>
                          <Grid container spacing={2}>
                            <Grid item xs={6}>
                              <Typography variant="body2" color="textSecondary">
                                Scans
                              </Typography>
                              <Typography variant="h5">{partenariat.scans}</Typography>
                            </Grid>
                            <Grid item xs={6}>
                              <Typography variant="body2" color="textSecondary">
                                Commissions
                              </Typography>
                              <Typography variant="h5" color="primary">
                                {partenariat.commission}
                              </Typography>
                            </Grid>
                          </Grid>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </>
            )}
          </Paper>
        </Container>
    </Box>
  )
}

export default Statistiques
