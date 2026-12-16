"use client";

import React, { useEffect, useRef, useCallback, useId } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HiX } from "react-icons/hi";
import { useFocusTrap } from "@/lib/useFocusTrap";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  ariaLabel?: string;
  variant?: "dialog" | "drawer-right" | "drawer-left" | "bottom-sheet";
  maxWidthClass?: string;
  mobileCompact?: boolean;
  hasUnsavedChanges?: boolean;
  hideCloseButton?: boolean;
  children: React.ReactNode;
}

export default function Modal({
  isOpen,
  onClose,
  title,
  ariaLabel,
  variant = "dialog",
  maxWidthClass = "sm:max-w-xl",
  mobileCompact = false,
  hasUnsavedChanges = false,
  hideCloseButton = false,
  children,
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const [isMobile, setIsMobile] = React.useState(false);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 639px)");
    const update = () => setIsMobile(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const handleRequestClose = useCallback(() => {
    if (hasUnsavedChanges) {
      const confirmed = window.confirm("You have unsaved changes. Discard and close?");
      if (!confirmed) return;
    }
    onClose();
  }, [hasUnsavedChanges, onClose]);

  useFocusTrap(isOpen, panelRef, hideCloseButton ? undefined : handleRequestClose);

  // Lock body scroll only while open without causing layout jump
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  const wrapperClasses =
    variant === "drawer-right"
      ? isMobile
        ? "fixed inset-0 z-50 flex items-end justify-center"
        : "fixed inset-0 z-50 flex justify-end"
      : variant === "drawer-left"
      ? "fixed inset-0 z-50 flex justify-start"
      : variant === "bottom-sheet"
      ? "fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      : "fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4";

  const panelClasses =
    variant === "drawer-right"
      ? isMobile
        ? "relative w-full max-h-[92dvh] rounded-t-3xl bg-[#fdfaf6] shadow-2xl flex flex-col z-10 border-t border-[#c98f86]/20 overscroll-contain"
        : "relative w-full max-w-md bg-[#fdfaf6] h-full shadow-2xl flex flex-col z-10 border-l border-[#c98f86]/20 overscroll-contain"
      : variant === "drawer-left"
      ? "relative w-4/5 max-w-sm bg-[#fdfaf6] h-full shadow-2xl flex flex-col z-10 border-r border-[#c98f86]/20 overscroll-contain"
      : `relative w-full ${maxWidthClass} bg-[#fdfaf6] rounded-t-3xl sm:rounded-3xl shadow-2xl z-10 max-h-[92vh] flex flex-col overflow-hidden border border-[#c98f86]/20 overscroll-contain`;

  const motionProps =
    variant === "drawer-right"
      ? isMobile
        ? { initial: { y: "100%" }, animate: { y: 0 }, exit: { y: "100%" } }
        : { initial: { x: "100%" }, animate: { x: 0 }, exit: { x: "100%" } }
      : variant === "drawer-left"
      ? { initial: { x: "-100%" }, animate: { x: 0 }, exit: { x: "-100%" } }
      : {
          initial: { opacity: 0, y: 28, scale: 0.98 },
          animate: { opacity: 1, y: 0, scale: 1 },
          exit: { opacity: 0, y: 20, scale: 0.98 },
        };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className={wrapperClasses}
          role="dialog"
          aria-modal="true"
          data-mobile-compact={mobileCompact ? "true" : undefined}
          aria-labelledby={title ? titleId : undefined}
          aria-label={!title ? ariaLabel : undefined}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={hideCloseButton ? undefined : handleRequestClose}
            className="absolute inset-0 bg-black/45 backdrop-blur-sm cursor-pointer"
          />

          <motion.div
            ref={panelRef}
            tabIndex={-1}
            {...motionProps}
            transition={{ type: "tween", duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className={panelClasses}
          >
            {(title || !hideCloseButton) && (
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#c98f86]/20 shrink-0 bg-[#fdfaf6]">
                {title ? (
                  <h2 id={titleId} className="font-serif text-xl font-bold text-[#1d4b47]">
                    {title}
                  </h2>
                ) : (
                  <span />
                )}
                {!hideCloseButton && (
                  <button
                    type="button"
                    onClick={handleRequestClose}
                    aria-label="Close modal"
                    className="p-2 rounded-full text-[#736d65] hover:text-[#1d4b47] hover:bg-[#f6efe4] transition-colors cursor-pointer"
                  >
                    <HiX className="w-5 h-5" />
                  </button>
                )}
              </div>
            )}
            <div className="flex-1 overflow-y-auto">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
