import React, { Suspense } from "react";
import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const metadata: Metadata = {
  title: "Studio Admin",
};

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-paper-sand flex items-center justify-center text-sm font-mono text-warm-stone">
          Loading Utopixel Admin...
        </div>
      }
    >
      <AdminDashboard />
    </Suspense>
  );
}
