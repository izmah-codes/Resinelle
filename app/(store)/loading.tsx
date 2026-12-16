import ResinDropLoader from "@/components/store/ResinDropLoader";

export default function StorefrontLoading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center bg-[#fdfaf6]" role="status" aria-label="Loading page">
      <ResinDropLoader />
    </div>
  );
}
