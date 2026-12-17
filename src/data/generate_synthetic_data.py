
import pandas as pd
import numpy as np
from pathlib import Path

# Reproducible random data
np.random.seed(42)

# Number of synthetic ICU patients
number_of_patients = 2000

# Generate patient data
data = {
    "patient_id": range(1, number_of_patients + 1),

    "age": np.random.randint(18, 90, number_of_patients),

    "heart_rate": np.random.normal(85, 15, number_of_patients).round(1),

    "systolic_bp": np.random.normal(120, 20, number_of_patients).round(1),

    "respiratory_rate": np.random.normal(18, 5, number_of_patients).round(1),

    "spo2": np.random.normal(96, 3, number_of_patients).round(1),

    "temperature": np.random.normal(37, 0.7, number_of_patients).round(1),

    "lactate": np.random.normal(1.5, 0.8, number_of_patients).round(2)
}

df = pd.DataFrame(data)

# Keep generated values within plausible demonstration ranges
df["heart_rate"] = df["heart_rate"].clip(40, 180)
df["systolic_bp"] = df["systolic_bp"].clip(60, 220)
df["respiratory_rate"] = df["respiratory_rate"].clip(6, 45)
df["spo2"] = df["spo2"].clip(70, 100)
df["temperature"] = df["temperature"].clip(34, 42)
df["lactate"] = df["lactate"].clip(0.2, 10)

# Create an artificial deterioration label for pipeline testing
risk_score = (
    (df["heart_rate"] > 110).astype(int)
    + (df["systolic_bp"] < 90).astype(int)
    + (df["respiratory_rate"] > 25).astype(int)
    + (df["spo2"] < 92).astype(int)
    + (df["lactate"] > 2.5).astype(int)
)

df["deterioration"] = (risk_score >= 2).astype(int)

# Save dataset in data/synthetic
project_root = Path(__file__).resolve().parents[2]
output_folder = project_root / "data" / "synthetic"

output_folder.mkdir(parents=True, exist_ok=True)

output_file = output_folder / "icu_synthetic_data.csv"

df.to_csv(output_file, index=False)

print("Synthetic ICU dataset created successfully!")
print("Dataset shape:", df.shape)
print("\nFirst 5 rows:")
print(df.head())

print("\nDeterioration label distribution:")
print(df["deterioration"].value_counts())
