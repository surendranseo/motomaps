import React from "react";
import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/legal/LegalPageLayout";

export const metadata: Metadata = { title: "Seller Guidelines" };

export default function SellerGuidelinesPage() {
  return (
    <LegalPageLayout
      title="Seller Guidelines"
      sections={[
        {
          heading: "1. Honest Vehicle Representation",
          body: "Always list exact manufacturing year, odometer reading, fuel type, ownership count, and known mechanical or cosmetic issues.",
        },
        {
          heading: "2. Real Vehicle Photographs Only",
          body: "Upload clear photographs of the actual vehicle being sold. Do not use brochure renders, watermarked competitor photos, or unrelated landmark/stock images.",
        },
        {
          heading: "3. Keep Status Up to Date",
          body: "Promptly pause or mark your listing as Sold from your dashboard once a transaction completes.",
        },
      ]}
    />
  );
}
