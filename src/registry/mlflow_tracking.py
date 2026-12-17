
import mlflow
import mlflow.sklearn
import joblib
import pandas as pd

# Set MLflow experiment
mlflow.set_experiment("ICU_Deterioration_Prediction")

# Model paths
models = {
    "Logistic Regression": "artifacts/models/logistic_regression.pkl",
    "Random Forest": "artifacts/models/random_forest.pkl",
    "XGBoost": "artifacts/models/xgboost.pkl"
}

# Load comparison report
comparison = pd.read_csv("reports/evaluation/model_comparison.csv")

# Trusted types for models created by us
trusted_types = [
    "sklearn.tree._tree.Tree",
    "xgboost.core.Booster",
    "xgboost.sklearn.XGBClassifier"
]

# Track all models
for model_name, model_path in models.items():

    model = joblib.load(model_path)

    row = comparison[comparison["Model"] == model_name].iloc[0]

    with mlflow.start_run(run_name=model_name):

        # Log parameters
        mlflow.log_param("model_name", model_name)

        # Log evaluation metrics
        mlflow.log_metric("accuracy", float(row["Accuracy"]))
        mlflow.log_metric("precision", float(row["Precision"]))
        mlflow.log_metric("recall", float(row["Recall"]))
        mlflow.log_metric("f1_score", float(row["F1_Score"]))
        mlflow.log_metric("roc_auc", float(row["ROC_AUC"]))
        mlflow.log_metric("auprc", float(row["AUPRC"]))

        # Log model
        mlflow.sklearn.log_model(
            model,
            name="model",
            skops_trusted_types=trusted_types
        )

        print(f"{model_name} tracked successfully!")

print("\nAll model experiments tracked in MLflow!")
