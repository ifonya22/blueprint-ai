from django.http import HttpRequest
from ninja import Query, Router

from core.api.filters import PaginationIn, PaginationOut
from core.api.schemas import ApiResponse, ListPaginatedResponse
from core.api.v1.blueprints.filters import BlueprintFilter
from core.api.v1.blueprints.schemas import BlueprintsSchema
from core.apps.blueprints.services.blueprints import IBlueprintService, ORMBlueprintServiceImpl

router = Router(tags=["Blueprints"])


@router.get("", response=ApiResponse[ListPaginatedResponse[BlueprintsSchema]])
def get_blueprint_list(
    request: HttpRequest,
    filters: Query[BlueprintFilter],
    pagination_in: Query[PaginationIn],
) -> ApiResponse[ListPaginatedResponse[BlueprintsSchema]]:
    service: IBlueprintService = ORMBlueprintServiceImpl()
    blueprint_list = service.get_blueprint_list(filters=filters, pagination_in=pagination_in)
    blueprint_count = service.get_blueprint_count(filters=filters)
    items = [BlueprintsSchema.from_entity(obj) for obj in blueprint_list]
    pagination_out = PaginationOut(
        offset=pagination_in.offset,
        limit=pagination_in.limit,
        total=blueprint_count,
    )

    return ApiResponse(
        data=ListPaginatedResponse(
            items=items,
            pagination=pagination_out,
        )
    )
