#  Démarrage Rapide - Test du Système d'Achat

##  Installation Express (5 minutes)

### 1. Backend
```bash
cd backend
pip install qrcode pillow
python manage.py runserver 192.168.43.35:8000
```

### 2. Frontend
```bash
cd frontend
npm run dev
```

##  Test Rapide (2 minutes)

### Étape 1 : Créer une carte (Entreprise)
1. Ouvrir http://localhost:5173
2. Se connecter : `entreprise@test.com` / `test123`
3. Menu → Cartes → Créer une carte
4. Remplir : Type=standard, Prix=5000, Statut=active
5. Sauvegarder

### Étape 2 : Acheter la carte (Client)
1. Se déconnecter
2. Créer un compte client ou se connecter
3. Menu → Cartes d'Entreprises
4. Cliquer sur "Acheter"
5. Message : "Achat validé !"

### Étape 3 : Voir le QR Code
1. Menu → Mes Cartes
2. Cliquer sur "Afficher la carte"
3. Le QR code s'affiche !

### Étape 4 : Scanner (Entreprise)
1. Se reconnecter en entreprise
2. Menu → Scanner
3. Scanner le QR code ou entrer le code
4. Entrer montant : 10000
5. Valider 
6. Réduction appliquée automatiquement !

## Vérifications

- [ ] La carte apparaît dans "Mes Cartes" après achat
- [ ] Le QR code est visible et unique
- [ ] Le scan fonctionne et applique la réduction
- [ ] Les statistiques sont mises à jour (scan_count, utilisations_restantes)
- [ ] Une notification est créée pour le client

## Résultat attendu

```
Client achète → QR généré → Carte dans "Mes Cartes" → 
Entreprise scanne → Réduction appliquée → Statistiques mises à jour
```

## Problème ?

### Erreur "Module qrcode not found"
```bash
pip install qrcode pillow
```

### Les cartes ne s'affichent pas
- Vérifier que le backend tourne sur port 8000
- Vérifier l'URL dans `frontend/src/services/api.js`

### Le QR code ne s'affiche pas
- Vérifier que `react-qr-code` est installé (déjà dans package.json)
- Rafraîchir la page

## Support

Voir les fichiers de documentation :
- `INSTALLATION_ACHAT.md` - Installation détaillée
- `SYSTEME_ACHAT.md` - Documentation complète
- `TEST_ACHAT.md` - Tests détaillés
- `RESUME_IMPLEMENTATION.md` - Résumé de l'implémentation

Bon test !

Signé Joel KY

+226 64993441
joelkyras3@gmail.com
