import { useState, useEffect } from 'react'
import {
  Container,
  Typography,
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  CircularProgress
} from '@mui/material'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import api from '../../services/api'

const Historique = ({ user }) => {
  const [historique, setHistorique] = useState([])
  const [loading, setLoading] = useState(true)
  const [totalEconomies, setTotalEconomies] = useState(0)

  useEffect(() => {
    fetchHistorique()
  }, [])

  const fetchHistorique = async () => {
    try {
      setLoading(true)
      const data = await api.getHistorique()
      const historiqueArray = data?.results ? data.results : (Array.isArray(data) ? data : [])
      setHistorique(historiqueArray)
      setTotalEconomies(data?.total_economies || 0)
    } catch (err) {
      console.error('Erreur récupération historique', err)
      setHistorique([])
      setTotalEconomies(0)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box sx={{ pt: 2 }}>
        <Container maxWidth="lg">
          
            <Typography variant="h4" align="center" gutterBottom sx={{ mb: 4 }}>
              Historique des Utilisations
            </Typography>

            {/* Résumé */}
            <Paper elevation={2} sx={{ p: 3, mb: 4, bgcolor: '#FEF2F2' }}>
              <Typography variant="h6" gutterBottom>
                Vos économies totales
              </Typography>
              <Typography variant="h3" color="#DC2626" sx={{ mb: 1 }}>
                {totalEconomies.toLocaleString('fr-FR')} FCFA
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Basé sur {historique.length} utilisations de cartes
              </Typography>
            </Paper>

            {/* Tableau d'historique */}
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                <CircularProgress />
              </Box>
            ) : historique.length === 0 ? (
              <Typography align="center" sx={{ py: 6 }}>
                Aucune transaction pour le moment
              </Typography>
            ) : (
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ bgcolor: '#DC2626' }}>
                      <TableCell sx={{ color: 'white' }}>Date</TableCell>
                      <TableCell sx={{ color: 'white' }}>Carte</TableCell>
                      <TableCell sx={{ color: 'white' }}>Offre</TableCell>
                      <TableCell sx={{ color: 'white' }}>Montant</TableCell>
                      <TableCell sx={{ color: 'white' }}>Économie</TableCell>
                      <TableCell sx={{ color: 'white' }}>Statut</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {historique.map((item) => (
                      <TableRow key={item.id} hover>
                        <TableCell>{item.date}</TableCell>
                        <TableCell>
                          <Typography fontWeight="medium">{item.carte}</Typography>
                          <Typography variant="caption" color="textSecondary">
                            {item.entreprise}
                          </Typography>
                        </TableCell>
                        <TableCell>{item.offre}</TableCell>
                        <TableCell>{item.montant}</TableCell>
                        <TableCell>
                          <Typography color="success.main" fontWeight="medium">
                            {item.economie}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip 
                            icon={<CheckCircleIcon />} 
                            label={item.statut === 'reussi' ? 'Réussi' : item.statut}
                            color="success"
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
        </Container>
    </Box>
  )
}

export default Historique
