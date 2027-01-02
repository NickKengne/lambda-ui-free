"use client";

import type { ComponentType } from "react";
import dynamic from "next/dynamic";
import { AvatarPhotos } from "@/components/lambda/avatar";
import { PHOTOS } from "@/lib/library/fake";

type Bundle = ComponentType<{ slug: string }>;

/** Separate bundles, so a page only downloads the part it shows. Everything not listed below lives in demos.tsx. */
const CoreDemo: Bundle = dynamic(() => import("./demos"));

const BUNDLES: [Bundle, string[]][] = [
  [dynamic(() => import("./demos-rest")), [
    "button-group", "floating-button-group", "expanding-button-group", "action-swap", "icon-morph", "confirm-morph", "theme-switcher", "user-menu",
    "expanding-search", "form-field", "money-input", "phone-input", "billing-toggle", "rating", "elastic-slider", "range-histogram", "time-picker",
    "file-dropzone", "mega-menu", "table-of-contents", "scroll-area", "expandable-text", "bottom-sheet", "hover-card", "confirm-popover", "announcement-bar",
    "cookie-consent", "undo-toast", "countdown", "onboarding-checklist", "presence-stack", "card", "metric-ticker", "image-compare", "carousel",
  ]],
  [dynamic(() => import("./demos-ai")), [
    "ai-chat", "ai-composer", "ai-answer", "model-picker", "agent-memory", "ai-side-panel", "ai-inline-edit", "ai-insight-card", "catch-up",
    "ai-feature-launch", "ai-search-bar", "ai-setup-wizard", "lead-scoring",
  ]],
  [dynamic(() => import("./demos-app")), [
    "sidebar", "page-header", "selection-toolbar", "search-results", "task-breakdown", "goal-tracker", "feedback-board", "release-readiness",
    "sign-up-form", "otp-input", "two-factor-setup", "multi-step-form", "settings-page", "security-settings", "notification-preferences",
    "billing-overview", "cancel-flow", "team-members", "invite-people", "roles-and-permissions", "profile-page",
  ]],
  [dynamic(() => import("./demos-data")), [
    "kpi-overview", "metric-explorer", "revenue-explorer", "mrr-waterfall", "cohort-retention", "usage-forecast", "uptime-status", "account-health",
    "budget-variance", "agent-run", "agent-tasks", "agent-approvals", "agent-routines", "agent-gallery", "mcp-servers", "knowledge-base", "api-keys",
    "webhooks", "integrations", "import-wizard", "environment-variables",
  ]],
  [dynamic(() => import("./demos-site")), [
    "pricing-plans", "plan-comparison", "pricing-calculator", "checkout-summary", "credit-top-up", "activity-feed", "support-widget",
    "feature-voting", "site-header", "hero-section", "feature-grid", "logo-marquee", "stats-band", "faq-section", "changelog-feed", "blog-grid",
    "newsletter-signup", "cta-section", "site-footer",
  ]],
  [dynamic(() => import("./demos-motion")), [
    "magnetic-button", "send-button", "download-button", "like-button", "border-beam", "spotlight-card", "tilt-card", "flip-card", "connection-beam",
    "dot-field", "gradient-mesh", "logo-orbit", "thinking-indicator", "stream-text", "connection-string", "animated-list", "expanding-panels",
    "scroll-stack", "text-scramble", "typewriter", "text-marker", "word-rotate",
  ]],
  [dynamic(() => import("./demos-studio")), [
    "permission-request", "mesh-hero",
  ]],
  [dynamic(() => import("./demos-pages")), [
    "kanban-board", "gantt-timeline", "metrics-dashboard", "revenue-dashboard", "inbox-triage", "support-conversation", "help-center",
    "week-calendar", "month-calendar", "crm-contacts", "team-directory", "product-listing", "product-detail", "invoice-studio", "docs-site",
  ]],
  [dynamic(() => import("./demos-templates")), [
    "relay", "harbor", "cadence",
  ]],
  [dynamic(() => import("./demos-marketing")), [
    "feature-rows", "signup-cta", "dark-cta", "simple-footer",
  ]],
  [dynamic(() => import("./demos-kit")), [
    "slot-text", "morph-select", "streamgraph", "ridgeline",
  ]],
  [dynamic(() => import("./demos-kit3")), [
    "date-reel",
  ]],
  [dynamic(() => import("./demos-kit4")), [
    "spoiler-dust", "cover-flow", "dot-matrix-loader", "onboarding-survey",
  ]],
  [dynamic(() => import("./demos-kit5")), [
    "promo-bar", "file-icon", "storage-meter", "floating-navbar", "docs-navbar", "docs-sidebar", "peek-sidebar",
  ]],
  [dynamic(() => import("./demos-navbars")), [
    "assistant-navbar", "editor-navbar", "player-navbar", "streaming-navbar", "travel-navbar", "bank-navbar",
    "market-navbar", "social-navbar", "delivery-navbar", "course-navbar", "news-navbar", "calendar-navbar",
  ]],
  [dynamic(() => import("./demos-landings")), [
    "tracker-landing", "music-landing",
  ]],
  [dynamic(() => import("./demos-three")), [
    "image-ripple", "dither-object",
  ]],
];

const BY_SLUG = new Map(BUNDLES.flatMap(([bundle, slugs]) => slugs.map((slug) => [slug, bundle] as const)));

export function Demo({ slug }: { slug: string }) {
  const Preview = BY_SLUG.get(slug) ?? CoreDemo;
  return <AvatarPhotos photos={PHOTOS}><Preview slug={slug} /></AvatarPhotos>;
}
