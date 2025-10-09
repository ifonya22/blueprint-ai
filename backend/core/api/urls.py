from django.http import HttpRequest
from django.urls import path
from ninja import NinjaAPI

from core.api.v1.urls import router as v1_router

from .schemas import PingResponse

api = NinjaAPI()


@api.get("/ping", response=PingResponse)
def api_ping(request: HttpRequest) -> PingResponse:
    return PingResponse(ping="pong")


api.add_router("/v1", v1_router)

urlpatterns = [
    path("", api.urls),
]
