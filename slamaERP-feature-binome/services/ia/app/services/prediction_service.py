from app.schemas.prediction import ReponsePredictionExemple, RequetePredictionExemple


def predire_exemple(requete: RequetePredictionExemple) -> ReponsePredictionExemple:
    score = 0.87 if requete.donnees else 0.51
    etiquette = "surveillance_requise" if score > 0.8 else "analyse_standard"
    return ReponsePredictionExemple(
        module=requete.module,
        prediction=etiquette,
        score_confiance=score,
        modele="prediction-exemple-v1",
    )
