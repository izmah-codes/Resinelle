"use client";

import { useRouter } from "next/navigation";

export default function GuestFavouritesPrompt({
  open,
  onDismiss,
}: {
  open: boolean;
  onDismiss: () => void;
}) {
  const router = useRouter();
  if (!open) return null;

  return (
    <aside
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[60] w-[min(24rem,calc(100vw-2rem))] rounded-2xl border border-[#dfbf83]/60 bg-[#fdfaf6] p-4 shadow-xl"
    >
      <p className="text-sm font-semibold text-[#1d4b47]">
        Sign in to keep your favourites across devices
      </p>
      <div className="mt-3 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onDismiss}
          className="rounded-full px-4 py-2 text-xs font-semibold text-[#736d65] hover:bg-[#f6efe4]"
        >
          Not now
        </button>
        <button
          type="button"
          onClick={() => {
            onDismiss();
            router.push("/account/sign-in");
          }}
          className="rounded-full bg-[#1d4b47] px-4 py-2 text-xs font-semibold text-[#f6efe4] hover:bg-[#123330]"
        >
          Sign in
        </button>
      </div>
    </aside>
  );
}
