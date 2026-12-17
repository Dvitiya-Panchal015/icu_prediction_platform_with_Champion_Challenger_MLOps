
import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline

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

# Create machine learning pipeline
model = Pipeline([
    ("scaler", StandardScaler()),
    ("classifier", LogisticRegression(
        class_weight="balanced",
        max_iter=1000,
        random_state=42
    ))
])

# Train model
model.fit(X_train, y_train)

# Make predictions
y_pred = model.predict(X_test)

# Save trained model
import os
os.makedirs("artifacts/models", exist_ok=True)

joblib.dump(model, "artifacts/models/logistic_regression.pkl")

print("Logistic Regression model trained successfully!")
print("Model saved in artifacts/models/logistic_regression.pkl")
print("\nTraining data:", X_train.shape)
print("Testing data:", X_test.shape)
