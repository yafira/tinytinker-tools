"use client";
import { useState } from "react";
import ToolPage from "@/components/ToolPage";

type Mode = "encode" | "decode";

// text → base64, utf-8 safe
function encodeText(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary);
}

// base64 → text. accepts url-safe chars, missing padding and line breaks.
function decodeText(input: string): string {
  let s = input.replace(/\s/g, "").replace(/-/g, "+").replace(/_/g, "/");
  s += "=".repeat((4 - (s.length % 4)) % 4);
  const binary = atob(s);
  const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

const areaStyle = {
  width: "100%",
  minHeight: 120,
  fontFamily: "var(--font-mono)",
  fontSize: 13,
  lineHeight: 1.6,
  resize: "vertical" as const,
};

export default function Base64Page() {
  const [mode, setMode] = useState<Mode>("encode");
  const [input, setInput] = useState("");
  const [copied, setCopied] = useState(false);

  let output = "";
  let error = "";
  if (input) {
    try {
      output = mode === "encode" ? encodeText(input) : decodeText(input);
    } catch {
      error =
        mode === "decode"
          ? "that doesn't look like valid base64 text."
          : "couldn't encode that input.";
    }
  }

  const copy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  return (
    <ToolPage
      title="base64"
      description="encode text to base64 and decode it back. handles utf-8, so emoji and accents survive the trip."
      category="code & dev"
    >
      <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        {(["encode", "decode"] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 12,
              padding: "6px 14px",
              border: "1px solid var(--border)",
              borderRadius: 6,
              background: mode === m ? "var(--accent)" : "transparent",
              color: mode === m ? "#fff" : "var(--ink-soft)",
              cursor: "pointer",
            }}
          >
            {m}
          </button>
        ))}
      </div>

      <div style={{ marginBottom: 24 }}>
        <label
          htmlFor="b64-input"
          style={{
            display: "block",
            fontFamily: "var(--font-mono)",
            fontSize: 10,
            color: "var(--ink-ghost)",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            marginBottom: 6,
          }}
        >
          {mode === "encode" ? "text" : "base64"}
        </label>
        <textarea
          id="b64-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            mode === "encode" ? "type or paste text…" : "paste base64 here…"
          }
          style={areaStyle}
        />
      </div>

      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 6,
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 10,
              color: "var(--ink-ghost)",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
            }}
          >
            {mode === "encode" ? "base64" : "text"}
          </span>
          <button
            onClick={copy}
            disabled={!output}
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              background: "transparent",
              border: "none",
              color: "var(--accent)",
              cursor: output ? "pointer" : "default",
              opacity: output ? 1 : 0.4,
            }}
          >
            {copied ? "copied" : "copy"}
          </button>
        </div>
        <textarea
          readOnly
          value={error || output}
          placeholder="output shows up here"
          style={{
            ...areaStyle,
            color: error ? "var(--accent)" : "var(--ink)",
          }}
        />
      </div>
    </ToolPage>
  );
}
