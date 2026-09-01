from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from pathlib import Path
import joblib
import pandas as pd
import os
import sys

# Initialize FastAPI application
app = FastAPI(title="House Price Prediction ML Engine")

# Load trained XGBoost model and metadata from file
import xgboost as xgb

model = None
metadata = None

# Try native XGBoost JSON format first (cross-version safe), fall back to pickle
model_json_path = Path("xgboost_model.json")
model_pkl_path = Path("xgboost_model.pkl")
metadata_path = Path("model_metadata.pkl")

try:
    if model_json_path.exists():
        model = xgb.XGBRegressor()
        model.load_model(str(model_json_path))
        print(f"XGBoost model loaded from {model_json_path} (native format).")
    elif model_pkl_path.exists():
        model = joblib.load(model_pkl_path)
        print(f"XGBoost model loaded from {model_pkl_path} (pickle format).")
    else:
        print(f"FATAL: No model file found. Available: {list(Path('.').iterdir())}")
        sys.exit(1)
except Exception as e:
    print(f"FATAL: Failed to load model: {e}")
    sys.exit(1)

if metadata_path.exists():
    try:
        metadata = joblib.load(metadata_path)
        print(f"Model metadata loaded: R2={metadata.get('r2_score', 'N/A')}")
    except Exception as e:
        print(f"Warning: Could not load metadata: {e}")
else:
    print("No model_metadata.pkl found -- metrics will not be returned.")

# Define expected incoming JSON request payload structure
class PropertyData(BaseModel):
    sqft: float
    bath: int
    bhk: int

# Health check root endpoint
@app.get("/")
def read_root():
    return {
        "status": "ML Engine API is running",
        "model_loaded": model is not None,
        "metrics": metadata if metadata else None
    }

# Main prediction endpoint
@app.post("/predict")
def predict_price(data: PropertyData):
    try:
        if model is None:
            raise HTTPException(status_code=503, detail="Model not loaded")

        # Engineer the same features used during training
        input_dict = data.model_dump()
        input_dict['sqft_per_bhk'] = input_dict['sqft'] / input_dict['bhk']
        input_dict['bath_per_bhk'] = input_dict['bath'] / input_dict['bhk']
        input_dict['total_rooms'] = input_dict['bath'] + input_dict['bhk']

        # Convert to DataFrame in the same column order as training
        feature_cols = ['sqft', 'bath', 'bhk', 'sqft_per_bhk', 'bath_per_bhk', 'total_rooms']
        input_data = pd.DataFrame([input_dict])[feature_cols]

        # Make prediction
        prediction = model.predict(input_data)

        # Build response with model metrics
        response = {
            "status": "success",
            "predicted_price": float(prediction[0])
        }
        if metadata:
            response["model_metrics"] = {
                "r2_score": metadata.get("r2_score"),
                "mae": metadata.get("mae"),
                "rmse": float(metadata.get("rmse")) if metadata.get("rmse") is not None else None,
                "mape": float(metadata.get("mape")) if metadata.get("mape") is not None else None,
            }
        return response
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
