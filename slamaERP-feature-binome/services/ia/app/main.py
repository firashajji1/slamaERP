from fastapi import FastAPI

from app.routes.prediction import routeur_prediction
from app.routes.sante import routeur_sante


app = FastAPI(
    title="slamaERP IA",
    version="0.1.0",
    description="Service IA FastAPI pour le socle ERP",
)

app.include_router(routeur_sante)
app.include_router(routeur_prediction)
