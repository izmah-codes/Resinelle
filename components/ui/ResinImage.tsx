"use client";

import React, { useState } from "react";
import Image, { ImageProps } from "next/image";

// Lightweight warm cream blur placeholder (no external asset needed)
export const RESINELLE_BLUR_DATA_URL =
  "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNiIgaGVpZ2h0PSIxNiI+PHJlY3Qgd2lkdGg9IjE2IiBoZWlnaHQ9IjE2IiBmaWxsPSIjZjZlZmU0Ii8+PC9zdmc+";

interface ResinImageProps extends Omit<ImageProps, "placeholder" | "blurDataURL"> {
  wrapperClassName?: string;
}

export default function ResinImage({
  src,
  alt,
  className = "",
  wrapperClassName = "",
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw",
  fill = true,
  ...rest
}: ResinImageProps) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className={`relative w-full h-full overflow-hidden bg-[#f6efe4] ${wrapperClassName}`}>
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#f6efe4] via-[#eee4d4] to-[#f6efe4] animate-pulse"
        />
      )}
      <Image
        src={src}
        alt={alt}
        fill={fill}
        sizes={sizes}
        placeholder="blur"
        blurDataURL={RESINELLE_BLUR_DATA_URL}
        onLoad={() => setLoaded(true)}
        className={`${className} transition-opacity duration-300 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
        {...rest}
      />
    </div>
  );
}
