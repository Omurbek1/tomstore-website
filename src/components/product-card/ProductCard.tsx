"use client";

import { useTranslations } from "next-intl";
import { IconHeart, IconHeartFilled, IconMinus, IconPlus, IconShoppingBagPlus, IconSparkles } from "@tabler/icons-react";
import { Link } from "@i18n/navigation";
import NextImage from "@component/NextImage";
import { useBranch } from "@context/BranchContext";
import { useCartItemById, useChangeCartAmount } from "@hook/useCart";
import { useIsWishlisted, useToggleWishlist } from "@hook/useWishlist";
import useCurrency from "@hook/useCurrency";
import { openChat } from "@utils/openChat";
import type Product from "@models/product.model";
import { useSpecs } from "@hook/useSpecs";
import styles from "./ProductCard.module.css";

const FALLBACK = "/assets/images/products/no-photo.webp";
const LOW_STOCK = 5;

export type CardProduct = Pick<Product, "id" | "slug" | "title" | "price" | "thumbnail"> &
  Partial<Pick<Product, "oldPrice" | "quantity" | "availabilityLabel" | "specs" | "soldInBranch" | "kit" | "priceWithoutKit">>;

type Props = {
  product: CardProduct;
  priority?: boolean;
  sizes?: string;
};

/**
 * Остаток — только из CRM. «Под заказ» бэкенд ставит сам, когда своих нет,
 * но товар есть у поставщика; ноль без этой пометки — «Нет в наличии».
 */
export const getStockState = ({ quantity, availabilityLabel }: Partial<CardProduct>) => {
  if (availabilityLabel === "Под заказ") return "order" as const;
  if (quantity === undefined) return "unknown" as const;
  if (quantity <= 0) return "none" as const;
  if (quantity === 1) return "last" as const;
  return quantity <= LOW_STOCK ? ("left" as const) : ("many" as const);
};

/** Карточка товара — одна на весь сайт: главная, каталог, похожие, избранное. */
export default function ProductCard({ product, priority = false, sizes }: Props) {
  const { id, slug, title, thumbnail } = product;
  const t = useTranslations("card");
  const tChat = useTranslations("chat");
  const tBranch = useTranslations("branch");
  const formatCurrency = useCurrency();
  const { activeBranch } = useBranch();
  const { price, oldPrice } = product;
  const cartItem = useCartItemById(id);
  const changeCartAmount = useChangeCartAmount();
  const toggleWishlist = useToggleWishlist();
  const wished = useIsWishlisted(id);

  const hasOld = !!oldPrice && oldPrice > price;
  const percent = hasOld ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;
  const stock = getStockState(product);
  // Избранное хранит и товары других магазинов: здесь их не купить.
  const away = product.soldInBranch === false;
  const { summary } = useSpecs();
  const specLine = summary(product.specs);
  const qty = cartItem?.qty ?? 0;
  // Больше остатка не набрать; у «Под заказ» и без данных об остатке предела нет.
  const canAdd = stock === "order" || stock === "unknown" || qty < (product.quantity ?? 0);

  const setQty = (next: number) =>
    changeCartAmount({
      id,
      slug,
      price,
      name: title,
      imgUrl: thumbnail,
      qty: next,
      branchId: activeBranch?.id ?? null,
    });

  const stockText = away
    ? tBranch("notHere")
    : stock === "left"
      ? t("left", { count: product.quantity as number })
      : stock === "last" || stock === "order" || stock === "none"
        ? t(stock)
        : null;

  return (
    <article className={styles.card}>
      <div className={styles.media}>
        <NextImage
          src={thumbnail || FALLBACK}
          alt={title}
          fill
          priority={priority}
          loading={priority ? undefined : "lazy"}
          fallbackSrc={FALLBACK}
          sizes={sizes ?? "(max-width: 600px) 46vw, (max-width: 1100px) 30vw, 260px"}
          style={{ objectFit: "contain" }}
        />
        {percent > 0 && <span className={styles.badge}>−{percent}%</span>}
        <button
          type="button"
          className={wished ? `${styles.fav} ${styles.favOn}` : styles.fav}
          aria-label={`${t(wished ? "unfav" : "fav")}: ${title}`}
          aria-pressed={wished}
          onClick={() => toggleWishlist({ id, slug, title, price, imgUrl: thumbnail })}
        >
          {wished ? <IconHeartFilled size={22} /> : <IconHeart size={22} stroke={1.8} />}
        </button>
      </div>

      <p className={styles.price}>
        <b>{formatCurrency(price, 0)}</b>
        {hasOld && <del>{formatCurrency(oldPrice, 0)}</del>}
      </p>

      {/* Ссылка растянута на всю карточку (::after), кнопки — поверх неё. */}
      <h3 className={styles.title}>
        <Link href={`/product/${slug}` as never}>{title}</Link>
      </h3>

      {specLine && <p className={styles.specs}>{specLine}</p>}

      {!!product.kit?.length && (
        <p className={styles.kit}>
          <span>{t("kit", { items: product.kit.map((item) => item.name).join(", ") })}</span>
          {product.priceWithoutKit && !away ? <b>{t("withoutKit", { price: formatCurrency(product.priceWithoutKit, 0).replace(/\s/g, "\u00a0") })}</b> : null}
        </p>
      )}

      <p className={away || stock === "none" ? `${styles.stock} ${styles.stockNone}` : styles.stock}>{stockText}</p>

      <div className={styles.actions}>
        {away ? (
          <Link href={`/product/${slug}` as never} className={styles.askButton} aria-label={`${tBranch("whereToBuy")}: ${title}`}>
            {tBranch("whereToBuy")}
          </Link>
        ) : stock === "none" ? (
          <button type="button" className={styles.askButton} onClick={() => openChat(tChat("similar", { title }))} aria-label={`${t("ask")}: ${title}`}>
            <IconSparkles size={18} aria-hidden />
            {t("ask")}
          </button>
        ) : qty > 0 ? (
          <div className={styles.stepper} role="group" aria-label={t("inCart", { count: qty })}>
            <button type="button" onClick={() => setQty(qty - 1)} aria-label={`${t("minus")}: ${title}`}>
              <IconMinus size={18} />
            </button>
            <span aria-live="polite">{qty}</span>
            <button type="button" onClick={() => setQty(qty + 1)} disabled={!canAdd} aria-label={`${t("plus")}: ${title}`}>
              <IconPlus size={18} />
            </button>
          </div>
        ) : (
          <button type="button" className={styles.add} onClick={() => setQty(1)} aria-label={`${t("addToCart")}: ${title}`}>
            <IconShoppingBagPlus size={20} stroke={1.8} aria-hidden />
            {t("addToCart")}
          </button>
        )}
      </div>
    </article>
  );
}
