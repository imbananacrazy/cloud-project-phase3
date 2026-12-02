"use client";

import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import { NutritionData } from "../data/nutrition-data";

type BarChartProps = {
  data: NutritionData[];
};

export default function BarChart({ data }: BarChartProps) {
  return (
    <div className="h-[350px] w-full rounded-xl shadow-md bg-white p-6 flex flex-col text-black">
      <h2 className="font-semibold text-lg">Average Macronutrients</h2>

      <p className="text-sm text-gray-500 mb-3">
        Average protein, carbohydrates, and fat by diet type.
      </p>

      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <RechartsBarChart
            data={data}
            margin={{
              top: 20,
              right: 20,
              left: 10,
              bottom: 30,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis
              dataKey="diet"
              angle={-15}
              textAnchor="end"
              height={65}
            />

            <YAxis />

            <Tooltip />

            <Legend />

            <Bar
              dataKey="protein"
              name="Protein (g)"
              fill="#2563eb"
            />

            <Bar
              dataKey="carbs"
              name="Carbs (g)"
              fill="#16a34a"
            />

            <Bar
              dataKey="fat"
              name="Fat (g)"
              fill="#9333ea"
            />
          </RechartsBarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}