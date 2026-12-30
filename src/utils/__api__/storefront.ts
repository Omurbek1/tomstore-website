import { modelSrc } from "@component/model3d/modelName";
import { cache } from "react";
import { QueryClient, queryOptions, infiniteQueryOptions } from "@tanstack/react-query";

const safeDecode = (v: string) => { try { return decodeURIComponent(v); } catch { return v; } };
import Brand from "@models/Brand.model";
import Category from "@models/category.model";
import Product, { ProductPhoto, ProductSpecs, ProductVariant } from "@models/product.model";
import { Meta } from "interfaces";
import { SITE_HOST } from "@lib/siteUrl";

type StorefrontAvailability = {
  status: string;
  label: string;
  isInStock: boolean;
  quantity: number;
  incomingQty: number;
  incomingEta?: string | null;
};

type StorefrontProductCard = {
  id: string;
  slug: string;
  sku?: string;
  name: string;
  shortDescription?: string;
  price: number;
  oldPrice?: number | null;
  availability: StorefrontAvailability;
  quantity: number;
  brand?: string;
  category?: string;
  labels?: Array<"hit" | "new" | "sale">;
  isFeatured?: boolean;
  isOnSale?: boolean;
  isNew?: boolean;
  mainImage?: string;
  gallery?: string[];
  imageSizes?: {
    thumb?: string;
    medium?: string;
    large?: string;
    original?: string;
  };
  updatedAt?: string;
  createdAt?: string;
  /** Филиал, по которому посчитаны price/oldPrice (при ?branch=). */
  priceBranchId?: string | null;
  specs?: ProductSpecs;
  /** За товар начисляют бонусы (флаг «Кэшбэк» в карточке CRM). */
  earnsBonus?: boolean;
  /** Товар снят по кругу: кадры — в карточке (spinPhotos). */
  hasSpin?: boolean;
  /** «В комплекте»: входит в цену товара. */
  kit?: Array<{ name: string; quantity: number }>;
  /** Цена того же товара без комплекта; null — отдельной цены нет. */
  priceWithoutKit?: number | null;
};

export type StorefrontBranch = {
  id: string;
  /** Код филиала для ?branch= (QR на ценнике); null — не задан. */
  code?: string | null;
  name: string;
  address?: string | null;
  phone?: string | null;
  /** WhatsApp магазина, только цифры; null — своего номера нет. */
  whatsappPhone?: string | null;
  isDefault?: boolean;
};

export type StorefrontBranchPrice = {
  branchId: string;
  branchName: string;
  price: number;
  oldPrice?: number | null;
  inStock?: boolean;
  /** Цены видов в этом магазине (только у товара с видами): вид → цена. */
  variantPrices?: Record<string, { price: number; oldPrice: number | null }>;
};

export type StorefrontPriceRange = { low: number; high: number };

type StorefrontProductDetails = StorefrontProductCard & {
  /** false — в выбранном магазине товара нет (прежний бэкенд не отдаёт). */
  soldInBranch?: boolean;
  fullDescription?: string;
  attributes?: Array<{ name: string; value: string }>;
  variants?: StorefrontProductVariant[];
  relatedProducts?: StorefrontProductCard[];
  recommendedProducts?: StorefrontProductCard[];
  videoUrl?: string | null;
  branchPrices?: StorefrontBranchPrice[];
  priceRange?: StorefrontPriceRange | null;
  photos?: ProductPhoto[];
  spinPhotos?: string[];
  /** 3D-модель от ИИ (.glb), одобренная сотрудником. */
  model3dUrl?: string | null;
  compatibleProducts?: StorefrontProductCard[];
};

type StorefrontProductVariant = {
  id: string;
  label?: string;
  title?: string;
  name?: string;
  cpu?: string;
  ram?: number | string;
  storage?: string;
  color?: string;
  price?: number | string;
  oldPrice?: number | string | null;
  warehouse?: string | null;
  inStock?: boolean;
  stockQty?: number;
  sku?: string | null;
  description?: string | null;
  attributes?: Array<{ name: string; value: string }>;
  images?: string[];
  gallery?: string[];
  mainImage?: string;
};

type StorefrontCategory = {
  name: string;
  slug: string;
  totalProducts: number;
  image?: string;
};

export type StorefrontBrand = {
  name: string;
  slug: string;
  totalProducts: number;
};

export type StorefrontHeroSlide = {
  eyebrow?: string;
  title: string;
  subtitle: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  backgroundImageUrl?: string;
  mobileBackgroundImageUrl?: string;
};

type StorefrontCatalogResponse = {
  items: StorefrontProductCard[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  filters: {
    categories: StorefrontCategory[];
    brands: StorefrontBrand[];
    minPrice: number;
    maxPrice: number;
    /** Ниже — фильтры со счётчиками; старый бэкенд их не отдаёт. */
    facets?: Array<{ key: string; options: Array<{ value: string; count: number }> }>;
    priceRanges?: Array<{ min?: number; max?: number; count: number }>;
    inStockCount?: number;
    discountCount?: number;
    selectedCategory?: string;
    selectedBrand?: string;
    selectedAvailability?: string;
    selectedLabel?: string;
    selectedSort?: string;
    selectedMinPrice?: number;
    selectedMaxPrice?: number;
    query?: string;
    /** Точного совпадения нет: показано похожее. */
    similar?: boolean;
  };
};

export type StorefrontCatalogFilters = StorefrontCatalogResponse["filters"];

export type StorefrontHomeResponse = {
  hero: StorefrontHeroSlide & {
    slides?: StorefrontHeroSlide[];
  };
  categories: StorefrontCategory[];
  popularProducts: StorefrontProductCard[];
  recommendedProducts: StorefrontProductCard[];
  hitProducts: StorefrontProductCard[];
  saleProducts: StorefrontProductCard[];
  newProducts: StorefrontProductCard[];
  brands: StorefrontBrand[];
};

export type ProductPage = {
  meta: Meta;
  result: Product[];
};

export type StorefrontHeroCarouselItem = {
  id: string;
  title?: string;
  imgUrl?: string;
  mobileImgUrl?: string;
  buttonText?: string;
  buttonLink?: string;
  description?: string;
};

export type StorefrontCatalogParams = Record<
  string,
  string | number | undefined
>;

export type StorefrontProductPayload = {
  product: Product;
  relatedProducts: Product[];
  recommendedProducts: Product[];
};

export const EMPTY_STOREFRONT_HOME: StorefrontHomeResponse = {
  hero: {
    title: "",
    subtitle: "",
    primaryCtaLabel: "",
    primaryCtaHref: "/catalog",
    secondaryCtaLabel: "",
    secondaryCtaHref: "/contacts",
    slides: [],
  },
  categories: [],
  popularProducts: [],
  recommendedProducts: [],
  hitProducts: [],
  saleProducts: [],
  newProducts: [],
  brands: [],
};

const PLACEHOLDER_IMAGE = "/assets/images/products/no-photo.webp";
const DEFAULT_BACKEND_URL = "http://127.0.0.1:3000";
const REVALIDATE_SECONDS = 60;

// Совпадает с backend in-memory cache (ProductsService.PUBLIC_LIST_TTL_MS = 60_000).
// Меняй обе константы вместе, иначе клиент будет видеть устаревшие данные дольше, чем нужно.
export const STOREFRONT_DEFAULT_STALE_TIME_MS = REVALIDATE_SECONDS * 1000;
export const STOREFRONT_DEFAULT_GC_TIME_MS = 5 * 60 * 1000;
export const STOREFRONT_CATEGORY_STALE_TIME_MS = 10 * 60 * 1000;
export const STOREFRONT_CATEGORY_GC_TIME_MS = 30 * 60 * 1000;

const STALE_TIME_MS = STOREFRONT_DEFAULT_STALE_TIME_MS;
const CATEGORY_STALE_TIME_MS = STOREFRONT_CATEGORY_STALE_TIME_MS;

const trimTrailingSlashes = (value?: string | null) =>
  String(value || "").replace(/\/+$/, "");

const getBackendUrl = () =>
  trimTrailingSlashes(
    process.env.BACKEND_URL ||
      process.env.NEXT_PUBLIC_BACKEND_URL ||
      DEFAULT_BACKEND_URL,
  );

const buildStorefrontUrl = (path: string) => {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  // On the client, proxy through /api to avoid CORS issues
  if (typeof window !== "undefined") {
    return `/api${normalizedPath}`;
  }

  const backendUrl = getBackendUrl();
  if (
    process.env.NODE_ENV === "production" &&
    backendUrl === DEFAULT_BACKEND_URL
  ) {
    console.warn(
      "[storefront] BACKEND_URL is not configured; using localhost in production",
    );
  }

  return `${backendUrl}${normalizedPath}`;
};

/**
 * Серверные запросы (SSR/ISR, Vercel) идут к бэкенду с общих IP — без пометки
 * доверенного прокси упёрлись бы в лимит витрины по IP (429). Секрет только из
 * серверного env (STOREFRONT_PROXY_SECRET, иначе REVALIDATE_SECRET), в браузер
 * не попадает: в клиентском бандле эти переменные пустые, и вызов — только
 * при typeof window === "undefined".
 */
export const getStorefrontProxyHeaders = (): Record<string, string> => {
  if (typeof window !== "undefined") return {};
  const secret = String(
    process.env.STOREFRONT_PROXY_SECRET || process.env.REVALIDATE_SECRET || "",
  ).trim();
  // Компания витрины определяется по хосту. headers() здесь не читаем —
  // страницы статические (ISR); хост деплоя постоянен, ключ кэша fetch не дробится.
  const headers: Record<string, string> = {};
  if (SITE_HOST) headers["x-storefront-host"] = SITE_HOST;
  if (secret) headers["x-storefront-proxy"] = secret;
  return headers;
};

export const resolveStorefrontMediaUrl = (value?: string | null) => {
  const url = String(value || "").trim();
  if (!url) return undefined;
  try {
    const parsedUrl = new URL(url);
    if (
      parsedUrl.hostname.toLowerCase().startsWith("encrypted-tbn") &&
      parsedUrl.hostname.toLowerCase().endsWith(".gstatic.com")
    ) {
      return undefined;
    }
  } catch {
    // Relative URLs are handled below.
  }
  if (url.startsWith("/uploads/")) return `/api${url}`;
  if (url.startsWith("uploads/")) return `/api/${url}`;
  if (
    url.startsWith("http://") ||
    url.startsWith("https://") ||
    url.startsWith("data:")
  ) {
    try {
      const parsedUrl = new URL(url);
      const backendUrl = new URL(getBackendUrl());
      if (
        parsedUrl.origin === backendUrl.origin &&
        parsedUrl.pathname.startsWith("/uploads/")
      ) {
        return `/api${parsedUrl.pathname}${parsedUrl.search}`;
      }
    } catch {
      // Keep the original URL below if parsing fails.
    }

    return url;
  }
  if (url.startsWith("/assets/")) return url;
  return `${getBackendUrl()}${url.startsWith("/") ? url : `/${url}`}`;
};

export const buildStorefrontImageUrl = (value?: string | null) =>
  resolveStorefrontMediaUrl(value) || PLACEHOLDER_IMAGE;

export const storefrontQueryKeys = {
  all: ["storefront"] as const,
  // branch === undefined → цены филиала по умолчанию (как в SSR): ключ тот же,
  // что был до филиалов, поэтому кэш/гидрация не меняются.
  home: (branch?: string) =>
    branch
      ? ([...storefrontQueryKeys.all, "home", { branch }] as const)
      : ([...storefrontQueryKeys.all, "home"] as const),
  branches: () => [...storefrontQueryKeys.all, "branches"] as const,
  config: () => [...storefrontQueryKeys.all, "config"] as const,
  categories: (branch?: string) =>
    branch
      ? ([...storefrontQueryKeys.all, "categories", { branch }] as const)
      : ([...storefrontQueryKeys.all, "categories"] as const),
  catalog: (params: Record<string, string | number | undefined> = {}) =>
    [...storefrontQueryKeys.all, "catalog", normalizeQueryParams(params)] as const,
  product: (slug: string, branch?: string) =>
    branch
      ? ([...storefrontQueryKeys.all, "product", slug, { branch }] as const)
      : ([...storefrontQueryKeys.all, "product", slug] as const),
  slugs: () => [...storefrontQueryKeys.all, "slugs"] as const,
  searchSuggestions: (q: string, branch?: string) =>
    [
      ...storefrontQueryKeys.all,
      "search-suggestions",
      q.trim().toLowerCase(),
      branch || "",
    ] as const,
};

const getServerQueryClient = cache(
  () =>
    new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
          staleTime: STALE_TIME_MS,
        },
      },
    }),
);

const normalizeQueryParams = (
  params: Record<string, string | number | undefined> = {},
) =>
  Object.fromEntries(
    Object.entries(params)
      .filter(([, value]) => value !== undefined && value !== "" && value !== "all")
      .sort(([left], [right]) => left.localeCompare(right)),
  );

const storefrontFetch = async <T>(path: string): Promise<T> => {
  const response = await fetch(buildStorefrontUrl(path), {
    headers: getStorefrontProxyHeaders(),
    // Тег позволяет мгновенно сбросить весь кэш витрины через revalidateTag
    // (вызывается из CRM при смене публикации/изменении товара).
    next: { revalidate: REVALIDATE_SECONDS, tags: ["storefront"] },
  });

  if (!response.ok) {
    throw new StorefrontRequestError(
      `Storefront backend request failed: ${response.status} ${response.statusText} (${path})`,
      response.status,
    );
  }

  return response.json() as Promise<T>;
};

const toDiscountPercent = (price: number, oldPrice?: number | null) => {
  if (!oldPrice || oldPrice <= price || oldPrice <= 0) return 0;
  return Math.max(0, Math.round(((oldPrice - price) / oldPrice) * 100));
};

/** Описание-заглушка, которую бэкенд подставляет товару без описания. */
const STUB_TEXT = /синхронизируются с CRM|^Актуальная карточка товара .+ загружается из CRM/;
const realText = (text?: string | null) => (text && !STUB_TEXT.test(text) ? text : "");

export const mapStorefrontProduct = (
  product: StorefrontProductCard,
): Product => {
  const gallery = [
    product.mainImage,
    ...(Array.isArray(product.gallery) ? product.gallery : []),
  ]
    .map(buildStorefrontImageUrl)
    .filter(Boolean);
  const images = Array.from(new Set(gallery));
  const imageSizes = product.imageSizes
    ? {
        thumb: buildStorefrontImageUrl(product.imageSizes.thumb),
        medium: buildStorefrontImageUrl(product.imageSizes.medium),
        large: buildStorefrontImageUrl(product.imageSizes.large),
        original: buildStorefrontImageUrl(product.imageSizes.original),
      }
    : undefined;
  const thumbnail = imageSizes?.thumb || images[0] || PLACEHOLDER_IMAGE;
  const productImages = Array.from(
    new Set([
      imageSizes?.medium,
      imageSizes?.large,
      ...images,
    ].filter(Boolean) as string[]),
  );

  return {
    id: product.id,
    slug: product.slug || product.id,
    title: product.name,
    price: Number(product.price || 0),
    oldPrice: product.oldPrice ?? null,
    discount: toDiscountPercent(
      Number(product.price || 0),
      Number(product.oldPrice || 0) || null,
    ),
    // Отзывов в API нет: 0 = «рейтинга нет», звёзды и aggregateRating не выводим.
    rating: 0,
    thumbnail,
    imageSizes,
    images: productImages.length ? productImages : [PLACEHOLDER_IMAGE],
    brand: product.brand || undefined,
    status: product.availability?.label,
    shortDescription: realText(product.shortDescription) || undefined,
    availabilityLabel: product.availability?.label,
    // Бэкенд всегда шлёт isInStock: true — считаем по остатку и «Под заказ».
    isInStock:
      Number(product.availability?.quantity ?? product.quantity) > 0 ||
      product.availability?.label === "Под заказ",
    specs: product.specs,
    earnsBonus: product.earnsBonus === true,
    hasSpin: product.hasSpin === true,
    kit: product.kit || [],
    priceWithoutKit: product.priceWithoutKit ?? null,
    quantity: product.availability?.quantity ?? product.quantity,
    labels: product.labels || [],
    categories: product.category ? [safeDecode(product.category)] : [],
    published: true,
    priceBranchId: product.priceBranchId ?? null,
  };
};

const mapBranchPrices = (
  rows: StorefrontBranchPrice[] | undefined,
): StorefrontBranchPrice[] =>
  (Array.isArray(rows) ? rows : [])
    .filter((row) => row && row.branchId)
    .map((row) => ({
      branchId: String(row.branchId),
      branchName: String(row.branchName || ""),
      price: Number(row.price || 0),
      oldPrice:
        row.oldPrice === null || row.oldPrice === undefined ? null : Number(row.oldPrice),
      inStock: row.inStock ?? undefined,
      ...(row.variantPrices && typeof row.variantPrices === "object"
        ? { variantPrices: mapVariantPrices(row.variantPrices) }
        : {}),
    }));

const mapVariantPrices = (
  raw: NonNullable<StorefrontBranchPrice["variantPrices"]>,
): NonNullable<StorefrontBranchPrice["variantPrices"]> =>
  Object.fromEntries(
    Object.entries(raw).flatMap(([id, v]) =>
      v && Number(v.price) > 0
        ? [
            [
              id,
              {
                price: Number(v.price),
                oldPrice:
                  v.oldPrice === null || v.oldPrice === undefined ? null : Number(v.oldPrice),
              },
            ],
          ]
        : [],
    ),
  );

const mapStorefrontProductDetails = (
  product: StorefrontProductDetails,
): Product => ({
  ...mapStorefrontProduct(product),
  name: product.name,
  description: realText(product.fullDescription) || realText(product.shortDescription),
  fullDescription: realText(product.fullDescription),
  attributes: product.attributes || [],
  variants: mapStorefrontProductVariants(product),
  soldInBranch: product.soldInBranch !== false,
  videoUrl: product.videoUrl || null,
  photos: product.photos?.length ? product.photos : undefined,
  spinPhotos: product.spinPhotos?.length ? product.spinPhotos : undefined,
  model3d: modelSrc(product.model3dUrl),
  compatibleProducts: (product.compatibleProducts || []).map(mapStorefrontProduct),
  branchPrices: mapBranchPrices(product.branchPrices),
  priceRange:
    product.priceRange &&
    Number.isFinite(Number(product.priceRange.low)) &&
    Number.isFinite(Number(product.priceRange.high))
      ? { low: Number(product.priceRange.low), high: Number(product.priceRange.high) }
      : null,
});

const mapStorefrontProductVariants = (
  product: StorefrontProductDetails,
): ProductVariant[] => {
  if (!Array.isArray(product.variants)) return [];

  return product.variants
    .map((variant): ProductVariant | null => {
      const id = String(variant.id || "").trim();
      const label = String(variant.label || variant.title || variant.name || "").trim();
      if (!id || !label) return null;

      const variantImages = [
        variant.mainImage,
        ...(Array.isArray(variant.images) ? variant.images : []),
        ...(Array.isArray(variant.gallery) ? variant.gallery : []),
      ]
        .filter(Boolean)
        .map((url) => buildStorefrontImageUrl(url as string));
      const productImages = [
        product.mainImage,
        ...(Array.isArray(product.gallery) ? product.gallery : []),
      ]
        .filter(Boolean)
        .map((url) => buildStorefrontImageUrl(url as string));

      const images = Array.from(
        new Set(variantImages.length ? variantImages : productImages),
      );

      const variantAttributes = Array.isArray(variant.attributes)
        ? variant.attributes
        : [];

      return {
        id,
        title: label,
        cpu: String(variant.cpu || "").trim(),
        ram: Number(variant.ram || 0),
        storage: String(variant.storage || "").trim(),
        color: String(variant.color || "").trim(),
        price: Number(variant.price || product.price || 0),
        oldPrice:
          variant.oldPrice === null || variant.oldPrice === undefined
            ? undefined
            : Number(variant.oldPrice),
        warehouse: variant.warehouse || undefined,
        inStock: variant.inStock ?? (Number(variant.stockQty || 0) > 0),
        description: variant.description || null,
        attributes: variantAttributes,
        images: images.length ? images : [buildStorefrontImageUrl(product.mainImage)],
      };
    })
    .filter((variant): variant is ProductVariant => Boolean(variant));
};

export const mapStorefrontCategory = (
  category: StorefrontCategory,
): Category => ({
  id: category.slug || category.name,
  name: category.name,
  slug: category.slug || category.name,
  image: buildStorefrontImageUrl(category.image),
  parent: [],
  description: `${category.totalProducts} товаров`,
  totalProducts: Number(category.totalProducts) || 0,
});

const mapStorefrontBrand = (
  brand: StorefrontBrand,
  products: Product[],
): Brand => {
  const linkedProduct = products.find(
    (product) =>
      String(product.brand || "").toLowerCase() === brand.name.toLowerCase(),
  );

  return {
    id: brand.slug || brand.name,
    name: brand.name,
    slug: brand.slug || brand.name,
    type: "brand",
    image: linkedProduct?.thumbnail || PLACEHOLDER_IMAGE,
  };
};

const toMeta = (catalog: StorefrontCatalogResponse): Meta => ({
  page: catalog.page,
  pageSize: catalog.pageSize,
  total: catalog.total,
  totalPage: catalog.totalPages,
});

const buildCatalogPath = (params: Record<string, string | number | undefined>) => {
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "" || value === "all") continue;
    searchParams.set(key, String(value));
  }

  const query = searchParams.toString();
  return `/storefront/catalog${query ? `?${query}` : ""}`;
};

const withBranch = (path: string, branch?: string) =>
  branch
    ? `${path}${path.includes("?") ? "&" : "?"}branch=${encodeURIComponent(branch)}`
    : path;

export const storefrontHomeQueryOptions = (branch?: string) =>
  queryOptions({
    queryKey: storefrontQueryKeys.home(branch),
    staleTime: STALE_TIME_MS,
    queryFn: () =>
      storefrontFetch<StorefrontHomeResponse>(withBranch("/storefront/home", branch)),
  });

const BRANCHES_STALE_TIME_MS = 10 * 60 * 1000;

// Пока бэкенд не отдаёт филиалы (старый деплой / 404) — пустой список:
// сайт работает как раньше, без выбора магазина.
export const storefrontBranchesQueryOptions = () =>
  queryOptions({
    queryKey: storefrontQueryKeys.branches(),
    staleTime: BRANCHES_STALE_TIME_MS,
    gcTime: 30 * 60 * 1000,
    queryFn: async (): Promise<StorefrontBranch[]> => {
      try {
        const rows = await storefrontFetch<StorefrontBranch[]>("/storefront/branches");
        return (Array.isArray(rows) ? rows : [])
          .filter((row) => row && row.id && row.name)
          .map((row) => ({
            id: String(row.id),
            code: row.code || null,
            name: String(row.name),
            address: row.address || null,
            phone: row.phone || null,
            whatsappPhone: row.whatsappPhone || null,
            isDefault: Boolean(row.isDefault),
          }));
      } catch {
        return [];
      }
    },
  });

/** Бонусная программа: проценты и условия — из настроек CRM. */
export type StorefrontBonusTerms = {
  percent: number;
  maxSpendPercent: number;
  minOrderToEarn: number;
  earnOnDiscounted: boolean;
  /** Работает вход по коду из WhatsApp. */
  login: boolean;
};

export type StorefrontConfig = {
  /** null — программа выключена. */
  bonus: StorefrontBonusTerms | null;
  defaultBranchId: string | null;
  /** Домен привязан к одному магазину: выбора магазина нет. */
  lockedBranchId: string | null;
  /** Название компании сайта (бренд в JSON-LD/сообщениях); null — бэкенд не отдал. */
  companyName: string | null;
  /** WhatsApp компании (только цифры); null — берём из env сайта. */
  whatsappPhone: string | null;
  supportPhone: string | null;
  siteUrl: string | null;
  /** Условия гарантии из CRM; null — не заполнены, блок не показываем. */
  warrantyText: string | null;
};

const EMPTY_STOREFRONT_CONFIG: StorefrontConfig = {
  bonus: null,
  defaultBranchId: null,
  lockedBranchId: null,
  companyName: null,
  whatsappPhone: null,
  supportPhone: null,
  siteUrl: null,
  warrantyText: null,
};

const optionalText = (value: unknown): string | null => {
  const text = typeof value === "string" ? value.trim() : "";
  return text || null;
};

const fetchStorefrontConfig = async (): Promise<StorefrontConfig> => {
  try {
    const config = await storefrontFetch<{
      defaultBranchId?: string | null;
      lockedBranchId?: string | null;
      companyName?: string | null;
      whatsappPhone?: string | null;
      supportPhone?: string | null;
      siteUrl?: string | null;
      warrantyText?: string | null;
      bonus?: StorefrontBonusTerms | null;
    }>("/storefront/config");
    return {
      // Прежний бэкенд этих полей не отдаёт — блоков просто нет.
      bonus: config?.bonus && config.bonus.percent > 0 ? config.bonus : null,
      defaultBranchId: config?.defaultBranchId ? String(config.defaultBranchId) : null,
      lockedBranchId: config?.lockedBranchId ? String(config.lockedBranchId) : null,
      companyName: optionalText(config?.companyName),
      whatsappPhone: optionalText(config?.whatsappPhone),
      supportPhone: optionalText(config?.supportPhone),
      siteUrl: optionalText(config?.siteUrl),
      warrantyText: optionalText(config?.warrantyText),
    };
  } catch {
    return EMPTY_STOREFRONT_CONFIG;
  }
};

export const storefrontConfigQueryOptions = () =>
  queryOptions({
    queryKey: storefrontQueryKeys.config(),
    staleTime: BRANCHES_STALE_TIME_MS,
    queryFn: fetchStorefrontConfig,
  });

/** Config витрины для серверных компонентов (SSR/ISR, тег storefront). */
export const getStorefrontConfig = () =>
  getServerQueryClient().fetchQuery(storefrontConfigQueryOptions());

export const storefrontCatalogQueryOptions = (
  params: StorefrontCatalogParams = {},
) => {
  const normalizedParams = normalizeQueryParams(params);

  return queryOptions({
    queryKey: storefrontQueryKeys.catalog(normalizedParams),
    staleTime: STALE_TIME_MS,
    queryFn: () =>
      storefrontFetch<StorefrontCatalogResponse>(
        buildCatalogPath(normalizedParams),
      ),
  });
};

export const storefrontProductsQueryOptions = (
  params: StorefrontCatalogParams = {},
) => {
  const normalizedParams = normalizeQueryParams({ pageSize: 48, ...params });
  return queryOptions({
    queryKey: [...storefrontQueryKeys.catalog(normalizedParams), "products"] as const,
    staleTime: STALE_TIME_MS,
    queryFn: () =>
      storefrontFetch<StorefrontCatalogResponse>(
        buildCatalogPath(normalizedParams),
      ).then((catalog) => catalog.items.map(mapStorefrontProduct)),
  });
};

export type StorefrontInfinitePage = {
  items: Product[];
  nextPage: number | undefined;
  total: number;
  totalPages: number;
  filters: StorefrontCatalogResponse["filters"] | undefined;
};

export const storefrontInfiniteCatalogQueryOptions = (
  params: StorefrontCatalogParams = {},
) => {
  const normalizedParams = normalizeQueryParams({ pageSize: 24, ...params });
  return infiniteQueryOptions({
    queryKey: [...storefrontQueryKeys.catalog(normalizedParams), "infinite"] as const,
    staleTime: STALE_TIME_MS,
    initialPageParam: 1,
    queryFn: ({ pageParam }): Promise<StorefrontInfinitePage> =>
      storefrontFetch<StorefrontCatalogResponse>(
        buildCatalogPath({ ...normalizedParams, page: pageParam as number }),
      ).then((catalog) => ({
        items: catalog.items.map(mapStorefrontProduct),
        nextPage: catalog.page < catalog.totalPages ? catalog.page + 1 : undefined,
        total: catalog.total,
        totalPages: catalog.totalPages,
        filters: catalog.filters,
      })),
    getNextPageParam: (lastPage) => lastPage.nextPage,
  });
};

export const storefrontProductPageQueryOptions = (
  page = 1,
  pageSize = 28,
) =>
  queryOptions({
    queryKey: [
      ...storefrontQueryKeys.catalog({ page, pageSize }),
      "page",
    ] as const,
    staleTime: STALE_TIME_MS,
    queryFn: async (): Promise<ProductPage> => {
      const catalog = await getStorefrontCatalog({ page, pageSize });
      return {
        meta: toMeta(catalog),
        result: catalog.items.map(mapStorefrontProduct),
      };
    },
  });

/** Товары всех магазинов сразу: карта сайта, адреса категорий. */
export const ALL_STORES = "all";

export const storefrontCategoriesQueryOptions = (branch?: string) =>
  queryOptions({
    queryKey: storefrontQueryKeys.categories(branch),
    staleTime: CATEGORY_STALE_TIME_MS,
    gcTime: STOREFRONT_CATEGORY_GC_TIME_MS,
    queryFn: () =>
      storefrontFetch<StorefrontCategory[]>(withBranch("/storefront/categories", branch)).then(
        (categories) => categories.map(mapStorefrontCategory),
      ),
  });

export const storefrontProductQueryOptions = (slug: string, branch?: string) =>
  queryOptions({
    queryKey: storefrontQueryKeys.product(slug, branch),
    staleTime: STALE_TIME_MS,
    queryFn: () =>
      storefrontFetch<StorefrontProductDetails>(
        withBranch(`/storefront/products/${encodeURIComponent(slug)}`, branch),
      ).then((product): StorefrontProductPayload => ({
        product: mapStorefrontProductDetails(product),
        relatedProducts: (product.relatedProducts || []).map(mapStorefrontProduct),
        recommendedProducts: (product.recommendedProducts || []).map(
          mapStorefrontProduct,
        ),
      })),
  });

// Бэкенд отдаёт не больше 48 товаров на страницу, поэтому для sitemap
// проходим все страницы каталога (пачками, с потолком), иначе в карту сайта
// попадали только первые 48 товаров.
const SLUGS_PAGE_SIZE = 48;
const SLUGS_MAX_PAGES = 250; // ≈12 000 товаров — потолок, чтобы не вешать сборку
const SLUGS_CONCURRENCY = 6;

const fetchSlugPage = (page: number) =>
  storefrontFetch<StorefrontCatalogResponse>(
    buildCatalogPath({ pageSize: SLUGS_PAGE_SIZE, page, branch: ALL_STORES }),
  );

const fetchAllProductSlugs = async (): Promise<{ slug: string }[]> => {
  const first = await fetchSlugPage(1);
  const slugs = new Set<string>();
  const collect = (catalog: StorefrontCatalogResponse | null) => {
    for (const product of catalog?.items || []) {
      const slug = product.slug || product.id;
      if (slug) slugs.add(slug);
    }
  };
  collect(first);

  const totalPages = Math.min(Math.max(Number(first.totalPages) || 1, 1), SLUGS_MAX_PAGES);
  for (let start = 2; start <= totalPages; start += SLUGS_CONCURRENCY) {
    const pages = Array.from(
      { length: Math.min(SLUGS_CONCURRENCY, totalPages - start + 1) },
      (_, index) => start + index,
    );
    const batch = await Promise.all(
      pages.map((page) => fetchSlugPage(page).catch(() => null)),
    );
    batch.forEach(collect);
  }

  return Array.from(slugs, (slug) => ({ slug }));
};

export const storefrontSlugsQueryOptions = () =>
  queryOptions({
    queryKey: storefrontQueryKeys.slugs(),
    staleTime: STALE_TIME_MS,
    queryFn: fetchAllProductSlugs,
  });

const getHeroSlides = (
  home: StorefrontHomeResponse,
): StorefrontHeroSlide[] => {
  const slides = Array.isArray(home.hero?.slides) && home.hero.slides.length
    ? home.hero.slides
    : home.hero
      ? [home.hero]
      : [];
  const seen = new Set<string>();

  return slides
    .filter((slide) =>
      Boolean(
        String(slide.title || "").trim() ||
          String(slide.subtitle || "").trim() ||
          String(slide.backgroundImageUrl || "").trim() ||
          String(slide.mobileBackgroundImageUrl || "").trim(),
      ),
    )
    .filter((slide) => {
      const key = [
        slide.title,
        slide.subtitle,
        slide.primaryCtaLabel,
        slide.primaryCtaHref,
        slide.backgroundImageUrl,
        slide.mobileBackgroundImageUrl,
      ]
        .map((value) => String(value || "").trim())
        .join("|");

      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
};

export const mapStorefrontHeroCarousel = (
  home: StorefrontHomeResponse,
): StorefrontHeroCarouselItem[] =>
  getHeroSlides(home).map((slide, index) => ({
    id: [
      slide.title,
      slide.primaryCtaHref,
      slide.backgroundImageUrl,
      slide.mobileBackgroundImageUrl,
      index,
    ]
      .map((value) => String(value || "").trim())
      .filter(Boolean)
      .join("-"),
    title: slide.title,
    imgUrl: resolveStorefrontMediaUrl(slide.backgroundImageUrl),
    mobileImgUrl: resolveStorefrontMediaUrl(slide.mobileBackgroundImageUrl),
    buttonText: slide.primaryCtaLabel,
    buttonLink: slide.primaryCtaHref,
    description: slide.subtitle,
  }));

export type SearchSuggestion = {
  id: string;
  slug: string;
  name: string;
  price: number;
  category?: string;
  brand?: string;
  image?: string;
  matchedAttribute?: string | null;
  /** Точного совпадения нет: подсказки — похожее. */
  similar?: boolean;
};

export const SEARCH_SUGGESTIONS_MIN_LENGTH = 2;
export const SEARCH_SUGGESTIONS_STALE_TIME_MS = 30_000;

export const getSearchSuggestions = async (
  q: string,
  branch?: string,
): Promise<SearchSuggestion[]> => {
  const trimmed = String(q || "").trim();
  if (trimmed.length < SEARCH_SUGGESTIONS_MIN_LENGTH) return [];
  try {
    const url = buildStorefrontUrl(
      withBranch(`/storefront/search/suggestions?q=${encodeURIComponent(trimmed)}`, branch),
    );
    const response = await fetch(url, { headers: getStorefrontProxyHeaders() });
    if (!response.ok) return [];
    return response.json();
  } catch {
    return [];
  }
};

export const storefrontSearchSuggestionsQueryOptions = (q: string, branch?: string) => {
  const normalized = q.trim();
  return queryOptions({
    queryKey: storefrontQueryKeys.searchSuggestions(normalized, branch),
    staleTime: SEARCH_SUGGESTIONS_STALE_TIME_MS,
    queryFn: () => getSearchSuggestions(normalized, branch),
    enabled: normalized.length >= SEARCH_SUGGESTIONS_MIN_LENGTH,
  });
};

export const getStorefrontHome = () =>
  getServerQueryClient().fetchQuery(storefrontHomeQueryOptions());

export const getSafeStorefrontHome = async (): Promise<StorefrontHomeResponse> => {
  try {
    return await getStorefrontHome();
  } catch (error) {
    console.error("[storefront] Failed to load home data", error);
    return EMPTY_STOREFRONT_HOME;
  }
};

export const getStorefrontCatalog = (
  params: StorefrontCatalogParams = {},
) => getServerQueryClient().fetchQuery(storefrontCatalogQueryOptions(params));

export const getSafeStorefrontCatalog = async (
  params: StorefrontCatalogParams = {},
): Promise<StorefrontCatalogResponse | null> => {
  try {
    return await getStorefrontCatalog(params);
  } catch (error) {
    console.error("[storefront] Failed to load catalog", { params, error });
    return null;
  }
};

export const getProductPage = async (
  page = 1,
  pageSize = 28,
): Promise<ProductPage> => {
  return getServerQueryClient().fetchQuery(
    storefrontProductPageQueryOptions(page, pageSize),
  );
};

export const getProducts = async (
  params: StorefrontCatalogParams = {},
) => {
  return getServerQueryClient().fetchQuery(
    storefrontProductsQueryOptions(params),
  );
};

export const getSafeProducts = async (
  params: StorefrontCatalogParams = {},
): Promise<Product[]> => {
  try {
    return await getProducts(params);
  } catch (error) {
    console.error("[storefront] Failed to load catalog products", {
      params,
      error,
    });
    return [];
  }
};

export const getCategories = async (branch?: string) => {
  return getServerQueryClient().fetchQuery(storefrontCategoriesQueryOptions(branch));
};

export const getBrands = async () => {
  const catalog = await getStorefrontCatalog({ pageSize: 48 });
  const products = catalog.items.map(mapStorefrontProduct);
  return catalog.filters.brands.map((brand) => mapStorefrontBrand(brand, products));
};

export const getProductBySlug = async (slug: string) => {
  return getServerQueryClient().fetchQuery(storefrontProductQueryOptions(slug));
};

/**
 * Записи нет — null (страница 404). Любой другой сбой бросаем дальше: Next
 * покажет прошлую версию страницы, а поисковик не решит, что товар удалён.
 */
const nullIfMissing = (error: unknown): null => {
  if (error instanceof StorefrontRequestError && [400, 404, 410].includes(error.status)) return null;
  throw error;
};

export const getSafeProductBySlug = async (
  slug: string,
): Promise<StorefrontProductPayload | null> => {
  try {
    return await getProductBySlug(slug);
  } catch (error) {
    return nullIfMissing(error);
  }
};

/** Все slug'и товаров (все страницы каталога) — для sitemap. */
export const getProductSlugs = async () => {
  return getServerQueryClient().fetchQuery(storefrontSlugsQueryOptions());
};

/**
 * Только первая страница популярных товаров — для generateStaticParams:
 * пререндерим топ при сборке, остальные страницы товаров собираются по ISR
 * при первом запросе (сборка не растёт вместе с каталогом).
 */
export const getTopProductSlugs = async (): Promise<{ slug: string }[]> => {
  const catalog = await getServerQueryClient().fetchQuery(
    storefrontCatalogQueryOptions({ pageSize: SLUGS_PAGE_SIZE, sort: "popular" }),
  );
  return catalog.items.map((product) => ({ slug: product.slug || product.id }));
};

// ─── Заявки (POST /storefront/requests через прокси) ────────────────────────

export type StorefrontRequestItem = {
  productId: string;
  variantId?: string | null;
  qty: number;
  /** Покупатель выбрал «без комплекта» — цену посчитает сервер. */
  withoutKit?: boolean;
};

export type StorefrontRequestPayload = {
  type?: "lead" | "order";
  productId?: string;
  qty?: number;
  items?: StorefrontRequestItem[];
  branchId?: string;
  name?: string;
  phone?: string;
  comment?: string;
  source?: string;
  channel?: string;
  productUrl?: string;
  /** Самовывоз из выбранного магазина или доставка. */
  deliveryType?: "pickup" | "delivery";
  /** Адрес доставки (deliveryType = "delivery"). */
  address?: string;
  /** Ловушка для ботов: всегда пустая строка. */
  website?: string;
};

export type StorefrontRequestResult = {
  ok?: boolean;
  success?: boolean;
  /** id сделки в CRM (пусто — заявка не создана). */
  requestId?: string;
  dealId?: string;
  total?: number;
};

/**
 * Куда слать заказ: напрямую из браузера в бэкенд (лимит 5/мин + 30/ч
 * считается по IP посетителя, а не по IP сервера сайта — без секрета прокси
 * все покупатели делили бы один лимит). Компания — по x-storefront-host
 * (хост сайта в адресной строке). Нет NEXT_PUBLIC_BACKEND_URL — через прокси.
 */
export const storefrontRequestTarget = (
  backendUrl: string = process.env.NEXT_PUBLIC_BACKEND_URL || "",
  host: string = typeof window !== "undefined" ? window.location.host : "",
): { url: string; headers: Record<string, string> } => {
  const base = backendUrl.trim().replace(/\/+$/, "");
  if (!base) return { url: "/api/storefront/requests", headers: {} };
  return {
    url: `${base}/storefront/requests`,
    headers: host ? { "x-storefront-host": host } : {},
  };
};

/** Ошибка отправки: status — HTTP-код (429 — лимит, 400/404 — данные). */
export class StorefrontRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "StorefrontRequestError";
  }
}

/**
 * Отправка заявки/заказа. Цены не передаём — сервер пересчитывает их сам по
 * branchId. Только из браузера (см. storefrontRequestTarget).
 * idempotencyKey — один на попытку оформления: повторная отправка той же
 * формы (двойной клик, повтор после сбоя сети) не создаёт второй заказ.
 */
export const submitStorefrontRequest = async (
  payload: StorefrontRequestPayload,
  options: { idempotencyKey?: string } = {},
): Promise<StorefrontRequestResult> => {
  const target = storefrontRequestTarget();
  const response = await fetch(target.url, {
    method: "POST",
    credentials: "omit",
    headers: {
      "Content-Type": "application/json",
      ...target.headers,
      ...(options.idempotencyKey ? { "Idempotency-Key": options.idempotencyKey } : {}),
    },
    body: JSON.stringify(payload),
  });
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const raw = data && typeof data === "object" && "message" in data ? data.message : null;
    const message = Array.isArray(raw) ? raw.join(", ") : raw ? String(raw) : "";
    throw new StorefrontRequestError(message || `Request failed: ${response.status}`, response.status);
  }
  return (data ?? {}) as StorefrontRequestResult;
};

// ─── Blog ────────────────────────────────────────────────────────────────────

export type StorefrontBlogPostSummary = {
  slug: string;
  title: string;
  excerpt: string;
  coverImageUrl?: string;
  coverVideoUrl?: string;
  category?: string;
  tags: string[];
  authorName?: string;
  authorRole?: string;
  publishedAt: string;
  views: number;
};

export type StorefrontBlogPostDetails = StorefrontBlogPostSummary & {
  content: string;
  recentPosts: StorefrontBlogPostSummary[];
  featuredProducts: StorefrontProductCard[];
  categories: StorefrontBlogCategory[];
  availableTags: StorefrontBlogTag[];
};

export type StorefrontBlogCategory = {
  name: string;
  slug: string;
  totalPosts: number;
};

export type StorefrontBlogTag = {
  name: string;
  slug: string;
  totalPosts: number;
};

export type StorefrontBlogListResponse = {
  enabled: boolean;
  items: StorefrontBlogPostSummary[];
  recentPosts: StorefrontBlogPostSummary[];
  categories: StorefrontBlogCategory[];
  tags: StorefrontBlogTag[];
  total: number;
  query?: string;
  selectedCategory?: string;
  selectedTag?: string;
};

const buildBlogPath = (params?: { q?: string; category?: string; tag?: string }) => {
  if (!params) return "/storefront/blogs";
  const qs = new URLSearchParams();
  if (params.q) qs.set("q", params.q);
  if (params.category) qs.set("category", params.category);
  if (params.tag) qs.set("tag", params.tag);
  const str = qs.toString();
  return str ? `/storefront/blogs?${str}` : "/storefront/blogs";
};

export const storefrontBlogQueryKeys = {
  all: ["storefront", "blog"] as const,
  list: (params?: { q?: string; category?: string; tag?: string }) =>
    [...storefrontBlogQueryKeys.all, "list", params ?? {}] as const,
  post: (slug: string) => [...storefrontBlogQueryKeys.all, "post", slug] as const,
};

export const storefrontBlogListQueryOptions = (params?: {
  q?: string;
  category?: string;
  tag?: string;
}) =>
  queryOptions({
    queryKey: storefrontBlogQueryKeys.list(params),
    staleTime: STALE_TIME_MS,
    queryFn: () => storefrontFetch<StorefrontBlogListResponse>(buildBlogPath(params)),
  });

export const storefrontBlogPostQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: storefrontBlogQueryKeys.post(slug),
    staleTime: STALE_TIME_MS,
    queryFn: () =>
      storefrontFetch<StorefrontBlogPostDetails>(`/storefront/blogs/${encodeURIComponent(slug)}`),
  });

export const getBlogList = async (params?: {
  q?: string;
  category?: string;
  tag?: string;
}): Promise<StorefrontBlogListResponse> => {
  try {
    return await getServerQueryClient().fetchQuery(storefrontBlogListQueryOptions(params));
  } catch {
    return { enabled: false, items: [], recentPosts: [], categories: [], tags: [], total: 0 };
  }
};

export const getBlogPost = async (slug: string): Promise<StorefrontBlogPostDetails | null> => {
  try {
    return await getServerQueryClient().fetchQuery(storefrontBlogPostQueryOptions(slug));
  } catch (error) {
    return nullIfMissing(error);
  }
};

export const getBlogSlugs = async (): Promise<string[]> => {
  try {
    const list = await getBlogList();
    return list.items.map((p) => p.slug).filter(Boolean);
  } catch {
    return [];
  }
};

// ─── Vacancies ────────────────────────────────────────────────────────────────

export type StorefrontVacancy = {
  id: string;
  title: string;
  role?: string | null;
  branchName?: string | null;
  status?: "open" | "paused" | "closed";
  headcount?: number;
  formSlug?: string | null;
  description?: string | null;
  requirements?: string | null;
  salaryText?: string | null;
  workFormat?: string | null;
  workSchedule?: string | null;
  workAddress?: string | null;
  bannerImageUrl?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type StorefrontVacanciesResponse = {
  items: StorefrontVacancy[];
  total: number;
};

export const storefrontVacanciesQueryKeys = {
  all: ["storefront", "vacancies"] as const,
  list: () => [...storefrontVacanciesQueryKeys.all, "list"] as const,
  detail: (id: string) => [...storefrontVacanciesQueryKeys.all, id] as const,
};

export const storefrontVacanciesQueryOptions = () =>
  queryOptions({
    queryKey: storefrontVacanciesQueryKeys.list(),
    staleTime: STALE_TIME_MS,
    queryFn: () =>
      storefrontFetch<StorefrontVacanciesResponse>("/storefront/vacancies"),
  });

export const storefrontVacancyQueryOptions = (id: string) =>
  queryOptions({
    queryKey: storefrontVacanciesQueryKeys.detail(id),
    staleTime: STALE_TIME_MS,
    queryFn: () =>
      storefrontFetch<StorefrontVacancy>(`/storefront/vacancies/${encodeURIComponent(id)}`),
  });

export const getVacancies = async (): Promise<StorefrontVacanciesResponse> => {
  try {
    return await getServerQueryClient().fetchQuery(storefrontVacanciesQueryOptions());
  } catch {
    return { items: [], total: 0 };
  }
};

export const getVacancy = async (id: string): Promise<StorefrontVacancy | null> => {
  try {
    return await getServerQueryClient().fetchQuery(storefrontVacancyQueryOptions(id));
  } catch (error) {
    return nullIfMissing(error);
  }
};
