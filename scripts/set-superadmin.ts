import { getDb } from "../src/db";
import { hashPassword } from "../src/lib/auth";

const [, , emailArg, passwordArg, ...nameParts] = process.argv;

if (!emailArg || !passwordArg || passwordArg.length < 8) {
  console.error("Usage: npx tsx scripts/set-superadmin.ts <email> <password-min-8-chars> [Full Name]");
  process.exit(1);
}

const email = emailArg.trim().toLowerCase();
const name = nameParts.join(" ").trim() || "MotorMap Super Admin";
const db = getDb();
const existing = db.prepare("SELECT id FROM users WHERE LOWER(email) = ? LIMIT 1").get(email) as { id: number } | undefined;

if (existing) {
  db.prepare(
    "UPDATE users SET name = ?, password_hash = ?, role = 'admin', email_verified = 1, is_active = 1 WHERE id = ?"
  ).run(name, hashPassword(passwordArg), existing.id);
  console.log(`Updated Super Admin account: ${email} (id=${existing.id})`);
} else {
  const res = db
    .prepare(
      "INSERT INTO users (name, email, password_hash, role, email_verified, mobile_verified, is_active) VALUES (?, ?, ?, 'admin', 1, 1, 1)"
    )
    .run(name, email, hashPassword(passwordArg));
  console.log(`Created Super Admin account: ${email} (id=${res.lastInsertRowid})`);
}
