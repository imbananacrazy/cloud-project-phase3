export default function SecurityAndCompliance() {
  return (
    <div className="w-full bg-white shadow-xl rounded-lg p-5 flex flex-col shrink-0 mb-5">
      <h1 className="font-semibold text-lg">Security Status</h1>
      <div className="font-medium text-black/50 text-sm flex flex-row gap-1">
        Encryption Enabled:{" "}
        <h1 className="font-semibold text-sm text-green-500">Test</h1>
      </div>
      <div className="font-medium text-black/50 text-sm flex flex-row gap-1">
        Access Control:{" "}
        <h1 className="font-semibold text-sm text-green-500">Test</h1>
      </div>
      <div className="font-medium text-black/50 text-sm flex flex-row gap-1">
        Compliance:{" "}
        <h1 className="font-semibold text-sm text-green-500">Test</h1>
      </div>
    </div>
  );
}
