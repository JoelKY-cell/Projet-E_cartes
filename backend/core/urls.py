# urls.py
# core/urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views
from .views_cartes import CarteTemplateViewSet, CarteClientViewSet
from .views_statistiques import StatistiquesEntrepriseView, StatistiquesInfluenceurView, HistoriqueClientView, TopClientsInfluenceurView

router = DefaultRouter()
router.register(r'entreprises', views.EntrepriseViewSet)
router.register(r'influenceurs', views.InfluenceurViewSet)
router.register(r'cartes-templates', CarteTemplateViewSet)
router.register(r'cartes-client', CarteClientViewSet)
router.register(r'transactions', views.TransactionViewSet)
router.register(r'partenariats', views.PartenariatViewSet)
router.register(r'scans', views.ScanHistoriqueViewSet)
router.register(r'offres', views.OffreViewSet)
router.register(r'notifications', views.NotificationViewSet, basename='notification')  # Important: basename

urlpatterns = [
    path('', include(router.urls)),
    path('cartes-influenceurs/disponibles/', views.CartesInfluenceursView.as_view(), name='cartes-influenceurs-disponibles'),
    path('statistiques/entreprise/', StatistiquesEntrepriseView.as_view(), name='statistiques-entreprise'),
    path('statistiques/influenceur/', StatistiquesInfluenceurView.as_view(), name='statistiques-influenceur'),
    path('historique/client/', HistoriqueClientView.as_view(), name='historique-client'),
    path('top-clients/influenceur/', TopClientsInfluenceurView.as_view(), name='top-clients-influenceur'),
]