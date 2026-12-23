"use client";
import { useState, type FormEvent } from "react";

export default function Register() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)));
    setLoading(true);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    });
    if (res.ok) {
      location.href = "/dashboard";
      return;
    }
    const json = await res.json().catch(() => null);
    setError(json?.message ?? "কিছু একটা ভুল হয়েছে");
    setLoading(false);
  }

  return (
    <form onSubmit={submit} className="mx-auto mt-12 flex max-w-sm flex-col gap-3 p-4">
      <h1 className="text-2xl font-bold">Register</h1>
      <input name="name" required minLength={2} placeholder="Name" className="rounded border p-2" />
      <input name="email" type="email" required placeholder="Email" className="rounded border p-2" />
      <input name="password" type="password" required minLength={6} placeholder="Password" className="rounded border p-2" />
      <select name="role" className="rounded border p-2">
        <option value="PLAYER">Player</option>
        <option value="OWNER">Turf Owner</option>
      </select>
      {error && <p className="text-red-600">{error}</p>}
      <button disabled={loading} className="rounded bg-green-600 p-2 text-white">
        {loading ? "Loading..." : "Register"}
      </button>
    </form>
  );
}