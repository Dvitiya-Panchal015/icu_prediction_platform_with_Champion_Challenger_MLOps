
from pydantic import BaseModel, Field


class ResearchPredictionRequest(BaseModel):
    age: int = Field(gt=0, le=120)
    heart_rate: float
    systolic_bp: float
    respiratory_rate: float
    spo2: float
    temperature: float
    lactate: float


class ResearchPredictionResponse(BaseModel):
    # Existing Champion response fields
    prediction: int
    risk_probability: float = Field(ge=0.0, le=1.0)
    model_version: str

    # Challenger response fields
    challenger_prediction: int
    challenger_probability: float = Field(ge=0.0, le=1.0)
    challenger_model_version: str

    # Additional information
    prediction_timestamp: str
    research_only: bool = True
