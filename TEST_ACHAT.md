# Script de test - Système d'achat de cartes

## Prérequis
- Backend Django en cours d'exécution sur http://192.168.43.35:8000
- Frontend React en cours d'exécution
- Base de données avec au moins une entreprise et des cartes créées

## Test 1 : Créer des cartes (Entreprise)

1. Se connecter en tant qu'entreprise
   - Email : entreprise@test.com
   - Mot de passe : test123

2. Aller dans "Cartes" (menu entreprise)

3. Créer une nouvelle carte :
   - Type : standard
   - Prix : 5000 FCFA
   - Offre : Sélectionner une offre existante ou en créer une
   - Statut : active
   - Utilisations : 1000

4. Vérifier que la carte apparaît dans la liste

## Test 2 : Acheter une carte (Client)

1. Se déconnecter et créer un compte client :
   - Aller sur /auth/Register
   - Remplir le formulaire avec type "client"
   - Email : client@test.com
   - Mot de passe : test123

2. Se connecter avec le compte client

3. Aller dans "Cartes d'Entreprises" (menu client)

4. Vérifier que les cartes disponibles s'affichent

5. Cliquer sur "Acheter" pour une carte

6. Vérifier le message : "Achat validé ! Votre carte est maintenant disponible dans Mes Cartes"

## Test 3 : Voir la carte achetée

1. Aller dans "Mes Cartes" (menu client)

2. Vérifier que la carte achetée apparaît

3. Cliquer sur "Afficher la carte"

4. Vérifier que le QR code s'affiche

5. Vérifier les informations :
   - Nom de l'entreprise
   - Offre
   - Code unique
   - Type de carte
   - Statistiques (scans, utilisations restantes)

## Test 4 : Scanner la carte (Entreprise)

1. Se déconnecter et se reconnecter en tant qu'entreprise

2. Aller dans "Scanner" (menu entreprise)

3. Scanner le QR code de la carte client
   - Utiliser un scanner QR ou entrer le code manuellement

4. Entrer un montant (ex: 10000 FCFA)

5. Valider le scan

6. Vérifier la transaction :
   - Montant original
   - Réduction appliquée
   - Montant final
   - Message de succès

## Test 5 : Vérifier les statistiques

### Client
1. Se reconnecter en tant que client

2. Aller dans "Historique"

3. Vérifier que la transaction apparaît

4. Vérifier les économies réalisées

5. Aller dans "Mes Cartes" et voir la carte

6. Vérifier que scan_count a augmenté

7. Vérifier que utilisations_restantes a diminué

### Entreprise
1. Se reconnecter en tant qu'entreprise

2. Aller dans "Statistiques"

3. Vérifier :
   - Total cartes vendues
   - Cartes scannées
   - Total transactions
   - Revenus totaux
   - Top clients

## Test 6 : Notifications

1. Se reconnecter en tant que client

2. Vérifier les notifications (icône cloche)

3. Vérifier qu'il y a une notification "Achat validé"

4. Vérifier qu'il y a une notification "Carte utilisée" (après scan)

## Résultats attendus

✅ Les cartes disponibles s'affichent correctement
✅ L'achat est validé immédiatement sans paiement
✅ Le QR code est généré automatiquement
✅ La carte apparaît dans "Mes Cartes"
✅ Le QR code est unique et scannable
✅ Les statistiques sont mises à jour automatiquement
✅ Les transactions sont enregistrées
✅ Les notifications sont créées
✅ L'historique est accessible

## Dépannage

### Erreur : "Impossible de récupérer les cartes"
- Vérifier que le backend est en cours d'exécution
- Vérifier l'URL de l'API dans frontend/src/services/api.js

### Erreur : "Seuls les clients peuvent acheter des cartes"
- Vérifier que vous êtes connecté en tant que client
- Vérifier le token JWT dans localStorage

### Erreur : "Cette carte a déjà été achetée"
- La carte a déjà un client assigné
- Créer une nouvelle carte ou utiliser une autre carte disponible

### Le QR code ne s'affiche pas
- Vérifier que le package react-qr-code est installé
- Vérifier que la carte a bien un code généré

### Les statistiques ne se mettent pas à jour
- Vérifier que le scan a bien été validé
- Rafraîchir la page
- Vérifier les logs du backend
