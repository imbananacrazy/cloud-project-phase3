import io
import json
import os
import time

import azure.functions as func
import pandas as pd
from azure.storage.blob import BlobServiceClient


RAW_BLOB = "All_Diets.csv"
CLEANED_BLOB = "cleaned_diets.csv"
INSIGHTS_BLOB = "nutrition_insights.json"

app = func.FunctionApp(
    http_auth_level=func.AuthLevel.ANONYMOUS
)


def process_data():

    connection_string = os.getenv(
        "AZURE_STORAGE_CONNECTION_STRING"
    )

    if not connection_string:
        raise ValueError(
            "AZURE_STORAGE_CONNECTION_STRING is not configured."
        )

    container_name = os.getenv(
        "DIETS_CONTAINER_NAME",
        "diets-data"
    )

    blob_service = BlobServiceClient.from_connection_string(
        connection_string
    )

    source_blob = blob_service.get_blob_client(
        container=container_name,
        blob=RAW_BLOB
    )

    csv_data = source_blob.download_blob().readall()

    df = pd.read_csv(io.BytesIO(csv_data))

    df = df.dropna(
        subset=[
            "Diet_type",
            "Recipe_name",
            "Protein(g)",
            "Carbs(g)",
            "Fat(g)"
        ]
    )

    cleaned_csv = df.to_csv(index=False)

    blob_service.get_blob_client(
        container=container_name,
        blob=CLEANED_BLOB
    ).upload_blob(
        cleaned_csv,
        overwrite=True
    )

    averages = (
        df.groupby("Diet_type")[
            ["Protein(g)", "Carbs(g)", "Fat(g)"]
        ]
        .mean()
        .round(2)
    )

    recipe_counts = (
        df.groupby("Diet_type")
        .size()
    )

    nutrition_data = []

    for diet, row in averages.iterrows():

        nutrition_data.append({
            "diet": str(diet),
            "protein": float(row["Protein(g)"]),
            "carbs": float(row["Carbs(g)"]),
            "fat": float(row["Fat(g)"]),
            "recipes": int(recipe_counts[diet])
        })

    correlation = (
        df[
            [
                "Protein(g)",
                "Carbs(g)",
                "Fat(g)"
            ]
        ]
        .corr()
    )

    response = {
        "data": nutrition_data,
        "correlations": {
            "protein": {
                "protein": 1.0,
                "carbs": round(
                    float(
                        correlation.loc[
                            "Protein(g)",
                            "Carbs(g)"
                        ]
                    ),
                    2
                ),
                "fat": round(
                    float(
                        correlation.loc[
                            "Protein(g)",
                            "Fat(g)"
                        ]
                    ),
                    2
                ),
            },
            "carbs": {
                "protein": round(
                    float(
                        correlation.loc[
                            "Carbs(g)",
                            "Protein(g)"
                        ]
                    ),
                    2
                ),
                "carbs": 1.0,
                "fat": round(
                    float(
                        correlation.loc[
                            "Carbs(g)",
                            "Fat(g)"
                        ]
                    ),
                    2
                ),
            },
            "fat": {
                "protein": round(
                    float(
                        correlation.loc[
                            "Fat(g)",
                            "Protein(g)"
                        ]
                    ),
                    2
                ),
                "carbs": round(
                    float(
                        correlation.loc[
                            "Fat(g)",
                            "Carbs(g)"
                        ]
                    ),
                    2
                ),
                "fat": 1.0,
            },
        },
        "metadata": {
            "recordsAnalyzed": int(len(df)),
            "cacheGenerated": True
        }
    }

    blob_service.get_blob_client(
        container=container_name,
        blob=INSIGHTS_BLOB
    ).upload_blob(
        json.dumps(response),
        overwrite=True
    )


@app.blob_trigger(
    arg_name="blob",
    path="diets-data/All_Diets.csv",
    connection="AzureWebJobsStorage"
)
def process_csv(blob: func.InputStream):

    process_data()


@app.route(
    route="initialize-data",
    methods=["GET"]
)
def initialize_data(req: func.HttpRequest):

    try:

        process_data()

        return func.HttpResponse(
            "Processing completed.",
            status_code=200
        )

    except Exception as error:

        return func.HttpResponse(
            str(error),
            status_code=500
        )


@app.route(
    route="nutrition-insights",
    methods=["GET"]
)
def nutrition_insights(
    req: func.HttpRequest
) -> func.HttpResponse:

    start_time = time.perf_counter()

    try:

        connection_string = os.getenv(
            "AZURE_STORAGE_CONNECTION_STRING"
        )

        container_name = os.getenv(
            "DIETS_CONTAINER_NAME",
            "diets-data"
        )

        blob_service = BlobServiceClient.from_connection_string(
            connection_string
        )

        blob_client = blob_service.get_blob_client(
            container=container_name,
            blob=INSIGHTS_BLOB
        )

        if not blob_client.exists():

            return func.HttpResponse(
                json.dumps({
                    "error": (
                        f"{INSIGHTS_BLOB} not found."
                    )
                }),
                status_code=404,
                mimetype="application/json"
            )

        cached_data = json.loads(
            blob_client.download_blob().readall()
        )

        cached_data["metadata"][
            "executionTimeMs"
        ] = round(
            (
                time.perf_counter()
                - start_time
            ) * 1000,
            2
        )

        cached_data["metadata"][
            "cached"
        ] = True

        return func.HttpResponse(
            json.dumps(cached_data),
            status_code=200,
            mimetype="application/json",
            headers={
                "Access-Control-Allow-Origin": "*"
            }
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
            }
        )


@app.route(
    route="recipes",
    methods=["GET"]
)
def get_recipes(
    req: func.HttpRequest
) -> func.HttpResponse:

    try:

        connection_string = os.getenv(
            "AZURE_STORAGE_CONNECTION_STRING"
        )

        container_name = os.getenv(
            "DIETS_CONTAINER_NAME",
            "diets-data"
        )

        blob_service = BlobServiceClient.from_connection_string(
            connection_string
        )

        blob_client = blob_service.get_blob_client(
            container=container_name,
            blob=CLEANED_BLOB
        )

        csv_data = (
            blob_client.download_blob()
            .readall()
        )

        df = pd.read_csv(
            io.BytesIO(csv_data)
        )

        diet = (
            req.params.get("diet")
            or ""
        ).strip()

        search = (
            req.params.get("search")
            or ""
        ).strip()

        page = int(
            req.params.get("page", 1)
        )

        page_size = int(
            req.params.get(
                "pageSize",
                10
            )
        )

        page_size = min(
            max(page_size, 1),
            50
        )

        if diet and diet.lower() != "all":

            df = df[
                df["Diet_type"]
                .astype(str)
                .str.lower()
                .eq(diet.lower())
            ]

        if search:

            recipe_match = (
                df["Recipe_name"]
                .astype(str)
                .str.contains(
                    search,
                    case=False,
                    na=False,
                    regex=False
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
                        regex=False
                    )
                )

                df = df[
                    recipe_match
                    | cuisine_match
                ]
            else:
                df = df[
                    recipe_match
                ]

        total_items = len(df)

        total_pages = (
            (
                total_items
                + page_size
                - 1
            )
            // page_size
        )

        start = (
            page - 1
        ) * page_size

        end = start + page_size

        page_data = df.iloc[
            start:end
        ]

        recipes = []

        for _, row in page_data.iterrows():

            recipes.append({
                "name": str(
                    row["Recipe_name"]
                ),
                "diet": str(
                    row["Diet_type"]
                ),
                "cuisine": (
                    str(
                        row["Cuisine_type"]
                    )
                    if (
                        "Cuisine_type"
                        in df.columns
                    )
                    else None
                ),
            })

        response = {
            "recipes": recipes,
            "pagination": {
                "page": page,
                "pageSize": page_size,
                "totalItems": total_items,
                "totalPages": total_pages
            }
        }

        return func.HttpResponse(
            json.dumps(response),
            status_code=200,
            mimetype="application/json",
            headers={
                "Access-Control-Allow-Origin": "*"
            }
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
            }
        )