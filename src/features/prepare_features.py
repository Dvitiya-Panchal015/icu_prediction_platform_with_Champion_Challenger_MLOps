
import pandas as pd

# Load synthetic ICU dataset
df = pd.read_csv("data/synthetic/icu_synthetic_data.csv")

# Select input features
X = df.drop(columns=["patient_id", "deterioration"])

# Select target variable
y = df["deterioration"]

print("Feature preparation completed!")

print("\nFeatures shape:", X.shape)
print("Target shape:", y.shape)

print("\nFeature columns:")
print(X.columns.tolist())

print("\nTarget distribution:")
print(y.value_counts())
