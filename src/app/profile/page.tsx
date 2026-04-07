import AppShell from "@/components/AppShell";
import { ChevronRight, Bell, Shield, Moon, HelpCircle, LogOut } from "lucide-react";

const menuSections = [
  {
    title: "Preferences",
    items: [
      { icon: Bell, label: "Notifications", value: "On" },
      { icon: Moon, label: "Dark mode", value: "Always" },
    ],
  },
  {
    title: "Account",
    items: [
      { icon: Shield, label: "Privacy", value: null },
      { icon: HelpCircle, label: "Help & Support", value: null },
    ],
  },
];

const profileStats = [
  { label: "Height", value: "182 cm" },
  { label: "Weight", value: "80 kg" },
  { label: "Goal", value: "Hypertrophy" },
];

export default function ProfilePage() {
  return (
    <AppShell>
      <div className="px-5 pt-12 pb-4">
        {/* Avatar + name */}
        <div className="flex flex-col items-center mb-10">
          <div className="w-20 h-20 rounded-full bg-[#1a1a1a] border border-[#333] flex items-center justify-center mb-4 text-2xl font-semibold">
            G
          </div>
          <h1 className="text-xl font-semibold">Gabriel</h1>
          <p className="text-[#555] text-sm mt-0.5">gabriel@example.com</p>
          <button className="mt-4 px-5 py-2 rounded-full border border-[#333] text-xs font-medium text-[#888] hover:border-[#555] hover:text-white transition-colors">
            Edit profile
          </button>
        </div>

        {/* Body stats */}
        <div className="bg-[#111] border border-[#222] rounded-2xl p-4 mb-8">
          <div className="grid grid-cols-3 divide-x divide-[#222]">
            {profileStats.map(({ label, value }) => (
              <div key={label} className="flex flex-col items-center px-3 first:pl-0 last:pr-0">
                <span className="text-sm font-semibold">{value}</span>
                <span className="text-[10px] text-[#555] uppercase tracking-wider mt-0.5">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Menu sections */}
        {menuSections.map((section) => (
          <div key={section.title} className="mb-6">
            <h2 className="text-xs text-[#555] uppercase tracking-widest mb-2 font-medium px-1">
              {section.title}
            </h2>
            <div className="bg-[#111] border border-[#222] rounded-2xl overflow-hidden">
              {section.items.map(({ icon: Icon, label, value }, i) => (
                <button
                  key={label}
                  className={`w-full flex items-center justify-between px-4 py-4 hover:bg-white/[0.03] transition-colors ${
                    i !== 0 ? "border-t border-[#1a1a1a]" : ""
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon size={16} className="text-[#555]" />
                    <span className="text-sm">{label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {value && (
                      <span className="text-xs text-[#555]">{value}</span>
                    )}
                    <ChevronRight size={14} className="text-[#333]" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}

        {/* Logout */}
        <button className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl border border-[#222] text-[#555] hover:text-white hover:border-[#444] transition-colors text-sm font-medium mt-2">
          <LogOut size={15} />
          Sign out
        </button>
      </div>
    </AppShell>
  );
}
