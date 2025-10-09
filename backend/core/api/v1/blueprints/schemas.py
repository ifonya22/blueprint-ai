from datetime import datetime

from pydantic import BaseModel

from core.apps.blueprints.entities.blueprints import Blueprint as BlueprintEntity


class BlueprintsSchema(BaseModel):
    id: int
    user_id: int
    polygon: dict
    created_at: datetime
    updated_at: datetime | None = None

    @staticmethod
    def from_entity(entity: BlueprintEntity) -> "BlueprintsSchema":
        return BlueprintsSchema(
            id=entity.id,
            user_id=entity.user_id,
            polygon=entity.polygon,
            created_at=entity.created_at,
            updated_at=entity.updated_at,
        )


BlueprintsListSchema = list[BlueprintsSchema]
