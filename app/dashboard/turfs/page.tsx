"use client";
import { useCallback, useEffect, useState, type FormEvent } from "react";

type Turf = { id: string; name: string; location: string; pricePerHour: number };

export default function MyTurfs() {
  const [turfs, setTurfs] = useState<Turf[] | null>(null);
  const [editing, setEditing] = useState<Turf | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    fetch("/api/turfs/mine")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(setTurfs)
      .catch(() => setError("Data আনা যায়নি"));
  }, []);
  useEffect(load, [load]);

  async function send(url: string, method: string, body?: object) {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body && JSON.stringify(body),
    });
    setError(res.ok ? "" : (await res.json()).message);
    load();
    return res.ok;
  }

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const ok = await send(editing ? `/api/turfs/${editing.id}` : "/api/turfs", editing ? "PATCH" : "POST", data);
    if (ok) { form.reset(); setEditing(null); }
  }

  const input = "rounded-lg border p-2";

  return (
    <>
      <form key={editing?.id ?? "new"} onSubmit={save} className="mb-6 grid gap-2 sm:grid-cols-4">
        <input name="name" required minLength={2} placeholder="মাঠের নাম" defaultValue={editing?.name} className={input} />
        <input name="location" required minLength={2} placeholder="Location" defaultValue={editing?.location} className={input} />
        <input name="pricePerHour" type="number" required min={1} placeholder="ঘণ্টায় দাম" defaultValue={editing?.pricePerHour} className={input} />
        <button className="rounded-lg bg-green-600 p-2 text-white">{editing ? "Update" : "Add"}</button>
      </form>
      {error && <p className="mb-3 text-red-600">{error}</p>}
      {!turfs && !error && <p>Loading...</p>}
      {turfs?.length === 0 && <p>এখনো কোনো মাঠ যোগ করোনি</p>}
      <div className="space-y-3">
        {turfs?.map((t) => (
          <div key={t.id} className="flex flex-wrap justify-between gap-2 rounded-xl border p-4">
            <p>{t.name} · {t.location} · ৳{t.pricePerHour}</p>
            <div className="flex gap-3">
              <button onClick={() => setEditing(t)} className="text-blue-600">Edit</button>
              <button onClick={() => confirm("মুছবে?") && send(`/api/turfs/${t.id}`, "DELETE")} className="text-red-600">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}