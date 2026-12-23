"use client";
import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import { useState } from "react";

export default function GoogleButton() {
  const [error, setError] = useState("");

  async function login(credential?: string) {
    const res = await fetch("/api/auth/google", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ credential }),
    });
    if (!res.ok) return setError("Google login হয়নি");

    const next = new URLSearchParams(location.search).get("next");
    const safe = next?.startsWith("/") && !next.startsWith("//") && !next.includes("\\");
    location.href = safe ? next! : "/dashboard";
  }

  return (
    <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!}>
      <div className="flex justify-center">
        <GoogleLogin onSuccess={(r) => login(r.credential)} onError={() => setError("Google login হয়নি")} />
      </div>
      {error && <p className="text-center text-sm text-red-600">{error}</p>}
    </GoogleOAuthProvider>
  );
}