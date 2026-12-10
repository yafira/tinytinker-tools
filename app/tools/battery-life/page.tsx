"use client";
import { useState } from "react";
import ToolPage from "@/components/ToolPage";

// typical capacities, approximate. check the datasheet for your exact cell.
const PRESETS = [
  { label: "CR2032", mah: 220, note: "coin cell, most common" },
  { label: "CR2025", mah: 165, note: "thinner coin cell" },
  { label: "CR2450", mah: 540, note: "thicker coin cell" },
  { label: "AAA alkaline", mah: 1000, note: "approximate" },
  { label: "AA alkaline", mah: 2500, note: "approximate" },
  { label: "9V alkaline", mah: 550, note: "approximate" },
  { label: "500 mAh LiPo", mah: 500, note: "generic pouch" },
];

const labelStyle = {
  display: "block",
  fontFamily: "var(--font-mono)",
  fontSize: 10,
  color: "var(--ink-ghost)",
  letterSpacing: "0.1em",
  textTransform: "uppercase" as const,
  marginBottom: 6,
};

const rowStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "baseline",
  gap: 16,
  padding: "10px 0",
  borderBottom: "1px solid var(--border)",
  fontFamily: "var(--font-mono)",
  fontSize: 13,
};

const inputStyle = { maxWidth: 220 };

export default function BatteryLifePage() {
  const [mah, setMah] = useState("220");
  const [ma, setMa] = useState("0.05");
  const [usable, setUsable] = useState("80");

  const capacity = parseFloat(mah);
  const current = parseFloat(ma);
  const derate = parseFloat(usable) / 100;

  const capacityValid = Number.isFinite(capacity) && capacity > 0;
  const currentValid = Number.isFinite(current) && current > 0;
  const derateValid = Number.isFinite(derate) && derate > 0 && derate <= 1;

  // hours of runtime at a constant draw
  const hours =
    capacityValid && currentValid && derateValid
      ? (capacity * derate) / current
      : null;

  const formatRuntime = (h: number) => {
    if (h < 1) return `${Math.round(h * 60)} min`;
    if (h < 72) return `${h.toFixed(1)} h`;
    return `${(h / 24).toFixed(1)} days`;
  };

  return (
    <ToolPage
      title="battery life"
      description="estimate runtime from capacity and average current draw. pick a common cell or enter your own. coin cells lose some capacity at higher draws, so the usable % lets you account for that."
      category="electronics"
    >
      <div style={{ marginBottom: 28 }}>
        <span style={labelStyle}>presets</span>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => setMah(String(p.mah))}
              title={p.note}
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 11,
                padding: "5px 10px",
                border: "1px solid var(--border)",
                borderRadius: 6,
                background:
                  parseFloat(mah) === p.mah ? "var(--accent)" : "transparent",
                color:
                  parseFloat(mah) === p.mah ? "#fff" : "var(--ink-soft)",
                cursor: "pointer",
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 24 }}>
        <label style={labelStyle} htmlFor="mah">
          capacity (mAh)
        </label>
        <input
          id="mah"
          type="text"
          inputMode="decimal"
          value={mah}
          onChange={(e) => setMah(e.target.value)}
          style={inputStyle}
        />
      </div>

      <div style={{ marginBottom: 24 }}>
        <label style={labelStyle} htmlFor="ma">
          average current draw (mA)
        </label>
        <input
          id="ma"
          type="text"
          inputMode="decimal"
          value={ma}
          onChange={(e) => setMa(e.target.value)}
          style={inputStyle}
        />
        <p
          style={{
            fontSize: 12,
            color: "var(--ink-muted)",
            marginTop: 8,
            lineHeight: 1.7,
          }}
        >
          average over a full cycle, sleep included. a board that sleeps most
          of the time draws much less than its peak.
        </p>
      </div>

      <div style={{ marginBottom: 32 }}>
        <label style={labelStyle} htmlFor="usable">
          usable capacity (%)
        </label>
        <input
          id="usable"
          type="text"
          inputMode="decimal"
          value={usable}
          onChange={(e) => setUsable(e.target.value)}
          style={inputStyle}
        />
      </div>

      <div>
        <div style={rowStyle}>
          <span style={{ color: "var(--ink-muted)" }}>runtime</span>
          <span style={{ color: "var(--ink)", fontWeight: 500 }}>
            {hours !== null
              ? formatRuntime(hours)
              : "enter a capacity, a current, and a usable % from 1 to 100"}
          </span>
        </div>
        {hours !== null && (
          <div style={rowStyle}>
            <span style={{ color: "var(--ink-muted)" }}>hours</span>
            <span style={{ color: "var(--ink)", fontWeight: 500 }}>
              {hours.toFixed(2)} h
            </span>
          </div>
        )}
      </div>
    </ToolPage>
  );
}
