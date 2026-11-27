import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { TAMIL_NADU_DISTRICTS } from "../src/data/tamilnadu-districts";

const PUBLIC_DIR = path.resolve(process.cwd(), "public");
const DISTRICTS_DIR = path.join(PUBLIC_DIR, "districts");
const VEHICLES_DIR = path.join(PUBLIC_DIR, "vehicles");
const DATA_DIR = path.resolve(process.cwd(), "data");

fs.mkdirSync(DISTRICTS_DIR, { recursive: true });
fs.mkdirSync(VEHICLES_DIR, { recursive: true });
fs.mkdirSync(DATA_DIR, { recursive: true });

const USER_AGENT = "MotorMapMediaFetcher/1.0 (https://motormap.in; contact@motormap.in)";

interface MediaRecord {
  key: string;
  title: string;
  filePath: string;
  sourceUrl: string;
  licenseInfo: string;
  photographerCredit: string;
  width: number;
  height: number;
  isFallback: boolean;
}

const ALLOWED_LICENSE_PATTERNS = [
  /cc\s*by-sa/i,
  /cc\s*by\s*\d/i,
  /cc-by/i,
  /cc0/i,
  /public\s*domain/i,
  /pd/i,
  /gfdl/i,
];

function stripHtml(input: string | undefined): string {
  if (!input) return "";
  return input
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function isLicenseAllowed(licenseName: string): boolean {
  if (!licenseName) return false;
  if (/non-commercial|nc|no\s*derivatives|nd|fair\s*use|copyrighted/i.test(licenseName)) {
    return false;
  }
  return ALLOWED_LICENSE_PATTERNS.some((rx) => rx.test(licenseName));
}

async function searchWikimediaImage(query: string): Promise<{
  title: string;
  imageUrl: string;
  descriptionUrl: string;
  license: string;
  artist: string;
  width: number;
  height: number;
} | null> {
  const url = new URL("https://commons.wikimedia.org/w/api.php");
  url.searchParams.set("action", "query");
  url.searchParams.set("generator", "search");
  url.searchParams.set("gsrsearch", `${query} filetype:bitmap`);
  url.searchParams.set("gsrnamespace", "6");
  url.searchParams.set("gsrlimit", "8");
  url.searchParams.set("prop", "imageinfo");
  url.searchParams.set("iiprop", "url|extmetadata|size|mime");
  url.searchParams.set("iiurlwidth", "1280");
  url.searchParams.set("format", "json");

  const res = await fetch(url.toString(), {
    headers: { "User-Agent": USER_AGENT },
  });
  if (!res.ok) return null;
  const json: any = await res.json();
  const pages = Object.values(json?.query?.pages || {}) as any[];
  pages.sort((a, b) => (a.index ?? 99) - (b.index ?? 99));

  for (const page of pages) {
    const info = page?.imageinfo?.[0];
    if (!info) continue;
    if (!["image/jpeg", "image/png", "image/webp"].includes(info.mime)) continue;
    if ((info.width ?? 0) < 700 || (info.height ?? 0) < 400) continue;
    // Prefer landscape photos for 16:9 / 4:3 cards
    if ((info.width ?? 0) < (info.height ?? 0) * 0.95) continue;

    const meta = info.extmetadata || {};
    const license = stripHtml(meta.LicenseShortName?.value || meta.License?.value || "");
    if (!isLicenseAllowed(license)) continue;

    const artist = stripHtml(meta.Artist?.value || meta.Credit?.value || "Wikimedia Commons Contributor");
    const fetchUrl = info.thumburl || info.url;
    if (!fetchUrl) continue;

    return {
      title: page.title || query,
      imageUrl: fetchUrl,
      descriptionUrl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title || "")}`,
      license,
      artist: artist.slice(0, 140),
      width: info.thumbwidth || info.width,
      height: info.thumbheight || info.height,
    };
  }
  return null;
}

async function downloadAndConvertToWebp(
  imageUrl: string,
  destPath: string,
  targetWidth: number,
  targetHeight: number
): Promise<boolean> {
  try {
    const res = await fetch(imageUrl, { headers: { "User-Agent": USER_AGENT } });
    if (!res.ok) return false;
    const arrayBuffer = await res.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    await sharp(buffer)
      .resize(targetWidth, targetHeight, { fit: "cover", position: "attention" })
      .webp({ quality: 82 })
      .toFile(destPath);
    return true;
  } catch {
    return false;
  }
}

function writeDistrictFallbackSvg(slug: string, name: string, tamilName: string, landmarkName: string): string {
  const relPath = `/districts/${slug}-illustration.svg`;
  const absPath = path.join(DISTRICTS_DIR, `${slug}-illustration.svg`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" fill="none">
  <rect width="1280" height="720" fill="#EEF3FA"/>
  <rect y="540" width="1280" height="180" fill="#DCE6F5"/>
  <path d="M0 540L260 410L480 490L760 360L1060 470L1280 390V540H0Z" fill="#C7D7EE"/>
  <circle cx="980" cy="180" r="68" fill="#FF6B00" fill-opacity="0.16"/>
  <path d="M640 165C588 165 546 207 546 259C546 328 632 399 640 406C648 399 734 328 734 259C734 207 692 165 640 165ZM640 296C619 296 602 279 602 258C602 237 619 220 640 220C661 220 678 237 678 258C678 279 661 296 640 296Z" fill="#0B2D6B"/>
  <text x="640" y="476" text-anchor="middle" font-family="Manrope, Arial, sans-serif" font-weight="700" font-size="42" fill="#0B2D6B">${name} · ${tamilName}</text>
  <text x="640" y="520" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="24" fill="#475467">${landmarkName} (District Illustration)</text>
</svg>`;
  fs.writeFileSync(absPath, svg, "utf8");
  return relPath;
}

const VEHICLE_PHOTO_QUERIES: Record<string, string[]> = {
  "maruti-swift": ["Maruti Suzuki Swift India", "Suzuki Swift hatchback"],
  "hyundai-creta": ["Hyundai Creta SUV", "Hyundai Creta India"],
  "tata-nexon": ["Tata Nexon", "Tata Nexon SUV"],
  "mahindra-scorpio": ["Mahindra Scorpio-N", "Mahindra Scorpio SUV"],
  "toyota-innova": ["Toyota Innova Crysta", "Toyota Innova MPV"],
  "honda-city": ["Honda City sedan", "Honda City India"],
  "royal-enfield-classic": ["Royal Enfield Classic 350", "Royal Enfield motorcycle"],
  "tvs-apache": ["TVS Apache RTR", "TVS Apache motorcycle"],
  "honda-activa": ["Honda Activa scooter", "Honda Activa India"],
  "tata-nexon-ev": ["Tata Nexon EV", "Electric car charging India"],
  "ather-450": ["Ather 450X", "Ather electric scooter"],
  "ashok-leyland-dost": ["Ashok Leyland truck", "Ashok Leyland commercial vehicle"],
  "bharatbenz-truck": ["BharatBenz truck", "Heavy freight truck India"],
  "force-traveller": ["Force Traveller", "Passenger minibus India"],
  "mahindra-tractor": ["Mahindra tractor India", "Agricultural tractor"],
  "jcb-backhoe": ["JCB 3DX backhoe loader", "JCB excavator"],
  "hero-banner": ["Automobile dealership showroom cars", "Highway modern car driving"],
};

async function run() {
  const manifestPath = path.join(DATA_DIR, "media-manifest.json");
  let existing: { districts: Record<string, MediaRecord>; vehicles: Record<string, MediaRecord> } = {
    districts: {},
    vehicles: {},
  };
  if (fs.existsSync(manifestPath)) {
    try {
      existing = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    } catch {
      // ignore
    }
  }

  console.log("Fetching licensed Tamil Nadu district landmark photos (16:9 WebP)...");
  for (const d of TAMIL_NADU_DISTRICTS) {
    const destWebp = path.join(DISTRICTS_DIR, `${d.slug}.webp`);
    if (existing.districts[d.slug] && fs.existsSync(path.join(PUBLIC_DIR, existing.districts[d.slug].filePath.replace(/^\//, "")))) {
      continue;
    }

    let found = null;
    for (const q of d.searchQueries) {
      found = await searchWikimediaImage(q);
      if (found) break;
      await new Promise((r) => setTimeout(r, 150));
    }

    let saved = false;
    if (found) {
      saved = await downloadAndConvertToWebp(found.imageUrl, destWebp, 1280, 720);
    }

    if (found && saved) {
      existing.districts[d.slug] = {
        key: d.slug,
        title: d.landmarkName,
        filePath: `/districts/${d.slug}.webp`,
        sourceUrl: found.descriptionUrl,
        licenseInfo: found.license,
        photographerCredit: found.artist,
        width: 1280,
        height: 720,
        isFallback: false,
      };
      console.log(`  [OK] ${d.name}: ${found.license} (${found.title})`);
    } else {
      const svgPath = writeDistrictFallbackSvg(d.slug, d.name, d.tamilName, d.landmarkName);
      existing.districts[d.slug] = {
        key: d.slug,
        title: d.landmarkName,
        filePath: svgPath,
        sourceUrl: "https://motormap.in/districts/",
        licenseInfo: "MotorMap Original Location Illustration",
        photographerCredit: "MotorMap Design Studio",
        width: 1280,
        height: 720,
        isFallback: true,
      };
      console.log(`  [ILLUSTRATION] ${d.name}: clean SVG placeholder created`);
    }
    await new Promise((r) => setTimeout(r, 120));
  }

  console.log("Fetching licensed real vehicle photos (4:3 WebP)...");
  for (const [key, queries] of Object.entries(VEHICLE_PHOTO_QUERIES)) {
    const destWebp = path.join(VEHICLES_DIR, `${key}.webp`);
    if (existing.vehicles[key] && fs.existsSync(path.join(PUBLIC_DIR, existing.vehicles[key].filePath.replace(/^\//, "")))) {
      continue;
    }
    let found = null;
    for (const q of queries) {
      found = await searchWikimediaImage(q);
      if (found) break;
      await new Promise((r) => setTimeout(r, 150));
    }
    let saved = false;
    const isHero = key === "hero-banner";
    if (found) {
      saved = await downloadAndConvertToWebp(found.imageUrl, destWebp, isHero ? 1600 : 960, isHero ? 900 : 720);
    }
    if (found && saved) {
      existing.vehicles[key] = {
        key,
        title: found.title,
        filePath: `/vehicles/${key}.webp`,
        sourceUrl: found.descriptionUrl,
        licenseInfo: found.license,
        photographerCredit: found.artist,
        width: isHero ? 1600 : 960,
        height: isHero ? 900 : 720,
        isFallback: false,
      };
      console.log(`  [OK] Vehicle ${key}: ${found.license}`);
    } else {
      const svgPath = `/vehicles/${key}.svg`;
      const absSvg = path.join(VEHICLES_DIR, `${key}.svg`);
      fs.writeFileSync(
        absSvg,
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 720" fill="none"><rect width="960" height="720" fill="#F1F5F9"/><rect x="180" y="250" width="600" height="220" rx="28" fill="#0B2D6B"/><circle cx="310" cy="470" r="56" fill="#172033"/><circle cx="650" cy="470" r="56" fill="#172033"/><text x="480" y="160" text-anchor="middle" font-family="Manrope, Arial, sans-serif" font-weight="700" font-size="34" fill="#0B2D6B">${key.replace(/-/g, " ").toUpperCase()}</text></svg>`,
        "utf8"
      );
      existing.vehicles[key] = {
        key,
        title: key,
        filePath: svgPath,
        sourceUrl: "https://motormap.in/",
        licenseInfo: "MotorMap Vehicle Illustration",
        photographerCredit: "MotorMap",
        width: 960,
        height: 720,
        isFallback: true,
      };
      console.log(`  [ILLUSTRATION] Vehicle ${key}`);
    }
    await new Promise((r) => setTimeout(r, 120));
  }

  fs.writeFileSync(manifestPath, JSON.stringify(existing, null, 2), "utf8");
  console.log("Media manifest saved to", manifestPath);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
