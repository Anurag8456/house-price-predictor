"""
Generate a realistic synthetic housing price dataset.
Based on Indian real estate pricing patterns:
- Price in Lakhs
- Sqft: 300 - 8000
- BHK: 1 - 7
- Bath: 1 - 8
- Non-linear relationship: price grows faster for larger properties
- Some noise to simulate real-world variance
"""
import pandas as pd
import numpy as np

np.random.seed(42)
n = 1000

# Generate realistic property features INDEPENDENTLY
sqft = np.random.randint(300, 8001, n)
bhk = np.random.choice([1, 2, 3, 4, 5, 6, 7], n, p=[0.05, 0.15, 0.30, 0.25, 0.15, 0.07, 0.03])
bath = np.random.choice([1, 2, 3, 4, 5, 6, 7, 8], n, p=[0.05, 0.20, 0.30, 0.25, 0.12, 0.05, 0.02, 0.01])

# Realistic price model (in Lakhs):
# Price depends on sqft, bath, bhk with realistic coefficients
# Base price: ~0.08 Lakhs per sqft
base_price = sqft * 0.08

# BHK premium: larger homes command higher per-sqft rates
bhk_bonus = bhk * 8

# Bath premium: more bathrooms = higher value
bath_bonus = bath * 5

# Size premium: luxury premium for very large homes
luxury_bonus = np.where(sqft > 3000, (sqft - 3000) * 0.03, 0)

# Noise: realistic market variance (~10%)
noise = np.random.normal(1.0, 0.10, n)

price = (base_price + bhk_bonus + bath_bonus + luxury_bonus) * noise
price = np.round(np.clip(price, 15, 500), 1)  # clamp to 15-500 Lakhs

df = pd.DataFrame({
    'sqft': sqft,
    'bath': bath,
    'bhk': bhk,
    'price': price
})

# Sort by price for readability
df = df.sort_values('price').reset_index(drop=True)

df.to_csv('housing.csv', index=False)
print(f"Generated {len(df)} rows")
print(f"Columns: {list(df.columns)}")
print(f"\nStatistics:")
print(df.describe().round(2))
print(f"\nFirst 5 rows:")
print(df.head())
print(f"\nLast 5 rows:")
print(df.tail())
