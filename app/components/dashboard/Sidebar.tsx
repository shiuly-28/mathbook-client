"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { User } from "../components/dashboard/user";


const menu = {
  PLAYER: [["/dashboard", "আমার Booking"], ["/#turfs", "মাঠ খোঁজো"]],
  OWNER: [["/dashboard", "Booking Request"], ["/dashboard/turfs", "আমার মাঠ"]],
  ADMIN: [["/dashboard", "Payments"], ["/dashboard/users", "Users"]],
};

export default function Sidebar({ user }: { user: User }) {
  const path = usePathname();

  return (
    <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-4 shadow-sm md:sticky md:top-24 md:min-h-[70vh] md:w-60">
      <div className="mb-4 border-b border-gray-200 pb-4">
        <p className="font-bold">{user.name}</p>
        <p className="text-sm text-green-600">{user.role}</p>
      </div>
      <nav className="flex flex-wrap gap-2 md:flex-col">
        {menu[user.role].map(([href, label]) => (
          <Link key={href} href={href}
            className={`rounded-lg px-4 py-2 ${path === href ? "bg-green-600 text-white" : "text-gray-700 hover:bg-green-50"}`}>
            {label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}