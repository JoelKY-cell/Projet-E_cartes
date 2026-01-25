import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Container,
  Typography,
  Box,
  Paper,
  Button,
  TextField,
  useMediaQuery,
  useTheme,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Alert,
  Grid,
  Snackbar,
  InputAdornment,
  FormControl
} from '@mui/material'

import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner'
import HomeIcon from '@mui/icons-material/Home'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import ErrorIcon from '@mui/icons-material/Error'
import CameraAltIcon from '@mui/icons-material/CameraAlt'
import FlipCameraAndroidIcon from '@mui/icons-material/FlipCameraAndroid'
import CloseIcon from '@mui/icons-material/Close'
import CurrencyExchangeIcon from '@mui/icons-material/CurrencyExchange'
import AttachMoneyIcon from '@mui/icons-material/AttachMoney'

import { Scanner as QrScanner } from '@yudiel/react-qr-scanner'
import api from '../../services/api'

const Scanner = ({ user }) => {
  const navigate = useNavigate()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))

  const scanningLock = useRef(false)

  const [scanning, setScanning] = useState(false)
  const [scanResult, setScanResult] = useState(null)
  const [scanError, setScanError] = useState(null)
  const [cameraActive, setCameraActive] = useState(false)
  const [facingMode, setFacingMode] = useState('environment')
  const [scanCount, setScanCount] = useState(0)
  const [showResultDialog, setShowResultDialog] = useState(false)
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' })
  const [montant, setMontant] = useState('')
  const [montantError, setMontantError] = useState('')

  const formatMontant = (value) => {
    if (!value) return ''
    // Supprimer tous les caractères non numériques sauf le point décimal
    const numericValue = value.toString().replace(/[^0-9.]/g, '')
    // Garder seulement un point décimal
    const parts = numericValue.split('.')
    const integerPart = parts[0] || ''
    const decimalPart = parts.length > 1 ? '.' + parts[1].slice(0, 2) : ''
    
    return integerPart + decimalPart
  }

  const validateMontant = (value) => {
    if (!value || value.trim() === '') {
      setMontantError('Le montant est requis')
      return false
    }
    
    const numValue = parseFloat(value.replace(/\s/g, '').replace(',', '.'))
    if (isNaN(numValue)) {
      setMontantError('Veuillez entrer un nombre valide')
      return false
    }
    
    if (numValue <= 0) {
      setMontantError('Le montant doit être supérieur à 0')
      return false
    }
    
    // Pas de maximum imposé
    setMontantError('')
    return true
  }

  const formatDisplayMontant = (value) => {
    if (!value) return ''
    const numValue = parseFloat(value)
    if (isNaN(numValue)) return value
    
    // Format avec séparateur de milliers et 2 décimales
    return numValue.toLocaleString('fr-FR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    })
  }

  const requestCameraPermission = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setScanError('Votre navigateur ne supporte pas l\'accès à la caméra')
        return false
      }
      
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      })
      stream.getTracks().forEach(track => track.stop())
      setCameraActive(true)
      setScanError(null)
      return true
    } catch (error) {
      console.error('Erreur permission caméra:', error)
      setScanError('Accès caméra refusé ou indisponible. Vérifiez les permissions.')
      return false
    }
  }

  const startScanner = async () => {
    // Valider le montant avant de démarrer le scanner
    if (!validateMontant(montant)) {
      setToast({
        open: true,
        message: 'Veuillez corriger le montant',
        severity: 'error'
      })
      return
    }

    const allowed = await requestCameraPermission()
    if (allowed) {
      scanningLock.current = false
      setScanning(true)
      setScanResult(null)
      setScanError(null)
    }
  }

  const stopScanner = () => {
    scanningLock.current = true
    setScanning(false)
    setCameraActive(false)
  }

  const handleScan = async (result) => {
    console.log('Scan déclenché, résultat:', result)
    
    if (!result || scanningLock.current) {
      console.log('Scan ignoré:', { result, locked: scanningLock.current })
      return
    }

    // Extraire le code du résultat du scan
    let code = null
    if (Array.isArray(result) && result.length > 0) {
      code = result[0]?.rawValue || result[0]?.text || result[0]
    } else if (typeof result === 'string') {
      code = result
    } else if (result?.rawValue) {
      code = result.rawValue
    } else if (result?.text) {
      code = result.text
    }

    if (!code) {
      console.log('Code QR non détecté:', result)
      return
    }

    console.log('Code QR détecté:', code)

    scanningLock.current = true
    stopScanner()

    try {
      if (!validateMontant(montant)) {
        setToast({
          open: true,
          message: 'Montant invalide',
          severity: 'error'
        })
        scanningLock.current = false
        return
      }

      const montantValue = parseFloat(montant.replace(/\s/g, '').replace(',', '.'))
      console.log('Envoi de la validation:', { code, montantValue })
      
      const response = await api.validateCard(code, montantValue)
      console.log('Réponse de validation:', response)

      if (response?.success) {
        setScanResult({
          ...response.data,
          montant: montantValue
        })
        setShowResultDialog(true)
        setScanCount(prev => prev + 1)
        setToast({ 
          open: true, 
          message: `Transaction de ${formatDisplayMontant(montantValue)} FCFA validée avec succès !`, 
          severity: 'success' 
        })
      } else {
        setToast({
          open: true,
          message: response?.message || 'Carte invalide ou erreur de validation',
          severity: 'error'
        })
        scanningLock.current = false
      }
    } catch (error) {
      console.error('Erreur lors de la validation:', error)
      setToast({
        open: true,
        message: error.message || 'Erreur lors de la validation de la carte',
        severity: 'error'
      })
      scanningLock.current = false
    }
  }

  const handleError = (error) => {
    console.error('Erreur caméra:', error)
    setScanError('Erreur lors de l\'accès à la caméra')
    stopScanner()
  }

  const handleSwitchCamera = () => {
    setFacingMode(prev => (prev === 'environment' ? 'user' : 'environment'))
  }

  const handleNewScan = () => {
    setShowResultDialog(false)
    setScanResult(null)
    // Conserver le montant pour le prochain scan
    startScanner()
  }

  const handleResetScan = () => {
    setShowResultDialog(false)
    setScanResult(null)
    setMontant('')
    setMontantError('')
  }

  const handleMontantChange = (e) => {
    const value = e.target.value
    const formattedValue = formatMontant(value)
    setMontant(formattedValue)
    
    // Valider en temps réel mais ne pas afficher l'erreur immédiatement
    if (formattedValue.trim() !== '') {
      validateMontant(formattedValue)
    } else {
      setMontantError('')
    }
  }

  const handleMontantBlur = () => {
    if (montant.trim() !== '') {
      validateMontant(montant)
      // Formater l'affichage après validation
      const numValue = parseFloat(montant.replace(/\s/g, '').replace(',', '.'))
      if (!isNaN(numValue)) {
        setMontant(numValue.toString())
      }
    }
  }

  const handleCloseToast = () => {
    setToast(prev => ({ ...prev, open: false }))
  }

  const setMontantPreset = (value) => {
    setMontant(value.toString())
    validateMontant(value.toString())
  }

  useEffect(() => {
    return () => stopScanner()
  }, [])

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f8fafc', mt: { xs: 7, md: 8 }, pt: { xs: 1, md: 2 } }}>
      <Container maxWidth="md">
          <Paper sx={{ p: { xs: 2, md: 4 }, borderRadius: 3, boxShadow: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: { xs: 2, md: 4 } }}>
              <QrCodeScannerIcon sx={{ fontSize: { xs: 32, md: 40 }, mr: { xs: 1, md: 2 }, color: '#059669' }} />
              <Typography variant={isMobile ? 'h5' : 'h4'} sx={{ fontWeight: 'bold' }}>
                Scanner une carte
              </Typography>
            </Box>

            {/* Section Montant en FCFA */}
            <Box sx={{ mb: { xs: 2, md: 4 } }}>
              <FormControl fullWidth>
                <TextField
                  label="Montant de la transaction"
                  type="text"
                  value={montant}
                  onChange={handleMontantChange}
                  onBlur={handleMontantBlur}
                  error={!!montantError}
                  helperText={montantError || "Entrez le montant en Francs CFA (FCFA)"}
                  disabled={scanning}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <CurrencyExchangeIcon color="action" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <Typography variant="body2" color="text.secondary" fontWeight="bold">
                          FCFA
                        </Typography>
                      </InputAdornment>
                    ),
                    inputProps: { 
                      inputMode: 'decimal',
                      pattern: '[0-9]*[.,]?[0-9]*'
                    }
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      backgroundColor: scanning ? '#f5f5f5' : 'white'
                    }
                  }}
                  placeholder="Ex: 5000 ou 12500.50"
                />
              </FormControl>
              
              <Box sx={{ 
                mt: { xs: 1.5, md: 2 }, 
                display: 'flex', 
                gap: { xs: 0.5, md: 1 },
                flexWrap: 'wrap'
              }}>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => setMontantPreset(500)}
                  disabled={scanning}
                >
                  500 FCFA
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => setMontantPreset(1000)}
                  disabled={scanning}
                >
                  1 000 FCFA
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => setMontantPreset(2000)}
                  disabled={scanning}
                >
                  2 000 FCFA
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => setMontantPreset(5000)}
                  disabled={scanning}
                >
                  5 000 FCFA
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => setMontantPreset(10000)}
                  disabled={scanning}
                >
                  10 000 FCFA
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => setMontantPreset(25000)}
                  disabled={scanning}
                >
                  25 000 FCFA
                </Button>
              </Box>
            </Box>

            {/* Zone Scanner */}
            <Box
              sx={{
                minHeight: { xs: 300, md: 400 },
                borderRadius: { xs: 2, md: 3 },
                border: scanning ? 'none' : '2px dashed #cbd5e1',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: scanning ? 'transparent' : '#f1f5f9',
                overflow: 'hidden',
                position: 'relative'
              }}
            >
              {scanning ? (
                <Box sx={{ width: '100%', position: 'relative' }}>
                  <QrScanner
                    onScan={handleScan}
                    onError={handleError}
                    constraints={{ 
                      facingMode,
                      aspectRatio: 1,
                      width: { ideal: 1280 },
                      height: { ideal: 720 }
                    }}
                    scanDelay={300}
                    styles={{ 
                      container: { 
                        width: '100%', 
                        height: isMobile ? '300px' : '400px',
                        position: 'relative'
                      },
                      video: {
                        objectFit: 'cover'
                      }
                    }}
                  />
                  
                  {/* Overlay avec instructions */}
                  <Box sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    pointerEvents: 'none'
                  }}>
                    <Box sx={{ 
                      backgroundColor: 'rgba(0, 0, 0, 0.6)', 
                      color: 'white', 
                      textAlign: 'center',
                      py: { xs: 1, md: 1.5 }
                    }}>
                      <Typography variant={isMobile ? 'body2' : 'body1'} fontWeight="medium">
                        Scannez le code QR de la carte
                      </Typography>
                      <Typography variant={isMobile ? 'caption' : 'body2'}>
                        Montant: {formatDisplayMontant(montant)} FCFA
                      </Typography>
                    </Box>
                    
                    <Box sx={{ 
                      display: 'flex', 
                      justifyContent: 'center',
                      alignItems: 'center',
                      flex: 1 
                    }}>
                      <Box sx={{
                        width: { xs: 180, md: 250 },
                        height: { xs: 180, md: 250 },
                        border: { xs: '3px solid rgba(255, 255, 255, 0.7)', md: '4px solid rgba(255, 255, 255, 0.7)' },
                        borderRadius: 2,
                        position: 'relative'
                      }}>
                        {/* Coin décoratif */}
                        <Box sx={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: { xs: 20, md: 30 },
                          height: { xs: 20, md: 30 },
                          borderTop: { xs: '3px solid #059669', md: '4px solid #059669' },
                          borderLeft: { xs: '3px solid #059669', md: '4px solid #059669' }
                        }} />
                        <Box sx={{
                          position: 'absolute',
                          top: 0,
                          right: 0,
                          width: { xs: 20, md: 30 },
                          height: { xs: 20, md: 30 },
                          borderTop: { xs: '3px solid #059669', md: '4px solid #059669' },
                          borderRight: { xs: '3px solid #059669', md: '4px solid #059669' }
                        }} />
                        <Box sx={{
                          position: 'absolute',
                          bottom: 0,
                          left: 0,
                          width: { xs: 20, md: 30 },
                          height: { xs: 20, md: 30 },
                          borderBottom: { xs: '3px solid #059669', md: '4px solid #059669' },
                          borderLeft: { xs: '3px solid #059669', md: '4px solid #059669' }
                        }} />
                        <Box sx={{
                          position: 'absolute',
                          bottom: 0,
                          right: 0,
                          width: { xs: 20, md: 30 },
                          height: { xs: 20, md: 30 },
                          borderBottom: { xs: '3px solid #059669', md: '4px solid #059669' },
                          borderRight: { xs: '3px solid #059669', md: '4px solid #059669' }
                        }} />
                      </Box>
                    </Box>
                    
                    <Box sx={{ 
                      backgroundColor: 'rgba(0, 0, 0, 0.6)', 
                      py: { xs: 1.5, md: 2 },
                      textAlign: 'center'
                    }}>
                      <Box sx={{ pointerEvents: 'auto' }}>
                        <IconButton 
                          onClick={handleSwitchCamera}
                          sx={{ 
                            backgroundColor: 'rgba(255, 255, 255, 0.2)',
                            color: 'white',
                            mr: 2,
                            '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.3)' }
                          }}
                        >
                          <FlipCameraAndroidIcon />
                        </IconButton>
                        <IconButton 
                          onClick={stopScanner}
                          sx={{ 
                            backgroundColor: 'rgba(255, 0, 0, 0.7)',
                            color: 'white',
                            '&:hover': { backgroundColor: 'rgba(255, 0, 0, 0.8)' }
                          }}
                        >
                          <CloseIcon />
                        </IconButton>
                      </Box>
                    </Box>
                  </Box>
                </Box>
              ) : scanError ? (
                <Box sx={{ textAlign: 'center', p: 4 }}>
                  <ErrorIcon sx={{ fontSize: 60, color: '#ef4444', mb: 2 }} />
                  <Typography variant="h6" color="error" gutterBottom>
                    Erreur
                  </Typography>
                  <Typography color="text.secondary" paragraph>
                    {scanError}
                  </Typography>
                  <Button 
                    variant="contained" 
                    onClick={startScanner}
                    startIcon={<CameraAltIcon />}
                    disabled={!montant || !!montantError}
                  >
                    Réessayer
                  </Button>
                </Box>
              ) : (
                <Box sx={{ textAlign: 'center', p: 4 }}>
                  <CameraAltIcon sx={{ fontSize: 80, color: '#64748b', mb: 3 }} />
                  <Typography variant="h6" gutterBottom>
                    Prêt à scanner
                  </Typography>
                  <Typography color="text.secondary" paragraph>
                    Entrez un montant en FCFA puis scannez le code QR de la carte
                  </Typography>
                  <Button 
                    variant="contained" 
                    onClick={startScanner}
                    size="large"
                    startIcon={<QrCodeScannerIcon />}
                    sx={{ mt: 2 }}
                    disabled={!montant || !!montantError}
                  >
                    {montant ? `Scanner pour ${formatDisplayMontant(montant)} FCFA` : 'Démarrer le scanner'}
                  </Button>
                </Box>
              )}
            </Box>

            {/* Actions */}
            <Box sx={{ mt: { xs: 2, md: 4 }, textAlign: 'center' }}>
              <Button 
                variant="outlined" 
                startIcon={!isMobile && <HomeIcon />} 
                onClick={() => navigate('/entreprise/home')}
                sx={{ mr: { xs: 1, md: 2 } }}
                size={isMobile ? 'small' : 'medium'}
              >
                {isMobile ? 'Accueil' : 'Retour à l\'accueil'}
              </Button>
              {!scanning && scanResult && (
                <>
                  <Button 
                    variant="contained" 
                    onClick={handleNewScan}
                    sx={{ mr: { xs: 1, md: 2 }, mb: { xs: 1, md: 0 } }}
                    size={isMobile ? 'small' : 'medium'}
                  >
                    {isMobile ? 'Autre carte' : 'Scanner une autre carte'}
                  </Button>
                  <Button 
                    variant="outlined" 
                    onClick={handleResetScan}
                    size={isMobile ? 'small' : 'medium'}
                  >
                    {isMobile ? 'Nouveau' : 'Nouvelle transaction'}
                  </Button>
                </>
              )}
            </Box>

            {/* Statistiques */}
            {scanCount > 0 && (
              <Box sx={{ 
                mt: { xs: 2, md: 3 }, 
                p: { xs: 1.5, md: 2 }, 
                backgroundColor: '#f0f9ff', 
                borderRadius: 2,
                textAlign: 'center'
              }}>
                <Typography variant={isMobile ? 'caption' : 'body2'} color="text.secondary">
                  <strong>{scanCount}</strong> transaction(s) effectuée(s) cette session • 
                  Total: <strong>{formatDisplayMontant(
                    scanResult?.montant || 0
                  )} FCFA</strong>
                </Typography>
              </Box>
            )}
          </Paper>
        </Container>

        {/* Dialog Résultat */}
        <Dialog 
        open={showResultDialog} 
        maxWidth="sm" 
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3 }
        }}
      >
        <DialogTitle sx={{ bgcolor: '#059669', color: 'white' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <CheckCircleIcon sx={{ mr: 2 }} />
            <Typography variant="h6">Transaction validée !</Typography>
          </Box>
        </DialogTitle>

        <DialogContent sx={{ p: 3 }}>
          {scanResult && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Paper sx={{ p: 3, bgcolor: '#f0fdf4', borderRadius: 2, border: '1px solid #d1fae5' }}>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <Typography variant="h6" gutterBottom sx={{ color: '#059669' }}>
                        Détails de la transaction
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">
                        Entreprise
                      </Typography>
                      <Typography variant="body1" fontWeight="medium">
                        {scanResult.entreprise || 'N/A'}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">
                        Client
                      </Typography>
                      <Typography variant="body1" fontWeight="medium">
                        {scanResult.client || 'N/A'}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">
                        Offre
                      </Typography>
                      <Typography variant="body1" fontWeight="medium">
                        {scanResult.offre || 'N/A'}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">
                        Montant
                      </Typography>
                      <Typography variant="h6" fontWeight="bold" color="#059669">
                        {formatDisplayMontant(scanResult.montant || 0)} FCFA
                      </Typography>
                    </Grid>
                    {scanResult.date && (
                      <Grid item xs={12}>
                        <Typography variant="body2" color="text.secondary">
                          Date & Heure
                        </Typography>
                        <Typography variant="body1">
                          {new Date(scanResult.date).toLocaleString('fr-FR')}
                        </Typography>
                      </Grid>
                    )}
                    {scanResult.transaction_id && (
                      <Grid item xs={12}>
                        <Typography variant="body2" color="text.secondary">
                          Référence
                        </Typography>
                        <Typography variant="body1" sx={{ fontFamily: 'monospace' }}>
                          {scanResult.transaction_id}
                        </Typography>
                      </Grid>
                    )}
                  </Grid>
                </Paper>
              </Grid>
            </Grid>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button 
            onClick={() => setShowResultDialog(false)}
            sx={{ mr: 1 }}
          >
            Fermer
          </Button>
          <Button 
            variant="contained" 
            onClick={handleNewScan}
            startIcon={<QrCodeScannerIcon />}
          >
            Scanner une autre carte
          </Button>
          <Button 
            variant="outlined" 
            onClick={handleResetScan}
            startIcon={<AttachMoneyIcon />}
          >
            Nouveau montant
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar Notifications */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          severity={toast.severity} 
          onClose={handleCloseToast}
          sx={{ width: '100%' }}
          variant="filled"
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default Scanner