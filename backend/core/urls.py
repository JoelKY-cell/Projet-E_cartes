# urls.py
# core/urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views
from .views_cartes import CarteTemplateViewSet, CarteClientViewSet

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
    path('cartes-influenceurs/', views.CartesInfluenceursView.as_view(), name='cartes-influenceurs'),
]