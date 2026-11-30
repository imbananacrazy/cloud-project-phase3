"use client";

import { useState } from "react";
import LoginPage from "./components/login-page";

export default function Page() {
  /*
  this is just the sign in page. upon signing in, redirect the user to the dashboard page.
  */
  return (
    <div className="min-w-screen min-h-screen bg-gray-200 text-black">
      <main className="w-full h-screen">
        <LoginPage />
      </main>
    </div>
  );
}
