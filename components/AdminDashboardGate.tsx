"use client";

import { useEffect, useState } from "react";
import { ADMIN_ENTRY_KEY, clearAdminSession, readAdminSession } from "@/lib/adminAuth";
import { AdminDashboard } from "@/components/AdminDashboard";

export function AdminDashboardGate() {
  const [isChecking, setIsChecking] = useState(true);
  const [isAllowed, setIsAllowed] = useState(false);

  useEffect(() => {
    const allowed = Boolean(readAdminSession());
    if (!allowed) {
      clearAdminSession();
      window.location.replace("/admin/login");
      return;
    }

    window.sessionStorage.removeItem(ADMIN_ENTRY_KEY);
    setIsAllowed(true);
    setIsChecking(false);
  }, []);

  if (isChecking) {
    return (
      <main className="grid min-h-screen place-items-center bg-ink px-5 text-white">
        <p className="font-display text-xl font-bold text-white/70">Checking admin access...</p>
      </main>
    );
  }

  return isAllowed ? <AdminDashboard /> : null;
}
