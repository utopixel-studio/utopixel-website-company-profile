import React, { Suspense } from "react";
import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = {
  title: "Admin Sign In",
};

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-paper-sand flex items-center justify-center text-sm font-mono text-warm-stone">
          Loading authentication...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
