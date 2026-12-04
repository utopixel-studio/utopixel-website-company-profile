"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Lock, Loader2 } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("from") || "/admin";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as { error?: string };

      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
        setSubmitting(false);
        return;
      }

      router.push(redirectTarget.startsWith("/admin") ? redirectTarget : "/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-paper-sand flex flex-col items-center justify-center p-5">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-warm-stone hover:text-bauhaus-cobalt transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Site</span>
          </Link>
          <span className="font-mono text-[11px] uppercase tracking-widest text-warm-stone">
            Studio CMS
          </span>
        </div>

        <div className="bg-pure-white border border-sandstone-line p-8 sm:p-10 space-y-7">
          <div className="space-y-4 border-b border-sandstone-line pb-6">
            <BrandLogo size="md" subtitle="Admin" />
            <div className="space-y-1">
              <h1 className="font-display text-2xl font-bold text-charcoal-ink">
                Studio Sign In
              </h1>
              <p className="text-sm text-warm-stone">
                Authenticate with your environment credentials to manage
                projects, essays, and studio profile settings.
              </p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="border border-red-300 bg-red-50 text-red-800 px-4 py-3 text-sm"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-username"
                className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink"
              >
                Username
              </label>
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm text-charcoal-ink focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm text-charcoal-ink focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 bg-bauhaus-cobalt text-pure-white font-medium text-sm px-5 py-3 hover:bg-charcoal-ink transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Access Studio Panel</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
