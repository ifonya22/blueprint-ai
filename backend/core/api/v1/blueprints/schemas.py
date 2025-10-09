from datetime import datetime

from pydantic import BaseModel


class BlueprintsSchema(BaseModel):
    user_id: int
    polygon: dict
    created_at: datetime
    updated_at: datetime | None = None


BlueprintsListSchema = list[BlueprintsSchema]
