"use client";

import dynamic from "next/dynamic";
import {
  Component,
  useCallback,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useTranslations } from "next-intl";
import {
  IconArrowsExchange,
  IconBrandWhatsapp,
  IconChevronRight,
  IconMinus,
  IconPlus,
  IconRotate,
  IconShoppingBagPlus,
  IconSparkles,
  IconX,
} from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@i18n/navigation";
import Spin from "@component/spin/Spin";
import ProductCard, { getStockState } from "@component/product-card";
import { useBranch, useBranchPrice } from "@context/BranchContext";
import { useCartItemById, useChangeCartAmount } from "@hook/useCart";
import useCurrency from "@hook/useCurrency";
import { useSpecs } from "@hook/useSpecs";
import { useStoreWhatsAppPhone } from "@hook/useStoreWhatsAppPhone";
import type Product from "@models/product.model";
import { resolveWhatsAppPhone } from "@lib/storeBrand";
import { storefrontProductQueryOptions } from "@utils/__api__/storefront";
import { openChat } from "@utils/openChat";
import { useBranchPricesStore } from "../../store/branchPrices.store";
import { useThemeStore } from "../../store/themeStore";
import CompareDialog from "./CompareDialog";
import type { SceneControls, SceneZone } from "./Scene";
import type { HallZone, HallZoneKey } from "./zones";
import styles from "./Hall.module.css";

// three.js — отдельный кусок: грузится только здесь и только в браузере с WebGL.
const Scene = dynamic(() => import("./Scene"), { ssr: false });

const MAX_COMPARE = 3;
/** Сколько моделей стоит в отделе, чьих товаров ещё нет в CRM. */
const SHOWROOM_SIZE = 6;
const showroomId = (key: HallZoneKey, i: number) => `showroom-${key}-${i}`;

/** Высота панели — в --panel сцены: кадр 3D встаёт над ней целиком. */
const measurePanel = (panel: HTMLDivElement | null) => {
  const stage = panel?.parentElement;
  if (!panel || !stage) return;
  const observer = new ResizeObserver(() =>
    stage.style.setProperty("--panel", `${panel.offsetHeight}px`),
  );
  observer.observe(panel);
  return () => observer.disconnect();
};

let webgl: boolean | undefined;
const hasWebGL = () => {
  if (webgl === undefined) {
    const gl = document.createElement("canvas").getContext("webgl2");
    webgl = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return webgl;
};
const never = () => () => {};

/** Модель не загрузилась или видеокарта отказала — остаётся обычный каталог ниже. */
class SceneBoundary extends Component<
  { children: ReactNode; onFail: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function Hall({ zones }: { zones: HallZone[] }) {
  const t = useTranslations("hall");
  const formatCurrency = useCurrency();
  const isDark = useThemeStore((s) => s.isDark);
  const { branchParam } = useBranch();
  const branchPrices = useBranchPricesStore((s) =>
    branchParam ? s.prices[branchParam] : undefined,
  );
  const supported = useSyncExternalStore(never, hasWebGL, () => true);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [compare, setCompare] = useState<Product[]>([]);
  const [comparing, setComparing] = useState(false);
  const [spinView, setSpinView] = useState({ turns: 0, zoom: 1 });
  const controls = useRef<SceneControls>(null);
  const stage = useRef<HTMLDivElement>(null);

  const sceneZones = useMemo<SceneZone[]>(
    () =>
      zones.map((zone) => ({
        key: zone.key,
        model: zone.model,
        title: t(`zones.${zone.key}`),
        items: zone.products.length
          ? zone.products.map((p) => ({
              id: String(p.id),
              title: p.title,
              price: formatCurrency(
                branchPrices?.[String(p.id)]?.price ?? p.price,
                0,
              ),
              photo: p.thumbnail,
            }))
          : Array.from({ length: SHOWROOM_SIZE }, (_, i) => ({
              id: showroomId(zone.key, i),
              title: t(`zones.${zone.key}`),
              price: t("askPrice"),
              photo: null,
            })),
      })),
    [zones, t, formatCurrency, branchPrices],
  );

  const zone = zones[active];
  const selected = zone.products.find((p) => String(p.id) === selectedId);
  const show3d = supported && !failed;
  // Товар снят по кругу — вместо общей модели показываем его самого.
  const { data: details } = useQuery({
    ...storefrontProductQueryOptions(selected?.slug ?? "", branchParam),
    enabled: !!selected?.hasSpin,
  });
  const spin =
    selected?.hasSpin && details?.product.id === selected.id
      ? details.product.spinPhotos
      : undefined;

  const goTo = useCallback(
    (index: number) => {
      if (index < 0 || index >= zones.length) return;
      setActive(index);
      setSelectedId(null);
    },
    [zones.length],
  );
  const close = useCallback(() => setSelectedId(null), []);
  const select = useCallback((id: string | null) => {
    setSpinView({ turns: 0, zoom: 1 });
    setSelectedId(id);
  }, []);
  const zoomBy = (factor: number) => {
    controls.current?.zoom(factor);
    setSpinView((v) => ({
      ...v,
      zoom: Math.min(3, Math.max(1, v.zoom * factor)),
    }));
  };
  const fail = useCallback(() => setFailed(true), []);
  const markReady = useCallback(() => setReady(true), []);

  const toggleCompare = (product: Product) =>
    setCompare((list) =>
      list.some((p) => p.id === product.id)
        ? list.filter((p) => p.id !== product.id)
        : [...list, product].slice(-MAX_COMPARE),
    );

  return (
    <div className={styles.root}>
      <header className={styles.head}>
        <h1>{t("title")}</h1>
        <p>{show3d ? t("intro") : t("noWebgl")}</p>
      </header>

      {show3d && (
        <section aria-label={t("title")}>
          <div
            className={styles.chips}
            role="group"
            aria-label={t("departments")}
          >
            {zones.map((z, i) => (
              <button
                key={z.key}
                type="button"
                aria-pressed={i === active}
                onClick={() => goTo(i)}
              >
                {t(`zones.${z.key}`)}
              </button>
            ))}
          </div>

          <div
            ref={stage}
            className={styles.stage}
            onKeyDown={(e) => {
              if (e.key === "Escape") close();
            }}
          >
            {/* Для чтения с экрана и клавиатуры — те же товары списком под залом. */}
            <div
              className={styles.canvas}
              aria-hidden
              data-ready={ready || undefined}
            >
              <SceneBoundary onFail={fail}>
                <Scene
                  zones={sceneZones}
                  active={active}
                  selectedId={selectedId}
                  dark={isDark}
                  controls={controls}
                  onSelect={select}
                  onZone={goTo}
                  onReady={markReady}
                  onFail={fail}
                />
              </SceneBoundary>
            </div>
            {!ready && (
              <p className={styles.loading} role="status">
                {t("loading")}
              </p>
            )}

            {selectedId && (
              <>
                {selected && spin && (
                  <div className={styles.real}>
                    <div>
                      <Spin
                        key={selected.id}
                        frames={spin}
                        title={selected.title}
                        poster={selected.thumbnail}
                        turns={spinView.turns}
                        zoom={spinView.zoom}
                      />
                    </div>
                  </div>
                )}
                <div className={styles.tools}>
                  <button
                    type="button"
                    aria-label={t("rotate")}
                    onClick={() => {
                      controls.current?.rotate();
                      setSpinView((v) => ({ ...v, turns: v.turns + 1 }));
                    }}
                  >
                    <IconRotate size={22} />
                  </button>
                  <button
                    type="button"
                    aria-label={t("zoomIn")}
                    onClick={() => zoomBy(1.25)}
                  >
                    <IconPlus size={22} />
                  </button>
                  <button
                    type="button"
                    aria-label={t("zoomOut")}
                    onClick={() => zoomBy(0.8)}
                  >
                    <IconMinus size={22} />
                  </button>
                </div>
                <div
                  ref={measurePanel}
                  className={styles.panel}
                  data-covers-chat
                  role="group"
                  aria-label={selected?.title ?? t(`zones.${zone.key}`)}
                >
                  <button
                    type="button"
                    className={styles.close}
                    aria-label={t("back")}
                    onClick={close}
                  >
                    <IconX size={22} />
                  </button>
                  {selected ? (
                    <ProductPanel
                      product={selected}
                      compared={compare.some((p) => p.id === selected.id)}
                      onCompare={() => toggleCompare(selected)}
                    />
                  ) : (
                    <AskPanel zoneKey={zone.key} />
                  )}
                </div>
              </>
            )}
          </div>

          <p className={styles.hint}>{t("hint")}</p>

          {compare.length > 0 && (
            <div className={styles.tray}>
              <span>{t("compareCount", { count: compare.length })}</span>
              <button type="button" onClick={() => setCompare([])}>
                {t("compareClear")}
              </button>
              <button
                type="button"
                className={styles.trayGo}
                disabled={compare.length < 2}
                onClick={() => setComparing(true)}
              >
                {t(compare.length < 2 ? "compareMore" : "compareOpen")}
              </button>
            </div>
          )}
        </section>
      )}

      {zones.map((z) => (
        <section
          key={z.key}
          className={styles.zone}
          aria-labelledby={`hall-${z.key}`}
        >
          <header>
            <h2 id={`hall-${z.key}`}>{t(`zones.${z.key}`)}</h2>
            {z.products.length > 0 && (
              <Link href={z.href as never}>
                {t("all")}
                <IconChevronRight size={18} aria-hidden />
              </Link>
            )}
          </header>
          {z.products.length > 0 ? (
            <div className={styles.row}>
              {z.products.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  sizes="(max-width: 900px) 170px, 240px"
                />
              ))}
            </div>
          ) : (
            <div className={styles.askCard}>
              <AskPanel zoneKey={z.key} plain />
            </div>
          )}
        </section>
      ))}

      {comparing && (
        <CompareDialog products={compare} onClose={() => setComparing(false)} />
      )}
    </div>
  );
}

/** Отдел без карточек в CRM: цен не знаем — отвечает менеджер. */
function AskPanel({
  zoneKey,
  plain = false,
}: {
  zoneKey: HallZoneKey;
  plain?: boolean;
}) {
  const t = useTranslations("hall");
  const phone = useStoreWhatsAppPhone();
  const name = t(`zones.${zoneKey}`);
  const message = t("askMessage", { name });
  return (
    <>
      {!plain && <h2>{name}</h2>}
      <p className={styles.askText}>{t("askText")}</p>
      <div className={styles.actions}>
        <a
          className={styles.whatsapp}
          href={`https://wa.me/${resolveWhatsAppPhone(phone)}?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <IconBrandWhatsapp size={20} aria-hidden />
          WhatsApp
        </a>
        <button
          type="button"
          className={styles.soft}
          onClick={() => openChat(message)}
        >
          <IconSparkles size={20} aria-hidden />
          {t("ask")}
        </button>
      </div>
    </>
  );
}

function ProductPanel({
  product,
  compared,
  onCompare,
}: {
  product: Product;
  compared: boolean;
  onCompare: () => void;
}) {
  const t = useTranslations("hall");
  const card = useTranslations("card");
  const formatCurrency = useCurrency();
  const { summary } = useSpecs();
  const { activeBranch } = useBranch();
  const { price, oldPrice } = useBranchPrice(
    product.id,
    product.price,
    product.oldPrice,
  );
  const qty = useCartItemById(product.id)?.qty ?? 0;
  const changeCartAmount = useChangeCartAmount();
  const stock = getStockState(product);
  const canAdd =
    stock === "order" || stock === "unknown" || qty < (product.quantity ?? 0);
  const specLine = summary(product.specs);
  const setQty = (next: number) =>
    changeCartAmount({
      id: product.id,
      slug: product.slug,
      price,
      name: product.title,
      imgUrl: product.thumbnail,
      qty: next,
      branchId: activeBranch?.id ?? null,
    });

  return (
    <>
      <p className={styles.price}>
        <b>{formatCurrency(price, 0)}</b>
        {!!oldPrice && oldPrice > price && (
          <del>{formatCurrency(oldPrice, 0)}</del>
        )}
      </p>
      <h2>{product.title}</h2>
      {specLine && <p className={styles.spec}>{specLine}</p>}
      <p className={styles.stock}>
        {stock === "left"
          ? card("left", { count: product.quantity as number })
          : stock === "last" || stock === "order"
            ? card(stock)
            : t("inStock")}
      </p>
      <div className={styles.actions}>
        {qty > 0 ? (
          <div
            className={styles.stepper}
            role="group"
            aria-label={card("inCart", { count: qty })}
          >
            <button
              type="button"
              aria-label={card("minus")}
              onClick={() => setQty(qty - 1)}
            >
              <IconMinus size={20} />
            </button>
            <span aria-live="polite">{qty}</span>
            <button
              type="button"
              aria-label={card("plus")}
              disabled={!canAdd}
              onClick={() => setQty(qty + 1)}
            >
              <IconPlus size={20} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            className={styles.primary}
            onClick={() => setQty(1)}
          >
            <IconShoppingBagPlus size={20} aria-hidden />
            {card("addToCart")}
          </button>
        )}
        <Link
          href={`/product/${product.slug}` as never}
          className={styles.soft}
        >
          {t("openCard")}
        </Link>
        <button
          type="button"
          className={styles.soft}
          aria-pressed={compared}
          onClick={onCompare}
        >
          <IconArrowsExchange size={20} aria-hidden />
          {t(compared ? "compareRemove" : "compareAdd")}
        </button>
      </div>
    </>
  );
}
