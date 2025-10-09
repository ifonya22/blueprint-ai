from abc import ABC, abstractmethod

from django.db.models import Q

from core.api.filters import PaginationIn
from core.api.v1.blueprints.filters import BlueprintFilter
from core.apps.blueprints.entities.blueprints import Blueprint
from core.apps.blueprints.models.blueprints import Blueprint as BlueprintDTO


class IBlueprintService(ABC):
    @abstractmethod
    def get_blueprint_list(self) -> list[Blueprint]: ...

    @abstractmethod
    def get_blueprint_count(self) -> int: ...


class ORMBlueprintServiceImpl(IBlueprintService):
    def _build_blueprint_query(self, filters: BlueprintFilter) -> Q:
        query = Q()
        if filters.search is not None:
            query &= Q(user_id__icontains=filters.search)
        return query

    def get_blueprint_list(
        self,
        filters: BlueprintFilter,
        pagination_in: PaginationIn,
    ) -> list[Blueprint]:
        query = self._build_blueprint_query(filters)
        qs = BlueprintDTO.objects.filter(query)[
            pagination_in.offset : pagination_in.offset + pagination_in.limit
        ]
        return [p.to_entity() for p in qs]

    def get_blueprint_count(
        self,
        filters: BlueprintFilter,
    ) -> int:
        query = self._build_blueprint_query(filters)
        return BlueprintDTO.objects.filter(query).count()
