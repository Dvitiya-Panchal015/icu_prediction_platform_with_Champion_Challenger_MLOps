
import pandas as pd

# Load dataset
df = pd.read_csv("data/synthetic/icu_synthetic_data.csv")

print("Starting Data Quality Validation...\n")

# 1. Check missing values
assert df.isnull().sum().sum() == 0, "Missing values found!"
print("1. Missing value check: PASSED")

# 2. Check duplicate records
assert df["patient_id"].is_unique, "Duplicate patient IDs found!"
print("2. Unique patient ID check: PASSED")

# 3. Check target values
assert set(df["deterioration"].unique()).issubset({0, 1}), "Invalid target values!"
print("3. Target value check: PASSED")

# 4. Check numeric ranges used in our synthetic generator
assert df["age"].between(18, 89).all()
assert df["heart_rate"].between(40, 180).all()
assert df["systolic_bp"].between(60, 220).all()
assert df["spo2"].between(70, 100).all()
print("4. Value range check: PASSED")

# 5. Check dataset dimensions
assert df.shape == (2000, 9), "Unexpected dataset dimensions!"
print("5. Dataset shape check: PASSED")

print("\nAll data quality checks passed successfully!")
