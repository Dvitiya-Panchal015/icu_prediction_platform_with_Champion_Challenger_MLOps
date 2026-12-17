
import os
import joblib
import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    average_precision_score
)

# Load dataset
df = pd.read_csv("data/synthetic/icu_synthetic_data.csv")

# Separate features and target
X = df.drop(columns=["patient_id", "deterioration"])
y = df["deterioration"]

# Same test split for all models
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

# Saved models
models = {
    "Logistic Regression": "artifacts/models/logistic_regression.pkl",
    "Random Forest": "artifacts/models/random_forest.pkl",
    "XGBoost": "artifacts/models/xgboost.pkl"
}

results = []

# Evaluate each model
for model_name, model_path in models.items():

    model = joblib.load(model_path)

    y_pred = model.predict(X_test)
    y_prob = model.predict_proba(X_test)[:, 1]

    results.append({
        "Model": model_name,
        "Accuracy": accuracy_score(y_test, y_pred),
        "Precision": precision_score(y_test, y_pred, zero_division=0),
        "Recall": recall_score(y_test, y_pred, zero_division=0),
        "F1_Score": f1_score(y_test, y_pred, zero_division=0),
        "ROC_AUC": roc_auc_score(y_test, y_prob),
        "AUPRC": average_precision_score(y_test, y_prob)
    })

# Create comparison table
comparison = pd.DataFrame(results)

# Sort by AUPRC
comparison = comparison.sort_values(
    by="AUPRC",
    ascending=False
)

# Save report
os.makedirs("reports/evaluation", exist_ok=True)

comparison.to_csv(
    "reports/evaluation/model_comparison.csv",
    index=False
)

print("\nCHAMPION-CHALLENGER MODEL COMPARISON")
print("------------------------------------")

print(comparison.round(4).to_string(index=False))

print("\nTop experimental model by AUPRC:")
print(comparison.iloc[0]["Model"])

print("\nComparison report saved successfully!")
print("Location: reports/evaluation/model_comparison.csv")
