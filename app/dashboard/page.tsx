"use client";

import { useEffect, useState } from "react";
import BarChart from "../components/bar-chart";
import CloudCleanup from "../components/cloud-cleanup";
import Heatmap from "../components/heatmap";
import PieChart from "../components/pie-chart";
import ScatterPlot from "../components/scatter-plot";
import SecurityAndCompliance from "../components/security-and-compliance";
import Header from "../components/header";
import Footer from "../components/footer";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { SignOut } from "@supabase/supabase-js";
import { User } from "@supabase/supabase-js";

const supabase = createClient();

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const loginCheck = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (!data.user) {
        console.log("User is not signed in");
        router.push("/");
      } else {
        setUser(data.user);
        console.log(data);
      }

      if (error) {
        console.log("Error checking user:", error);
      }
    };

    loginCheck();
  }, []);

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut();

    window.location.reload();
  };
  return (
    <div className="min-w-screen min-h-screen bg-gray-200 text-black">
      <header className="w-full h-16 fixed top-0">
        <Header
          username={
            user
              ? user.user_metadata.display_name || user.user_metadata.full_name
              : "?"
          }
          signOutClicked={handleSignOut}
        />
      </header>
      <main className="w-full h-full flex items-center justify-center pt-16">
        <div className="h-full w-[60%] p-12 flex flex-col gap-4">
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
          <h1 className="font-bold text-2xl">Cloud Resource Cleanup</h1>
          <CloudCleanup />
        </div>
      </main>
      <footer>
        <Footer />
      </footer>
    </div>
  );
}
