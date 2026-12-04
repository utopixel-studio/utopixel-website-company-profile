import React from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getCachedSiteConfig } from "@/lib/data";

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteConfig = await getCachedSiteConfig();

  return (
    <div className="min-h-screen flex flex-col bg-paper-sand text-charcoal-ink">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer siteConfig={siteConfig} />
    </div>
  );
}
