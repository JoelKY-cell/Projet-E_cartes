from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import (
    User, Entreprise, Influenceur, Client, 
    CarteTemplate, CarteClient, Offre, Transaction, Partenariat,
    Abonnement, Categorie, Notification, ScanHistorique
)

# Custom User Admin
@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ('email', 'type', 'nom', 'prenom', 'is_active', 'is_staff')
    list_filter = ('type', 'is_active', 'is_staff')
    search_fields = ('email', 'nom', 'prenom')
    ordering = ('email',)
    
    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Informations personnelles', {'fields': ('type', 'nom', 'prenom', 'telephone', 'photo')}),
        ('Permissions', {'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')}),
        ('Dates importantes', {'fields': ('last_login', 'date_joined')}),
    )
    
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'type', 'nom', 'prenom', 'password1', 'password2'),
        }),
    )

# Other admins
@admin.register(Entreprise)
class EntrepriseAdmin(admin.ModelAdmin):
    list_display = ('user', 'nom_complet', 'secteur', 'ville', 'actif')
    list_filter = ('secteur', 'ville', 'actif')
    search_fields = ('nom_complet', 'user__email')

@admin.register(Influenceur)
class InfluenceurAdmin(admin.ModelAdmin):
    list_display = ('user', 'pseudo', 'plateforme', 'abonnes', 'actif')
    list_filter = ('plateforme', 'actif')
    search_fields = ('pseudo', 'user__email')

@admin.register(Client)
class ClientAdmin(admin.ModelAdmin):
    list_display = ('user', 'date_naissance', 'ville', 'points')
    list_filter = ('ville',)
    search_fields = ('user__email', 'user__nom', 'user__prenom')

@admin.register(CarteTemplate)
class CarteTemplateAdmin(admin.ModelAdmin):
    list_display = ('nom', 'entreprise', 'type', 'prix', 'duree_validite_jours', 'statut', 'date_creation')
    list_filter = ('type', 'statut')
    search_fields = ('nom', 'entreprise__nom_complet')
    readonly_fields = ('date_creation',)

@admin.register(CarteClient)
class CarteClientAdmin(admin.ModelAdmin):
    list_display = ('carte_template', 'client', 'code_unique', 'statut', 'date_achat', 'date_expiration', 'jours_restants_display')
    list_filter = ('statut',)
    search_fields = ('code_unique', 'client__user__email', 'carte_template__nom')
    readonly_fields = ('date_achat', 'jours_restants_display')
    
    def jours_restants_display(self, obj):
        from django.utils import timezone
        if obj.date_expiration:
            delta = obj.date_expiration - timezone.now()
            jours = delta.days
            if jours < 0:
                return f"Expirée (il y a {abs(jours)} jours)"
            elif jours == 0:
                return "Expire aujourd'hui"
            else:
                return f"{jours} jours restants"
        return "N/A"
    jours_restants_display.short_description = "Temps restant"

@admin.register(Offre)
class OffreAdmin(admin.ModelAdmin):
    list_display = ('nom', 'entreprise', 'reduction', 'date_debut', 'date_fin', 'duree_jours_display', 'jours_restants_display', 'actif')
    list_filter = ('actif', 'categorie')
    search_fields = ('nom', 'entreprise__nom_complet')
    readonly_fields = ('duree_jours_display', 'jours_restants_display')
    
    def duree_jours_display(self, obj):
        if obj.date_debut and obj.date_fin:
            delta = obj.date_fin - obj.date_debut
            return f"{delta.days} jours"
        return "N/A"
    duree_jours_display.short_description = "Durée totale"
    
    def jours_restants_display(self, obj):
        from django.utils import timezone
        if obj.date_fin:
            delta = obj.date_fin - timezone.now().date()
            jours = delta.days
            if jours < 0:
                return f"Expirée (il y a {abs(jours)} jours)"
            elif jours == 0:
                return "Expire aujourd'hui"
            else:
                return f"{jours} jours restants"
        return "N/A"
    jours_restants_display.short_description = "Temps restant"

@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = ('carte_client', 'montant', 'reduction_appliquee', 'date')
    list_filter = ('statut',)
    search_fields = ('carte_client__code_unique',)

@admin.register(Partenariat)
class PartenariatAdmin(admin.ModelAdmin):
    list_display = ('entreprise', 'influenceur', 'statut', 'date_debut', 'date_fin', 'duree_jours_display', 'jours_restants_display')
    list_filter = ('statut',)
    search_fields = ('entreprise__nom_complet', 'influenceur__pseudo')
    readonly_fields = ('duree_jours_display', 'jours_restants_display')
    
    def duree_jours_display(self, obj):
        if obj.date_debut and obj.date_fin:
            delta = obj.date_fin - obj.date_debut
            return f"{delta.days} jours"
        return "N/A"
    duree_jours_display.short_description = "Durée totale"
    
    def jours_restants_display(self, obj):
        from django.utils import timezone
        if obj.date_fin:
            delta = obj.date_fin - timezone.now().date()
            jours = delta.days
            if jours < 0:
                return f"Terminé (il y a {abs(jours)} jours)"
            elif jours == 0:
                return "Se termine aujourd'hui"
            else:
                return f"{jours} jours restants"
        return "N/A"
    jours_restants_display.short_description = "Temps restant"

@admin.register(Abonnement)
class AbonnementAdmin(admin.ModelAdmin):
    list_display = ('entreprise', 'type_abonnement', 'actif', 'date_debut', 'date_fin')
    list_filter = ('type_abonnement', 'actif')
    search_fields = ('entreprise__nom_complet',)

@admin.register(ScanHistorique)
class ScanHistoriqueAdmin(admin.ModelAdmin):
    list_display = ('carte_client', 'entreprise', 'date_scan')
    list_filter = ('date_scan',)
    search_fields = ('carte_client__code_unique', 'entreprise__nom_complet')

admin.site.register(Categorie)
admin.site.register(Notification)

# Register your models here.
