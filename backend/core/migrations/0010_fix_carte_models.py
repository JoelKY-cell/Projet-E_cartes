# Generated manually to transform Carte model to CarteTemplate and CarteClient

from django.db import migrations, models
import django.db.models.deletion
from django.utils import timezone


class Migration(migrations.Migration):

    dependencies = [
        ('core', '0009_remove_scanhistorique_carte_remove_transaction_carte_and_more'),
    ]

    operations = [
        # Pas besoin de créer CarteTemplate et CarteClient car ils existent déjà
        # Juste s'assurer que les relations sont correctes
        
        # Supprimer l'ancien modèle Carte s'il existe encore
        migrations.RunSQL(
            "DROP TABLE IF EXISTS core_carte;",
            reverse_sql="-- Cannot reverse this operation"
        ),
    ]