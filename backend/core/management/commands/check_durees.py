from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
from core.models import Partenariat, CarteClient, CarteTemplate, Offre

class Command(BaseCommand):
    help = 'Vérifie et affiche les durées des cartes, partenariats et offres'

    def handle(self, *args, **kwargs):
        self.stdout.write(self.style.WARNING('\n=== Verification des Durees ===\n'))
        
        # Verifier les partenariats
        self.stdout.write(self.style.HTTP_INFO('1. Partenariats'))
        partenariats = Partenariat.objects.all()[:5]
        
        for p in partenariats:
            if p.date_fin:
                duree = (p.date_fin - p.date_debut).days
                jours_restants = (p.date_fin - timezone.now().date()).days
                
                self.stdout.write(f'\n  Partenariat #{p.id}:')
                self.stdout.write(f'    Date debut: {p.date_debut}')
                self.stdout.write(f'    Date fin: {p.date_fin}')
                self.stdout.write(f'    Duree totale: {duree} jours')
                self.stdout.write(f'    Jours restants: {max(0, jours_restants)} jours')
                self.stdout.write(f'    Statut: {p.statut}')
                
                if jours_restants < 0 and p.statut == 'en_cours':
                    self.stdout.write(self.style.WARNING(f'    ATTENTION: Devrait etre "termine"'))
        
        # Verifier les cartes client
        self.stdout.write(self.style.HTTP_INFO('\n2. Cartes Client'))
        cartes = CarteClient.objects.all()[:5]
        
        for c in cartes:
            duree_totale = c.carte_template.duree_validite_jours
            jours_restants = (c.date_expiration - timezone.now()).days
            
            self.stdout.write(f'\n  Carte {c.code_unique}:')
            self.stdout.write(f'    Date achat: {c.date_achat}')
            self.stdout.write(f'    Date expiration: {c.date_expiration}')
            self.stdout.write(f'    Duree totale (config): {duree_totale} jours')
            self.stdout.write(f'    Jours restants: {max(0, jours_restants)} jours')
            self.stdout.write(f'    Statut: {c.statut}')
            
            if jours_restants < 0 and c.statut == 'active':
                self.stdout.write(self.style.WARNING(f'    ATTENTION: Devrait etre "expiree"'))
        
        # Verifier les offres
        self.stdout.write(self.style.HTTP_INFO('\n3. Offres'))
        offres = Offre.objects.all()[:5]
        
        for o in offres:
            duree = (o.date_fin - o.date_debut).days
            jours_restants = (o.date_fin - timezone.now().date()).days
            
            self.stdout.write(f'\n  Offre "{o.nom}":')
            self.stdout.write(f'    Date debut: {o.date_debut}')
            self.stdout.write(f'    Date fin: {o.date_fin}')
            self.stdout.write(f'    Duree totale: {duree} jours')
            self.stdout.write(f'    Jours restants: {max(0, jours_restants)} jours')
            self.stdout.write(f'    Actif: {o.actif}')
            
            if jours_restants < 0 and o.actif:
                self.stdout.write(self.style.WARNING(f'    ATTENTION: Devrait etre inactif'))
        
        # Verifier les templates
        self.stdout.write(self.style.HTTP_INFO('\n4. Templates de Cartes'))
        templates = CarteTemplate.objects.all()[:5]
        
        for t in templates:
            self.stdout.write(f'\n  Template "{t.nom}":')
            self.stdout.write(f'    Duree de validite (config): {t.duree_validite_jours} jours')
            self.stdout.write(f'    Statut: {t.statut}')
            self.stdout.write(f'    Note: Cette duree ne change jamais (c\'est une configuration)')
        
        self.stdout.write(self.style.SUCCESS('\n=== Verification terminee ===\n'))
        self.stdout.write(self.style.WARNING('Note: La "duree de validite" est une configuration qui ne change pas.'))
        self.stdout.write(self.style.WARNING('      Les "jours restants" diminuent chaque jour jusqu\'a expiration.\n'))
