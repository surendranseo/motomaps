import React from "react";
import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/legal/LegalPageLayout";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPolicyPage() {
  return (
    <LegalPageLayout
      title="Privacy Policy"
      sections={[
        {
          heading: "1. Information We Collect",
          body: "MotorMap collects account registration details (name, email, mobile number, account role), vehicle listing specifications and photographs submitted by sellers, dealer/business profile information, and direct enquiry messages sent between users.",
        },
        {
          heading: "2. How Information Is Used",
          body: "Account and listing data is used to display marketplace listings, deliver buyer enquiries to sellers and dealers, process listing package payments and GST invoices, prevent fraudulent activity, and moderate platform submissions.",
        },
        {
          heading: "3. Protection of Private Documents",
          body: "Private vehicle registration documents, chassis identifiers, and owner identity records are not published on public listing pages. Users should share original documents only during verified in-person inspection.",
        },
        {
          heading: "4. Contact for Privacy Requests",
          body: "To request data access, correction, or account deletion, email support@motormap.in.",
        },
      ]}
    />
  );
}
