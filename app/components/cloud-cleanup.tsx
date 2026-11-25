"use client";
export default function CloudCleanup() {
  return (
    <div className="w-full bg-white shadow-xl rounded-lg p-5 flex flex-col shrink-0 mb-5">
      <h1 className="font-medium text-sm text-black/50">
        Ensure that cloud resources are efficiently managed and cleaned up
        post-deployment.
      </h1>
      <button
        className="h-10 w-45 bg-red-600 text-white rounded-sm p-2 flex items-center justify-center font-medium"
        onClick={() => {
          /* clean up resource */
        }}
      >
        Clean Up Resources
      </button>
    </div>
  );
}
