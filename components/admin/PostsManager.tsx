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
  Trash2,
  X,
} from "lucide-react";
import type { BlogPost } from "@/lib/types";
import { MediaImage } from "@/components/MediaImage";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { ImageInput } from "./ImageInput";

interface PostsManagerProps {
  posts: BlogPost[];
  onRefresh: () => Promise<void>;
  onNotify: (message: string, type?: "success" | "error") => void;
}

interface PostFormState {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  author: string;
  tagsInput: string;
  publishedAt: string;
  published: boolean;
}

const EMPTY_FORM: PostFormState = {
  title: "",
  slug: "",
  excerpt: "",
  content: "## Introduction\n\nWrite your studio essay here using **Markdown**.",
  coverImage: "/images/blog-bauhaus.svg",
  author: "Utopixel Editorial",
  tagsInput: "Design Systems, Engineering",
  publishedAt: new Date().toISOString().slice(0, 10),
  published: true,
};

function postToForm(post: BlogPost): PostFormState {
  return {
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    content: post.content,
    coverImage: post.coverImage,
    author: post.author,
    tagsInput: post.tags.join(", "),
    publishedAt: post.publishedAt,
    published: post.published,
  };
}

export function PostsManager({
  posts,
  onRefresh,
  onNotify,
}: PostsManagerProps) {
  const [editingId, setEditingId] = useState<string | "new" | null>(null);
  const [form, setForm] = useState<PostFormState>(EMPTY_FORM);
  const [editorMode, setEditorMode] = useState<"write" | "split" | "preview">(
    "split"
  );
  const [saving, setSaving] = useState(false);
  const [busyRowId, setBusyRowId] = useState<string | null>(null);

  function openNewForm() {
    setForm({
      ...EMPTY_FORM,
      publishedAt: new Date().toISOString().slice(0, 10),
    });
    setEditorMode("split");
    setEditingId("new");
  }

  function openEditForm(post: BlogPost) {
    setForm(postToForm(post));
    setEditorMode("split");
    setEditingId(post.id);
  }

  async function handleTogglePublished(post: BlogPost) {
    setBusyRowId(post.id);
    try {
      const res = await fetch(`/api/posts/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: !post.published }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        onNotify(data.error || "Update failed.", "error");
        return;
      }
      await onRefresh();
      onNotify(`Article ${post.published ? "moved to drafts" : "published"}.`);
    } catch {
      onNotify("Network error updating article.", "error");
    } finally {
      setBusyRowId(null);
    }
  }

  async function handleDelete(post: BlogPost) {
    if (!window.confirm(`Delete "${post.title}"? This cannot be undone.`)) {
      return;
    }
    setBusyRowId(post.id);
    try {
      const res = await fetch(`/api/posts/${post.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        onNotify(data.error || "Delete failed.", "error");
        return;
      }
      await onRefresh();
      onNotify(`Deleted "${post.title}".`);
    } catch {
      onNotify("Network error deleting article.", "error");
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
      excerpt: form.excerpt,
      content: form.content,
      coverImage: form.coverImage,
      author: form.author,
      tags: form.tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      publishedAt: form.publishedAt,
      published: form.published,
    };

    try {
      const isNew = editingId === "new";
      const res = await fetch(
        isNew ? "/api/posts" : `/api/posts/${editingId}`,
        {
          method: isNew ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onNotify(data.error || "Failed to save article.", "error");
        setSaving(false);
        return;
      }
      await onRefresh();
      setEditingId(null);
      onNotify(isNew ? "Article published." : "Article updated.");
    } catch {
      onNotify("Network error saving article.", "error");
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
            Studio Devlog Posts
          </h2>
          <p className="text-sm text-warm-stone">
            Write and preview Markdown devlogs with automatic reading-time
            estimation.
          </p>
        </div>
        <button
          type="button"
          onClick={openNewForm}
          className="inline-flex items-center gap-2 bg-bauhaus-cobalt text-pure-white text-sm font-medium px-4 py-2.5 hover:bg-charcoal-ink transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Devlog</span>
        </button>
      </div>

      {/* Article Editor */}
      {editingId !== null && (
        <form
          onSubmit={handleSubmit}
          className="bg-pure-white border border-bauhaus-cobalt p-6 sm:p-8 space-y-6"
        >
          <div className="flex items-center justify-between border-b border-sandstone-line pb-4">
            <h3 className="font-display text-lg font-bold text-charcoal-ink">
              {editingId === "new" ? "Write New Article" : "Edit Article"}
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
                placeholder="Article headline"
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
                placeholder="article-url-slug"
                className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm font-mono focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
                Author
              </label>
              <input
                type="text"
                value={form.author}
                onChange={(e) => setForm({ ...form, author: e.target.value })}
                className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
                Publish Date
              </label>
              <input
                type="date"
                value={form.publishedAt}
                onChange={(e) =>
                  setForm({ ...form, publishedAt: e.target.value })
                }
                className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm font-mono focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={form.tagsInput}
                onChange={(e) =>
                  setForm({ ...form, tagsInput: e.target.value })
                }
                placeholder="Design Systems, Bauhaus, Next.js"
                className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
                Excerpt *
              </label>
              <input
                type="text"
                required
                value={form.excerpt}
                onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                placeholder="One or two sentences summarizing the article"
                className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
              />
            </div>
          </div>

          <ImageInput
            label="Cover Image"
            value={form.coverImage}
            onChange={(coverImage) => setForm({ ...form, coverImage })}
          />

          {/* Markdown Editor with Write / Split / Live Preview */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
                Article Body (Markdown) *
              </label>
              <div className="inline-flex border border-sandstone-line bg-paper-sand/50">
                {(["write", "split", "preview"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setEditorMode(mode)}
                    className={`px-3 py-1 text-xs font-mono capitalize cursor-pointer ${
                      editorMode === mode
                        ? "bg-charcoal-ink text-pure-white"
                        : "text-warm-stone hover:text-charcoal-ink"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div
              className={`grid gap-4 ${
                editorMode === "split"
                  ? "grid-cols-1 lg:grid-cols-2"
                  : "grid-cols-1"
              }`}
            >
              {editorMode !== "preview" && (
                <textarea
                  required
                  rows={14}
                  value={form.content}
                  onChange={(e) =>
                    setForm({ ...form, content: e.target.value })
                  }
                  className="w-full border border-sandstone-line bg-paper-sand/40 px-4 py-3 text-sm font-mono leading-relaxed focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none min-h-[340px]"
                />
              )}
              {editorMode !== "write" && (
                <div className="border border-sandstone-line bg-paper-sand/25 p-5 min-h-[340px] max-h-[540px] overflow-y-auto">
                  <MarkdownRenderer
                    content={form.content || "*Start writing to preview...*"}
                  />
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-sandstone-line">
            <label className="inline-flex items-center gap-2.5 text-sm text-charcoal-ink cursor-pointer">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) =>
                  setForm({ ...form, published: e.target.checked })
                }
                className="w-4 h-4 accent-bauhaus-cobalt"
              />
              <span>Published (Visible on Journal)</span>
            </label>

            <div className="flex items-center gap-3">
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
                <span>
                  {editingId === "new" ? "Create Article" : "Save Changes"}
                </span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* List */}
      <div className="bg-pure-white border border-sandstone-line divide-y divide-sandstone-line">
        {posts.length === 0 ? (
          <div className="p-10 text-center text-sm text-warm-stone">
            No articles yet. Click &ldquo;New Article&rdquo; to publish your
            first essay.
          </div>
        ) : (
          posts.map((post) => {
            const busy = busyRowId === post.id;
            return (
              <div
                key={post.id}
                className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-20 h-14 shrink-0 border border-sandstone-line bg-paper-sand overflow-hidden">
                    <MediaImage
                      src={post.coverImage}
                      alt={post.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-warm-stone">
                      <span>{post.publishedAt}</span>
                      <span>·</span>
                      <span>{post.readingTime}</span>
                      <span>·</span>
                      <span>{post.author}</span>
                    </div>
                    <p className="font-display text-base font-bold text-charcoal-ink truncate">
                      {post.title}
                    </p>
                    <p className="text-xs text-warm-stone truncate max-w-xl">
                      {post.excerpt}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleTogglePublished(post)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-mono border transition-colors cursor-pointer ${
                      post.published
                        ? "bg-pure-white text-charcoal-ink border-charcoal-ink"
                        : "bg-paper-sand/50 text-warm-stone border-sandstone-line"
                    }`}
                  >
                    {post.published ? (
                      <Eye className="w-3.5 h-3.5 text-bauhaus-cobalt" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5" />
                    )}
                    <span>{post.published ? "Published" : "Draft"}</span>
                  </button>

                  {post.published && (
                    <Link
                      href={`/blog/${post.slug}`}
                      target="_blank"
                      className="inline-flex items-center justify-center w-8 h-8 border border-sandstone-line text-warm-stone hover:text-bauhaus-cobalt hover:border-bauhaus-cobalt transition-colors"
                      title="View Public Article"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => openEditForm(post)}
                    className="inline-flex items-center gap-1 border border-sandstone-line px-2.5 py-1.5 text-xs font-medium text-charcoal-ink hover:border-bauhaus-cobalt hover:text-bauhaus-cobalt transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleDelete(post)}
                    className="inline-flex items-center justify-center w-8 h-8 border border-sandstone-line text-warm-stone hover:text-red-700 hover:border-red-300 transition-colors cursor-pointer"
                    title="Delete Article"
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
