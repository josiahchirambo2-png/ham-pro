import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { AfterGraduation } from "@/components/aftergrad/page";

export const Route = createFileRoute("/after-graduation")({
  ssr: false,
  validateSearch: (raw: Record<string, unknown>): { tab?: string; q?: string; country?: string; course?: string; type?: string; intake?: string; category?: string; coverage?: string; view?: string; budget?: number; tool?: string } => ({
    tab: typeof raw["tab"] === "string" ? raw["tab"] : undefined,
    q: typeof raw["q"] === "string" ? raw["q"] : undefined,
    country: typeof raw["country"] === "string" ? raw["country"] : undefined,
    course: typeof raw["course"] === "string" ? raw["course"] : undefined,
    type: typeof raw["type"] === "string" ? raw["type"] : undefined,
    intake: typeof raw["intake"] === "string" ? raw["intake"] : undefined,
    category: typeof raw["category"] === "string" ? raw["category"] : undefined,
    coverage: typeof raw["coverage"] === "string" ? raw["coverage"] : undefined,
    view: typeof raw["view"] === "string" ? raw["view"] : undefined,
    tool: typeof raw["tool"] === "string" ? raw["tool"] : undefined,
    budget: typeof raw["budget"] === "number" && Number.isFinite(raw["budget"]) ? raw["budget"] : undefined,
  }),
  head: () => ({ meta: [
    { title: "After Graduation — Universities & Scholarships | KIT AI" },
    { name: "description", content: "Plan life after Grade 12 with university matching, scholarship guidance, private application tools and ASAP in KIT AI." },
    { property: "og:title", content: "After Graduation — KIT AI" },
    { property: "og:description", content: "Explore universities, compare study costs, and prepare scholarship applications with KIT AI." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <AppShell><AfterGraduation /></AppShell>,
});