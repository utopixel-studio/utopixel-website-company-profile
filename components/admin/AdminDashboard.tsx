"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  CheckCircle2,
  ExternalLink,
  FileText,
  Loader2,
  LogOut,
  Settings,
  AlertCircle,
} from "lucide-react";
import type { BlogPost, Project, SiteConfig } from "@/lib/types";
import { BrandLogo } from "@/components/BrandLogo";
import { ProjectsManager } from "./ProjectsManager";
import { PostsManager } from "./PostsManager";
import { SettingsManager } from "./SettingsManager";

type TabId = "projects" | "posts" | "settings";

export function AdminDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("projects");
  const [projects, setProjects] = useState<Project[]>([]);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [siteConfig, setSiteConfig] = useState<SiteConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const notify = useCallback(
    (message: string, type: "success" | "error" = "success") => {
      setToast({ message, type });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const fetchDashboardData = useCallback(async () => {
    const [projRes, postRes, settingsRes] = await Promise.all([
      fetch("/api/projects?includeDrafts=true", { cache: "no-store" }),
      fetch("/api/posts?includeDrafts=true", { cache: "no-store" }),
      fetch("/api/settings", { cache: "no-store" }),
    ]);

    if (projRes.status === 401 || postRes.status === 401) {
      return { unauthorized: true as const };
    }

    const [projData, postData, settingsData] = await Promise.all([
      projRes.json() as Promise<{ projects: Project[] }>,
      postRes.json() as Promise<{ posts: BlogPost[] }>,
      settingsRes.json() as Promise<{ siteConfig: SiteConfig }>,
    ]);

    return {
      unauthorized: false as const,
      projects: projData.projects ?? [],
      posts: postData.posts ?? [],
      siteConfig: settingsData.siteConfig ?? null,
    };
  }, []);

  const loadAll = useCallback(async () => {
    try {
      const result = await fetchDashboardData();
      if (result.unauthorized) {
        router.replace("/admin/login");
        return;
      }
      setProjects(result.projects);
      setPosts(result.posts);
      setSiteConfig(result.siteConfig);
    } catch {
      notify("Failed to load studio data.", "error");
    } finally {
      setLoading(false);
    }
  }, [fetchDashboardData, notify, router]);

  useEffect(() => {
    let cancelled = false;
    fetchDashboardData()
      .then((result) => {
        if (cancelled) return;
        if (result.unauthorized) {
          router.replace("/admin/login");
          return;
        }
        setProjects(result.projects);
        setPosts(result.posts);
        setSiteConfig(result.siteConfig);
      })
      .catch(() => {
        if (!cancelled) {
          notify("Failed to load studio data.", "error");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [fetchDashboardData, notify, router]);

  async function handleLogout() {
    await fetch("/api/auth", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  }

  const publishedProjects = projects.filter((p) => p.published).length;
  const featuredProjects = projects.filter((p) => p.featured).length;
  const publishedPosts = posts.filter((p) => p.published).length;

  return (
    <div className="min-h-screen bg-paper-sand text-charcoal-ink flex flex-col">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 bg-pure-white border-b border-sandstone-line">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 h-18 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/admin">
              <BrandLogo size="sm" subtitle="Admin" />
            </Link>
            <span className="hidden sm:inline-block font-mono text-[11px] uppercase tracking-widest text-warm-stone border-l border-sandstone-line pl-4">
              Flat-File CMS · data/db.json
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 border border-sandstone-line bg-paper-sand/60 hover:border-bauhaus-cobalt px-3 py-1.5 text-xs font-medium text-charcoal-ink transition-colors"
            >
              <span>View Site</span>
              <ExternalLink className="w-3.5 h-3.5 text-bauhaus-cobalt" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 border border-sandstone-line bg-pure-white hover:border-charcoal-ink px-3 py-1.5 text-xs font-medium text-charcoal-ink transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 border text-sm shadow-sm ${
              toast.type === "error"
                ? "bg-red-50 border-red-300 text-red-900"
                : "bg-charcoal-ink border-charcoal-ink text-pure-white"
            }`}
          >
            {toast.type === "error" ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-bauhaus-cobalt shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 py-8 flex-1 space-y-8">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-pure-white border border-sandstone-line p-4 space-y-1">
            <p className="font-mono text-[11px] uppercase tracking-widest text-warm-stone">
              Apps & Games
            </p>
            <p className="font-display text-2xl font-bold text-charcoal-ink">
              {projects.length}
              <span className="text-xs font-mono font-normal text-warm-stone ml-2">
                ({publishedProjects} live)
              </span>
            </p>
          </div>
          <div className="bg-pure-white border border-sandstone-line p-4 space-y-1">
            <p className="font-mono text-[11px] uppercase tracking-widest text-warm-stone">
              Featured Releases
            </p>
            <p className="font-display text-2xl font-bold text-bauhaus-cobalt">
              {featuredProjects}
            </p>
          </div>
          <div className="bg-pure-white border border-sandstone-line p-4 space-y-1">
            <p className="font-mono text-[11px] uppercase tracking-widest text-warm-stone">
              Devlog Posts
            </p>
            <p className="font-display text-2xl font-bold text-charcoal-ink">
              {posts.length}
              <span className="text-xs font-mono font-normal text-warm-stone ml-2">
                ({publishedPosts} live)
              </span>
            </p>
          </div>
          <div className="bg-pure-white border border-sandstone-line p-4 space-y-1">
            <p className="font-mono text-[11px] uppercase tracking-widest text-warm-stone">
              Studio Status
            </p>
            <p className="text-sm font-medium text-charcoal-ink truncate pt-1">
              {siteConfig?.availability || "Loading..."}
            </p>
          </div>
        </div>

        {/* Navigation + Active View */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <aside className="lg:col-span-3 bg-pure-white border border-sandstone-line p-2 flex lg:flex-col gap-1 overflow-x-auto">
            {(
              [
                { id: "projects", label: "Apps & Games", icon: Briefcase },
                { id: "posts", label: "Devlog", icon: FileText },
                { id: "settings", label: "Site Settings", icon: Settings },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? "bg-bauhaus-cobalt text-pure-white"
                      : "text-charcoal-ink hover:bg-paper-sand"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </aside>

          <section className="lg:col-span-9 min-w-0">
            {loading ? (
              <div className="bg-pure-white border border-sandstone-line p-14 flex items-center justify-center gap-3 text-sm font-mono text-warm-stone">
                <Loader2 className="w-4 h-4 animate-spin text-bauhaus-cobalt" />
                <span>Loading studio workspace...</span>
              </div>
            ) : activeTab === "projects" ? (
              <ProjectsManager
                projects={projects}
                onRefresh={loadAll}
                onNotify={notify}
              />
            ) : activeTab === "posts" ? (
              <PostsManager
                posts={posts}
                onRefresh={loadAll}
                onNotify={notify}
              />
            ) : siteConfig ? (
              <SettingsManager
                siteConfig={siteConfig}
                onRefresh={loadAll}
                onNotify={notify}
              />
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}
