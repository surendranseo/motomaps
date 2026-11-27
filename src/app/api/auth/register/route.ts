import { NextRequest, NextResponse } from "next/server";
import { getDb, slugify } from "@/db";
import { ensureSeeded } from "@/db/seed";
import { hashPassword } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { sendVerificationEmail } from "@/lib/mailer";

function normalizeRole(input: string): "customer" | "business" | null {
  const r = input.toLowerCase().trim();
  if (r === "customer" || r === "buyer" || r === "seller") return "customer";
  if (r === "business" || r === "dealer") return "business";
  return null;
}

export async function POST(req: NextRequest) {
  try {
    ensureSeeded();
    const ip = req.headers.get("x-forwarded-for") || "local";
    const rl = checkRateLimit(`register:${ip}`, 15, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many registrations. Retry in ${rl.retryAfterSeconds}s.` },
        { status: 429 }
      );
    }

    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const mobileRaw = String(body.mobile || "").replace(/[^0-9]/g, "");
    const mobile = mobileRaw ? mobileRaw : null;
    const password = String(body.password || "");
    const confirmPassword = body.confirmPassword !== undefined ? String(body.confirmPassword) : password;
    const role = normalizeRole(String(body.role || "customer"));
    const termsAccepted = Boolean(body.termsAccepted);
    const districtSlug = String(body.districtSlug || "chennai");
    const businessName = String(body.businessName || "").trim();
    const businessCategorySlug = String(body.businessCategorySlug || "vehicle-dealerships").trim();

    if (!name || name.length < 2) {
      return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (mobile && (mobile.length < 10 || mobile.length > 12)) {
      return NextResponse.json({ error: "Enter a valid 10-digit mobile number or leave it blank for now." }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
    }
    if (password !== confirmPassword) {
      return NextResponse.json({ error: "Passwords do not match." }, { status: 400 });
    }
    if (!role) {
      return NextResponse.json({ error: "Select Customer or Business account type." }, { status: 400 });
    }
    if (!termsAccepted) {
      return NextResponse.json({ error: "You must agree to the Terms & Conditions and Privacy Policy." }, { status: 400 });
    }

    const db = getDb();
    const dup = mobile
      ? (db.prepare("SELECT id FROM users WHERE LOWER(email) = ? OR mobile = ? LIMIT 1").get(email, mobile) as any)
      : (db.prepare("SELECT id FROM users WHERE LOWER(email) = ? LIMIT 1").get(email) as any);

    if (dup) {
      return NextResponse.json({ error: "An account with this email or mobile number already exists." }, { status: 409 });
    }

    const district =
      (db.prepare("SELECT id, slug FROM districts WHERE slug = ? LIMIT 1").get(districtSlug) as any) ||
      (db.prepare("SELECT id, slug FROM districts ORDER BY id ASC LIMIT 1").get() as any);

    const passwordHash = hashPassword(password);
    const otpCode = String(Math.floor(100000 + Math.random() * 900000));
    const isDealership = role === "business" && businessCategorySlug === "vehicle-dealerships";

    const userId = db.transaction(() => {
      const res = db
        .prepare(
          `INSERT INTO users (name, email, mobile, password_hash, role, business_kind, email_verified, mobile_verified, is_active, district_id)
           VALUES (?, ?, ?, ?, ?, ?, 0, 0, 0, ?)`
        )
        .run(
          name,
          email,
          mobile,
          passwordHash,
          role,
          role === "business" ? businessCategorySlug : null,
          district?.id || null
        );

      const newUid = Number(res.lastInsertRowid);

      if (role === "business") {
        const bName = businessName || `${name} Automotive`;
        const bSlug = `${slugify(bName)}-${district?.slug || "tn"}-${newUid}`;
        const bizCat =
          (db.prepare("SELECT id FROM business_categories WHERE slug = ? LIMIT 1").get(businessCategorySlug) as any) ||
          (db.prepare("SELECT id FROM business_categories ORDER BY id ASC LIMIT 1").get() as any);
        const basicPkg = db.prepare("SELECT id FROM packages WHERE slug = 'business-basic'").get() as any;

        db.prepare(
          `INSERT INTO businesses (user_id, name, slug, category_id, description, district_id, phone, whatsapp, email, is_verified, is_featured, approval_status, claim_status, package_id)
           VALUES (?, ?, ?, ?, 'Profile created during Free Launch. Complete your business details in the dashboard.', ?, ?, ?, ?, 0, 0, 'pending', 'claimed', ?)`
        ).run(newUid, bName, bSlug, bizCat.id, district.id, mobile || "", mobile || "", email, basicPkg?.id || null);

        if (isDealership) {
          const starterPkg = db.prepare("SELECT id FROM packages WHERE slug = 'dealer-starter'").get() as any;
          db.prepare(
            `INSERT INTO dealers (user_id, name, slug, dealer_type, brands_csv, description, district_id, phone, whatsapp, is_verified, is_featured, approval_status, package_id, listing_limit)
             VALUES (?, ?, ?, 'Multi-brand dealers', '', 'Dealership showroom created during Free Launch.', ?, ?, ?, 0, 0, 'pending', ?, 100)`
          ).run(newUid, bName, bSlug, district.id, mobile || "", mobile || "", starterPkg?.id || null);
        }
      }

      db.prepare(
        `INSERT INTO otp_tokens (target, purpose, code, expires_at) VALUES (?, 'verify_email', ?, datetime('now', '+15 minutes'))`
      ).run(email, otpCode);

      db.prepare(
        `INSERT INTO notifications (user_id, title, body, link_url) VALUES (?, 'Welcome to MotorMap', 'Your account is ready under our Free Tamil Nadu Launch.', ?)`
      ).run(newUid, role === "business" ? "/dashboard/business/" : "/dashboard/");

      return newUid;
    })();

    const mailResult = await sendVerificationEmail(email, otpCode, name);

    return NextResponse.json(
      {
        requiresEmailVerification: true,
        userId,
        email,
        role,
        sentViaProvider: mailResult.sentViaProvider,
        testOtpPreview: mailResult.sentViaProvider ? undefined : otpCode,
        message: mailResult.sentViaProvider
          ? `A 6-digit verification code has been sent to ${email}.`
          : `Verification code generated for ${email}. Enter the code below to activate your account.`,
      },
      { status: 201 }
    );
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Registration failed." }, { status: 500 });
  }
}
