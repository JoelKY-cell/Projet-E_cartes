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
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet'
import api from '../../services/api'

const Statistiques = ({ user }) => {
  const [statistiques, setStatistiques] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStatistiques()
  }, [])

  const fetchStatistiques = async () => {
    try {
      const data = await api.getStatistiquesInfluenceur()
      setStatistiques(data)
    } catch (error) {
      console.error('Erreur:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box sx={{ mt: 8, pt: 2 }}>
        <Container maxWidth="lg">
          <Paper elevation={3} sx={{ p: 4, mb: 4 }}>
            <Typography variant="h4" gutterBottom>
              Statistiques
            </Typography>
            <Typography paragraph>
              Suivez les performances de vos cartes communautaires et vos commissions.
            </Typography>

            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                <CircularProgress />
              </Box>
            ) : !statistiques ? (
              <Typography>Aucune donnée disponible</Typography>
            ) : (
              <>
                {/* Cartes de statistiques globales */}
                <Grid container spacing={3} sx={{ mb: 4 }}>
                  <Grid item xs={12} md={4}>
                    <Card>
                      <CardContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                          <TrendingUpIcon sx={{ mr: 1, color: '#4F46E5' }} />
                          <Typography variant="h6">Total des Scans</Typography>
                        </Box>
                        <Typography variant="h4" color="primary">
                          {statistiques.totalScans || 0}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          Utilisations de vos cartes
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  
                  <Grid item xs={12} md={4}>
                    <Card>
                      <CardContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                          <AccountBalanceWalletIcon sx={{ mr: 1, color: '#4F46E5' }} />
                          <Typography variant="h6">Commissions Totales</Typography>
                        </Box>
                        <Typography variant="h4" color="primary">
                          {statistiques.totalCommission || 0} FCFA
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          Revenus générés
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  
                  <Grid item xs={12} md={4}>
                    <Card>
                      <CardContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                          <TrendingUpIcon sx={{ mr: 1, color: '#4F46E5' }} />
                          <Typography variant="h6">Taux de Conversion</Typography>
                        </Box>
                        <Typography variant="h4" color="primary">
                          {statistiques.tauxConversion || 0}%
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          Scans par abonné
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>

                {/* Tableau des statistiques par carte */}
                <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
                  Détails par Carte Communautaire
                </Typography>
                
                <TableContainer component={Paper}>
                  <Table>
                    <TableHead>
                      <TableRow sx={{ bgcolor: '#4F46E5' }}>
                        <TableCell sx={{ color: 'white' }}>Entreprise</TableCell>
                        <TableCell sx={{ color: 'white' }}>Nombre de Scans</TableCell>
                        <TableCell sx={{ color: 'white' }}>Progression</TableCell>
                        <TableCell sx={{ color: 'white' }}>Commissions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {statistiques.cartes?.map((carte) => (
                        <TableRow key={carte.id} hover>
                          <TableCell>
                            <Typography fontWeight="medium">
                              Carte {carte.entreprise}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography>{carte.scans} scans</Typography>
                          </TableCell>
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
                          <TableCell>
                            <Typography fontWeight="medium" color="primary">
                              {carte.commission} FCFA
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </>
            )}
          </Paper>
        </Container>
    </Box>
  )
}

export default Statistiques