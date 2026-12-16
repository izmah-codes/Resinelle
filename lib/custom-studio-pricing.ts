export const CUSTOM_STUDIO_PRICING = {
  thirdColour: 300,
  perExtra: 400,
  personalisation: 500,
  minimum: 500,
  maximum: 50000,
} as const;

export function estimateCustomStudioPrice({
  basePrice,
  colourCount,
  extraCount,
  hasPersonalisation,
}: {
  basePrice: number;
  colourCount: number;
  extraCount: number;
  hasPersonalisation: boolean;
}) {
  const estimate =
    basePrice +
    (colourCount > 2 ? CUSTOM_STUDIO_PRICING.thirdColour : 0) +
    extraCount * CUSTOM_STUDIO_PRICING.perExtra +
    (hasPersonalisation ? CUSTOM_STUDIO_PRICING.personalisation : 0);

  return Math.min(
    CUSTOM_STUDIO_PRICING.maximum,
    Math.max(CUSTOM_STUDIO_PRICING.minimum, Math.round(estimate))
  );
}
