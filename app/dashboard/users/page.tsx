"use client";
import { useCallback, useEffect, useState } from "react";

type Row = { id: string; name: string; email: string; role: string; isBlocked: boolean };

export default function Users() {
  const [users, setUsers] = useState<Row[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    fetch("/api/admin/users")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((json) => setUsers(json.data))
      .catch(() => setError("শুধু Admin দেখতে পারবে"));
  }, []);
  useEffect(load, [load]);

  async function update(id: string, data: object) {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    setError(res.ok ? "" : (await res.json()).message);
    load();
  }

  if (!users) return <p>{error || "Loading..."}</p>;

  return (
    <>
      {error && <p className="mb-3 text-red-600">{error}</p>}
      <p className="mb-3 font-bold">মোট User: {users.length}</p>
      <div className="space-y-3">
        {users.map((u) => (
          <div key={u.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border p-4">
            <p className="break-all">{u.name} · {u.email}</p>
            <div className="flex gap-2">
              <select value={u.role} onChange={(e) => update(u.id, { role: e.target.value })} className="rounded border p-1">
                <option>PLAYER</option><option>OWNER</option><option>ADMIN</option>
              </select>
              <button onClick={() => update(u.id, { isBlocked: !u.isBlocked })}
                className={u.isBlocked ? "text-green-600" : "text-red-600"}>
                {u.isBlocked ? "Unblock" : "Block"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}