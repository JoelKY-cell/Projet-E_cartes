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
  Chip
} from '@mui/material'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import api from '../../services/api'

const Historique = ({ user }) => {
  const [historique, setHistorique] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchHistorique = async () => {
      try {
        setLoading(true)
        const data = await api.getHistorique(user?.id)
        const historiqueArray = data?.results ? data.results : (Array.isArray(data) ? data : [])
        setHistorique(historiqueArray)
      } catch (err) {
        console.error('Erreur récupération historique', err)
        setHistorique([])
      } finally {
        setLoading(false)
      }
    }
    if (user?.id) {
      fetchHistorique()
    }
  }, [user?.id])

  const totalEconomies = Array.isArray(historique) ? historique.reduce(
    (sum, item) => sum + parseInt(item?.economie?.replace('F', '').replace(/,/g, '') || '0'),
    0
  ) : 0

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
                {totalEconomies.toLocaleString('fr-FR')} F
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Basé sur {historique.length} utilisations de cartes
              </Typography>
            </Paper>

            {/* Tableau d'historique */}
            {loading ? (
              <Typography align="center" sx={{ py: 6 }}>
                Chargement...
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
                        </TableCell>
                        <TableCell>{item.offre}</TableCell>
                        <TableCell>{item.montant}</TableCell>
                        <TableCell color="success.main" fontWeight="medium">
                          {item.economie}
                        </TableCell>
                        <TableCell>
                          <Chip 
                            icon={<CheckCircleIcon />} 
                            label={item.statut}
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
