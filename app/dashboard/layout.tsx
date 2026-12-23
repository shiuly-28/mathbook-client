"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { UserContext, type User } from "@/app/components/dashboard/user";

const menu = {
  PLAYER: [["/dashboard", "আমার Booking"]],
  OWNER: [["/dashboard", "Booking Request"], ["/dashboard/turfs", "আমার মাঠ"]],
  ADMIN: [["/dashboard", "Payments"], ["/dashboard/users", "Users"]],
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const path = usePathname();
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((json) => setUser(json.data))
      .catch(() => router.replace(`/login?next=${location.pathname}`));
  }, [router]);

  if (!user) return <p className="p-6">Loading...</p>;

  return (
    <UserContext.Provider value={user}>
      <div className="mx-auto flex max-w-6xl flex-col gap-6 p-4 md:flex-row">
        <aside className="flex gap-2 md:w-48 md:flex-col">
          {menu[user.role].map(([href, label]) => (
            <Link key={href} href={href}
              className={`rounded-lg px-4 py-2 ${path === href ? "bg-green-600 text-white" : "bg-gray-100"}`}>
              {label}
            </Link>
          ))}
        </aside>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </UserContext.Provider>
  );
}