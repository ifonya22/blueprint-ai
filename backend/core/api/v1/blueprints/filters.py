from ninja import Schema


class BlueprintFilter(Schema):
    search: str | None = None
