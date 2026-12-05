"use client";

import {
  ScatterChart as RechartsScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { NutritionData } from "../data/nutrition-data";

type ScatterPlotProps = {
  data: NutritionData[];
};

export default function ScatterPlot({ data }: ScatterPlotProps) {
  return (
    <div className="h-[350px] w-full rounded-xl shadow-md bg-white p-6 flex flex-col text-black">
      <h2 className="font-semibold text-lg">
        Protein vs Carbohydrates
      </h2>

      <p className="text-sm text-gray-500 mb-3">
        Relationship between average protein and carbohydrate content.
      </p>

      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <RechartsScatterChart
            margin={{
              top: 15,
              right: 20,
              bottom: 20,
              left: 0,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis
              type="number"
              dataKey="protein"
              name="Protein"
              unit="g"
            />

            <YAxis
              type="number"
              dataKey="carbs"
              name="Carbohydrates"
              unit="g"
            />

            <Tooltip cursor={{ strokeDasharray: "3 3" }} />

            <Scatter
              name="Diet Types"
              data={data}
              fill="#2563eb"
            />
          </RechartsScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}