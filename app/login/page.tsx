"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import GoogleButton from "../components/GoogleButton";
import Image from "next/image";

const inputClass =
  "w-full rounded-xl border border-gray-200 p-3 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-200";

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
    <div className="bg-green-50 px-4 py-10">
      <div className="mx-auto grid max-w-4xl overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-2">
        {/* Left Banner Image */}
        <div  className="relative hidden flex-col justify-end bg-cover bg-center p-10 text-white md:flex"
  style={{ backgroundImage: "url('/images.jpeg')" }}>
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10" />
          <h2 className="relative text-3xl font-bold">আবার স্বাগতম!</h2>
          <p className="relative mt-2 text-green-100">
            Login করে তোমার বুকিং ও পরের ম্যাচের স্লট দেখে নাও।
          </p>
        </div>

        {/* Right Login Form */}
        <form onSubmit={submit} className="space-y-4 p-8">
          <div className="mb-2">
           <Image
  src="/logo.svg"
  alt="MathBook logo"
  width={40}
  height={40}
  className="h-10 w-10 md:hidden"
  unoptimized
/>
            <h1 className="mt-2 text-2xl font-bold md:mt-0">Account-এ Login করো</h1>
            <p className="text-sm text-gray-500">তোমার email আর password দাও</p>
          </div>

          <label className="block space-y-1">
            <span className="text-sm font-medium text-gray-700">Email</span>
            <input
              name="email"
              type="email"
              required
              placeholder="you@example.com"
              className={inputClass}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-sm font-medium text-gray-700">Password</span>
            <input
              name="password"
              type={show ? "text" : "password"}
              required
              minLength={6}
              placeholder="কমপক্ষে ৬ অক্ষর"
              className={inputClass}
            />
          </label>

          <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600">
            <input
              type="checkbox"
              onChange={(e) => setShow(e.target.checked)}
              className="rounded border-gray-300 text-green-600 focus:ring-green-500"
            />
            Password দেখাও
          </label>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>
          )}

          <button
            disabled={loading}
            className="w-full rounded-xl bg-green-600 p-3 font-semibold text-white transition hover:bg-green-700 disabled:opacity-60"
          >
            {loading ? "Login হচ্ছে..." : "Login"}
          </button>

          <p className="text-center text-sm text-gray-500">অথবা (Google দিয়ে Login)</p>
          <div className="flex w-full justify-center">
            <GoogleButton />
          </div>

          <p className="text-center text-sm">
            Account নেই?{" "}
            <Link href="/register" className="font-semibold text-green-600 hover:underline">
              Register করো
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}