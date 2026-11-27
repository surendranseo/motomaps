import fs from "node:fs";
import path from "node:path";
import { getDb, slugify } from "./index";
import { TAMIL_NADU_DISTRICTS } from "../data/tamilnadu-districts";
import {
  VEHICLE_CATEGORIES,
  POPULAR_BRANDS,
  BUSINESS_CATEGORIES,
  PACKAGES_SEED,
  BUYING_GUIDES,
} from "../data/seed-catalog";
import { hashPassword } from "../lib/auth";

interface MediaManifest {
  districts: Record<
    string,
    {
      title: string;
      filePath: string;
      sourceUrl: string;
      licenseInfo: string;
      photographerCredit: string;
      width: number;
      height: number;
    }
  >;
  vehicles: Record<
    string,
    {
      title: string;
      filePath: string;
      sourceUrl: string;
      licenseInfo: string;
      photographerCredit: string;
      width: number;
      height: number;
    }
  >;
}

function loadMediaManifest(): MediaManifest {
  const p = path.resolve(process.cwd(), "data", "media-manifest.json");
  if (fs.existsSync(p)) {
    return JSON.parse(fs.readFileSync(p, "utf8"));
  }
  return { districts: {}, vehicles: {} };
}

export function ensureSeeded(): void {
  const db = getDb();
  const countRow = db.prepare("SELECT COUNT(*) AS cnt FROM districts").get() as { cnt: number };
  if (countRow.cnt >= 38) return;
  seedDatabase();
}

export function seedDatabase(): void {
  const db = getDb();
  const manifest = loadMediaManifest();

  const existingDistricts = db.prepare("SELECT COUNT(*) AS cnt FROM districts").get() as { cnt: number };
  if (existingDistricts.cnt >= 38) {
    console.log("MotorMap database already seeded with 38 districts.");
    return;
  }

  const tx = db.transaction(() => {
    // 1. State: Tamil Nadu
    db.prepare(
      `INSERT OR IGNORE INTO states (name, code, slug, is_active) VALUES ('Tamil Nadu', 'TN', 'tamil-nadu', 1)`
    ).run();
    const tnState = db.prepare("SELECT id FROM states WHERE code = 'TN'").get() as { id: number };

    // 2. All 38 Districts + Images + Localities
    const insertDistrict = db.prepare(
      `INSERT OR IGNORE INTO districts (state_id, name, tamil_name, slug, region, description, nearby_slugs, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`
    );
    const insertDistrictImage = db.prepare(
      `INSERT INTO district_images (district_id, landmark_name, file_path, source_url, license_info, photographer_credit, alt_text, caption, width, height, is_primary, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, 0)`
    );
    const insertLocality = db.prepare(
      `INSERT OR IGNORE INTO localities (district_id, name, slug, locality_type, is_active) VALUES (?, ?, ?, ?, 1)`
    );

    const districtIdBySlug = new Map<string, number>();
    const localityIdByKey = new Map<string, number>();

    for (const d of TAMIL_NADU_DISTRICTS) {
      insertDistrict.run(
        tnState.id,
        d.name,
        d.tamilName,
        d.slug,
        d.region,
        d.description,
        JSON.stringify(d.nearbySlugs)
      );
      const row = db.prepare("SELECT id FROM districts WHERE slug = ?").get(d.slug) as { id: number };
      districtIdBySlug.set(d.slug, row.id);

      const media = manifest.districts[d.slug];
      const imgCount = db
        .prepare("SELECT COUNT(*) AS cnt FROM district_images WHERE district_id = ?")
        .get(row.id) as { cnt: number };

      if (imgCount.cnt === 0) {
        insertDistrictImage.run(
          row.id,
          d.landmarkName,
          media?.filePath || `/districts/${d.slug}-illustration.svg`,
          media?.sourceUrl || "https://motormap.in/districts/",
          media?.licenseInfo || "MotorMap Original Location Illustration",
          media?.photographerCredit || "MotorMap Design Studio",
          `${d.landmarkName} in ${d.name} (${d.tamilName}), Tamil Nadu`,
          d.caption,
          media?.width || 1280,
          media?.height || 720
        );
      }

      for (const loc of d.localities) {
        const locSlug = slugify(loc.name);
        insertLocality.run(row.id, loc.name, locSlug, loc.type);
        const lRow = db
          .prepare("SELECT id FROM localities WHERE district_id = ? AND slug = ?")
          .get(row.id, locSlug) as { id: number };
        localityIdByKey.set(`${d.slug}:${locSlug}`, lRow.id);
      }
    }

    // 3. Vehicle Categories
    const insertCat = db.prepare(
      `INSERT OR IGNORE INTO vehicle_categories (name, slug, category_group, icon, description, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, 1)`
    );
    const categoryIdBySlug = new Map<string, number>();
    VEHICLE_CATEGORIES.forEach((c, idx) => {
      insertCat.run(c.name, c.slug, c.group, c.icon, c.description, idx + 1);
      const r = db.prepare("SELECT id FROM vehicle_categories WHERE slug = ?").get(c.slug) as { id: number };
      categoryIdBySlug.set(c.slug, r.id);
    });

    // 4. Brands & Models
    const insertBrand = db.prepare(
      `INSERT OR IGNORE INTO brands (name, slug, segment, is_popular, is_active) VALUES (?, ?, ?, ?, 1)`
    );
    const insertModel = db.prepare(
      `INSERT OR IGNORE INTO vehicle_models (brand_id, category_slug, name, slug, is_active) VALUES (?, ?, ?, ?, 1)`
    );
    const brandIdBySlug = new Map<string, number>();
    for (const b of POPULAR_BRANDS) {
      insertBrand.run(b.name, b.slug, b.segment, b.isPopular ? 1 : 0);
      const r = db.prepare("SELECT id FROM brands WHERE slug = ?").get(b.slug) as { id: number };
      brandIdBySlug.set(b.slug, r.id);
      for (const m of b.models) {
        const catSlug =
          b.segment === "Two-Wheeler"
            ? m.toLowerCase().includes("activa") || m.toLowerCase().includes("jupiter") || m.toLowerCase().includes("access") || m.toLowerCase().includes("dio") || m.toLowerCase().includes("ntorq") || m.toLowerCase().includes("fascino") || m.toLowerCase().includes("rayzr") || m.toLowerCase().includes("burgman")
              ? "scooters"
              : m.toLowerCase().includes("electric") || b.slug === "ather" || b.slug === "ola-electric"
                ? "electric-bikes"
                : "bikes"
            : b.segment === "Commercial"
              ? m.toLowerCase().includes("bus") || m.toLowerCase().includes("traveller")
                ? "buses"
                : m.toLowerCase().includes("tipper") || m.toLowerCase().includes("ecomet") || m.toLowerCase().includes("1617")
                  ? "trucks"
                  : "commercial-vehicles"
              : b.segment === "Tractor"
                ? "tractors"
                : b.segment === "Construction"
                  ? "construction-equipment"
                  : m.toLowerCase().includes("ev")
                    ? "electric-cars"
                    : "cars";
        insertModel.run(r.id, catSlug, m, slugify(m));
      }
    }

    // 5. Business Categories
    const insertBizCat = db.prepare(
      `INSERT OR IGNORE INTO business_categories (name, slug, description, is_active) VALUES (?, ?, ?, 1)`
    );
    const bizCatIdBySlug = new Map<string, number>();
    for (const bc of BUSINESS_CATEGORIES) {
      insertBizCat.run(bc.name, bc.slug, bc.description);
      const r = db.prepare("SELECT id FROM business_categories WHERE slug = ?").get(bc.slug) as { id: number };
      bizCatIdBySlug.set(bc.slug, r.id);
    }

    // 6. Packages
    const insertPkg = db.prepare(
      `INSERT OR IGNORE INTO packages (name, slug, target_role, price_inr, duration_days, listing_limit, featured_credits, description, features_json, is_popular, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
    );
    const pkgIdBySlug = new Map<string, number>();
    for (const p of PACKAGES_SEED) {
      insertPkg.run(
        p.name,
        p.slug,
        p.targetRole,
        p.priceInr,
        p.durationDays,
        p.listingLimit,
        p.featuredCredits,
        p.description,
        JSON.stringify(p.features),
        p.isPopular ? 1 : 0
      );
      const r = db.prepare("SELECT id FROM packages WHERE slug = ?").get(p.slug) as { id: number };
      pkgIdBySlug.set(p.slug, r.id);
    }

    // 7. Users (Customer, Business, Admin)
    const insertUser = db.prepare(
      `INSERT OR IGNORE INTO users (name, email, mobile, password_hash, role, email_verified, mobile_verified, is_active, district_id, locality_id)
       VALUES (?, ?, ?, ?, ?, 1, 1, 1, ?, ?)`
    );
    const seedUsers = [
      { key: "admin", name: "MotorMap Admin", email: "admin@motormap.in", mobile: "9840000001", pass: "MotorMap@2026", role: "admin", d: "chennai", l: "anna-nagar" },
      { key: "buyer", name: "Arjun Natarajan", email: "buyer@motormap.in", mobile: "9840000002", pass: "Buyer@2026", role: "customer", d: "chennai", l: "velachery" },
      { key: "seller", name: "Karthik Subramanian", email: "seller@motormap.in", mobile: "9840000003", pass: "Seller@2026", role: "customer", d: "coimbatore", l: "peelamedu" },
      { key: "seller2", name: "Meenakshi Sundaram", email: "meenakshi.seller@motormap.in", mobile: "9840000004", pass: "Seller@2026", role: "customer", d: "madurai", l: "kk-nagar" },
      { key: "dealer1", name: "Rajeshwari Motors Team", email: "dealer@motormap.in", mobile: "9840000005", pass: "Dealer@2026", role: "business", d: "coimbatore", l: "gandhipuram" },
      { key: "dealer2", name: "Coromandel Pre-Owned Cars", email: "coromandel@motormap.in", mobile: "9840000006", pass: "Dealer@2026", role: "business", d: "chennai", l: "guindy" },
      { key: "dealer3", name: "Vaigai Two Wheelers", email: "vaigai@motormap.in", mobile: "9840000007", pass: "Dealer@2026", role: "business", d: "madurai", l: "tallakulam" },
      { key: "dealer4", name: "Salem Highway Commercials", email: "salemfleet@motormap.in", mobile: "9840000008", pass: "Dealer@2026", role: "business", d: "salem", l: "hasthampatti" },
      { key: "dealer5", name: "Cauvery Agri & Tractors", email: "cauveryagri@motormap.in", mobile: "9840000009", pass: "Dealer@2026", role: "business", d: "thanjavur", l: "thanjavur-city" },
      { key: "dealer6", name: "Trichy EV Hub", email: "trichyev@motormap.in", mobile: "9840000010", pass: "Dealer@2026", role: "business", d: "tiruchirappalli", l: "thillai-nagar" },
      { key: "biz1", name: "Kongu Auto Care Owner", email: "business@motormap.in", mobile: "9840000011", pass: "Business@2026", role: "business", d: "coimbatore", l: "rs-puram" },
      { key: "biz2", name: "Madras Car Detailing Hub", email: "madrasdetail@motormap.in", mobile: "9840000012", pass: "Business@2026", role: "business", d: "chennai", l: "adyar" },
    ];
    const userIdByKey = new Map<string, number>();
    for (const u of seedUsers) {
      const did = districtIdBySlug.get(u.d) || null;
      const lid = localityIdByKey.get(`${u.d}:${u.l}`) || null;
      insertUser.run(u.name, u.email, u.mobile, hashPassword(u.pass), u.role, did, lid);
      const r = db.prepare("SELECT id FROM users WHERE email = ?").get(u.email) as { id: number };
      userIdByKey.set(u.key, r.id);
    }

    // 8. Dealers
    const dealersSeed = [
      {
        key: "dealer1",
        name: "Kovai Classic Motors",
        slug: "kovai-classic-motors-coimbatore-1",
        type: "Used car dealers",
        brands: "Maruti Suzuki, Hyundai, Tata, Honda, Toyota",
        desc: "Multi-brand pre-owned car showroom in Gandhipuram offering inspected passenger cars, RTO transfer assistance, and finance facilitation across Coimbatore and Tiruppur.",
        address: "142 Cross Cut Road, Gandhipuram, Coimbatore 641012",
        d: "coimbatore",
        l: "gandhipuram",
        phone: "9842211001",
        whatsapp: "9842211001",
        website: "https://motormap.in/dealer/kovai-classic-motors-coimbatore-1/",
        verified: 1,
        featured: 1,
        pkg: "dealer-pro",
        services: ["Pre-owned Car Sales", "RTO Ownership Transfer", "Insurance Renewal", "Loan Facilitation"],
      },
      {
        key: "dealer2",
        name: "Coromandel Select Cars",
        slug: "coromandel-select-cars-chennai-2",
        type: "Multi-brand dealers",
        brands: "Hyundai, Kia, Toyota, Volkswagen, Skoda",
        desc: "Established family sedan and SUV dealership near Guindy Industrial Estate serving Chennai, Chengalpattu, and Kancheepuram buyers.",
        address: "48 Mount Road, Guindy, Chennai 600032",
        d: "chennai",
        l: "guindy",
        phone: "9840122002",
        whatsapp: "9840122002",
        website: "https://motormap.in/dealer/coromandel-select-cars-chennai-2/",
        verified: 1,
        featured: 1,
        pkg: "dealer-pro",
        services: ["Certified Inspection", "Trade-in Exchange", "RTO Transfer", "Extended Warranty"],
      },
      {
        key: "dealer3",
        name: "Vaigai Two-Wheeler Point",
        slug: "vaigai-two-wheeler-point-madurai-3",
        type: "Bike dealers",
        brands: "Royal Enfield, TVS, Honda, Bajaj, Yamaha",
        desc: "Specialists in clean pre-owned motorcycles and city scooters across Madurai, Dindigul, and Virudhunagar.",
        address: "19 Alagar Kovil Main Road, Tallakulam, Madurai 625002",
        d: "madurai",
        l: "tallakulam",
        phone: "9843133003",
        whatsapp: "9843133003",
        website: "",
        verified: 1,
        featured: 1,
        pkg: "dealer-starter",
        services: ["Pre-owned Bikes & Scooters", "Instant RC Transfer", "Helmet & Accessories"],
      },
      {
        key: "dealer4",
        name: "Salem Highway Fleet & Trucks",
        slug: "salem-highway-fleet-trucks-salem-4",
        type: "Commercial vehicle dealers",
        brands: "Ashok Leyland, BharatBenz, Tata, Eicher, Force Motors",
        desc: "Commercial haulage, light cargo pickups, passenger tourist vans, and tippers serving western Tamil Nadu transporters.",
        address: "NH-44 Bypass Road, Hasthampatti, Salem 636007",
        d: "salem",
        l: "hasthampatti",
        phone: "9842744004",
        whatsapp: "9842744004",
        website: "",
        verified: 1,
        featured: 1,
        pkg: "dealer-pro",
        services: ["Commercial Trucks & Vans", "Fitness Certificate Support", "Permit Guidance"],
      },
      {
        key: "dealer5",
        name: "Cauvery Farm Tractors",
        slug: "cauvery-farm-tractors-thanjavur-5",
        type: "Tractor dealers",
        brands: "Mahindra, TAFE, John Deere, Eicher",
        desc: "Authorized sales and pre-owned tractor hub supporting Cauvery delta farmers with tractors, harvesters, and implements.",
        address: "Trichy Main Road, Thanjavur 613005",
        d: "thanjavur",
        l: "thanjavur-city",
        phone: "9842455005",
        whatsapp: "9842455005",
        website: "",
        verified: 1,
        featured: 0,
        pkg: "dealer-starter",
        services: ["Tractor Sales", "Agricultural Implements", "On-farm Service"],
      },
      {
        key: "dealer6",
        name: "Trichy EV & Mobility Studio",
        slug: "trichy-ev-mobility-studio-tiruchirappalli-6",
        type: "EV dealers",
        brands: "Tata, Ather, Ola Electric, TVS, MG Motor",
        desc: "Dedicated electric car and electric scooter showroom offering home charger setup guidance and battery health reports.",
        address: "11th Cross East, Thillai Nagar, Tiruchirappalli 620018",
        d: "tiruchirappalli",
        l: "thillai-nagar",
        phone: "9842666006",
        whatsapp: "9842666006",
        website: "",
        verified: 0,
        featured: 1,
        pkg: "dealer-starter",
        services: ["Electric Cars & Scooters", "Battery Health Diagnostics", "Home Charger Advisory"],
      },
    ];

    const dealerIdByKey = new Map<string, number>();
    const insertDealer = db.prepare(
      `INSERT OR IGNORE INTO dealers (user_id, name, slug, dealer_type, brands_csv, description, logo_url, cover_url, address, district_id, locality_id, phone, whatsapp, website, services_json, gallery_json, is_verified, is_featured, approval_status, package_id, subscription_expires_at, listing_limit)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'approved', ?, datetime('now', '+30 days'), 75)`
    );

    for (const dl of dealersSeed) {
      const uid = userIdByKey.get(dl.key)!;
      const did = districtIdBySlug.get(dl.d)!;
      const lid = localityIdByKey.get(`${dl.d}:${dl.l}`) || null;
      const pid = pkgIdBySlug.get(dl.pkg)!;
      const cover = manifest.vehicles["hero-banner"]?.filePath || "/vehicles/maruti-swift.webp";
      insertDealer.run(
        uid,
        dl.name,
        dl.slug,
        dl.type,
        dl.brands,
        dl.desc,
        "/brand/logo-icon-dark.svg",
        cover,
        dl.address,
        did,
        lid,
        dl.phone,
        dl.whatsapp,
        dl.website,
        JSON.stringify(dl.services),
        JSON.stringify([cover]),
        dl.verified,
        dl.featured,
        pid
      );
      const r = db.prepare("SELECT id FROM dealers WHERE slug = ?").get(dl.slug) as { id: number };
      dealerIdByKey.set(dl.key, r.id);
    }

    // Dealer staff seed for dealer1
    db.prepare(
      `INSERT INTO dealer_staff (dealer_id, name, email, mobile, role_title, can_manage_inventory, can_manage_leads, can_manage_billing)
       VALUES (?, 'Senthil Kumar', 'senthil@kovaiclassic.in', '9842211099', 'Senior Sales Manager', 1, 1, 0)`
    ).run(dealerIdByKey.get("dealer1")!);

    // 9. Automotive Businesses
    const businessesSeed = [
      {
        userKey: "biz1",
        name: "Kongu Auto Care & Multi-Brand Service",
        slug: "kongu-auto-care-coimbatore-1",
        cat: "car-service-centres",
        d: "coimbatore",
        l: "rs-puram",
        address: "88 Diwan Bahadur Road, RS Puram, Coimbatore 641002",
        phone: "9842288001",
        desc: "Full periodic car servicing, OBD diagnostics, suspension overhaul, AC gas refill, and wheel alignment for all passenger cars.",
        services: ["Periodic Servicing", "AC Service & Repair", "OBD Computer Diagnostics", "Brake & Clutch Overhaul"],
        featured: 1,
        verified: 1,
      },
      {
        userKey: "biz2",
        name: "Madras Shield Detailing & PPF",
        slug: "madras-shield-detailing-chennai-2",
        cat: "detailing",
        d: "chennai",
        l: "adyar",
        address: "24 Sardar Patel Road, Adyar, Chennai 600020",
        phone: "9840188002",
        desc: "Ceramic coating, TPU paint protection film, steam interior sanitization, and underbody anti-rust treatment for coastal Chennai vehicles.",
        services: ["9H Ceramic Coating", "Paint Protection Film", "Interior Deep Clean", "Underbody Anti-Rust"],
        featured: 1,
        verified: 1,
      },
      {
        userKey: null,
        name: "Marina Self-Drive & Fleet Rentals",
        slug: "marina-self-drive-rentals-chennai-3",
        cat: "car-rental",
        d: "chennai",
        l: "velachery",
        address: "100 Feet Bypass Road, Velachery, Chennai 600042",
        phone: "9840188003",
        desc: "Well-maintained hatchbacks, SUVs, and Innova Crysta vehicles for outstation trips, airport transfers, and weekend self-drive.",
        services: ["Self-Drive Cars", "Chauffeur Outstation Packages", "Corporate Monthly Fleet"],
        featured: 1,
        verified: 1,
      },
      {
        userKey: null,
        name: "Pandian Genuine Auto Spares",
        slug: "pandian-genuine-auto-spares-madurai-4",
        cat: "spare-parts",
        d: "madurai",
        l: "anna-nagar",
        address: "42 80 Feet Road, Anna Nagar, Madurai 625020",
        phone: "9843188004",
        desc: "Wholesale and retail genuine OEM spares for Maruti, Hyundai, Tata, Mahindra, and Ashok Leyland light commercial vehicles.",
        services: ["OEM Engine Parts", "Filters & Lubricants", "Brake Pads & Clutch Kits"],
        featured: 0,
        verified: 1,
      },
      {
        userKey: null,
        name: "Yercaud Highway 24x7 Towing",
        slug: "yercaud-highway-towing-salem-5",
        cat: "towing",
        d: "salem",
        l: "fairlands",
        address: "Five Roads Junction, Fairlands, Salem 636016",
        phone: "9842788005",
        desc: "24/7 hydraulic flatbed car towing and heavy commercial recovery across NH-44 Salem, Dharmapuri, Namakkal, and Erode.",
        services: ["Flatbed Car Recovery", "24x7 Highway Assistance", "Accident Towing"],
        featured: 1,
        verified: 1,
      },
      {
        userKey: null,
        name: "Kovai EV Fast Charge Hub",
        slug: "kovai-ev-fast-charge-coimbatore-6",
        cat: "ev-charging",
        d: "coimbatore",
        l: "peelamedu",
        address: "Avinashi Road, Peelamedu, Coimbatore 641004",
        phone: "9842288006",
        desc: "60 kW CCS2 DC fast chargers and Type-2 AC charging bays with shaded waiting lounge and tyre inflation station.",
        services: ["60 kW CCS2 DC Fast Charging", "Type-2 AC Charging", "Two-Wheeler EV Swap & Charge"],
        featured: 1,
        verified: 1,
      },
      {
        userKey: null,
        name: "Perundurai Tyre & Alignment Centre",
        slug: "perundurai-tyre-alignment-erode-7",
        cat: "tyre-shops",
        d: "erode",
        l: "perundurai",
        address: "Coimbatore Main Road, Perundurai, Erode 638052",
        phone: "9842888007",
        desc: "Authorized tyre dealer with 3D computerized wheel alignment, balancing, nitrogen fill, and commercial truck radial retreading.",
        services: ["3D Wheel Alignment", "Alloy Wheel Balancing", "Passenger & Truck Tyres"],
        featured: 0,
        verified: 1,
      },
      {
        userKey: null,
        name: "Trichy Royal Bike Clinic",
        slug: "trichy-royal-bike-clinic-tiruchirappalli-8",
        cat: "bike-service-centres",
        d: "tiruchirappalli",
        l: "cantonment",
        address: "Williams Road, Cantonment, Tiruchirappalli 620001",
        phone: "9842688008",
        desc: "Specialized motorcycle service bay for Royal Enfield, Bajaj, TVS, and KTM bikes including EFI tuning and chain-sprocket replacement.",
        services: ["General Bike Service", "EFI Diagnostics", "Fork & Brake Servicing"],
        featured: 0,
        verified: 1,
      },
      {
        userKey: null,
        name: "Chennai DriveSafe Motor Insurance Desk",
        slug: "chennai-drivesafe-insurance-chennai-9",
        cat: "insurance",
        d: "chennai",
        l: "t-nagar",
        address: "North Usman Road, T Nagar, Chennai 600017",
        phone: "9840188009",
        desc: "Zero-depreciation motor insurance comparison, commercial goods carrier policies, and fast cashless claim coordination.",
        services: ["Comprehensive Car/Bike Policies", "Commercial Vehicle Insurance", "Claim Guidance"],
        featured: 0,
        verified: 0,
      },
      {
        userKey: null,
        name: "Nagercoil Car Accessories & Audio",
        slug: "nagercoil-car-accessories-kanniyakumari-10",
        cat: "car-accessories",
        d: "kanniyakumari",
        l: "nagercoil",
        address: "MS Road, Vadasery, Nagercoil 629001",
        phone: "9842188010",
        desc: "Android infotainment units, dashcams, custom leatherette seat covers, sun-control films, and LED headlamp upgrades.",
        services: ["Dashcams & Android Stereo", "Seat Covers & Floor Mats", "LED Lighting"],
        featured: 0,
        verified: 1,
      },
    ];

    const insertBiz = db.prepare(
      `INSERT OR IGNORE INTO businesses (user_id, name, slug, category_id, description, logo_url, cover_url, address, district_id, locality_id, phone, whatsapp, email, services_json, gallery_json, is_verified, is_featured, approval_status, claim_status, package_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'approved', 'claimed', ?)`
    );

    for (const bz of businessesSeed) {
      const uid = bz.userKey ? userIdByKey.get(bz.userKey) || null : null;
      const cid = bizCatIdBySlug.get(bz.cat)!;
      const did = districtIdBySlug.get(bz.d)!;
      const lid = localityIdByKey.get(`${bz.d}:${bz.l}`) || null;
      const cover = manifest.vehicles["hero-banner"]?.filePath || "/vehicles/maruti-swift.webp";
      insertBiz.run(
        uid,
        bz.name,
        bz.slug,
        cid,
        bz.desc,
        "/brand/logo-icon.svg",
        cover,
        bz.address,
        did,
        lid,
        bz.phone,
        bz.phone,
        "contact@motormap.in",
        JSON.stringify(bz.services),
        JSON.stringify([cover]),
        bz.verified,
        bz.featured,
        pkgIdBySlug.get(bz.featured ? "business-featured" : "business-basic")!
      );
    }

    // 10. Real Diverse Vehicle Listings across Categories & Districts
    const vehiclesSeed = [
      {
        ref: "MM-TN-1001",
        cat: "cars",
        brand: "maruti-suzuki",
        model: "Swift",
        variant: "ZXI Plus AMT",
        year: 2022,
        price: 715000,
        km: 24500,
        fuel: "Petrol",
        trans: "Automatic",
        body: "Hatchback",
        own: 1,
        cond: "used",
        d: "coimbatore",
        l: "gandhipuram",
        userKey: "dealer1",
        dealerKey: "dealer1",
        sellerType: "dealer",
        photoKey: "maruti-swift",
        featured: 1,
        verified: 1,
        status: "active",
        desc: "Single-owner 2022 Maruti Suzuki Swift ZXI+ AMT in Pearl Arctic White. Complete Maruti authorized service history available, clean interior, valid comprehensive insurance.",
      },
      {
        ref: "MM-TN-1002",
        cat: "cars",
        brand: "hyundai",
        model: "Creta",
        variant: "SX (O) Diesel",
        year: 2021,
        price: 1390000,
        km: 41200,
        fuel: "Diesel",
        trans: "Automatic",
        body: "SUV",
        own: 1,
        cond: "used",
        d: "chennai",
        l: "guindy",
        userKey: "dealer2",
        dealerKey: "dealer2",
        sellerType: "dealer",
        photoKey: "hyundai-creta",
        featured: 1,
        verified: 1,
        status: "active",
        desc: "Well-maintained Hyundai Creta SX(O) Diesel Automatic with panoramic sunroof, ventilated seats, and documented service record in Chennai.",
      },
      {
        ref: "MM-TN-1003",
        cat: "cars",
        brand: "tata",
        model: "Nexon",
        variant: "XZ Plus Petrol",
        year: 2023,
        price: 940000,
        km: 16800,
        fuel: "Petrol",
        trans: "Manual",
        body: "Compact SUV",
        own: 1,
        cond: "used",
        d: "coimbatore",
        l: "peelamedu",
        userKey: "seller",
        dealerKey: null,
        sellerType: "individual",
        photoKey: "tata-nexon",
        featured: 1,
        verified: 0,
        status: "active",
        desc: "Directly from first owner in Peelamedu. 5-star Global NCAP rated Nexon XZ+ with original paint, spare key, and active insurance.",
      },
      {
        ref: "MM-TN-1004",
        cat: "cars",
        brand: "toyota",
        model: "Innova Crysta",
        variant: "2.4 VX 7 STR",
        year: 2020,
        price: 1875000,
        km: 68000,
        fuel: "Diesel",
        trans: "Manual",
        body: "MPV",
        own: 1,
        cond: "used",
        d: "chennai",
        l: "anna-nagar",
        userKey: "dealer2",
        dealerKey: "dealer2",
        sellerType: "dealer",
        photoKey: "toyota-innova",
        featured: 1,
        verified: 1,
        status: "active",
        desc: "Highway-cruised private board Innova Crysta VX 7-seater with captain chairs, untouched spare tyre, and Toyota service logs.",
      },
      {
        ref: "MM-TN-1005",
        cat: "cars",
        brand: "honda",
        model: "City",
        variant: "VX CVT Petrol",
        year: 2021,
        price: 1085000,
        km: 33400,
        fuel: "Petrol",
        trans: "CVT",
        body: "Sedan",
        own: 1,
        cond: "used",
        d: "madurai",
        l: "kk-nagar",
        userKey: "seller2",
        dealerKey: null,
        sellerType: "individual",
        photoKey: "honda-city",
        featured: 0,
        verified: 0,
        status: "active",
        desc: "Smooth Honda City i-VTEC CVT sedan driven primarily in Madurai city and Trichy highway. New tyres fitted at 30,000 km.",
      },
      {
        ref: "MM-TN-1006",
        cat: "cars",
        brand: "mahindra",
        model: "Scorpio-N",
        variant: "Z8 L 4WD Diesel",
        year: 2023,
        price: 2040000,
        km: 19200,
        fuel: "Diesel",
        trans: "Manual",
        body: "SUV",
        own: 1,
        cond: "used",
        d: "the-nilgiris",
        l: "ooty-udhagamandalam",
        userKey: "dealer1",
        dealerKey: "dealer1",
        sellerType: "dealer",
        photoKey: "mahindra-scorpio",
        featured: 1,
        verified: 1,
        status: "active",
        desc: "4XPLOR 4WD Scorpio-N ideal for Nilgiris and Western Ghats terrain. Under company warranty with complete documentation.",
      },
      {
        ref: "MM-TN-1007",
        cat: "bikes",
        brand: "royal-enfield",
        model: "Classic 350",
        variant: "Signals Marsh Grey ABS",
        year: 2022,
        price: 178000,
        km: 11400,
        fuel: "Petrol",
        trans: "Manual",
        body: "Cruiser",
        own: 1,
        cond: "used",
        d: "madurai",
        l: "tallakulam",
        userKey: "dealer3",
        dealerKey: "dealer3",
        sellerType: "dealer",
        photoKey: "royal-enfield-classic",
        featured: 1,
        verified: 1,
        status: "active",
        desc: "J-series refined Classic 350 Dual-Channel ABS with touring windshield and leg guard. Recently serviced.",
        engineCc: 349,
      },
      {
        ref: "MM-TN-1008",
        cat: "bikes",
        brand: "tvs",
        model: "Apache RTR 160",
        variant: "4V Special Edition",
        year: 2023,
        price: 112000,
        km: 8900,
        fuel: "Petrol",
        trans: "Manual",
        body: "Street",
        own: 1,
        cond: "used",
        d: "coimbatore",
        l: "singanallur",
        userKey: "seller",
        dealerKey: null,
        sellerType: "individual",
        photoKey: "tvs-apache",
        featured: 0,
        verified: 0,
        status: "active",
        desc: "Well-cared TVS Apache RTR 160 4V with Bluetooth SmartXonnect, new rear tyre, and TN-37 registration.",
        engineCc: 160,
      },
      {
        ref: "MM-TN-1009",
        cat: "scooters",
        brand: "honda",
        model: "Activa 6G",
        variant: "Deluxe H-Smart",
        year: 2023,
        price: 72500,
        km: 6200,
        fuel: "Petrol",
        trans: "Automatic",
        body: "Scooter",
        own: 1,
        cond: "used",
        d: "chennai",
        l: "velachery",
        userKey: "seller2",
        dealerKey: null,
        sellerType: "individual",
        photoKey: "honda-activa",
        featured: 0,
        verified: 0,
        status: "active",
        desc: "Reliable city commuter scooter in Velachery with smart key, zero accidents, and valid insurance until next year.",
        engineCc: 109,
      },
      {
        ref: "MM-TN-1010",
        cat: "electric-cars",
        brand: "tata",
        model: "Nexon EV",
        variant: "Empowered Plus LR",
        year: 2024,
        price: 1580000,
        km: 9800,
        fuel: "Electric",
        trans: "Automatic",
        body: "SUV",
        own: 1,
        cond: "used",
        d: "tiruchirappalli",
        l: "thillai-nagar",
        userKey: "dealer6",
        dealerKey: "dealer6",
        sellerType: "dealer",
        photoKey: "tata-nexon-ev",
        featured: 1,
        verified: 0,
        status: "active",
        desc: "40.5 kWh long-range Tata Nexon EV with 7.2 kW AC home wallbox charger included. State-of-health battery check complete.",
      },
      {
        ref: "MM-TN-1011",
        cat: "electric-bikes",
        brand: "ola-electric",
        model: "S1 Pro",
        variant: "Gen 2 Electric",
        year: 2024,
        price: 124000,
        km: 4100,
        fuel: "Electric",
        trans: "Automatic",
        body: "Electric Scooter",
        own: 1,
        cond: "used",
        d: "coimbatore",
        l: "saravanampatti",
        userKey: "dealer6",
        dealerKey: "dealer6",
        sellerType: "dealer",
        photoKey: "ather-450",
        featured: 1,
        verified: 0,
        status: "active",
        desc: "Ola Electric S1 Pro with portable home charger, Hyper mode, and verified battery health.",
      },
      {
        ref: "MM-TN-1012",
        cat: "commercial-vehicles",
        brand: "ashok-leyland",
        model: "Dost Strong",
        variant: "LS Cargo Pickup",
        year: 2022,
        price: 625000,
        km: 52000,
        fuel: "Diesel",
        trans: "Manual",
        body: "LCV Pickup",
        own: 1,
        cond: "used",
        d: "tiruppur",
        l: "tiruppur-city",
        userKey: "dealer4",
        dealerKey: "dealer4",
        sellerType: "dealer",
        photoKey: "ashok-leyland-dost",
        featured: 1,
        verified: 1,
        status: "active",
        desc: "Ideal for Tiruppur garment and textile parcel logistics. Strong payload deck, FC active, clean chassis.",
        loadKg: 1350,
      },
      {
        ref: "MM-TN-1013",
        cat: "trucks",
        brand: "bharatbenz",
        model: "1617R",
        variant: "20ft High Side Deck",
        year: 2021,
        price: 1790000,
        km: 118000,
        fuel: "Diesel",
        trans: "Manual",
        body: "Heavy Truck",
        own: 1,
        cond: "used",
        d: "salem",
        l: "hasthampatti",
        userKey: "dealer4",
        dealerKey: "dealer4",
        sellerType: "dealer",
        photoKey: "bharatbenz-truck",
        featured: 1,
        verified: 1,
        status: "active",
        desc: "Single-owner highway haulage truck with all-India permit history, new rear radial tyres, and clean Namakkal/Salem fitness record.",
        loadKg: 16200,
      },
      {
        ref: "MM-TN-1014",
        cat: "vans",
        brand: "force-motors",
        model: "Traveller 17 Seater",
        variant: "3350mm AC Tourist",
        year: 2021,
        price: 1460000,
        km: 74000,
        fuel: "Diesel",
        trans: "Manual",
        body: "Passenger Van",
        own: 1,
        cond: "used",
        d: "erode",
        l: "erode-city",
        userKey: "dealer4",
        dealerKey: "dealer4",
        sellerType: "dealer",
        photoKey: "force-traveller",
        featured: 0,
        verified: 1,
        status: "active",
        desc: "17-seater pushback AC Force Traveller suited for corporate staff shuttle and temple tour operations.",
        loadKg: 2800,
      },
      {
        ref: "MM-TN-1015",
        cat: "buses",
        brand: "ashok-leyland",
        model: "Viking Bus",
        variant: "52 Seater Stage Carrier",
        year: 2019,
        price: 1650000,
        km: 185000,
        fuel: "Diesel",
        trans: "Manual",
        body: "Bus",
        own: 1,
        cond: "used",
        d: "karur",
        l: "karur-city",
        userKey: "dealer4",
        dealerKey: "dealer4",
        sellerType: "dealer",
        photoKey: "ashok-leyland-bus",
        featured: 0,
        verified: 1,
        status: "active",
        desc: "Karur-built coach body on Ashok Leyland Viking chassis. Suitable for institutional or contract carriage deployment.",
        loadKg: 16200,
      },
      {
        ref: "MM-TN-1016",
        cat: "tractors",
        brand: "mahindra",
        model: "Arjun Novo 605",
        variant: "DI-i 57 HP 2WD",
        year: 2022,
        price: 685000,
        km: 1150,
        fuel: "Diesel",
        trans: "Manual",
        body: "Tractor",
        own: 1,
        cond: "used",
        d: "thanjavur",
        l: "thanjavur-city",
        userKey: "dealer5",
        dealerKey: "dealer5",
        sellerType: "dealer",
        photoKey: "mahindra-tractor",
        featured: 1,
        verified: 1,
        status: "active",
        desc: "57 HP Mahindra Arjun Novo with dual clutch and power steering. Low engine hours, tested for wet-land paddy puddling.",
        hp: 57,
      },
      {
        ref: "MM-TN-1017",
        cat: "agricultural-vehicles",
        brand: "tafe",
        model: "Massey Ferguson 241 DI",
        variant: "42 HP with Rotavator Ready",
        year: 2021,
        price: 530000,
        km: 1420,
        fuel: "Diesel",
        trans: "Manual",
        body: "Farm Tractor",
        own: 1,
        cond: "used",
        d: "tiruvarur",
        l: "mannargudi",
        userKey: "dealer5",
        dealerKey: "dealer5",
        sellerType: "dealer",
        photoKey: "tafe-tractor",
        featured: 0,
        verified: 1,
        status: "active",
        desc: "Reliable Massey Ferguson 241 DI agricultural setup in Mannargudi, well-kept PTO and hydraulic lift.",
        hp: 42,
      },
      {
        ref: "MM-TN-1018",
        cat: "construction-equipment",
        brand: "jcb",
        model: "3DX Backhoe Loader",
        variant: "EcoXcellence 4WD",
        year: 2021,
        price: 2350000,
        km: 3100,
        fuel: "Diesel",
        trans: "Manual",
        body: "Backhoe Loader",
        own: 1,
        cond: "used",
        d: "vellore",
        l: "katpadi",
        userKey: "dealer4",
        dealerKey: "dealer4",
        sellerType: "dealer",
        photoKey: "jcb-backhoe",
        featured: 1,
        verified: 1,
        status: "active",
        desc: "JCB 3DX Backhoe Loader with tight hydraulic pins, fresh hydraulic oil service, and heavy-duty front bucket.",
        hp: 76,
      },
      // Pending / Draft / Sold listings for dashboard workflow testing
      {
        ref: "MM-TN-1019",
        cat: "cars",
        brand: "kia",
        model: "Seltos",
        variant: "HTX Petrol",
        year: 2022,
        price: 1260000,
        km: 27000,
        fuel: "Petrol",
        trans: "Manual",
        body: "SUV",
        own: 1,
        cond: "used",
        d: "coimbatore",
        l: "rs-puram",
        userKey: "seller",
        dealerKey: null,
        sellerType: "individual",
        photoKey: "hyundai-creta",
        featured: 0,
        verified: 0,
        status: "submitted",
        desc: "First-owner Kia Seltos HTX waiting for admin moderation review.",
      },
      {
        ref: "MM-TN-1020",
        cat: "bikes",
        brand: "yamaha",
        model: "R15 V4",
        variant: "Racing Blue",
        year: 2023,
        price: 162000,
        km: 7500,
        fuel: "Petrol",
        trans: "Manual",
        body: "Sports",
        own: 1,
        cond: "used",
        d: "chennai",
        l: "porur",
        userKey: "seller",
        dealerKey: null,
        sellerType: "individual",
        photoKey: "tvs-apache",
        featured: 0,
        verified: 0,
        status: "sold",
        desc: "Sold directly to a Chennai buyer through MotorMap.",
        engineCc: 155,
      },
    ];

    const insertVehicle = db.prepare(
      `INSERT OR IGNORE INTO vehicles (
        reference_code, slug, user_id, dealer_id, seller_type, category_id, brand_id, model_name, variant, title,
        year, price_inr, negotiable, km_driven, fuel_type, transmission, body_type, ownership_count, condition_type,
        engine_cc, load_capacity_kg, horsepower, rto_code, insurance_valid_until, description,
        district_id, locality_id, contact_name, contact_phone, contact_whatsapp, package_id,
        status, is_featured, is_verified_listing, views_count, contact_clicks_count, expires_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '2027-06-30', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', '+45 days'))`
    );

    const insertVehImg = db.prepare(
      `INSERT INTO vehicle_images (vehicle_id, file_path, alt_text, is_primary, sort_order, source_credit) VALUES (?, ?, ?, 1, 0, ?)`
    );

    const vehicleIdByRef = new Map<string, number>();

    for (const v of vehiclesSeed) {
      const uid = userIdByKey.get(v.userKey)!;
      const did = districtIdBySlug.get(v.d)!;
      const lid = localityIdByKey.get(`${v.d}:${v.l}`) || null;
      const cid = categoryIdBySlug.get(v.cat)!;
      const bid = brandIdBySlug.get(v.brand)!;
      const brandObj = POPULAR_BRANDS.find((b) => b.slug === v.brand)!;
      const title = `${v.year} ${brandObj.name} ${v.model} ${v.variant}`.trim();
      const slug = slugify(`${title}-${v.d}-${v.ref}`);
      const dlId = v.dealerKey ? dealerIdByKey.get(v.dealerKey) || null : null;
      const pkgId = pkgIdBySlug.get(v.featured ? "featured-seller-boost" : "standard-individual")!;

      insertVehicle.run(
        v.ref,
        slug,
        uid,
        dlId,
        v.sellerType,
        cid,
        bid,
        v.model,
        v.variant,
        title,
        v.year,
        v.price,
        v.km,
        v.fuel,
        v.trans,
        v.body,
        v.own,
        v.cond,
        (v as any).engineCc || null,
        (v as any).loadKg || null,
        (v as any).hp || null,
        v.d === "chennai" ? "TN-09" : v.d === "coimbatore" ? "TN-37" : "TN-58",
        v.desc,
        did,
        lid,
        v.sellerType === "dealer" ? dealersSeed.find((x) => x.key === v.dealerKey)?.name || "Showroom" : "Owner",
        "9840000005",
        "9840000005",
        pkgId,
        v.status,
        v.featured,
        v.verified,
        v.status === "active" ? 42 : 5,
        v.status === "active" ? 4 : 0
      );

      const vRow = db.prepare("SELECT id FROM vehicles WHERE reference_code = ?").get(v.ref) as { id: number };
      vehicleIdByRef.set(v.ref, vRow.id);

      const imgCount = db
        .prepare("SELECT COUNT(*) AS cnt FROM vehicle_images WHERE vehicle_id = ?")
        .get(vRow.id) as { cnt: number };
      if (imgCount.cnt === 0) {
        const photo = manifest.vehicles[v.photoKey];
        insertVehImg.run(
          vRow.id,
          photo?.filePath || `/vehicles/${v.photoKey}.webp`,
          title,
          photo ? `${photo.licenseInfo} · ${photo.photographerCredit}` : "Seller Photo"
        );
      }
    }

    // 11. Sample Buyer Saved Vehicles, Saved Searches, Enquiries, Payments & Blog Posts
    const buyerId = userIdByKey.get("buyer")!;
    const sellerId = userIdByKey.get("seller")!;
    const swiftId = vehicleIdByRef.get("MM-TN-1001");
    const nexonId = vehicleIdByRef.get("MM-TN-1003");
    if (swiftId) {
      db.prepare("INSERT OR IGNORE INTO saved_vehicles (user_id, vehicle_id) VALUES (?, ?)").run(buyerId, swiftId);
    }
    if (nexonId) {
      db.prepare("INSERT OR IGNORE INTO saved_vehicles (user_id, vehicle_id) VALUES (?, ?)").run(buyerId, nexonId);
      db.prepare(
        `INSERT INTO enquiries (target_type, target_id, owner_user_id, sender_user_id, sender_name, sender_phone, sender_email, message, lead_status)
         VALUES ('vehicle', ?, ?, ?, 'Arjun Natarajan', '9840000002', 'buyer@motormap.in', 'Is the Tata Nexon available for inspection this Saturday in Peelamedu?', 'new')`
      ).run(nexonId, sellerId, buyerId);
    }
    db.prepare(
      `INSERT INTO saved_searches (user_id, name, query_string) VALUES (?, 'Coimbatore Petrol Cars under ₹10L', 'category=cars&district=coimbatore&fuel=Petrol&priceMax=1000000')`
    ).run(buyerId);

    db.prepare(
      `INSERT OR IGNORE INTO payments (invoice_number, user_id, package_id, target_type, target_id, amount_inr, gst_inr, total_inr, payment_method, transaction_ref, status)
       VALUES ('INV-MM-2026-0001', ?, ?, 'vehicle_listing', ?, 499, 90, 589, 'UPI', 'UPI-20261127001', 'paid')`
    ).run(sellerId, pkgIdBySlug.get("featured-seller-boost")!, nexonId || 1);

    db.prepare(
      `INSERT OR IGNORE INTO payments (invoice_number, user_id, package_id, target_type, target_id, amount_inr, gst_inr, total_inr, payment_method, transaction_ref, status)
       VALUES ('INV-MM-2026-0002', ?, ?, 'dealer_subscription', ?, 5999, 1080, 7079, 'NetBanking', 'NB-20261127002', 'paid')`
    ).run(userIdByKey.get("dealer1")!, pkgIdBySlug.get("dealer-pro")!, dealerIdByKey.get("dealer1")!);

    // 12. Blog Posts from Buying Guides
    const insertBlog = db.prepare(
      `INSERT OR IGNORE INTO blog_posts (title, slug, category, excerpt, content, cover_image, is_published)
       VALUES (?, ?, ?, ?, ?, ?, 1)`
    );
    for (const g of BUYING_GUIDES) {
      insertBlog.run(
        g.title,
        g.slug,
        g.category,
        g.excerpt,
        g.content,
        manifest.vehicles["hero-banner"]?.filePath || "/vehicles/maruti-swift.webp"
      );
    }
  });

  tx();
  console.log("MotorMap database seeded successfully!");
}

if (require.main === module) {
  seedDatabase();
}
