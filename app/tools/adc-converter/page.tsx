"use client";
import { useState } from "react";
import ToolPage from "@/components/ToolPage";

const BIT_OPTIONS = [8, 10, 12, 16];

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

const valueStyle = {
  color: "var(--ink)",
  fontWeight: 500,
  textAlign: "right" as const,
};

export default function AdcConverterPage() {
  const [bits, setBits] = useState(10);
  const [vref, setVref] = useState("3.3");
  const [counts, setCounts] = useState("512");
  const [volts, setVolts] = useState("1.65");

  // full scale is 2^n − 1, the same mapping arduino's analogRead uses
  const maxCount = 2 ** bits - 1;
  const ref = parseFloat(vref);
  const validRef = Number.isFinite(ref) && ref > 0;
  const lsbMv = validRef ? (ref / maxCount) * 1000 : null;

  // counts → volts
  const c = Number(counts);
  const countsValid =
    counts.trim() !== "" && Number.isInteger(c) && c >= 0 && c <= maxCount;
  const voltsOut =
    validRef && countsValid ? (c * ref) / maxCount : null;

  // volts → counts
  const v = parseFloat(volts);
  const voltsValid =
    volts.trim() !== "" && Number.isFinite(v) && v >= 0 && validRef && v <= ref;
  const countsOut = voltsValid
    ? Math.round((v / ref) * maxCount)
    : null;

  const inputStyle = { maxWidth: 220 };

  return (
    <ToolPage
      title="adc converter"
      description="raw adc counts ↔ voltage for microcontroller pins. pick your resolution and reference voltage, then convert either way."
      category="electronics"
    >
      <div style={{ marginBottom: 24 }}>
        <span style={labelStyle}>resolution</span>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {BIT_OPTIONS.map((n) => (
            <button
              key={n}
              onClick={() => setBits(n)}
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 12,
                padding: "6px 14px",
                border: "1px solid var(--border)",
                borderRadius: 6,
                background: bits === n ? "var(--accent)" : "transparent",
                color: bits === n ? "#fff" : "var(--ink-soft)",
                cursor: "pointer",
              }}
            >
              {n}-bit
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 32 }}>
        <label style={labelStyle} htmlFor="vref">
          reference voltage (V)
        </label>
        <input
          id="vref"
          type="text"
          inputMode="decimal"
          value={vref}
          onChange={(e) => setVref(e.target.value)}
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
          {bits}-bit gives counts from 0 to {maxCount}. one lsb is{" "}
          {lsbMv !== null ? `${lsbMv.toFixed(3)} mV` : "—"}.
        </p>
      </div>

      <div style={{ marginBottom: 32 }}>
        <label style={labelStyle} htmlFor="counts">
          raw counts → voltage
        </label>
        <input
          id="counts"
          type="text"
          inputMode="numeric"
          placeholder={`0 – ${maxCount}`}
          value={counts}
          onChange={(e) => setCounts(e.target.value)}
          style={inputStyle}
        />
        <div style={{ marginTop: 12 }}>
          <div style={rowStyle}>
            <span style={{ color: "var(--ink-muted)" }}>voltage</span>
            <span style={valueStyle}>
              {voltsOut !== null
                ? `${voltsOut.toFixed(4)} V`
                : counts.trim() && !countsValid
                  ? `enter a whole number from 0 to ${maxCount}`
                  : "—"}
            </span>
          </div>
        </div>
      </div>

      <div>
        <label style={labelStyle} htmlFor="volts">
          voltage → raw counts
        </label>
        <input
          id="volts"
          type="text"
          inputMode="decimal"
          placeholder={`0 – ${validRef ? ref : "vref"} V`}
          value={volts}
          onChange={(e) => setVolts(e.target.value)}
          style={inputStyle}
        />
        <div style={{ marginTop: 12 }}>
          <div style={rowStyle}>
            <span style={{ color: "var(--ink-muted)" }}>counts</span>
            <span style={valueStyle}>
              {countsOut !== null
                ? `${countsOut} of ${maxCount}`
                : volts.trim() && !voltsValid
                  ? `enter a voltage from 0 to ${validRef ? ref : "vref"} V`
                  : "—"}
            </span>
          </div>
        </div>
      </div>
    </ToolPage>
  );
}
