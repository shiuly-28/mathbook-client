"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { UserContext, type User } from "@/app/components/dashboard/user";
import Sidebar from "../components/dashboard/Sidebar";


export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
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
        <Sidebar user={user} />
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </UserContext.Provider>
  );
}