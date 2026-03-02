import { Box, Container, Typography } from '@mui/material'

const Footer = () => {
  return (
    <Box
      component="footer"
      sx={{
        borderTop: '1px solid rgba(17, 42, 42, 0.12)',
        bgcolor: 'rgba(255, 255, 255, 0.72)',
        backdropFilter: 'blur(8px)',
        py: 2.5,
      }}
    >
      <Container maxWidth="lg">
        <Typography variant="body2" sx={{ color: '#4d676a', textAlign: 'center', fontWeight: 600 }}>
          E_CARTES
        </Typography>
      </Container>
    </Box>
  )
}

export default Footer
