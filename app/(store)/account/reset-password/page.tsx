import CustomerAuthForm from "@/components/store/CustomerAuthForm";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return <CustomerAuthForm mode="reset" token={token ?? ""} />;
}
