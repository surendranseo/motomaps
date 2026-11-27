import React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AdminLoginForm } from "@/components/auth/AdminLoginForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Super Admin Login — MotorMap Administration",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const user = await getCurrentUser();
  if (user?.role === "admin") {
    redirect("/admin/");
  }

  return (
    <AdminLoginForm
      nonAdminUser={user ? { name: user.name, role: user.role } : null}
    />
  );
}
