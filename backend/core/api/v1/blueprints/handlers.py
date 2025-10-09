from django.http import HttpRequest
from ninja import Router

from core.api.v1.blueprints.schemas import BlueprintsListSchema

router = Router(tags=["Blueprints"])


@router.get("", response=BlueprintsListSchema)
def get_blueprint_list(request: HttpRequest) -> BlueprintsListSchema:
    return []
