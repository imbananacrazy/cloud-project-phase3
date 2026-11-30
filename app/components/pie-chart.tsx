"use client";

import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import { NutritionData } from "../data/nutrition-data";

type PieChartProps = {
  data: NutritionData[];
};

const COLORS = [
  "#2563eb",
  "#16a34a",
  "#9333ea",
  "#f97316",
  "#dc2626",
];

export default function PieChart({ data }: PieChartProps) {
  return (
    <div className="h-[350px] w-full rounded-xl shadow-md bg-white p-6 flex flex-col text-black">
      <h2 className="font-semibold text-lg">
        Recipe Distribution
      </h2>

      <p className="text-sm text-gray-500 mb-2">
        Distribution of recipes across each diet type.
      </p>

      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <RechartsPieChart>
            <Pie
              data={data}
              dataKey="recipes"
              nameKey="diet"
              cx="50%"
              cy="45%"
              outerRadius={85}
              label
            >
              {data.map((entry, index) => (
                <Cell
                  key={entry.diet}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>

            <Tooltip />

            <Legend
              verticalAlign="bottom"
              height={30}
            />
          </RechartsPieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}