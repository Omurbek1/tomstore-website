import Shop from "./shop.model";
import Review from "./Review.model";

export type ProductVariant = {
  id: string;
  title: string;
  cpu: string;
  ram: number;
  storage: string;
  color: string;
  price: number;
  oldPrice?: number;
  warehouse?: string;
  inStock: boolean;
  description?: string | null;
  attributes?: Array<{ name: string; value: string }>;
  images: string[];
};

/** Характеристики из CRM: коды значений, подписи — на сайте. */
export type ProductSpecs = Partial<
  Record<
    "kind" | "cpu" | "ram" | "ssd" | "gpu" | "screen" | "print" | "color" | "wifi" | "ciss",
    string
  >
>;

export type ProductPhoto = { thumb: string; medium: string; large: string };

interface Product {
  /** За товар начисляют бонусы (отметка в CRM). */
  earnsBonus?: boolean;
  specs?: ProductSpecs;
  photos?: ProductPhoto[];
  /** Товар снят по кругу — на странице товара его можно покрутить. */
  hasSpin?: boolean;
  /** Кадры съёмки по кругу, по порядку (только на странице товара). */
  spinPhotos?: string[];
  /** Адрес 3D-модели от ИИ (только на странице товара). */
  model3d?: string | null;
  /** Принтер ↔ расходники к нему. */
  compatibleProducts?: Product[];
  unit?: any;
  slug: string;
  name?: string;
  description?: string;
  price: number;
  title: string;
  rating: number;
  reviewCount?: number;
  discount: number;
  thumbnail: string;
  imageSizes?: {
    thumb?: string;
    medium?: string;
    large?: string;
    original?: string;
  };
  id: string;
  shop?: Shop;
  brand?: string;
  size?: string[];
  status?: string;
  colors?: string[];
  images?: string[];
  categories: any[];
  reviews?: Review[];
  published?: boolean;
  oldPrice?: number | null;
  shortDescription?: string;
  fullDescription?: string;
  availabilityLabel?: string;
  isInStock?: boolean;
  /** Остаток из CRM. undefined — не знаем (например, избранное). */
  quantity?: number;
  labels?: string[];
  attributes?: Array<{ name: string; value: string }>;
  /** «В комплекте»: входит в цену товара. */
  kit?: Array<{ name: string; quantity: number }>;
  /** Цена без комплекта; null — отдельной цены нет. */
  priceWithoutKit?: number | null;
  variants?: ProductVariant[];
  videoUrl?: string | null;
  /** Филиал, по которому посчитаны price/oldPrice (null — базовая/по умолчанию). */
  priceBranchId?: string | null;
  /** Цены и наличие по магазинам (только на странице товара). */
  branchPrices?: Array<{
    branchId: string;
    branchName: string;
    price: number;
    oldPrice?: number | null;
    inStock?: boolean;
    /** Цены видов в этом магазине: вид → цена (у товара с видами). */
    variantPrices?: Record<string, { price: number; oldPrice: number | null }>;
  }>;
  /** false — в выбранном магазине товара нет, цена — магазина priceBranchId. */
  soldInBranch?: boolean;
  priceRange?: { low: number; high: number } | null;
}

export default Product;
