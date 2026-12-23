"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";

type Turf = {
  id: string;
  name: string;
  location: string;
  pricePerHour: number;
  image?: string;
};

const areas = ["", "Uttara", "Mirpur", "Dhanmondi"];
const field =
  "rounded-full border border-gray-200 bg-white px-5 py-3 shadow-sm outline-none focus:border-green-500";
const pageButton =
  "rounded-full border border-green-600 px-5 py-2 text-green-700 hover:bg-green-50 disabled:opacity-30";

export default function TurfList() {
  const [search, setSearch] = useState("");
  const [area, setArea] = useState("");
  const [sort, setSort] = useState("asc");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ turfs: Turf[]; totalPages: number } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const query = new URLSearchParams({ search, sort, page: String(page) });
    if (area) query.set("location", area);

    fetch(`/api/turfs?${query}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((json) => {
        setData(json);
        setError("");
      })
      .catch(() => setError("মাঠের তালিকা আনা যায়নি"));
  }, [search, area, sort, page]);

  return (
    <section id="turfs" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12">
      <div className="mb-8 text-center">
        <p className="font-semibold text-green-600">⚽ মাঠ বেছে নাও</p>
        <h2 className="text-3xl font-bold sm:text-4xl">তোমার পরের ম্যাচ কোথায়?</h2>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <input
          placeholder="🔍 মাঠের নাম লেখো"
          className={`flex-1 ${field}`}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          className={field}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
        >
          <option value="asc">কম দাম আগে</option>
          <option value="desc">বেশি দাম আগে</option>
        </select>
      </div>

      <div className="mb-8 flex flex-wrap justify-center gap-2">
        {areas.map((a) => (
          <button
            key={a}
            onClick={() => {
              setArea(a);
              setPage(1);
            }}
            className={`rounded-full px-5 py-2 text-sm font-medium transition ${
              area === a
                ? "bg-green-600 text-white shadow"
                : "bg-gray-100 text-gray-700 hover:bg-green-100"
            }`}
          >
            {a || "সব এলাকা"}
          </button>
        ))}
      </div>

      {error && <p className="text-center text-red-600">{error}</p>}
      {data?.turfs.length === 0 && (
        <p className="text-center text-gray-500">কোনো মাঠ পাওয়া যায়নি</p>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {!data &&
          !error &&
          [1, 2, 3].map((n) => (
            <div key={n} className="h-64 animate-pulse rounded-3xl bg-gray-100" />
          ))}

        {data?.turfs.map((turf) => (
          <Link
            key={turf.id}
            href={`/turfs/${turf.id}`}
            className="group overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-md transition hover:-translate-y-2 hover:shadow-2xl"
          >
            {/* Card Field Image */}
            <div className="relative h-44 w-full overflow-hidden bg-emerald-900">
              <Image
                src={turf.image || "/turf-field.jpg"}
                alt={turf.name}
                fill
                unoptimized
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover object-center transition duration-500 group-hover:scale-105"
              />
              {/* Subtle dark gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/15" />

              <span className="absolute right-4 top-4 rounded-full bg-white/95 px-3 py-1 text-sm font-bold text-green-700 shadow">
                ৳{turf.pricePerHour}/ঘণ্টা
              </span>
            </div>

            <div className="p-5">
              <h3 className="text-lg font-bold">{turf.name}</h3>
              <p className="text-sm text-gray-500">📍 {turf.location}</p>
              <p className="mt-4 font-semibold text-green-600">
                Slot book করো{" "}
                <span className="inline-block transition group-hover:translate-x-2">
                  →
                </span>
              </p>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-10 flex items-center justify-center gap-4">
        <button
          disabled={page <= 1}
          onClick={() => setPage(page - 1)}
          className={pageButton}
        >
          ← আগের
        </button>
        <span className="text-sm text-gray-500">
          {page} / {data?.totalPages || 1}
        </span>
        <button
          disabled={page >= (data?.totalPages ?? 1)}
          onClick={() => setPage(page + 1)}
          className={pageButton}
        >
          পরের →
        </button>
      </div>
    </section>
  );
}