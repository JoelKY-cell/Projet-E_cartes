#!/usr/bin/env python3
import requests
import json

# Configuration
API_URL = 'http://192.168.43.35:8000/api'

def test_api_connection():
    """Test de connexion à l'API"""
    try:
        response = requests.get(f"{API_URL}/", timeout=5)
        print(f"✅ API accessible - Status: {response.status_code}")
        return True
    except requests.exceptions.RequestException as e:
        print(f"❌ Erreur de connexion API: {e}")
        return False

def test_cartes_templates_endpoint():
    """Test de l'endpoint cartes-templates"""
    try:
        # Test sans authentification (devrait retourner 401)
        response = requests.get(f"{API_URL}/cartes-templates/", timeout=5)
        print(f"✅ Endpoint cartes-templates accessible - Status: {response.status_code}")
        
        if response.status_code == 401:
            print("✅ Authentification requise (normal)")
        elif response.status_code == 200:
            print("✅ Endpoint accessible")
        else:
            print(f"⚠️  Status inattendu: {response.status_code}")
            
        return True
    except requests.exceptions.RequestException as e:
        print(f"❌ Erreur endpoint cartes-templates: {e}")
        return False

def test_seed_data():
    """Test de création de données de test"""
    try:
        response = requests.post(f"{API_URL}/seed-data/", timeout=10)
        print(f"✅ Seed data - Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Données de test créées: {data.get('message', 'OK')}")
        
        return True
    except requests.exceptions.RequestException as e:
        print(f"❌ Erreur seed data: {e}")
        return False

if __name__ == "__main__":
    print("🔍 Test de l'API E-cartes")
    print("=" * 40)
    
    # Test de connexion
    if not test_api_connection():
        print("❌ Impossible de continuer sans connexion API")
        exit(1)
    
    # Test des endpoints
    test_cartes_templates_endpoint()
    test_seed_data()
    
    print("=" * 40)
    print("✅ Tests terminés")