"use client";

export default function OAuth2FA() {
  return (
    <div className="w-full min-h-50 bg-white shadow-xl rounded-lg p-5 flex flex-col shrink-0 mb-5">
      <h1 className="font-semibold text-lg">Secure Login</h1>
      <div className="flex flex-row gap-1">
        <button
          className="h-10 w-40 bg-blue-600 flex items-center justify-center p-2 text-white rounded-sm hover:cursor-pointer"
          onClick={() => {
            /* sign in with google */
          }}
        >
          Login with Google
        </button>
        <button
          className="h-10 w-40 bg-blue-600 flex items-center justify-center p-2 text-white rounded-sm hover:cursor-pointer"
          onClick={() => {
            /* sign in with github */
          }}
        >
          Login with GitHub
        </button>
      </div>
      <div className="mt-auto">
        <h1 className="font-medium text-sm text-black/60">Enter 2FA Code</h1>
        <input
          className="h-10 w-full rounded-sm border border-black/30 p-2"
          placeholder="Enter your 2FA code"
          onSubmit={() => {
            /* do 2fa code checks here */
          }}
        />
      </div>
    </div>
  );
}
