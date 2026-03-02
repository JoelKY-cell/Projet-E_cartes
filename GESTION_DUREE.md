# 📅 Gestion de la Durée - E_CARTES

## ⚠️ Clarification Importante

### Durée de Validité vs Temps Restant

Il y a une confusion entre deux concepts différents:

#### 1. **Durée de Validité** (`duree_validite_jours`)
- **C'est quoi?** La durée TOTALE de validité de la carte (ex: 365 jours)
- **Où?** Dans `CarteTemplate.duree_validite_jours`
- **Comportement**: Ce champ **NE CHANGE JAMAIS** - c'est une configuration
- **Exemple**: Si une carte est valable 365 jours, ce champ reste toujours à 365

#### 2. **Temps Restant** (calculé dynamiquement)
- **C'est quoi?** Le nombre de jours restants avant expiration
- **Où?** Calculé à partir de `date_expiration - date_actuelle`
- **Comportement**: Ce nombre **DIMINUE CHAQUE JOUR**
- **Exemple**: 
  - Jour 1: 365 jours restants
  - Jour 2: 364 jours restants
  - Jour 365: 0 jour restant (carte expirée)

---

## 🔧 Comment ça Fonctionne

### Pour les Cartes Client

```python
# Lors de l'achat
date_achat = timezone.now()  # Ex: 2024-01-20
duree_validite = 365  # Configuration du template
date_expiration = date_achat + timedelta(days=365)  # 2025-01-20

# Calcul du temps restant (chaque jour)
jours_restants = (date_expiration - timezone.now()).days
# Jour 1: 365 jours
# Jour 2: 364 jours
# Jour 365: 0 jour (expirée)
```

### Pour les Partenariats

```python
# Lors de la création
date_debut = 2024-01-20
nombre_jours = 30  # Durée du partenariat
date_fin = date_debut + timedelta(days=30)  # 2024-02-19

# Calcul du temps restant (chaque jour)
jours_restants = (date_fin - timezone.now().date()).days
# Jour 1: 30 jours
# Jour 2: 29 jours
# Jour 30: 0 jour (terminé)
```

### Pour les Offres

```python
# Configuration manuelle
date_debut = 2024-01-20
date_fin = 2024-12-31  # Date fixe

# Calcul du temps restant
jours_restants = (date_fin - timezone.now().date()).days
```

---

## 📊 Affichage dans l'Interface

### Admin Django

Dans l'admin, vous verrez:
- **duree_validite_jours**: 365 (ne change jamais)
- **date_expiration**: 2025-01-20 (date fixe)
- **Temps restant**: Calculé dynamiquement (diminue chaque jour)

### API

L'API retourne maintenant un champ `jours_restants`:

```json
{
  "id": 1,
  "code_unique": "ABC123",
  "duree_validite_jours": 365,
  "date_expiration": "2025-01-20T10:30:00Z",
  "jours_restants": 345,  // ← Calculé dynamiquement
  "statut": "active"
}
```

---

## 🎯 Résolution des Problèmes

### Problème 1: "La durée est toujours 365 jours"

**C'est normal!** Le champ `duree_validite_jours` est une **configuration**, pas un compteur.

**Solution**: Utilisez le champ `jours_restants` pour afficher le temps restant.

### Problème 2: "La date de fin est mal calculée"

**Vérification**:
```python
# Dans le shell Django
from core.models import Partenariat
from datetime import timedelta

p = Partenariat.objects.get(id=15)
print(f"Date début: {p.date_debut}")
print(f"Date fin: {p.date_fin}")
print(f"Durée: {(p.date_fin - p.date_debut).days} jours")
```

**Si le calcul est incorrect**, vérifiez que la date de fin est bien définie lors de la création.

### Problème 3: "ERR_CONNECTION_REFUSED"

**Cause**: Le serveur backend n'est pas démarré.

**Solution**:
```bash
cd backend
python manage.py runserver 192.168.43.35:8000
```

---

## 🔄 Mise à Jour Automatique

### Vérification Quotidienne

Exécutez cette commande pour mettre à jour les statuts:
```bash
python manage.py check_expirations
```

### Automatisation

**Linux/Mac (Crontab)**:
```bash
0 0 * * * cd /path/to/backend && python manage.py check_expirations
```

**Windows (Task Scheduler)**:
- Fréquence: Quotidien à minuit
- Programme: `python.exe`
- Arguments: `manage.py check_expirations`

---

## 📝 Exemples Pratiques

### Exemple 1: Carte avec 30 jours de validité

```python
# Création
carte_template = CarteTemplate.objects.create(
    nom="Carte Test",
    duree_validite_jours=30,  # Configuration
    # ...
)

# Achat par un client
carte_client = CarteClient.objects.create(
    carte_template=carte_template,
    client=client,
    date_achat=timezone.now(),  # 2024-01-20
    date_expiration=timezone.now() + timedelta(days=30)  # 2024-02-19
)

# Affichage
print(f"Durée totale: {carte_template.duree_validite_jours} jours")  # 30
print(f"Date expiration: {carte_client.date_expiration}")  # 2024-02-19
print(f"Jours restants: {(carte_client.date_expiration - timezone.now()).days}")  # Diminue chaque jour
```

### Exemple 2: Partenariat de 7 jours

```python
from datetime import date, timedelta

# Création
partenariat = Partenariat.objects.create(
    entreprise=entreprise,
    influenceur=influenceur,
    date_debut=date(2024, 1, 20),
    date_fin=date(2024, 1, 20) + timedelta(days=7),  # 2024-01-27
    # ...
)

# Vérification
print(f"Date début: {partenariat.date_debut}")  # 2024-01-20
print(f"Date fin: {partenariat.date_fin}")  # 2024-01-27
print(f"Durée: {(partenariat.date_fin - partenariat.date_debut).days} jours")  # 7
```

---

## ✅ Checklist de Vérification

- [ ] Le serveur backend est démarré (`python manage.py runserver`)
- [ ] Le champ `duree_validite_jours` est bien une configuration (ne change pas)
- [ ] Le champ `jours_restants` est calculé dynamiquement (diminue chaque jour)
- [ ] Les dates de fin sont calculées correctement (`date_debut + timedelta(days=X)`)
- [ ] La commande `check_expirations` fonctionne
- [ ] Les cartes expirées sont marquées comme "expiree"
- [ ] Les partenariats expirés sont marqués comme "termine"

---

## 🆘 Support

Si les problèmes persistent:

1. **Vérifier les logs**:
   ```bash
   python manage.py check_expirations
   ```

2. **Tester dans le shell Django**:
   ```bash
   python manage.py shell
   ```
   ```python
   from core.models import CarteClient, Partenariat
   from django.utils import timezone
   
   # Vérifier une carte
   carte = CarteClient.objects.first()
   print(f"Date expiration: {carte.date_expiration}")
   print(f"Jours restants: {(carte.date_expiration - timezone.now()).days}")
   
   # Vérifier un partenariat
   p = Partenariat.objects.first()
   print(f"Date fin: {p.date_fin}")
   print(f"Jours restants: {(p.date_fin - timezone.now().date()).days}")
   ```

3. **Consulter la documentation**:
   - `GUIDE_TEST.md`
   - `COMMANDES.md`
   - `CHANGEMENTS.md`
