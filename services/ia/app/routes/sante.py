from fastapi import APIRouter


routeur_sante = APIRouter(tags=["sante"])


@routeur_sante.get("/sante")
def sante() -> dict[str, str]:
    return {"etat": "ok", "service": "ia"}
