import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Nav } from "@/components/Nav";
import { env } from "@/lib/env";
import "./globals.css";

export const metadata: Metadata = { title: "Study Companion" };

// Settings are read on each request, not frozen at build time.
export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-white text-gray-900">
        <div className="mx-auto max-w-3xl space-y-6 px-4 py-6">
          <header className="space-y-3">
            <p className="font-semibold">Study Companion</p>
            <Nav />
          </header>
          {!env.hasApiKey && (
            <p role="alert" className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">
              No Claude API key found. Add <code>ANTHROPIC_API_KEY=your-key</code> to the <code>.env</code> file in
              the project folder, then restart the app.
            </p>
          )}
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
