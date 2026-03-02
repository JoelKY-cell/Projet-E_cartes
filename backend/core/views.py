from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth import get_user_model
from django.db.models import Count, Sum, Q
from django.utils import timezone
from .models import (
    User, Entreprise, Influenceur, Client, Categorie,
    Offre, CarteTemplate, CarteClient, Transaction, Partenariat, Abonnement,
    ScanHistorique, Notification
)
from .serializers import (
    UserSerializer, UserRegisterSerializer, UserLoginSerializer,
    EntrepriseSerializer, InfluenceurSerializer, ClientSerializer,
    ClientRegisterSerializer, CategorieSerializer, OffreSerializer,
    CarteTemplateSerializer, CarteClientSerializer, TransactionSerializer, ScanValidationSerializer,
    PartenariatSerializer, AbonnementSerializer, ScanHistoriqueSerializer,
    NotificationSerializer, DashboardStatsSerializer
)
from rest_framework.permissions import IsAuthenticated
from rest_framework_simplejwt.authentication import JWTAuthentication
# Import des nouvelles vues pour les cartes
from .views_cartes import CarteTemplateViewSet, CarteClientViewSet

User = get_user_model()

# Auth Views
class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = UserRegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            
            # Créer le profil selon le type
            if user.type == 'entreprise':
                Entreprise.objects.create(
                    user=user,
                    nom_complet=f"{user.nom} {user.prenom}",
                    secteur=request.data.get('secteur', 'Non spécifié'),
                    adresse=request.data.get('adresse', ''),
                    ville=request.data.get('ville', ''),
                    pays=request.data.get('pays', 'Sénégal')
                )
            elif user.type == 'influenceur':
                Influenceur.objects.create(
                    user=user,
                    pseudo=request.data.get('pseudo', user.nom),
                    plateforme=request.data.get('plateforme', 'instagram'),
                    abonnes=request.data.get('abonnes', 0),
                    lien_profil=request.data.get('lien_profil', '')
                )
            elif user.type == 'client':
                Client.objects.create(
                    user=user,
                    ville=request.data.get('ville', ''),
                    date_naissance=request.data.get('date_naissance', None)
                )
            
            return Response({
                'message': 'Inscription réussie',
                'user': UserSerializer(user).data
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class LoginView(APIView):
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = UserLoginSerializer(data=request.data)
        if serializer.is_valid():
            data = serializer.validated_data
            
            # Récupérer le profil complet
            user = User.objects.get(email=data['user']['email'])
            user_data = UserSerializer(user).data
            
            # Ajouter les infos du profil
            if user.type == 'entreprise':
                try:
                    entreprise = Entreprise.objects.get(user=user)
                    user_data['entreprise'] = EntrepriseSerializer(entreprise).data
                except Entreprise.DoesNotExist:
                    pass
            elif user.type == 'influenceur':
                try:
                    influenceur = Influenceur.objects.get(user=user)
                    user_data['influenceur'] = InfluenceurSerializer(influenceur).data
                except Influenceur.DoesNotExist:
                    pass
            elif user.type == 'client':
                try:
                    client = Client.objects.get(user=user)
                    user_data['client'] = ClientSerializer(client).data
                except Client.DoesNotExist:
                    pass
            
            return Response({
                'user': user_data,
                'refresh': data['refresh'],
                'access': data['access']
            })
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class ClientRegisterView(APIView):
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = ClientRegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            
            return Response({
                'message': 'Inscription client réussie',
                'user': UserSerializer(user).data
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# User Profile View
class ProfileView(APIView):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        user = request.user
        serializer = UserSerializer(user)
        
        data = serializer.data
        
        # Ajouter les infos du profil selon le type
        if user.type == 'entreprise':
            try:
                entreprise = Entreprise.objects.get(user=user)
                data['entreprise'] = EntrepriseSerializer(entreprise).data
            except Entreprise.DoesNotExist:
                pass
        elif user.type == 'influenceur':
            try:
                influenceur = Influenceur.objects.get(user=user)
                data['influenceur'] = InfluenceurSerializer(influenceur).data
            except Influenceur.DoesNotExist:
                pass
        elif user.type == 'client':
            try:
                client = Client.objects.get(user=user)
                data['client'] = ClientSerializer(client).data
            except Client.DoesNotExist:
                pass
        
        return Response(data)
    
    def put(self, request):
        user = request.user
        serializer = UserSerializer(user, data=request.data, partial=True)
        
        if serializer.is_valid():
            serializer.save()
            
            # Mettre à jour le profil selon le type
            if user.type == 'entreprise' and 'entreprise' in request.data:
                try:
                    entreprise = Entreprise.objects.get(user=user)
                    entreprise_serializer = EntrepriseSerializer(
                        entreprise, 
                        data=request.data['entreprise'], 
                        partial=True
                    )
                    if entreprise_serializer.is_valid():
                        entreprise_serializer.save()
                except Entreprise.DoesNotExist:
                    pass
            
            elif user.type == 'influenceur' and 'influenceur' in request.data:
                try:
                    influenceur = Influenceur.objects.get(user=user)
                    influenceur_serializer = InfluenceurSerializer(
                        influenceur,
                        data=request.data['influenceur'],
                        partial=True
                    )
                    if influenceur_serializer.is_valid():
                        influenceur_serializer.save()
                except Influenceur.DoesNotExist:
                    pass
            
            elif user.type == 'client' and 'client' in request.data:
                try:
                    client = Client.objects.get(user=user)
                    client_serializer = ClientSerializer(
                        client,
                        data=request.data['client'],
                        partial=True
                    )
                    if client_serializer.is_valid():
                        client_serializer.save()
                except Client.DoesNotExist:
                    pass
            
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# Scanner View
class ScannerView(APIView):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        print(f"Scanner - Données reçues: {request.data}")
        
        if request.user.type != 'entreprise':
            return Response(
                {'error': 'Seules les entreprises peuvent scanner des cartes'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = ScanValidationSerializer(data=request.data)
        if serializer.is_valid():
            carte_client = serializer.validated_data['qr_code']
            print(f"Carte trouvée: {carte_client.code_unique}")
            
            # Vérifier et mettre à jour le statut de la carte
            carte_client.check_and_update_status()
            
            # Vérifier si la carte est active
            if carte_client.statut != 'active':
                return Response(
                    {'error': f'Carte {carte_client.statut}. Cette carte ne peut plus être utilisée.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            try:
                entreprise = Entreprise.objects.get(user=request.user)
            except Entreprise.DoesNotExist:
                return Response(
                    {'error': 'Profil entreprise non trouvé'},
                    status=status.HTTP_404_NOT_FOUND
                )
            
            # Vérifier que la carte appartient à cette entreprise
            if carte_client.carte_template.entreprise.id != entreprise.id:
                return Response(
                    {'error': 'Cette carte ne vous appartient pas'},
                    status=status.HTTP_403_FORBIDDEN
                )
            
            # Créer la transaction
            try:
                transaction = serializer.create_transaction(carte_client, entreprise)
                
                # Créer une notification pour le client
                Notification.objects.create(
                    user=carte_client.client.user,
                    type='success',
                    titre='Carte utilisée',
                    message=f'Votre carte {carte_client.carte_template.entreprise.nom_complet} a été scannée. Économie: {transaction.reduction_appliquee} FCFA'
                )
                
                # Préparer la réponse
                response_data = {
                    'success': True,
                    'message': 'Carte validée avec succès',
                    'data': {
                        'id': transaction.id,
                        'code': carte_client.code_unique,
                        'type': carte_client.carte_template.type,
                        'entreprise': carte_client.carte_template.entreprise.nom_complet,
                        'offre': carte_client.carte_template.offre.nom if carte_client.carte_template.offre else 'Réduction standard',
                        'client': f"{carte_client.client.user.prenom} {carte_client.client.user.nom}",
                        'montant': transaction.montant,
                        'reduction': transaction.reduction_appliquee,
                        'date': transaction.date.isoformat(),
                        'transaction_id': transaction.id,
                        'valid': True
                    }
                }
                
                return Response(response_data)
                
            except Exception as e:
                return Response(
                    {'error': f'Erreur lors du traitement: {str(e)}'},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# Dashboard View
class DashboardView(APIView):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        user = request.user
        
        if user.type == 'entreprise':
            return self.get_entreprise_dashboard(user)
        elif user.type == 'influenceur':
            return self.get_influenceur_dashboard(user)
        elif user.type == 'client':
            return self.get_client_dashboard(user)
        else:
            return Response(
                {'error': 'Type d\'utilisateur non supporté'},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    def get_entreprise_dashboard(self, user):
        try:
            entreprise = Entreprise.objects.get(user=user)
            
            # Statistiques des cartes templates
            total_cartes_templates = CarteTemplate.objects.filter(entreprise=entreprise).count()
            
            # Statistiques des cartes vendues
            cartes_vendues = CarteClient.objects.filter(carte_template__entreprise=entreprise).count()
            cartes_actives = CarteClient.objects.filter(
                carte_template__entreprise=entreprise,
                statut='active'
            ).count()
            
            # Statistiques des transactions
            transactions = Transaction.objects.filter(scan_par=entreprise)
            total_transactions = transactions.count()
            
            # Calcul des revenus et réductions
            revenus_totaux = transactions.aggregate(
                total=Sum('montant_final')
            )['total'] or 0
            
            reduction_totale = transactions.aggregate(
                total=Sum('reduction_appliquee')
            )['total'] or 0
            
            # Top clients
            top_clients = CarteClient.objects.filter(
                carte_template__entreprise=entreprise,
                scan_count__gt=0
            ).select_related('client__user').order_by('-scan_count')[:5]
            
            top_clients_data = [
                {
                    'nom': f"{carte.client.user.prenom} {carte.client.user.nom}",
                    'scans': carte.scan_count,
                    'montant_total': Transaction.objects.filter(
                        carte_client=carte
                    ).aggregate(total=Sum('montant'))['total'] or 0
                }
                for carte in top_clients
            ]
            
            # Transactions récentes
            recent_transactions = transactions.order_by('-date')[:10]
            recent_transactions_data = TransactionSerializer(recent_transactions, many=True).data
            
            data = {
                'total_cartes': total_cartes_templates,
                'cartes_vendues': cartes_vendues,
                'cartes_actives': cartes_actives,
                'total_transactions': total_transactions,
                'revenus_totaux': revenus_totaux,
                'reduction_totale': reduction_totale,
                'top_clients': top_clients_data,
                'transactions_recentes': recent_transactions_data
            }
            
            return Response(data)
            
        except Entreprise.DoesNotExist:
            return Response(
                {'error': 'Profil entreprise non trouvé'},
                status=status.HTTP_404_NOT_FOUND
            )
    
    def get_influenceur_dashboard(self, user):
        try:
            influenceur = Influenceur.objects.get(user=user)
            
            # Statistiques des partenariats
            partenariats = Partenariat.objects.filter(influenceur=influenceur)
            total_partenariats = partenariats.count()
            partenariats_actifs = partenariats.filter(statut='en_cours').count()
            
            # Revenus totaux
            revenus_totaux = partenariats.aggregate(
                total=Sum('remuneration')
            )['total'] or 0
            
            data = {
                'total_partenariats': total_partenariats,
                'partenariats_actifs': partenariats_actifs,
                'abonnes': influenceur.abonnes,
                'revenus_totaux': revenus_totaux,
                'taux_engagement': 4.5,  # À calculer selon vos besoins
                'partenariats_recents': PartenariatSerializer(
                    partenariats.order_by('-created_at')[:5], 
                    many=True
                ).data
            }
            
            return Response(data)
            
        except Influenceur.DoesNotExist:
            return Response(
                {'error': 'Profil influenceur non trouvé'},
                status=status.HTTP_404_NOT_FOUND
            )
    
    def get_client_dashboard(self, user):
        try:
            client = Client.objects.get(user=user)
            
            # Statistiques des cartes
            cartes = CarteClient.objects.filter(client=client)
            total_cartes = cartes.count()
            cartes_actives = cartes.filter(statut='active').count()
            
            # Total des économies
            transactions = Transaction.objects.filter(carte_client__client=client)
            total_economies = transactions.aggregate(
                total=Sum('reduction_appliquee')
            )['total'] or 0
            
            # Cartes récentes
            cartes_recentes = CarteClientSerializer(
                cartes.order_by('-date_achat')[:5], 
                many=True
            ).data
            
            data = {
                'total_cartes': total_cartes,
                'cartes_actives': cartes_actives,
                'points': client.points,
                'total_economies': total_economies,
                'entreprises_favorites': cartes.values('carte_template__entreprise').distinct().count(),
                'cartes_recentes': cartes_recentes
            }
            
            return Response(data)
            
        except Client.DoesNotExist:
            return Response(
                {'error': 'Profil client non trouvé'},
                status=status.HTTP_404_NOT_FOUND
            )

# ViewSets pour les autres modèles
class EntrepriseViewSet(viewsets.ModelViewSet):
    queryset = Entreprise.objects.all()
    serializer_class = EntrepriseSerializer
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.type == 'entreprise':
            return Entreprise.objects.filter(user=user)
        return Entreprise.objects.all()
    
    def perform_create(self, serializer):
        if self.request.user.type == 'entreprise':
            serializer.save(user=self.request.user)
        else:
            raise PermissionError("Seules les entreprises peuvent créer un profil entreprise")

class InfluenceurViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Influenceur.objects.filter(actif=True)
    serializer_class = InfluenceurSerializer
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]

class TransactionViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Transaction.objects.all()
    serializer_class = TransactionSerializer
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        
        if user.type == 'entreprise':
            try:
                entreprise = Entreprise.objects.get(user=user)
                return Transaction.objects.filter(scan_par=entreprise)
            except Entreprise.DoesNotExist:
                return Transaction.objects.none()
        
        elif user.type == 'client':
            try:
                client = Client.objects.get(user=user)
                return Transaction.objects.filter(carte_client__client=client)
            except Client.DoesNotExist:
                return Transaction.objects.none()
        
        return Transaction.objects.none()

class PartenariatViewSet(viewsets.ModelViewSet):
    queryset = Partenariat.objects.all()
    serializer_class = PartenariatSerializer
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        
        if user.type == 'entreprise':
            try:
                entreprise = Entreprise.objects.get(user=user)
                return Partenariat.objects.filter(entreprise=entreprise)
            except Entreprise.DoesNotExist:
                return Partenariat.objects.none()
        
        elif user.type == 'influenceur':
            try:
                influenceur = Influenceur.objects.get(user=user)
                return Partenariat.objects.filter(influenceur=influenceur)
            except Influenceur.DoesNotExist:
                return Partenariat.objects.none()
        
        return Partenariat.objects.none()
    
    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        
        # Vérifier et mettre à jour les partenariats expirés
        for partenariat in queryset:
            partenariat.check_and_update_status()
        
        # Recharger le queryset après les mises à jour
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        data = serializer.data
        
        # Ajouter la commission calculée pour chaque partenariat (influenceurs uniquement)
        if request.user.type == 'influenceur':
            for item in data:
                partenariat = queryset.get(id=item['id'])
                cartes_vendues = CarteClient.objects.filter(
                    carte_template__entreprise=partenariat.entreprise,
                    carte_template__offre=partenariat.offre
                )
                
                # Récupérer les transactions
                transactions = Transaction.objects.filter(
                    carte_client__in=cartes_vendues
                )
                
                # Calculer la commission basée sur les montants des transactions
                if partenariat.type_commission == 'pourcentage':
                    montant_total = transactions.aggregate(total=Sum('montant'))['total'] or 0
                    commission = (montant_total * partenariat.valeur_commission) / 100
                else:
                    commission = transactions.count() * partenariat.valeur_commission
                
                item['commission_calculee'] = commission
        
        return Response({'results': data})
    
    def perform_create(self, serializer):
        user = self.request.user
        
        if user.type == 'entreprise':
            try:
                entreprise = Entreprise.objects.get(user=user)
                serializer.save(entreprise=entreprise)
            except Entreprise.DoesNotExist:
                raise PermissionError("Profil entreprise non trouvé")
        elif user.type == 'influenceur':
            try:
                influenceur = Influenceur.objects.get(user=user)
                serializer.save(influenceur=influenceur)
            except Influenceur.DoesNotExist:
                raise PermissionError("Profil influenceur non trouvé")
    
    def perform_update(self, serializer):
        partenariat = serializer.save()
        
        # Si le partenariat passe à "en_cours", créer automatiquement une carte template
        if partenariat.statut == 'en_cours' and partenariat.offre:
            try:
                # Vérifier si une carte template n'existe pas déjà pour ce partenariat
                existing_carte = CarteTemplate.objects.filter(
                    entreprise=partenariat.entreprise,
                    offre=partenariat.offre,
                    nom__icontains=f"Partenariat {partenariat.influenceur.pseudo}"
                ).first()
                
                if not existing_carte:
                    # Utiliser le prix fixé par l'influenceur ou 0 par défaut
                    prix_carte = getattr(partenariat, 'prix_carte', 0) or 0
                    
                    # Créer une carte template pour le partenariat
                    carte_template = CarteTemplate.objects.create(
                        nom=f"Carte Partenariat - {partenariat.influenceur.pseudo}",
                        description=f"Carte créée suite au partenariat avec {partenariat.influenceur.pseudo}",
                        entreprise=partenariat.entreprise,
                        offre=partenariat.offre,
                        type='premium',  # Type premium pour les partenariats
                        prix=prix_carte,  # Prix fixé par l'influenceur
                        duree_validite_jours=365
                    )
                    
                    # Créer une notification pour l'entreprise
                    Notification.objects.create(
                        user=partenariat.entreprise.user,
                        type='success',
                        titre='Partenariat activé',
                        message=f'Votre partenariat avec {partenariat.influenceur.pseudo} est maintenant actif. Une carte template a été créée automatiquement.'
                    )
                    
                    # Créer une notification pour l'influenceur
                    Notification.objects.create(
                        user=partenariat.influenceur.user,
                        type='success',
                        titre='Partenariat accepté',
                        message=f'Votre partenariat avec {partenariat.entreprise.nom_complet} a été accepté !'
                    )
                    
            except Exception as e:
                # Log l'erreur mais ne pas faire échouer la mise à jour du partenariat
                print(f"Erreur lors de la création de la carte template: {e}")

class ScanHistoriqueViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = ScanHistorique.objects.all()
    serializer_class = ScanHistoriqueSerializer
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        
        if user.type == 'entreprise':
            try:
                entreprise = Entreprise.objects.get(user=user)
                return ScanHistorique.objects.filter(entreprise=entreprise)
            except Entreprise.DoesNotExist:
                return ScanHistorique.objects.none()
        
        return ScanHistorique.objects.none()

class OffreViewSet(viewsets.ModelViewSet):
    queryset = Offre.objects.filter(actif=True)
    serializer_class = OffreSerializer
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        
        if user.type == 'entreprise':
            try:
                entreprise = Entreprise.objects.get(user=user)
                return Offre.objects.filter(entreprise=entreprise)
            except Entreprise.DoesNotExist:
                return Offre.objects.none()
        
        return Offre.objects.filter(actif=True)
    
    def perform_create(self, serializer):
        user = self.request.user
        
        if user.type == 'entreprise':
            try:
                entreprise = Entreprise.objects.get(user=user)
                serializer.save(entreprise=entreprise)
            except Entreprise.DoesNotExist:
                raise PermissionError("Profil entreprise non trouvé")
        else:
            raise PermissionError("Seules les entreprises peuvent créer des offres")

class NotificationViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = NotificationSerializer
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user).order_by('-created_at')
    
    @action(detail=False, methods=['post'])
    def mark_all_as_read(self, request):
        Notification.objects.filter(user=request.user, vue=False).update(vue=True)
        return Response({'message': 'Toutes les notifications marquées comme lues'})

class CartesInfluenceursView(APIView):
    """Vue pour récupérer les cartes créées suite aux partenariats"""
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        # Accessible par tous les clients pour voir les cartes d'influenceurs disponibles
        try:
            # Récupérer les partenariats actifs
            partenariats = Partenariat.objects.filter(
                statut='en_cours'
            ).select_related('entreprise', 'offre', 'influenceur')
            
            cartes_data = []
            for partenariat in partenariats:
                # Trouver la carte template associée au partenariat
                carte_template = CarteTemplate.objects.filter(
                    entreprise=partenariat.entreprise,
                    offre=partenariat.offre,
                    nom__icontains='Partenariat'
                ).first()
                
                if carte_template:
                    # Compter les cartes vendues et les scans
                    cartes_vendues = CarteClient.objects.filter(
                        carte_template=carte_template
                    )
                    scan_count = Transaction.objects.filter(
                        carte_client__in=cartes_vendues
                    ).count()
                    
                    cartes_data.append({
                        'id': carte_template.id,
                        'carte_template_nom': carte_template.nom,
                        'entreprise_nom': carte_template.entreprise.nom_complet,
                        'influenceur_nom': partenariat.influenceur.pseudo,
                        'offre_nom': carte_template.offre.nom if carte_template.offre else None,
                        'type': carte_template.type,
                        'prix': float(carte_template.prix),
                        'scan_count': scan_count,
                        'statut': carte_template.statut,
                        'date_creation': carte_template.date_creation
                    })
            
            return Response({
                'results': cartes_data,
                'count': len(cartes_data)
            })
            
        except Exception as e:
            return Response({'error': str(e)}, status=500)

# Seed Data View (pour le développement)
class SeedDataView(APIView):
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        """Créer des données de test pour la démo"""
        
        # Créer des catégories
        categories = ['Mode', 'Restaurant', 'Beauté', 'Sport', 'Technologie']
        for cat in categories:
            Categorie.objects.get_or_create(nom=cat)
        
        # Créer une entreprise de test
        user_entreprise, created = User.objects.get_or_create(
            email='entreprise@test.com',
            defaults={
                'type': 'entreprise',
                'nom': 'Test',
                'prenom': 'Entreprise',
                'password': 'test123'
            }
        )
        if created:
            user_entreprise.set_password('test123')
            user_entreprise.save()
            
            entreprise = Entreprise.objects.create(
                user=user_entreprise,
                nom_complet='Boutique Fashion',
                description='Boutique de vêtements tendance',
                secteur='Mode',
                adresse='123 Avenue Liberté, Dakar',
                ville='Dakar',
                pays='Sénégal',
                site_web='https://boutiquefashion.sn'
            )
            
            # Créer des offres
            Offre.objects.create(
                nom='-10% sur tous les articles',
                description='Réduction de 10% sur tous les articles de la boutique',
                entreprise=entreprise,
                type_reduction='pourcentage',
                reduction=10,
                date_debut=timezone.now().date(),
                date_fin=timezone.now().date() + timezone.timedelta(days=365)
            )
        
        return Response({
            'message': 'Données de test créées avec succès',
            'entreprise': 'entreprise@test.com / test123'
        })