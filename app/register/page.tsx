"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import GoogleButton from "../components/GoogleButton";

const input =
  "w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-200";

const roles = [
  { value: "PLAYER", icon: "⚽", label: "Player", hint: "মাঠ book করবো" },
  { value: "OWNER", icon: "🏟️", label: "Turf Owner", hint: "মাঠ ভাড়া দেবো" },
];

export default function Register() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)));
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      });
      if (res.ok) {
        location.href = "/dashboard";
        return;
      }
      const json = await res.json();
      setError(json.message);
    } catch {
      setError("Server-এ পৌঁছানো যাচ্ছে না");
    }
    setLoading(false);
  }

  return (
    <div className="bg-green-50 px-4 py-10">
      <div className="mx-auto grid max-w-4xl overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-2">
    <div className="relative hidden flex-col justify-end bg-[url('/register.avif')] bg-cover bg-center p-10 text-white md:flex">
  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10" />
  <h2 className="relative text-3xl font-bold">খেলা শুরু হোক!</h2>
  <p className="relative mt-2 text-green-100">
    Account খুলে পছন্দের মাঠ আর সময় বেছে নাও।
  </p>
</div>

        <form onSubmit={submit} className="space-y-4 p-8">
          <h1 className="text-2xl font-bold">Account তৈরি করো</h1>

          <div className="grid grid-cols-2 gap-3">
            {roles.map((r) => (
              <label key={r.value} className="cursor-pointer">
                <input type="radio" name="role" value={r.value}
                  defaultChecked={r.value === "PLAYER"} className="peer sr-only" />
                <span className="block rounded-xl border-2 border-gray-200 p-3 text-center transition peer-checked:border-green-600 peer-checked:bg-green-50 peer-focus-visible:ring-2 peer-focus-visible:ring-green-400">
                  <span className="block text-2xl">{r.icon}</span>
                  <span className="block font-semibold">{r.label}</span>
                  <span className="block text-xs text-gray-500">{r.hint}</span>
                </span>
              </label>
            ))}
          </div>

          <input name="name" required minLength={2} placeholder="তোমার নাম" className={input} />
          <input name="email" type="email" required placeholder="Email" className={input} />
          <input name="password" type="password" required minLength={6} placeholder="Password (কমপক্ষে ৬ অক্ষর)" className={input} />

          {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}

          <button disabled={loading}
            className="w-full rounded-xl bg-green-600 p-3 font-semibold text-white hover:bg-green-700 disabled:opacity-60">
            {loading ? "Account তৈরি হচ্ছে..." : "Register"}
          </button>

          <p className="text-center text-sm text-gray-500">অথবা (Google দিয়ে Player account)</p>
          <GoogleButton />

          <p className="text-center text-sm">
            আগে থেকেই account আছে?{" "}
            <Link href="/login" className="font-semibold text-green-600">Login করো</Link>
          </p>
        </form>
      </div>
    </div>
  );
}