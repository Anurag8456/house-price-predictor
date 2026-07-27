from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import joblib
import pandas as pd

# Initialize FastAPI application
app = FastAPI(title="House Price Prediction ML Engine")

# Load trained XGBoost model from file
try:
    model = joblib.load('xgboost_model.pkl')
    print("XGBoost model loaded successfully into FastAPI service.")
except Exception as e:
    print(f"Error loading model: {e}")

# Define expected incoming JSON request payload structure
class PropertyData(BaseModel):
    sqft: float
    bath: int
    bhk: int

# Health check root endpoint
@app.get("/")
def read_root():
    return {"status": "ML Engine API is running"}

# Main prediction endpoint
@app.post("/predict")
def predict_price(data: PropertyData):
    try:
        # Convert incoming JSON payload into a DataFrame for XGBoost
        input_data = pd.DataFrame([data.model_dump()])
        
        # Make prediction
        prediction = model.predict(input_data)
        
        # Return numerical result
        return {
            "status": "success",
            "predicted_price": float(prediction[0])
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))