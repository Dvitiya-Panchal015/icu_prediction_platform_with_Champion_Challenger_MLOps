
import pandas as pd

# Load synthetic ICU dataset
df = pd.read_csv("data/synthetic/icu_synthetic_data.csv")

# Dataset information
print("Dataset Information:")
print(df.info())

# Check missing values
print("\nMissing Values:")
print(df.isnull().sum())

# Statistical summary
print("\nStatistical Summary:")
print(df.describe())

# Check duplicate rows
print("\nDuplicate Rows:", df.duplicated().sum())

# Check label distribution
print("\nDeterioration Distribution:")
print(df["deterioration"].value_counts())
