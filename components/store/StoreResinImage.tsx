"use client";

import React, { useState } from "react";
import Image, { ImageProps } from "next/image";
import ResinDropLoader from "@/components/store/ResinDropLoader";
import { RESINELLE_BLUR_DATA_URL } from "@/components/ui/ResinImage";

interface StoreResinImageProps
  extends Omit<ImageProps, "placeholder" | "blurDataURL" | "onLoad" | "onError"> {
  wrapperClassName?: string;
}

export default function StoreResinImage({
  src,
  alt,
  className = "",
  wrapperClassName = "",
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw",
  fill = true,
  ...rest
}: StoreResinImageProps) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className={`relative h-full w-full overflow-hidden bg-[#f6efe4] ${wrapperClassName}`}>
      <Image
        src={src}
        alt={alt}
        fill={fill}
        sizes={sizes}
        placeholder="blur"
        blurDataURL={RESINELLE_BLUR_DATA_URL}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"} ${className}`}
        {...rest}
      />
      {!loaded && (
        <span className="store-image-loader" aria-hidden="true">
          <ResinDropLoader />
        </span>
      )}
    </div>
  );
}
