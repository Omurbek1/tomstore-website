"use client";

import { useQueries, type UseQueryResult } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useBranch } from "@context/BranchContext";
import type Product from "@models/product.model";
import { storefrontProductsQueryOptions } from "@utils/__api__/storefront";
import Hall from "./Hall";
import { buildZones, HALL_ZONES, zoneParams, type HallZone } from "./zones";
import styles from "./Hall.module.css";

const combine = (results: Array<UseQueryResult<Product[]>>) =>
  results.some((r) => r.isPending) ? null : buildZones(results.map((r) => r.data ?? []));

/** Зал выбранного магазина: основной приходит с сервера, другой собираем здесь. */
export default function StoreHall({ zones }: { zones: HallZone[] }) {
  const t = useTranslations("hall");
  const { branchParam, resolved } = useBranch();
  const own = useQueries({
    queries: HALL_ZONES.map((zone) => ({
      ...storefrontProductsQueryOptions({ ...zoneParams(zone.params), branch: branchParam }),
      enabled: !!branchParam,
    })),
    combine,
  });
  const shown = branchParam ? own : zones;
  if (!shown || !resolved)
    return (
      <p className={styles.hint} role="status">
        {t("loading")}
      </p>
    );
  // key: другой магазин — другой зал, выбор и сравнение начинаются заново.
  return <Hall key={branchParam ?? "main"} zones={shown} />;
}
