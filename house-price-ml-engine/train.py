import pandas as pd
import xgboost as xgb
import joblib
import numpy as np
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

print("=" * 60)
print("  HOUSE PRICE PREDICTION — MODEL TRAINING")
print("=" * 60)

# ── 1. Load dataset ──
print("\n1. Loading dataset...")
df = pd.read_csv('housing.csv')
print(f"   Dataset shape: {df.shape[0]} rows x {df.shape[1]} columns")
print(f"   Columns: {list(df.columns)}")
print(f"   Price range: Rs.{df['price'].min():.1f} - Rs.{df['price'].max():.1f} Lakhs")

# Drop missing values
df = df.dropna()
print(f"   After dropping NaN: {df.shape[0]} rows")

# ── 2. Feature Engineering ──
print("\n2. Engineering features...")
df['sqft_per_bhk'] = df['sqft'] / df['bhk']
df['bath_per_bhk'] = df['bath'] / df['bhk']
df['total_rooms'] = df['bath'] + df['bhk']

# Select feature inputs (X) and target output (y)
feature_cols = ['sqft', 'bath', 'bhk', 'sqft_per_bhk', 'bath_per_bhk', 'total_rooms']
X = df[feature_cols]
y = df['price']
print(f"   Features used: {feature_cols}")

# ── 3. Train/Test Split ──
print("\n3. Splitting dataset (80/20)...")
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
print(f"   Training: {X_train.shape[0]} samples")
print(f"   Testing:  {X_test.shape[0]} samples")

# ── 4. Train XGBoost with tuned hyperparameters ──
print("\n4. Training XGBoost Regressor...")
model = xgb.XGBRegressor(
    objective='reg:squarederror',
    n_estimators=200,
    max_depth=6,
    learning_rate=0.1,
    subsample=0.8,
    colsample_bytree=0.8,
    min_child_weight=3,
    reg_alpha=0.1,
    reg_lambda=1.0,
    random_state=42
)
model.fit(X_train, y_train)

# ── 5. Evaluate on test set ──
print("\n5. Evaluating model on test set...")
y_pred = model.predict(X_test)

r2 = r2_score(y_test, y_pred)
mae = mean_absolute_error(y_test, y_pred)
rmse = np.sqrt(mean_squared_error(y_test, y_pred))
mape = np.mean(np.abs((y_test - y_pred) / y_test)) * 100

print(f"   R2 Score:  {r2:.4f}")
print(f"   MAE:       Rs.{mae:.2f} Lakhs")
print(f"   RMSE:      Rs.{rmse:.2f} Lakhs")
print(f"   MAPE:      {mape:.2f}%")

# ── 6. Cross-validation ──
print("\n6. Running 5-fold cross-validation...")
cv_scores = cross_val_score(model, X, y, cv=5, scoring='r2')
print(f"   CV R2 scores: {[f'{s:.4f}' for s in cv_scores]}")
print(f"   Mean CV R2:   {cv_scores.mean():.4f} +/- {cv_scores.std():.4f}")

# ── 7. Feature Importance ──
print("\n7. Feature Importance:")
importance = model.feature_importances_
for feat, imp in sorted(zip(feature_cols, importance), key=lambda x: -x[1]):
    bar = "#" * int(imp * 50)
    print(f"   {feat:20s} {imp:.4f} {bar}")

# ── 8. Save model ──
print("\n8. Saving model to xgboost_model.pkl...")
joblib.dump(model, 'xgboost_model.pkl')

# Save metadata for the API to return
metadata = {
    "r2_score": round(r2, 4),
    "mae": round(mae, 2),
    "rmse": round(rmse, 2),
    "mape": round(mape, 2),
    "cv_r2_mean": round(cv_scores.mean(), 4),
    "cv_r2_std": round(cv_scores.std(), 4),
    "features": feature_cols,
    "n_training_samples": len(X_train),
}
joblib.dump(metadata, 'model_metadata.pkl')

print("\n" + "=" * 60)
print("  SUCCESS: Model trained and saved!")
print(f"  R2: {r2:.4f} | MAE: Rs.{mae:.2f}L | RMSE: Rs.{rmse:.2f}L")
print("=" * 60)