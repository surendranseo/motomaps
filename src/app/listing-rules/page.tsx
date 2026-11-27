import React from "react";
import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/legal/LegalPageLayout";

export const metadata: Metadata = { title: "Listing Rules" };

export default function ListingRulesPage() {
  return (
    <LegalPageLayout
      title="Listing Rules"
      sections={[
        {
          heading: "1. One Vehicle Per Listing",
          body: "Each vehicle listing must represent a single real vehicle available for sale in Tamil Nadu. Bulk catalogue dumping inside one listing is not permitted.",
        },
        {
          heading: "2. Prohibited Content",
          body: "Unlawful vehicles, stolen goods, forged registration details, misleading low-ball token prices, and non-automotive advertisements are strictly prohibited and will result in immediate rejection and account suspension.",
        },
        {
          heading: "3. Accurate Categorization",
          body: "Select the exact vehicle category (Cars, Bikes, Scooters, Electric Vehicles, Commercial Vehicles, Trucks, Buses, Vans, Tractors, Agricultural Equipment, Construction Equipment, Heavy Machinery) and accurate district/locality.",
        },
      ]}
    />
  );
}
