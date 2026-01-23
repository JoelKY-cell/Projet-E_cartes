import { Routes, Route, Navigate } from 'react-router-dom'
import { useState, useEffect, Suspense } from 'react'
import PublicNavbar from './components/PublicNavbar'
import AuthNavbar from './components/AuthNavbar'
import Footer from './components/Footer'
import api from './services/api'

// Pages - Correction des imports
import Index from './pages/index/Index'
import InfluenceurHome from './pages/influenceur/InfluenceurHome'
import Communaute from './pages/influenceur/Communaute'
import Partenariats from './pages/influenceur/Partenariats'
import Statistiques from './pages/influenceur/Statistiques'
import CompteInfluenceur from './pages/influenceur/Compte'
import EntrepriseHome from './pages/entreprise/EntrepriseHome'
import Scanner from './pages/entreprise/Scanner'
import PartenariatsEntreprise from './pages/entreprise/Partenariats'
import CartesEntreprise from './pages/entreprise/Cartes'
import Abonnements from './pages/entreprise/Abonnements'
import StatistiquesEntreprise from './pages/entreprise/Statistiques'
import CompteEntreprise from './pages/entreprise/Compte'
import ClientHome from './pages/client/ClientHome'
import MesCartes from './pages/client/MesCartes'
import CarteDetails from './pages/client/CarteDetails'
import CartesEntreprises from './pages/client/CartesEntreprises'
import CartesInfluenceurs from './pages/client/CartesInfluenceurs'
import Historique from './pages/client/Historique'
import CompteClient from './pages/client/Compte'
import AuthInfluenceur from './pages/auth/AuthInfluenceur'
import AuthEntreprise from './pages/auth/AuthEntreprise'
import AuthClient from './pages/auth/AuthClient'

// AJOUTEZ CES IMPORTS
import Login from './pages/auth/login'
import Register from './pages/auth/register'

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // 🔹 Charger l'utilisateur depuis localStorage
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('user') || 'null')
    if (storedUser && storedUser.access) {
      setUser(storedUser)
    }
    setLoading(false)
  }, [])

  // 🔹 Après login
  const handleLogin = (userData) => {
    setUser(userData)
  }

  // 🔹 Logout
  const handleLogout = () => {
    localStorage.removeItem('user')
    setUser(null)
  }

  if (loading) return <div>Chargement...</div>

  return (
    <div className="App" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {user ? (
        <div style={{ display: 'flex', flex: 1 }}>
          <AuthNavbar user={user} onLogout={handleLogout} />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <div style={{ flex: 1, bgcolor: 'white' }}>
              <Suspense fallback={<div>Chargement...</div>}>
                <Routes>
              <Route path="/" element={<Navigate to={`/${user.type}/home`} />} />

            {/* Routes d'authentification (Nouvelles) */}
            <Route path="/auth/Login" element={<Login onLogin={handleLogin} />} />
            <Route path="/auth/Register" element={<Register />} />

            {/* Influenceur */}
            <Route path="/influenceur/home" element={
              user?.type === 'influenceur' ? <InfluenceurHome user={user} /> : <Navigate to="/auth/Login" />
            } />
            <Route path="/influenceur/InfluenceurHome" element={
              user?.type === 'influenceur' ? <InfluenceurHome user={user} /> : <Navigate to="/auth/Login" />
            } />
            <Route path="/influenceur/communaute" element={
              user?.type === 'influenceur' ? <Communaute user={user} /> : <Navigate to="/auth/Login" />
            } />
            <Route path="/influenceur/partenariats" element={
              user?.type === 'influenceur' ? <Partenariats user={user} /> : <Navigate to="/auth/Login" />
            } />
            <Route path="/influenceur/statistiques" element={
              user?.type === 'influenceur' ? <Statistiques user={user} /> : <Navigate to="/auth/Login" />
            } />
            <Route path="/influenceur/compte" element={
              user?.type === 'influenceur' ? <CompteInfluenceur /> : <Navigate to="/auth/Login" />
            } />

            {/* Entreprise */}
            <Route path="/entreprise/home" element={
              user?.type === 'entreprise' ? <EntrepriseHome user={user} /> : <Navigate to="/auth/Login" />
            } />
            <Route path="/entreprise/EntrepriseHome" element={
              user?.type === 'entreprise' ? <EntrepriseHome user={user} /> : <Navigate to="/auth/Login" />
            } />
            <Route path="/entreprise/scanner" element={
              user?.type === 'entreprise' ? <Scanner user={user} /> : <Navigate to="/auth/Login" />
            } />
            <Route path="/entreprise/Scanner" element={
              user?.type === 'entreprise' ? <Scanner user={user} /> : <Navigate to="/auth/Login" />
            } />
            <Route path="/entreprise/partenariats" element={
              user?.type === 'entreprise' ? <PartenariatsEntreprise user={user} /> : <Navigate to="/auth/Login" />
            } />
            <Route path="/entreprise/cartes" element={
              user?.type === 'entreprise' ? <CartesEntreprise user={user} /> : <Navigate to="/auth/Login" />
            } />
            <Route path="/entreprise/abonnements" element={
              user?.type === 'entreprise' ? <Abonnements user={user} /> : <Navigate to="/auth/Login" />
            } />
            <Route path="/entreprise/statistiques" element={
              user?.type === 'entreprise' ? <StatistiquesEntreprise user={user} /> : <Navigate to="/auth/Login" />
            } />
            <Route path="/entreprise/compte" element={
              user?.type === 'entreprise' ? <CompteEntreprise /> : <Navigate to="/auth/Login" />
            } />

            {/* Client */}
            <Route path="/client/home" element={
              user?.type === 'client' ? <ClientHome user={user} /> : <Navigate to="/auth/Login" />
            } />
            <Route path="/client/ClientHome" element={
              user?.type === 'client' ? <ClientHome user={user} /> : <Navigate to="/auth/Login" />
            } />
            <Route path="/client/mes-cartes" element={
              user?.type === 'client' ? <MesCartes user={user} /> : <Navigate to="/auth/Login" />
            } />
            <Route path="/client/carte/:id" element={
              user?.type === 'client' ? <CarteDetails user={user} /> : <Navigate to="/auth/Login" />
            } />
            <Route path="/client/cartes-entreprises" element={
              user?.type === 'client' ? <CartesEntreprises user={user} /> : <Navigate to="/auth/Login" />
            } />
            <Route path="/client/cartes-influenceurs" element={
              user?.type === 'client' ? <CartesInfluenceurs user={user} /> : <Navigate to="/auth/Login" />
            } />
            <Route path="/client/historique" element={
              user?.type === 'client' ? <Historique user={user} /> : <Navigate to="/auth/Login" />
            } />
            <Route path="/client/compte" element={
              user?.type === 'client' ? <CompteClient /> : <Navigate to="/auth/Login" />
            } />

                  {/* Anciennes routes d'authentification (à garder pour compatibilité) */}
                  <Route path="/auth/influenceur" element={<AuthInfluenceur onLogin={handleLogin} />} />
                  <Route path="/auth/entreprise" element={<AuthEntreprise onLogin={handleLogin} />} />
                  <Route path="/auth/client" element={<AuthClient onLogin={handleLogin} />} />
                </Routes>
              </Suspense>
            </div>
            <Footer />
          </div>
        </div>
      ) : (
        <Suspense fallback={<div>Chargement...</div>}>
          <Routes>
            <Route path="/auth/Login" element={<Login onLogin={handleLogin} />} />
            <Route path="/auth/Register" element={<Register />} />
            <Route path="/auth/influenceur" element={<AuthInfluenceur onLogin={handleLogin} />} />
            <Route path="/auth/entreprise" element={<AuthEntreprise onLogin={handleLogin} />} />
            <Route path="/auth/client" element={<AuthClient onLogin={handleLogin} />} />
            <Route path="/" element={
              <>
                <div style={{ flex: 1 }}>
                  <Index />
                </div>
                <Footer />
              </>
            } />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Suspense>
      )}
    </div>
  )
}

export default App