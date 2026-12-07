import type { Metadata } from "next";
import "./site-tokens.css";
import "./global-not-found.css";

const message = "This page could not be found.";

export const metadata: Metadata = { title: `404: ${message}` };

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="missing-page">
        <main className="site-container">
          <h1 className="site-h3">404</h1>
          <h2 className="site-body">{message}</h2>
        </main>
      </body>
    </html>
  );
}
