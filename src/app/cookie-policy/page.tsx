import React from "react";
import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/legal/LegalPageLayout";

export const metadata: Metadata = { title: "Cookie Policy" };

export default function CookiePolicyPage() {
  return (
    <LegalPageLayout
      title="Cookie Policy"
      sections={[
        {
          heading: "1. Essential Session Cookies",
          body: "MotorMap uses strictly necessary HTTP-only session cookies (mm_session) to keep signed-in users authenticated across marketplace pages and dashboards.",
        },
        {
          heading: "2. Preferences",
          body: "Optional local storage and URL parameters preserve selected Tamil Nadu districts, marketplace filters, and multi-step listing progress.",
        },
      ]}
    />
  );
}
