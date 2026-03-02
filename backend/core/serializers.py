from django.utils import timezone
from rest_framework import serializers
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.tokens import RefreshToken
from .models import (
    User, Entreprise, Influenceur, Client, Categorie,
    Offre, CarteTemplate, CarteClient, Transaction, Partenariat, Abonnement,
    ScanHistorique, Notification
)

User = get_user_model()

# User Serializers
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'email', 'type', 'nom', 'prenom', 'telephone', 'photo', 'date_joined')
        read_only_fields = ('date_joined',)

class UserRegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    
    class Meta:
        model = User
        fields = ('email', 'password', 'type', 'nom', 'prenom', 'telephone')
    
    def create(self, validated_data):
        user = User.objects.create_user(**validated_data)
        return user

class UserLoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    
    def validate(self, data):
        email = data.get('email')
        password = data.get('password')
        
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            raise serializers.ValidationError('Utilisateur non trouvé')
        
        if not user.check_password(password):
            raise serializers.ValidationError('Mot de passe incorrect')
        
        if not user.is_active:
            raise serializers.ValidationError('Compte désactivé')
        
        refresh = RefreshToken.for_user(user)
        
        return {
            'user': UserSerializer(user).data,
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        }

# Profile Serializers
class EntrepriseSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = Entreprise
        fields = '__all__'

class InfluenceurSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = Influenceur
        fields = '__all__'

class ClientSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = Client
        fields = ('id', 'user', 'points', 'created_at')

# Client Registration Serializer - SIMPLIFIÉ
class ClientRegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    
    class Meta:
        model = User
        fields = ('email', 'password', 'nom', 'prenom', 'telephone')
        extra_kwargs = {
            'email': {'required': True},
            'password': {'required': True},
            'nom': {'required': True},
            'prenom': {'required': True},
        }
    
    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("Cet email est déjà utilisé.")
        return value
    
    def create(self, validated_data):
        # Définir le type comme 'client'
        validated_data['type'] = 'client'
        
        # Créer l'utilisateur
        user = User.objects.create_user(**validated_data)
        
        # Créer le profil client (sans champs supplémentaires)
        Client.objects.create(user=user)
        
        return user

# Business Serializers
class CategorieSerializer(serializers.ModelSerializer):
    class Meta:
        model = Categorie
        fields = '__all__'

class OffreSerializer(serializers.ModelSerializer):
    class Meta:
        model = Offre
        fields = '__all__'

class CarteTemplateSerializer(serializers.ModelSerializer):
    entreprise_nom = serializers.CharField(source='entreprise.nom_complet', read_only=True)
    offre_nom = serializers.CharField(source='offre.nom', read_only=True)
    
    class Meta:
        model = CarteTemplate
        fields = '__all__'
        read_only_fields = ('entreprise',)  # L'entreprise sera automatiquement assignée

class CarteClientSerializer(serializers.ModelSerializer):
    carte_template_nom = serializers.CharField(source='carte_template.nom', read_only=True)
    client_nom = serializers.CharField(source='client.user.get_full_name', read_only=True)
    entreprise_nom = serializers.CharField(source='carte_template.entreprise.nom_complet', read_only=True)
    offre_nom = serializers.CharField(source='carte_template.offre.nom', read_only=True)
    type = serializers.CharField(source='carte_template.type', read_only=True)
    is_expired = serializers.BooleanField(read_only=True)
    jours_restants = serializers.SerializerMethodField()
    
    class Meta:
        model = CarteClient
        fields = '__all__'
    
    def get_jours_restants(self, obj):
        """Calcule le nombre de jours restants avant expiration"""
        if obj.date_expiration:
            delta = obj.date_expiration - timezone.now()
            jours = delta.days
            return max(0, jours)  # Ne pas retourner de valeur négative
        return 0

class TransactionSerializer(serializers.ModelSerializer):
    carte_code = serializers.CharField(source='carte_client.code_unique', read_only=True)
    entreprise_nom = serializers.CharField(source='scan_par.nom_complet', read_only=True)
    
    class Meta:
        model = Transaction
        fields = '__all__'

# Scanner Serializer
class ScanValidationSerializer(serializers.Serializer):
    qr_code = serializers.CharField(max_length=100)
    montant = serializers.DecimalField(max_digits=10, decimal_places=2, required=True)
    
    def validate_qr_code(self, value):
        try:
            carte_client = CarteClient.objects.get(code_unique=value, statut='active')
            
            # Vérifier que la carte n'est pas expirée
            if carte_client.is_expired():
                carte_client.statut = 'expiree'
                carte_client.save()
                raise serializers.ValidationError('Carte expirée')
            
        except CarteClient.DoesNotExist:
            raise serializers.ValidationError('Carte invalide ou expirée')
        
        return carte_client
    
    def create_transaction(self, carte_client, entreprise):
        montant = self.validated_data.get('montant', 0)
        
        # Calculer la réduction
        reduction = 0
        if carte_client.carte_template.offre:
            offre = carte_client.carte_template.offre
            if offre.type_reduction == 'pourcentage':
                reduction = montant * offre.reduction / 100
            elif offre.type_reduction == 'montant_fixe':
                reduction = offre.reduction
        
        reduction = min(reduction, montant)
        
        # Créer la transaction
        transaction = Transaction.objects.create(
            carte_client=carte_client,
            montant=montant,
            reduction_appliquee=reduction,
            montant_final=montant - reduction,
            scan_par=entreprise,
            statut='reussi'
        )
        
        # Mettre à jour le compteur de scans uniquement (pas de changement de statut)
        carte_client.scan_count += 1
        carte_client.save()
        
        # Ajouter des points au client
        points_gagnes = int(montant / 1000)
        if points_gagnes > 0:
            carte_client.client.points += points_gagnes
            carte_client.client.save()
        
        # Enregistrer dans l'historique
        ScanHistorique.objects.create(
            carte_client=carte_client,
            entreprise=entreprise,
            transaction=transaction
        )
        
        return transaction

# Partenariat Serializers
class PartenariatSerializer(serializers.ModelSerializer):
    entreprise_nom = serializers.CharField(source='entreprise.nom_complet', read_only=True)
    influenceur_pseudo = serializers.CharField(source='influenceur.pseudo', read_only=True)
    offre_nom = serializers.CharField(source='offre.nom', read_only=True)
    date_debut = serializers.DateField()
    date_fin = serializers.DateField(required=False, allow_null=True)
    jours_restants = serializers.SerializerMethodField()
    
    class Meta:
        model = Partenariat
        fields = '__all__'
    
    def get_jours_restants(self, obj):
        """Calcule le nombre de jours restants avant expiration du partenariat"""
        if obj.date_fin:
            delta = obj.date_fin - timezone.now().date()
            jours = delta.days
            return max(0, jours)  # Ne pas retourner de valeur négative
        return None

# Abonnement Serializer
class AbonnementSerializer(serializers.ModelSerializer):
    entreprise_nom = serializers.CharField(source='entreprise.nom_complet', read_only=True)
    
    class Meta:
        model = Abonnement
        fields = '__all__'

# Scan History Serializer
class ScanHistoriqueSerializer(serializers.ModelSerializer):
    carte_code = serializers.CharField(source='carte_client.code_unique', read_only=True)
    entreprise_nom = serializers.CharField(source='entreprise.nom_complet', read_only=True)
    montant = serializers.DecimalField(source='transaction.montant', read_only=True, max_digits=10, decimal_places=2)
    reduction = serializers.DecimalField(source='transaction.reduction_appliquee', read_only=True, max_digits=10, decimal_places=2)
    client_nom = serializers.CharField(source='carte_client.client.user.get_full_name', read_only=True)
    
    class Meta:
        model = ScanHistorique
        fields = '__all__'

# Notification Serializer
class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = '__all__'

# Dashboard Serializers
class DashboardStatsSerializer(serializers.Serializer):
    total_cartes = serializers.IntegerField()
    cartes_scannees = serializers.IntegerField()
    total_transactions = serializers.IntegerField()
    revenus_totaux = serializers.DecimalField(max_digits=15, decimal_places=2, default=0)
    reduction_totale = serializers.DecimalField(max_digits=15, decimal_places=2)
    top_clients = serializers.ListField()
    transactions_recentes = serializers.ListField()