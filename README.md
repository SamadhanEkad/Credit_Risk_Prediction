<div align="center">

# 🔍 RiskLens

### Predict the chance a loan will default

Enter the applicant and loan details in three short steps.
A trained machine learning model returns the default probability in seconds, with a clear **Low risk / High risk** label.

<br>

[![Live Demo](https://img.shields.io/badge/🚀%20Live%20Demo-Open%20the%20App-1F2FB8?style=for-the-badge)](https://credit-risk-prediction-1-xw6h.onrender.com)
[![API Docs](https://img.shields.io/badge/📘%20API%20Docs-Swagger%20UI-009688?style=for-the-badge)](https://credit-risk-prediction-1-xw6h.onrender.com/docs)

![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![XGBoost](https://img.shields.io/badge/XGBoost-EB6F1B?logo=xgboost&logoColor=white)
![scikit-learn](https://img.shields.io/badge/scikit--learn-F7931E?logo=scikitlearn&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![Render](https://img.shields.io/badge/Deployed%20on-Render-46E3B7?logo=render&logoColor=black)

</div>

<!-- Add a screenshot: save it as screenshot.png in the repo, then uncomment the next line -->
<!-- <p align="center"><img src="screenshot.png" alt="RiskLens app" width="900"></p> -->

---

## 🌐 Live application

| | Link |
|---|---|
| **🖥️ App (frontend + API)** | https://credit-risk-prediction-1-xw6h.onrender.com/ |
| **📘 API documentation** | https://credit-risk-prediction-1-xw6h.onrender.com/docs |
| **❤️ Health check** | https://credit-risk-prediction-1-xw6h.onrender.com/health |

> ⏳ **First visit may be slow.** The app runs on a free server that sleeps when idle, so the first prediction can take 30 to 50 seconds. After that it is fast.



---

## 🛠️ Technology stack

| Layer | Tools |
|---|---|
| 🤖 **Machine learning** | Python, pandas, scikit-learn (preprocessing pipeline with imputing and one-hot encoding), XGBoost classifier, joblib |
| ⚙️ **Backend** | FastAPI, Pydantic (input validation), Uvicorn |
| 🎨 **Frontend** | HTML5, CSS3, vanilla JavaScript (no frameworks) |
| ☁️ **Deployment** | Render (one web service serves both the API and the frontend) |
| 🔧 **Tools** | Git, GitHub, VS Code, Jupyter Notebook |

---

## ✨ What makes it special

| | |
|---|---|
| 🎯 **Real predictions** | Every result comes from the trained model. Nothing is hardcoded. |
| 🖥️ **One-screen design** | A three-step form with a live summary on the side. No scrolling on a normal screen. |
| 🧮 **Live loan-to-income** | The loan vs income ratio is calculated for you as you type, so one field less to fill in. |
| 🔬 **Analysis animation** | A short step-by-step "analysing" screen plays before the result appears. |
| 📊 **Easy to read** | Animated ring gauge, a decision cut-off marker, and a **Low risk / High risk** badge. |
| ✅ **Safe inputs** | Checked in the browser and again on the server. |

---

## 🧩 How it works

```mermaid
flowchart LR
    A["🧑 You fill the form"] --> B["🖥️ Frontend<br/>HTML · CSS · JS"]
    B -- "POST /predict (JSON)" --> C["⚙️ FastAPI backend"]
    C --> D["🤖 scikit-learn pipeline<br/>+ XGBoost model"]
    D --> E["📈 Default probability"]
    E --> F["⚖️ Compare with saved threshold"]
    F --> B
    B --> G["🎉 Ring gauge and risk label"]
```

1. You fill in the three steps and press **Check risk**.
2. The page sends your answers as JSON to the `/predict` endpoint.
3. FastAPI validates the data and passes it to the model.
4. The model returns a default probability.
5. The API compares it with the saved decision threshold (`best_threshold.pkl`) and returns **High Risk** if the probability is at or above it, otherwise **Low Risk**.

---

## 📥 Model inputs

| Field | Accepted values |
|---|---|
| `person_age` | whole number, 18 or more |
| `person_income` | yearly income in dollars |
| `person_home_ownership` | RENT, OWN, MORTGAGE, OTHER |
| `person_emp_length` | years employed |
| `loan_intent` | PERSONAL, EDUCATION, MEDICAL, VENTURE, HOMEIMPROVEMENT, DEBTCONSOLIDATION |
| `loan_grade` | A, B, C, D, E, F, G |
| `loan_amnt` | loan amount in dollars |
| `loan_int_rate` | interest rate in percent |
| `loan_percent_income` | loan amount divided by yearly income (the app calculates this for you) |
| `cb_person_default_on_file` | Y or N |
| `cb_person_cred_hist_length` | credit history length in years |

**Try the API yourself:**

```bash
curl -X POST "https://YOUR-APP-NAME.onrender.com/predict" \
  -H "Content-Type: application/json" \
  -d '{
    "person_age": 29, "person_income": 90000,
    "person_home_ownership": "MORTGAGE", "person_emp_length": 10,
    "loan_intent": "HOMEIMPROVEMENT", "loan_grade": "A",
    "loan_amnt": 5000, "loan_int_rate": 7.0, "loan_percent_income": 0.06,
    "cb_person_default_on_file": "N", "cb_person_cred_hist_length": 15
  }'
```

**Response:**

```json
{
  "default_probablity": 0.013,
  "default_prediction": 0,
  "threshold": 0.5,
  "Result": "Low Risk"
}
```

> The key is spelled `default_probablity` in the API. The frontend reads this exact spelling.

---

## 📁 Project structure

```
Credit_Risk_Prediction/
├── main.py                   # FastAPI backend, /predict endpoint, serves the frontend
├── credit_risk_model.pkl     # Trained model pipeline
├── best_threshold.pkl        # Decision threshold for High Risk
├── Credit_Risk_Prediction.ipynb  # Data analysis and model training
├── requirements.txt          # Python packages for deployment
├── render.yaml               # Render deployment settings
└── static/
    ├── index.html            # Page structure
    ├── style.css             # Styling and layout
    └── script.js             # Form steps, API calls, animations and result ring
```

---

## 🚀 Run it on your computer

**1. Clone and install**

```bash
git clone https://github.com/SamadhanEkad/Credit_Risk_Prediction.git
cd Credit_Risk_Prediction
python -m pip install -r requirements.txt
```

**2. Start the app**

```bash
python -m uvicorn main:app --reload
```

**3. Open it**

- App: http://127.0.0.1:8000
- API docs: http://127.0.0.1:8000/docs

The frontend and API share one address, so no extra settings are needed. In `static/script.js` the value `API_URL` stays as an empty string.

> Use the same library versions the model was trained with (scikit-learn, XGBoost, pandas, numpy), or you may see an `InconsistentVersionWarning` or a `ModuleNotFoundError`. The pinned versions are in `requirements.txt`.

---

## ☁️ Deploy on Render

1. Push the project to GitHub.
2. In Render, create a **Web Service** from the repo.
3. Use these settings:
   - **Build command:** `pip install -r requirements.txt`
   - **Start command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - **Health check path:** `/health`
   - **Environment variable:** `PYTHON_VERSION` set to the Python version you trained with, for example `3.12.8`

---

## 🔒 Privacy

- No accounts, no login and no database.
- Your answers are sent to the prediction API only to calculate the result.
- Nothing is saved in cookies or local storage, and answers are not stored.

---

## 🗺️ Roadmap

- [x] Train the model and build the FastAPI backend
- [x] Build a three-step UI with analysis animation and result ring
- [x] Deploy the app on Render
- [ ] Show which inputs push the risk up or down for each applicant
- [ ] Compare "what if" scenarios, such as a smaller loan
- [ ] Add more languages

---

## ⚠️ Disclaimer

This is an educational project. The result is a statistical estimate from a trained model. It is **not** a credit decision and must not be used on its own to approve or reject a real loan.

---

<div align="center">

Built with ❤️ by **[Samadhan Ekad](https://github.com/SamadhanEkad)**

If you like this project, give it a ⭐

</div>
