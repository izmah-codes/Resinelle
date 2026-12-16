import CustomerAuthForm from "@/components/store/CustomerAuthForm";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const params = await searchParams;
  const callbackUrl = params.callbackUrl;
  const returnTo =
    callbackUrl?.startsWith("/") && !callbackUrl.startsWith("//") ? callbackUrl : "/";
  return <CustomerAuthForm mode="register" returnTo={returnTo} />;
}
