"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  LayoutDashboard,
  LogOut,
  User,
  LogIn,
  UserPlus,
  ChevronDown,
  MapPin,
} from "lucide-react";

export default function Navbar() {
  const path = usePathname();
  const [user, setUser] = useState<{ name: string; email?: string } | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => setUser(json?.data ?? null))
      .catch(() => setUser(null));
  }, [path]);

  // ড্রপডাউনের বাইরে ক্লিক করলে বন্ধ হবে
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function logout() {
    setDropdownOpen(false);
    await fetch("/api/auth/logout", { method: "POST" });
    location.href = "/";
  }

  const navLinks = [
    { label: "Home", href: "/", icon: <Home className="h-3.5 w-3.5" /> },
    { label: "Turfs", href: "/turfs", icon: <MapPin className="h-3.5 w-3.5" /> },
  ];

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        {/* Left: Brand Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-2 text-xl font-bold text-green-700">
          <img src="/logo1.jpg" alt="MathBook logo" className="h-9 w-9" />
          <span>মাঠবুক</span>
        </Link>

        {/* Center: Pill Navigation (Original White/Green Theme) */}
        <div className="order-last flex w-full items-center justify-center gap-1 rounded-full border border-gray-200 bg-gray-100/80 px-1.5 py-1 sm:order-none sm:w-auto">
          {navLinks.map((item) => {
            const isActive = item.href === "/" ? path === "/" : path.startsWith(item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? "bg-green-600 text-white shadow-xs"
                    : "text-gray-700 hover:bg-white hover:text-green-600"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Right: User Dropdown / Auth Buttons */}
        <div className="flex shrink-0 items-center gap-2">
          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-full border border-gray-200 bg-white py-1 pl-1.5 pr-3 text-xs font-semibold text-gray-700 shadow-xs transition hover:border-green-300 hover:text-green-700"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-green-600 text-xs font-bold uppercase text-white">
                  {user.name?.charAt(0) || <User className="h-3.5 w-3.5" />}
                </span>
                <span className="hidden max-w-[100px] truncate sm:inline">
                  {user.name}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-gray-500 transition-transform duration-200 ${
                    dropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Dropdown Menu */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-gray-200 bg-white py-1.5 shadow-lg">
                  <div className="border-b border-gray-100 px-3.5 py-2">
                    <p className="truncate text-xs font-bold text-gray-900">{user.name}</p>
                    {user.email && (
                      <p className="truncate text-[11px] text-gray-500">{user.email}</p>
                    )}
                  </div>

                  <Link
                    href="/dashboard"
                    onClick={() => setDropdownOpen(false)}
                    className={`flex items-center gap-2 px-3.5 py-2 text-xs font-medium transition ${
                      path === "/dashboard"
                        ? "bg-green-50 font-semibold text-green-600"
                        : "text-gray-700 hover:bg-gray-50 hover:text-green-600"
                    }`}
                  >
                    <LayoutDashboard className="h-3.5 w-3.5" />
                    <span>Dashboard</span>
                  </Link>

                  <button
                    type="button"
                    onClick={logout}
                    className="flex w-full items-center gap-2 px-3.5 py-2 text-left text-xs font-medium text-red-600 transition hover:bg-red-50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className={`flex items-center gap-1.5 rounded-full border border-gray-200 px-3.5 py-1.5 text-xs font-semibold transition ${
                  path === "/login"
                    ? "border-green-300 bg-green-50 text-green-600"
                    : "text-gray-700 hover:border-green-300 hover:text-green-600"
                }`}
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Login</span>
              </Link>
              <Link
                href="/register"
                className="flex items-center gap-1.5 rounded-full bg-green-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-green-700"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Register</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}