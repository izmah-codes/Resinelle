import ResinDropLoader from "@/components/store/ResinDropLoader";

const PRODUCT_SKELETON_IDS = [
  "one", "two", "three", "four", "five", "six", "seven", "eight",
];

export default function ProductsLoading() {
  return (
    <div className="min-h-screen bg-[#fdfaf6] py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 flex justify-center">
          <ResinDropLoader label="Loading collection" />
        </div>
        <div className="text-center max-w-xl mx-auto mb-12 space-y-3">
          <div className="h-3 w-32 bg-[#eee4d4] rounded-full mx-auto animate-pulse" />
          <div className="h-10 w-72 bg-[#eee4d4] rounded-2xl mx-auto animate-pulse" />
          <div className="h-4 w-64 bg-[#f6efe4] rounded-full mx-auto animate-pulse" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {PRODUCT_SKELETON_IDS.map((id) => (
            <div
              key={id}
              className="bg-white rounded-2xl border border-[#ede5d8] overflow-hidden animate-pulse"
            >
              <div className="aspect-square bg-[#f6efe4]" />
              <div className="p-4 space-y-2.5">
                <div className="h-3 w-20 bg-[#eee4d4] rounded-full" />
                <div className="h-4 w-4/5 bg-[#eee4d4] rounded-full" />
                <div className="h-3 w-3/5 bg-[#f6efe4] rounded-full" />
                <div className="h-4 w-24 bg-[#eee4d4] rounded-full mt-3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
