export type NutritionData = {
  diet: string;
  protein: number;
  carbs: number;
  fat: number;
  recipes: number;
};

// #for testing purposes, we can use this data to populate the charts and graphs in the dashboard.
export const nutritionData: NutritionData[] = [
  {
    diet: "DASH",
    protein: 69.28,
    carbs: 160.54,
    fat: 101.15,
    recipes: 1745,
  },
  {
    diet: "Keto",
    protein: 101.27,
    carbs: 57.97,
    fat: 153.12,
    recipes: 1512,
  },
  {
    diet: "Mediterranean",
    protein: 101.11,
    carbs: 152.91,
    fat: 101.42,
    recipes: 1753,
  },
  {
    diet: "Paleo",
    protein: 88.67,
    carbs: 129.55,
    fat: 135.67,
    recipes: 1274,
  },
  {
    diet: "Vegan",
    protein: 56.16,
    carbs: 254.0,
    fat: 103.3,
    recipes: 1522,
  },
];