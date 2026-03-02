import { Box, Typography, Chip, IconButton } from '@mui/material'
import QrCodeIcon from '@mui/icons-material/QrCode'
import DeleteIcon from '@mui/icons-material/Delete'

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

const CarteDisplay = ({ carte, onDelete, showDelete = false, actionButton = null, hidePrix = false }) => {
  return (
    <Box 
      sx={{ 
        position: 'relative',
        height: 220,
        borderRadius: 2,
        background: getCardGradient(carte.type, carte.nom || carte.carte_template_nom),
        boxShadow: '0 8px 20px rgba(0, 0, 0, 0.25)',
        p: 3,
        color: 'white',
        overflow: 'hidden'
      }}
    >
      {/* Cercles décoratifs */}
      <Box sx={{ 
        position: 'absolute',
        width: 300,
        height: 300,
        borderRadius: '50%',
        background: 'rgba(255, 255, 255, 0.1)',
        top: -100,
        right: -100
      }} />
      <Box sx={{ 
        position: 'absolute',
        width: 200,
        height: 200,
        borderRadius: '50%',
        background: 'rgba(255, 255, 255, 0.08)',
        bottom: -50,
        left: -50
      }} />

      {/* QR Code */}
      <Box sx={{ 
        position: 'absolute',
        top: 20,
        right: 20,
        bgcolor: 'white',
        borderRadius: 2,
        p: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <QrCodeIcon sx={{ color: '#000', fontSize: 32 }} />
      </Box>

      {/* Bouton supprimer */}
      {showDelete && (
        <IconButton
          size="small"
          onClick={() => onDelete?.(carte.id)}
          sx={{ 
            position: 'absolute',
            bottom: 20,
            right: 20,
            bgcolor: 'rgba(255, 255, 255, 0.2)',
            '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.3)' },
            zIndex: 2
          }}
        >
          <DeleteIcon sx={{ fontSize: 18, color: 'white' }} />
        </IconButton>
      )}

      {/* Bouton d'action personnalisé */}
      {actionButton && (
        <Box sx={{ 
          position: 'absolute',
          bottom: 20,
          right: 20,
          zIndex: 2
        }}>
          {actionButton}
        </Box>
      )}

      {/* Contenu de la carte */}
      <Box sx={{ position: 'relative', zIndex: 1, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <Box>
          <Chip 
            label={carte.statut === 'active' ? 'Active' : 'Inactive'} 
            color={carte.statut === 'active' ? 'success' : 'default'}
            size="small"
            sx={{ mb: 2 }}
          />
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
            Carte {carte.type}
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.9 }}>
            {carte.offre_nom || 'Offre'} sur tous les articles
          </Typography>
        </Box>

        {/* Numéro de carte */}
        <Typography variant="body1" sx={{ letterSpacing: 2, fontWeight: 500, my: 0.5 }}>
          •••• •••• •••• {carte.id.toString().padStart(4, '0')}
        </Typography>

        {/* Informations bas de carte */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          {!hidePrix && (
            <Box>
              <Typography variant="caption" sx={{ opacity: 0.7, textTransform: 'uppercase', fontSize: '0.65rem' }}>
                Prix
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                {carte.prix ? `${carte.prix.toLocaleString()} FCFA` : 'Prix non défini'}
              </Typography>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  )
}

export default CarteDisplay
