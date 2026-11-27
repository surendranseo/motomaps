import React from "react";
import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/legal/LegalPageLayout";

export const metadata: Metadata = { title: "Refund Policy" };

export default function RefundPolicyPage() {
  return (
    <LegalPageLayout
      title="Refund Policy"
      sections={[
        {
          heading: "1. Paid Listing Packages & Featured Placements",
          body: "Fees paid for Featured Seller Boosts, Spotlight placements, Dealer Subscriptions, and Business Featured Partner upgrades cover digital visibility services on motormap.in.",
        },
        {
          heading: "2. Duplicate Payments & Moderation Rejections",
          body: "If a duplicate payment occurs due to a payment gateway error, or if a submitted vehicle listing is rejected during initial moderation prior to going live (without policy violation fraud), users may request a refund review within 7 days via support@motormap.in.",
        },
        {
          heading: "3. Non-Refundable Activated Services",
          body: "Once a listing package or dealer subscription is activated and live on the marketplace, partial period refunds do not apply if a vehicle is sold early or paused voluntarily.",
        },
      ]}
    />
  );
}
