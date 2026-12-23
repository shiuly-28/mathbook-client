import Link from "next/link";

export default async function Payment({ params }: { params: Promise<{ result: string }> }) {
  const { result } = await params;
  return (
    <div className="p-16 text-center">
      <h1 className="text-2xl font-bold">
        {result === "success" ? "✅ Payment সফল হয়েছে" : "❌ Payment হয়নি"}
      </h1>
      <Link href="/dashboard" className="mt-4 inline-block text-green-600">আমার Booking দেখো</Link>
    </div>
  );
}