"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
} from "lucide-react";
import type { Project } from "@/lib/types";
import { MediaImage } from "@/components/MediaImage";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { ImageInput } from "./ImageInput";

interface ProjectsManagerProps {
  projects: Project[];
  onRefresh: () => Promise<void>;
  onNotify: (message: string, type?: "success" | "error") => void;
}

interface ProjectFormState {
  title: string;
  slug: string;
  client: string;
  category: string;
  year: string;
  date: string;
  summary: string;
  description: string;
  tagsInput: string;
  coverImage: string;
  liveUrl: string;
  featured: boolean;
  published: boolean;
}

const EMPTY_FORM: ProjectFormState = {
  title: "",
  slug: "",
  client: "PC / Web · v1.0",
  category: "Indie Game",
  year: "2026",
  date: new Date().toISOString().slice(0, 10),
  summary: "",
  description: "",
  tagsInput: "Indie Game, TypeScript, Canvas",
  coverImage: "/images/project-monolith.svg",
  liveUrl: "",
  featured: true,
  published: true,
};

function projectToForm(project: Project): ProjectFormState {
  return {
    title: project.title,
    slug: project.slug,
    client: project.client,
    category: project.category,
    year: project.year,
    date: project.date,
    summary: project.summary,
    description: project.description,
    tagsInput: project.tags.join(", "),
    coverImage: project.coverImage,
    liveUrl: project.liveUrl || "",
    featured: project.featured,
    published: project.published,
  };
}

export function ProjectsManager({
  projects,
  onRefresh,
  onNotify,
}: ProjectsManagerProps) {
  const [editingId, setEditingId] = useState<string | "new" | null>(null);
  const [form, setForm] = useState<ProjectFormState>(EMPTY_FORM);
  const [descTab, setDescTab] = useState<"write" | "preview">("write");
  const [saving, setSaving] = useState(false);
  const [busyRowId, setBusyRowId] = useState<string | null>(null);

  function openNewForm() {
    setForm({
      ...EMPTY_FORM,
      date: new Date().toISOString().slice(0, 10),
    });
    setDescTab("write");
    setEditingId("new");
  }

  function openEditForm(project: Project) {
    setForm(projectToForm(project));
    setDescTab("write");
    setEditingId(project.id);
  }

  async function handleToggle(
    project: Project,
    field: "featured" | "published"
  ) {
    setBusyRowId(project.id);
    try {
      const res = await fetch(`/api/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: !project[field] }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        onNotify(data.error || "Update failed.", "error");
        return;
      }
      await onRefresh();
      onNotify(
        `Project ${field === "featured" ? "featured status" : "visibility"} updated.`
      );
    } catch {
      onNotify("Network error updating project.", "error");
    } finally {
      setBusyRowId(null);
    }
  }

  async function handleDelete(project: Project) {
    if (!window.confirm(`Delete "${project.title}"? This cannot be undone.`)) {
      return;
    }
    setBusyRowId(project.id);
    try {
      const res = await fetch(`/api/projects/${project.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        onNotify(data.error || "Delete failed.", "error");
        return;
      }
      await onRefresh();
      onNotify(`Deleted "${project.title}".`);
    } catch {
      onNotify("Network error deleting project.", "error");
    } finally {
      setBusyRowId(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const payload = {
      title: form.title,
      slug: form.slug || undefined,
      client: form.client,
      category: form.category,
      year: form.year,
      date: form.date,
      summary: form.summary,
      description: form.description,
      tags: form.tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      coverImage: form.coverImage,
      liveUrl: form.liveUrl,
      featured: form.featured,
      published: form.published,
    };

    try {
      const isNew = editingId === "new";
      const res = await fetch(
        isNew ? "/api/projects" : `/api/projects/${editingId}`,
        {
          method: isNew ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onNotify(data.error || "Failed to save project.", "error");
        setSaving(false);
        return;
      }
      await onRefresh();
      setEditingId(null);
      onNotify(isNew ? "Project created." : "Project updated.");
    } catch {
      onNotify("Network error saving project.", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-pure-white border border-sandstone-line p-5">
        <div>
          <h2 className="font-display text-xl font-bold text-charcoal-ink">
            Apps & Games Catalog
          </h2>
          <p className="text-sm text-warm-stone">
            Publish original applications and games, toggle featured placement on
            the home page, or save drafts.
          </p>
        </div>
        <button
          type="button"
          onClick={openNewForm}
          className="inline-flex items-center gap-2 bg-bauhaus-cobalt text-pure-white text-sm font-medium px-4 py-2.5 hover:bg-charcoal-ink transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Release</span>
        </button>
      </div>

      {/* Form Editor */}
      {editingId !== null && (
        <form
          onSubmit={handleSubmit}
          className="bg-pure-white border border-bauhaus-cobalt p-6 sm:p-8 space-y-6"
        >
          <div className="flex items-center justify-between border-b border-sandstone-line pb-4">
            <h3 className="font-display text-lg font-bold text-charcoal-ink">
              {editingId === "new" ? "Create App / Game Release" : "Edit Release"}
            </h3>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="inline-flex items-center gap-1 text-xs font-mono uppercase tracking-wider text-warm-stone hover:text-charcoal-ink cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Cancel</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
                Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Atelier Nord Identity"
                className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
                Slug (optional, auto-generated)
              </label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="atelier-nord-identity"
                className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm font-mono focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
                Platform / Edition
              </label>
              <input
                type="text"
                value={form.client}
                onChange={(e) => setForm({ ...form, client: e.target.value })}
                placeholder="PC / Web · v1.0"
                className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
                Category *
              </label>
              <input
                type="text"
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="Indie Game / Application / Creative App"
                className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
                Year
              </label>
              <input
                type="text"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                placeholder="2026"
                className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm font-mono focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
                Release Date
              </label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm font-mono focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
              Summary *
            </label>
            <textarea
              required
              rows={2}
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              placeholder="Concise one-sentence overview shown on cards..."
              className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
                Tech Stack / Tags (comma-separated)
              </label>
              <input
                type="text"
                value={form.tagsInput}
                onChange={(e) =>
                  setForm({ ...form, tagsInput: e.target.value })
                }
                placeholder="Next.js, TypeScript, Tailwind CSS"
                className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
                Launch / Store URL
              </label>
              <input
                type="url"
                value={form.liveUrl}
                onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                placeholder="https://example.com"
                className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
              />
            </div>
          </div>

          <ImageInput
            label="Cover Image"
            value={form.coverImage}
            onChange={(coverImage) => setForm({ ...form, coverImage })}
          />

          {/* Case Study Markdown Editor */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
                Release Notes / Description (Markdown) *
              </label>
              <div className="inline-flex border border-sandstone-line bg-paper-sand/50">
                <button
                  type="button"
                  onClick={() => setDescTab("write")}
                  className={`px-3 py-1 text-xs font-mono cursor-pointer ${
                    descTab === "write"
                      ? "bg-charcoal-ink text-pure-white"
                      : "text-warm-stone hover:text-charcoal-ink"
                  }`}
                >
                  Write
                </button>
                <button
                  type="button"
                  onClick={() => setDescTab("preview")}
                  className={`px-3 py-1 text-xs font-mono cursor-pointer ${
                    descTab === "preview"
                      ? "bg-charcoal-ink text-pure-white"
                      : "text-warm-stone hover:text-charcoal-ink"
                  }`}
                >
                  Preview
                </button>
              </div>
            </div>

            {descTab === "write" ? (
              <textarea
                required
                rows={10}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="## Project Overview..."
                className="w-full border border-sandstone-line bg-paper-sand/40 px-4 py-3 text-sm font-mono leading-relaxed focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
              />
            ) : (
              <div className="border border-sandstone-line bg-paper-sand/30 p-6 min-h-[240px]">
                <MarkdownRenderer
                  content={form.description || "*Nothing to preview yet.*"}
                />
              </div>
            )}
          </div>

          {/* Flags */}
          <div className="flex flex-wrap items-center gap-6 pt-2 border-t border-sandstone-line">
            <label className="inline-flex items-center gap-2.5 text-sm text-charcoal-ink cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) =>
                  setForm({ ...form, featured: e.target.checked })
                }
                className="w-4 h-4 accent-bauhaus-cobalt"
              />
              <span>Featured on Home Page</span>
            </label>

            <label className="inline-flex items-center gap-2.5 text-sm text-charcoal-ink cursor-pointer">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) =>
                  setForm({ ...form, published: e.target.checked })
                }
                className="w-4 h-4 accent-bauhaus-cobalt"
              />
              <span>Published (Visible Publicly)</span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="border border-sandstone-line px-4 py-2.5 text-sm font-medium text-charcoal-ink hover:border-charcoal-ink cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 bg-bauhaus-cobalt text-pure-white px-6 py-2.5 text-sm font-medium hover:bg-charcoal-ink transition-colors disabled:opacity-60 cursor-pointer"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{editingId === "new" ? "Create Project" : "Save Changes"}</span>
            </button>
          </div>
        </form>
      )}

      {/* List */}
      <div className="bg-pure-white border border-sandstone-line divide-y divide-sandstone-line">
        {projects.length === 0 ? (
          <div className="p-10 text-center text-sm text-warm-stone">
            No projects yet. Click &ldquo;New Project&rdquo; to add your first
            case study.
          </div>
        ) : (
          projects.map((project) => {
            const busy = busyRowId === project.id;
            return (
              <div
                key={project.id}
                className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-20 h-14 shrink-0 border border-sandstone-line bg-paper-sand overflow-hidden">
                    <MediaImage
                      src={project.coverImage}
                      alt={project.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-warm-stone">
                      <span>{project.category}</span>
                      <span>·</span>
                      <span>{project.year}</span>
                      {!project.published && (
                        <span className="bg-paper-sand border border-sandstone-line px-1.5 py-0.5 text-charcoal-ink">
                          Draft
                        </span>
                      )}
                    </div>
                    <p className="font-display text-base font-bold text-charcoal-ink truncate">
                      {project.title}
                    </p>
                    <p className="text-xs text-warm-stone truncate max-w-xl">
                      {project.summary}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleToggle(project, "featured")}
                    title="Toggle Featured"
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-mono border transition-colors cursor-pointer ${
                      project.featured
                        ? "bg-bauhaus-cobalt text-pure-white border-bauhaus-cobalt"
                        : "bg-paper-sand/50 text-warm-stone border-sandstone-line hover:text-charcoal-ink"
                    }`}
                  >
                    <Star className="w-3.5 h-3.5" />
                    <span>{project.featured ? "Featured" : "Standard"}</span>
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleToggle(project, "published")}
                    title="Toggle Published"
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-mono border transition-colors cursor-pointer ${
                      project.published
                        ? "bg-pure-white text-charcoal-ink border-charcoal-ink"
                        : "bg-paper-sand/50 text-warm-stone border-sandstone-line"
                    }`}
                  >
                    {project.published ? (
                      <Eye className="w-3.5 h-3.5 text-bauhaus-cobalt" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5" />
                    )}
                    <span>{project.published ? "Published" : "Draft"}</span>
                  </button>

                  {project.published && (
                    <Link
                      href={`/portfolio/${project.slug}`}
                      target="_blank"
                      className="inline-flex items-center justify-center w-8 h-8 border border-sandstone-line text-warm-stone hover:text-bauhaus-cobalt hover:border-bauhaus-cobalt transition-colors"
                      title="View Public Page"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => openEditForm(project)}
                    className="inline-flex items-center gap-1 border border-sandstone-line px-2.5 py-1.5 text-xs font-medium text-charcoal-ink hover:border-bauhaus-cobalt hover:text-bauhaus-cobalt transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleDelete(project)}
                    className="inline-flex items-center justify-center w-8 h-8 border border-sandstone-line text-warm-stone hover:text-red-700 hover:border-red-300 transition-colors cursor-pointer"
                    title="Delete Project"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
