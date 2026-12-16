import ResinDropLoader from "@/components/store/ResinDropLoader";

export default function ProductDetailLoading() {
  return (
    <div className="min-h-screen bg-[#fdfaf6] py-10 px-4 sm:px-6 lg:px-8">
      <div className="mb-6 flex justify-center">
        <ResinDropLoader label="Loading product" />
      </div>
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 animate-pulse">
        <div className="aspect-square rounded-3xl bg-[#f6efe4]" />
        <div className="space-y-5 py-4">
          <div className="h-3 w-28 bg-[#eee4d4] rounded-full" />
          <div className="h-10 w-3/4 bg-[#eee4d4] rounded-2xl" />
          <div className="h-4 w-full bg-[#f6efe4] rounded-full" />
          <div className="h-8 w-36 bg-[#eee4d4] rounded-xl" />
          <div className="h-12 w-full bg-[#eee4d4] rounded-xl mt-6" />
        </div>
      </div>
    </div>
  );
}
