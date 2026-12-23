"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users as UsersIcon,
  ShieldCheck,
  UserCheck,
  Ban,
  Search,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

type Row = {
  id: string;
  name: string;
  email: string;
  role: string;
  isBlocked: boolean;
};

const roleBadgeStyles: Record<string, string> = {
  ADMIN: "bg-purple-50 text-purple-700 border-purple-200",
  OWNER: "bg-amber-50 text-amber-700 border-amber-200",
  PLAYER: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

export default function Users() {
  const [users, setUsers] = useState<Row[] | null>(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");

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

  const stats = useMemo(() => {
    if (!users) return { total: 0, active: 0, blocked: 0 };
    const blocked = users.filter((u) => u.isBlocked).length;
    return {
      total: users.length,
      active: users.length - blocked,
      blocked,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    if (!users) return [];
    return users.filter((u) => {
      const matchesRole = roleFilter === "ALL" || u.role === roleFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      return matchesRole && matchesSearch;
    });
  }, [users, search, roleFilter]);

  if (!users) {
    return (
      <div className="space-y-4 py-6">
        {error ? (
          <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        ) : (
          [1, 2, 3].map((n) => (
            <div key={n} className="h-20 animate-pulse rounded-2xl bg-gray-100" />
          ))
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Error Banner */}
      {error && (
        <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Top Summary Stats */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-4 shadow-xs">
          <div>
            <p className="text-xs font-medium text-gray-500">মোট User</p>
            <p className="mt-1 text-2xl font-bold text-gray-900">{stats.total}</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-600">
            <UsersIcon className="h-5 w-5" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-4 shadow-xs">
          <div>
            <p className="text-xs font-medium text-gray-500">Active</p>
            <p className="mt-1 text-2xl font-bold text-green-600">{stats.active}</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <UserCheck className="h-5 w-5" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-4 shadow-xs">
          <div>
            <p className="text-xs font-medium text-gray-500">Blocked</p>
            <p className="mt-1 text-2xl font-bold text-red-600">{stats.blocked}</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <Ban className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="নাম বা ইমেইল দিয়ে খুঁজুন..."
            className="w-full rounded-full border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-800 shadow-xs outline-none transition focus:border-green-500"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {["ALL", "PLAYER", "OWNER", "ADMIN"].map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => setRoleFilter(role)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                roleFilter === role
                  ? "bg-green-600 text-white shadow-xs"
                  : "border border-gray-200 bg-white text-gray-600 hover:border-green-300 hover:text-green-700"
              }`}
            >
              {role === "ALL" ? "সব" : role}
            </button>
          ))}
        </div>
      </div>

      {/* Users List */}
      <div className="space-y-3">
        {filteredUsers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50 py-10 text-center text-sm text-gray-500">
            কোনো ইউজার পাওয়া যায়নি
          </div>
        ) : (
          filteredUsers.map((u) => (
            <div
              key={u.id}
              className={`flex flex-col justify-between gap-4 rounded-2xl border bg-white p-4 shadow-xs transition hover:border-green-200 hover:shadow-md sm:flex-row sm:items-center ${
                u.isBlocked ? "border-red-200/80 bg-red-50/30" : "border-gray-200"
              }`}
            >
              {/* Left: Avatar + Info */}
              <div className="flex min-w-0 items-center gap-3.5">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold uppercase text-white shadow-xs ${
                    u.isBlocked
                      ? "bg-gray-400"
                      : "bg-gradient-to-br from-green-500 to-emerald-700"
                  }`}
                >
                  {u.name?.charAt(0) || "U"}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-bold text-gray-900">
                      {u.name}
                    </p>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                        roleBadgeStyles[u.role] || "bg-gray-100 text-gray-700 border-gray-200"
                      }`}
                    >
                      {u.role === "ADMIN" && <ShieldCheck className="h-3 w-3" />}
                      {u.role}
                    </span>
                    {u.isBlocked && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">
                        Blocked
                      </span>
                    )}
                  </div>
                  <p className="truncate text-xs text-gray-500">{u.email}</p>
                </div>
              </div>

              {/* Right: Role Select + Block/Unblock Button */}
              <div className="flex shrink-0 items-center gap-2.5">
                <select
                  value={u.role}
                  onChange={(e) => update(u.id, { role: e.target.value })}
                  className="cursor-pointer rounded-full border border-gray-200 bg-gray-50 px-3.5 py-1.5 text-xs font-semibold text-gray-700 outline-none transition hover:border-green-400 focus:border-green-500 focus:bg-white"
                >
                  <option value="PLAYER">PLAYER</option>
                  <option value="OWNER">OWNER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>

                <button
                  type="button"
                  onClick={() => update(u.id, { isBlocked: !u.isBlocked })}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    u.isBlocked
                      ? "bg-green-600 text-white hover:bg-green-700"
                      : "border border-red-200 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white"
                  }`}
                >
                  {u.isBlocked ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Unblock</span>
                    </>
                  ) : (
                    <>
                      <Ban className="h-3.5 w-3.5" />
                      <span>Block</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}