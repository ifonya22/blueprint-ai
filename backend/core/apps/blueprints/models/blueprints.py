from django.db import models

from core.apps.blueprints.entities.blueprints import Blueprint as BlueprintEntity
from core.apps.common.models import DateTimeBaseModel


class Blueprint(DateTimeBaseModel):
    user_id = models.IntegerField(
        verbose_name="User ID",
    )
    polygon = models.JSONField(
        verbose_name="Полигон чертежа",
    )

    def to_entity(self):
        return BlueprintEntity(
            id=self.id,
            user_id=self.user_id,
            polygon=self.polygon,
            created_at=self.created_at,
            updated_at=self.updated_at,
        )

    class Meta:
        verbose_name = "Чертеж"
        verbose_name_plural = "Чертежи"

    def __str__(self):
        return str(self.id)
