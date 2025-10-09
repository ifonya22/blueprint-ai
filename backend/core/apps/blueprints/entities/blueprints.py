from dataclasses import dataclass
from datetime import datetime


@dataclass
class Blueprint:
    id: int
    user_id: int
    polygon: dict
    created_at: datetime
    updated_at: datetime
