from fastapi import APIRouter

from app.schemas.prediction import ReponsePredictionExemple, RequetePredictionExemple
from app.services.prediction_service import predire_exemple


routeur_prediction = APIRouter(prefix="/prediction", tags=["prediction"])


@routeur_prediction.post("/exemple", response_model=ReponsePredictionExemple)
def prediction_exemple(requete: RequetePredictionExemple) -> ReponsePredictionExemple:
    return predire_exemple(requete)
