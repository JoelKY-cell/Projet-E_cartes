from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework_simplejwt.authentication import JWTAuthentication
from django.db.models import Sum, Count, Q, Avg
from django.utils import timezone
from datetime import timedelta
from .models import (
    Entreprise, Influenceur, Client, CarteTemplate, CarteClient,
    Transaction, Partenariat
)


class StatistiquesEntrepriseView(APIView):
    """Statistiques pour les entreprises"""
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        if request.user.type != 'entreprise':
            return Response({'error': 'Accès réservé aux entreprises'}, status=403)
        
        try:
            entreprise = Entreprise.objects.get(user=request.user)
            
            # Transactions de l'entreprise
            transactions = Transaction.objects.filter(scan_par=entreprise)
            
            # Statistiques globales
            total_scans = transactions.count()
            clients_uniques = transactions.values('carte_client__client').distinct().count()
            cartes_actives = CarteClient.objects.filter(
                carte_template__entreprise=entreprise,
                statut='active'
            ).count()
            
            # Revenus = montant total des transactions
            revenus = transactions.aggregate(total=Sum('montant'))['total'] or 0
            
            # Statistiques par carte
            cartes_stats = []
            cartes_templates = CarteTemplate.objects.filter(entreprise=entreprise)
            
            for carte_template in cartes_templates:
                cartes_client = CarteClient.objects.filter(carte_template=carte_template)
                scans = Transaction.objects.filter(carte_client__carte_template=carte_template).count()
                total_clients = cartes_client.count()
                
                conversion = f"{(scans / total_clients * 100):.1f}%" if total_clients > 0 else "0%"
                
                cartes_stats.append({
                    'id': carte_template.id,
                    'nom': carte_template.nom,
                    'scans': scans,
                    'conversion': conversion
                })
            
            # Statistiques des partenariats
            partenariats = Partenariat.objects.filter(entreprise=entreprise, statut='en_cours')
            partenariats_stats = []
            
            for partenariat in partenariats:
                # Trouver les cartes liées au partenariat
                cartes_partenariat = CarteClient.objects.filter(
                    carte_template__entreprise=entreprise,
                    carte_template__offre=partenariat.offre
                )
                scans_partenariat = Transaction.objects.filter(
                    carte_client__in=cartes_partenariat
                ).count()
                
                # Calculer la commission
                if partenariat.type_commission == 'pourcentage':
                    commission = f"{partenariat.valeur_commission}%"
                else:
                    commission = f"{partenariat.valeur_commission} FCFA"
                
                partenariats_stats.append({
                    'id': partenariat.id,
                    'influenceur': partenariat.influenceur.pseudo if partenariat.influenceur else 'N/A',
                    'scans': scans_partenariat,
                    'commission': commission
                })
            
            data = {
                'globales': {
                    'totalScans': total_scans,
                    'clientsUniques': clients_uniques,
                    'cartesActives': cartes_actives,
                    'revenus': f"{revenus:,.0f} FCFA"
                },
                'cartes': cartes_stats,
                'partenariats': partenariats_stats
            }
            
            return Response(data)
            
        except Entreprise.DoesNotExist:
            return Response({'error': 'Profil entreprise non trouvé'}, status=404)


class StatistiquesInfluenceurView(APIView):
    """Statistiques pour les influenceurs"""
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        if request.user.type != 'influenceur':
            return Response({'error': 'Accès réservé aux influenceurs'}, status=403)
        
        try:
            influenceur = Influenceur.objects.get(user=request.user)
            
            # Partenariats de l'influenceur
            partenariats = Partenariat.objects.filter(influenceur=influenceur, statut='en_cours')
            
            # Total des scans sur toutes les cartes liées aux partenariats
            total_scans = 0
            total_commission = 0
            cartes_stats = []
            
            for partenariat in partenariats:
                # Trouver les cartes vendues pour ce partenariat
                cartes_vendues = CarteClient.objects.filter(
                    carte_template__entreprise=partenariat.entreprise,
                    carte_template__offre=partenariat.offre
                )
                
                # Récupérer les transactions
                transactions = Transaction.objects.filter(
                    carte_client__in=cartes_vendues
                )
                
                scans = transactions.count()
                total_scans += scans
                
                # Calculer la commission basée sur les montants des transactions
                if partenariat.type_commission == 'pourcentage':
                    # Commission = pourcentage du montant total des transactions
                    montant_total = transactions.aggregate(total=Sum('montant'))['total'] or 0
                    commission = (montant_total * partenariat.valeur_commission) / 100
                else:
                    # Commission fixe par transaction
                    commission = scans * partenariat.valeur_commission
                
                total_commission += commission
                
                cartes_stats.append({
                    'id': partenariat.id,
                    'entreprise': partenariat.entreprise.nom_complet if partenariat.entreprise else 'N/A',
                    'scans': scans,
                    'commission': f"{commission:,.0f}"
                })
            
            # Taux de conversion (scans par abonné)
            taux_conversion = (total_scans / influenceur.abonnes * 100) if influenceur.abonnes > 0 else 0
            
            data = {
                'totalScans': total_scans,
                'totalCommission': f"{total_commission:,.0f}",
                'tauxConversion': f"{taux_conversion:.2f}",
                'cartes': cartes_stats
            }
            
            return Response(data)
            
        except Influenceur.DoesNotExist:
            return Response({'error': 'Profil influenceur non trouvé'}, status=404)


class TopClientsInfluenceurView(APIView):
    """Top 3 clients ayant acheté des cartes de l'influenceur avec le plus de scans"""
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        if request.user.type != 'influenceur':
            return Response({'error': 'Accès réservé aux influenceurs'}, status=403)
        
        try:
            influenceur = Influenceur.objects.get(user=request.user)
            
            # Récupérer tous les clients qui ont acheté des cartes liées aux partenariats
            from django.db.models import Count, Q
            
            # Trouver toutes les cartes client liées aux partenariats de l'influenceur
            partenariats = Partenariat.objects.filter(
                influenceur=influenceur,
                statut='en_cours'
            ).select_related('entreprise', 'offre')
            
            if not partenariats.exists():
                return Response([])
            
            # Construire une liste de conditions pour filtrer les cartes
            carte_conditions = Q()
            for partenariat in partenariats:
                carte_conditions |= Q(
                    carte_template__entreprise=partenariat.entreprise,
                    carte_template__offre=partenariat.offre
                )
            
            # Récupérer toutes les cartes correspondantes
            cartes_clients = CarteClient.objects.filter(carte_conditions).select_related(
                'client__user'
            )
            
            if not cartes_clients.exists():
                return Response([])
            
            # Grouper par client et compter les scans
            clients_scans = {}
            for carte in cartes_clients:
                client = carte.client
                client_id = client.id
                
                if client_id not in clients_scans:
                    clients_scans[client_id] = {
                        'prenom': client.user.prenom or '',
                        'nom': client.user.nom or '',
                        'date_creation': client.user.date_joined,
                        'scans': 0
                    }
                
                # Compter les transactions (scans) pour cette carte
                scans = Transaction.objects.filter(carte_client=carte).count()
                clients_scans[client_id]['scans'] += scans
            
            # Trier par nombre de scans (décroissant) et prendre les 3 premiers
            top_clients = sorted(
                clients_scans.values(),
                key=lambda x: x['scans'],
                reverse=True
            )[:3]
            
            # Formater les résultats
            results = []
            for client_data in top_clients:
                prenom = client_data['prenom']
                nom = client_data['nom']
                date_creation = client_data['date_creation']
                
                # Calculer l'ancienneté
                if date_creation:
                    delta = timezone.now() - date_creation
                    mois = delta.days // 30
                    since = f"Membre depuis {mois} mois" if mois > 0 else "Nouveau membre"
                else:
                    since = "Date inconnue"
                
                results.append({
                    'name': f"{prenom} {nom}".strip() or 'Client',
                    'since': since,
                    'scans': client_data['scans']
                })
            
            return Response(results)
            
        except Influenceur.DoesNotExist:
            return Response({'error': 'Profil influenceur non trouvé'}, status=404)
        except Exception as e:
            print(f"Erreur dans TopClientsInfluenceurView: {str(e)}")
            import traceback
            traceback.print_exc()
            return Response({'error': f'Erreur serveur: {str(e)}'}, status=500)


class HistoriqueClientView(APIView):
    """Historique des transactions pour les clients"""
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        if request.user.type != 'client':
            return Response({'error': 'Accès réservé aux clients'}, status=403)
        
        try:
            client = Client.objects.get(user=request.user)
            
            # Récupérer toutes les transactions du client
            transactions = Transaction.objects.filter(
                carte_client__client=client
            ).select_related(
                'carte_client__carte_template__entreprise',
                'carte_client__carte_template__offre'
            ).order_by('-date')
            
            # Calculer le total des économies
            total_economies = transactions.aggregate(
                total=Sum('reduction_appliquee')
            )['total'] or 0
            
            # Formater les données de l'historique
            historique_data = []
            for transaction in transactions:
                carte_template = transaction.carte_client.carte_template
                
                historique_data.append({
                    'id': transaction.id,
                    'date': transaction.date.strftime('%d/%m/%Y %H:%M'),
                    'carte': carte_template.nom,
                    'entreprise': carte_template.entreprise.nom_complet,
                    'offre': carte_template.offre.nom if carte_template.offre else 'N/A',
                    'montant': f"{transaction.montant:,.0f} FCFA",
                    'economie': f"{transaction.reduction_appliquee:,.0f} FCFA",
                    'montant_final': f"{transaction.montant_final:,.0f} FCFA",
                    'statut': transaction.statut
                })
            
            data = {
                'results': historique_data,
                'count': len(historique_data),
                'total_economies': total_economies
            }
            
            return Response(data)
            
        except Client.DoesNotExist:
            return Response({'error': 'Profil client non trouvé'}, status=404)
