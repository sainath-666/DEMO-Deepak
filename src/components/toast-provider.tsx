"use client";

import { Toaster } from "react-hot-toast";

export function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 2800,
        style: {
          borderRadius: "12px",
          padding: "12px 14px",
          background: "#0f172a",
          color: "#f8fafc",
        },
        success: {
          iconTheme: {
            primary: "#14b8a6",
            secondary: "#ecfeff",
          },
        },
        error: {
          iconTheme: {
            primary: "#ef4444",
            secondary: "#fee2e2",
          },
        },
      }}
    />
  );
}
