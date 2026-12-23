"use client";
import { useCallback, useEffect, useState } from "react";
import { useUser } from "../components/dashboard/user";


type Booking = {
  id: string; date: string; startHour: number; amount: number; status: string;
  turf: { name: string }; user: { name: string };
};
const paid = ["PAID", "APPROVED", "COMPLETED"];

export default function Dashboard() {
  const { role } = useUser();
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    fetch("/api/bookings")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((json) => setBookings(json.data))
      .catch(() => setError("Data আনা যায়নি"));
  }, []);
  useEffect(load, [load]);

  async function change(id: string, status: string) {
    const res = await fetch(`/api/bookings/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setError(res.ok ? "" : (await res.json()).message);
    load();
  }

  if (!bookings) return <p>{error || "Loading..."}</p>;

  const total = bookings.filter((b) => paid.includes(b.status)).reduce((sum, b) => sum + b.amount, 0);
  const stats = [
    ["মোট Booking", bookings.length],
    ["Pending", bookings.filter((b) => b.status === "PENDING").length],
    [role === "PLAYER" ? "মোট খরচ" : "মোট আয়", `৳${total}`],
  ];
  const button = "rounded px-3 py-1 text-sm text-white";

  return (
    <>
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {stats.map(([label, value]) => (
          <div key={label} className="rounded-xl border p-4">
            <p className="text-gray-500">{label}</p>
            <p className="text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>
      {error && <p className="mb-3 text-red-600">{error}</p>}
      {bookings.length === 0 && <p>এখনো কোনো booking নেই</p>}
      <div className="space-y-3">
        {bookings.map((b) => (
          <div key={b.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border p-4">
            <div>
              <p className="font-bold">{b.turf.name}</p>
              <p className="text-sm text-gray-600">
                {b.date.slice(0, 10)} · {b.startHour}:00 · ৳{b.amount}{role !== "PLAYER" && ` · ${b.user.name}`}
              </p>
            </div>
            <span className="rounded-full bg-gray-100 px-3 py-1 text-sm">{b.status}</span>
            {role === "OWNER" && b.status === "PAID" && (
              <div className="flex gap-2">
                <button onClick={() => change(b.id, "APPROVED")} className={`${button} bg-green-600`}>Approve</button>
                <button onClick={() => change(b.id, "CANCELLED")} className={`${button} bg-red-600`}>Cancel</button>
              </div>
            )}
            {role === "OWNER" && b.status === "APPROVED" && (
              <button onClick={() => change(b.id, "COMPLETED")} className={`${button} bg-blue-600`}>Complete</button>
            )}
          </div>
        ))}
      </div>
    </>
  );
}