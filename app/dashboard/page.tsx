"use client";
import { useCallback, useEffect, useState } from "react";
import { useUser } from "../components/dashboard/user";

type Booking = {
  id: string; date: string; startHour: number; amount: number; status: string;
  turf: { name: string }; user: { name: string };
};

const paid = ["PAID", "APPROVED", "COMPLETED"];
const perPage = 5;

const badge: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-700",
  PAID: "bg-blue-100 text-blue-700",
  APPROVED: "bg-green-100 text-green-700",
  COMPLETED: "bg-purple-100 text-purple-700",
  CANCELLED: "bg-red-100 text-red-700",
};

const button = "rounded-lg px-4 py-2 text-sm font-medium transition";
const solid = `${button} text-white`;
const pageButton = "rounded-lg border px-4 py-2 disabled:opacity-40";

export default function Dashboard() {
  const { name, role } = useUser();
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);

  const load = useCallback(() => {
    fetch("/api/bookings")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((json) => setBookings(json.data))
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
  }

  const change = (id: string, status: string) => send(`/api/bookings/${id}/status`, "PATCH", { status });
  const manage = (url: string, method: string) => confirm("নিশ্চিত?") && send(url, method);

  if (!bookings) return <p className="p-4">{error || "Loading..."}</p>;

  const total = bookings.filter((b) => paid.includes(b.status)).reduce((sum, b) => sum + b.amount, 0);
  const stats = [
    { label: "মোট Booking", value: bookings.length, color: "from-green-500 to-green-700" },
    { label: "Pending", value: bookings.filter((b) => b.status === "PENDING").length, color: "from-amber-500 to-orange-600" },
    { label: role === "PLAYER" ? "মোট খরচ" : "মোট আয়", value: `৳${total}`, color: "from-sky-500 to-blue-700" },
  ];

  const pages = Math.max(1, Math.ceil(bookings.length / perPage));
  const current = Math.min(page, pages);
  const shown = bookings.slice((current - 1) * perPage, current * perPage);

  return (
    <>
      <h1 className="text-2xl font-bold">স্বাগতম, {name}</h1>
      <p className="mb-6 text-gray-500">তোমার booking-এর সারসংক্ষেপ</p>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className={`rounded-2xl bg-gradient-to-br p-5 text-white shadow-md ${s.color}`}>
            <p className="text-sm opacity-90">{s.label}</p>
            <p className="mt-1 text-3xl font-bold">{s.value}</p>
          </div>
        ))}
      </div>

      {error && <p className="mb-3 rounded-lg bg-red-50 p-3 text-red-600">{error}</p>}
      {bookings.length === 0 && (
        <p className="rounded-2xl border border-dashed border-gray-300 p-10 text-center text-gray-500">
          এখনো কোনো booking নেই
        </p>
      )}

      <div className="space-y-3">
        {shown.map((b) => (
          <div key={b.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-bold">{b.turf.name}</h2>
                <span className={`rounded-full px-3 py-0.5 text-xs font-semibold ${badge[b.status]}`}>{b.status}</span>
              </div>
              <p className="mt-1 text-sm text-gray-500">
                 {b.date.slice(0, 10)} · 🕒 {b.startHour}:00{role !== "PLAYER" && ` · 👤 ${b.user.name}`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <p className="text-lg font-bold text-green-600">৳{b.amount}</p>

              {role === "OWNER" && b.status === "PAID" && (
                <>
                  <button onClick={() => change(b.id, "APPROVED")} className={`${solid} bg-green-600 hover:bg-green-700`}>Approve</button>
                  <button onClick={() => change(b.id, "CANCELLED")} className={`${solid} bg-red-600 hover:bg-red-700`}>Decline</button>
                </>
              )}
              {role === "OWNER" && b.status === "APPROVED" && (
                <button onClick={() => change(b.id, "COMPLETED")} className={`${solid} bg-blue-600 hover:bg-blue-700`}>Complete</button>
              )}
              {role === "PLAYER" && b.status === "PENDING" && (
                <>
                  <button onClick={() => manage(`/api/bookings/${b.id}/cancel`, "PATCH")}
                    className={`${button} border border-orange-400 text-orange-600 hover:bg-orange-50`}>
                    Booking বাতিল
                  </button>
                  <button onClick={() => manage(`/api/bookings/${b.id}`, "DELETE")}
                    className={`${solid} bg-red-600 hover:bg-red-700`}>
                    মুছে ফেলো
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {pages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <button disabled={current <= 1} onClick={() => setPage(current - 1)} className={pageButton}>← আগের</button>
          <span className="text-sm text-gray-500">{current} / {pages}</span>
          <button disabled={current >= pages} onClick={() => setPage(current + 1)} className={pageButton}>পরের →</button>
        </div>
      )}
    </>
  );
}