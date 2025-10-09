from django.db import models

from core.apps.common.models import DateTimeBaseModel


class Blueprint(DateTimeBaseModel):
    user_id = models.IntegerField(
        verbose_name="User ID",
    )
    polygon = models.JSONField(
        verbose_name="Полигон чертежа",
    )

    class Meta:
        verbose_name = "Чертеж"
        verbose_name_plural = "Чертежи"

    def __str__(self):
        return str(self.id)
