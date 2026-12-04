"use client";

import React, { useState } from "react";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import type { ServiceItem, SiteConfig } from "@/lib/types";

interface SettingsManagerProps {
  siteConfig: SiteConfig;
  onRefresh: () => Promise<void>;
  onNotify: (message: string, type?: "success" | "error") => void;
}

export function SettingsManager({
  siteConfig,
  onRefresh,
  onNotify,
}: SettingsManagerProps) {
  const [form, setForm] = useState<SiteConfig>(siteConfig);
  const [saving, setSaving] = useState(false);

  function updateService(index: number, patch: Partial<ServiceItem>) {
    const next = form.services.map((svc, idx) =>
      idx === index ? { ...svc, ...patch } : svc
    );
    setForm({ ...form, services: next });
  }

  function addService() {
    const nextNumber = String(form.services.length + 1).padStart(2, "0");
    setForm({
      ...form,
      services: [
        ...form.services,
        {
          id: `svc-${Date.now()}`,
          number: nextNumber,
          title: "New Studio Discipline",
          description: "Describe the scope and deliverables of this service.",
        },
      ],
    });
  }

  function removeService(index: number) {
    setForm({
      ...form,
      services: form.services.filter((_, idx) => idx !== index),
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onNotify(data.error || "Failed to update settings.", "error");
        setSaving(false);
        return;
      }
      await onRefresh();
      onNotify("Site settings saved and public pages revalidated.");
    } catch {
      onNotify("Network error saving settings.", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-pure-white border border-sandstone-line p-5">
        <div>
          <h2 className="font-display text-xl font-bold text-charcoal-ink">
            Studio Profile & Site Settings
          </h2>
          <p className="text-sm text-warm-stone">
            Changes update the Home hero, About & Services block, Footer, and
            contact metadata across the entire site.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-bauhaus-cobalt text-pure-white text-sm font-medium px-5 py-2.5 hover:bg-charcoal-ink transition-colors disabled:opacity-60 cursor-pointer shrink-0"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          <span>Save Settings</span>
        </button>
      </div>

      {/* Hero & Brand */}
      <section className="bg-pure-white border border-sandstone-line p-6 space-y-5">
        <h3 className="font-mono text-xs uppercase tracking-widest text-bauhaus-cobalt border-b border-sandstone-line pb-3">
          01 / Brand & Hero Section
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
              Company Name
            </label>
            <input
              type="text"
              required
              value={form.companyName}
              onChange={(e) =>
                setForm({ ...form, companyName: e.target.value })
              }
              className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
              Tagline
            </label>
            <input
              type="text"
              required
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
            Hero Eyebrow
          </label>
          <input
            type="text"
            value={form.heroEyebrow}
            onChange={(e) => setForm({ ...form, heroEyebrow: e.target.value })}
            className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm font-mono focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
            Hero Headline
          </label>
          <input
            type="text"
            required
            value={form.heroTitle}
            onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
            className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
            Hero Subtitle
          </label>
          <textarea
            rows={3}
            required
            value={form.heroSubtitle}
            onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
            className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
              Primary CTA Label
            </label>
            <input
              type="text"
              value={form.heroPrimaryCtaLabel}
              onChange={(e) =>
                setForm({ ...form, heroPrimaryCtaLabel: e.target.value })
              }
              className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
              Secondary CTA Label
            </label>
            <input
              type="text"
              value={form.heroSecondaryCtaLabel}
              onChange={(e) =>
                setForm({ ...form, heroSecondaryCtaLabel: e.target.value })
              }
              className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* About & Focus Areas */}
      <section className="bg-pure-white border border-sandstone-line p-6 space-y-5">
        <h3 className="font-mono text-xs uppercase tracking-widest text-bauhaus-cobalt border-b border-sandstone-line pb-3">
          02 / Studio Story & Focus Areas
        </h3>

        <div className="space-y-1.5">
          <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
            About Heading
          </label>
          <input
            type="text"
            required
            value={form.aboutHeading}
            onChange={(e) => setForm({ ...form, aboutHeading: e.target.value })}
            className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
            About Copy
          </label>
          <textarea
            rows={4}
            required
            value={form.aboutBody}
            onChange={(e) => setForm({ ...form, aboutBody: e.target.value })}
            className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
          />
        </div>

        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-wider text-charcoal-ink">
              Studio Focus Areas
            </span>
            <button
              type="button"
              onClick={addService}
              className="inline-flex items-center gap-1.5 text-xs font-mono border border-sandstone-line px-3 py-1.5 hover:border-bauhaus-cobalt hover:text-bauhaus-cobalt cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Focus Area</span>
            </button>
          </div>

          <div className="space-y-3">
            {form.services.map((service, idx) => (
              <div
                key={service.id}
                className="border border-sandstone-line bg-paper-sand/30 p-4 space-y-3"
              >
                <div className="grid grid-cols-12 gap-3 items-center">
                  <div className="col-span-3 sm:col-span-2">
                    <input
                      type="text"
                      value={service.number}
                      onChange={(e) =>
                        updateService(idx, { number: e.target.value })
                      }
                      aria-label="Service number"
                      className="w-full border border-sandstone-line bg-pure-white px-2.5 py-2 text-xs font-mono text-bauhaus-cobalt"
                    />
                  </div>
                  <div className="col-span-7 sm:col-span-9">
                    <input
                      type="text"
                      value={service.title}
                      onChange={(e) =>
                        updateService(idx, { title: e.target.value })
                      }
                      aria-label="Service title"
                      className="w-full border border-sandstone-line bg-pure-white px-3 py-2 text-sm font-medium"
                    />
                  </div>
                  <div className="col-span-2 sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeService(idx)}
                      className="inline-flex items-center justify-center w-8 h-8 border border-sandstone-line bg-pure-white text-warm-stone hover:text-red-700 hover:border-red-300 cursor-pointer"
                      title="Remove service"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={service.description}
                  onChange={(e) =>
                    updateService(idx, { description: e.target.value })
                  }
                  className="w-full border border-sandstone-line bg-pure-white px-3 py-2 text-sm text-charcoal-ink"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact & Socials */}
      <section className="bg-pure-white border border-sandstone-line p-6 space-y-5">
        <h3 className="font-mono text-xs uppercase tracking-widest text-bauhaus-cobalt border-b border-sandstone-line pb-3">
          03 / Contact, Social Links & Footer
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="space-y-1.5">
            <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
              Contact Email
            </label>
            <input
              type="email"
              required
              value={form.contactEmail}
              onChange={(e) =>
                setForm({ ...form, contactEmail: e.target.value })
              }
              className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
              Location
            </label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
              Studio Status Badge
            </label>
            <input
              type="text"
              value={form.availability}
              onChange={(e) =>
                setForm({ ...form, availability: e.target.value })
              }
              className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {(["github", "linkedin", "instagram", "dribbble"] as const).map(
            (network) => (
              <div key={network} className="space-y-1.5">
                <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
                  {network} URL
                </label>
                <input
                  type="url"
                  value={form.socials[network] || ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      socials: { ...form.socials, [network]: e.target.value },
                    })
                  }
                  placeholder={`https://${network}.com/...`}
                  className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
                />
              </div>
            )
          )}
        </div>

        <div className="space-y-1.5">
          <label className="block font-mono text-xs uppercase tracking-wider text-charcoal-ink">
            Footer Note
          </label>
          <input
            type="text"
            value={form.footerNote}
            onChange={(e) => setForm({ ...form, footerNote: e.target.value })}
            className="w-full border border-sandstone-line bg-paper-sand/40 px-3.5 py-2.5 text-sm focus:bg-pure-white focus:border-bauhaus-cobalt focus:outline-none"
          />
        </div>
      </section>
    </form>
  );
}
