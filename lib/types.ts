export type StockStatus = "In Stock" | "Made to Order" | "Sold Out";

export type CategorySlug = string;
export type CategoryFilter = "all" | string;

export interface SubcategoryItem {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  sortOrder: number;
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  hidden: boolean;
  coverImage?: string | null;
  subcategories: SubcategoryItem[];
  productCount?: number;
}

export interface ProductReview {
  id: string;
  author: string;
  location: string;
  rating: number;
  date: string;
  comment: string;
  verifiedPurchase: boolean;
  avatar?: string;
  photos?: string[];
}

export interface ProductSpecs {
  shape: string;
  dimensions: string;
  weight: string;
  finish: string;
  heatResistance: string;
  cureTime: string;
}

export interface ProductImage {
  id: string;
  src: string;
  alt: string;
  sortOrder?: number;
  isMain?: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  price: number;
  originalPrice?: number;
  category: CategorySlug;
  categoryId?: string;
  categoryName?: string;
  subcategory: string;
  subcategoryId?: string | null;
  tags: string[];
  rating: number;
  reviewsCount: number;
  description: string;
  artisanStory: string;
  careInstructions: string[];
  stockStatus: StockStatus;
  stockQuantity?: number;
  leadTime: string;
  primaryImage: string;
  galleryImages: string[];
  images: ProductImage[];
  colorHex: string;
  colorName: string;
  availableColors?: string[];
  occasion: string;
  isBestseller?: boolean;
  isNewArrival?: boolean;
  isFeatured?: boolean;
  isCustomizable?: boolean;
  isPublished?: boolean;
  specs: ProductSpecs;
  reviews: ProductReview[];
  sizeOptions?: { name: string; dimension: string; priceDelta: number }[];
}

export interface CartItem {
  cartId: string;
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
  isCustomOrder?: boolean;
  customDetails?: {
    shape: string;
    baseColor: string;
    inclusions: string[];
    monogram?: string;
    fontFamily?: string;
    foilColor?: string;
    selectedColor?: string;
    notes?: string;
    referenceImageUrl?: string;
  };
}

export interface PromoCode {
  code: string;
  discountPercent: number;
  minSpend: number;
  description: string;
  isActive?: boolean;
}

export interface ShippingOption {
  id: string;
  city: string;
  fee: number;
  estimatedDays: string;
  sortOrder?: number;
  isActive?: boolean;
}

export type PaymentMethod = "COD" | "Easypaisa" | "JazzCash" | "Bank Transfer";
export type PaymentStatus = "unpaid" | "awaiting_verification" | "paid";
export type OrderStatus =
  | "New"
  | "Awaiting payment verification"
  | "Paid"
  | "In production"
  | "Shipped"
  | "Delivered"
  | "Cancelled";

export interface OrderItemDTO {
  id: string;
  productId?: string | null;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  selectedSize?: string | null;
  selectedColor?: string | null;
  isCustomOrder: boolean;
  customDetails?: CartItem["customDetails"];
}

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string | null;
  customerName: string;
  customerEmail?: string | null;
  customerPhone: string;
  shippingCityId: string;
  shippingCityName: string;
  shippingAddress: string;
  shippingFee: number;
  subtotal: number;
  discountAmount: number;
  promoCode?: string | null;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  senderAccountName?: string | null;
  senderAccountNumber?: string | null;
  transactionId?: string | null;
  paymentProofUrl?: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItemDTO[];
}

export interface StoreSettingsDTO {
  id: string;
  storeName: string;
  contactPhone: string;
  contactEmail: string;
  whatsappNumber: string;
  easypaisaTitle: string;
  easypaisaNumber: string;
  jazzcashTitle: string;
  jazzcashNumber: string;
  bankName: string;
  bankAccountTitle: string;
  bankAccountNumber: string;
  bankIban: string;
  bankBranch: string;
  freeShippingThreshold: number;
}

export type CustomRequestStatus =
  | "New"
  | "Quoted"
  | "Accepted"
  | "In production"
  | "Completed";

export interface CustomRequestDTO {
  id: string;
  referenceCode: string;
  userId?: string | null;
  customerName?: string | null;
  customerPhone?: string | null;
  customerEmail?: string | null;
  productType: string;
  colours: string[];
  customColourNote?: string | null;
  extras: string[];
  personalisationText?: string | null;
  notes?: string | null;
  referenceImageUrl?: string | null;
  referenceImageUrls?: string[];
  estimatedPrice: number;
  status: CustomRequestStatus;
  createdAt: string;
}

export interface MediaAssetDTO {
  id: string;
  url: string;
  filename: string;
  folder: string;
  sizeBytes: number;
  mimeType: string;
  usedBy: { id: string; name: string }[];
  createdAt: string;
}

export type SortOption = "popular" | "price-asc" | "price-desc" | "newest";
export type BadgeFilter = "new" | "bestseller";
export type AvailabilityFilter = "ready-made" | "customizable";

export interface FilterState {
  searchQuery: string;
  category: CategoryFilter;
  minPrice: number;
  maxPrice: number;
  selectedColors: string[];
  selectedBadges: BadgeFilter[];
  selectedAvailability: AvailabilityFilter[];
  selectedOccasion: string | null;
  sortBy: SortOption;
}
