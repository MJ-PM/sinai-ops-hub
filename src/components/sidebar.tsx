"use client";

import Link from "next/link";
import { useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  HeartHandshake,
  CalendarClock,
  FileText,
  LogOut,
  FlaskConical,
  RotateCcw,
} from "lucide-react";
import { Logo } from "@/components/brand";
import { signOut } from "@/app/actions";
import { renewalsAwareOverdueCount, resetDemoData, useDemoOverrides } from "@/lib/demo-store";
import { cn } from "@/lib/utils";

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/staff", label: "Staff Centre", icon: Users },
  { href: "/clients", label: "Clients", icon: HeartHandshake },
  { href: "/expiry", label: "Expiry Tracker", icon: CalendarClock },
  { href: "/reports", label: "Audit & Reports", icon: FileText },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const overrides = useDemoOverrides();
  const alertCount = useMemo(() => renewalsAwareOverdueCount(overrides), [overrides]);

  async function handleSignOut() {
    await signOut();
    router.push("/login");
    router.refresh();
  }

  function handleReset() {
    resetDemoData();
    router.refresh();
  }

  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-brand">
      <div className="px-5 pt-6 pb-4">
        <Logo />
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2">
        {NAV_ITEMS.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors",
                active
                  ? "bg-white/15 text-white"
                  : "text-white/75 hover:bg-white/10 hover:text-white"
              )}
            >
              <item.icon className="h-[18px] w-[18px]" />
              <span className="flex-1">{item.label}</span>
              {item.href === "/expiry" && alertCount > 0 && (
                <span className="rounded-full bg-bad px-2 py-0.5 text-xs font-bold text-white">
                  {alertCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="px-4 pb-4">
        <div className="mb-3 flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs text-white/85">
          <FlaskConical className="h-4 w-4 shrink-0" />
          Demo mode - sample data, not live records
        </div>
        <button
          onClick={handleReset}
          className="mb-1 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-semibold text-white/60 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset demo data
        </button>
        <button
          onClick={handleSignOut}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-white/75 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <LogOut className="h-[18px] w-[18px]" />
          Sign out
        </button>
      </div>
    </aside>
  );
}