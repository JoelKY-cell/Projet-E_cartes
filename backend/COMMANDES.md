# Commandes de Management - E_CARTES

## 📋 Liste des Commandes

### 1. check_expirations
Vérifie et met à jour automatiquement les statuts des cartes et partenariats expirés.

**Usage**:
```bash
python manage.py check_expirations
```

**Fonctionnalités**:
- Marque les cartes expirées comme "expiree"
- Marque les partenariats expirés comme "termine"
- Désactive les cartes templates associées aux partenariats expirés
- Affiche le nombre d'éléments mis à jour

**Exemple de sortie**:
```
3 cartes et 1 partenariats mis à jour
```

**Automatisation recommandée**:
- Exécuter toutes les heures via cron job (Linux/Mac)
- Exécuter toutes les heures via Task Scheduler (Windows)

---

### 2. test_expirations
Teste les fonctionnalités d'expiration et crée des données de test.

**Usage**:
```bash
python manage.py test_expirations
```

**Fonctionnalités**:
- Affiche les partenariats expirés actuels
- Affiche les cartes expirées actuelles
- Crée un partenariat de test avec durée de 1 jour
- Crée une carte de test avec durée de 1 jour
- Vérifie que les calculs de durée sont corrects
- Exécute la vérification automatique

**Exemple de sortie**:
```
=== Test des Fonctionnalités d'Expiration ===

Test 1: Partenariats expirés
  Partenariats expirés trouvés: 2
    - Boutique Fashion x Influenceur1
      Date fin: 2024-01-15
      Statut actuel: en_cours

Test 2: Cartes expirées
  Cartes expirées trouvées: 5
    - ABC123XYZ456
      Date expiration: 2024-01-10 10:30:00
      Statut actuel: active

Test 3: Création d'un partenariat de test (1 jour)
  Partenariat créé: ID 15
    Date début: 2024-01-20
    Date fin: 2024-01-21
    Durée: 1 jour
    ✓ Calcul correct: 1 jour

Test 4: Création d'une carte de test (1 jour)
  Carte créée: TEST123ABC456
    Date achat: 2024-01-20 14:30:00
    Date expiration: 2024-01-21 14:30:00
    ✓ Calcul correct: 1 jour

Test 5: Exécution de la vérification automatique
3 cartes et 2 partenariats mis à jour

=== Tests terminés ===
```

---

## 🔧 Configuration de l'Automatisation

### Linux/Mac (Crontab)

1. Ouvrir le crontab:
```bash
crontab -e
```

2. Ajouter une des lignes suivantes:

**Toutes les heures**:
```bash
0 * * * * cd /path/to/backend && /path/to/python manage.py check_expirations >> /path/to/logs/expirations.log 2>&1
```

**Toutes les 30 minutes**:
```bash
*/30 * * * * cd /path/to/backend && /path/to/python manage.py check_expirations >> /path/to/logs/expirations.log 2>&1
```

**Tous les jours à minuit**:
```bash
0 0 * * * cd /path/to/backend && /path/to/python manage.py check_expirations >> /path/to/logs/expirations.log 2>&1
```

3. Sauvegarder et quitter (Ctrl+X, puis Y, puis Enter)

---

### Windows (Task Scheduler)

1. Ouvrir le "Planificateur de tâches" (Task Scheduler)

2. Cliquer sur "Créer une tâche de base"

3. **Général**:
   - Nom: "E_CARTES - Vérification des expirations"
   - Description: "Vérifie et met à jour les cartes et partenariats expirés"

4. **Déclencheur**:
   - Type: "Quotidien" ou "Répéter toutes les heures"
   - Heure de début: 00:00
   - Répéter toutes les: 1 heure (si option disponible)

5. **Action**:
   - Action: "Démarrer un programme"
   - Programme/script: `C:\Python\python.exe` (chemin vers Python)
   - Ajouter des arguments: `manage.py check_expirations`
   - Commencer dans: `d:\Projet E_cartes\backend`

6. Cliquer sur "Terminer"

---

### Docker (si utilisé)

Ajouter dans `docker-compose.yml`:

```yaml
services:
  cron:
    build: .
    command: >
      sh -c "
        while true; do
          python manage.py check_expirations
          sleep 3600
        done
      "
    depends_on:
      - db
```

Ou utiliser un service cron dédié:

```yaml
services:
  cron:
    image: your-app-image
    command: cron -f
    volumes:
      - ./crontab:/etc/cron.d/app-cron
    depends_on:
      - db
```

Avec un fichier `crontab`:
```
0 * * * * cd /app && python manage.py check_expirations >> /var/log/cron.log 2>&1
```

---

## 📊 Monitoring

### Logs

Créer un dossier pour les logs:
```bash
mkdir -p logs
```

Rediriger la sortie vers un fichier de log:
```bash
python manage.py check_expirations >> logs/expirations.log 2>&1
```

### Vérifier les logs

```bash
# Afficher les dernières lignes
tail -f logs/expirations.log

# Afficher les 50 dernières lignes
tail -n 50 logs/expirations.log

# Rechercher des erreurs
grep -i error logs/expirations.log
```

---

## 🐛 Dépannage

### Problème: La commande ne s'exécute pas

**Solution 1**: Vérifier les permissions
```bash
chmod +x manage.py
```

**Solution 2**: Utiliser le chemin complet de Python
```bash
/usr/bin/python3 manage.py check_expirations
```

**Solution 3**: Activer l'environnement virtuel
```bash
source venv/bin/activate  # Linux/Mac
venv\Scripts\activate     # Windows
python manage.py check_expirations
```

### Problème: Erreur "No module named 'core'"

**Solution**: S'assurer d'être dans le bon répertoire
```bash
cd /path/to/backend
python manage.py check_expirations
```

### Problème: Erreur de base de données

**Solution**: Vérifier la connexion à la base de données
```bash
python manage.py dbshell
```

---

## 📝 Notes

1. **Fréquence recommandée**: Toutes les heures pour une vérification régulière
2. **Performance**: La commande est optimisée et ne prend que quelques secondes
3. **Logs**: Conserver les logs pour le débogage et l'audit
4. **Notifications**: Envisager d'ajouter des notifications par email pour les expirations importantes
5. **Backup**: Toujours faire un backup avant de modifier les données en masse

---

## 🔗 Liens Utiles

- [Documentation Django Management Commands](https://docs.djangoproject.com/en/4.2/howto/custom-management-commands/)
- [Crontab Guru](https://crontab.guru/) - Générateur de syntaxe cron
- [Windows Task Scheduler Guide](https://docs.microsoft.com/en-us/windows/win32/taskschd/task-scheduler-start-page)
