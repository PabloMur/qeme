"use client";

import { Bell, Menu } from "lucide-react";
import { useSession } from "next-auth/react";

interface TopBarProps {
  title?: string;
}

export function TopBar({ title }: TopBarProps) {
  const { data: session } = useSession();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-gray-200 bg-white px-4 md:px-6">
      <div className="flex items-center gap-3">
        <button className="md:hidden p-1.5 rounded-md text-gray-500 hover:bg-gray-100">
          <Menu className="h-5 w-5" />
        </button>
        {title && (
          <h2 className="text-sm font-semibold text-gray-600 hidden md:block">
            {title}
          </h2>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button className="relative p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors">
          <Bell className="h-4 w-4" />
          <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500" />
        </button>
        <div className="h-7 w-7 rounded-full bg-gray-900 flex items-center justify-center text-xs font-semibold text-white">
          {session?.user?.name?.[0] ?? "U"}
        </div>
      </div>
    </header>
  );
}
