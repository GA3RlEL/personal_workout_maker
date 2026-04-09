"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/AppShell";
import { ChevronRight, Bell, Shield, Moon, HelpCircle, LogOut } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Database } from "@/lib/database.types";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];

const goalLabel: Record<string, string> = {
  lose: "Lose weight",
  maintain: "Maintain",
  gain: "Build muscle",
};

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

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      setEmail(user.email ?? null);

      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (data) setProfile(data);
      setLoading(false);
    };

    load();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  const initials = profile?.first_name
    ? profile.first_name[0].toUpperCase()
    : "?";

  const fullName = [profile?.first_name, profile?.last_name]
    .filter(Boolean)
    .join(" ") || "—";

  const profileStats = [
    {
      label: "Height",
      value: profile?.height_cm ? `${profile.height_cm} cm` : "—",
    },
    {
      label: "Weight",
      value: profile?.weight_kg ? `${profile.weight_kg} kg` : "—",
    },
    {
      label: "Goal",
      value: profile?.goal ? goalLabel[profile.goal] ?? profile.goal : "—",
    },
  ];

  if (loading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="w-8 h-8 rounded-full border-2 border-[#333] border-t-white animate-spin" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="px-5 pt-12 pb-4">
        {/* Avatar + name */}
        <div className="flex flex-col items-center mb-10">
          <div className="w-20 h-20 rounded-full bg-[#1a1a1a] border border-[#333] flex items-center justify-center mb-4 text-2xl font-semibold">
            {initials}
          </div>
          <h1 className="text-xl font-semibold">{fullName}</h1>
          <p className="text-[#555] text-sm mt-0.5">{email ?? "—"}</p>
          <button
            onClick={() => router.push("/edit-profile")}
            className="mt-4 px-5 py-2 rounded-full border border-[#333] text-xs font-medium text-[#888] hover:border-[#555] hover:text-white transition-colors"
          >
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

        {/* Sign out */}
        <button
          onClick={handleSignOut}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl border border-[#222] text-[#555] hover:text-white hover:border-[#444] transition-colors text-sm font-medium mt-2"
        >
          <LogOut size={15} />
          Sign out
        </button>
      </div>
    </AppShell>
  );
}
