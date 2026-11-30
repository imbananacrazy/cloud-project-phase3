import { useState } from "react";

export default function LoginPage() {
  //handle signing in and redirect the user to the dashboard page upon signing in
  const handleSignIn = (e: any) => {
    e.preventDefault();
  };

  const [state, setState] = useState("login");
  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="w-100 bg-white shadow-2xl p-6 rounded-sm">
        {state == "login" ? (
          <div>
            <form
              className="w-full h-full flex flex-col gap-2"
              onSubmit={handleSignIn}
            >
              <input
                className="w-full h-13 rounded-md bg-white p-2 border border-gray-300"
                placeholder="Email"
              />
              <input
                className="w-full h-13 rounded-md bg-white p-2 border border-gray-300"
                placeholder="Password"
              />
              <div className="w-full flex flex-col gap-1">
                <button
                  className="bg-blue-600 rounded-md flex text-white items-center justify-center py-2 px-4 hover:cursor-pointer"
                  type="submit"
                >
                  Sign in
                </button>
                <h1
                  className="text-black text-sm hover:underline hover:cursor-pointer"
                  onClick={() => {
                    setState("register");
                  }}
                >
                  Don't have an account?
                </h1>
              </div>
            </form>
            <hr className="border-gray-300 my-4" />
            <div className="flex flex-row gap-1">
              <button
                className="bg-blue-600 w-full rounded-md flex text-white items-center justify-center py-2 px-4 hover:cursor-pointer"
                type="submit"
              >
                Sign in with Google
              </button>
              <button
                className="bg-blue-600 w-full rounded-md flex text-white items-center justify-center py-2 px-4 hover:cursor-pointer"
                type="submit"
              >
                Sign in with GitHub
              </button>
            </div>
          </div>
        ) : (
          <form
            className="w-full h-full flex flex-col gap-2"
            onSubmit={handleSignIn}
          >
            <input
              className="w-full h-13 rounded-md bg-white p-2 border border-gray-300"
              placeholder="Username"
            />
            <input
              className="w-full h-13 rounded-md bg-white p-2 border border-gray-300"
              placeholder="Email"
              type="email"
            />
            <input
              className="w-full h-13 rounded-md bg-white p-2 border border-gray-300"
              placeholder="Password"
              type="password"
            />
            <input
              className="w-full h-13 rounded-md bg-white p-2 border border-gray-300"
              placeholder="Confirm Password"
              type="password"
            />
            <div className="w-full flex flex-col gap-1">
              <button
                className="bg-blue-600 rounded-md flex text-white items-center justify-center py-2 px-4 hover:cursor-pointer"
                type="submit"
              >
                Create Account
              </button>
              <h1
                className="text-black text-sm hover:underline hover:cursor-pointer"
                onClick={() => {
                  setState("login");
                }}
              >
                Already have an account?
              </h1>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
