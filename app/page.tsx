"use client";

import { FormEvent, useEffect, useState } from "react";

import BarChart from "./components/bar-chart";
import CloudCleanup from "./components/cloud-cleanup";
import Footer from "./components/footer";
import Header from "./components/header";
import Heatmap from "./components/heatmap";
import OAuth2FA from "./components/oauth-2fa";
import PieChart from "./components/pie-chart";
import ScatterPlot from "./components/scatter-plot";
import SecurityAndCompliance from "./components/security-and-compliance";

import { nutritionData } from "./data/nutrition-data";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://cloudphase3functionapp-h0cnbnb3aecze2gu.canadacentral-01.azurewebsites.net/api";

interface Recipe {
  name: string;
  diet: string;
  cuisine: string | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
}

interface Pagination {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export default function Page() {
  const [selectedDiet, setSelectedDiet] = useState("all");
  const [lastUpdated, setLastUpdated] =
    useState("Not refreshed yet");

  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [recipes, setRecipes] = useState<Recipe[]>([]);

  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    pageSize: 5,
    totalItems: 0,
    totalPages: 0,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const filteredData =
    selectedDiet === "all"
      ? nutritionData
      : nutritionData.filter(
          (item) =>
            item.diet.toLowerCase() ===
            selectedDiet.toLowerCase()
        );

  const fetchRecipes = async (
    page: number,
    search: string,
    diet: string
  ) => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: "5",
      });

      if (diet !== "all") {
        params.set("diet", diet);
      }

      if (search.trim()) {
        params.set("search", search.trim());
      }

      const response = await fetch(
        `${API_BASE_URL}/recipes?${params.toString()}`
      );

      if (!response.ok) {
        throw new Error(
          `Recipe request failed with status ${response.status}`
        );
      }

      const data = await response.json();

      setRecipes(data.recipes ?? []);
      setPagination(
        data.pagination ?? {
          page: 1,
          pageSize: 5,
          totalItems: 0,
          totalPages: 0,
        }
      );

      setLastUpdated(new Date().toLocaleString());
    } catch (requestError) {
      console.error(requestError);

      setError(
        "Unable to load recipes. Make sure the Azure Functions backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchRecipes(1, "", "all");
  }, []);

  const handleSearch = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const newSearchTerm = searchInput.trim();

    setSearchTerm(newSearchTerm);

    await fetchRecipes(
      1,
      newSearchTerm,
      selectedDiet
    );
  };

  const handleDietChange = async (
    newDiet: string
  ) => {
    setSelectedDiet(newDiet);

    await fetchRecipes(
      1,
      searchTerm,
      newDiet
    );
  };

  const handlePreviousPage = async () => {
    if (pagination.page <= 1) {
      return;
    }

    await fetchRecipes(
      pagination.page - 1,
      searchTerm,
      selectedDiet
    );
  };

  const handleNextPage = async () => {
    if (
      pagination.totalPages === 0 ||
      pagination.page >= pagination.totalPages
    ) {
      return;
    }

    await fetchRecipes(
      pagination.page + 1,
      searchTerm,
      selectedDiet
    );
  };

  const handleRefresh = async () => {
    await fetchRecipes(
      pagination.page,
      searchTerm,
      selectedDiet
    );
  };

  return (
    <div className="min-h-screen bg-gray-200 text-black">
      <header className="w-full h-16 fixed top-0 z-50">
        <Header />
      </header>

      <main className="w-full min-h-screen pt-16 flex justify-center">
        <div className="w-[95%] max-w-[1500px] flex flex-col p-8 gap-6">
          <h1 className="font-bold text-2xl">
            Explore Nutritional Insights
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 w-full pb-10">
            <BarChart data={filteredData} />
            <ScatterPlot data={filteredData} />
            <Heatmap />
            <PieChart data={filteredData} />
          </div>

          <h1 className="font-bold text-2xl">
            Recipe Data Interaction
          </h1>

          <form
            onSubmit={handleSearch}
            className="flex flex-row flex-wrap gap-4 w-full"
          >
            <input
              value={searchInput}
              onChange={(event) =>
                setSearchInput(event.target.value)
              }
              className="w-72 h-10 rounded-md bg-white p-2 border border-gray-300"
              placeholder="Search recipes by keyword"
            />

            <select
              value={selectedDiet}
              onChange={(event) =>
                void handleDietChange(event.target.value)
              }
              className="w-48 h-10 rounded-md bg-white p-2 border border-gray-300"
            >
              <option value="all">
                All Diet Types
              </option>
              <option value="dash">DASH</option>
              <option value="keto">Keto</option>
              <option value="mediterranean">
                Mediterranean
              </option>
              <option value="paleo">Paleo</option>
              <option value="vegan">Vegan</option>
            </select>

            <button
              type="submit"
              className="h-10 bg-green-700 text-white px-5 rounded-md hover:bg-green-800"
            >
              Search Recipes
            </button>

            <button
              type="button"
              onClick={() => void handleRefresh()}
              className="h-10 bg-blue-600 text-white px-5 rounded-md hover:bg-blue-700"
            >
              Refresh Data
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full pb-4">
            <div className="bg-white rounded-xl shadow-md p-4">
              <p className="text-sm text-gray-500">
                Matching Recipes
              </p>

              <p className="text-xl font-bold">
                {pagination.totalItems}
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-md p-4">
              <p className="text-sm text-gray-500">
                Last Updated
              </p>

              <p className="text-lg font-semibold">
                {lastUpdated}
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-md p-4">
              <p className="text-sm text-gray-500">
                Current Page
              </p>

              <p className="text-lg font-semibold">
                {pagination.page} of{" "}
                {pagination.totalPages || 1}
              </p>
            </div>
          </div>

          {loading && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <p className="font-semibold">
                Loading recipes...
              </p>
            </div>
          )}

          {error && (
            <div className="bg-red-100 border border-red-300 text-red-800 rounded-xl p-4">
              {error}
            </div>
          )}

          {!loading &&
            !error &&
            recipes.length === 0 && (
              <div className="bg-white rounded-xl shadow-md p-6">
                <p>
                  No recipes matched your search.
                </p>
              </div>
            )}

          {!loading &&
            !error &&
            recipes.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {recipes.map((recipe, index) => (
                  <div
                    key={`${recipe.name}-${index}`}
                    className="bg-white rounded-xl shadow-md p-5"
                  >
                    <h2 className="font-bold text-lg mb-2">
                      {recipe.name}
                    </h2>

                    <p className="text-sm mb-1">
                      <strong>Diet:</strong>{" "}
                      {recipe.diet}
                    </p>

                    <p className="text-sm mb-3">
                      <strong>Cuisine:</strong>{" "}
                      {recipe.cuisine ?? "Unknown"}
                    </p>

                    <div className="grid grid-cols-3 gap-2 text-sm">
                      <div>
                        <p className="text-gray-500">
                          Protein
                        </p>
                        <p className="font-semibold">
                          {recipe.protein ?? "-"} g
                        </p>
                      </div>

                      <div>
                        <p className="text-gray-500">
                          Carbs
                        </p>
                        <p className="font-semibold">
                          {recipe.carbs ?? "-"} g
                        </p>
                      </div>

                      <div>
                        <p className="text-gray-500">
                          Fat
                        </p>
                        <p className="font-semibold">
                          {recipe.fat ?? "-"} g
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

          <div className="flex items-center justify-center gap-4 pb-10">
            <button
              type="button"
              onClick={() =>
                void handlePreviousPage()
              }
              disabled={
                loading || pagination.page <= 1
              }
              className="bg-gray-700 disabled:bg-gray-400 text-white px-5 py-2 rounded-md"
            >
              Previous
            </button>

            <span className="font-semibold">
              Page {pagination.page} of{" "}
              {pagination.totalPages || 1}
            </span>

            <button
              type="button"
              onClick={() =>
                void handleNextPage()
              }
              disabled={
                loading ||
                pagination.totalPages === 0 ||
                pagination.page >=
                  pagination.totalPages
              }
              className="bg-gray-700 disabled:bg-gray-400 text-white px-5 py-2 rounded-md"
            >
              Next
            </button>
          </div>

          <h1 className="font-bold text-2xl">
            API Data Interaction
          </h1>

          <div className="flex flex-row flex-wrap w-full gap-4 pb-12">
            <button className="bg-blue-600 rounded-md text-white py-2 px-4">
              Get Nutritional Insights
            </button>

            <button
              onClick={() =>
                void fetchRecipes(
                  1,
                  searchTerm,
                  selectedDiet
                )
              }
              className="bg-green-700 rounded-md text-white py-2 px-4"
            >
              Get Recipes
            </button>

            <button className="bg-fuchsia-800 rounded-md text-white py-2 px-4">
              Get Clusters
            </button>
          </div>

          <h1 className="font-bold text-2xl">
            Security & Compliance
          </h1>

          <SecurityAndCompliance />

          <h1 className="font-bold text-2xl">
            OAuth & 2FA Integration
          </h1>

          <OAuth2FA />

          <h1 className="font-bold text-2xl">
            Cloud Resource Cleanup
          </h1>

          <CloudCleanup />
        </div>
      </main>

      <footer className="w-full h-15">
        <Footer />
      </footer>
    </div>
  );
}