"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import GoogleButton from "../components/GoogleButton";

const inputClass =
  "w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-200";

export default function Login() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)));
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      });
      const json = await res.json();
      if (!res.ok) return setError(json.message);

      const next = new URLSearchParams(location.search).get("next");
      const safe = next?.startsWith("/") && !next.startsWith("//") && !next.includes("\\");
      location.href = safe ? next! : "/dashboard";
    } catch {
      setError("Server-এ পৌঁছানো যাচ্ছে না");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex justify-center bg-green-50 px-4 py-16">
      <form onSubmit={submit} className="w-full max-w-md space-y-4 rounded-2xl bg-white p-8 shadow-lg">
        <div className="text-center">
          <img src="/logo.svg" alt="MathBook logo" className="mx-auto h-12 w-12" />
          <h1 className="mt-3 text-2xl font-bold">আবার স্বাগতম</h1>
          <p className="text-gray-500">তোমার account-এ login করো</p>
        </div>

        <label className="block">
          <span className="text-sm font-medium">Email</span>
          <input name="email" type="email" required placeholder="you@example.com" className={inputClass} />
        </label>

        <label className="block">
          <span className="text-sm font-medium">Password</span>
          <input name="password" type={show ? "text" : "password"} required minLength={6}
            placeholder="কমপক্ষে ৬ অক্ষর" className={inputClass} />
        </label>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" onChange={(e) => setShow(e.target.checked)} />
          Password দেখাও
        </label>

        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}

        <button disabled={loading}
          className="w-full rounded-lg bg-green-600 p-3 font-semibold text-white hover:bg-green-700 disabled:opacity-60">
          {loading ? "Login হচ্ছে..." : "Login"}
        </button>
         <GoogleButton  />
        <p className="text-center text-sm">
          Account নেই?{" "}
          <Link href="/register" className="font-semibold text-green-600">Register করো</Link>
        </p>
      </form>
     
    </div>
  );
}