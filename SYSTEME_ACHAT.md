# Système d'Achat de Cartes - Documentation

## Vue d'ensemble

Le système d'achat de cartes a été implémenté sans intégration d'API de paiement. L'achat est validé immédiatement lors du clic sur le bouton "Acheter".

## Flux d'achat

### 1. Client consulte les cartes disponibles
- Page : `/client/cartes-entreprises`
- Affiche toutes les cartes actives sans client assigné
- Chaque carte affiche : nom entreprise, type, offre, prix

### 2. Client clique sur "Acheter"
- Appel API : `POST /api/cartes/{id}/acheter/`
- Validation immédiate sans paiement
- Message : "Achat validé ! Votre carte est maintenant disponible dans Mes Cartes"

### 3. Génération automatique du QR code
- Code unique généré : `{code_carte}-{id_client}-{timestamp}`
- QR code sauvegardé dans : `media/qr_codes/qr_{code_carte}.png`
- Carte assignée au client

### 4. Notification créée
- Type : success
- Titre : "Achat validé"
- Message : "Votre carte {entreprise} a été achetée avec succès !"

### 5. Carte disponible dans "Mes Cartes"
- Page : `/client/mes-cartes`
- Affiche toutes les cartes du client
- Bouton "Afficher la carte" pour voir les détails

### 6. Détails de la carte avec QR code
- Page : `/client/carte/{id}`
- Affiche le QR code unique à scanner
- Informations : entreprise, offre, code, type, statistiques

## Scan par les entreprises

### 1. Entreprise scanne le QR code
- Page : `/entreprise/scanner`
- Lecture du code QR de la carte client

### 2. Validation et transaction
- Appel API : `POST /api/scanner/validate/`
- Paramètres : `qr_code` (code de la carte), `montant`
- Calcul automatique de la réduction selon l'offre

### 3. Mise à jour des statistiques
- `scan_count` : incrémenté de 1
- `utilisations_restantes` : décrémenté de 1
- Points client : ajoutés (1 point par 1000 FCFA)
- Transaction créée avec montant, réduction, montant final

### 4. Historique
- Enregistrement dans `ScanHistorique`
- Visible dans l'historique du client
- Visible dans les statistiques de l'entreprise

## Statistiques automatiques

### Pour le client
- Total cartes possédées
- Cartes actives
- Total économies réalisées
- Points accumulés
- Entreprises favorites

### Pour l'entreprise
- Total cartes vendues
- Cartes scannées
- Total transactions
- Revenus totaux
- Réduction totale accordée
- Top clients

### Pour l'influenceur
- Total partenariats
- Partenariats actifs
- Revenus totaux
- Taux d'engagement

## Modèles de données

### Carte
```python
- code: CharField (unique)
- client: ForeignKey(Client) - null au départ, assigné lors de l'achat
- entreprise: ForeignKey(Entreprise)
- offre: ForeignKey(Offre)
- type: CharField (standard/vip/premium)
- statut: CharField (active/inactive/bloquee/expiree)
- prix: DecimalField
- qr_code: ImageField - généré lors de l'achat
- scan_count: IntegerField (default=0)
- utilisations_restantes: IntegerField (default=1000)
```

### Transaction
```python
- carte: ForeignKey(Carte)
- montant: DecimalField
- reduction_appliquee: DecimalField
- montant_final: DecimalField
- statut: CharField (reussi/echoue/en_attente)
- scan_par: ForeignKey(Entreprise)
```

## Endpoints API

### Cartes disponibles
```
GET /api/cartes/disponibles/
Retourne : Liste des cartes sans client (disponibles à l'achat)
```

### Acheter une carte
```
POST /api/cartes/{id}/acheter/
Body : {} (vide, le client est récupéré du token JWT)
Retourne : { message, carte }
```

### Mes cartes
```
GET /api/cartes/
Retourne : Liste des cartes du client connecté
```

### Détails d'une carte
```
GET /api/cartes/{id}/
Retourne : Détails complets de la carte avec QR code
```

### Scanner une carte
```
POST /api/scanner/validate/
Body : { qr_code, montant }
Retourne : { success, message, data }
```

## Sécurité

- Authentification JWT requise pour tous les endpoints
- Vérification du type d'utilisateur (client/entreprise)
- Vérification que la carte n'est pas déjà achetée
- Vérification que la carte est active
- Vérification que l'entreprise scanne sa propre carte

## Installation

Voir le fichier `INSTALLATION_ACHAT.md` pour les instructions détaillées.
