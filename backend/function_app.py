import io
import json
import os
import time

import azure.functions as func
import pandas as pd
from azure.storage.blob import BlobServiceClient


app = func.FunctionApp(http_auth_level=func.AuthLevel.ANONYMOUS)


@app.route(route="nutrition-insights", methods=["GET"])
def nutrition_insights(req: func.HttpRequest) -> func.HttpResponse:
    start_time = time.perf_counter()

    try:
        connection_string = os.getenv("AZURE_STORAGE_CONNECTION_STRING")
        container_name = os.getenv("DIETS_CONTAINER_NAME", "diets-data")
        blob_name = os.getenv("DIETS_BLOB_NAME", "All_Diets.csv")

        if not connection_string:
            return func.HttpResponse(
                json.dumps({
                    "error": "AZURE_STORAGE_CONNECTION_STRING is not configured."
                }),
                status_code=500,
                mimetype="application/json",
            )

        blob_service = BlobServiceClient.from_connection_string(
            connection_string
        )

        blob_client = blob_service.get_blob_client(
            container=container_name,
            blob=blob_name,
        )

        csv_data = blob_client.download_blob().readall()

        df = pd.read_csv(io.BytesIO(csv_data))

        required_columns = [
            "Diet_type",
            "Protein(g)",
            "Carbs(g)",
            "Fat(g)",
        ]

        df = df.dropna(subset=required_columns)

        averages = (
            df.groupby("Diet_type")[
                ["Protein(g)", "Carbs(g)", "Fat(g)"]
            ]
            .mean()
            .round(2)
        )

        recipe_counts = df.groupby("Diet_type").size()

        nutrition_data = []

        for diet, row in averages.iterrows():
            nutrition_data.append({
                "diet": str(diet),
                "protein": float(row["Protein(g)"]),
                "carbs": float(row["Carbs(g)"]),
                "fat": float(row["Fat(g)"]),
                "recipes": int(recipe_counts[diet]),
            })

        correlation = df[
            ["Protein(g)", "Carbs(g)", "Fat(g)"]
        ].corr()

        correlations = {
            "protein": {
                "protein": 1.0,
                "carbs": round(
                    float(correlation.loc["Protein(g)", "Carbs(g)"]),
                    2,
                ),
                "fat": round(
                    float(correlation.loc["Protein(g)", "Fat(g)"]),
                    2,
                ),
            },
            "carbs": {
                "protein": round(
                    float(correlation.loc["Carbs(g)", "Protein(g)"]),
                    2,
                ),
                "carbs": 1.0,
                "fat": round(
                    float(correlation.loc["Carbs(g)", "Fat(g)"]),
                    2,
                ),
            },
            "fat": {
                "protein": round(
                    float(correlation.loc["Fat(g)", "Protein(g)"]),
                    2,
                ),
                "carbs": round(
                    float(correlation.loc["Fat(g)", "Carbs(g)"]),
                    2,
                ),
                "fat": 1.0,
            },
        }

        execution_time_ms = round(
            (time.perf_counter() - start_time) * 1000,
            2,
        )

        response = {
            "data": nutrition_data,
            "correlations": correlations,
            "metadata": {
                "recordsAnalyzed": int(len(df)),
                "executionTimeMs": execution_time_ms,
                "source": "Azure Blob Storage",
                "container": container_name,
                "blob": blob_name,
            },
        }

        return func.HttpResponse(
            json.dumps(response),
            status_code=200,
            mimetype="application/json",
            headers={
                "Access-Control-Allow-Origin": "*"
            },
        )

    except Exception as error:
        return func.HttpResponse(
            json.dumps({
                "error": str(error)
            }),
            status_code=500,
            mimetype="application/json",
            headers={
                "Access-Control-Allow-Origin": "*"
            },
        )

@app.route(route="recipes", methods=["GET"])
def get_recipes(req: func.HttpRequest) -> func.HttpResponse:
    try:
        connection_string = os.getenv("AZURE_STORAGE_CONNECTION_STRING")
        container_name = os.getenv("DIETS_CONTAINER_NAME", "diets-data")
        blob_name = os.getenv("DIETS_BLOB_NAME", "All_Diets.csv")

        if not connection_string:
            return func.HttpResponse(
                json.dumps({
                    "error": "AZURE_STORAGE_CONNECTION_STRING is not configured."
                }),
                status_code=500,
                mimetype="application/json",
            )

        # Read query parameters
        diet = (req.params.get("diet") or "").strip()
        search = (req.params.get("search") or "").strip()

        try:
            page = int(req.params.get("page") or 1)
            page_size = int(req.params.get("pageSize") or 10)
        except ValueError:
            return func.HttpResponse(
                json.dumps({
                    "error": "page and pageSize must be valid numbers."
                }),
                status_code=400,
                mimetype="application/json",
            )

        if page < 1:
            page = 1

        if page_size < 1:
            page_size = 10

        # Prevent extremely large API responses
        page_size = min(page_size, 50)

        blob_service = BlobServiceClient.from_connection_string(
            connection_string
        )

        blob_client = blob_service.get_blob_client(
            container=container_name,
            blob=blob_name,
        )

        csv_data = blob_client.download_blob().readall()
        df = pd.read_csv(io.BytesIO(csv_data))

        required_columns = [
            "Diet_type",
            "Recipe_name",
        ]

        missing_columns = [
            column
            for column in required_columns
            if column not in df.columns
        ]

        if missing_columns:
            return func.HttpResponse(
                json.dumps({
                    "error": "Required columns are missing from the dataset.",
                    "missingColumns": missing_columns,
                }),
                status_code=500,
                mimetype="application/json",
            )

        # Remove rows without a diet type or recipe name
        df = df.dropna(
            subset=["Diet_type", "Recipe_name"]
        )

        # Diet type filter
        if diet and diet.lower() != "all":
            df = df[
                df["Diet_type"]
                .astype(str)
                .str.lower()
                .eq(diet.lower())
            ]

        # Keyword search
        if search:
            recipe_match = (
                df["Recipe_name"]
                .astype(str)
                .str.contains(
                    search,
                    case=False,
                    na=False,
                    regex=False,
                )
            )

            if "Cuisine_type" in df.columns:
                cuisine_match = (
                    df["Cuisine_type"]
                    .astype(str)
                    .str.contains(
                        search,
                        case=False,
                        na=False,
                        regex=False,
                    )
                )

                df = df[recipe_match | cuisine_match]
            else:
                df = df[recipe_match]

        total_items = len(df)
        total_pages = (
            (total_items + page_size - 1) // page_size
            if total_items > 0
            else 0
        )

        start_index = (page - 1) * page_size
        end_index = start_index + page_size

        page_data = df.iloc[start_index:end_index]

        def safe_number(value):
            if pd.isna(value):
                return None

            return round(float(value), 2)

        recipes = []

        for _, row in page_data.iterrows():
            recipes.append({
                "name": str(row["Recipe_name"]),
                "diet": str(row["Diet_type"]),
                "cuisine": (
                    str(row["Cuisine_type"])
                    if "Cuisine_type" in df.columns
                    and not pd.isna(row["Cuisine_type"])
                    else None
                ),
                "protein": (
                    safe_number(row["Protein(g)"])
                    if "Protein(g)" in df.columns
                    else None
                ),
                "carbs": (
                    safe_number(row["Carbs(g)"])
                    if "Carbs(g)" in df.columns
                    else None
                ),
                "fat": (
                    safe_number(row["Fat(g)"])
                    if "Fat(g)" in df.columns
                    else None
                ),
            })

        response = {
            "recipes": recipes,
            "pagination": {
                "page": page,
                "pageSize": page_size,
                "totalItems": total_items,
                "totalPages": total_pages,
            },
            "filters": {
                "diet": diet if diet else "all",
                "search": search,
            },
        }

        return func.HttpResponse(
            json.dumps(response),
            status_code=200,
            mimetype="application/json",
            headers={
                "Access-Control-Allow-Origin": "*"
            },
        )

    except Exception as error:
        return func.HttpResponse(
            json.dumps({
                "error": str(error)
            }),
            status_code=500,
            mimetype="application/json",
            headers={
                "Access-Control-Allow-Origin": "*"
            },
        )