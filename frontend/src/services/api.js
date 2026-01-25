// api.js - Version complète avec toutes les fonctions

//const API_URL = 'http://localhost:8000/api'
// Utilisez l'IP du PC au lieu de localhost
const API_URL = 'http://192.168.43.35:8000/api'

// Fonction pour gérer les erreurs
const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Erreur serveur' }))
    throw new Error(error.error || error.detail || 'Erreur serveur')
  }
  return response.json()
}

// Fonction pour récupérer le token
const getToken = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  return user.access || null
}

export const api = {
  // ============ AUTHENTIFICATION ============
  
  login: async (email, password) => {
    const response = await fetch(`${API_URL}/auth/login/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    const data = await handleResponse(response)
    
    // Sauvegarder les tokens et les infos utilisateur
    if (data.user && data.access) {
      localStorage.setItem('user', JSON.stringify({
        ...data.user,
        access: data.access,
        refresh: data.refresh
      }))
    }
    
    return data
  },

  register: async (userData) => {
    const response = await fetch(`${API_URL}/auth/register/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    })
    return handleResponse(response)
  },

  registerClient: async (clientData) => {
    const response = await fetch(`${API_URL}/auth/client/register/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(clientData)
    })
    return handleResponse(response)
  },

  // AJOUTÉ : Inscription influenceur
  registerInfluenceur: async (influenceurData) => {
    const response = await fetch(`${API_URL}/auth/register/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...influenceurData,
        type: 'influenceur'
      })
    })
    return handleResponse(response)
  },

  logout: () => {
    localStorage.removeItem('user')
  },

  // ============ PROFIL ============
  
  getProfile: async () => {
    const token = getToken()
    const response = await fetch(`${API_URL}/profile/`, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    return handleResponse(response)
  },

  updateProfile: async (userData) => {
    const token = getToken()
    const response = await fetch(`${API_URL}/profile/`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(userData)
    })
    const data = await handleResponse(response)
    
    // Mettre à jour le localStorage
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}')
    localStorage.setItem('user', JSON.stringify({
      ...currentUser,
      ...data
    }))
    
    return data
  },

  // ============ SCANNER ============
  
  validateCard: async (qrCode, montant) => {
    const token = getToken()
    const response = await fetch(`${API_URL}/scanner/validate/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ 
        qr_code: qrCode,
        montant: montant 
      })
    })
    return handleResponse(response)
  },
  
  getDashboard: async () => {
    const token = getToken()
    const response = await fetch(`${API_URL}/dashboard/`, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    return handleResponse(response)
  },

  // ============ CARTES TEMPLATES ============
  
  getCartesTemplates: async () => {
    const token = getToken()
    const response = await fetch(`${API_URL}/cartes-templates/`, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    return handleResponse(response)
  },

  getCarteTemplate: async (id) => {
    const token = getToken()
    const response = await fetch(`${API_URL}/cartes-templates/${id}/`, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    return handleResponse(response)
  },

  createCarteTemplate: async (carteData) => {
    const token = getToken()
    const response = await fetch(`${API_URL}/cartes-templates/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(carteData)
    })
    return handleResponse(response)
  },

  updateCarteTemplate: async (id, carteData) => {
    const token = getToken()
    const response = await fetch(`${API_URL}/cartes-templates/${id}/`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(carteData)
    })
    return handleResponse(response)
  },

  deleteCarteTemplate: async (id) => {
    const token = getToken()
    const response = await fetch(`${API_URL}/cartes-templates/${id}/`, {
      method: 'DELETE',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    if (!response.ok) {
      throw new Error('Erreur lors de la suppression')
    }
    return true
  },

  // ============ CARTES CLIENT ============
  
  getCartesClient: async () => {
    const token = getToken()
    const response = await fetch(`${API_URL}/cartes-client/`, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    return handleResponse(response)
  },

  getCarteClient: async (id) => {
    const token = getToken()
    const response = await fetch(`${API_URL}/cartes-client/${id}/`, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    return handleResponse(response)
  },

  acheterCarte: async (carteTemplateId) => {
    const token = getToken()
    const response = await fetch(`${API_URL}/cartes-client/acheter/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ carte_template_id: carteTemplateId })
    })
    return handleResponse(response)
  },

  // ============ CARTES (COMPATIBILITÉ) ============
  
  // ============ CARTES (COMPATIBILITÉ) ============
  // Fonctions de compatibilité pour l'ancien code
  
  getCartes: async () => {
    // Pour les entreprises : retourner les templates
    // Pour les clients : retourner leurs cartes
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    if (user.type === 'entreprise') {
      return api.getCartesTemplates()
    } else if (user.type === 'client') {
      return api.getCartesClient()
    }
    return { results: [] }
  },

  getCarte: async (id) => {
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    if (user.type === 'entreprise') {
      return api.getCarteTemplate(id)
    } else if (user.type === 'client') {
      return api.getCarteClient(id)
    }
    throw new Error('Type d\'utilisateur non supporté')
  },

  createCarte: async (carteData) => {
    return api.createCarteTemplate(carteData)
  },

  updateCarte: async (id, carteData) => {
    return api.updateCarteTemplate(id, carteData)
  },

  deleteCarte: async (id) => {
    return api.deleteCarteTemplate(id)
  },

  // ============ CARTES INFLUENCEURS ============
  
  getCartesInfluenceurs: async () => {
    const token = getToken()
    const response = await fetch(`${API_URL}/cartes-influenceurs/disponibles/`, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    return handleResponse(response)
  },

  // ============ CARTES DISPONIBLES (POUR CLIENTS) ============
  
  getCartesDisponibles: async () => {
    // Les clients voient les templates d'entreprises (sans partenariat)
    const token = getToken()
    const response = await fetch(`${API_URL}/cartes-templates/disponibles/`, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    return handleResponse(response)
  },

  // ============ TRANSACTIONS ============
  
  getTransactions: async () => {
    const token = getToken()
    const response = await fetch(`${API_URL}/transactions/`, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    return handleResponse(response)
  },

  getTransaction: async (id) => {
    const token = getToken()
    const response = await fetch(`${API_URL}/transactions/${id}/`, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    return handleResponse(response)
  },

  // ============ PARTENARIATS ============
  
  getPartenariats: async () => {
    const token = getToken()
    const response = await fetch(`${API_URL}/partenariats/`, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    return handleResponse(response)
  },

  createPartenariat: async (partenariatData) => {
    const token = getToken()
    const response = await fetch(`${API_URL}/partenariats/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(partenariatData)
    })
    return handleResponse(response)
  },

  updatePartenariat: async (id, partenariatData) => {
    const token = getToken()
    const response = await fetch(`${API_URL}/partenariats/${id}/`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(partenariatData)
    })
    return handleResponse(response)
  },

  deletePartenariat: async (id) => {
    const token = getToken()
    const response = await fetch(`${API_URL}/partenariats/${id}/`, {
      method: 'DELETE',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    if (!response.ok) {
      throw new Error('Erreur lors de la suppression')
    }
    return true
  },

  // ============ OFFRES ============
  
  getOffres: async () => {
    const token = getToken()
    const response = await fetch(`${API_URL}/offres/`, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    return handleResponse(response)
  },

  createOffre: async (offreData) => {
    const token = getToken()
    const response = await fetch(`${API_URL}/offres/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(offreData)
    })
    return handleResponse(response)
  },

  updateOffre: async (id, offreData) => {
    const token = getToken()
    const response = await fetch(`${API_URL}/offres/${id}/`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(offreData)
    })
    return handleResponse(response)
  },

  deleteOffre: async (id) => {
    const token = getToken()
    const response = await fetch(`${API_URL}/offres/${id}/`, {
      method: 'DELETE',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    if (!response.ok) {
      throw new Error('Erreur lors de la suppression')
    }
    return true
  },

  // ============ NOTIFICATIONS ============
  
  getNotifications: async () => {
    const token = getToken()
    const response = await fetch(`${API_URL}/notifications/`, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    return handleResponse(response)
  },

  markAllNotificationsAsRead: async () => {
    const token = getToken()
    const response = await fetch(`${API_URL}/notifications/mark_all_as_read/`, {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    return handleResponse(response)
  },

  // ============ HISTORIQUE DES SCANS ============
  
  getScanHistorique: async () => {
    const token = getToken()
    const response = await fetch(`${API_URL}/scans/`, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    return handleResponse(response)
  },

  // ============ SEED DATA (DÉVELOPPEMENT) ============
  
  seedData: async () => {
    const response = await fetch(`${API_URL}/seed-data/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    })
    return handleResponse(response)
  },

  // ============ ENTREPRISES ============
  
  getEntreprises: async () => {
    const token = getToken()
    const response = await fetch(`${API_URL}/entreprises/`, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    return handleResponse(response)
  },



  // ============ ACCEPTER/REFUSER PARTENARIAT ============
  
  accepterPartenariat: async (id, data = {}) => {
    const token = getToken()
    const response = await fetch(`${API_URL}/partenariats/${id}/`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ statut: 'en_cours', ...data })
    })
    return handleResponse(response)
  },

  refuserPartenariat: async (id) => {
    const token = getToken()
    const response = await fetch(`${API_URL}/partenariats/${id}/`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ statut: 'annule' })
    })
    return handleResponse(response)
  },

  // ============ STATISTIQUES INFLUENCEUR ============
  
  getStatistiquesInfluenceur: async () => {
    const token = getToken()
    const response = await fetch(`${API_URL}/statistiques/influenceur/`, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    return handleResponse(response)
  },

  getTopClientsInfluenceur: async () => {
    const token = getToken()
    const response = await fetch(`${API_URL}/top-clients/influenceur/`, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    return handleResponse(response)
  },

  // ============ STATISTIQUES ENTREPRISE ============
  
  getStatistiquesEntreprise: async () => {
    const token = getToken()
    const response = await fetch(`${API_URL}/statistiques/entreprise/`, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    return handleResponse(response)
  },

  // ============ HISTORIQUE CLIENT ============
  
  getHistorique: async () => {
    const token = getToken()
    const response = await fetch(`${API_URL}/historique/client/`, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    return handleResponse(response)
  },

  // ============ VALIDER CARTE (SCANNER) ============
  
  validateCard: async (code, montant) => {
    const token = getToken()
    const response = await fetch(`${API_URL}/scanner/validate/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ qr_code: code, montant })
    })
    return handleResponse(response)
  },

  // ============ UTILITAIRES ============
  
  // AJOUTÉ : Vérifier la connexion API
  checkConnection: async () => {
    try {
      const response = await fetch(`${API_URL}/`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      })
      
      if (response.ok) {
        const data = await response.json()
        return { 
          connected: true, 
          message: 'API disponible',
          data 
        }
      }
      
      return { 
        connected: false, 
        message: `API erreur ${response.status}` 
      }
    } catch (error) {
      return { 
        connected: false, 
        message: `Erreur connexion: ${error.message}` 
      }
    }
  },

  // AJOUTÉ : Rafraîchir le token
  refreshToken: async () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    const refreshToken = user.refresh
    
    if (!refreshToken) {
      throw new Error('Aucun token de rafraîchissement disponible')
    }

    const response = await fetch(`${API_URL}/auth/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh: refreshToken })
    })

    const data = await handleResponse(response)
    
    // Mettre à jour le token dans localStorage
    if (data.access) {
      const updatedUser = { ...user, access: data.access }
      localStorage.setItem('user', JSON.stringify(updatedUser))
      return data.access
    }
    
    throw new Error('Impossible de rafraîchir le token')
  }
}

export default api