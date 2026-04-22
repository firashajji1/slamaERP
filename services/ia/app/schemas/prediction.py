from pydantic import BaseModel, Field


class RequetePredictionExemple(BaseModel):
    module: str = Field(..., description="Code du module concerné")
    donnees: dict = Field(default_factory=dict)


class ReponsePredictionExemple(BaseModel):
    module: str
    prediction: str
    score_confiance: float
    modele: str
