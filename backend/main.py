from datetime import datetime, timezone
import io
import json
import os
from typing import Any, Dict, List, Literal, Optional

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import joblib
import numpy as np
import pandas as pd
from pydantic import BaseModel, Field
from sklearn.cluster import AgglomerativeClustering, DBSCAN, KMeans
from sklearn.compose import ColumnTransformer
from sklearn.decomposition import PCA
from sklearn.metrics import (
    calinski_harabasz_score,
    davies_bouldin_score,
    silhouette_score,
)
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

app = FastAPI(title="Customer Segmentation & Analytics API", version="3.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
BUNDLE_PATH = os.path.join(BASE_DIR, "customer_segmentation_bundle.joblib")
DATASET_PATH = os.path.join(BASE_DIR, "Mall_Customers.csv")
HISTORY_PATH = os.path.join(BASE_DIR, "history_records.json")

AVAILABLE_FEATURES = [
    "Gender",
    "Age",
    "Annual Income (k$)",
    "Spending Score (1-100)",
    "Income_per_Age",
    "Spending_Income_Ratio",
    "Age_Group",
    "Income_Tier",
    "Spending_Tier",
]

NUMERIC_FEATURES = [
    "Age",
    "Annual Income (k$)",
    "Spending Score (1-100)",
    "Income_per_Age",
    "Spending_Income_Ratio",
]

CATEGORICAL_FEATURES = [
    "Gender",
    "Age_Group",
    "Income_Tier",
    "Spending_Tier",
]

FEATURE_DESCRIPTIONS = {
    "Gender": "Customer gender (Male / Female)",
    "Age": "Customer age in years",
    "Annual Income (k$)": "Annual income in thousands of dollars",
    "Spending Score (1-100)": "Behavioral spending index score (1 to 100)",
    "Income_per_Age": "Engineered ratio: Annual Income (k$) / Age",
    "Spending_Income_Ratio": "Engineered ratio: Spending Score / Annual Income (k$)",
    "Age_Group": "Binned age cohort (Young, Prime, Mid-Age, Senior)",
    "Income_Tier": "Income bracket (Low Income, Mid Income, High Income)",
    "Spending_Tier": "Spending bracket (Low, Moderate, High Spender)",
}

REFERENCE_ROWS: List[Dict[str, Any]] = [
    {"CustomerID": 1, "Gender": "Male", "Age": 19, "Annual Income (k$)": 15, "Spending Score (1-100)": 39},
    {"CustomerID": 2, "Gender": "Male", "Age": 21, "Annual Income (k$)": 15, "Spending Score (1-100)": 81},
    {"CustomerID": 3, "Gender": "Female", "Age": 20, "Annual Income (k$)": 16, "Spending Score (1-100)": 6},
    {"CustomerID": 4, "Gender": "Female", "Age": 23, "Annual Income (k$)": 16, "Spending Score (1-100)": 77},
    {"CustomerID": 5, "Gender": "Female", "Age": 31, "Annual Income (k$)": 17, "Spending Score (1-100)": 40},
    {"CustomerID": 6, "Gender": "Female", "Age": 22, "Annual Income (k$)": 17, "Spending Score (1-100)": 76},
    {"CustomerID": 7, "Gender": "Male", "Age": 35, "Annual Income (k$)": 18, "Spending Score (1-100)": 6},
    {"CustomerID": 8, "Gender": "Female", "Age": 23, "Annual Income (k$)": 18, "Spending Score (1-100)": 94},
    {"CustomerID": 9, "Gender": "Male", "Age": 64, "Annual Income (k$)": 19, "Spending Score (1-100)": 3},
    {"CustomerID": 10, "Gender": "Female", "Age": 30, "Annual Income (k$)": 19, "Spending Score (1-100)": 72},
    {"CustomerID": 11, "Gender": "Male", "Age": 34, "Annual Income (k$)": 78, "Spending Score (1-100)": 88},
    {"CustomerID": 12, "Gender": "Female", "Age": 32, "Annual Income (k$)": 87, "Spending Score (1-100)": 86},
    {"CustomerID": 13, "Gender": "Male", "Age": 46, "Annual Income (k$)": 98, "Spending Score (1-100)": 15},
    {"CustomerID": 14, "Gender": "Female", "Age": 43, "Annual Income (k$)": 102, "Spending Score (1-100)": 17},
    {"CustomerID": 15, "Gender": "Male", "Age": 54, "Annual Income (k$)": 63, "Spending Score (1-100)": 46},
    {"CustomerID": 16, "Gender": "Female", "Age": 49, "Annual Income (k$)": 54, "Spending Score (1-100)": 51},
    {"CustomerID": 17, "Gender": "Female", "Age": 29, "Annual Income (k$)": 79, "Spending Score (1-100)": 83},
    {"CustomerID": 18, "Gender": "Male", "Age": 59, "Annual Income (k$)": 93, "Spending Score (1-100)": 14},
    {"CustomerID": 19, "Gender": "Female", "Age": 24, "Annual Income (k$)": 24, "Spending Score (1-100)": 73},
    {"CustomerID": 20, "Gender": "Male", "Age": 48, "Annual Income (k$)": 77, "Spending Score (1-100)": 12},
]

bundle_raw: Any = None
saved_pipelines: Dict[str, Any] = {}
bundle_error: Optional[str] = None
ref_df: pd.DataFrame = pd.DataFrame()
history_cache: List[Dict[str, Any]] = []


def enrich_features(df: pd.DataFrame) -> pd.DataFrame:
    out = df.copy()
    if "Annual Income (k$)" in out.columns and "Age" in out.columns:
        age_s = pd.to_numeric(out["Age"], errors="coerce").replace(0, np.nan)
        inc_s = pd.to_numeric(out["Annual Income (k$)"], errors="coerce")
        out["Income_per_Age"] = (inc_s / age_s).round(2).fillna(0.0)

    if "Spending Score (1-100)" in out.columns and "Annual Income (k$)" in out.columns:
        inc_s = pd.to_numeric(out["Annual Income (k$)"], errors="coerce").replace(0, np.nan)
        sp_s = pd.to_numeric(out["Spending Score (1-100)"], errors="coerce")
        out["Spending_Income_Ratio"] = (sp_s / inc_s).round(2).fillna(0.0)

    if "Age" in out.columns:
        age_vals = pd.to_numeric(out["Age"], errors="coerce")
        out["Age_Group"] = pd.cut(
            age_vals,
            bins=[-1, 25, 40, 55, 150],
            labels=["Young (18-25)", "Prime (26-40)", "Mid-Age (41-55)", "Senior (56+)"],
        ).astype(str)

    if "Annual Income (k$)" in out.columns:
        inc_vals = pd.to_numeric(out["Annual Income (k$)"], errors="coerce")
        out["Income_Tier"] = pd.cut(
            inc_vals,
            bins=[-1, 40, 80, 10000],
            labels=["Low Income", "Mid Income", "High Income"],
        ).astype(str)

    if "Spending Score (1-100)" in out.columns:
        sp_vals = pd.to_numeric(out["Spending Score (1-100)"], errors="coerce")
        out["Spending_Tier"] = pd.cut(
            sp_vals,
            bins=[-1, 39, 69, 200],
            labels=["Low Spender", "Moderate Spender", "High Spender"],
        ).astype(str)

    return out


def build_preprocessor(cols: List[str]) -> ColumnTransformer:
    num_cols = [c for c in cols if c in NUMERIC_FEATURES]
    cat_cols = [c for c in cols if c in CATEGORICAL_FEATURES]
    transformers = []
    if num_cols:
        transformers.append(("num", StandardScaler(), num_cols))
    if cat_cols:
        transformers.append(
            (
                "cat",
                OneHotEncoder(drop="first", handle_unknown="ignore", sparse_output=False),
                cat_cols,
            )
        )
    return ColumnTransformer(transformers=transformers)


def load_history_disk() -> List[Dict[str, Any]]:
    if os.path.exists(HISTORY_PATH):
        try:
            with open(HISTORY_PATH, "r", encoding="utf-8") as f:
                data = json.load(f)
                if isinstance(data, list):
                    return data
        except Exception:
            return []
    return []


def save_history_disk(items: List[Dict[str, Any]]) -> None:
    try:
        with open(HISTORY_PATH, "w", encoding="utf-8") as f:
            json.dump(items[:100], f, indent=2)
    except Exception:
        pass


def append_history_record(record: Dict[str, Any]) -> Dict[str, Any]:
    global history_cache
    entry = {
        "id": f"run_{int(datetime.now(timezone.utc).timestamp() * 1000)}",
        "timestamp": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC"),
        **record,
    }
    history_cache = [entry, *history_cache][:100]
    save_history_disk(history_cache)
    return entry


@app.on_event("startup")
def on_startup() -> None:
    global bundle_raw, saved_pipelines, ref_df, history_cache, bundle_error

    bundle_error = None
    if os.path.exists(BUNDLE_PATH):
        try:
            loaded = joblib.load(BUNDLE_PATH)
        except Exception as exc:
            loaded = None
            bundle_error = f"Saved model bundle could not be loaded ({type(exc).__name__}: {exc}). It was saved with scikit-learn 1.6.1; install scikit-learn==1.6.1."
        bundle_raw = loaded
        if isinstance(loaded, dict) and isinstance(loaded.get("pipelines"), dict):
            saved_pipelines = loaded["pipelines"]
        elif hasattr(loaded, "predict"):
            saved_pipelines = {"default": loaded}

    if os.path.exists(DATASET_PATH):
        ref_df = enrich_features(pd.read_csv(DATASET_PATH))
    else:
        ref_df = enrich_features(pd.DataFrame(REFERENCE_ROWS))

    history_cache = load_history_disk()


class AssessRequest(BaseModel):
    customer: Dict[str, Any]
    selected_features: Optional[List[str]] = None
    n_clusters: int = Field(default=5, ge=2, le=10)


class BatchAnalyzeRequest(BaseModel):
    selected_features: List[str]
    rows: Optional[List[Dict[str, Any]]] = None
    strict_columns: bool = True
    n_clusters: int = Field(default=5, ge=2, le=10)
    dbscan_eps: float = Field(default=0.65, gt=0.0, le=100.0)
    dbscan_min_samples: int = Field(default=4, ge=1)
    algorithm: Optional[Literal["KMeans", "DBSCAN", "Agglomerative"]] = None


@app.get("/health")
def health() -> Dict[str, Any]:
    return {
        "status": "ok",
        "bundle_loaded": bool(saved_pipelines),
        "bundle_file_exists": os.path.exists(BUNDLE_PATH),
        "saved_pipeline_keys": list(saved_pipelines.keys()),
        "dataset_rows": int(len(ref_df)),
        "dataset_file_exists": os.path.exists(DATASET_PATH),
    }


@app.get("/dashboard-summary")
def dashboard_summary() -> Dict[str, Any]:
    df = ref_df if not ref_df.empty else enrich_features(pd.DataFrame(REFERENCE_ROWS))
    cluster_cols = [c for c in ["Annual Income (k$)", "Spending Score (1-100)"] if c in df.columns]
    segment_breakdown: List[Dict[str, Any]] = []

    if len(cluster_cols) == 2 and len(df) >= 5:
        X = StandardScaler().fit_transform(df[cluster_cols].dropna())
        km = KMeans(n_clusters=5, init="k-means++", random_state=42)
        labels = km.fit_predict(X)
        temp = df.loc[df[cluster_cols].dropna().index].copy()
        temp["Cluster"] = labels
        counts = temp["Cluster"].value_counts().sort_index()
        means = temp.groupby("Cluster")[cluster_cols].mean().round(1)
        for cid, cnt in counts.items():
            segment_breakdown.append(
                {
                    "cluster": int(cid),
                    "label": f"Cluster {int(cid)}",
                    "count": int(cnt),
                    "avg_income": float(means.loc[cid, "Annual Income (k$)"]),
                    "avg_spending": float(means.loc[cid, "Spending Score (1-100)"]),
                }
            )

    income_tiers = (
        df["Income_Tier"].value_counts().to_dict() if "Income_Tier" in df.columns else {}
    )
    spending_tiers = (
        df["Spending_Tier"].value_counts().to_dict() if "Spending_Tier" in df.columns else {}
    )

    return {
        "total_customers": int(len(df)),
        "total_columns": int(len(df.columns)),
        "available_features": AVAILABLE_FEATURES,
        "algorithms": [
            {
                "name": "KMeans",
                "type": "Partitioning / Centroid",
                "supports_predict": True,
                "description": "Partitions scaled customer features into k clusters minimizing within-cluster variance.",
            },
            {
                "name": "DBSCAN",
                "type": "Density-Based",
                "supports_predict": False,
                "description": "Groups dense regions and flags sparse points as noise (-1) without assuming spherical clusters.",
            },
            {
                "name": "Agglomerative",
                "type": "Hierarchical (Ward)",
                "supports_predict": False,
                "description": "Bottom-up hierarchical clustering using Ward linkage on standardized features.",
            },
        ],
        "identified_segments": len(segment_breakdown) if segment_breakdown else 5,
        "segment_breakdown": segment_breakdown,
        "income_tier_counts": income_tiers,
        "spending_tier_counts": spending_tiers,
        "bundle_loaded": bool(saved_pipelines),
        "saved_pipelines": list(saved_pipelines.keys()),
        "recent_activity": history_cache[:6],
    }


@app.get("/metadata")
def metadata() -> Dict[str, Any]:
    avail = (
        bundle_raw.get("available_features", AVAILABLE_FEATURES)
        if isinstance(bundle_raw, dict)
        else AVAILABLE_FEATURES
    )
    return {
        "available_features": avail,
        "feature_descriptions": FEATURE_DESCRIPTIONS,
        "numeric_features": NUMERIC_FEATURES,
        "categorical_features": CATEGORICAL_FEATURES,
        "presets": [
            {
                "name": "VIP High-Value Customer",
                "customer": {"Gender": "Female", "Age": 32, "Annual Income (k$)": 88, "Spending Score (1-100)": 85},
            },
            {
                "name": "Careful High-Income",
                "customer": {"Gender": "Male", "Age": 45, "Annual Income (k$)": 92, "Spending Score (1-100)": 18},
            },
            {
                "name": "Young Impulse Shopper",
                "customer": {"Gender": "Female", "Age": 22, "Annual Income (k$)": 18, "Spending Score (1-100)": 82},
            },
            {
                "name": "Steady Mid-Market Shopper",
                "customer": {"Gender": "Male", "Age": 50, "Annual Income (k$)": 55, "Spending Score (1-100)": 50},
            },
        ],
    }


@app.post("/assess-customer")
def assess_customer(req: AssessRequest) -> Dict[str, Any]:
    age = req.customer.get("Age")
    income = req.customer.get("Annual Income (k$)")
    spending = req.customer.get("Spending Score (1-100)")

    if age is None or income is None or spending is None:
        raise HTTPException(status_code=400, detail="Age, Annual Income (k$), and Spending Score (1-100) are required.")

    try:
        age_num = float(age)
        inc_num = float(income)
        sp_num = float(spending)
    except (TypeError, ValueError):
        raise HTTPException(status_code=400, detail="Age, Annual Income (k$), and Spending Score (1-100) must be valid numbers.")

    if not (1 <= age_num <= 120):
        raise HTTPException(status_code=400, detail="Age must be between 1 and 120.")
    if not (0 <= inc_num <= 1000):
        raise HTTPException(status_code=400, detail="Annual Income (k$) must be between 0 and 1000.")
    if not (0 <= sp_num <= 100):
        raise HTTPException(status_code=400, detail="Spending Score (1-100) must be between 0 and 100.")

    enriched = enrich_features(pd.DataFrame([{**req.customer, "Age": age_num, "Annual Income (k$)": inc_num, "Spending Score (1-100)": sp_num}]))
    profile_row = {k: (v.item() if hasattr(v, "item") else v) for k, v in enriched.iloc[0].to_dict().items()}

    features = req.selected_features or [
        "Annual Income (k$)",
        "Spending Score (1-100)",
        "Spending_Income_Ratio",
    ]
    missing = [c for c in features if c not in enriched.columns]
    if missing:
        raise HTTPException(status_code=400, detail=f"Missing required feature columns: {missing}")

    key = "|".join(features)
    if bundle_error:
        raise HTTPException(status_code=503, detail=bundle_error)
    pipe = saved_pipelines.get(key) or (saved_pipelines.get("default") if len(saved_pipelines) == 1 else None)
    if pipe is None or not hasattr(pipe, "predict"):
        raise HTTPException(status_code=400, detail=f"No trained model exists for features {features}. Trained combinations: {[k.split('|') for k in saved_pipelines]}")
    try:
        pred = int(pipe.predict(enriched[features])[0])
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Saved model failed to predict: {exc}")
    source_label = f"saved_joblib_model ({key})"

    if inc_num >= 70 and sp_num >= 65:
        segment_name = "High-Income High-Spenders (VIP Targets)"
        characteristics = "High annual income paired with high spending score; strong lifetime value potential."
        recommendations = "Prioritize VIP loyalty perks, early access launches, and personalized high-ticket offers."
    elif inc_num >= 70 and sp_num < 40:
        segment_name = "High-Income Careful Spenders"
        characteristics = "Strong purchasing capacity but selective or conservative spending behavior."
        recommendations = "Use value-driven bundles, transparent ROI/quality highlights, and targeted promotions."
    elif inc_num < 45 and sp_num >= 65:
        segment_name = "Value-Driven High-Engagement Shoppers"
        characteristics = "Lower income bracket with high spending propensity and ratio."
        recommendations = "Focus on seasonal deals, installment/reward points, and budget-friendly promotions."
    else:
        segment_name = "Core / Balanced Mainstream Customers"
        characteristics = "Moderate income and spending levels aligned with mainstream store averages."
        recommendations = "Maintain consistent engagement with repeat-purchase incentives and cross-category nudges."

    record = append_history_record(
        {
            "type": "assessment",
            "algorithm": "KMeans (.joblib)",
            "customer_count": 1,
            "summary": f"Cluster {pred} • {segment_name} (Income {inc_num}k$, Spend {sp_num})",
            "payload": {
                "predicted_cluster": pred,
                "segment_name": segment_name,
                "characteristics": characteristics,
                "recommendations": recommendations,
                "source": source_label,
                "features_used": features,
                "profile": profile_row,
            },
        }
    )

    return {
        "id": record["id"],
        "predicted_cluster": pred,
        "segment_name": segment_name,
        "characteristics": characteristics,
        "recommendations": recommendations,
        "source": source_label,
        "features_used": features,
        "profile": profile_row,
    }


@app.post("/validate-csv")
async def validate_csv(
    file: UploadFile = File(...),
    selected_features_json: str = Form(...),
) -> Dict[str, Any]:
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only .csv files are supported.")

    try:
        selected_cols: List[str] = json.loads(selected_features_json)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid selected_features_json payload.")

    if not selected_cols:
        raise HTTPException(status_code=400, detail="Select at least one feature column first.")

    content = await file.read()
    if not content.strip():
        raise HTTPException(status_code=400, detail="Uploaded CSV file is empty.")

    try:
        df = pd.read_csv(io.BytesIO(content))
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Unable to parse CSV file: {exc}")

    if df.empty:
        raise HTTPException(status_code=400, detail="CSV contains no data rows.")

    if len(set(df.columns)) != len(df.columns):
        raise HTTPException(status_code=400, detail="CSV contains duplicate column headers.")

    missing = [c for c in selected_cols if c not in df.columns]
    extra = [c for c in df.columns if c not in selected_cols]
    if missing or extra:
        raise HTTPException(
            status_code=400,
            detail=f"CSV must match ONLY selected columns {selected_cols}. Missing: {missing}, Extra: {extra}",
        )

    valid_df = df[selected_cols].dropna().reset_index(drop=True)
    invalid_count = int(len(df) - len(valid_df))

    if len(valid_df) < 4:
        raise HTTPException(
            status_code=400,
            detail=f"At least 4 complete rows are required for clustering (found {len(valid_df)}).",
        )

    return {
        "valid": True,
        "filename": file.filename,
        "total_rows": int(len(df)),
        "valid_rows": int(len(valid_df)),
        "invalid_rows": invalid_count,
        "columns": selected_cols,
        "preview": valid_df.head(10).to_dict(orient="records"),
        "rows": valid_df.to_dict(orient="records"),
    }


@app.post("/batch-analyze")
def batch_analyze(req: BatchAnalyzeRequest) -> Dict[str, Any]:
    if not req.selected_features:
        raise HTTPException(status_code=400, detail="selected_features cannot be empty.")

    if req.rows is not None and len(req.rows) > 0:
        raw_df = pd.DataFrame(req.rows)
        if req.strict_columns:
            actual_cols = list(raw_df.columns)
            missing_s = [c for c in req.selected_features if c not in actual_cols]
            extra_s = [c for c in actual_cols if c not in req.selected_features]
            if missing_s or extra_s:
                raise HTTPException(
                    status_code=400,
                    detail=f"Strict column check failed. Expected ONLY {req.selected_features}. Missing: {missing_s}, Extra: {extra_s}",
                )
        work_df = raw_df[req.selected_features].reset_index(drop=True)
        bad = work_df.isna().any(axis=1)
        if bad.any():
            raise HTTPException(status_code=400, detail=f"Missing values in rows {[int(i) + 1 for i in np.where(bad)[0][:10]]}. Fix the CSV; rows are never dropped silently.")
        num = [c for c in req.selected_features if c in NUMERIC_FEATURES]
        if num:
            vals = work_df[num].apply(pd.to_numeric, errors="coerce")
            if vals.isna().any().any() or not np.isfinite(vals.to_numpy(dtype=float)).all():
                raise HTTPException(status_code=400, detail=f"Non-numeric or infinite values in numeric columns {num}.")
            work_df[num] = vals
    else:
        base = ref_df if not ref_df.empty else enrich_features(pd.DataFrame(REFERENCE_ROWS))
        missing = [c for c in req.selected_features if c not in base.columns]
        if missing:
            raise HTTPException(status_code=400, detail=f"Missing columns: {missing}")
        work_df = base[req.selected_features].dropna().reset_index(drop=True)

    if len(work_df) < 4:
        raise HTTPException(status_code=400, detail="At least 4 rows are required to run clustering.")

    X_scaled = build_preprocessor(req.selected_features).fit_transform(work_df)
    if X_scaled.shape[0] < 4 or X_scaled.shape[1] == 0:
        raise HTTPException(status_code=400, detail="Insufficient scaled features to run clustering.")

    coords_2d = (
        PCA(n_components=min(2, X_scaled.shape[1]), random_state=42).fit_transform(X_scaled)
    )
    if coords_2d.shape[1] == 1:
        coords_2d = np.column_stack([coords_2d[:, 0], np.zeros(len(coords_2d))])

    if req.n_clusters >= len(work_df):
        raise HTTPException(status_code=400, detail=f"K={req.n_clusters} requires more than {len(work_df)} records.")
    if req.dbscan_min_samples > len(work_df):
        raise HTTPException(status_code=400, detail=f"min_samples ({req.dbscan_min_samples}) exceeds record count ({len(work_df)}).")
    k_eff = req.n_clusters
    max_k = min(10, len(work_df) - 1)
    k_curve = []
    if req.algorithm in (None, "KMeans", "Agglomerative"):
        for k_step in range(2, max_k + 1):
            if req.algorithm == "Agglomerative":
                lbl_probe, wcss = AgglomerativeClustering(n_clusters=k_step, linkage="ward").fit_predict(X_scaled), None
            else:
                km_probe = KMeans(n_clusters=k_step, init="k-means++", n_init=10, random_state=42)
                lbl_probe = km_probe.fit_predict(X_scaled)
                wcss = round(float(km_probe.inertia_), 2)
            sil_val = float(silhouette_score(X_scaled, lbl_probe)) if 2 <= len(set(lbl_probe)) < len(lbl_probe) else None
            k_curve.append({"k": k_step, "wcss": wcss, "silhouette": None if sil_val is None else round(sil_val, 4)})

    models = {
        "KMeans": KMeans(n_clusters=k_eff, init="k-means++", n_init=10, max_iter=300, random_state=42),
        "DBSCAN": DBSCAN(eps=req.dbscan_eps, min_samples=req.dbscan_min_samples, metric="euclidean", algorithm="auto"),
        "Agglomerative": AgglomerativeClustering(n_clusters=k_eff, linkage="ward"),
    }
    if req.algorithm:
        models = {req.algorithm: models[req.algorithm]}
    PARAM_KEYS = {"KMeans": ["n_clusters", "init", "n_init", "max_iter", "random_state"], "DBSCAN": ["eps", "min_samples", "metric", "algorithm"], "Agglomerative": ["n_clusters", "linkage"]}

    model_cards = []
    analytics_by_model: Dict[str, Any] = {}

    for name, est in models.items():
        labels = est.fit_predict(X_scaled)
        int_labels = [int(x) for x in labels]
        unique_labels = sorted(set(int_labels))
        n_clusters_found = len([c for c in unique_labels if c != -1])
        noise_count = int(sum(1 for c in int_labels if c == -1))
        noise_pct = round((noise_count / len(int_labels)) * 100, 1)

        if name == "DBSCAN":
            non_noise_mask = np.array([c != -1 for c in int_labels])
            sub_X = X_scaled[non_noise_mask]
            sub_lbl = np.array(int_labels)[non_noise_mask]
            if len(set(sub_lbl)) >= 2 and len(set(sub_lbl)) < len(sub_lbl):
                sil = round(float(silhouette_score(sub_X, sub_lbl)), 4)
                db = round(float(davies_bouldin_score(sub_X, sub_lbl)), 4)
                ch = round(float(calinski_harabasz_score(sub_X, sub_lbl)), 2)
                metric_note = "Computed on non-noise clustered points (excluding -1)."
            else:
                sil, db, ch = None, None, None
                metric_note = "Fewer than 2 density clusters formed; Silhouette/DB/CH are undefined."
        else:
            if len(set(int_labels)) >= 2 and len(set(int_labels)) < len(int_labels):
                sil = round(float(silhouette_score(X_scaled, int_labels)), 4)
                db = round(float(davies_bouldin_score(X_scaled, int_labels)), 4)
                ch = round(float(calinski_harabasz_score(X_scaled, int_labels)), 2)
                metric_note = "Computed across all clustered samples."
            else:
                sil, db, ch = None, None, None
                metric_note = "Insufficient cluster diversity for cluster validity indices."

        model_cards.append(
            {
                "model": name,
                "clusters_found": n_clusters_found,
                "noise_points": noise_count,
                "noise_percentage": noise_pct,
                "silhouette_score": sil,
                "davies_bouldin": db,
                "calinski_harabasz": ch,
                "metric_note": metric_note,
            }
        )

        tagged = work_df.copy()
        tagged["Assigned_Cluster"] = int_labels
        tagged["Segment_Label"] = tagged["Assigned_Cluster"].apply(
            lambda c: "Noise / Outlier (-1)" if c == -1 else f"Segment Cluster {c}"
        )

        dist = [
            {
                "cluster": int(c),
                "label": "Noise (-1)" if int(c) == -1 else f"Cluster {int(c)}",
                "count": int(sum(1 for x in int_labels if x == int(c))),
            }
            for c in unique_labels
        ]

        means_df = tagged.groupby("Assigned_Cluster").mean(numeric_only=True).round(2).reset_index()
        cluster_profiles = []
        for rec in means_df.to_dict(orient="records"):
            cid = int(rec["Assigned_Cluster"])
            rec["Assigned_Cluster"] = cid
            rec["customers_count"] = int(sum(1 for x in int_labels if x == cid))
            cluster_profiles.append(rec)

        scatter = []
        for idx, cid in enumerate(int_labels):
            pt: Dict[str, Any] = {
                "row": idx + 1,
                "x": round(float(coords_2d[idx, 0]), 3),
                "y": round(float(coords_2d[idx, 1]), 3),
                "cluster": cid,
            }
            for col in req.selected_features:
                val = work_df.loc[idx, col]
                pt[col] = val.item() if hasattr(val, "item") else val
            scatter.append(pt)

        assignments = []
        for idx, r_dict in enumerate(tagged.to_dict(orient="records")):
            row_out = {"Customer": f"Customer {idx + 1}"}
            for k_col, v_col in r_dict.items():
                row_out[k_col] = v_col.item() if hasattr(v_col, "item") else v_col
            assignments.append(row_out)

        analytics_by_model[name] = {
            "model": name,
            "params": {k: est.get_params()[k] for k in PARAM_KEYS[name]},
            "centroids_scaled": est.cluster_centers_.round(4).tolist() if name == "KMeans" else None,
            "metrics": {
                "clusters_found": n_clusters_found,
                "noise_points": noise_count,
                "noise_percentage": noise_pct,
                "silhouette_score": sil,
                "davies_bouldin": db,
                "calinski_harabasz": ch,
                "metric_note": metric_note,
            },
            "cluster_distribution": dist,
            "cluster_profiles": cluster_profiles,
            "scatter_points": scatter,
            "customer_assignments": assignments,
        }

    saved_analytics = {}
    for m_name, m_data in analytics_by_model.items():
        saved_analytics[m_name] = {
            "params": m_data["params"],
            "metrics": m_data["metrics"],
            "cluster_distribution": m_data["cluster_distribution"],
            "cluster_profiles": m_data["cluster_profiles"],
        }

    append_history_record(
        {
            "type": "batch",
            "algorithm": req.algorithm or "KMeans, DBSCAN & Agglomerative",
            "customer_count": int(len(work_df)),
            "summary": f"{len(work_df)} rows scored across {len(req.selected_features)} columns",
            "payload": {
                "rows_analyzed": int(len(work_df)),
                "selected_features": req.selected_features,
                "k_curve": k_curve,
                "models": model_cards,
                "analytics_by_model": saved_analytics,
            },
        }
    )

    return {
        "rows_analyzed": int(len(work_df)),
        "features_used": req.selected_features,
        "k_curve": k_curve,
        "models": model_cards,
        "analytics_by_model": analytics_by_model,
    }


@app.get("/history")
def list_history() -> Dict[str, Any]:
    return {"items": history_cache}


@app.delete("/history")
def clear_history() -> Dict[str, Any]:
    global history_cache
    history_cache = []
    save_history_disk([])
    return {"cleared": True, "items": []}