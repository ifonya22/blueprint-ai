# Register your models here.
from django.contrib import admin

from core.apps.blueprints.models.blueprint import Blueprint


@admin.register(Blueprint)
class BlueprintAdmin(admin.ModelAdmin): ...
