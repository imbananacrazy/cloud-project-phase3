"use client";

const correlationData = [
  { label: "Protein / Protein", value: 1.0 },
  { label: "Protein / Carbs", value: -0.61 },
  { label: "Protein / Fat", value: 0.72 },
  { label: "Carbs / Protein", value: -0.61 },
  { label: "Carbs / Carbs", value: 1.0 },
  { label: "Carbs / Fat", value: -0.46 },
  { label: "Fat / Protein", value: 0.72 },
  { label: "Fat / Carbs", value: -0.46 },
  { label: "Fat / Fat", value: 1.0 },
];

function getCellStyle(value: number) {
  const intensity = Math.abs(value);

  if (value >= 0.75) {
    return "bg-blue-700 text-white";
  }

  if (value >= 0.4) {
    return "bg-blue-400 text-white";
  }

  if (value > 0) {
    return "bg-blue-200 text-black";
  }

  if (intensity >= 0.5) {
    return "bg-red-500 text-white";
  }

  return "bg-red-200 text-black";
}

export default function Heatmap() {
  const labels = ["Protein", "Carbs", "Fat"];

  return (
    <div className="h-[350px] w-full rounded-xl shadow-md bg-white p-6 flex flex-col text-black">
      <h2 className="font-semibold text-lg">Nutrient Correlation Heatmap</h2>

      <p className="text-sm text-gray-500 mb-4">
        Correlation between protein, carbohydrates, and fat.
      </p>

      <div className="grid grid-cols-4 gap-2 text-sm flex-1">
        <div />

        {labels.map((label) => (
          <div
            key={label}
            className="font-semibold flex items-center justify-center"
          >
            {label}
          </div>
        ))}

        {labels.map((rowLabel, rowIndex) => (
          <div key={rowLabel} className="contents">
            <div className="font-semibold flex items-center">
              {rowLabel}
            </div>

            {labels.map((_, colIndex) => {
              const item =
                correlationData[rowIndex * labels.length + colIndex];

              return (
                <div
                  key={item.label}
                  className={`rounded-md flex items-center justify-center font-semibold ${getCellStyle(
                    item.value
                  )}`}
                >
                  {item.value.toFixed(2)}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}