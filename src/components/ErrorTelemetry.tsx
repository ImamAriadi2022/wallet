"use client";

import { useEffect, useState } from "react";

export default function ErrorTelemetry() {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      setError(`${event.message}\n${event.error?.stack || ""}`);
    };
    const handleRejection = (event: PromiseRejectionEvent) => {
      setError(`Unhandled Rejection: ${event.reason?.message || event.reason}\n${event.reason?.stack || ""}`);
    };

    window.addEventListener("error", handleError);
    window.addEventListener("unhandledrejection", handleRejection);

    return () => {
      window.removeEventListener("error", handleError);
      window.removeEventListener("unhandledrejection", handleRejection);
    };
  }, []);

  if (!error) return null;

  return (
    <div style={{
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "#1c1917",
      color: "#ef4444",
      padding: "24px",
      fontFamily: "monospace",
      fontSize: "12px",
      zIndex: 99999,
      overflow: "auto",
      whiteSpace: "pre-wrap"
    }}>
      <h1 style={{ fontSize: "18px", marginBottom: "12px", color: "#f87171" }}>
        Client-Side Exception Detected
      </h1>
      <code>{error}</code>
    </div>
  );
}
