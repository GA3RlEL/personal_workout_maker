"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Dumbbell, Plus, BarChart2, User } from "lucide-react";

const navItems = [
  { href: "/", icon: Home, label: "Home" },
  { href: "/workouts", icon: Dumbbell, label: "Workouts" },
  { href: "/create", icon: Plus, label: "Create", primary: true },
  { href: "/progress", icon: BarChart2, label: "Progress" },
  { href: "/profile", icon: User, label: "Profile" },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[#0a0a0a] border-t border-[#222]">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {navItems.map(({ href, icon: Icon, label, primary }) => {
          const active = pathname === href;
          if (primary) {
            return (
              <Link
                key={href}
                href={href}
                className="flex flex-col items-center justify-center -mt-5"
              >
                <span className="flex items-center justify-center w-14 h-14 rounded-full bg-white text-black shadow-lg shadow-white/10 hover:bg-neutral-200 transition-colors">
                  <Icon size={24} strokeWidth={2.5} />
                </span>
              </Link>
            );
          }
          return (
            <Link
              key={href}
              href={href}
              className="flex flex-col items-center justify-center gap-1 flex-1 py-2"
            >
              <Icon
                size={20}
                strokeWidth={active ? 2.5 : 1.5}
                className={active ? "text-white" : "text-[#555]"}
              />
              <span
                className={`text-[10px] font-medium ${
                  active ? "text-white" : "text-[#555]"
                }`}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
      {/* iOS safe area */}
      <div className="h-safe-area-inset-bottom bg-[#0a0a0a]" />
    </nav>
  );
}
