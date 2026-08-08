"use client";

import Link from "next/link";
import { useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { Search, BookOpen, Menu, X, LayoutGrid, LogOut, ShoppingCart, Bell } from "lucide-react";
import { Badge } from "@/components/ui";

export function Navbar({ initialUnreadCount = 0 }: { initialUnreadCount?: number }) {
  const { data: session } = useSession();
  const user = session?.user;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const homeHref = user?.role === "ADMIN" ? "/admin" : "/";
  const dashboardHref =
    user?.role === "ADMIN" ? "/admin" : user?.role === "INSTRUCTOR" ? "/instructor/dashboard" : "/student/dashboard";

  return (
    <header className="sticky top-0 z-30 border-b border-appborder bg-white">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3 sm:px-6">
        <Link href={homeHref} className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cobalt">
            <BookOpen size={17} color="#fff" />
          </div>
          <span className="font-display text-xl font-semibold text-ink">AsceLearn</span>
        </Link>

        {user?.role !== "ADMIN" && (
          <form action="/courses" className="relative hidden max-w-md flex-1 md:block">
            <Search size={16} className="pointer-events-none absolute left-3 top-3 text-inksoft" />
            <input
              name="q"
              placeholder="Search courses, skills, instructors"
              className="w-full rounded-lg border-[1.5px] border-appborder bg-appbg py-2.5 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt"
            />
          </form>
        )}

        <nav className="ml-auto hidden items-center gap-5 text-sm font-semibold text-inksoft md:flex">
          {user?.role !== "INSTRUCTOR" && user?.role !== "ADMIN" && (
            <Link href="/courses" className="hover:text-cobalt">Browse</Link>
          )}
          {user?.role === "STUDENT" && <Link href="/student/dashboard" className="hover:text-cobalt">My Learning</Link>}
          {user?.role === "STUDENT" && (
            <Link href="/cart" className="flex items-center gap-1 hover:text-cobalt" aria-label="Cart">
              <ShoppingCart size={16} />
            </Link>
          )}
          {user && (
            <Link href="/notifications" className="relative flex items-center hover:text-cobalt" aria-label="Notifications">
              <Bell size={16} />
              {initialUnreadCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">
                  {initialUnreadCount > 9 ? "9+" : initialUnreadCount}
                </span>
              )}
            </Link>
          )}
          {user?.role === "INSTRUCTOR" && <Link href="/instructor/dashboard" className="hover:text-cobalt">Teach Dashboard</Link>}

          {!user ? (
            <div className="flex items-center gap-2">
              <Link href="/login" className="rounded-lg border-[1.5px] border-appborder px-4 py-2 hover:border-cobalt hover:bg-cobaltsoft">Log in</Link>
              <Link href="/signup" className="rounded-lg bg-cobalt px-4 py-2 text-white hover:bg-cobaltdark">Sign up</Link>
            </div>
          ) : (
            <div className="relative">
              <button onClick={() => setMenuOpen((v) => !v)} className="flex h-9 w-9 items-center justify-center rounded-full bg-cobaltsoft font-bold text-cobaltdark">
                {user.name?.charAt(0).toUpperCase()}
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-11 w-52 rounded-lg border border-appborder bg-white p-1.5 shadow-xl">
                  <div className="mb-1 border-b border-appborder px-3 py-2">
                    <div className="text-sm font-bold text-ink">{user.name}</div>
                    <div className="text-xs text-inksoft">{user.email}</div>
                    <div className="mt-1.5"><Badge>{user.role}</Badge></div>
                  </div>
                  <Link href={dashboardHref} onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold text-ink hover:bg-appbg">
                    <LayoutGrid size={15} /> Dashboard
                  </Link>
                  <button onClick={() => signOut({ callbackUrl: "/" })} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-semibold text-ink hover:bg-appbg">
                    <LogOut size={15} /> Log out
                  </button>
                </div>
              )}
            </div>
          )}
        </nav>

        <button onClick={() => setMobileOpen((v) => !v)} className="ml-auto flex h-10 w-10 items-center justify-center rounded-lg border border-appborder md:hidden" aria-label="Menu">
          {mobileOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-appborder bg-white px-4 py-4 md:hidden">
          <form action="/courses" className="relative mb-4">
            <Search size={16} className="pointer-events-none absolute left-3 top-3 text-inksoft" />
            <input name="q" placeholder="Search courses" className="w-full rounded-lg border-[1.5px] border-appborder bg-appbg py-2.5 pl-9 pr-3 text-sm" />
          </form>
          <div className="flex flex-col gap-1 text-sm font-semibold">
            {user?.role !== "INSTRUCTOR" && user?.role !== "ADMIN" && <Link href="/courses" className="rounded-md px-3 py-2.5 hover:bg-appbg">Browse</Link>}
            {user?.role === "STUDENT" && <Link href="/student/dashboard" className="rounded-md px-3 py-2.5 hover:bg-appbg">My Learning</Link>}
            {user?.role === "INSTRUCTOR" && <Link href="/instructor/dashboard" className="rounded-md px-3 py-2.5 hover:bg-appbg">Teach Dashboard</Link>}
            {user?.role === "ADMIN" && <Link href="/admin" className="rounded-md px-3 py-2.5 hover:bg-appbg">Admin Panel</Link>}
            {!user ? (
              <div className="mt-2 flex gap-2">
                <Link href="/login" className="flex-1 rounded-lg border-[1.5px] border-appborder px-4 py-2.5 text-center">Log in</Link>
                <Link href="/signup" className="flex-1 rounded-lg bg-cobalt px-4 py-2.5 text-center text-white">Sign up</Link>
              </div>
            ) : (
              <button onClick={() => signOut({ callbackUrl: "/" })} className="mt-2 rounded-md px-3 py-2.5 text-left hover:bg-appbg">Log out</button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
