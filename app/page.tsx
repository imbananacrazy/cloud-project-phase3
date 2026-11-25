import BarChart from "./components/bar-chart";
import CloudCleanup from "./components/cloud-cleanup";
import Footer from "./components/footer";
import Header from "./components/header";
import Heatmap from "./components/heatmap";
import OAuth2FA from "./components/oauth-2fa";
import PieChart from "./components/pie-chart";
import ScatterPlot from "./components/scatter-plot";
import SecurityAndCompliance from "./components/security-and-compliance";

export default function Page() {
  return (
    <div className="w-screen h-screen bg-gray-200 text-black overflow-auto">
      <header className="w-full h-16 fixed top-0">
        <Header />
      </header>
      <main className="w-full pt-16 flex items-center justify-center">
        <div className="h-full w-[60%] flex flex-col p-12 gap-4">
          <h1 className="font-bold text-2xl">Explore Nutritional Insights</h1>
          <div className="flex flex-row justify-between gap-6 w-full pb-16">
            <BarChart />
            <ScatterPlot />
            <Heatmap />
            <PieChart />
          </div>
          <h1 className="font-bold text-2xl">Filters and Data Interaction</h1>
          <div className="flex flex-row gap-4 w-full pb-5">
            <input
              className="w-50 h-10 rounded-md bg-white p-2 border border-gray-300"
              placeholder="Search by Diet Type"
            />
            <select className="w-40 h-10 rounded-md bg-white p-2 border border-gray-300">
              <option value="all">All Diet Types</option>
              <option value="vegan">Vegan</option>
              <option value="keto">Keto</option>
            </select>
          </div>
          <h1 className="font-bold text-2xl">API Data Interaction</h1>
          <div className="flex flex-row w-full gap-4 pb-5">
            <button className="bg-blue-600 rounded-md flex text-white items-center justify-center py-2 px-4 hover:cursor-pointer">
              Get Nutritional Insights
            </button>
            <button className="bg-green-700 rounded-md flex text-white items-center justify-center py-2 px-4 hover:cursor-pointer">
              Get Recipes
            </button>
            <button className="bg-fuchsia-800 rounded-md flex text-white items-center justify-center py-2 px-4 hover:cursor-pointer">
              Get Clusters
            </button>
          </div>
          <h1 className="font-bold text-2xl">Security & Compliance</h1>
          <SecurityAndCompliance />
          <h1 className="font-bold text-2xl">OAuth & 2FA Integration</h1>
          <OAuth2FA />
          <h1 className="font-bold text-2xl">Cloud Resource Cleanup</h1>
          <CloudCleanup />
        </div>
      </main>
      <footer className="w-full h-15">
        <Footer />
      </footer>
    </div>
  );
}
