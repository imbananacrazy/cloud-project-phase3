import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";

const supabase = createClient();

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const checkUser = async () => {
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      console.log("User is already signed in");
      console.log(data.user);
      router.push("/dashboard");
    }
  };

  useEffect(() => {
    checkUser();
  }, []);

  const signUp = async (e: any) => {
    e.preventDefault();
    if (!username.trim() || !email.trim() || !password.trim()) return;

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          display_name: username.trim(),
        },
      },
    });

    if (error) alert(error.message);

    checkUser();
  };

  const signIn = async (e: any) => {
    e.preventDefault();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: password,
    });

    if (error) alert(error.message);

    checkUser();
  };

  const signInWithGoogle = async () => {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
    });
  };

  const [state, setState] = useState("login");
  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="w-100 bg-white shadow-2xl p-6 rounded-sm">
        {state == "login" ? (
          <div>
            <form
              className="w-full h-full flex flex-col gap-2"
              onSubmit={signIn}
            >
              <input
                className="w-full h-13 rounded-md bg-white p-2 border border-gray-300"
                placeholder="Email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                }}
              />
              <input
                className="w-full h-13 rounded-md bg-white p-2 border border-gray-300"
                placeholder="Password"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                }}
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
                onClick={signInWithGoogle}
              >
                Sign in with Google
              </button>
            </div>
          </div>
        ) : (
          <form className="w-full h-full flex flex-col gap-2" onSubmit={signUp}>
            <input
              className="w-full h-13 rounded-md bg-white p-2 border border-gray-300"
              placeholder="Username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
              }}
            />
            <input
              className="w-full h-13 rounded-md bg-white p-2 border border-gray-300"
              placeholder="Email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
              }}
            />
            <input
              className="w-full h-13 rounded-md bg-white p-2 border border-gray-300"
              placeholder="Password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
              }}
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
