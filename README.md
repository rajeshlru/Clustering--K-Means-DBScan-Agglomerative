# Dynamic Customer Segmentation
### Customer Segmentation using K-Means, Agglomerative Clustering & DBSCAN

An interactive machine learning application that segments customers based on demographic information, annual income, spending behavior, and engineered features. The project implements and compares three unsupervised clustering algorithms — **K-Means, Agglomerative Clustering, and DBSCAN** — to identify meaningful customer groups and support data-driven business decisions.

## 🚀 Live Application

- **Frontend:** [Customer Segmentation App](https://clusteringk-means-db-scan-agglomera.vercel.app/)
- **Backend API Health:** [Check API Status](https://clustering-k-means-dbscan-agglomerative.onrender.com/health)

## 📌 Project Overview

Customer segmentation is an important technique in data analytics and business intelligence. It helps businesses understand customer behavior by grouping customers with similar characteristics.

This project uses the Mall Customers dataset and applies multiple clustering algorithms to discover customer segments based on:

- Gender
- Age
- Annual Income
- Spending Score
- Engineered behavioral and demographic features

The application supports customer assessment, batch scoring, clustering algorithm comparison, and scoring history.

## ✨ Key Features

- **Customer Assessment:** Predict the cluster of an individual customer using the trained clustering pipeline.
- **Batch Scoring:** Upload customer data through a CSV file and perform clustering for multiple records.
- **Feature Selection:** Select raw and engineered features for customer segmentation.
- **Multiple Clustering Algorithms:** Explore K-Means, Agglomerative Clustering, and DBSCAN.
- **Cluster Comparison:** Visualize and compare the clustering results of all three algorithms.
- **Scoring History:** View previously processed customer predictions.
- **Interactive Dashboard:** Explore customer segmentation insights through a dedicated interface.
- **CSV Template:** Generate a sample CSV template based on selected features.

## 🧠 Machine Learning Workflow

### 1. Dataset

The project uses the **Mall Customers Dataset**, containing customer demographic and spending information.

Original features:

| Feature | Description |
|---|---|
| Gender | Customer gender |
| Age | Customer age |
| Annual Income (k$) | Annual income in thousands of dollars |
| Spending Score (1-100) | Spending behavior score |

### 2. Feature Engineering

Five additional features are derived from the original dataset to capture customer characteristics more effectively.

| Engineered Feature | Description |
|---|---|
| Income_per_Age | Annual Income / Age |
| Spending_Income_Ratio | Spending Score / Annual Income |
| Age_Group | Young, Prime, Mid-Age, Senior |
| Income_Tier | Low Income, Mid Income, High Income |
| Spending_Tier | Low Spender, Moderate Spender, High Spender |

### 3. Exploratory Data Analysis

Exploratory Data Analysis is performed to understand customer distributions and relationships.

- Income per Age distribution
- Spending-to-Income Ratio distribution
- Spending Tier counts
- Income Tier breakdown
- Annual Income vs Spending Score analysis

### 4. Data Preprocessing

A feature-based preprocessing pipeline is implemented.

- **StandardScaler:** Scales numerical features.
- **OneHotEncoder:** Encodes categorical features.
- **ColumnTransformer:** Applies the appropriate transformations to selected columns.

The preprocessing pipeline supports combinations of raw and engineered features.

### 5. Finding the Optimal Number of Clusters

The following methods are used to evaluate different cluster counts:

- Elbow Method (WCSS)
- Silhouette Score

K-Means is evaluated for cluster counts ranging from 2 to 10.

### 6. Clustering Algorithms

Three unsupervised learning algorithms are implemented and compared.

| Algorithm | Purpose |
|---|---|
| K-Means | Groups customers around cluster centroids |
| Agglomerative Clustering | Builds hierarchical customer groups |
| DBSCAN | Identifies density-based clusters and noise points |

### 7. Model Evaluation

The clustering algorithms are evaluated using:

| Metric | Purpose |
|---|---|
| Silhouette Score | Measures cluster separation and cohesion |
| Davies-Bouldin Index | Evaluates similarity between clusters |
| Calinski-Harabasz Index | Measures cluster separation relative to within-cluster dispersion |
| Noise Points | Identifies records classified as noise by DBSCAN |

Cluster summaries and visual comparisons are also generated to understand the resulting customer groups.

### 8. Model Saving and Inference

The trained preprocessing and K-Means pipelines are saved using Joblib.

The project prepares pipelines for commonly selected feature combinations and bundles them with feature metadata.

The saved bundle is used for loading the trained pipeline and predicting customer cluster assignments on new records.

## 🖥️ Application Screenshots

### Landing Page

![Landing Page](Landing.png)

### Overview Dashboard

![Overview](Overview.png)

### Customer Assessment

![Assesment](Assesment.png)

### Batch Scoring

![Batch Scoring](Batch%20Scoring.png)

### Clustering Algorithm Comparison

![Three Algorithm Comparison](Batch%20Scoring-3%20Algos.png)

### K-Means Clustering

![KMeans](Batch%20Scoring-KMeans.png)

### Agglomerative Clustering

![Agglomerative](Batch%20Scoring-Agglomerative.png)

### DBSCAN Clustering

![DBSCAN](Batch%20Scoring-DBScan.png)

### Scoring History

![HIstory](HIstory.png)

### How It Works

![How It Works](How-It-Works.png)

## Backend API Health

**Live API:** https://clustering-k-means-dbscan-agglomerative.onrender.com/health

![Backend API Health](API%20Health.png)

## ⚙️ Technologies Used

### Machine Learning & Data Science
- Python
- NumPy
- Pandas
- Matplotlib
- Seaborn
- Scikit-learn
- Joblib

### Frontend
- React
- Vite
- Tailwind CSS
- Lucide React

### Backend & Deployment
- FastAPI
- Render
- Vercel

## 📂 Project Structure

```text
Clustering--K-Means-DBScan-Agglomerative/
│
├── backend/
│   ├── Mall_Customers.csv
│   ├── customer_segmentation_bundle.joblib
│   ├── main.py
│   ├── render.yaml
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── README.md
│   ├── eslint.config.js
│   ├── index.html
│   ├── package-lock.json
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
│
├── .gitignore
├── API Health.png
├── Assesment.png
├── Batch Scoring-3 Algos.png
├── Batch Scoring-Agglomerative.png
├── Batch Scoring-DBScan.png
├── Batch Scoring-KMeans.png
├── Batch Scoring.png
├── Hlstory.png
├── How-It-Works.png
├── Landing.png
├── Overview.png
└── README.md
```

## 🎯 Project Objectives

- Understand customer purchasing and spending patterns.
- Apply feature engineering to improve customer representation.
- Implement multiple unsupervised clustering algorithms.
- Compare clustering performance using evaluation metrics.
- Build a reusable preprocessing and prediction pipeline.
- Deploy an interactive customer segmentation application.

## 🔮 Future Improvements

- Explore additional clustering algorithms.
- Improve cluster interpretation and customer profiling.
- Experiment with different feature combinations.
- Add more advanced customer analytics and visualizations.

## 👨‍💻 Author

**ELLURU RAJESH**

B.Tech – Computer Science and Engineering (Data Science)

[GitHub](https://github.com/rajeshlru)

---

⭐ If you find this project interesting, consider giving the repository a star!
