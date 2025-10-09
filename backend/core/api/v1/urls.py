from ninja import Router

from core.api.v1.blueprints.handlers import router as blueprints_router

router = Router(tags=["v1"])
router.add_router("/blueprints", blueprints_router)
