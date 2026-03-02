from django.core.management.base import BaseCommand
from django.utils import timezone
from core.models import CarteClient, Partenariat

class Command(BaseCommand):
    help = 'Vérifie et met à jour les statuts des cartes et partenariats expirés'

    def handle(self, *args, **kwargs):
        # Vérifier les cartes expirées
        cartes_expirees = CarteClient.objects.filter(
            statut='active',
            date_expiration__lt=timezone.now()
        )
        count_cartes = cartes_expirees.update(statut='expiree')
        
        # Vérifier les partenariats expirés
        partenariats_expires = Partenariat.objects.filter(
            statut='en_cours',
            date_fin__lt=timezone.now().date()
        )
        
        count_partenariats = 0
        for partenariat in partenariats_expires:
            partenariat.check_and_update_status()
            count_partenariats += 1
        
        self.stdout.write(
            self.style.SUCCESS(
                f'{count_cartes} cartes et {count_partenariats} partenariats mis à jour'
            )
        )
