"use client";

import { useState } from "react";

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

export default function Page() {
  const [selectedDiet, setSelectedDiet] = useState("all");
  const [lastUpdated, setLastUpdated] = useState("Not refreshed yet");

  const filteredData =
    selectedDiet === "all"
      ? nutritionData
      : nutritionData.filter(
          (item) =>
            item.diet.toLowerCase() === selectedDiet.toLowerCase()
        );

  const handleRefresh = () => {
    setLastUpdated(new Date().toLocaleString());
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
            Filters and Data Interaction
          </h1>

          <div className="flex flex-row flex-wrap gap-4 w-full pb-6">
            <input
              className="w-60 h-10 rounded-md bg-white p-2 border border-gray-300"
              placeholder="Search by Diet Type"
            />

            <select
              value={selectedDiet}
              onChange={(event) =>
                setSelectedDiet(event.target.value)
              }
              className="w-48 h-10 rounded-md bg-white p-2 border border-gray-300"
            >
              <option value="all">All Diet Types</option>
              <option value="dash">DASH</option>
              <option value="keto">Keto</option>
              <option value="mediterranean">Mediterranean</option>
              <option value="paleo">Paleo</option>
              <option value="vegan">Vegan</option>
            </select>

            <button
              onClick={handleRefresh}
              className="h-10 bg-blue-600 text-white px-5 rounded-md hover:bg-blue-700 hover:cursor-pointer"
            >
              Refresh Data
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full pb-10">
            <div className="bg-white rounded-xl shadow-md p-4">
              <p className="text-sm text-gray-500">
                Records Analyzed
              </p>
              <p className="text-xl font-bold">
                7,806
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
                Function Execution Time
              </p>
              <p className="text-lg font-semibold text-gray-500">
                Awaiting Azure Function
              </p>
            </div>
          </div>

          <h1 className="font-bold text-2xl">
            API Data Interaction
          </h1>

          <div className="flex flex-row flex-wrap w-full gap-4 pb-12">
            <button className="bg-blue-600 rounded-md text-white py-2 px-4 hover:cursor-pointer">
              Get Nutritional Insights
            </button>

            <button className="bg-green-700 rounded-md text-white py-2 px-4 hover:cursor-pointer">
              Get Recipes
            </button>

            <button className="bg-fuchsia-800 rounded-md text-white py-2 px-4 hover:cursor-pointer">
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