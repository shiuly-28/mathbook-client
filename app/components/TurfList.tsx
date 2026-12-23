"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

type Turf = { id: string; name: string; location: string; pricePerHour: number };

export default function TurfList() {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("asc");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ turfs: Turf[]; totalPages: number } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const query = new URLSearchParams({ search, sort, page: String(page) });
    fetch(`/api/turfs?${query}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((json) => { setData(json); setError(""); })
      .catch(() => setError("মাঠের তালিকা আনা যায়নি"));
  }, [search, sort, page]);

  return (
    <section id="turfs" className="mx-auto max-w-5xl p-4">
      <h2 className="mb-4 text-2xl font-bold">সব মাঠ</h2>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <input placeholder="মাঠ খোঁজো" className="flex-1 rounded border p-2"
          onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        <select className="rounded border p-2" onChange={(e) => { setSort(e.target.value); setPage(1); }}>
          <option value="asc">কম দাম আগে</option>
          <option value="desc">বেশি দাম আগে</option>
        </select>
      </div>

      {error && <p className="text-red-600">{error}</p>}
      {!data && !error && <p>Loading...</p>}
      {data?.turfs.length === 0 && <p>কোনো মাঠ পাওয়া যায়নি</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data?.turfs.map((turf) => (
          <Link key={turf.id} href={`/turfs/${turf.id}`} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-green-500 hover:shadow-lg">
            <h3 className="font-bold">{turf.name}</h3>
            <p>{turf.location}</p>
            <p>৳{turf.pricePerHour} / ঘণ্টা</p>
          </Link>
        ))}
      </div>

      <div className="mt-4 flex gap-2">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded border px-3 py-1 disabled:opacity-40">আগের</button>
        <button disabled={page >= (data?.totalPages ?? 1)} onClick={() => setPage(page + 1)} className="rounded border px-3 py-1 disabled:opacity-40">পরের</button>
      </div>
    </section>
  );
}