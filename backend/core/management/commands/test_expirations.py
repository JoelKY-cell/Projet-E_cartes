"""
Script de test pour vérifier les fonctionnalités d'expiration
Usage: python test_expirations.py
"""

from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
from core.models import Partenariat, CarteClient, CarteTemplate, Entreprise, Influenceur, Offre, Client, User

class Command(BaseCommand):
    help = 'Teste les fonctionnalités d\'expiration'

    def handle(self, *args, **kwargs):
        self.stdout.write(self.style.WARNING('\n=== Test des Fonctionnalités d\'Expiration ===\n'))
        
        # Test 1: Vérifier les partenariats expirés
        self.stdout.write(self.style.HTTP_INFO('Test 1: Partenariats expirés'))
        partenariats_expires = Partenariat.objects.filter(
            statut='en_cours',
            date_fin__lt=timezone.now().date()
        )
        self.stdout.write(f'  Partenariats expirés trouvés: {partenariats_expires.count()}')
        
        for p in partenariats_expires:
            self.stdout.write(f'    - {p.entreprise.nom_complet} x {p.influenceur.pseudo}')
            self.stdout.write(f'      Date fin: {p.date_fin}')
            self.stdout.write(f'      Statut actuel: {p.statut}')
        
        # Test 2: Vérifier les cartes expirées
        self.stdout.write(self.style.HTTP_INFO('\nTest 2: Cartes expirées'))
        cartes_expirees = CarteClient.objects.filter(
            statut='active',
            date_expiration__lt=timezone.now()
        )
        self.stdout.write(f'  Cartes expirées trouvées: {cartes_expirees.count()}')
        
        for c in cartes_expirees[:5]:  # Afficher seulement les 5 premières
            self.stdout.write(f'    - {c.code_unique}')
            self.stdout.write(f'      Date expiration: {c.date_expiration}')
            self.stdout.write(f'      Statut actuel: {c.statut}')
        
        # Test 3: Créer un partenariat de test avec durée de 1 jour
        self.stdout.write(self.style.HTTP_INFO('\nTest 3: Création d\'un partenariat de test (1 jour)'))
        
        try:
            # Récupérer ou créer les objets nécessaires
            entreprise = Entreprise.objects.first()
            influenceur = Influenceur.objects.first()
            offre = Offre.objects.first()
            
            if not all([entreprise, influenceur, offre]):
                self.stdout.write(self.style.ERROR('  Erreur: Données manquantes (entreprise, influenceur ou offre)'))
            else:
                # Créer un partenariat de test
                date_debut = timezone.now().date()
                date_fin = date_debut + timedelta(days=1)
                
                partenariat_test = Partenariat.objects.create(
                    entreprise=entreprise,
                    influenceur=influenceur,
                    offre=offre,
                    statut='en_cours',
                    type_commission='pourcentage',
                    valeur_commission=10,
                    date_debut=date_debut,
                    date_fin=date_fin,
                    prix_carte=5000
                )
                
                self.stdout.write(self.style.SUCCESS(f'  Partenariat créé: ID {partenariat_test.id}'))
                self.stdout.write(f'    Date début: {date_debut}')
                self.stdout.write(f'    Date fin: {date_fin}')
                self.stdout.write(f'    Durée: 1 jour')
                
                # Vérifier le calcul
                duree_calculee = (date_fin - date_debut).days
                if duree_calculee == 1:
                    self.stdout.write(self.style.SUCCESS(f'    ✓ Calcul correct: {duree_calculee} jour'))
                else:
                    self.stdout.write(self.style.ERROR(f'    ✗ Calcul incorrect: {duree_calculee} jours'))
        
        except Exception as e:
            self.stdout.write(self.style.ERROR(f'  Erreur: {str(e)}'))
        
        # Test 4: Créer une carte de test avec durée de 1 jour
        self.stdout.write(self.style.HTTP_INFO('\nTest 4: Création d\'une carte de test (1 jour)'))
        
        try:
            carte_template = CarteTemplate.objects.first()
            client = Client.objects.first()
            
            if not all([carte_template, client]):
                self.stdout.write(self.style.ERROR('  Erreur: Données manquantes (carte_template ou client)'))
            else:
                # Créer une carte de test avec durée de 1 jour
                import random
                import string
                code_unique = ''.join(random.choices(string.ascii_uppercase + string.digits, k=16))
                
                date_achat = timezone.now()
                date_expiration = date_achat + timedelta(days=1)
                
                carte_test = CarteClient.objects.create(
                    carte_template=carte_template,
                    client=client,
                    code_unique=code_unique,
                    date_achat=date_achat,
                    date_expiration=date_expiration
                )
                
                self.stdout.write(self.style.SUCCESS(f'  Carte créée: {code_unique}'))
                self.stdout.write(f'    Date achat: {date_achat}')
                self.stdout.write(f'    Date expiration: {date_expiration}')
                
                # Vérifier le calcul
                duree_calculee = (date_expiration - date_achat).days
                if duree_calculee == 1:
                    self.stdout.write(self.style.SUCCESS(f'    ✓ Calcul correct: {duree_calculee} jour'))
                else:
                    self.stdout.write(self.style.ERROR(f'    ✗ Calcul incorrect: {duree_calculee} jours'))
        
        except Exception as e:
            self.stdout.write(self.style.ERROR(f'  Erreur: {str(e)}'))
        
        # Test 5: Exécuter la vérification automatique
        self.stdout.write(self.style.HTTP_INFO('\nTest 5: Exécution de la vérification automatique'))
        
        from django.core.management import call_command
        call_command('check_expirations')
        
        self.stdout.write(self.style.SUCCESS('\n=== Tests terminés ===\n'))
