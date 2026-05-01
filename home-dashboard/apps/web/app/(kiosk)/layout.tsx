"use client";

import { useEffect } from "react";

export default function KioskLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    document.body.classList.add("kiosk");
    return () => document.body.classList.remove("kiosk");
  }, []);
  return <main className="h-dvh w-dvw overflow-hidden p-6">{children}</main>;
}
