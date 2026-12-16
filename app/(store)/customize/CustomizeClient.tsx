"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useCartWishlist } from "@/context/CartWishlistContext";
import { estimateCustomStudioPrice, CUSTOM_STUDIO_PRICING } from "@/lib/custom-studio-pricing";
import { formatPKR } from "@/lib/pricing";
import { Product } from "@/lib/types";
import AnimatedPrice from "@/components/ui/AnimatedPrice";
import ResinImage from "@/components/store/StoreResinImage";
import { HiArrowLeft, HiArrowRight, HiCheck, HiCheckCircle } from "react-icons/hi";

const COLOURS = [
  { name: "White", hex: "#f6efe4" },
  { name: "Pink", hex: "#c98f86" },
  { name: "Lavender", hex: "#8e6b88" },
  { name: "Blue", hex: "#426f91" },
  { name: "Green", hex: "#1d4b47" },
  { name: "Beige", hex: "#bca17c" },
  { name: "Gold", hex: "#87622c" },
  { name: "Silver", hex: "#8a8e91" },
];

const EXTRAS = [
  { name: "Dried petals", detail: "Pressed botanicals sealed into the resin." },
  { name: "Leaves", detail: "Delicate preserved greenery." },
  { name: "Gold flakes", detail: "Warm metallic accents." },
  { name: "Silver flakes", detail: "A cool, polished shimmer." },
  { name: "Glitter", detail: "Fine sparkle mixed into the design." },
  { name: "Shells", detail: "Small coastal details." },
  { name: "Charms", detail: "A small decorative charm." },
  { name: "Name", detail: "A name added to the finished piece." },
  { name: "Initials", detail: "A monogram or initials." },
  { name: "Photo", detail: "A photo keepsake; share placement details." },
];

const PRODUCT_CHOICES = [
  { id: "coaster", value: "Coaster", label: "Coaster", keywords: ["coaster"] },
  { id: "tray", value: "Tray", label: "Tray", keywords: ["tray"] },
  {
    id: "jewelry-dish",
    value: "Jewelry dish",
    label: "Jewelry dish",
    keywords: ["jewelry dish", "jewellery dish", "ring cones", "ring dish", "trinket dish", "dish"],
  },
  { id: "keychain", value: "Keychain", label: "Keychain", keywords: ["keychain", "key chain"] },
  { id: "bookmark", value: "Bookmark", label: "Bookmark", keywords: ["bookmark"] },
  { id: "wall-art", value: "Wall art", label: "Wall art", keywords: ["wall art", "clock", "mirror"] },
  { id: "other", value: "Other", label: "Other", keywords: [] },
];

const STEPS = [
  "Piece",
  "Colours",
  "Extras",
  "Personalisation",
  "Notes",
  "Reference images",
  "Review",
];
const DRAFT_STORAGE_KEY = "resinelle_custom_draft";
const INPUT_CLASS =
  "w-full rounded-xl border border-[#c7b9a5] bg-[#fdfaf6] px-4 py-3 text-sm text-[#232220] placeholder:text-[#736d65] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4b47]";

interface ReferenceImage {
  url: string;
  name: string;
  pending?: boolean;
}

interface WizardDraft {
  step: number;
  productType: string;
  otherProductType: string;
  baseProductId: string;
  colours: string[];
  customColourNote: string;
  extras: string[];
  personalisationText: string;
  notes: string;
  referenceImages: ReferenceImage[];
  customerName: string;
  customerPhone: string;
  customerEmail: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function findProductMatch(choiceId: string, products: Product[]) {
  const choice = PRODUCT_CHOICES.find((item) => item.id === choiceId);
  if (!choice || choiceId === "other" || products.length === 0) return null;
  const matches = products.filter((product) => {
    const searchable = [
      product.name,
      product.categoryName,
      product.category,
      product.subcategory,
    ]
      .join(" ")
      .toLowerCase();
    return choice.keywords.some((keyword) => searchable.includes(keyword));
  });
  return matches.sort((a, b) => a.price - b.price)[0] ?? null;
}

function getMatchingProduct(choiceId: string, products: Product[]) {
  return findProductMatch(choiceId, products) ??
    [...products].sort((a, b) => a.price - b.price)[0] ??
    null;
}

function formatPakistaniPhone(raw: string) {
  const digits = raw.replace(/\D/g, "").slice(0, 11);
  return digits.length > 4 ? `${digits.slice(0, 4)}-${digits.slice(4)}` : digits;
}

function focusFirstInvalid(ids: string[]) {
  const first = ids
    .map((id) => document.getElementById(id))
    .find((element): element is HTMLElement => element instanceof HTMLElement);
  first?.focus();
}

function moveOptionFocus(
  event: React.KeyboardEvent<HTMLElement>,
  onSelect: (index: number) => void
) {
  if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(event.key)) return;
  const buttons = Array.from(
    event.currentTarget.querySelectorAll<HTMLButtonElement>("[data-option-index]")
  );
  const active = document.activeElement;
  const activeIndex = buttons.indexOf(active as HTMLButtonElement);
  if (activeIndex < 0 || buttons.length === 0) return;
  event.preventDefault();
  const direction = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
  const nextIndex = (activeIndex + direction + buttons.length) % buttons.length;
  buttons[nextIndex]?.focus();
  onSelect(nextIndex);
}

function restoreDraft(value: unknown, fallback: WizardDraft): WizardDraft | null {
  if (!isRecord(value)) return null;
  const stringValue = (key: keyof WizardDraft, maxLength: number) =>
    typeof value[key] === "string" && (value[key] as string).length <= maxLength
      ? (value[key] as string)
      : fallback[key] as string;
  const listValue = (key: "colours" | "extras", allowed: string[], max: number) => {
    const items = value[key];
    return Array.isArray(items)
      ? items.filter((item): item is string => typeof item === "string" && allowed.includes(item)).slice(0, max)
      : fallback[key];
  };
  const rawStep = typeof value.step === "number" ? Math.round(value.step) : fallback.step;
  const rawImages = Array.isArray(value.referenceImages) ? value.referenceImages : [];
  const referenceImages = rawImages
    .filter((item): item is Record<string, unknown> => {
      if (!isRecord(item) || typeof item.url !== "string" || item.url.length > 2048) return false;
      return item.url.startsWith("/") || item.url.startsWith("https://");
    })
    .slice(0, 3)
    .map((item) => ({
      url: item.url as string,
      name: typeof item.name === "string" ? item.name.slice(0, 120) : "Reference image",
    }));

  return {
    step: Math.min(7, Math.max(1, rawStep)),
    productType: PRODUCT_CHOICES.some((choice) => choice.value === value.productType)
      ? value.productType as string
      : fallback.productType,
    otherProductType: stringValue("otherProductType", 100),
    baseProductId: stringValue("baseProductId", 100),
    colours: listValue("colours", COLOURS.map((colour) => colour.name), 3),
    customColourNote: stringValue("customColourNote", 100),
    extras: listValue("extras", EXTRAS.map((extra) => extra.name), EXTRAS.length),
    personalisationText: stringValue("personalisationText", 40),
    notes: stringValue("notes", 500),
    referenceImages,
    customerName: stringValue("customerName", 100),
    customerPhone: stringValue("customerPhone", 15),
    customerEmail: stringValue("customerEmail", 254),
  };
}

export default function CustomizeClient() {
  const { catalogProducts, customer, customerLoaded } = useCartWishlist();
  const reduceMotion = useReducedMotion();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const skipDraftSave = useRef(false);
  const submitLock = useRef(false);
  const [step, setStep] = useState(1);
  const [productType, setProductType] = useState("");
  const [otherProductType, setOtherProductType] = useState("");
  const [baseProductId, setBaseProductId] = useState("");
  const [colours, setColours] = useState<string[]>([]);
  const [customColourNote, setCustomColourNote] = useState("");
  const [extras, setExtras] = useState<string[]>([]);
  const [personalisationText, setPersonalisationText] = useState("");
  const [notes, setNotes] = useState("");
  const [referenceImages, setReferenceImages] = useState<ReferenceImage[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isHydrated, setIsHydrated] = useState(false);
  const [accountDraftLoaded, setAccountDraftLoaded] = useState(false);
  const [showRestoreNotice, setShowRestoreNotice] = useState(false);
  const [draftError, setDraftError] = useState("");
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [requestNumber, setRequestNumber] = useState("");
  const [draggingFiles, setDraggingFiles] = useState(false);

  const draft = useMemo<WizardDraft>(
    () => ({
      step,
      productType,
      otherProductType,
      baseProductId,
      colours,
      customColourNote,
      extras,
      personalisationText,
      notes,
      referenceImages: referenceImages.filter((image) => !image.pending),
      customerName,
      customerPhone,
      customerEmail,
    }),
    [
      step,
      productType,
      otherProductType,
      baseProductId,
      colours,
      customColourNote,
      extras,
      personalisationText,
      notes,
      referenceImages,
      customerName,
      customerPhone,
      customerEmail,
    ]
  );
  const selectedChoice = PRODUCT_CHOICES.find((choice) => choice.value === productType);
  const selectedProduct =
    catalogProducts.find((product) => product.id === baseProductId) ??
    (selectedChoice ? getMatchingProduct(selectedChoice.id, catalogProducts) : null);

  const estimatedPrice = useMemo(
    () =>
      selectedProduct
        ? estimateCustomStudioPrice({
            basePrice: selectedProduct.price,
            colourCount: colours.length,
            extraCount: extras.length,
            hasPersonalisation: Boolean(personalisationText.trim()),
          })
        : 0,
    [colours.length, extras.length, personalisationText, selectedProduct]
  );
  const hasDraftContent = Boolean(
    productType ||
      otherProductType ||
      colours.length ||
      customColourNote ||
      extras.length ||
      personalisationText ||
      notes ||
      referenceImages.length
  );

  const applyDraft = useCallback((value: unknown) => {
    const defaults: WizardDraft = {
      step: 1,
      productType: "",
      otherProductType: "",
      baseProductId: "",
      colours: [],
      customColourNote: "",
      extras: [],
      personalisationText: "",
      notes: "",
      referenceImages: [],
      customerName: "",
      customerPhone: "",
      customerEmail: "",
    };
    const saved = restoreDraft(value, defaults);
    if (!saved) return false;
    setStep(saved.step);
    setProductType(saved.productType);
    setOtherProductType(saved.otherProductType);
    setBaseProductId(saved.baseProductId);
    setColours(saved.colours);
    setCustomColourNote(saved.customColourNote);
    setExtras(saved.extras);
    setPersonalisationText(saved.personalisationText);
    setNotes(saved.notes);
    setReferenceImages(saved.referenceImages);
    setCustomerName(saved.customerName);
    setCustomerPhone(saved.customerPhone);
    setCustomerEmail(saved.customerEmail);
    setShowRestoreNotice(true);
    return true;
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) applyDraft(JSON.parse(saved));
    } catch (error) {
      console.error("Could not restore custom design draft:", error);
      setDraftError("Your saved design on this device could not be restored.");
    }
    setIsHydrated(true);
  }, [applyDraft]);

  useEffect(() => {
    if (!isHydrated || !customerLoaded) return;
    if (!customer) {
      setAccountDraftLoaded(true);
      return;
    }
    let active = true;
    void fetch("/api/custom-requests/draft", { cache: "no-store" })
      .then(async (response) => {
        const data = (await response.json()) as { draft?: unknown; error?: string };
        if (!response.ok) throw new Error(data.error || "Could not load your account draft.");
        if (!active) return;
        const hasLocalDraft = Boolean(localStorage.getItem(DRAFT_STORAGE_KEY));
        if (!hasLocalDraft && data.draft) applyDraft(data.draft);
      })
      .catch((error: unknown) => {
        if (active) {
          setDraftError(error instanceof Error ? error.message : "Could not load your account draft.");
        }
      })
      .finally(() => {
        if (active) setAccountDraftLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [applyDraft, customer, customerLoaded, isHydrated]);

  useEffect(() => {
    if (!customer || !customerLoaded || customerName) return;
    setCustomerName(customer.name);
    setCustomerPhone(formatPakistaniPhone(customer.phone || ""));
    setCustomerEmail(customer.email || "");
  }, [customer, customerLoaded, customerEmail, customerName]);

  useEffect(() => {
    if (!isHydrated || !accountDraftLoaded || requestNumber || skipDraftSave.current) return;
    if (!hasDraftContent) {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      return;
    }
    const timeout = window.setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
      } catch (error) {
        console.error("Could not save custom design draft:", error);
        setDraftError("Your design could not be saved on this device.");
      }
      if (customer) {
        void fetch("/api/custom-requests/draft", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ draft }),
        }).then(async (response) => {
          if (!response.ok) {
            const data = (await response.json()) as { error?: string };
            throw new Error(data.error || "Could not save your account draft.");
          }
          setDraftError("");
        }).catch((error: unknown) => {
          console.error("Account custom request draft save failed:", error);
          setDraftError("Your design is saved on this device, but not to your account.");
        });
      }
    }, 500);
    return () => window.clearTimeout(timeout);
  }, [accountDraftLoaded, customer, draft, hasDraftContent, isHydrated, requestNumber]);

  const validateStep = useCallback(
    (targetStep: number) => {
      const nextErrors: Record<string, string> = {};
      if (targetStep === 1) {
        if (!selectedChoice) nextErrors.productType = "Choose one piece type to continue.";
        if (productType === "Other" && !otherProductType.trim()) {
          nextErrors.otherProductType = "Tell us what kind of piece you would like.";
        }
        if (productType && !selectedProduct) {
          nextErrors.productType = "There are no pieces available to price this design right now.";
        }
      }
      if (targetStep === 2) {
        if (colours.length === 0 && !customColourNote.trim()) {
          nextErrors.colours = "Choose at least one colour or describe a custom colour.";
        }
        if (colours.length > 3) nextErrors.colours = "Choose up to three colours.";
        if (customColourNote.length > 100) nextErrors.customColourNote = "Keep your colour description under 100 characters.";
      }
      if (targetStep === 4 && extras.some((extra) => ["Name", "Initials", "Photo"].includes(extra))) {
        if (!personalisationText.trim()) {
          nextErrors.personalisationText = "Add the details for your selected personalisation.";
        }
      }
      if (targetStep === 5 && notes.length > 500) {
        nextErrors.notes = "Keep your notes under 500 characters.";
      }
      if (targetStep === 6 && referenceImages.some((image) => image.pending)) {
        nextErrors.referenceImages = "Wait for your reference images to finish uploading.";
      }
      if (targetStep === 7) {
        if (!customerName.trim()) nextErrors.customerName = "Enter the name we should use to contact you.";
        if (!/^03\d{2}-\d{7}$/.test(customerPhone)) {
          nextErrors.customerPhone = "Enter a Pakistani mobile number in 03XX-XXXXXXX format.";
        }
        if (customerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
          nextErrors.customerEmail = "Enter a valid email address or leave this blank.";
        }
      }

      const stepErrorKeys: Record<number, (keyof WizardDraft)[]> = {
        1: ["productType", "otherProductType"],
        2: ["colours", "customColourNote"],
        4: ["personalisationText"],
        5: ["notes"],
        6: ["referenceImages"],
        7: ["customerName", "customerPhone", "customerEmail"],
      };
      setErrors((previous) => {
        const remaining = { ...previous };
        for (const key of stepErrorKeys[targetStep] || []) delete remaining[key];
        return { ...remaining, ...nextErrors };
      });
      if (Object.keys(nextErrors).length > 0) {
        focusFirstInvalid(Object.keys(nextErrors));
        return false;
      }
      return true;
    },
    [
      selectedChoice,
      productType,
      otherProductType,
      selectedProduct,
      colours,
      customColourNote,
      extras,
      personalisationText,
      notes,
      referenceImages,
      customerName,
      customerPhone,
      customerEmail,
    ]
  );

  const validateField = useCallback(
    (field: "otherProductType" | "customColourNote" | "personalisationText" | "notes" | "customerName" | "customerPhone" | "customerEmail") => {
      let message = "";
      if (field === "otherProductType" && productType === "Other" && !otherProductType.trim()) {
        message = "Tell us what kind of piece you would like.";
      } else if (field === "customColourNote" && customColourNote.length > 100) {
        message = "Keep your colour description under 100 characters.";
      } else if (
        field === "personalisationText" &&
        extras.some((extra) => ["Name", "Initials", "Photo"].includes(extra)) &&
        !personalisationText.trim()
      ) {
        message = "Add the details for your selected personalisation.";
      } else if (field === "notes" && notes.length > 500) {
        message = "Keep your notes under 500 characters.";
      } else if (field === "customerName" && !customerName.trim()) {
        message = "Enter the name we should use to contact you.";
      } else if (field === "customerPhone" && !/^03\d{2}-\d{7}$/.test(customerPhone)) {
        message = "Enter a Pakistani mobile number in 03XX-XXXXXXX format.";
      } else if (
        field === "customerEmail" &&
        customerEmail &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)
      ) {
        message = "Enter a valid email address or leave this blank.";
      }

      setErrors((current) => {
        const next = { ...current };
        if (message) next[field] = message;
        else delete next[field];
        return next;
      });
    },
    [productType, otherProductType, customColourNote, extras, personalisationText, notes, customerName, customerPhone, customerEmail]
  );

  const nextStep = () => {
    if (!validateStep(step)) return;
    setErrors({});
    setShowRestoreNotice(false);
    setStep((current) => Math.min(STEPS.length, current + 1));
  };

  const previousStep = () => {
    setErrors({});
    setShowRestoreNotice(false);
    setStep((current) => Math.max(1, current - 1));
  };

  const chooseProductType = (choiceId: string) => {
    const choice = PRODUCT_CHOICES.find((item) => item.id === choiceId);
    if (!choice) return;
    const product = getMatchingProduct(choiceId, catalogProducts);
    setProductType(choice.value);
    setBaseProductId(product?.id ?? "");
    setErrors((current) => {
      const next = { ...current };
      delete next.productType;
      delete next.otherProductType;
      return next;
    });
  };

  const toggleColour = (name: string) => {
    setColours((current) => {
      if (current.includes(name)) return current.filter((colour) => colour !== name);
      if (current.length === 3) {
        setErrors((previous) => ({ ...previous, colours: "Choose up to three colours." }));
        return current;
      }
      setErrors((previous) => {
        const next = { ...previous };
        delete next.colours;
        return next;
      });
      return [...current, name];
    });
  };

  const toggleExtra = (name: string) => {
    setExtras((current) =>
      current.includes(name) ? current.filter((extra) => extra !== name) : [...current, name]
    );
  };

  const uploadFiles = async (files: FileList | File[]) => {
    const incoming = Array.from(files);
    if (referenceImages.length + incoming.length > 3) {
      setErrors((current) => ({ ...current, referenceImages: "Upload no more than three images." }));
      return;
    }
    const accepted: File[] = [];
    let validationMessage = "";
    for (const file of incoming) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        validationMessage = "Use JPG, PNG or WEBP images.";
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        validationMessage = "Each image must be 5MB or smaller.";
        continue;
      }
      accepted.push(file);
    }
    if (validationMessage) {
      setErrors((current) => ({ ...current, referenceImages: validationMessage }));
    } else {
      setErrors((current) => {
        const next = { ...current };
        delete next.referenceImages;
        return next;
      });
    }
    if (!accepted.length) return;
    const pending = accepted.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setReferenceImages((current) => [
      ...current,
      ...pending.map(({ file, preview }) => ({ url: preview, name: file.name, pending: true })),
    ]);

    await Promise.all(
      pending.map(async ({ file, preview }) => {
        try {
          const form = new FormData();
          form.append("file", file);
          form.append("purpose", "custom-reference");
          const response = await fetch("/api/upload", { method: "POST", body: form });
          const data = (await response.json()) as { url?: string; error?: string };
          if (!response.ok || !data.url) {
            throw new Error(data.error || `Could not upload ${file.name}.`);
          }
          setReferenceImages((current) =>
            current.map((image) =>
              image.url === preview ? { url: data.url!, name: file.name } : image
            )
          );
        } catch (error) {
          URL.revokeObjectURL(preview);
          setReferenceImages((current) => current.filter((image) => image.url !== preview));
          setErrors((current) => ({
            ...current,
            referenceImages:
              error instanceof Error ? error.message : "Could not upload this image. Try again.",
          }));
        }
      })
    );
  };

  const removeReferenceImage = (image: ReferenceImage) => {
    if (image.url.startsWith("blob:")) URL.revokeObjectURL(image.url);
    setReferenceImages((current) => current.filter((entry) => entry.url !== image.url));
  };

  const clearDraft = async () => {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
    if (customer) {
      const response = await fetch("/api/custom-requests/draft", { method: "DELETE" });
      if (!response.ok) throw new Error("The request was sent, but your saved account draft could not be cleared.");
    }
  };

  const startOver = async () => {
    skipDraftSave.current = true;
    setStep(1);
    setProductType("");
    setOtherProductType("");
    setBaseProductId("");
    setColours([]);
    setCustomColourNote("");
    setExtras([]);
    setPersonalisationText("");
    setNotes("");
    setReferenceImages((images) => {
      images.forEach((image) => {
        if (image.url.startsWith("blob:")) URL.revokeObjectURL(image.url);
      });
      return [];
    });
    setCustomerName(customer?.name || "");
    setCustomerPhone(formatPakistaniPhone(customer?.phone || ""));
    setCustomerEmail(customer?.email || "");
    setErrors({});
    setShowRestoreNotice(false);
    setSubmitError("");
    try {
      await clearDraft();
      setDraftError("");
    } catch (error) {
      setDraftError(error instanceof Error ? error.message : "Could not clear the saved draft.");
    } finally {
      skipDraftSave.current = false;
    }
  };

  const submitRequest = async () => {
    if (submitLock.current || !validateStep(7) || !selectedProduct || !productType) return;
    submitLock.current = true;
    setIsSubmitting(true);
    setSubmitError("");
    try {
      const response = await fetch("/api/custom-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productType,
          otherProductType,
          baseProductId: selectedProduct.id,
          colours,
          customColourNote,
          extras,
          personalisationText,
          notes,
          referenceImageUrls: referenceImages.map((image) => image.url),
          customerName,
          customerPhone,
          customerEmail,
        }),
      });
      const data = (await response.json()) as {
        request?: { referenceCode: string };
        error?: string;
      };
      if (!response.ok || !data.request) {
        throw new Error(data.error || "We could not send your request. Please try again.");
      }

      setRequestNumber(data.request.referenceCode);
      try {
        await clearDraft();
      } catch (error) {
        console.error("Submitted custom request draft cleanup failed:", error);
        setDraftError(error instanceof Error ? error.message : "Your request was sent, but the saved draft remains.");
      }
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "We could not send your request. Please try again.");
    } finally {
      setIsSubmitting(false);
      submitLock.current = false;
    }
  };

  const progress = (step / STEPS.length) * 100;
  const transition = reduceMotion
    ? { duration: 0.2 }
    : { duration: 0.28, ease: [0.22, 1, 0.36, 1] as const };
  const activeImageCount = referenceImages.length;

  const onWizardKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Enter" || event.shiftKey) return;
    const target = event.target as HTMLElement;
    if (
      target instanceof HTMLTextAreaElement ||
      target instanceof HTMLButtonElement ||
      target instanceof HTMLInputElement && target.type === "file"
    ) return;
    event.preventDefault();
    if (step < 7) nextStep();
    else void submitRequest();
  };

  if (requestNumber) {
    return (
      <main className="min-h-[70vh] bg-[#f7f4ee] px-4 py-10 sm:px-8 sm:py-16">
        <section className="mx-auto max-w-2xl rounded-3xl border border-[#e8dfd1] bg-white p-6 text-center shadow-sm sm:p-10">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-[#1d4b47]/20 bg-[#1d4b47]/10">
            <HiCheckCircle className="h-9 w-9 text-[#1d4b47]" aria-hidden="true" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#654719]">
            Request number: {requestNumber}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-[#1d4b47]">
            Your design is with our studio
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#514b43]">
            Thank you, {customerName}. We will review your choices and contact you to confirm the final details and price before making your piece.
          </p>
          {draftError && <p role="alert" className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-left text-sm text-amber-950">{draftError}</p>}
          <div className="my-7 rounded-2xl border border-[#e8dfd1] bg-[#f7f4ee] p-5 text-left">
            <h2 className="font-serif text-lg font-bold text-[#1d4b47]">What happens next</h2>
            <ol className="mt-4 space-y-3 text-sm text-[#514b43]">
              <li><span className="font-semibold text-[#1d4b47]">1.</span> Our team reviews your design and reference images.</li>
              <li><span className="font-semibold text-[#1d4b47]">2.</span> We contact you to confirm details and the final price.</li>
              <li><span className="font-semibold text-[#1d4b47]">3.</span> Work begins after you approve the confirmed details.</li>
            </ol>
          </div>
          <div className="mb-7 flex flex-wrap justify-center gap-2">
            <span className="rounded-full bg-white px-3 py-1 text-xs text-[#514b43]">{productType === "Other" ? otherProductType : productType}</span>
            {colours.map((colour) => <span key={colour} className="rounded-full bg-white px-3 py-1 text-xs text-[#514b43]">{colour}</span>)}
            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#1d4b47]">{formatPKR(estimatedPrice)} estimated</span>
          </div>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/products" className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#1d4b47] px-6 text-sm font-semibold text-white hover:bg-[#123330] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4b47]">
              Continue Shopping
            </Link>
            <button type="button" onClick={() => { setRequestNumber(""); void startOver(); }} className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#1d4b47] px-6 text-sm font-semibold text-[#1d4b47] hover:bg-[#f6efe4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4b47]">
              Start Another Design
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f4ee] px-4 py-8 pb-28 sm:px-8 sm:py-12 lg:pb-12">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 max-w-3xl">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#654719]">Bespoke Commission Studio</span>
          <h1 className="mt-2 font-serif text-4xl font-bold leading-tight tracking-tight text-[#1d4b47] sm:text-5xl">
            Design a piece that&apos;s only yours.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-[#514b43] sm:text-base">
            Choose a form, colours and details. We will review your idea and confirm the final price before making it.
          </p>
        </header>

        {showRestoreNotice && (
          <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-[#c7b9a5] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-medium text-[#1d4b47]">Continue where you left off?</p>
            <div className="flex gap-2">
              <button type="button" onClick={() => setShowRestoreNotice(false)} className="min-h-11 rounded-xl bg-[#1d4b47] px-4 text-sm font-semibold text-white hover:bg-[#123330]">Continue design</button>
              <button type="button" onClick={() => void startOver()} className="min-h-11 rounded-xl border border-[#c7b9a5] px-4 text-sm font-semibold text-[#1d4b47] hover:bg-[#f6efe4]">Start over</button>
            </div>
          </div>
        )}
        {draftError && <p role="status" className="mb-4 rounded-xl border border-[#c7b9a5] bg-white p-3 text-sm text-[#514b43]">{draftError}</p>}

        <nav aria-label="Custom design progress" className="mb-6 rounded-2xl border border-[#e8dfd1] bg-white p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-[#1d4b47]">Step {step} of 7</p>
            <p className="text-sm font-medium text-[#514b43]">{STEPS[step - 1]}</p>
          </div>
          <div
            className="mb-4 h-2 overflow-hidden rounded-full bg-[#eee4d4]"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={7}
            aria-valuenow={step}
            aria-label={`Step ${step} of 7`}
          >
            <div className="h-full rounded-full bg-[#1d4b47]" style={{ width: `${progress}%` }} />
          </div>
          <ol className="grid grid-cols-4 gap-1 sm:grid-cols-7">
            {STEPS.map((name, index) => (
              <li key={name}>
                <button
                  type="button"
                  aria-current={step === index + 1 ? "step" : undefined}
                  onClick={() => {
                    if (index + 1 < step) {
                      setStep(index + 1);
                      setErrors({});
                    } else if (index + 1 === step + 1) {
                      nextStep();
                    }
                  }}
                  className={`min-h-10 w-full rounded-lg px-1 text-[10px] font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4b47] sm:text-xs ${
                    step === index + 1 ? "bg-[#1d4b47] text-white" : step > index + 1 ? "text-[#1d4b47] hover:bg-[#f6efe4]" : "text-[#645d53]"
                  }`}
                >
                  {name}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.65fr)]">
          <section className="min-h-[540px] rounded-3xl border border-[#e8dfd1] bg-white p-5 shadow-sm sm:p-8" onKeyDown={onWizardKeyDown}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={transition}
              >
                {step === 1 && (
                  <div>
                    <StepHeading title="What would you like to customize?" description="Choose one kind of piece to begin. Product imagery and starting estimates come from our current collection." />
                    <div id="productType" tabIndex={-1} className="grid grid-cols-2 gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Piece type" aria-invalid={Boolean(errors.productType)} aria-describedby={errors.productType ? "productType-error" : undefined} onKeyDown={(event) => moveOptionFocus(event, (index) => chooseProductType(PRODUCT_CHOICES[index].id))}>
                      {PRODUCT_CHOICES.map((choice, index) => {
                        const product = findProductMatch(choice.id, catalogProducts);
                        const active = productType === choice.value;
                        return (
                          <button
                            key={choice.id}
                            type="button"
                            data-option-index={index}
                            role="radio"
                            aria-checked={active}
                            aria-label={`${choice.label}${product ? `, from ${formatPKR(product.price)}` : ""}`}
                            onClick={() => chooseProductType(choice.id)}
                            className={`min-h-40 overflow-hidden rounded-2xl border text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4b47] active:scale-[0.99] ${
                              active ? "border-[#1d4b47] ring-2 ring-[#1d4b47] ring-offset-2" : "border-[#e8dfd1] hover:border-[#1d4b47]"
                            }`}
                          >
                            <div className="relative aspect-[4/3] bg-[#f6efe4]">
                              {product ? (
                                <ResinImage src={product.primaryImage} alt={product.name} sizes="(max-width: 640px) 50vw, 260px" className="object-cover" />
                              ) : (
                                <div aria-hidden="true" className={`absolute inset-5 rounded-[42%] border-2 ${active ? "border-[#1d4b47] bg-[#dfbf83]/30" : "border-[#c98f86]/60 bg-white/70"}`} />
                              )}
                              {active && <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#1d4b47] text-white"><HiCheck aria-hidden="true" /></span>}
                            </div>
                            <div className="p-3">
                              <span className="block text-sm font-semibold text-[#1d4b47]">{choice.label}</span>
                              <span className="mt-1 block text-xs text-[#514b43]">{product ? `From ${formatPKR(product.price)}` : "Describe your idea"}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    {errors.productType && <FieldError id="productType-error" message={errors.productType} />}
                    {productType === "Other" && (
                      <Field label="What would you like us to make?" hint="A short description helps us suggest a suitable design." error={errors.otherProductType} errorId="otherProductType-error">
                        <input id="otherProductType" value={otherProductType} maxLength={100} onBlur={() => validateField("otherProductType")} onChange={(event) => setOtherProductType(event.target.value)} aria-invalid={Boolean(errors.otherProductType)} aria-describedby={`otherProductType-hint${errors.otherProductType ? " otherProductType-error" : ""}`} className={INPUT_CLASS} />
                      </Field>
                    )}
                  </div>
                )}

                {step === 2 && (
                  <div>
                    <StepHeading title="Which colours feel right?" description={`Select up to three colour swatches. A third colour adds ${formatPKR(CUSTOM_STUDIO_PRICING.thirdColour)} to the estimate.`} />
                    <div id="colours" tabIndex={-1} className="grid grid-cols-2 gap-3 sm:grid-cols-4" role="group" aria-label="Choose up to three colours" aria-describedby={errors.colours ? "colours-error" : undefined} onKeyDown={(event) => moveOptionFocus(event, (index) => toggleColour(COLOURS[index].name))}>
                      {COLOURS.map((colour, index) => {
                        const selected = colours.includes(colour.name);
                        return (
                          <motion.button key={colour.name} type="button" role="checkbox" data-option-index={index} aria-checked={selected} aria-invalid={Boolean(errors.colours)} aria-describedby={errors.colours ? "colours-error" : undefined} onClick={() => toggleColour(colour.name)} whileTap={reduceMotion ? undefined : { scale: 0.98 }} className={`resin-ripple flex min-h-14 items-center gap-3 rounded-xl border px-3 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4b47] active:scale-[0.98] ${selected ? "border-[#1d4b47] bg-[#f6efe4] text-[#1d4b47] ring-1 ring-[#1d4b47]" : "border-[#e8dfd1] text-[#232220] hover:border-[#1d4b47]"}`}>
                            <span className="relative h-8 w-8 rounded-full border border-black/20" style={{ backgroundColor: colour.hex }}>
                              <AnimatePresence>
                                {selected && <motion.span initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ duration: 0.24 }} className="absolute inset-0 grid place-items-center"><HiCheck className="h-4 w-4 text-[#123330]" aria-hidden="true" /></motion.span>}
                              </AnimatePresence>
                            </span>
                            {colour.name}
                          </motion.button>
                        );
                      })}
                    </div>
                    {errors.colours && <FieldError id="colours-error" message={errors.colours} />}
                    <Field label="Custom colour (optional)" hint="Describe a blend or shade not shown above." error={errors.customColourNote} errorId="customColourNote-error">
                      <div>
                        <input id="customColourNote" type="text" maxLength={100} value={customColourNote} placeholder="e.g. dusty rose with a little beige" onBlur={() => validateField("customColourNote")} onChange={(event) => { setCustomColourNote(event.target.value); if (event.target.value.trim()) setErrors((current) => { const next = { ...current }; delete next.colours; return next; }); }} aria-invalid={Boolean(errors.customColourNote)} aria-describedby={`customColourNote-hint customColourNote-count${errors.customColourNote ? " customColourNote-error" : ""}`} className={INPUT_CLASS} />
                        <p id="customColourNote-count" className="mt-1 text-right text-xs text-[#514b43]">{customColourNote.length}/100</p>
                      </div>
                    </Field>
                  </div>
                )}

                {step === 3 && (
                  <div>
                    <StepHeading title="Would you like any extras?" description={`Choose as many details as you like. Each selected extra adds ${formatPKR(CUSTOM_STUDIO_PRICING.perExtra)} to your estimate.`} />
                    <div className="grid gap-3 sm:grid-cols-2">
                      {EXTRAS.map((extra) => {
                        const selected = extras.includes(extra.name);
                        return (
                          <motion.button key={extra.name} type="button" aria-pressed={selected} onClick={() => toggleExtra(extra.name)} whileTap={reduceMotion ? undefined : { scale: 0.985 }} className={`resin-ripple flex min-h-[76px] items-center justify-between gap-3 rounded-xl border p-4 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4b47] active:scale-[0.99] ${selected ? "border-[#1d4b47] bg-[#f6efe4]" : "border-[#e8dfd1] hover:border-[#1d4b47]"}`}>
                            <span>
                              <span className="block text-sm font-semibold text-[#1d4b47]">{extra.name}</span>
                              <span className="mt-1 block text-xs leading-5 text-[#514b43]">{extra.detail}</span>
                            </span>
                            <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${selected ? "border-[#1d4b47] bg-[#1d4b47] text-white" : "border-[#b8aa96] text-transparent"}`}>
                              <AnimatePresence>
                                {selected && <motion.span initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ duration: 0.22 }}><HiCheck aria-hidden="true" /></motion.span>}
                              </AnimatePresence>
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {step === 4 && (
                  <div>
                    <StepHeading title="What should we personalize?" description="Add a name, initials, date, quote or short message. Your seller will confirm the details before making." />
                    <Field label="Personalisation text" hint="Up to 40 characters. Required when you choose a name, initials or photo extra." error={errors.personalisationText} errorId="personalisationText-error">
                      <div>
                        <input id="personalisationText" type="text" maxLength={40} required={extras.some((extra) => ["Name", "Initials", "Photo"].includes(extra))} value={personalisationText} placeholder="e.g. Izmah, 2026" onBlur={() => validateField("personalisationText")} onChange={(event) => setPersonalisationText(event.target.value)} aria-invalid={Boolean(errors.personalisationText)} aria-describedby={`personalisationText-hint personalisationText-count${errors.personalisationText ? " personalisationText-error" : ""}`} className={INPUT_CLASS} />
                        <p id="personalisationText-count" className="mt-1 text-right text-xs text-[#514b43]">{personalisationText.length}/40</p>
                      </div>
                    </Field>
                  </div>
                )}

                {step === 5 && (
                  <div>
                    <StepHeading title="Anything else we should know?" description="Share a preference, occasion or small detail that will help us understand your idea." />
                    <Field label="Extra notes" hint="Your seller will check these notes with you before production." error={errors.notes} errorId="notes-error">
                      <div>
                        <textarea id="notes" rows={6} maxLength={500} value={notes} placeholder="Tell us anything else you'd like us to know about your design..." onBlur={() => validateField("notes")} onChange={(event) => setNotes(event.target.value)} aria-invalid={Boolean(errors.notes)} aria-describedby={`notes-hint notes-count${errors.notes ? " notes-error" : ""}`} className={`${INPUT_CLASS} resize-y`} />
                        <p id="notes-count" className="mt-1 text-right text-xs text-[#514b43]">{notes.length}/500</p>
                      </div>
                    </Field>
                  </div>
                )}

                {step === 6 && (
                  <div>
                    <StepHeading title="Add reference images" description="Optional. Upload up to three JPG, PNG or WEBP images, each no larger than 5MB." />
                    <div
                      id="referenceImages"
                      tabIndex={-1}
                      role="group"
                      aria-label="Reference image uploads"
                      aria-describedby={errors.referenceImages ? "referenceImages-error" : undefined}
                      onDragOver={(event) => { event.preventDefault(); setDraggingFiles(true); }}
                      onDragLeave={() => setDraggingFiles(false)}
                      onDrop={(event) => { event.preventDefault(); setDraggingFiles(false); void uploadFiles(event.dataTransfer.files); }}
                      className={`rounded-2xl border-2 border-dashed p-6 text-center transition-colors sm:p-8 ${draggingFiles ? "border-[#1d4b47] bg-[#1d4b47]/5" : "border-[#c7b9a5] bg-[#fdfaf6]"}`}
                    >
                      <label htmlFor="reference-images" className="block text-sm font-semibold text-[#1d4b47]">Drop images here or choose files</label>
                      <p id="reference-images-hint" className="mt-2 text-xs text-[#514b43]">JPG, PNG or WEBP · up to 5MB per image</p>
                      <input ref={fileInputRef} id="reference-images" type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={activeImageCount >= 3} onChange={(event) => { if (event.target.files) void uploadFiles(event.target.files); event.currentTarget.value = ""; }} aria-invalid={Boolean(errors.referenceImages)} aria-describedby={`reference-images-hint${errors.referenceImages ? " referenceImages-error" : ""}`} className="sr-only" />
                      <button type="button" disabled={activeImageCount >= 3} onClick={() => fileInputRef.current?.click()} className="mt-4 min-h-11 rounded-xl bg-[#1d4b47] px-5 text-sm font-semibold text-white hover:bg-[#123330] disabled:cursor-not-allowed disabled:opacity-50">Choose images</button>
                    </div>
                    {errors.referenceImages && <FieldError id="referenceImages-error" message={errors.referenceImages} />}
                    {referenceImages.length > 0 && (
                      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {referenceImages.map((image) => (
                          <li key={image.url} className="overflow-hidden rounded-xl border border-[#e8dfd1]">
                            <div className="relative aspect-square bg-[#f6efe4]">
                              <ResinImage src={image.url} alt={image.name} sizes="(max-width: 640px) 50vw, 220px" className="object-cover" unoptimized={image.url.startsWith("blob:")} />
                            </div>
                            <div className="flex items-center justify-between gap-2 p-2">
                              <span className="min-w-0 truncate text-xs text-[#514b43]">{image.pending ? "Uploading..." : image.name}</span>
                              <button type="button" onClick={() => removeReferenceImage(image)} aria-label={`Remove ${image.name}`} className="min-h-11 min-w-11 rounded-lg text-xs font-semibold text-[#8c5249] hover:bg-[#f7ebe8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4b47]">Remove</button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                {step === 7 && (
                  <div>
                    <StepHeading title="Review your design" description="Check the choices below and add the best way for our studio to reach you." />
                    <div className="space-y-2">
                      <ReviewRow title="Piece" value={productType === "Other" ? otherProductType : productType} onEdit={() => { setStep(1); setErrors({}); }} />
                      <ReviewRow title="Colours" value={[...colours, customColourNote ? `Custom: ${customColourNote}` : ""].filter(Boolean).join(", ") || "Not selected"} onEdit={() => { setStep(2); setErrors({}); }} />
                      <ReviewRow title="Extras" value={extras.join(", ") || "None"} onEdit={() => { setStep(3); setErrors({}); }} />
                      <ReviewRow title="Personalisation" value={personalisationText || "None"} onEdit={() => { setStep(4); setErrors({}); }} />
                      <ReviewRow title="Notes" value={notes || "None"} onEdit={() => { setStep(5); setErrors({}); }} />
                      <ReviewRow title="Reference images" value={`${referenceImages.length} attached`} onEdit={() => { setStep(6); setErrors({}); }} />
                    </div>
                    <div className="mt-6 grid gap-4 border-t border-[#eee6d9] pt-5 sm:grid-cols-2">
                      <Field label="Your name" hint="The name we should use when we contact you." error={errors.customerName} errorId="customerName-error">
                        <input id="customerName" type="text" autoComplete="name" required value={customerName} onBlur={() => validateField("customerName")} onChange={(event) => setCustomerName(event.target.value)} aria-invalid={Boolean(errors.customerName)} aria-describedby={`customerName-hint${errors.customerName ? " customerName-error" : ""}`} className={INPUT_CLASS} />
                      </Field>
                      <Field label="Mobile number" hint="Pakistani mobile, for example 0300-1234567." error={errors.customerPhone} errorId="customerPhone-error">
                        <input id="customerPhone" type="tel" inputMode="tel" autoComplete="tel" pattern="03[0-9]{2}-[0-9]{7}" maxLength={12} required value={customerPhone} placeholder="03XX-XXXXXXX" onBlur={() => validateField("customerPhone")} onChange={(event) => setCustomerPhone(formatPakistaniPhone(event.target.value))} aria-invalid={Boolean(errors.customerPhone)} aria-describedby={`customerPhone-hint${errors.customerPhone ? " customerPhone-error" : ""}`} className={INPUT_CLASS} />
                      </Field>
                      <div className="sm:col-span-2">
                        <Field label="Email (optional)" hint="Add an email address if you would also like us to contact you there." error={errors.customerEmail} errorId="customerEmail-error">
                          <input id="customerEmail" type="email" inputMode="email" autoComplete="email" value={customerEmail} onBlur={() => validateField("customerEmail")} onChange={(event) => setCustomerEmail(event.target.value)} aria-invalid={Boolean(errors.customerEmail)} aria-describedby={`customerEmail-hint${errors.customerEmail ? " customerEmail-error" : ""}`} className={INPUT_CLASS} />
                        </Field>
                      </div>
                    </div>
                    <p className="mt-5 text-xs leading-5 text-[#514b43]">No payment is taken now. Our team confirms your design and final price before making it.</p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {submitError && (
              <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                <p>{submitError}</p>
                <button type="button" onClick={() => void submitRequest()} disabled={isSubmitting} className="mt-2 min-h-11 rounded-lg px-3 font-semibold text-red-900 underline disabled:opacity-50">Retry</button>
              </div>
            )}

            <div className="mt-8 flex items-center justify-between gap-3 border-t border-[#eee6d9] pt-5">
              <button type="button" onClick={previousStep} disabled={step === 1 || isSubmitting} className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#c7b9a5] px-5 text-sm font-semibold text-[#1d4b47] hover:bg-[#f6efe4] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4b47]">
                <HiArrowLeft aria-hidden="true" /> Back
              </button>
              {step < 7 ? (
                <button type="button" onClick={nextStep} className="resin-primary resin-ripple inline-flex min-h-12 items-center gap-2 rounded-full bg-[#1d4b47] px-6 text-sm font-bold text-white hover:bg-[#123330] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4b47]">
                  Next <HiArrowRight aria-hidden="true" />
                </button>
              ) : (
                <button type="button" onClick={() => void submitRequest()} disabled={isSubmitting} className="resin-primary resin-ripple inline-flex min-h-12 items-center gap-2 rounded-full bg-[#1d4b47] px-5 text-sm font-bold text-white hover:bg-[#123330] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4b47] sm:px-6">
                  {isSubmitting ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" /> Sending...</> : <>Submit Custom Request <HiArrowRight aria-hidden="true" /></>}
                </button>
              )}
            </div>
          </section>

          <aside className="hidden lg:block">
            <SummaryCard
              productName={productType === "Other" ? otherProductType : selectedChoice?.label || "Choose a piece"}
              colours={colours}
              customColourNote={customColourNote}
              extras={extras}
              personalisationText={personalisationText}
              estimatedPrice={estimatedPrice}
            />
          </aside>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#d8cbb8] bg-[#fdfaf6]/95 px-4 pb-[max(env(safe-area-inset-bottom),0.75rem)] pt-3 backdrop-blur-lg lg:hidden">
        <button type="button" aria-expanded={mobileSummaryOpen} onClick={() => setMobileSummaryOpen((open) => !open)} className="flex min-h-12 w-full items-center justify-between gap-3 text-left">
          <span>
            <span className="block text-xs font-medium text-[#514b43]">{mobileSummaryOpen ? "Hide design summary" : "Estimated price"}</span>
            <span className="block font-serif text-lg font-bold text-[#1d4b47]">{estimatedPrice ? <AnimatedPrice amount={estimatedPrice} /> : "Choose a piece"}</span>
          </span>
          <span aria-hidden="true" className="text-sm font-semibold text-[#1d4b47]">{mobileSummaryOpen ? "Close" : "View summary"}</span>
        </button>
        <AnimatePresence initial={false}>
          {mobileSummaryOpen && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={transition} className="max-h-[45vh] overflow-y-auto pb-2">
              <SummaryCard productName={productType === "Other" ? otherProductType : selectedChoice?.label || "Choose a piece"} colours={colours} customColourNote={customColourNote} extras={extras} personalisationText={personalisationText} estimatedPrice={estimatedPrice} compact />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function StepHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="mb-6">
      <h2 className="font-serif text-2xl font-bold text-[#1d4b47] sm:text-3xl">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-[#514b43]">{description}</p>
    </div>
  );
}

function Field({
  label,
  hint,
  error,
  errorId,
  children,
}: {
  label: string;
  hint: string;
  error?: string;
  errorId: string;
  children: React.ReactNode;
}) {
  const input = React.isValidElement<{ id?: string }>(children) ? children : null;
  const id = input?.props.id;
  return (
    <div className="mt-5">
      {id && <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-[#1d4b47]">{label}</label>}
      {!id && <p className="mb-1.5 text-sm font-semibold text-[#1d4b47]">{label}</p>}
      <p id={id ? `${id}-hint` : undefined} className="mb-2 text-xs leading-5 text-[#514b43]">{hint}</p>
      {children}
      {error && <FieldError id={errorId} message={error} />}
    </div>
  );
}

function FieldError({ id, message }: { id: string; message: string }) {
  return <p id={id} role="alert" className="mt-2 text-sm font-medium text-[#8c3026]">{message}</p>;
}

function ReviewRow({ title, value, onEdit }: { title: string; value: string; onEdit: () => void }) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-xl bg-[#f7f4ee] p-3">
      <div className="min-w-0">
        <p className="text-xs font-semibold text-[#1d4b47]">{title}</p>
        <p className="mt-1 break-words text-sm text-[#514b43]">{value}</p>
      </div>
      <button type="button" onClick={onEdit} className="min-h-11 shrink-0 rounded-lg px-3 text-xs font-semibold text-[#1d4b47] underline hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4b47]">Edit</button>
    </div>
  );
}

function SummaryCard({
  productName,
  colours,
  customColourNote,
  extras,
  personalisationText,
  estimatedPrice,
  compact = false,
}: {
  productName: string;
  colours: string[];
  customColourNote: string;
  extras: string[];
  personalisationText: string;
  estimatedPrice: number;
  compact?: boolean;
}) {
  return (
    <section className={`rounded-3xl border border-[#e8dfd1] bg-white ${compact ? "p-4" : "sticky top-28 p-6 shadow-sm"}`} aria-label="Your design summary">
      <h2 className="font-serif text-xl font-bold text-[#1d4b47]">Your design</h2>
      <ResinSwirlPreview colours={colours} customColourNote={customColourNote} />
      <dl className="mt-4 space-y-3 text-sm">
        <SummaryLine label="Piece" value={productName} />
        <SummaryLine label="Colours" value={[...colours, customColourNote ? `Custom: ${customColourNote}` : ""].filter(Boolean).join(", ") || "Not chosen yet"} />
        <SummaryLine label="Extras" value={extras.join(", ") || "None"} />
        <SummaryLine label="Personalisation" value={personalisationText || "None"} />
      </dl>
      <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#eee6d9] pt-4">
        <span className="text-sm font-medium text-[#514b43]">Estimated price</span>
        {estimatedPrice ? <AnimatedPrice amount={estimatedPrice} className="font-serif text-xl font-bold text-[#1d4b47]" /> : <span className="font-serif text-xl font-bold text-[#1d4b47]">To be estimated</span>}
      </div>
      <p className="mt-3 text-xs leading-5 text-[#514b43]">Final price is confirmed after we review your design.</p>
      {!compact && (
        <p className="mt-4 border-t border-[#eee6d9] pt-4 text-xs leading-5 text-[#514b43]">
          Estimate includes {formatPKR(CUSTOM_STUDIO_PRICING.thirdColour)} for a third colour, {formatPKR(CUSTOM_STUDIO_PRICING.perExtra)} per extra and {formatPKR(CUSTOM_STUDIO_PRICING.personalisation)} for personalisation.
        </p>
      )}
    </section>
  );
}

function ResinSwirlPreview({
  colours,
  customColourNote,
}: {
  colours: string[];
  customColourNote: string;
}) {
  const selectedColours = colours
    .map((name) => COLOURS.find((colour) => colour.name === name))
    .filter((colour): colour is (typeof COLOURS)[number] => colour !== undefined);
  if (customColourNote) {
    selectedColours.push({ name: "Custom colour", hex: "#c98f86" });
  }
  const description = selectedColours.length
    ? `Live resin preview in ${selectedColours.map((colour) => colour.name).join(", ")}`
    : "Live resin preview, select colours to update";

  return (
    <div className="resin-swirl-preview mt-4" role="img" aria-label={description}>
      {selectedColours.length === 0 ? (
        <span className="resin-swirl-preview__blob left-[28%] top-[-7%] bg-[#1d4b47]/60" />
      ) : (
        selectedColours.map((colour, index) => (
          <motion.span
            key={colour.name}
            className="resin-swirl-preview__blob"
            style={{ backgroundColor: colour.hex, left: `${8 + index * 21}%`, top: "-7%" }}
            initial={{ opacity: 0, scale: 0.72 }}
            animate={{ opacity: 0.78, scale: 1, x: index % 2 ? 5 : -5 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          />
        ))
      )}
      <span className="resin-swirl-preview__highlight" />
    </div>
  );
}

function SummaryLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-2">
      <dt className="font-semibold text-[#1d4b47]">{label}</dt>
      <dd className="break-words text-right text-[#514b43]">{value}</dd>
    </div>
  );
}
