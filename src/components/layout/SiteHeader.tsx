import React, { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { getAllDistricts, getSiteSettings } from "@/db/queries";
import { SiteHeaderClient } from "./SiteHeaderClient";
import { VisitorLoginPrompt } from "@/components/common/VisitorLoginPrompt";

export async function SiteHeader({ currentDistrictSlug }: { currentDistrictSlug?: string }) {
  const user = await getCurrentUser();
  const settings = getSiteSettings();
  const districts = getAllDistricts().map((d) => ({
    name: d.name,
    tamilName: d.tamilName,
    slug: d.slug,
  }));

  return (
    <>
      <SiteHeaderClient
        user={user}
        districts={districts}
        currentDistrictSlug={currentDistrictSlug}
      />
      <Suspense fallback={null}>
        <VisitorLoginPrompt
          isLoggedIn={Boolean(user)}
          promptSeconds={Number(settings.visitor_prompt_seconds || 15)}
        />
      </Suspense>
    </>
  );
}
