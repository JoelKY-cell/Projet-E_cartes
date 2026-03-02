from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework_simplejwt.authentication import JWTAuthentication
from django.utils import timezone
from datetime import timedelta
import random
import string
import qrcode
from io import BytesIO
from django.core.files import File

from .models import CarteTemplate, CarteClient, Entreprise, Client, Notification, Offre
from .serializers import CarteTemplateSerializer, CarteClientSerializer


class CarteTemplateViewSet(viewsets.ModelViewSet):
    """ViewSet pour les modèles de cartes créés par les entreprises"""
    queryset = CarteTemplate.objects.all()
    serializer_class = CarteTemplateSerializer
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        
        if user.type == 'entreprise':
            try:
                entreprise = Entreprise.objects.get(user=user)
                return CarteTemplate.objects.filter(entreprise=entreprise)
            except Entreprise.DoesNotExist:
                return CarteTemplate.objects.none()
        elif user.type == 'client':
            # Les clients peuvent voir toutes les cartes actives
            return CarteTemplate.objects.filter(statut='active')
        
        return CarteTemplate.objects.none()
    
    def perform_create(self, serializer):
        user = self.request.user
        
        if user.type == 'entreprise':
            try:
                entreprise = Entreprise.objects.get(user=user)
                # Récupérer l'offre et l'associer à l'entreprise si elle n'en a pas
                offre_id = self.request.data.get('offre')
                if offre_id:
                    try:
                        offre = Offre.objects.get(id=offre_id)
                        if not offre.entreprise:
                            offre.entreprise = entreprise
                            offre.save()
                    except Offre.DoesNotExist:
                        pass
                
                serializer.save(entreprise=entreprise)
            except Entreprise.DoesNotExist:
                raise PermissionError("Profil entreprise non trouvé")
        else:
            raise PermissionError("Seules les entreprises peuvent créer des modèles de cartes")
    
    @action(detail=False, methods=['get'])
    def disponibles(self, request):
        """Retourne les cartes d'entreprises disponibles (sans partenariat)"""
        from .models import Partenariat
        
        # Récupérer toutes les cartes actives
        cartes = CarteTemplate.objects.filter(statut='active')
        
        # Exclure les cartes créées via partenariat
        # (celles dont le nom contient "Partenariat" ou qui sont liées à un partenariat actif)
        partenariats_actifs = Partenariat.objects.filter(statut='en_cours').values_list('entreprise_id', 'offre_id')
        
        # Filtrer les cartes qui ne sont pas issues de partenariats
        cartes_entreprises = cartes.exclude(
            nom__icontains='Partenariat'
        )
        
        serializer = self.get_serializer(cartes_entreprises, many=True)
        return Response({
            'results': serializer.data,
            'count': cartes_entreprises.count()
        })


class CarteClientViewSet(viewsets.ModelViewSet):
    """ViewSet pour les cartes achetées par les clients"""
    queryset = CarteClient.objects.all()
    serializer_class = CarteClientSerializer
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        
        if user.type == 'client':
            try:
                client = Client.objects.get(user=user)
                cartes = CarteClient.objects.filter(client=client)
                
                # Mettre à jour le statut des cartes expirées
                for carte in cartes:
                    carte.check_and_update_status()
                
                return cartes
            except Client.DoesNotExist:
                return CarteClient.objects.none()
        elif user.type == 'entreprise':
            try:
                entreprise = Entreprise.objects.get(user=user)
                return CarteClient.objects.filter(carte_template__entreprise=entreprise)
            except Entreprise.DoesNotExist:
                return CarteClient.objects.none()
        
        return CarteClient.objects.none()
    
    @action(detail=False, methods=['post'])
    def acheter(self, request):
        """Permet à un client d'acheter une carte"""
        if request.user.type != 'client':
            return Response(
                {'error': 'Seuls les clients peuvent acheter des cartes'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        carte_template_id = request.data.get('carte_template_id')
        if not carte_template_id:
            return Response(
                {'error': 'ID du modèle de carte requis'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            client = Client.objects.get(user=request.user)
            carte_template = CarteTemplate.objects.get(id=carte_template_id, statut='active')
            
            # Vérifier si le client a déjà cette carte
            if CarteClient.objects.filter(client=client, carte_template=carte_template).exists():
                return Response(
                    {'error': 'Vous possédez déjà cette carte'}, 
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Générer un code unique
            code_unique = self.generate_unique_code()
            
            # Créer la carte client
            carte_client = CarteClient.objects.create(
                carte_template=carte_template,
                client=client,
                code_unique=code_unique,
                date_expiration=timezone.now() + timedelta(days=carte_template.duree_validite_jours)
            )
            
            # Générer le QR code
            self.generate_qr_code(carte_client)
            
            # Créer une notification
            Notification.objects.create(
                user=request.user,
                type='success',
                titre='Achat validé',
                message=f'Votre carte {carte_template.nom} a été achetée avec succès !'
            )
            
            serializer = self.get_serializer(carte_client)
            return Response({
                'message': 'Achat validé', 
                'carte': serializer.data
            }, status=status.HTTP_201_CREATED)
            
        except Client.DoesNotExist:
            return Response(
                {'error': 'Profil client non trouvé'}, 
                status=status.HTTP_404_NOT_FOUND
            )
        except CarteTemplate.DoesNotExist:
            return Response(
                {'error': 'Modèle de carte non trouvé'}, 
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            return Response(
                {'error': str(e)}, 
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    def generate_unique_code(self):
        """Génère un code unique pour la carte client"""
        while True:
            code = ''.join(random.choices(string.ascii_uppercase + string.digits, k=16))
            if not CarteClient.objects.filter(code_unique=code).exists():
                return code
    
    def generate_qr_code(self, carte_client):
        """Génère le QR code pour la carte client"""
        qr_code_data = carte_client.code_unique
        qr = qrcode.QRCode(
            version=1,
            error_correction=qrcode.constants.ERROR_CORRECT_H,
            box_size=20,
            border=4
        )
        qr.add_data(qr_code_data)
        qr.make(fit=True)
        img = qr.make_image(fill_color="black", back_color="white")
        
        # Sauvegarder le QR code
        buffer = BytesIO()
        img.save(buffer, format='PNG')
        buffer.seek(0)
        carte_client.qr_code.save(
            f'qr_{carte_client.code_unique}.png', 
            File(buffer), 
            save=True
        )