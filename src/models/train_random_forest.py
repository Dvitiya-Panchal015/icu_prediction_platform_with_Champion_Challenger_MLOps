
import pandas as pd
import joblib
import os

from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier

# Load dataset
df = pd.read_csv("data/synthetic/icu_synthetic_data.csv")

# Separate features and target
X = df.drop(columns=["patient_id", "deterioration"])
y = df["deterioration"]

# Train-test split (same split as Logistic Regression)
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

# Create Random Forest model
model = RandomForestClassifier(
    n_estimators=300,
    max_depth=8,
    min_samples_leaf=3,
    class_weight="balanced_subsample",
    random_state=42,
    n_jobs=-1
)

# Train model
model.fit(X_train, y_train)

# Save model
os.makedirs("artifacts/models", exist_ok=True)

joblib.dump(
    model,
    "artifacts/models/random_forest.pkl"
)

print("Random Forest model trained successfully!")
print("Model saved in artifacts/models/random_forest.pkl")

print("\nTraining data:", X_train.shape)
print("Testing data:", X_test.shape)
