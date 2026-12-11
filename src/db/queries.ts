import { getDb } from "./index";
import { ensureSeeded } from "./seed";
import { TAMIL_NADU_MAIN_CITIES, type MainCitySeed } from "@/data/tamilnadu-main-cities";

export interface DistrictSummary {
  id: number;
  name: string;
  tamilName: string;
  slug: string;
  region: string;
  description: string;
  nearbySlugs: string[];
  landmarkName: string;
  imagePath: string;
  imageAlt: string;
  imageCaption: string;
  sourceUrl: string;
  licenseInfo: string;
  photographerCredit: string;
  activeVehiclesCount: number;
  dealersCount: number;
  businessesCount: number;
}

export interface VehicleCardData {
  id: number;
  referenceCode: string;
  slug: string;
  title: string;
  modelName: string;
  variant: string;
  year: number;
  priceInr: number;
  negotiable: boolean;
  kmDriven: number | null;
  fuelType: string;
  transmission: string | null;
  bodyType: string | null;
  ownershipCount: number | null;
  conditionType: "new" | "used";
  engineCc: number | null;
  loadCapacityKg: number | null;
  horsepower: number | null;
  sellerType: "individual" | "dealer";
  status: string;
  isFeatured: boolean;
  isVerifiedListing: boolean;
  isDealerVerified: boolean;
  categoryName: string;
  categorySlug: string;
  brandName: string;
  brandSlug: string;
  districtName: string;
  districtSlug: string;
  localityName: string | null;
  primaryImage: string;
  dealerSlug: string | null;
  dealerName: string | null;
  viewsCount: number;
  contactClicksCount: number;
  createdAt: string;
}

export interface DealerCardData {
  id: number;
  name: string;
  slug: string;
  dealerType: string;
  brandsCsv: string;
  description: string;
  logoUrl: string | null;
  coverUrl: string | null;
  address: string;
  districtName: string;
  districtSlug: string;
  localityName: string | null;
  phone: string;
  whatsapp: string | null;
  website: string | null;
  openingHours: string;
  isVerified: boolean;
  isFeatured: boolean;
  approvalStatus: string;
  activeInventoryCount: number;
}

export interface BusinessCardData {
  id: number;
  name: string;
  slug: string;
  categoryName: string;
  categorySlug: string;
  description: string;
  logoUrl: string | null;
  coverUrl: string | null;
  address: string;
  districtName: string;
  districtSlug: string;
  localityName: string | null;
  phone: string;
  whatsapp: string | null;
  website: string | null;
  workingHours: string;
  services: string[];
  isVerified: boolean;
  isFeatured: boolean;
  approvalStatus: string;
  claimStatus: string;
  viewsCount: number;
  contactClicksCount: number;
}

export function getAllDistricts(regionFilter?: string): DistrictSummary[] {
  ensureSeeded();
  const db = getDb();
  const params: any[] = [];
  let where = "WHERE d.is_active = 1";
  if (regionFilter && regionFilter !== "all") {
    where += " AND d.region = ?";
    params.push(regionFilter);
  }

  const rows = db
    .prepare(
      `SELECT d.id, d.name, d.tamil_name, d.slug, d.region, d.description, d.nearby_slugs,
              di.landmark_name, di.file_path, di.alt_text, di.caption, di.source_url, di.license_info, di.photographer_credit,
              (SELECT COUNT(*) FROM vehicles v WHERE v.district_id = d.id AND v.status = 'active') AS active_vehicles_count,
              (SELECT COUNT(*) FROM dealers dl WHERE dl.district_id = d.id AND dl.approval_status = 'approved') AS dealers_count,
              (SELECT COUNT(*) FROM businesses b WHERE b.district_id = d.id AND b.approval_status = 'approved') AS businesses_count
       FROM districts d
       LEFT JOIN district_images di ON di.id = (
         SELECT id FROM district_images WHERE district_id = d.id AND is_active = 1 ORDER BY is_primary DESC, sort_order ASC, id ASC LIMIT 1
       )
       ${where}
       ORDER BY d.name ASC`
    )
    .all(...params) as any[];

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    tamilName: r.tamil_name,
    slug: r.slug,
    region: r.region,
    description: r.description,
    nearbySlugs: JSON.parse(r.nearby_slugs || "[]"),
    landmarkName: r.landmark_name || r.name,
    imagePath: r.file_path || `/districts/${r.slug}-illustration.svg`,
    imageAlt: r.alt_text || `${r.name} Tamil Nadu`,
    imageCaption: r.caption || r.name,
    sourceUrl: r.source_url || "",
    licenseInfo: r.license_info || "",
    photographerCredit: r.photographer_credit || "",
    activeVehiclesCount: r.active_vehicles_count ?? 0,
    dealersCount: r.dealers_count ?? 0,
    businessesCount: r.businesses_count ?? 0,
  }));
}

export function getDistrictBySlug(slug: string) {
  ensureSeeded();
  const db = getDb();
  const r = db
    .prepare(
      `SELECT d.*, di.landmark_name, di.file_path, di.alt_text, di.caption, di.source_url, di.license_info, di.photographer_credit,
              (SELECT COUNT(*) FROM vehicles v WHERE v.district_id = d.id AND v.status = 'active') AS active_vehicles_count,
              (SELECT COUNT(*) FROM dealers dl WHERE dl.district_id = d.id AND dl.approval_status = 'approved') AS dealers_count,
              (SELECT COUNT(*) FROM businesses b WHERE b.district_id = d.id AND b.approval_status = 'approved') AS businesses_count
       FROM districts d
       LEFT JOIN district_images di ON di.id = (
         SELECT id FROM district_images WHERE district_id = d.id AND is_active = 1 ORDER BY is_primary DESC, sort_order ASC, id ASC LIMIT 1
       )
       WHERE d.slug = ? AND d.is_active = 1
       LIMIT 1`
    )
    .get(slug) as any;

  if (!r) return null;

  const gallery = db
    .prepare("SELECT * FROM district_images WHERE district_id = ? AND is_active = 1 ORDER BY is_primary DESC, sort_order ASC")
    .all(r.id) as any[];

  const localities = db
    .prepare("SELECT id, name, slug, locality_type FROM localities WHERE district_id = ? AND is_active = 1 ORDER BY name ASC")
    .all(r.id) as any[];

  const nearbySlugs: string[] = JSON.parse(r.nearby_slugs || "[]");
  const nearby =
    nearbySlugs.length > 0
      ? (db
          .prepare(
            `SELECT d.name, d.tamil_name, d.slug, di.file_path,
                    (SELECT COUNT(*) FROM vehicles v WHERE v.district_id = d.id AND v.status = 'active') AS active_vehicles_count
             FROM districts d
             LEFT JOIN district_images di ON di.id = (
               SELECT id FROM district_images WHERE district_id = d.id AND is_active = 1 ORDER BY is_primary DESC, id ASC LIMIT 1
             )
             WHERE d.slug IN (${nearbySlugs.map(() => "?").join(",")})`
          )
          .all(...nearbySlugs) as any[])
      : [];

  return {
    id: r.id,
    name: r.name,
    tamilName: r.tamil_name,
    slug: r.slug,
    region: r.region,
    description: r.description,
    nearbySlugs,
    landmarkName: r.landmark_name || r.name,
    imagePath: r.file_path || `/districts/${r.slug}-illustration.svg`,
    imageAlt: r.alt_text || `${r.name} Tamil Nadu`,
    imageCaption: r.caption || r.name,
    sourceUrl: r.source_url || "",
    licenseInfo: r.license_info || "",
    photographerCredit: r.photographer_credit || "",
    activeVehiclesCount: r.active_vehicles_count ?? 0,
    dealersCount: r.dealers_count ?? 0,
    businessesCount: r.businesses_count ?? 0,
    gallery,
    localities,
    nearby,
  };
}

export interface MainCitySummary extends MainCitySeed {
  activeVehiclesCount: number;
  dealersCount: number;
  businessesCount: number;
}

export function getMainCitiesWithCounts(): MainCitySummary[] {
  ensureSeeded();
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT d.slug,
              (SELECT COUNT(*) FROM vehicles v WHERE v.district_id = d.id AND v.status = 'active') AS active_vehicles_count,
              (SELECT COUNT(*) FROM dealers dl WHERE dl.district_id = d.id AND dl.approval_status = 'approved') AS dealers_count,
              (SELECT COUNT(*) FROM businesses b WHERE b.district_id = d.id AND b.approval_status = 'approved') AS businesses_count
       FROM districts d
       WHERE d.is_active = 1`
    )
    .all() as {
    slug: string;
    active_vehicles_count: number;
    dealers_count: number;
    businesses_count: number;
  }[];

  const countsByDistrict = new Map(rows.map((r) => [r.slug, r]));
  return TAMIL_NADU_MAIN_CITIES.map((city) => {
    const counts = countsByDistrict.get(city.districtSlug);
    return {
      ...city,
      activeVehiclesCount: counts?.active_vehicles_count ?? 0,
      dealersCount: counts?.dealers_count ?? 0,
      businessesCount: counts?.businesses_count ?? 0,
    };
  });
}

export function getCategoriesWithCounts() {
  ensureSeeded();
  const db = getDb();
  return db
    .prepare(
      `SELECT vc.id, vc.name, vc.slug, vc.category_group AS categoryGroup, vc.icon, vc.description,
              (SELECT COUNT(*) FROM vehicles v WHERE v.category_id = vc.id AND v.status = 'active') AS activeCount
       FROM vehicle_categories vc
       WHERE vc.is_active = 1
       ORDER BY vc.sort_order ASC`
    )
    .all() as {
      id: number;
      name: string;
      slug: string;
      categoryGroup: string;
      icon: string;
      description: string;
      activeCount: number;
    }[];
}

export function getBrandsWithModels() {
  ensureSeeded();
  const db = getDb();
  const brands = db
    .prepare("SELECT id, name, slug, segment, is_popular AS isPopular FROM brands WHERE is_active = 1 ORDER BY is_popular DESC, name ASC")
    .all() as any[];
  const models = db
    .prepare("SELECT id, brand_id AS brandId, category_slug AS categorySlug, name, slug FROM vehicle_models WHERE is_active = 1 ORDER BY name ASC")
    .all() as any[];
  return { brands, models };
}

export function getLocalitiesByDistrictSlugOrAll() {
  ensureSeeded();
  const db = getDb();
  return db
    .prepare(
      `SELECT l.id, l.district_id AS districtId, d.slug AS districtSlug, l.name, l.slug, l.locality_type AS localityType
       FROM localities l
       JOIN districts d ON d.id = l.district_id
       WHERE l.is_active = 1
       ORDER BY l.name ASC`
    )
    .all() as { id: number; districtId: number; districtSlug: string; name: string; slug: string; localityType: string }[];
}

export interface VehicleSearchParams {
  category?: string;
  brand?: string;
  model?: string;
  variant?: string;
  district?: string;
  locality?: string;
  fuel?: string;
  transmission?: string;
  bodyType?: string;
  ownership?: string;
  condition?: string;
  sellerType?: string;
  yearMin?: number;
  yearMax?: number;
  priceMin?: number;
  priceMax?: number;
  kmMax?: number;
  engineCcMin?: number;
  loadCapacityMin?: number;
  horsepowerMin?: number;
  q?: string;
  dealerSlug?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export function searchVehicles(filters: VehicleSearchParams): {
  items: VehicleCardData[];
  total: number;
  page: number;
  totalPages: number;
} {
  ensureSeeded();
  const db = getDb();
  const where: string[] = ["v.status = 'active'"];
  const params: any[] = [];

  if (filters.category && filters.category !== "all") {
    if (filters.category === "electric-vehicles") {
      where.push("vc.slug IN ('electric-cars','electric-bikes')");
    } else if (filters.category === "agricultural-equipment") {
      where.push("vc.slug IN ('agricultural-vehicles','tractors')");
    } else {
      where.push("vc.slug = ?");
      params.push(filters.category);
    }
  }
  if (filters.brand) {
    where.push("b.slug = ?");
    params.push(filters.brand);
  }
  if (filters.model) {
    where.push("LOWER(v.model_name) LIKE ?");
    params.push(`%${filters.model.toLowerCase()}%`);
  }
  if (filters.variant) {
    where.push("LOWER(v.variant) LIKE ?");
    params.push(`%${filters.variant.toLowerCase()}%`);
  }
  if (filters.district) {
    where.push("d.slug = ?");
    params.push(filters.district);
  }
  if (filters.locality) {
    where.push("l.slug = ?");
    params.push(filters.locality);
  }
  if (filters.fuel) {
    where.push("LOWER(v.fuel_type) = ?");
    params.push(filters.fuel.toLowerCase());
  }
  if (filters.transmission) {
    where.push("LOWER(v.transmission) = ?");
    params.push(filters.transmission.toLowerCase());
  }
  if (filters.bodyType) {
    where.push("LOWER(v.body_type) = ?");
    params.push(filters.bodyType.toLowerCase());
  }
  if (filters.ownership) {
    const own = Number(filters.ownership);
    if (!Number.isNaN(own)) {
      where.push("v.ownership_count = ?");
      params.push(own);
    }
  }
  if (filters.condition) {
    where.push("v.condition_type = ?");
    params.push(filters.condition);
  }
  if (filters.sellerType) {
    where.push("v.seller_type = ?");
    params.push(filters.sellerType);
  }
  if (filters.dealerSlug) {
    where.push("dl.slug = ?");
    params.push(filters.dealerSlug);
  }
  if (filters.yearMin) {
    where.push("v.year >= ?");
    params.push(filters.yearMin);
  }
  if (filters.yearMax) {
    where.push("v.year <= ?");
    params.push(filters.yearMax);
  }
  if (filters.priceMin) {
    where.push("v.price_inr >= ?");
    params.push(filters.priceMin);
  }
  if (filters.priceMax) {
    where.push("v.price_inr <= ?");
    params.push(filters.priceMax);
  }
  if (filters.kmMax) {
    where.push("(v.km_driven IS NULL OR v.km_driven <= ?)");
    params.push(filters.kmMax);
  }
  if (filters.engineCcMin) {
    where.push("v.engine_cc >= ?");
    params.push(filters.engineCcMin);
  }
  if (filters.loadCapacityMin) {
    where.push("v.load_capacity_kg >= ?");
    params.push(filters.loadCapacityMin);
  }
  if (filters.horsepowerMin) {
    where.push("v.horsepower >= ?");
    params.push(filters.horsepowerMin);
  }
  if (filters.q) {
    where.push("(LOWER(v.title) LIKE ? OR LOWER(v.description) LIKE ? OR LOWER(b.name) LIKE ? OR LOWER(d.name) LIKE ?)");
    const q = `%${filters.q.toLowerCase()}%`;
    params.push(q, q, q, q);
  }

  let orderBy = "v.is_featured DESC, v.created_at DESC, v.id DESC";
  if (filters.sort === "newest") orderBy = "v.created_at DESC, v.id DESC";
  else if (filters.sort === "price_asc") orderBy = "v.price_inr ASC";
  else if (filters.sort === "price_desc") orderBy = "v.price_inr DESC";

  const page = Math.max(1, filters.page || 1);
  const limit = Math.min(48, Math.max(1, filters.limit || 12));
  const offset = (page - 1) * limit;

  const baseFrom = `
    FROM vehicles v
    JOIN vehicle_categories vc ON vc.id = v.category_id
    JOIN brands b ON b.id = v.brand_id
    JOIN districts d ON d.id = v.district_id
    LEFT JOIN localities l ON l.id = v.locality_id
    LEFT JOIN dealers dl ON dl.id = v.dealer_id
    WHERE ${where.join(" AND ")}
  `;

  const totalRow = db.prepare(`SELECT COUNT(*) AS cnt ${baseFrom}`).get(...params) as { cnt: number };
  const total = totalRow.cnt;

  const rows = db
    .prepare(
      `SELECT v.*, vc.name AS category_name, vc.slug AS category_slug,
              b.name AS brand_name, b.slug AS brand_slug,
              d.name AS district_name, d.slug AS district_slug,
              l.name AS locality_name,
              dl.slug AS dealer_slug, dl.name AS dealer_name, dl.is_verified AS dealer_verified,
              (SELECT file_path FROM vehicle_images vi WHERE vi.vehicle_id = v.id ORDER BY vi.is_primary DESC, vi.sort_order ASC, vi.id ASC LIMIT 1) AS primary_image
       ${baseFrom}
       ORDER BY ${orderBy}
       LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset) as any[];

  const items: VehicleCardData[] = rows.map((r) => ({
    id: r.id,
    referenceCode: r.reference_code,
    slug: r.slug,
    title: r.title,
    modelName: r.model_name,
    variant: r.variant,
    year: r.year,
    priceInr: r.price_inr,
    negotiable: Boolean(r.negotiable),
    kmDriven: r.km_driven,
    fuelType: r.fuel_type,
    transmission: r.transmission,
    bodyType: r.body_type,
    ownershipCount: r.ownership_count,
    conditionType: r.condition_type,
    engineCc: r.engine_cc,
    loadCapacityKg: r.load_capacity_kg,
    horsepower: r.horsepower,
    sellerType: r.seller_type,
    status: r.status,
    isFeatured: Boolean(r.is_featured),
    isVerifiedListing: Boolean(r.is_verified_listing),
    isDealerVerified: Boolean(r.dealer_verified),
    categoryName: r.category_name,
    categorySlug: r.category_slug,
    brandName: r.brand_name,
    brandSlug: r.brand_slug,
    districtName: r.district_name,
    districtSlug: r.district_slug,
    localityName: r.locality_name,
    primaryImage: r.primary_image || "/vehicles/maruti-swift.webp",
    dealerSlug: r.dealer_slug,
    dealerName: r.dealer_name,
    viewsCount: r.views_count,
    contactClicksCount: r.contact_clicks_count,
    createdAt: r.created_at,
  }));

  return {
    items,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export function getVehicleBySlug(slug: string) {
  ensureSeeded();
  const db = getDb();
  const r = db
    .prepare(
      `SELECT v.*, vc.name AS category_name, vc.slug AS category_slug,
              b.name AS brand_name, b.slug AS brand_slug,
              d.name AS district_name, d.tamil_name AS district_tamil, d.slug AS district_slug,
              l.name AS locality_name,
              u.name AS seller_account_name, u.email_verified AS seller_email_verified, u.mobile_verified AS seller_mobile_verified,
              dl.id AS dealer_id_val, dl.name AS dealer_name, dl.slug AS dealer_slug, dl.is_verified AS dealer_verified,
              dl.address AS dealer_address, dl.opening_hours AS dealer_hours, dl.logo_url AS dealer_logo
       FROM vehicles v
       JOIN vehicle_categories vc ON vc.id = v.category_id
       JOIN brands b ON b.id = v.brand_id
       JOIN districts d ON d.id = v.district_id
       JOIN users u ON u.id = v.user_id
       LEFT JOIN localities l ON l.id = v.locality_id
       LEFT JOIN dealers dl ON dl.id = v.dealer_id
       WHERE v.slug = ?
       LIMIT 1`
    )
    .get(slug) as any;

  if (!r) return null;

  const images = db
    .prepare("SELECT id, file_path AS filePath, alt_text AS altText, is_primary AS isPrimary, source_credit AS sourceCredit FROM vehicle_images WHERE vehicle_id = ? ORDER BY is_primary DESC, sort_order ASC, id ASC")
    .all(r.id) as any[];

  return { ...r, images };
}

export function searchDealers(filters?: {
  q?: string;
  district?: string;
  dealerType?: string;
  brand?: string;
  verifiedOnly?: boolean;
  featuredOnly?: boolean;
}): DealerCardData[] {
  ensureSeeded();
  const db = getDb();
  const where: string[] = ["dl.approval_status = 'approved'"];
  const params: any[] = [];

  if (filters?.district) {
    where.push("d.slug = ?");
    params.push(filters.district);
  }
  if (filters?.dealerType) {
    where.push("LOWER(dl.dealer_type) = ?");
    params.push(filters.dealerType.toLowerCase());
  }
  if (filters?.brand) {
    where.push("LOWER(dl.brands_csv) LIKE ?");
    params.push(`%${filters.brand.toLowerCase()}%`);
  }
  if (filters?.verifiedOnly) {
    where.push("dl.is_verified = 1");
  }
  if (filters?.featuredOnly) {
    where.push("dl.is_featured = 1");
  }
  if (filters?.q) {
    where.push("(LOWER(dl.name) LIKE ? OR LOWER(dl.brands_csv) LIKE ? OR LOWER(d.name) LIKE ?)");
    const q = `%${filters.q.toLowerCase()}%`;
    params.push(q, q, q);
  }

  const rows = db
    .prepare(
      `SELECT dl.*, d.name AS district_name, d.slug AS district_slug, l.name AS locality_name,
              (SELECT COUNT(*) FROM vehicles v WHERE v.dealer_id = dl.id AND v.status = 'active') AS active_inventory_count
       FROM dealers dl
       JOIN districts d ON d.id = dl.district_id
       LEFT JOIN localities l ON l.id = dl.locality_id
       WHERE ${where.join(" AND ")}
       ORDER BY dl.is_featured DESC, dl.id DESC`
    )
    .all(...params) as any[];

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    slug: r.slug,
    dealerType: r.dealer_type,
    brandsCsv: r.brands_csv,
    description: r.description,
    logoUrl: r.logo_url,
    coverUrl: r.cover_url,
    address: r.address,
    districtName: r.district_name,
    districtSlug: r.district_slug,
    localityName: r.locality_name,
    phone: r.phone,
    whatsapp: r.whatsapp,
    website: r.website,
    openingHours: r.opening_hours,
    isVerified: Boolean(r.is_verified),
    isFeatured: Boolean(r.is_featured),
    approvalStatus: r.approval_status,
    activeInventoryCount: r.active_inventory_count ?? 0,
  }));
}

export function getDealerBySlug(slug: string) {
  ensureSeeded();
  const db = getDb();
  const r = db
    .prepare(
      `SELECT dl.*, d.name AS district_name, d.tamil_name AS district_tamil, d.slug AS district_slug,
              l.name AS locality_name,
              (SELECT COUNT(*) FROM vehicles v WHERE v.dealer_id = dl.id AND v.status = 'active') AS active_inventory_count
       FROM dealers dl
       JOIN districts d ON d.id = dl.district_id
       LEFT JOIN localities l ON l.id = dl.locality_id
       WHERE dl.slug = ? AND dl.approval_status = 'approved'
       LIMIT 1`
    )
    .get(slug) as any;

  if (!r) return null;
  return {
    ...r,
    services: JSON.parse(r.services_json || "[]") as string[],
    gallery: JSON.parse(r.gallery_json || "[]") as string[],
  };
}

export function getBusinessCategoriesWithCounts() {
  ensureSeeded();
  const db = getDb();
  return db
    .prepare(
      `SELECT bc.id, bc.name, bc.slug, bc.description,
              (SELECT COUNT(*) FROM businesses b WHERE b.category_id = bc.id AND b.approval_status = 'approved') AS activeCount
       FROM business_categories bc
       WHERE bc.is_active = 1
       ORDER BY bc.name ASC`
    )
    .all() as { id: number; name: string; slug: string; description: string; activeCount: number }[];
}

export function searchBusinesses(filters?: {
  q?: string;
  category?: string;
  district?: string;
  featuredOnly?: boolean;
}): BusinessCardData[] {
  ensureSeeded();
  const db = getDb();
  const where: string[] = ["b.approval_status = 'approved'"];
  const params: any[] = [];

  if (filters?.category && filters.category !== "all") {
    where.push("bc.slug = ?");
    params.push(filters.category);
  }
  if (filters?.district) {
    where.push("d.slug = ?");
    params.push(filters.district);
  }
  if (filters?.featuredOnly) {
    where.push("b.is_featured = 1");
  }
  if (filters?.q) {
    where.push("(LOWER(b.name) LIKE ? OR LOWER(b.description) LIKE ? OR LOWER(bc.name) LIKE ? OR LOWER(d.name) LIKE ?)");
    const q = `%${filters.q.toLowerCase()}%`;
    params.push(q, q, q, q);
  }

  const rows = db
    .prepare(
      `SELECT b.*, bc.name AS category_name, bc.slug AS category_slug,
              d.name AS district_name, d.slug AS district_slug, l.name AS locality_name
       FROM businesses b
       JOIN business_categories bc ON bc.id = b.category_id
       JOIN districts d ON d.id = b.district_id
       LEFT JOIN localities l ON l.id = b.locality_id
       WHERE ${where.join(" AND ")}
       ORDER BY b.is_featured DESC, b.id DESC`
    )
    .all(...params) as any[];

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    slug: r.slug,
    categoryName: r.category_name,
    categorySlug: r.category_slug,
    description: r.description,
    logoUrl: r.logo_url,
    coverUrl: r.cover_url,
    address: r.address,
    districtName: r.district_name,
    districtSlug: r.district_slug,
    localityName: r.locality_name,
    phone: r.phone,
    whatsapp: r.whatsapp,
    website: r.website,
    workingHours: r.working_hours,
    services: JSON.parse(r.services_json || "[]"),
    isVerified: Boolean(r.is_verified),
    isFeatured: Boolean(r.is_featured),
    approvalStatus: r.approval_status,
    claimStatus: r.claim_status,
    viewsCount: r.views_count,
    contactClicksCount: r.contact_clicks_count,
  }));
}

export function getBusinessBySlug(slug: string) {
  ensureSeeded();
  const db = getDb();
  const r = db
    .prepare(
      `SELECT b.*, bc.name AS category_name, bc.slug AS category_slug,
              d.name AS district_name, d.tamil_name AS district_tamil, d.slug AS district_slug,
              l.name AS locality_name
       FROM businesses b
       JOIN business_categories bc ON bc.id = b.category_id
       JOIN districts d ON d.id = b.district_id
       LEFT JOIN localities l ON l.id = b.locality_id
       WHERE b.slug = ? AND b.approval_status = 'approved'
       LIMIT 1`
    )
    .get(slug) as any;
  if (!r) return null;
  return {
    ...r,
    services: JSON.parse(r.services_json || "[]") as string[],
    gallery: JSON.parse(r.gallery_json || "[]") as string[],
  };
}

export function getPackages(targetRole?: string) {
  ensureSeeded();
  const db = getDb();
  const rows = targetRole
    ? (db.prepare("SELECT * FROM packages WHERE is_active = 1 AND target_role = ? ORDER BY price_inr ASC").all(targetRole) as any[])
    : (db.prepare("SELECT * FROM packages WHERE is_active = 1 ORDER BY target_role ASC, price_inr ASC").all() as any[]);
  return rows.map((p) => ({
    ...p,
    features: JSON.parse(p.features_json || "[]") as string[],
    isPopular: Boolean(p.is_popular),
  }));
}

export function getBlogPosts(category?: string, q?: string) {
  ensureSeeded();
  const db = getDb();
  const where: string[] = ["is_published = 1"];
  const params: any[] = [];
  if (category && category !== "all") {
    where.push("category = ?");
    params.push(category);
  }
  if (q) {
    where.push("(LOWER(title) LIKE ? OR LOWER(excerpt) LIKE ?)");
    params.push(`%${q.toLowerCase()}%`, `%${q.toLowerCase()}%`);
  }
  return db
    .prepare(`SELECT * FROM blog_posts WHERE ${where.join(" AND ")} ORDER BY published_at DESC, id DESC`)
    .all(...params) as any[];
}

export function getBlogPostBySlug(slug: string) {
  ensureSeeded();
  return getDb().prepare("SELECT * FROM blog_posts WHERE slug = ? AND is_published = 1 LIMIT 1").get(slug) as any;
}

export function getSiteSettings(): Record<string, string> {
  ensureSeeded();
  const rows = getDb().prepare("SELECT key, value FROM site_settings").all() as { key: string; value: string }[];
  const map: Record<string, string> = {};
  for (const r of rows) map[r.key] = r.value;
  return map;
}

export function isFreeLaunchMode(): boolean {
  const settings = getSiteSettings();
  return settings.free_launch_mode !== "0";
}

export function getActiveBanners(placement?: string) {
  ensureSeeded();
  const db = getDb();
  if (placement) {
    return db
      .prepare("SELECT * FROM banners WHERE is_active = 1 AND placement = ? ORDER BY sort_order ASC, id DESC")
      .all(placement) as any[];
  }
  return db.prepare("SELECT * FROM banners WHERE is_active = 1 ORDER BY sort_order ASC, id DESC").all() as any[];
}
