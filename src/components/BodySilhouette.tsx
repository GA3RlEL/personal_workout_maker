"use client";

import { useState } from "react";

export type MuscleGroup = "Chest" | "Back" | "Shoulders" | "Biceps" | "Triceps" | "Legs" | "Core" | "Glutes";

interface Props {
  selected: MuscleGroup[];
  onToggle: (group: MuscleGroup) => void;
}

type View = "front" | "back";

export default function BodySilhouette({ selected, onToggle }: Props) {
  const [view, setView] = useState<View>("front");

  const active = (g: MuscleGroup) => selected.includes(g);
  const zoneFill = (g: MuscleGroup) => (active(g) ? "#ffffff" : "#252525");
  const zoneStroke = (g: MuscleGroup) => (active(g) ? "#ffffff" : "#3a3a3a");
  const zoneOpacity = (g: MuscleGroup) => (active(g) ? 1 : 0.85);

  const Zone = ({
    g,
    children,
  }: {
    g: MuscleGroup;
    children: React.ReactNode;
  }) => (
    <g
      onClick={() => onToggle(g)}
      className="cursor-pointer"
      fill={zoneFill(g)}
      stroke={zoneStroke(g)}
      strokeWidth="1"
      opacity={zoneOpacity(g)}
      style={{ transition: "fill 0.15s, opacity 0.15s, stroke 0.15s" }}
    >
      {children}
    </g>
  );

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Front / Back toggle */}
      <div className="flex bg-[#0a0a0a] border border-[#222] rounded-full p-0.5">
        {(["front", "back"] as View[]).map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={`px-4 py-1 rounded-full text-xs font-medium transition-colors capitalize ${
              view === v ? "bg-white text-black" : "text-[#555] hover:text-white"
            }`}
          >
            {v}
          </button>
        ))}
      </div>

      {/* SVG body */}
      <svg
        viewBox="0 0 160 310"
        className="w-full max-w-[200px]"
        style={{ display: "block" }}
      >
        {/* ── Background silhouette ── */}
        <g fill="#141414" stroke="#242424" strokeWidth="1">
          {/* Head */}
          <circle cx="80" cy="24" r="20" />
          {/* Upper body */}
          <path d="M 70,44 Q 44,52 14,82 L 12,152 L 26,156 L 30,122 Q 35,102 42,90 L 42,164 Q 50,178 62,182 L 64,196 L 80,200 L 96,196 L 98,182 Q 110,178 118,164 L 118,90 Q 125,102 130,122 L 134,156 L 148,152 L 146,82 Q 116,52 90,44 Q 86,40 80,40 Q 74,40 70,44 Z" />
          {/* Left leg */}
          <path d="M 54,196 L 44,282 L 68,284 L 76,198 Z" />
          {/* Right leg */}
          <path d="M 106,196 L 116,282 L 92,284 L 84,198 Z" />
        </g>

        {view === "front" ? (
          <>
            {/* Chest */}
            <Zone g="Chest">
              <path d="M 52,50 Q 80,44 108,50 L 110,88 Q 80,95 50,88 Z" />
            </Zone>

            {/* Left Shoulder */}
            <Zone g="Shoulders">
              <ellipse cx="30" cy="66" rx="20" ry="13" />
            </Zone>
            {/* Right Shoulder */}
            <Zone g="Shoulders">
              <ellipse cx="130" cy="66" rx="20" ry="13" />
            </Zone>

            {/* Left Bicep */}
            <Zone g="Biceps">
              <rect x="10" y="78" width="22" height="50" rx="11" />
            </Zone>
            {/* Right Bicep */}
            <Zone g="Biceps">
              <rect x="128" y="78" width="22" height="50" rx="11" />
            </Zone>

            {/* Core / Abs */}
            <Zone g="Core">
              <rect x="52" y="90" width="56" height="62" rx="9" />
            </Zone>

            {/* Left Quad */}
            <Zone g="Legs">
              <path d="M 52,158 L 44,218 L 68,220 L 74,162 Z" />
            </Zone>
            {/* Right Quad */}
            <Zone g="Legs">
              <path d="M 108,158 L 116,218 L 92,220 L 86,162 Z" />
            </Zone>

            {/* Left Calf */}
            <Zone g="Legs">
              <path d="M 44,222 L 40,278 L 64,280 L 68,224 Z" />
            </Zone>
            {/* Right Calf */}
            <Zone g="Legs">
              <path d="M 116,222 L 120,278 L 96,280 L 92,224 Z" />
            </Zone>
          </>
        ) : (
          <>
            {/* Upper Back (traps + lats) */}
            <Zone g="Back">
              <path d="M 52,50 Q 80,56 108,50 L 112,106 Q 80,114 48,106 Z" />
            </Zone>

            {/* Left Shoulder (rear) */}
            <Zone g="Shoulders">
              <ellipse cx="30" cy="66" rx="20" ry="13" />
            </Zone>
            {/* Right Shoulder (rear) */}
            <Zone g="Shoulders">
              <ellipse cx="130" cy="66" rx="20" ry="13" />
            </Zone>

            {/* Left Tricep */}
            <Zone g="Triceps">
              <rect x="10" y="78" width="22" height="50" rx="11" />
            </Zone>
            {/* Right Tricep */}
            <Zone g="Triceps">
              <rect x="128" y="78" width="22" height="50" rx="11" />
            </Zone>

            {/* Lower Back */}
            <Zone g="Back">
              <rect x="52" y="108" width="56" height="44" rx="9" />
            </Zone>

            {/* Glutes */}
            <Zone g="Glutes">
              <path d="M 50,154 L 44,180 Q 62,194 80,190 Q 98,194 116,180 L 110,154 Z" />
            </Zone>

            {/* Left Hamstring */}
            <Zone g="Legs">
              <path d="M 44,182 L 38,252 L 64,254 L 72,186 Z" />
            </Zone>
            {/* Right Hamstring */}
            <Zone g="Legs">
              <path d="M 116,182 L 122,252 L 96,254 L 88,186 Z" />
            </Zone>
          </>
        )}

        {/* Head always on top (non-interactive) */}
        <circle cx="80" cy="24" r="20" fill="#1c1c1c" stroke="#2e2e2e" strokeWidth="1" />
      </svg>

      {/* Legend hint */}
      <p className="text-[10px] text-[#444] tracking-wide">Tap to select muscle groups</p>
    </div>
  );
}
