
import pandas as pd
import joblib
import os

from sklearn.model_selection import train_test_split
from xgboost import XGBClassifier

# Load dataset
df = pd.read_csv("data/synthetic/icu_synthetic_data.csv")

# Separate features and target
X = df.drop(columns=["patient_id", "deterioration"])
y = df["deterioration"]

# Train-test split
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

# Calculate class imbalance ratio
scale_weight = (y_train == 0).sum() / (y_train == 1).sum()

# Create XGBoost model
model = XGBClassifier(
    n_estimators=300,
    max_depth=3,
    learning_rate=0.05,
    scale_pos_weight=scale_weight,
    eval_metric="logloss",
    random_state=42
)

# Train model
model.fit(X_train, y_train)

# Save model
os.makedirs("artifacts/models", exist_ok=True)

joblib.dump(
    model,
    "artifacts/models/xgboost.pkl"
)

print("XGBoost model trained successfully!")
print("Model saved in artifacts/models/xgboost.pkl")

print("\nTraining data:", X_train.shape)
print("Testing data:", X_test.shape)
print("Scale positive weight:", round(scale_weight, 2))
