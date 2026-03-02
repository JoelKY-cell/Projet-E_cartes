# Changements Effectués - E_CARTES

## 1. Gestion Automatique des Expirations

### Modèles (models.py)

#### CarteClient
- Ajout de la méthode `check_and_update_status()` pour vérifier et mettre à jour automatiquement le statut
- Modification de `save()` pour mettre à jour le statut si la carte est expirée

#### Partenariat
- Ajout de la méthode `is_expired()` pour vérifier si le partenariat est expiré
- Ajout de la méthode `check_and_update_status()` qui:
  - Met à jour le statut du partenariat à "terminé" si expiré
  - Désactive automatiquement les cartes templates associées
  - Marque les cartes clients comme expirées

### Vues

#### ScannerView (views.py)
- Vérification automatique du statut de la carte avant le scan
- Rejet des cartes expirées ou bloquées avec message d'erreur explicite

#### CarteClientViewSet (views_cartes.py)
- Vérification et mise à jour du statut lors de la récupération des cartes

#### PartenariatViewSet (views.py)
- Vérification automatique des partenariats expirés lors de la liste

### Commande de Management
- Création de `check_expirations.py` pour vérifier périodiquement les expirations
- Utilisation: `python manage.py check_expirations`
- À exécuter via cron job ou scheduler

## 2. Correction du Calcul de Durée

Le calcul de durée utilise maintenant correctement les jours:
- `duree_validite_jours` dans CarteTemplate est en JOURS
- 1 jour = 1 jour (pas 1 mois)
- Utilisation de `timedelta(days=duree_validite_jours)`

## 3. Nouvelle Charte Graphique

### Couleurs Principales

#### Landing Page
- Arrière-plan général: `#FFFFFF`
- Arrière-plan sections: `#F5F7FA`
- Titres principaux: `#1E2B3A`
- Sous-titres/texte: `#4A5568`
- Boutons primaires (CTA): `#F9A826`
- Boutons secondaires: `#2D9CDB`
- Liens/icônes: `#27AE60`
- Footer: `#1E2B3A`

#### Dashboard Entreprise
- Arrière-plan général: `#F9FAFC`
- Sidebar: `#1E2B3A`
- Cartes statistiques: `#FFFFFF`
- Valeurs/chiffres clés: `#F9A826`
- Graphiques: `#2D9CDB`, `#27AE60`, `#F9A826`
- Alertes: `#E74C3C`
- Succès: `#27AE60`

#### Dashboard Influenceur
- Arrière-plan général: `#F5F7FA`
- Statistiques clés: `#F9A826`
- Graphiques: `#2D9CDB`
- Gains/revenus: `#27AE60`

#### Dashboard Client
- Arrière-plan général: `#FFFFFF`
- Carte de fidélité: `#F9A826`
- Points/solde: `#27AE60`
- Offres disponibles: `#2D9CDB`

### Fichiers Modifiés

#### Backend
- `core/models.py`: Ajout des méthodes d'expiration
- `core/views.py`: Vérification des statuts
- `core/views_cartes.py`: Vérification des statuts
- `core/management/commands/check_expirations.py`: Commande de vérification

#### Frontend
- `src/index.css`: Variables CSS avec nouvelle charte
- `src/theme.js`: Thème MUI avec nouvelle charte
- `src/main.jsx`: Application du thème MUI

## 4. Utilisation

### Vérification Manuelle des Expirations
```bash
cd backend
python manage.py check_expirations
```

### Automatisation (Cron Job)
Ajouter dans crontab (Linux/Mac):
```bash
# Vérifier les expirations toutes les heures
0 * * * * cd /path/to/backend && python manage.py check_expirations
```

Ou utiliser Windows Task Scheduler pour Windows.

### Migration de la Base de Données
```bash
cd backend
python manage.py makemigrations
python manage.py migrate
```

## 5. Comportement

### Cartes Expirées
- Statut automatiquement mis à "expiree" après la date d'expiration
- Impossible de scanner une carte expirée
- Message d'erreur: "Carte expiree. Cette carte ne peut plus être utilisée."

### Partenariats Expirés
- Statut automatiquement mis à "termine" après la date de fin
- Cartes templates associées désactivées
- Cartes clients associées marquées comme expirées

### Affichage Client
- Les cartes expirées s'affichent avec le statut "expiree"
- Les clients ne peuvent plus utiliser les cartes expirées

## 6. Tests Recommandés

1. Créer un partenariat avec durée de 1 jour
2. Vérifier que le calcul est correct (1 jour, pas 1 mois)
3. Attendre l'expiration ou modifier manuellement la date
4. Exécuter `python manage.py check_expirations`
5. Vérifier que le partenariat et les cartes sont expirés
6. Tenter de scanner une carte expirée
7. Vérifier le message d'erreur
