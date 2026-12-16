"use client";

import React, { useEffect, useRef } from "react";

export default function CursorGlow() {
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const pointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const element = glowRef.current;
    if (!element || !pointer.matches || reducedMotion.matches) return;

    let frame = 0;
    let latestX = 0;
    let latestY = 0;
    const update = (event: PointerEvent) => {
      latestX = event.clientX;
      latestY = event.clientY;
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        element.style.transform = `translate3d(${latestX - 115}px, ${latestY - 115}px, 0)`;
        element.style.opacity = "1";
        frame = 0;
      });
    };
    const hide = () => {
      element.style.opacity = "0";
    };

    window.addEventListener("pointermove", update, { passive: true });
    window.addEventListener("pointerleave", hide);
    return () => {
      window.removeEventListener("pointermove", update);
      window.removeEventListener("pointerleave", hide);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return <div ref={glowRef} className="store-cursor-glow" aria-hidden="true" />;
}
