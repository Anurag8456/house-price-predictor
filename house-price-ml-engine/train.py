import pandas as pd
import xgboost as xgb
import joblib
from sklearn.model_selection import train_test_split

print("1. Loading dataset...")
df = pd.read_csv('housing.csv')

# Drop missing values
df = df.dropna()

# Select feature inputs (X) and target output (y)
X = df[['sqft', 'bath', 'bhk']]
y = df['price']

print("2. Splitting dataset into training and testing sets...")
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

print("3. Training XGBoost Regressor model...")
model = xgb.XGBRegressor(objective='reg:squarederror', n_estimators=100)
model.fit(X_train, y_train)

print("4. Saving trained model to xgboost_model.pkl...")
joblib.dump(model, 'xgboost_model.pkl')

print("SUCCESS: XGBoost model trained and saved successfully!")