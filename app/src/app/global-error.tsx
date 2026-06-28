"use client";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html>
      <body style={{ fontFamily: "sans-serif", padding: "3rem" }}>
        <p style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.18em", color: "#B23A3A" }}>
          Fatal error
        </p>
        <h1 style={{ fontSize: 32, fontWeight: 400, margin: "0.5rem 0 1rem" }}>The app hit an unrecoverable error.</h1>
        <p style={{ color: "#5A6473", maxWidth: 480 }}>
          Restart the dev server and reload. Your saved progress is safe in the local database.
        </p>
        {error.digest && <p style={{ fontSize: 11, color: "#8A9099", marginTop: 8 }}>ref · {error.digest}</p>}
        <button
          onClick={reset}
          style={{ marginTop: 24, padding: "8px 20px", background: "#3A2EAB", color: "#fff", border: "none", cursor: "pointer", fontSize: 12 }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
