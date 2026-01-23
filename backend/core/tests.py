from django.test import TestCase
from django.contrib.auth import get_user_model
from .models import Entreprise, Influenceur, Client, Carte, Offre

User = get_user_model()

class CoreModelsTest(TestCase):
    def setUp(self):
        self.user_entreprise = User.objects.create_user(
            email='entreprise@test.com',
            password='password123',
            type='entreprise',
            nom='Test',
            prenom='Entreprise'
        )
        
        self.user_client = User.objects.create_user(
            email='client@test.com',
            password='password123',
            type='client',
            nom='Test',
            prenom='Client'
        )
    
    def test_entreprise_creation(self):
        entreprise = Entreprise.objects.create(
            user=self.user_entreprise,
            nom_complet="Test Entreprise",
            secteur="Mode",
            ville="Dakar"
        )
        self.assertEqual(entreprise.nom_complet, "Test Entreprise")
    
    def test_client_creation(self):
        client = Client.objects.create(
            user=self.user_client,
            date_naissance="1990-01-01",
            ville="Dakar"
        )
        self.assertEqual(client.ville, "Dakar")
# Create your tests here.
