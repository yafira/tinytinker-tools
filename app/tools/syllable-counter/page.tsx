"use client";
import { useState } from "react";
import ToolPage from "@/components/ToolPage";

// heuristic syllable count for english words.
// not dictionary-accurate, so expect small misses on odd words.
function countWord(raw: string): number {
  const w = raw.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const trimmed = w
    .replace(/^y/, "")
    .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "");
  const groups = trimmed.match(/[aeiouy]{1,2}/g);
  return groups ? groups.length : 1;
}

function countLine(line: string): number {
  return line
    .split(/[\s-]+/)
    .reduce((sum, word) => sum + countWord(word), 0);
}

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

const labelStyle = {
  display: "block",
  fontFamily: "var(--font-mono)",
  fontSize: 10,
  color: "var(--ink-ghost)",
  letterSpacing: "0.1em",
  textTransform: "uppercase" as const,
  marginBottom: 6,
};

export default function SyllableCounterPage() {
  const [text, setText] = useState("");

  const lines = text.split("\n");
  // null marks a blank line, so it stays out of the totals
  const counts = lines.map((line) =>
    line.trim() ? countLine(line) : null,
  );
  const rows = lines
    .map((line, i) => ({ line, count: counts[i] }))
    .filter((r): r is { line: string; count: number } => r.count !== null);

  const total = rows.reduce((sum, r) => sum + r.count, 0);
  const isHaiku =
    rows.length === 3 &&
    rows[0].count === 5 &&
    rows[1].count === 7 &&
    rows[2].count === 5;

  return (
    <ToolPage
      title="syllable counter"
      description="count syllables line by line. useful for haiku, lyrics, and any poem with a shape to keep. it's a heuristic, so odd words may be off by one."
      category="generative text"
    >
      <div style={{ marginBottom: 32 }}>
        <label style={labelStyle} htmlFor="poem">
          text
        </label>
        <textarea
          id="poem"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={"type or paste a poem, one line per row…"}
          style={{
            width: "100%",
            minHeight: 180,
            fontFamily: "var(--font-mono)",
            fontSize: 13,
            lineHeight: 1.7,
            resize: "vertical",
          }}
        />
      </div>

      {rows.length > 0 && (
        <div>
          <div style={labelStyle}>per line</div>
          {rows.map((r, i) => (
            <div key={i} style={rowStyle}>
              <span
                style={{
                  color: "var(--ink-soft)",
                  wordBreak: "break-word",
                  minWidth: 0,
                }}
              >
                {r.line}
              </span>
              <span
                style={{
                  color: "var(--ink)",
                  fontWeight: 500,
                  whiteSpace: "nowrap",
                }}
              >
                {r.count}
              </span>
            </div>
          ))}

          <div style={{ ...rowStyle, borderBottom: "none", marginTop: 8 }}>
            <span style={{ color: "var(--ink-muted)" }}>total</span>
            <span style={{ color: "var(--ink)", fontWeight: 500 }}>
              {total} syllables · {rows.length} lines
            </span>
          </div>

          {isHaiku && (
            <div
              style={{
                marginTop: 16,
                fontFamily: "var(--font-mono)",
                fontSize: 12,
                color: "var(--accent)",
              }}
            >
              5-7-5 ✦ matches the haiku shape
            </div>
          )}
        </div>
      )}
    </ToolPage>
  );
}
