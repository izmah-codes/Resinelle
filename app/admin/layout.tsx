import React from "react";
import AdminShell from "@/components/admin/AdminShell";
import { getAdminSessionFromCookies } from "@/lib/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSessionFromCookies();
  return (
    <AdminShell adminName={session?.name || "Studio Admin"}>
      {children}
    </AdminShell>
  );
}
