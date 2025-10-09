from django.apps import AppConfig


class BlueprintConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "core.apps.blueprint"
    verbose_name = "Чертежи"
