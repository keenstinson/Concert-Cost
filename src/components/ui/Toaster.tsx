"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { dismiss, subscribe, type ToastItem } from "@/lib/toast";

export function Toaster() {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    return subscribe(setItems);
  }, []);

  if (items.length === 0) return null;

  return (
    <div
      className="toast toast-top toast-center z-50 w-full max-w-sm px-4 pt-4"
      role="region"
      aria-live="polite"
    >
      {items.map((item) => (
        <div
          key={item.id}
          role="alert"
          className={`alert page-enter shadow-lg ${
            item.type === "error" ? "alert-error" : "alert-success"
          }`}
        >
          <span className="text-sm">{item.message}</span>
          <button
            type="button"
            className="btn btn-ghost btn-xs btn-circle"
            onClick={() => dismiss(item.id)}
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
