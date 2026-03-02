# E_CARTES - Système de Cartes de Fidélité Communautaires

## Description

E_CARTES est une plateforme de gestion de cartes de fidélité communautaires permettant aux entreprises, influenceurs et clients d'interagir dans un écosystème de récompenses et de partenariats.

## Fonctionnalités Principales

### Pour les Entreprises
- Création et gestion de cartes de fidélité (Standard, VIP, Premium)
- Création d'offres promotionnelles
- Scanner de QR codes pour valider les transactions
- Statistiques détaillées (scans, clients, revenus)
- Gestion des partenariats avec influenceurs
- Système d'abonnements (Basique, Pro, Entreprise)

### Pour les Influenceurs
- Création de partenariats avec les entreprises
- Suivi des commissions en temps réel
- Statistiques de performance (scans, revenus)
- Gestion des cartes communautaires
- Top 3 des meilleurs clients

### Pour les Clients
- Achat de cartes de fidélité
- Visualisation des cartes avec QR codes
- Historique des transactions et économies
- Accès aux cartes d'entreprises et d'influenceurs
- Suivi des récompenses

## Technologies Utilisées

### Backend
- Django 4.x
- Django REST Framework
- PostgreSQL / SQLite
- JWT Authentication
- QR Code Generation

### Frontend
- React 18
- Material-UI (MUI)
- React Router
- Axios

## Installation

### Prérequis
- Python 3.8+
- Node.js 16+
- npm ou yarn

### Backend

1. Cloner le repository
```bash
git clone <repository-url>
cd Projet E_cartes/backend
```

2. Créer un environnement virtuel
```bash
python -m venv venv
source venv/bin/activate  # Linux/Mac
venv\Scripts\activate     # Windows
```

3. Installer les dépendances
```bash
pip install -r requirements.txt
```

4. Configurer la base de données
```bash
python manage.py makemigrations
python manage.py migrate
```

5. Lancer le serveur
```bash
python manage.py runserver 192.168.43.35:8000
```

### Frontend

1. Aller dans le dossier frontend
```bash
cd ../frontend
```

2. Installer les dépendances
```bash
npm install
```

3. Configurer l'API URL dans `src/services/api.js`
```javascript
const API_URL = 'http://192.168.43.35:8000/api'
```

4. Lancer l'application
```bash
npm run dev
```

## Structure du Projet

```
Projet E_cartes/
├── backend/
│   ├── core/
│   │   ├── models.py          # Modèles de données
│   │   ├── views.py           # Vues principales
│   │   ├── views_cartes.py    # Vues pour les cartes
│   │   ├── views_statistiques.py  # Vues pour les statistiques
│   │   ├── serializers.py     # Serializers DRF
│   │   └── urls.py            # Routes API
│   ├── media/                 # Fichiers uploadés (QR codes)
│   └── manage.py
├── frontend/
│   ├── src/
│   │   ├── components/        # Composants réutilisables
│   │   ├── pages/             # Pages de l'application
│   │   │   ├── auth/          # Pages d'authentification
│   │   │   ├── client/        # Pages client
│   │   │   ├── entreprise/    # Pages entreprise
│   │   │   └── influenceur/   # Pages influenceur
│   │   ├── services/          # Services API
│   │   └── App.jsx            # Composant principal
│   └── package.json
└── README.md
```

## Modèles de Données

### User
- Types : client, entreprise, influenceur
- Authentification JWT

### CarteTemplate
- Créée par les entreprises
- Types : standard, vip, premium
- Liée à une offre

### CarteClient
- Carte achetée par un client
- QR code unique
- Statistiques d'utilisation

### Partenariat
- Lien entre entreprise et influenceur
- Commission (pourcentage ou montant fixe)
- Statut : demande, en_cours, termine, annule

### Transaction
- Enregistrement des scans
- Calcul automatique des réductions
- Mise à jour des statistiques

## API Endpoints

### Authentification
- `POST /api/auth/login/` - Connexion
- `POST /api/auth/register/` - Inscription
- `POST /api/auth/client/register/` - Inscription client

### Cartes
- `GET /api/cartes-templates/` - Liste des templates (entreprise)
- `GET /api/cartes-client/` - Cartes du client
- `GET /api/cartes-templates/disponibles/` - Cartes disponibles à l'achat
- `GET /api/cartes-influenceurs/disponibles/` - Cartes d'influenceurs
- `POST /api/cartes-client/acheter/` - Acheter une carte

### Partenariats
- `GET /api/partenariats/` - Liste des partenariats
- `POST /api/partenariats/` - Créer un partenariat
- `PATCH /api/partenariats/{id}/` - Accepter/Refuser

### Statistiques
- `GET /api/statistiques/entreprise/` - Stats entreprise
- `GET /api/statistiques/influenceur/` - Stats influenceur
- `GET /api/historique/client/` - Historique client

### Scanner
- `POST /api/scanner/validate/` - Valider un scan

## Fonctionnalités Clés

### Système de Cartes
- Design moderne avec gradients (bleu, noir, or)
- QR codes uniques générés automatiquement
- Numéros de carte formatés
- Statut (active/inactive/expiree)
- **Expiration automatique** des cartes
- Vérification du statut lors du scan

### Système de Partenariats
- Demandes de partenariat
- Acceptation avec définition du prix
- Calcul automatique des commissions basé sur les transactions
- Création automatique de cartes communautaires
- **Expiration automatique** des partenariats
- Désactivation automatique des cartes associées

### Système de Transactions
- Scan de QR codes
- Calcul automatique des réductions
- Mise à jour des statistiques en temps réel
- Notifications automatiques
- Rejet des cartes expirées ou bloquées

### Système d'Abonnements
- 3 plans : Basique, Pro, Entreprise
- Limitations par plan
- Changement d'abonnement en temps réel

## Design System

### Couleurs
- Primary: #059669 (vert)
- Cartes Standard: Gradient bleu (#1e40af → #3b82f6)
- Cartes VIP: Gradient noir (#1f2937 → #4b5563)
- Cartes Premium: Gradient or (#b45309 → #fbbf24)

### Composants
- CarteDisplay : Affichage uniforme des cartes
- Design responsive avec mobile-responsive.css
- Animations et transitions fluides

## Sécurité

- Authentification JWT
- Validation des types d'utilisateurs
- Protection des routes API
- Validation des données côté backend

## Responsive Design

- Mobile-first approach
- Breakpoints : 600px (mobile), 900px (tablet)
- Adaptation automatique des layouts
- QR codes redimensionnables

## Commandes de Management

### Vérification des Expirations
```bash
python manage.py check_expirations
```
Vérifie et met à jour automatiquement les statuts des cartes et partenariats expirés.

### Test des Fonctionnalités
```bash
python manage.py test_expirations
```
Teste les fonctionnalités d'expiration et crée des données de test.

### Automatisation (Recommandé)
**Linux/Mac (Crontab)**:
```bash
0 * * * * cd /path/to/backend && python manage.py check_expirations
```

**Windows (Task Scheduler)**:
- Programme: `python.exe`
- Arguments: `manage.py check_expirations`
- Répertoire: `d:\Projet E_cartes\backend`

## Documentation Supplémentaire

- `DEMARRAGE_RAPIDE.md` - Guide de démarrage rapide
- `RESUME.md` - Résumé complet des modifications
- `GUIDE_TEST.md` - Guide de test détaillé
- `CHANGEMENTS.md` - Documentation technique des changements
- `backend/COMMANDES.md` - Documentation des commandes de management
- `LISTE_MODIFICATIONS.md` - Liste de tous les fichiers modifiés

## Auteur

Projet développé pour la gestion de cartes de fidélité communautaires.

## Licence

Propriétaire
