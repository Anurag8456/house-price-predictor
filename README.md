🏠 House Price Predictor

<p align="center">
  <strong>A full-stack house price prediction platform powered by XGBoost.</strong><br/>
  A React frontend, Spring Boot API, and dedicated FastAPI ML service working together to turn property inputs into an estimated price.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Frontend-React%2019-61DAFB?style=for-the-badge&logo=react&logoColor=111827" alt="React">
  <img src="https://img.shields.io/badge/Backend-Spring%20Boot-6DB33F?style=for-the-badge&logo=springboot&logoColor=white" alt="Spring Boot">
  <img src="https://img.shields.io/badge/ML-FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI">
  <img src="https://img.shields.io/badge/Model-XGBoost-EE4C2C?style=for-the-badge" alt="XGBoost">
  <img src="https://img.shields.io/badge/Java-17-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white" alt="Java 17">
  <img src="https://img.shields.io/badge/Python-ML%20Engine-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python">
</p>

🎯 What is this?

House Price Predictor is a three-tier application that separates presentation, business/API logic, and machine-learning inference.

A user enters:

Area in square feet

Number of bathrooms

Number of bedrooms / BHK

The request travels through the application backend to the dedicated ML engine, where a trained XGBoost regressor returns the predicted property price. The backend then exposes that result to the React application.

The ML service explicitly accepts sqft, bath, and bhk, loads the serialized XGBoost model, and serves predictions through POST /predict. citeturn771401view1turn771401view2

🧠 Architecture

┌────────────────────────────┐
│       React Frontend       │
│        Vite + UI           │
└─────────────┬──────────────┘
              │ HTTP
              ▼
┌────────────────────────────┐
│     Spring Boot API        │
│   Validation + Services    │
└─────────────┬──────────────┘
              │ WebClient
              ▼
┌────────────────────────────┐
│       FastAPI ML API       │
│     /predict endpoint      │
└─────────────┬──────────────┘
              │
              ▼
┌────────────────────────────┐
│      XGBoost Regressor     │
│    xgboost_model.pkl       │
└─────────────┬──────────────┘
              │
              ▼
        Predicted Price

The Spring Boot service uses a dedicated MlEngineClient and calls the ML engine's /predict endpoint rather than embedding model inference inside the Java application. citeturn868847view4

✨ Key Features

🤖 Machine Learning Prediction

The ML engine trains an XGBRegressor using the sqft, bath, and bhk features and saves the trained model with joblib. citeturn771401view2

🔌 Dedicated ML Microservice

Inference is isolated behind FastAPI, making the model independently deployable and replaceable. The API provides:

GET /
POST /predict

with a typed Pydantic request model for property data. citeturn771401view1

🌐 Full-Stack Integration

The repository contains separate frontend, backend, and ML-engine layers. The frontend is a Vite React application, while the Java backend is built with Spring Boot 4.1 and Java 17. citeturn771401view0turn172478view4

🗄️ Backend Data Layer

The Spring Boot backend includes JPA and PostgreSQL support, alongside WebFlux/WebMVC for API and HTTP integration. citeturn172478view4

🛠️ Tech Stack

Layer

Technology

Frontend

React 19, Vite

UI

Tailwind CSS, Framer Motion, Lucide React

Charts

Recharts

HTTP Client

Axios

Backend

Java 17, Spring Boot

Persistence

Spring Data JPA, PostgreSQL

ML API

FastAPI, Pydantic

Model

XGBoost Regressor

ML Data

Pandas, scikit-learn

Model Serialization

Joblib

HTTP Integration

Spring WebClient

The frontend dependencies include React, Axios, Tailwind CSS, Framer Motion, Lucide React, and Recharts. citeturn771401view0

📁 Project Structure

house-price-predictor/
│
├── backend/
│   ├── src/
│   │   └── main/java/com/houseprice/backend/
│   │       ├── controller/
│   │       ├── dto/
│   │       ├── model/
│   │       ├── repository/
│   │       ├── service/
│   │       └── BackendApplication.java
│   ├── Dockerfile
│   ├── pom.xml
│   └── mvnw
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
└── house-price-ml-engine/
    ├── housing.csv
    ├── main.py
    ├── train.py
    ├── requirements.txt
    └── xgboost_model.pkl

The repository currently separates the Java backend, React frontend, and Python ML engine into distinct directories. citeturn697521view0turn510376view3

⚡ Run Locally

1. Clone

git clone https://github.com/Anurag8456/house-price-predictor.git
cd house-price-predictor

2. Start the ML engine

cd house-price-ml-engine
pip install -r requirements.txt
uvicorn main:app --reload

The ML application exposes a FastAPI service and loads xgboost_model.pkl at startup. citeturn771401view1

3. Start the Spring Boot backend

cd backend
./mvnw spring-boot:run

On Windows:

mvnw.cmd spring-boot:run

Configure the ML engine URL in the backend configuration so MlEngineClient can reach the FastAPI service. The client is designed to read the URL from ml.engine.url. citeturn868847view4

4. Start the frontend

cd frontend
npm install
npm run dev

🔄 Prediction Flow

User enters property details
          ↓
React form
          ↓
Spring Boot API
          ↓
MlEngineClient
          ↓
FastAPI /predict
          ↓
XGBoost model
          ↓
Predicted price
          ↓
Spring Boot response
          ↓
React UI

🧪 Model Training

The training script:

Loads housing.csv

Removes missing rows

Uses sqft, bath, and bhk as features

Uses price as the target

Performs an 80/20 train-test split

Trains an XGBoost regressor

Serializes the model to xgboost_model.pkl

These steps are implemented directly in train.py. citeturn771401view2

🔐 Engineering Notes

A useful architectural decision in this project is separating model inference from the business API.

That gives the system:

Independent ML deployment

A language-agnostic prediction API

Cleaner separation of concerns

Easier future model replacement

Simpler testing of API and inference layers independently

📸 Screenshots

Add project screenshots here:

docs/
├── dashboard.png
├── prediction.png
└── architecture.png

🚀 Future Improvements

Add model evaluation metrics to the UI

Add richer property features

Add confidence / prediction intervals

Add model versioning

Add automated retraining

Add production deployment configuration

Add authentication and user history

Add explainable feature importance

👨‍💻 Author

Anurag Singh

GitHub

<p align="center">
  ⭐ Star the repository if you find the architecture or ML workflow useful.
</p>
