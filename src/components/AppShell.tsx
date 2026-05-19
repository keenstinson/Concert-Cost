"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Disc3,
  Heart,
  LayoutDashboard,
  ListMusic,
  LogOut,
  MapPin,
  MessageSquare,
  MoreHorizontal,
  PlusCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ThemeSelector } from "@/components/ThemeSelector";

const PRIMARY_NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/add", label: "Add", icon: PlusCircle },
  { href: "/concerts", label: "Concerts", icon: ListMusic },
] as const;

const MORE_NAV = [
  { href: "/library", label: "My Library", icon: Heart },
  { href: "/near-me", label: "Near Me", icon: MapPin },
  { href: "/community", label: "Community", icon: MessageSquare },
] as const;

function isActive(pathname: string, href: string) {
  if (href === "/community") {
    return pathname === "/community" || pathname.startsWith("/community/");
  }
  return pathname === href;
}

export function AppShell({
  children,
  userEmail,
}: {
  children: React.ReactNode;
  userEmail: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const moreActive = MORE_NAV.some((n) => isActive(pathname, n.href));

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-base-200">
      <header className="navbar border-b border-base-300/50 bg-base-100 shadow-sm">
        <div className="navbar-start gap-2 px-2 sm:px-4">
          <Disc3 className="hidden h-7 w-7 text-primary sm:block" aria-hidden />
          <div>
            <h1 className="text-lg font-bold sm:text-xl">Concert Cost Tracker</h1>
            <p className="hidden text-xs text-base-content/70 md:block">
              Track spending, fun, and value for every show
            </p>
          </div>
        </div>
        <div className="navbar-end gap-2 px-2 sm:px-4">
          <ThemeSelector className="hidden lg:flex" compact />
          <span
            className="hidden max-w-[10rem] truncate text-xs text-base-content/70 xl:inline"
            title={userEmail}
          >
            {userEmail}
          </span>
          <button
            type="button"
            className="btn btn-ghost btn-sm gap-1"
            onClick={handleLogout}
            aria-label="Log out"
          >
            <LogOut className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">Log out</span>
          </button>
        </div>
      </header>

      <div className="flex items-center justify-between gap-2 border-b border-base-300/50 bg-base-100 px-3 py-2 lg:hidden">
        <ThemeSelector compact />
        <span className="truncate text-xs text-base-content/70" title={userEmail}>
          {userEmail}
        </span>
      </div>

      <nav className="mx-auto mt-4 hidden max-w-6xl flex-wrap justify-center gap-2 px-4 md:flex">
        <div className="tabs tabs-boxed gap-1 bg-base-100 p-1 shadow-sm">
          {PRIMARY_NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`tab gap-2 font-medium ${isActive(pathname, href) ? "tab-active" : ""}`}
            >
              <Icon className="h-4 w-4" aria-hidden />
              {label}
            </Link>
          ))}
        </div>
        <div className="tabs tabs-boxed gap-1 bg-base-100 p-1 shadow-sm">
          {MORE_NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`tab gap-2 font-medium ${isActive(pathname, href) ? "tab-active" : ""}`}
            >
              <Icon className="h-4 w-4" aria-hidden />
              {label}
            </Link>
          ))}
        </div>
      </nav>

      <nav className="btm-nav btm-nav-md btm-nav-safe fixed bottom-0 left-0 right-0 z-40 border-t border-base-300 bg-base-100 md:hidden">
        {PRIMARY_NAV.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={isActive(pathname, href) ? "active text-primary" : ""}
          >
            <Icon className="h-5 w-5" aria-hidden />
            <span className="btm-nav-label text-xs">{label}</span>
          </Link>
        ))}
        <div
          className={`dropdown dropdown-top dropdown-end ${moreActive ? "text-primary" : ""}`}
        >
          <div tabIndex={0} role="button" className="flex flex-col items-center gap-0.5">
            <MoreHorizontal className="h-5 w-5" aria-hidden />
            <span className="btm-nav-label text-xs">More</span>
          </div>
          <ul
            tabIndex={0}
            className="dropdown-content menu z-50 mb-2 w-52 rounded-box border border-base-300 bg-base-100 p-2 shadow-lg"
          >
            {MORE_NAV.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  className={isActive(pathname, href) ? "active font-semibold" : ""}
                >
                  <Icon className="h-4 w-4" aria-hidden />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <main className="container mx-auto max-w-6xl px-4 py-6 pb-28 sm:px-6 md:pb-8">
        {children}
      </main>
    </div>
  );
}
