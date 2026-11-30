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