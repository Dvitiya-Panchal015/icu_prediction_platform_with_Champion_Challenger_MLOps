# 🏥 ICU Champion–Challenger
### AI-Based ICU Patient Deterioration Research System

An AI-based research project that explores ICU patient deterioration prediction using Machine Learning. This project implements a **Champion–Challenger approach** to compare two machine learning models: XGBoost and Random Forest.

**Developed by: Dvitiya Panchal**

---

## 🚀 Project Overview

The ICU Champion–Challenger system is designed to demonstrate how machine learning models can be trained, evaluated, compared, and integrated into a full-stack application.

The project uses synthetic ICU patient data to predict potential patient deterioration and compare the performance of two registered models.

- **Champion Model:** XGBoost
- **Challenger Model:** Random Forest

The system provides an interactive dashboard for model inference, performance evaluation, model comparison, experiment tracking, and prediction history.

## 🎯 Project Objectives

- Explore ICU patient deterioration prediction using Machine Learning.
- Train and evaluate multiple classification models.
- Implement a Champion–Challenger model architecture.
- Compare model performance using evaluation metrics.
- Integrate trained models with a FastAPI backend.
- Develop an interactive React dashboard.
- Track experiments and manage registered models using MLflow.

## ✨ Key Features

- Interactive ICU Intelligence Dashboard
- Patient parameter-based prediction
- Champion vs Challenger model comparison
- Model performance evaluation
- MLflow experiment tracking
- MLflow model registry
- Backend health monitoring
- Prediction history
- Light and Dark mode interface

## 🛠️ Technologies Used

| Category | Technologies |
|---|---|
| Programming Language | Python |
| Machine Learning | XGBoost, Random Forest |
| Backend | FastAPI |
| Frontend | React.js, TypeScript |
| Experiment Tracking | MLflow |
| Data Processing | Pandas, NumPy |
| Visualization | Matplotlib |
| Development Tools | VS Code, Git, GitHub |

## 🤖 Machine Learning Models

Two classification models are implemented and evaluated.

| Evaluation Metric | XGBoost (Champion) | Random Forest (Challenger) |
|---|---:|---:|
| Accuracy | 99.5% | 97.5% |
| Recall | 90.48% | 52.38% |
| ROC-AUC | 99.79% | 98.94% |
| AUPRC | 97.87% | 89.55% |

**Champion Model:** XGBoost

**Challenger Model:** Random Forest

XGBoost was selected as the Champion model based on its higher AUPRC and stronger overall evaluation results.

## 📊 Dataset Information

This project uses a synthetic ICU dataset containing 2,000 records and 9 columns.

### Input Features

- Patient ID
- Age
- Heart Rate
- Systolic Blood Pressure
- Respiratory Rate
- SpO2
- Temperature
- Lactate

### Target Variable

- Deterioration

The dataset is divided into training and testing sets:

- Training data: 1,600 records
- Testing data: 400 records

## 🏗️ System Architecture

The application follows a full-stack architecture:

1. Synthetic ICU dataset is used for model development.
2. Machine learning models are trained and evaluated.
3. MLflow tracks experiments and manages registered models.
4. FastAPI provides prediction endpoints.
5. React and TypeScript provide the interactive dashboard.
6. The frontend communicates with the backend to display predictions and model comparisons.

## 🖥️ Application Modules

### 1. Overview Dashboard
Displays system status, registered models, and important project information.

### 2. Patient Inference
Accepts patient parameters and generates predictions using both models.

### 3. Model Comparison
Compares Champion and Challenger predictions.

### 4. Performance Evaluation
Displays model evaluation metrics.

### 5. MLflow Tracking
Displays experiment tracking and model registry information.

### 6. Prediction History
Provides access to previously generated predictions.

## ⚙️ Installation and Setup

### Prerequisites

- Python 3.11
- Node.js and npm
- Git
- VS Code (recommended)

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

```bash
cd icu-champion-challenger
```

### 2. Backend Setup

Create and activate a Python virtual environment:

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

Install the project dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI backend using the project's configured application entry point.

### 3. MLflow Setup

Start the MLflow tracking server using your configured tracking URI and backend store.

### 4. Frontend Setup

Open a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

### 5. Access the Application

| Service | Local URL |
|---|---|
| React Frontend | http://localhost:5173 |
| FastAPI Backend | http://127.0.0.1:8000 |
| FastAPI Documentation | http://127.0.0.1:8000/docs |
| MLflow UI | http://127.0.0.1:5000 |

*Note: Start the backend, MLflow server, and frontend using the configuration and entry points in your local project.*

## 📈 Project Results

The project demonstrates the integration of machine learning models into a complete full-stack research application.

Key outcomes:

- Successful training and evaluation of two classification models.
- XGBoost selected as the Champion model.
- Random Forest registered as the Challenger model.
- MLflow experiment tracking and model registration.
- FastAPI-based prediction integration.
- Interactive React dashboard for model monitoring and comparison.

## 🔮 Future Enhancements

- Integration of real-world, appropriately authorized ICU datasets for further research.
- Additional machine learning model comparisons.
- Advanced explainable AI techniques.
- Improved model monitoring and evaluation.
- Enhanced dashboard visualizations.

## ⚠️ Disclaimer

This project uses **synthetic ICU data** and is intended strictly for educational and research purposes.

It is not clinically validated and must not be used for actual patient diagnosis, treatment, or medical decision-making.

## 👩‍💻 Developer

**Dvitiya Panchal**

M.Sc. Computer Science Student | Aspiring Data Scientist

- GitHub: [Dvitiya-Panchal015](https://github.com/Dvitiya-Panchal015)
- LinkedIn: [Connect with me](https://www.linkedin.com/in/dvitiya-panchal-a9757230a/)

---

⭐ If you find this project interesting, feel free to explore the repository and share your feedback.

**Thank you for visiting my project!**