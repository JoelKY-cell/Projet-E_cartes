# Guide de Test - Nouvelles Fonctionnalités

## 🎯 Fonctionnalités Implémentées

### ✅ 1. Expiration Automatique des Partenariats
**Problème résolu**: Les partenariats ne s'expiraient pas automatiquement

**Solution**:
- Vérification automatique lors de l'affichage de la liste
- Commande manuelle: `python manage.py check_expirations`
- Mise à jour du statut à "terminé"
- Désactivation des cartes associées

**Test**:
1. Créer un partenariat avec `date_fin` dans le passé
2. Accéder à `/influenceur/partenariats` ou `/entreprise/partenariats`
3. Le statut devrait être "terminé"
4. Les cartes associées devraient être inactives

### ✅ 2. Expiration Automatique des Cartes
**Problème résolu**: Les cartes ne s'expiraient pas automatiquement

**Solution**:
- Vérification lors de la récupération des cartes
- Vérification lors du scan
- Mise à jour automatique du statut

**Test**:
1. Créer une carte avec `date_expiration` dans le passé
2. Accéder à `/client/mes-cartes`
3. Le statut devrait être "expiree"
4. Tenter de scanner la carte → Erreur "Carte expiree"

### ✅ 3. Correction du Calcul de Durée
**Problème résolu**: 1 jour était calculé comme 1 mois

**Solution**:
- Utilisation correcte de `timedelta(days=duree_validite_jours)`
- 1 jour = 1 jour (24 heures)

**Test**:
1. Créer un partenariat avec `nombre_jours = 1`
2. Vérifier que `date_fin = date_debut + 1 jour`
3. Créer une carte avec `duree_validite_jours = 1`
4. Vérifier que `date_expiration = date_achat + 1 jour`

### ✅ 4. Vérification lors du Scan
**Problème résolu**: Les cartes expirées pouvaient être scannées

**Solution**:
- Vérification du statut avant le scan
- Message d'erreur explicite

**Test**:
1. Scanner une carte active → Succès
2. Scanner une carte expirée → Erreur "Carte expiree. Cette carte ne peut plus être utilisée."
3. Scanner une carte bloquée → Erreur "Carte bloquee. Cette carte ne peut plus être utilisée."

### ✅ 5. Nouvelle Charte Graphique
**Changements**:
- Orange principal: `#F9A826`
- Bleu nuit: `#1E2B3A`
- Vert: `#27AE60`
- Bleu électrique: `#2D9CDB`

**Fichiers modifiés**:
- `frontend/src/index.css`
- `frontend/src/theme.js` (nouveau)
- `frontend/src/main.jsx`

**Test**:
1. Lancer le frontend: `npm run dev`
2. Vérifier les couleurs des boutons (orange)
3. Vérifier les couleurs de la sidebar (bleu nuit)
4. Vérifier les couleurs des statistiques (vert pour succès)

## 🚀 Commandes Utiles

### Backend
```bash
# Vérifier les expirations manuellement
python manage.py check_expirations

# Lancer le serveur
python manage.py runserver 192.168.43.35:8000
```

### Frontend
```bash
# Installer les dépendances (si nécessaire)
npm install

# Lancer le serveur de développement
npm run dev
```

## 📋 Checklist de Test

- [ ] Créer un partenariat avec durée de 1 jour
- [ ] Vérifier que la date de fin = date de début + 1 jour
- [ ] Attendre 1 jour ou modifier manuellement la date
- [ ] Exécuter `python manage.py check_expirations`
- [ ] Vérifier que le partenariat est "terminé"
- [ ] Vérifier que les cartes associées sont "expiree"
- [ ] Tenter de scanner une carte expirée
- [ ] Vérifier le message d'erreur
- [ ] Vérifier les nouvelles couleurs dans le frontend
- [ ] Tester sur mobile (responsive)

## 🔧 Automatisation (Optionnel)

### Linux/Mac (Crontab)
```bash
# Éditer le crontab
crontab -e

# Ajouter cette ligne pour vérifier toutes les heures
0 * * * * cd /path/to/backend && /path/to/python manage.py check_expirations
```

### Windows (Task Scheduler)
1. Ouvrir "Planificateur de tâches"
2. Créer une tâche de base
3. Déclencheur: Quotidien ou Toutes les heures
4. Action: Démarrer un programme
5. Programme: `python.exe`
6. Arguments: `manage.py check_expirations`
7. Répertoire: `d:\Projet E_cartes\backend`

## 📝 Notes Importantes

1. **Durée en jours**: Toujours utiliser des jours, pas des mois
2. **Vérification automatique**: Se fait lors de l'affichage des listes
3. **Commande manuelle**: Utile pour forcer la vérification
4. **Statuts des cartes**: 
   - `active`: Carte utilisable
   - `expiree`: Carte expirée, non utilisable
   - `bloquee`: Carte bloquée, non utilisable
5. **Statuts des partenariats**:
   - `demande`: En attente d'acceptation
   - `en_cours`: Actif
   - `termine`: Expiré ou terminé
   - `annule`: Annulé

## 🎨 Palette de Couleurs

### Couleurs Principales
- **Orange**: `#F9A826` - Boutons primaires, CTA
- **Bleu Nuit**: `#1E2B3A` - Titres, sidebar
- **Vert**: `#27AE60` - Succès, gains
- **Bleu Électrique**: `#2D9CDB` - Boutons secondaires
- **Rouge**: `#E74C3C` - Alertes, erreurs

### Couleurs de Fond
- **Blanc**: `#FFFFFF` - Fond principal
- **Gris Clair**: `#F5F7FA` - Sections alternées
- **Gris Très Clair**: `#F9FAFC` - Fond dashboard

### Couleurs de Texte
- **Texte Principal**: `#1E2B3A` - Titres
- **Texte Secondaire**: `#4A5568` - Paragraphes
