"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Dumbbell, CheckCircle, XCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Status = "loading" | "success" | "error";

export default function ConfirmPage() {
  const router = useRouter();
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    // Code was already exchanged server-side in /auth/callback route handler.
    // Check ?error param for failures, otherwise verify session exists.
    const params = new URLSearchParams(window.location.search);
    if (params.get("error")) { setStatus("error"); return; }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setStatus(session ? "success" : "error");
    });
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center px-5 py-12">
      <div className="flex flex-col items-center mb-10">
        <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center mb-4">
          <Dumbbell className="text-black w-7 h-7" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">WorkoutMaker</h1>
      </div>

      <div className="w-full max-w-sm bg-[#111] border border-[#222] rounded-2xl p-6">
        {status === "loading" && (
          <div className="flex flex-col items-center py-6 gap-4">
            <div className="w-8 h-8 rounded-full border-2 border-[#333] border-t-white animate-spin" />
            <p className="text-sm text-[#555]">Verifying your account…</p>
          </div>
        )}

        {status === "success" && (
          <div className="flex flex-col items-center text-center py-4">
            <CheckCircle className="w-12 h-12 text-white mb-4" strokeWidth={1.5} />
            <h2 className="text-lg font-semibold mb-2">Account activated!</h2>
            <p className="text-sm text-[#555] mb-6">
              Your email has been confirmed. You&apos;re all set.
            </p>
            <button
              onClick={() => router.push("/onboarding")}
              className="w-full bg-white text-black font-semibold py-3.5 rounded-2xl hover:bg-neutral-200 transition-colors"
            >
              Get started
            </button>
          </div>
        )}

        {status === "error" && (
          <div className="flex flex-col items-center text-center py-4">
            <XCircle className="w-12 h-12 text-red-500 mb-4" strokeWidth={1.5} />
            <h2 className="text-lg font-semibold mb-2">Link expired or invalid</h2>
            <p className="text-sm text-[#555] mb-6">
              The confirmation link may have already been used or has expired. Try registering again.
            </p>
            <button
              onClick={() => router.push("/login")}
              className="w-full bg-white text-black font-semibold py-3.5 rounded-2xl hover:bg-neutral-200 transition-colors"
            >
              Back to log in
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
