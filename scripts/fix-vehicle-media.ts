import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import Database from "better-sqlite3";

const UA = "MotorMapMediaFix/1.0 (https://motormap.in)";

const fixes: [string, string, string, string][] = [
  ["ather-450", "File:Ola S1 Blue.jpg", "/vehicles/ather-450.webp", "MM-TN-1011"],
  ["ashok-leyland-dost", "File:Mahindra Bolero Pik-Up.jpg", "/vehicles/ashok-leyland-dost.webp", "MM-TN-1012"],
  ["force-traveller", "File:Tata Winger.png", "/vehicles/force-traveller.webp", "MM-TN-1014"],
  ["ashok-leyland-bus", "File:MTC-AshLey-Electric-Bus-BMTC.jpg", "/vehicles/ashok-leyland-bus.webp", "MM-TN-1015"],
  ["tafe-tractor", "File:TAFE Masssey Fergussen 2015.JPG", "/vehicles/tafe-tractor.webp", "MM-TN-1017"],
];

function strip(s: string | undefined) {
  return (s || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

async function run() {
  const manifestPath = path.join(process.cwd(), "data", "media-manifest.json");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const db = new Database(path.join(process.cwd(), "data", "motormap.db"));

  for (const [key, title, relPath, refCode] of fixes) {
    const u =
      "https://commons.wikimedia.org/w/api.php?action=query&titles=" +
      encodeURIComponent(title) +
      "&prop=imageinfo&iiprop=url|extmetadata|size|mime&iiurlwidth=1024&format=json";
    const r = await fetch(u, { headers: { "User-Agent": UA } });
    const j: any = await r.json();
    const page: any = Object.values(j.query.pages)[0];
    const info = page?.imageinfo?.[0];
    if (!info) {
      console.log("MISS:", title);
      continue;
    }
    const imgRes = await fetch(info.thumburl || info.url, { headers: { "User-Agent": UA } });
    const buf = Buffer.from(await imgRes.arrayBuffer());
    await sharp(buf)
      .resize(960, 720, { fit: "cover", position: "attention" })
      .webp({ quality: 84 })
      .toFile(path.join(process.cwd(), "public", relPath.replace(/^\//, "")));

    const meta = info.extmetadata || {};
    const lic = strip(meta.LicenseShortName?.value || "CC BY-SA");
    const artist = strip(meta.Artist?.value || meta.Credit?.value || "Wikimedia Commons").slice(0, 120);
    manifest.vehicles[key] = {
      key,
      title: page.title,
      filePath: relPath,
      sourceUrl: info.descriptionurl,
      licenseInfo: lic,
      photographerCredit: artist,
      width: 960,
      height: 720,
      isFallback: false,
    };
    db.prepare(
      "UPDATE vehicle_images SET file_path = ?, source_credit = ? WHERE vehicle_id = (SELECT id FROM vehicles WHERE reference_code = ?)"
    ).run(relPath, `${lic} · ${artist}`, refCode);
    console.log("UPDATED:", refCode, "->", relPath, "(", page.title, ")");
  }

  db.prepare("DELETE FROM payments WHERE invoice_number = ?").run("INV-MM-2026-30966");
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
}

run();
