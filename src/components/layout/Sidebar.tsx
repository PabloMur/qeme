"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  LayoutDashboard,
  Wrench,
  ClipboardList,
  Settings,
  LogOut,
  Zap,
  ChevronRight,
  Bell,
  Brain,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/equipos",
    label: "Equipos",
    icon: Wrench,
  },
  {
    href: "/ordenes",
    label: "Órdenes de trabajo",
    icon: ClipboardList,
  },
  {
    href: "/alertas",
    label: "Alertas",
    icon: Bell,
  },
  {
    href: "/diagnostico",
    label: "Diagnóstico IA",
    icon: Brain,
    badge: "IA",
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <aside className="hidden md:flex flex-col w-60 min-h-screen bg-gray-950 text-white border-r border-gray-800">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-gray-800">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white">
          <Zap className="h-4 w-4 text-gray-900" />
        </div>
        <div className="leading-none">
          <p className="font-bold text-sm tracking-tight">QEME</p>
          <p className="text-[10px] text-gray-400 mt-0.5">Gestión Industrial</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {NAV_ITEMS.map(({ href, label, icon: Icon, badge }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                active
                  ? "bg-white text-gray-900"
                  : "text-gray-400 hover:text-white hover:bg-gray-800"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
              {badge && !active && (
                <span className="ml-auto text-[10px] font-bold tracking-wider text-gray-500 bg-gray-800 px-1.5 py-0.5 rounded">
                  {badge}
                </span>
              )}
              {active && (
                <ChevronRight className="h-3.5 w-3.5 ml-auto text-gray-500" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="border-t border-gray-800 px-3 py-4 space-y-0.5">
        <Link
          href="/configuracion"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
        >
          <Settings className="h-4 w-4" />
          Configuración
        </Link>

        <div className="px-3 py-3">
          <div className="flex items-center gap-2 mb-3">
            <div className="h-7 w-7 rounded-full bg-gray-700 flex items-center justify-center text-xs font-semibold text-gray-300">
              {session?.user?.name?.[0] ?? "U"}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-white truncate">
                {session?.user?.name ?? "Usuario"}
              </p>
              <p className="text-[10px] text-gray-500 truncate">
                {session?.user?.email}
              </p>
            </div>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex w-full items-center gap-2 text-xs text-gray-500 hover:text-red-400 transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            Cerrar sesión
          </button>
        </div>
      </div>
    </aside>
  );
}
