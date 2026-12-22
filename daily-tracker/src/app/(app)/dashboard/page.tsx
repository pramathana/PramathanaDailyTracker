"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Beranda lama kini menyatu dengan Hari ini. Alamatnya dipertahankan untuk aplikasi yang sudah terpasang di HP. */
export default function DashboardPage() {
  const router = useRouter();
  useEffect(() => router.replace("/today"), [router]);
  return null;
}
