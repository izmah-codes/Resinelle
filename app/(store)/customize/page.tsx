import { Suspense } from "react";
import CustomizeClient from "./CustomizeClient";

export const metadata = {
  title: "Custom Studio — Resinelle Studio",
  description: "Design your own bespoke resin piece. Choose your shape, botanicals, base color, monogram, and foil. Crafted exclusively for you.",
};

export default function CustomizePage() {
  return (
    <>
      <Suspense fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#fdfaf6]">
          <div className="w-10 h-10 border-2 border-[#1d4b47] border-t-transparent rounded-full animate-spin" />
        </div>
      }>
        <CustomizeClient />
      </Suspense>
    </>
  );
}
