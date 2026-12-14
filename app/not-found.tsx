import type { Metadata } from "next";
import { PageLink } from "@/components/page-link";

// Without this the 404 inherits the home page's canonical URL and its
// "index, follow" robots tag, which tells search engines a missing page is
// the home page.
export const metadata: Metadata = {
  robots: { index: false, follow: true },
  alternates: { canonical: null },
};

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
      <h1 className="font-serif font-semibold italic tracking-tight text-foreground mb-4"
        style={{ fontSize: "clamp(6rem, 20vw, 12rem)", lineHeight: 1 }}
      >
        404
      </h1>
      <p className="text-muted-foreground text-base max-w-xs leading-relaxed mb-10">
        This page doesn&apos;t exist yet. Neither did most good ideas.
      </p>
      <PageLink
        href="/"
        className="text-foreground text-sm font-semibold hover-lift"
        style={{ textShadow: "0 0 0.6px currentColor, 0 0 0.6px currentColor" }}
      >
        Go home
      </PageLink>
    </div>
  );
}
