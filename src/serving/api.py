
import mlflow
import mlflow.sklearn
import pandas as pd

from datetime import datetime, timezone
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from mlflow.tracking import MlflowClient

from src.serving.schemas import (
    ResearchPredictionRequest,
    ResearchPredictionResponse
)

# MLflow configuration
MLFLOW_TRACKING_URI = "http://127.0.0.1:5000"
mlflow.set_tracking_uri(MLFLOW_TRACKING_URI)

# Registered model names and aliases
CHAMPION_NAME = "ICU_Deterioration_Champion"
CHAMPION_ALIAS = "champion"

CHALLENGER_NAME = "ICU_Deterioration_Challenger"
CHALLENGER_ALIAS = "challenger"

EXPERIMENT_NAME = "ICU_Deterioration_Prediction"

# Load both registered models
champion_model = mlflow.sklearn.load_model(
    f"models:/{CHAMPION_NAME}@{CHAMPION_ALIAS}"
)

challenger_model = mlflow.sklearn.load_model(
    f"models:/{CHALLENGER_NAME}@{CHALLENGER_ALIAS}"
)

# Create FastAPI application
app = FastAPI(
    title="ICU Champion-Challenger Research API",
    version="2.0.0"
)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# General API health check
@app.get("/health")
def health():
    return {
        "status": "ok",
        "champion": CHAMPION_NAME,
        "champion_alias": CHAMPION_ALIAS,
        "challenger": CHALLENGER_NAME,
        "challenger_alias": CHALLENGER_ALIAS
    }


# MLflow connection health check
@app.get("/health/mlflow")
def mlflow_health():

    try:
        client = MlflowClient(
            tracking_uri=MLFLOW_TRACKING_URI
        )

        experiment = client.get_experiment_by_name(
            EXPERIMENT_NAME
        )

        if experiment is None:
            raise HTTPException(
                status_code=404,
                detail="MLflow experiment not found."
            )

        runs = client.search_runs(
            experiment_ids=[experiment.experiment_id],
            max_results=1000
        )

        return {
            "status": "connected",
            "tracking_uri": MLFLOW_TRACKING_URI,
            "experiment_name": EXPERIMENT_NAME,
            "experiment_id": experiment.experiment_id,
            "run_count": len(runs),
            "champion_model": CHAMPION_NAME,
            "challenger_model": CHALLENGER_NAME
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=503,
            detail=f"MLflow connection failed: {str(e)}"
        )


# Champion-Challenger prediction endpoint
@app.post(
    "/api/v1/predictions",
    response_model=ResearchPredictionResponse
)
def predict(payload: ResearchPredictionRequest):

    try:
        # Convert input into DataFrame
        input_data = pd.DataFrame([payload.model_dump()])

        # Champion prediction
        champion_prediction = int(
            champion_model.predict(input_data)[0]
        )

        champion_probability = float(
            champion_model.predict_proba(input_data)[0][1]
        )

        # Challenger prediction
        challenger_prediction = int(
            challenger_model.predict(input_data)[0]
        )

        challenger_probability = float(
            challenger_model.predict_proba(input_data)[0][1]
        )

        # Timestamp
        timestamp = datetime.now(
            timezone.utc
        ).isoformat()

        return ResearchPredictionResponse(
            prediction=champion_prediction,
            risk_probability=champion_probability,
            model_version=CHAMPION_ALIAS,

            challenger_prediction=challenger_prediction,
            challenger_probability=challenger_probability,
            challenger_model_version=CHALLENGER_ALIAS,

            prediction_timestamp=timestamp,
            research_only=True
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
