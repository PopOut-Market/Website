"use client";

import "../public/pop-colors.css";

// Last-resort boundary for errors in the root layout itself. It replaces the
// whole document, so it must render its own <html>/<body> and use inline styles
// (global CSS may not be applied here).
export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f3f4f6",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <style>
          {
            ":root{--gutter:32px;--heading:32px}@media(max-width:600px){:root{--gutter:16px;--heading:24px}}"
          }
        </style>
        <div style={{ width: "min(1056px, calc(100% - 2 * var(--gutter)))", textAlign: "center" }}>
          <h1
            style={{
              margin: 0,
              fontSize: "var(--heading)",
              lineHeight: 1.25,
              color: "var(--pop-ink)",
            }}
          >
            Something went wrong
          </h1>
          <p style={{ marginTop: "12px", lineHeight: 1.5, color: "#4b5563" }}>
            Please refresh the page or try again shortly.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: "24px",
              minHeight: "44px",
              background: "#CC3200",
              color: "#fff",
              border: 0,
              borderRadius: "20px",
              padding: "12px 24px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
