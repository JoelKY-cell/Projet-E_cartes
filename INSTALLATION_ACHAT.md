# Instructions d'installation - Système d'achat de cartes

## Backend

1. Installer les dépendances Python :
```bash
cd backend
pip install -r requirements.txt
```

2. Appliquer les migrations (si nécessaire) :
```bash
python manage.py makemigrations
python manage.py migrate
```

3. Redémarrer le serveur Django :
```bash
python manage.py runserver 192.168.43.35:8000
```

## Frontend

Aucune installation supplémentaire n'est nécessaire pour le frontend.

## Fonctionnalités implémentées

### 1. Achat de cartes simplifié
- Le bouton "Acheter" dans CartesEntreprises permet d'acheter une carte
- Pas d'API de paiement : l'achat est validé immédiatement
- Message "Achat validé" affiché après l'achat

### 2. QR Code unique
- Chaque carte achetée génère automatiquement un QR code unique
- Le QR code contient : code_carte + id_client + timestamp
- Le QR code est stocké dans le dossier media/qr_codes/

### 3. Affichage dans "Mes Cartes"
- Les cartes achetées apparaissent automatiquement dans client/mes-cartes
- Clic sur "Afficher la carte" pour voir le QR code

### 4. Statistiques automatiques
- scan_count : nombre de fois que la carte a été scannée
- utilisations_restantes : nombre d'utilisations restantes
- Les statistiques sont mises à jour automatiquement lors du scan

## Endpoints API ajoutés

### GET /api/cartes/disponibles/
Retourne toutes les cartes disponibles à l'achat (sans client assigné)

### POST /api/cartes/{id}/acheter/
Permet à un client d'acheter une carte
- Génère un QR code unique
- Assigne la carte au client
- Crée une notification
- Retourne la carte avec toutes ses informations

## Test du système

1. Créer des cartes en tant qu'entreprise
2. Se connecter en tant que client
3. Aller dans "Cartes d'Entreprises"
4. Cliquer sur "Acheter" pour une carte
5. Vérifier que la carte apparaît dans "Mes Cartes"
6. Cliquer sur "Afficher la carte" pour voir le QR code
7. Scanner le QR code avec l'application entreprise pour tester les statistiques
