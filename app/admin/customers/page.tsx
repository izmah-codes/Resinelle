import AdminResourceClient from "@/components/admin/AdminResourceClient";

export const metadata = { title: "Customers — Resinelle Studio" };

export default function AdminCustomersPage() {
  return <AdminResourceClient mode="customers" />;
}
