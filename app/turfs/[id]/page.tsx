"use client";
import { useParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

type Turf = { name: string; location: string; pricePerHour: number };
const input = "rounded-lg border border-gray-300 p-3";

export default function TurfDetails() {
  const { id } = useParams<{ id: string }>();
  const [turf, setTurf] = useState<Turf | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`/api/turfs/${id}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(setTurf)
      .catch(() => setMessage("মাঠ পাওয়া যায়নি"));
  }, [id]);

  async function book(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setLoading(true);
    setMessage("");
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ turfId: id, date: form.get("date"), startHour: Number(form.get("startHour")) }),
    });
    if (res.status === 401) {
      location.href = `/login?next=/turfs/${id}`;
      return;
    }
    const json = await res.json();
    if (res.ok) {
      location.href = json.data.url;
      return;
    }
    setMessage(res.status === 403 ? "শুধু Player account দিয়ে book করা যায়" : json.message);
    setLoading(false);
  }

  if (!turf) return <p className="p-6">{message || "Loading..."}</p>;

  return (
    <div className="mx-auto max-w-md p-4 py-10">
      <div className="rounded-2xl border border-gray-200 p-6 shadow-lg">
        <h1 className="text-2xl font-bold">{turf.name}</h1>
        <p className="text-gray-600">{turf.location}</p>
        <p className="mt-2 text-xl font-semibold text-green-600">৳{turf.pricePerHour} / ঘণ্টা</p>

         <div className="mt-4 rounded-lg bg-green-50 p-4 text-sm text-gray-700">
          <h2 className="mb-2 font-bold">Booking-এর তথ্য</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>খোলা: সকাল ৬টা থেকে রাত ১১টা</li>
            <li>প্রতি slot ১ ঘণ্টা</li>
            <li>SSLCommerz দিয়ে online payment</li>
            <li>Payment-এর পর owner approve করবেন</li>
            <li>Payment না হলে ৩০ মিনিট পর পরবর্তী booking-এর সময় slot ছেড়ে দেওয়া হয়</li>
          </ul>
        </div>

        <form onSubmit={book} className="mt-6 flex flex-col gap-3">
          <input type="date" name="date" required className={input} />
          <fieldset>
  <legend className="mb-2 font-semibold">🕒 সময় বেছে নাও</legend>
  <div className="grid grid-cols-3 gap-2">
    {Array.from({ length: 17 }, (_, i) => i + 6).map((h) => (
      <label key={h} className="cursor-pointer">
        <input type="radio" name="startHour" value={h} required className="peer sr-only" />
        <span className="block rounded-lg border border-gray-200 py-2 text-center text-sm transition hover:border-green-500 peer-checked:border-green-600 peer-checked:bg-green-600 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-green-400">
          {h}:00
        </span>
      </label>
    ))}
  </div>
</fieldset>
          {message && <p className="text-red-600">{message}</p>}
          <button disabled={loading} className="rounded-lg bg-green-600 p-3 text-white disabled:opacity-60">
            {loading ? "Loading..." : "Book ও Pay করো"}
          </button>
        </form>
      </div>
    </div>
  );
}