import { NextResponse } from "next/server";
import {
  getAllDistricts,
  getBrandsWithModels,
  getBusinessCategoriesWithCounts,
  getCategoriesWithCounts,
  getLocalitiesByDistrictSlugOrAll,
  getPackages,
} from "@/db/queries";

export async function GET() {
  return NextResponse.json({
    districts: getAllDistricts(),
    localities: getLocalitiesByDistrictSlugOrAll(),
    categories: getCategoriesWithCounts(),
    ...getBrandsWithModels(),
    businessCategories: getBusinessCategoriesWithCounts(),
    packages: getPackages(),
  });
}
