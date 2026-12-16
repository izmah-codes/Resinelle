import AdminOrdersClient from "@/components/admin/AdminOrdersClient";

export const metadata = { title: "Orders — Resinelle Studio" };

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; order?: string }>;
}) {
  const params = await searchParams;
  return (
    <AdminOrdersClient
      initialOrders={[]}
      initialStatusFilter={params.status || "All"}
      initialSelectedOrderNumber={params.order}
    />
  );
}
