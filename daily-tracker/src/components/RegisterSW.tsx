"use client";
import { useEffect } from "react";
import { BASE_PATH } from "@/lib/basePath";

export function RegisterSW() {
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      void navigator.serviceWorker.register(`${BASE_PATH}/sw.js?v=${process.env.NEXT_PUBLIC_BUILD_ID}`, { scope: `${BASE_PATH}/` });
    }
  }, []);
  return null;
}
