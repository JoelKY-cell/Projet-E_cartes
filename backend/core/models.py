from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.utils import timezone

# ------------------- USER -------------------
class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("L'email est obligatoire")
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('type', 'admin')
        return self.create_user(email, password, **extra_fields)

class User(AbstractBaseUser, PermissionsMixin):
    TYPE_CHOICES = [
        ('entreprise', 'Entreprise'),
        ('influenceur', 'Influenceur'),
        ('client', 'Client'),
        ('admin', 'Administrateur'),
    ]

    email = models.EmailField(unique=True, blank=False)
    type = models.CharField(max_length=20, choices=TYPE_CHOICES, default='client')
    nom = models.CharField(max_length=100, blank=True, default='')
    prenom = models.CharField(max_length=100, blank=True, default='')
    telephone = models.CharField(max_length=20, blank=True, null=True)
    photo = models.ImageField(upload_to='photos/', blank=True, null=True)

    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    date_joined = models.DateTimeField(default=timezone.now)

    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['type', 'nom', 'prenom']

    def __str__(self):
        return f"{self.email} ({self.type})"

    def get_full_name(self):
        return f"{self.prenom} {self.nom}"


# ------------------- ENTREPRISE -------------------
class Entreprise(models.Model):
    TYPE_ABONNEMENT_CHOICES = [
        ('gratuit', 'Gratuit'),
        ('basique', 'Basique'),
        ('pro', 'Pro'),
        ('entreprise', 'Entreprise'),
    ]
    
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='entreprise', null=True, blank=True)
    nom_complet = models.CharField(max_length=200, blank=True, default='')
    description = models.TextField(blank=True, default='')
    secteur = models.CharField(max_length=100, default='Non spécifié')
    adresse = models.TextField(blank=True, default='')
    ville = models.CharField(max_length=100, blank=True, default='')
    pays = models.CharField(max_length=100, default='Sénégal')
    site_web = models.URLField(blank=True, default='')
    logo = models.ImageField(upload_to='logos/', blank=True, null=True)
    type_abonnement = models.CharField(max_length=50, choices=TYPE_ABONNEMENT_CHOICES, default='gratuit')
    actif = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.nom_complet


# ------------------- INFLUENCEUR -------------------
class Influenceur(models.Model):
    PLATEFORME_CHOICES = [
        ('instagram', 'Instagram'),
        ('tiktok', 'TikTok'),
        ('youtube', 'YouTube'),
        ('facebook', 'Facebook'),
        ('twitter', 'Twitter'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='influenceur', null=True, blank=True)
    pseudo = models.CharField(max_length=100, blank=True, default='')
    plateforme = models.CharField(max_length=50, choices=PLATEFORME_CHOICES, default='instagram')
    abonnes = models.IntegerField(default=0)
    bio = models.TextField(blank=True, default='')
    lien_profil = models.URLField(blank=True, default='')
    tarif = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    actif = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.pseudo} ({self.plateforme})"


# ------------------- CLIENT -------------------
class Client(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='client', null=True, blank=True)
    date_naissance = models.DateField(null=True, blank=True)
    ville = models.CharField(max_length=100, blank=True, default='')
    points = models.IntegerField(default=0)
    preferences = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.nom} {self.user.prenom}"


# ------------------- CATEGORIE -------------------
class Categorie(models.Model):
    nom = models.CharField(max_length=100, blank=True, default='')
    description = models.TextField(blank=True, default='')

    def __str__(self):
        return self.nom


# ------------------- OFFRE -------------------
class Offre(models.Model):
    TYPE_CHOICES = [
        ('pourcentage', 'Pourcentage'),
        ('montant_fixe', 'Montant fixe'),
        ('produit_gratuit', 'Produit gratuit'),
    ]

    nom = models.CharField(max_length=200, blank=True, default='')
    description = models.TextField(blank=True, default='')
    entreprise = models.ForeignKey(Entreprise, on_delete=models.CASCADE, related_name='offres', null=True, blank=True)
    type_reduction = models.CharField(max_length=50, choices=TYPE_CHOICES, default='pourcentage')
    reduction = models.DecimalField(max_digits=5, decimal_places=2, default=10.0)
    conditions = models.TextField(blank=True, default='')
    date_debut = models.DateField(default=timezone.now)
    date_fin = models.DateField(default=timezone.now)
    actif = models.BooleanField(default=True)
    categorie = models.ForeignKey(Categorie, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.nom} - {self.entreprise.nom_complet if self.entreprise else 'Sans entreprise'}"


# ------------------- CARTE TEMPLATE -------------------
class CarteTemplate(models.Model):
    """Modèle de carte créé par l'entreprise"""
    TYPE_CHOICES = [
        ('standard', 'Standard'),
        ('vip', 'VIP'),
        ('premium', 'Premium'),
    ]

    nom = models.CharField(max_length=200, default='Carte de fidélité')
    description = models.TextField(blank=True, default='')
    entreprise = models.ForeignKey(Entreprise, on_delete=models.CASCADE, related_name='cartes_templates')
    offre = models.ForeignKey(Offre, on_delete=models.CASCADE, related_name='cartes_templates')
    type = models.CharField(max_length=20, choices=TYPE_CHOICES, default='standard')
    prix = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    duree_validite_jours = models.IntegerField(default=365)  # Durée en jours
    statut = models.CharField(max_length=20, default='active')
    image = models.ImageField(upload_to='cartes_templates/', blank=True, null=True)
    date_creation = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.nom} - {self.entreprise.nom_complet}"


# ------------------- CARTE CLIENT -------------------
class CarteClient(models.Model):
    """Instance de carte achetée par un client"""
    STATUT_CHOICES = [
        ('active', 'Active'),
        ('expiree', 'Expirée'),
        ('bloquee', 'Bloquée'),
    ]

    carte_template = models.ForeignKey(CarteTemplate, on_delete=models.CASCADE, related_name='instances')
    client = models.ForeignKey(Client, on_delete=models.CASCADE, related_name='cartes_client')
    code_unique = models.CharField(max_length=100, unique=True)  # Code QR unique
    statut = models.CharField(max_length=20, choices=STATUT_CHOICES, default='active')
    qr_code = models.ImageField(upload_to='qr_codes/', blank=True, null=True)
    date_achat = models.DateTimeField(auto_now_add=True)
    date_expiration = models.DateTimeField()
    scan_count = models.IntegerField(default=0)

    class Meta:
        unique_together = ['carte_template', 'client']  # Un client ne peut acheter qu'une fois la même carte

    def save(self, *args, **kwargs):
        if not self.date_expiration:
            from datetime import timedelta
            self.date_expiration = timezone.now() + timedelta(days=self.carte_template.duree_validite_jours)
        
        # Mettre à jour automatiquement le statut si la carte est expirée
        if self.date_expiration and timezone.now() > self.date_expiration and self.statut == 'active':
            self.statut = 'expiree'
        
        super().save(*args, **kwargs)

    def is_expired(self):
        return timezone.now() > self.date_expiration
    
    def check_and_update_status(self):
        """Vérifie et met à jour le statut de la carte"""
        if self.is_expired() and self.statut == 'active':
            self.statut = 'expiree'
            self.save()

    def __str__(self):
        return f"{self.carte_template.nom} - {self.client.user.email} ({self.code_unique})"


# ------------------- TRANSACTION -------------------
class Transaction(models.Model):
    STATUT_CHOICES = [
        ('reussi', 'Réussi'),
        ('echoue', 'Échoué'),
        ('en_attente', 'En attente'),
    ]

    carte_client = models.ForeignKey(CarteClient, on_delete=models.CASCADE, related_name='transactions', default='')
    montant = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    reduction_appliquee = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    montant_final = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    statut = models.CharField(max_length=20, choices=STATUT_CHOICES, default='reussi')
    date = models.DateTimeField(auto_now_add=True)
    scan_par = models.ForeignKey(Entreprise, on_delete=models.SET_NULL, null=True, blank=True)
    notes = models.TextField(blank=True, default='')

    def __str__(self):
        return f"Transaction {self.id} - {self.carte_client.code_unique}"


# ------------------- PARTENARIAT -------------------
class Partenariat(models.Model):
    STATUT_CHOICES = [
        ('demande', 'Demandé'),
        ('en_cours', 'En cours'),
        ('termine', 'Terminé'),
        ('annule', 'Annulé'),
    ]
    
    TYPE_COMMISSION_CHOICES = [
        ('pourcentage', 'Pourcentage'),
        ('montant_fixe', 'Montant fixe'),
    ]

    entreprise = models.ForeignKey(Entreprise, on_delete=models.CASCADE, related_name='partenariats', null=True, blank=True, default='')
    influenceur = models.ForeignKey(Influenceur, on_delete=models.CASCADE, related_name='partenariats', null=True, blank=True)
    offre = models.ForeignKey(Offre, on_delete=models.SET_NULL, null=True, blank=True)
    statut = models.CharField(max_length=20, choices=STATUT_CHOICES, default='demande')
    type_commission = models.CharField(max_length=20, choices=TYPE_COMMISSION_CHOICES, default='pourcentage')
    valeur_commission = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    nombre_utilisations = models.IntegerField(default=0, blank=True)
    date_debut = models.DateField(default=timezone.now)
    date_fin = models.DateField(null=True, blank=True)
    termes = models.TextField(blank=True, default='Termes du partenariat')
    remuneration = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    prix_carte = models.DecimalField(max_digits=10, decimal_places=2, default=0, help_text="Prix de la carte fixé par l'influenceur")
    created_at = models.DateTimeField(auto_now_add=True)

    def is_expired(self):
        """Vérifie si le partenariat est expiré"""
        if self.date_fin:
            return timezone.now().date() > self.date_fin
        return False
    
    def check_and_update_status(self):
        """Vérifie et met à jour le statut du partenariat et des cartes associées"""
        if self.is_expired() and self.statut == 'en_cours':
            self.statut = 'termine'
            self.save()
            
            # Désactiver les cartes templates associées
            CarteTemplate.objects.filter(
                entreprise=self.entreprise,
                offre=self.offre,
                nom__icontains='Partenariat'
            ).update(statut='inactive')
            
            # Marquer les cartes clients comme expirées
            cartes_clients = CarteClient.objects.filter(
                carte_template__entreprise=self.entreprise,
                carte_template__offre=self.offre,
                statut='active'
            )
            cartes_clients.update(statut='expiree')
    
    def __str__(self):
        return f"Partenariat {self.entreprise.nom_complet if self.entreprise else 'Sans entreprise'} - {self.influenceur.pseudo if self.influenceur else 'Sans influenceur'}"


# ------------------- ABONNEMENT -------------------
class Abonnement(models.Model):
    TYPE_CHOICES = [
        ('gratuit', 'Gratuit'),
        ('basique', 'Basique'),
        ('pro', 'Pro'),
        ('entreprise', 'Entreprise'),
    ]

    entreprise = models.ForeignKey(Entreprise, on_delete=models.CASCADE, related_name='abonnements', null=True, blank=True)
    type_abonnement = models.CharField(max_length=50, choices=TYPE_CHOICES, default='gratuit')
    date_debut = models.DateField(default=timezone.now)
    date_fin = models.DateField(default=timezone.now)
    actif = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.type_abonnement} - {self.entreprise.nom_complet if self.entreprise else 'Sans entreprise'}"


# ------------------- SCAN HISTORIQUE -------------------
class ScanHistorique(models.Model):
    carte_client = models.ForeignKey(CarteClient, on_delete=models.CASCADE, related_name='scans', default='')
    entreprise = models.ForeignKey(Entreprise, on_delete=models.CASCADE, related_name='scans', default='')
    date_scan = models.DateTimeField(auto_now_add=True)
    transaction = models.OneToOneField(Transaction, on_delete=models.SET_NULL, null=True, blank=True)

    def __str__(self):
        return f"Scan {self.carte_client.code_unique} - {self.date_scan}"


# ------------------- NOTIFICATION -------------------
class Notification(models.Model):
    TYPE_CHOICES = [
        ('info', 'Information'),
        ('success', 'Succès'),
        ('warning', 'Avertissement'),
        ('error', 'Erreur'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications', null=True, blank=True)
    type = models.CharField(max_length=20, choices=TYPE_CHOICES, default='info')
    titre = models.CharField(max_length=200, blank=True, default='Notification')
    message = models.TextField(blank=True, default='')
    vue = models.BooleanField(default=False)
    lien = models.URLField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.titre} - {self.user.email if self.user else 'Sans utilisateur'}"
