
import mlflow
from mlflow.tracking import MlflowClient

# Experiment and registered model name
experiment_name = "ICU_Deterioration_Prediction"
registered_model_name = "ICU_Deterioration_Champion"

# Get experiment
experiment = mlflow.get_experiment_by_name(experiment_name)

if experiment is None:
    raise ValueError("ICU experiment not found!")

# Search successful runs, sorted by AUPRC
runs = mlflow.search_runs(
    experiment_ids=[experiment.experiment_id],
    filter_string="attributes.status = 'FINISHED'",
    order_by=["metrics.auprc DESC"],
    max_results=100
)

if runs.empty or "metrics.auprc" not in runs.columns:
    raise ValueError("No completed runs with AUPRC found!")

# Select best model
best_run = runs.iloc[0]

best_run_id = best_run["run_id"]
best_auprc = best_run["metrics.auprc"]

print("CHAMPION MODEL SELECTION")
print("-----------------------")
print("Best model:", best_run["tags.mlflow.runName"])
print("Best AUPRC:", best_auprc)

# Register model
model_uri = f"runs:/{best_run_id}/model"

model_version = mlflow.register_model(
    model_uri=model_uri,
    name=registered_model_name
)

# Assign champion alias
client = MlflowClient()

client.set_registered_model_alias(
    name=registered_model_name,
    alias="champion",
    version=model_version.version
)

print("\nChampion model registered successfully!")
print("Registered model:", registered_model_name)
print("Version:", model_version.version)
print("Alias: champion")
