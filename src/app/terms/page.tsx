import React from "react";
import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/legal/LegalPageLayout";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <LegalPageLayout
      title="Terms and Conditions"
      sections={[
        {
          heading: "1. Platform Role",
          body: "MotorMap (motormap.in) operates as a vehicle marketplace and automotive business discovery directory. MotorMap does not own, inspect, buy, sell, finance, or deliver vehicles listed by individual owners or third-party dealerships.",
        },
        {
          heading: "2. User Responsibilities",
          body: "Sellers, dealers, and automotive businesses must provide accurate specifications, truthful photographs, and valid contact details. Buyers are responsible for independent physical and RTO document verification prior to completing any purchase.",
        },
        {
          heading: "3. Moderation & Account Suspension",
          body: "MotorMap reserves the right to reject, pause, or remove listings or accounts that violate listing rules, misrepresent vehicle details, or engage in spam or fraud.",
        },
      ]}
    />
  );
}
