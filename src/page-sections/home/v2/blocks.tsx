import { getTranslations } from "next-intl/server";
import {
  IconChevronRight,
  IconCube,
  IconMapPin,
  IconMessageCircle,
  IconShoppingBagCheck,
  IconSparkles,
  IconTruckDelivery,
} from "@tabler/icons-react";
import { Link } from "@i18n/navigation";
import AskTile from "./AskTile";
import CategoryArt from "./CategoryArt";
import { PickupText, VisitTile, WhatsAppTile } from "./storeBlocks";
import styles from "./Home.module.css";

/** Bento: главный баннер и три быстрых действия. */
export async function Bento({ title }: { title?: string }) {
  const t = await getTranslations("homePage");

  return (
    <section className={styles.bento}>
      <Link href={"/catalog" as never} className={styles.hero}>
        <span className={styles.heroText}>
          <small>{t("eyebrow")}</small>
          <h1>{title || t("title")}</h1>
          <span>{t("subtitle")}</span>
          <strong>
            {t("cta")}
            <IconChevronRight size={18} aria-hidden />
          </strong>
        </span>
        <CategoryArt name="laptops" className={styles.heroArt} />
      </Link>

      <WhatsAppTile />
      <AskTile className={styles.quick}>
        <i>
          <IconSparkles size={24} aria-hidden />
        </i>
        <span>
          <b>{t("askTitle")}</b>
          <small>{t("askText")}</small>
        </span>
      </AskTile>
      <VisitTile />
    </section>
  );
}

/** Вход в 3D-зал: three.js грузится уже там, главная остаётся лёгкой. */
export async function HallBanner() {
  const t = await getTranslations("hall");
  return (
    <Link href={"/3d" as never} className={styles.hall}>
      <i>
        <IconCube size={28} stroke={1.7} aria-hidden />
      </i>
      <span>
        <b>{t("homeTitle")}</b>
        <small>{t("homeText")}</small>
      </span>
      <IconChevronRight size={22} aria-hidden />
    </Link>
  );
}

const ADVANTAGES = [
  { key: "delivery", Icon: IconTruckDelivery },
  { key: "pickup", Icon: IconMapPin },
  { key: "help", Icon: IconMessageCircle },
  { key: "order", Icon: IconShoppingBagCheck },
] as const;

export async function Advantages() {
  const t = await getTranslations("homePage");
  return (
    <section aria-labelledby="home-why">
      <h2 id="home-why" className={styles.heading}>
        {t("why")}
      </h2>
      <ul className={styles.advantages}>
        {ADVANTAGES.map(({ key, Icon }) => (
          <li key={key}>
            <Icon size={28} stroke={1.7} aria-hidden />
            <b>{t(`adv.${key}`)}</b>
            <small>{key === "pickup" ? <PickupText /> : t(`adv.${key}Text`)}</small>
          </li>
        ))}
      </ul>
    </section>
  );
}
