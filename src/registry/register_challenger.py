
import mlflow
from mlflow.tracking import MlflowClient

experiment_name = "ICU_Deterioration_Prediction"
registered_model_name = "ICU_Deterioration_Challenger"

# Connect to the existing MLflow server
mlflow.set_tracking_uri("http://127.0.0.1:5000")

# Find the ICU experiment
experiment = mlflow.get_experiment_by_name(experiment_name)

if experiment is None:
    raise ValueError("ICU experiment not found!")

# Find the Random Forest run
runs = mlflow.search_runs(
    experiment_ids=[experiment.experiment_id],
    filter_string="tags.mlflow.runName = 'Random Forest' AND attributes.status = 'FINISHED'",
    order_by=["metrics.auprc DESC"],
    max_results=10
)

if runs.empty:
    raise ValueError("Random Forest run not found!")

# Select the best Random Forest run
best_run = runs.iloc[0]
best_run_id = best_run["run_id"]

print("CHALLENGER MODEL SELECTION")
print("-------------------------")
print("Model: Random Forest")
print("AUPRC:", best_run["metrics.auprc"])

# Register Challenger separately
model_uri = f"runs:/{best_run_id}/model"

model_version = mlflow.register_model(
    model_uri=model_uri,
    name=registered_model_name
)

# Assign challenger alias
client = MlflowClient()

client.set_registered_model_alias(
    name=registered_model_name,
    alias="challenger",
    version=model_version.version
)

print("\nChallenger registered successfully!")
print("Registered model:", registered_model_name)
print("Version:", model_version.version)
print("Alias: challenger")
