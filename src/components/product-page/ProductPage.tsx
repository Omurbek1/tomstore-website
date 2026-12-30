"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import {
  IconBrandWhatsapp,
  IconCoin,
  IconCreditCard,
  IconGift,
  IconHeart,
  IconHeartFilled,
  IconMapPin,
  IconMinus,
  IconPlus,
  IconShieldCheck,
  IconShoppingBagPlus,
  IconSparkles,
  IconTruckDelivery,
} from "@tabler/icons-react";
import { Link } from "@i18n/navigation";
import ProductCard, { getStockState } from "@component/product-card";
import BranchPricesList from "@component/branch/BranchPricesList";
import ProductShareButton from "@component/products/ProductShareButton";
import { useBranch } from "@context/BranchContext";
import { useCartItemById, useChangeCartAmount } from "@hook/useCart";
import useCurrency from "@hook/useCurrency";
import { useStoreContacts } from "@hook/useStoreContacts";
import { useBranchStorefrontProduct } from "@hook/useStorefrontCatalog";
import { useIsWishlisted, useToggleWishlist } from "@hook/useWishlist";
import type Product from "@models/product.model";
import type { ProductPhoto } from "@models/product.model";
import { openChat } from "@utils/openChat";
import { track } from "@utils/analytics";
import { bonusFor } from "@utils/bonus";
import type { StorefrontBonusTerms } from "@utils/__api__/storefront";
import { buildInstallmentWhatsAppUrl, buildProductWhatsAppOrderUrl } from "@utils/whatsappOrder";
import { productContent } from "./content";
import Gallery from "./Gallery";
import VariantPicker from "./VariantPicker";
import styles from "./ProductPage.module.css";

const FALLBACK = "/assets/images/products/no-photo.webp";
const NOT_A_BRAND = "tomstore";

type Props = {
  product: Product;
  similar: Product[];
  together: Product[];
  /** Из настроек магазина в CRM; пусто — блока нет. */
  warranty: string | null;
  bonus: StorefrontBonusTerms | null;
};

const asPhotos = (urls: string[] = []): ProductPhoto[] =>
  urls.map((url) => ({ thumb: url, medium: url, large: url }));

function Row({ id, title, products }: { id: string; title: string; products: Product[] }) {
  if (!products.length) return null;
  return (
    <section aria-labelledby={id} className={styles.section}>
      <h2 id={id}>{title}</h2>
      <div className={styles.row}>
        {products.map((item) => (
          <ProductCard key={item.id} product={item} sizes="(max-width: 900px) 170px, 260px" />
        ))}
      </div>
    </section>
  );
}

export default function ProductPage({
  product: serverProduct,
  similar: serverSimilar,
  together: serverTogether,
  warranty,
  bonus,
}: Props) {
  const t = useTranslations("productPage");
  const card = useTranslations("card");
  const tChat = useTranslations("chat");
  const tBranch = useTranslations("branch");
  const formatCurrency = useCurrency();
  const { whatsapp: storePhone } = useStoreContacts();
  const { branchParam, branches, defaultBranch, activeBranch, locked, resolved, selectBranch } = useBranch();

  // Страница статическая, с ценами магазина по умолчанию. Выбран другой —
  // догружаем товар с ?branch= и подменяем цены.
  const branchQuery = useBranchStorefrontProduct(serverProduct.slug);
  const payload = branchParam && branchQuery.data && !branchQuery.isPlaceholderData ? branchQuery.data : null;
  const product = payload?.product ?? serverProduct;
  // Данные выбранного магазина ещё едут: покупать по чужим нельзя.
  const waiting = !resolved || (!!branchParam && !payload && !branchQuery.isError);
  const similar = payload?.relatedProducts ?? (waiting ? [] : serverSimilar);
  const together = payload?.recommendedProducts ?? (waiting ? [] : serverTogether);
  // В выбранном магазине товара нет — цена и остаток того, где он есть.
  const away = !waiting && product.soldInBranch === false;

  // Страница пересоздаётся на каждый товар (key в page.tsx) — просмотр один.
  useEffect(() => {
    track("view_item", {
      items: [{ id: serverProduct.id, name: serverProduct.title, price: serverProduct.price }],
    });
  }, [serverProduct.id, serverProduct.title, serverProduct.price]);

  const allBranchPrices = serverProduct.branchPrices ?? [];
  const branchPrices =
    locked && activeBranch ? allBranchPrices.filter((row) => row.branchId === activeBranch.id) : allBranchPrices;
  const shownBranchId = (away ? product.priceBranchId : payload ? branchParam : (defaultBranch?.id ?? serverProduct.priceBranchId)) ?? null;
  const branchName =
    branches.find((b) => b.id === shownBranchId)?.name ??
    branchPrices.find((row) => row.branchId === shownBranchId)?.branchName;
  const showBranch = locked || branchPrices.length > 1 || branches.length > 1;

  const variants = product.variants ?? [];
  const [variantId, setVariantId] = useState<string>();
  const variant = variants.find((v) => v.id === variantId) ?? variants.find((v) => v.inStock) ?? variants[0];

  const title = variant?.title || product.title;
  // Две цены: с комплектом и без — чтобы честно сравнить с другими магазинами.
  const kitItems = (product.kit ?? []).map((item) => (item.quantity === 1 ? item.name : `${item.name} × ${item.quantity}`)).join(", ");
  const priceWithoutKit = variant || away ? null : (product.priceWithoutKit ?? null);
  const [kitDeclined, setKitDeclined] = useState(false);
  const withoutKit = kitDeclined && priceWithoutKit !== null;
  const price = withoutKit ? priceWithoutKit : (variant?.price ?? product.price);
  const oldPrice = withoutKit ? 0 : ((variant ? variant.oldPrice : product.oldPrice) ?? 0);
  const hasOld = oldPrice > price;
  const percent = hasOld ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;

  // Остаток вида в штуках API не отдаёт — у товара с видами только «есть / нет».
  const own = getStockState(product);
  const stock = !variant || own === "order" ? own : variant.inStock ? "many" : "none";
  const earned = stock === "none" ? 0 : bonusFor(bonus, { price, hasOld: hasOld || (withoutKit && (product.oldPrice ?? 0) > product.price), earnsBonus: product.earnsBonus });
  const noKitId = `${product.id}~nokit`;
  const cartId = withoutKit ? noKitId : (variant?.id ?? product.id);
  const qty = useCartItemById(cartId)?.qty ?? 0;
  // Остаток один на обе цены: с комплектом и без.
  const otherQty = useCartItemById(withoutKit ? product.id : noKitId)?.qty ?? 0;
  const canAdd = variant || stock === "order" || stock === "unknown" || qty + otherQty < (product.quantity ?? 0);
  const changeCartAmount = useChangeCartAmount();
  const wished = useIsWishlisted(product.id);
  const toggleWishlist = useToggleWishlist();

  const ownPhotos = product.photos ?? asPhotos(product.images);
  const variantImages = variant?.images.filter(Boolean) ?? [];
  // Без своих фото вид наследует фото товара — тогда берём их большие размеры.
  const ownVariantPhotos = variantImages.some((url) => !ownPhotos.some((p) => p.thumb === url));
  const photos = ownVariantPhotos ? asPhotos(variantImages) : ownPhotos;

  const orderTitle = withoutKit ? t("titleWithoutKit", { title }) : title;
  const setQty = (next: number) =>
    changeCartAmount({
      id: cartId,
      slug: product.slug,
      price,
      name: orderTitle,
      imgUrl: photos[0]?.thumb ?? product.thumbnail,
      qty: next,
      branchId: shownBranchId,
      productId: String(product.id),
      variantId: variant?.id ?? null,
      ...(withoutKit ? { withoutKit: true } : {}),
    });

  const whatsapp = buildProductWhatsAppOrderUrl({
    title: orderTitle,
    qty: qty || 1,
    priceLabel: formatCurrency(price, 0),
    slug: product.slug,
    branchName: showBranch ? branchName : undefined,
    phone: storePhone,
  });

  const installmentUrl = buildInstallmentWhatsAppUrl({ title: orderTitle, priceLabel: formatCurrency(price, 0), slug: product.slug, phone: storePhone });

  const variantAttributes = variant?.attributes?.length ? variant.attributes : undefined;
  const { specs, notes } = productContent(product.title, [...(variantAttributes ?? []), ...(product.attributes ?? [])]);
  const description = (product.fullDescription ?? "").trim();
  const isHtml = /<[a-z][\s\S]*>/i.test(description);
  const variantText = (variant?.description ?? "").trim();
  const brand = product.brand && product.brand.toLowerCase() !== NOT_A_BRAND ? product.brand : "";
  const compatible = product.compatibleProducts ?? [];

  // Нижняя панель телефона появляется, когда кнопка «В корзину» ушла с экрана.
  const buyRef = useRef<HTMLDivElement>(null);
  const [barVisible, setBarVisible] = useState(false);
  useEffect(() => {
    const el = buyRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setBarVisible(!entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const stockText =
    stock === "left"
      ? card("left", { count: product.quantity as number })
      : stock === "last" || stock === "order" || stock === "none"
        ? card(stock)
        : stock === "many"
          ? t("inStock")
          : null;

  const sellers = away && !locked ? branchPrices.filter((row) => branches.some((b) => b.id === row.branchId)) : [];

  const cartControl: ReactNode =
    sellers.length > 0 ? (
      <button type="button" className={styles.primary} onClick={() => selectBranch(sellers[0].branchId)}>
        <IconMapPin size={22} stroke={1.8} aria-hidden />
        {tBranch("buyIn", { store: sellers[0].branchName })}
      </button>
    ) : stock === "none" || away ? (
      <button type="button" className={styles.primary} onClick={() => openChat(tChat("about", { title }))}>
        <IconSparkles size={20} aria-hidden />
        {t("ask")}
      </button>
    ) : qty > 0 ? (
      <div className={styles.stepper} role="group" aria-label={card("inCart", { count: qty })}>
        <button type="button" aria-label={card("minus")} onClick={() => setQty(qty - 1)}>
          <IconMinus size={20} />
        </button>
        <Link href={"/cart" as never}>
          {t("goToCart")}: <span aria-live="polite">{qty}</span>
        </Link>
        <button type="button" aria-label={card("plus")} disabled={!canAdd || waiting} onClick={() => setQty(qty + 1)}>
          <IconPlus size={20} />
        </button>
      </div>
    ) : (
      <button type="button" className={styles.primary} disabled={waiting || (otherQty > 0 && !canAdd)} onClick={() => setQty(1)}>
        <IconShoppingBagPlus size={22} stroke={1.8} aria-hidden />
        {card("addToCart")}
      </button>
    );

  return (
    <div className={styles.root}>
      <div className={styles.top}>
        <Gallery key={photos[0]?.thumb ?? "none"} photos={photos.length ? photos : asPhotos([FALLBACK])} title={title} videoUrl={product.videoUrl} spin={product.spinPhotos} model3d={product.model3d} percent={percent} />

        <div className={styles.info}>
          <div className={styles.titleRow}>
            <div>
              {brand && <p className={styles.brand}>{brand}</p>}
              <h1>{title}</h1>
            </div>
            <button
              type="button"
              className={wished ? `${styles.fav} ${styles.favOn}` : styles.fav}
              aria-pressed={wished}
              aria-label={card(wished ? "unfav" : "fav")}
              onClick={() =>
                toggleWishlist({ id: product.id, slug: product.slug, title: product.title, price: product.price, imgUrl: product.thumbnail })
              }
            >
              {wished ? <IconHeartFilled size={24} /> : <IconHeart size={24} stroke={1.8} />}
            </button>
          </div>

          {away && activeBranch && <p className={`${styles.stock} ${styles.stockNone}`}>{tBranch("notInStore", { store: activeBranch.name })}</p>}
          {stockText && !away && <p className={stock === "none" ? `${styles.stock} ${styles.stockNone}` : styles.stock}>{stockText}</p>}

          <p className={styles.price}>
            <b>{formatCurrency(price, 0)}</b>
            {hasOld && <del>{formatCurrency(oldPrice, 0)}</del>}
          </p>
          {price > 0 && <p className={styles.priceNote}>{t("priceNote")}</p>}
          {earned > 0 && (
            <p className={styles.bonus}>
              <IconCoin size={20} aria-hidden />
              {t("bonus", { count: earned, sum: earned.toLocaleString("ru-RU") })}
            </p>
          )}
          {showBranch && branchName && <p className={styles.branch}>{tBranch("priceFor", { branch: branchName })}</p>}

          {variant && variants.length > 1 && (
            <VariantPicker variants={variants} selected={variant} label={t("options")} onSelect={setVariantId} />
          )}

          {priceWithoutKit !== null && (
            <fieldset className={styles.variants}>
              <legend>{t("kitChoice")}</legend>
              <label>
                <input type="radio" name="kit" checked={!withoutKit} onChange={() => setKitDeclined(false)} />
                <span>
                  {t("withKit")}
                  <small>{kitItems}</small>
                </span>
                <b>{formatCurrency(product.price, 0)}</b>
              </label>
              <label>
                <input type="radio" name="kit" checked={withoutKit} onChange={() => setKitDeclined(true)} />
                <span>{t("withoutKit")}</span>
                <b>{formatCurrency(priceWithoutKit, 0)}</b>
              </label>
            </fieldset>
          )}

          <div className={styles.buy} ref={buyRef}>
            {cartControl}
          </div>
          <div className={styles.contact}>
            {stock !== "none" && (
              <button type="button" onClick={() => openChat(tChat("about", { title }))}>
                <IconSparkles size={20} aria-hidden />
                {t("ask")}
              </button>
            )}
            <a href={whatsapp} target="_blank" rel="noopener noreferrer">
              <IconBrandWhatsapp size={20} aria-hidden />
              {t("whatsapp")}
            </a>
            <ProductShareButton title={title} text={`${title}. ${formatCurrency(price, 0)}`} slug={product.slug} />
          </div>

          <ul className={styles.terms}>
            {kitItems && priceWithoutKit === null && (
              <li>
                <IconGift size={24} stroke={1.7} aria-hidden />
                <span>
                  <b>{t("kit")}</b>
                  {kitItems}
                </span>
              </li>
            )}
            <li>
              <IconMapPin size={24} stroke={1.7} aria-hidden />
              <span>
                <b>{t("pickup")}</b>
                {branchParam ? (activeBranch?.address || tBranch("pickupText")) : t("pickupText")}
              </span>
            </li>
            <li>
              <IconTruckDelivery size={24} stroke={1.7} aria-hidden />
              <span>
                <b>{t("delivery")}</b>
                {t("deliveryText")}. <Link href={"/dostavka" as never}>{t("deliveryLink")}</Link>
              </span>
            </li>
            {stock !== "none" && price > 0 && (
              <li>
                <IconCreditCard size={24} stroke={1.7} aria-hidden />
                <span>
                  <b>{t("installment")}</b>
                  {t("installmentText")}{" "}
                  <a href={installmentUrl} target="_blank" rel="noopener noreferrer">
                    {t("installmentLink")}
                  </a>
                </span>
              </li>
            )}
            {warranty && (
              <li>
                <IconShieldCheck size={24} stroke={1.7} aria-hidden />
                <span>
                  <b>{t("warranty")}</b>
                  {warranty}
                </span>
              </li>
            )}
          </ul>
          {(branchPrices.length > 1 || away) && <BranchPricesList branchPrices={branchPrices} variantId={variant?.id} />}
        </div>
      </div>

      {(specs.length > 0 || notes.length > 0 || description || variantText) && (
        <div className={styles.details}>
          {(specs.length > 0 || notes.length > 0) && (
            <section className={styles.panel} aria-labelledby="product-specs">
              <h2 id="product-specs">{t("specs")}</h2>
              <dl>
                {specs.map(({ name, value }) => (
                  <div key={`${name}-${value}`}>
                    <dt>{name}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              {notes.length > 0 && (
                <ul>
                  {notes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              )}
            </section>
          )}
          {(description || variantText) && (
            <section className={styles.panel} aria-labelledby="product-description">
              <h2 id="product-description">{t("description")}</h2>
              {isHtml ? (
                <div className={styles.text} dangerouslySetInnerHTML={{ __html: description }} />
              ) : (
                <p className={styles.text}>{description}</p>
              )}
              {variantText && (
                <>
                  <h3>{t("variant")}</h3>
                  <p className={styles.text}>{variantText}</p>
                </>
              )}
            </section>
          )}
        </div>
      )}

      <Row id="product-compatible" title={t(product.specs?.kind ? "compatiblePrinter" : "compatibleSupply")} products={compatible} />
      <Row id="product-together" title={t("together")} products={together.filter((p) => !compatible.some((c) => c.id === p.id))} />
      <Row id="product-similar" title={t("similar")} products={similar} />

      <div className={styles.bar} data-visible={barVisible || undefined} inert={!barVisible}>
        <p>
          <b>{formatCurrency(price, 0)}</b>
          {hasOld && <del>{formatCurrency(oldPrice, 0)}</del>}
        </p>
        {cartControl}
      </div>
    </div>
  );
}
