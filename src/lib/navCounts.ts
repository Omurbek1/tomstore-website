import { CATALOG_TARGETS, type CatalogTarget } from "@data/catalogTargets";
import { getStorefrontProxyHeaders } from "@utils/__api__/storefront";

const BACKEND_URL = (
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "http://127.0.0.1:3000"
).replace(/\/+$/, "");

/** Сколько товаров по адресу меню. null — бэкенд не ответил. Кэш — час. */
const countTarget = async (target: CatalogTarget, branch?: string): Promise<number | null> => {
  const query = new URLSearchParams({ pageSize: "1" });
  for (const [key, value] of Object.entries(target)) query.set(key, String(value));
  if (branch) query.set("branch", branch);
  try {
    const res = await fetch(`${BACKEND_URL}/storefront/catalog?${query}`, {
      headers: getStorefrontProxyHeaders(),
      next: { revalidate: 3600, tags: ["storefront"] },
    });
    return res.ok ? Number((await res.json()).total) || 0 : null;
  } catch {
    return null;
  }
};

/** Счётчики для меню и плиток, branch — id магазина. Неизвестные (сбой) не попадают в ответ. */
export const getNavCounts = async (
  paths: string[] = Object.keys(CATALOG_TARGETS),
  branch?: string,
): Promise<Record<string, number>> => {
  const queue = paths.filter((path) => CATALOG_TARGETS[path]);
  const counts: Record<string, number> = {};
  const worker = async () => {
    for (let path = queue.shift(); path; path = queue.shift()) {
      const count = await countTarget(CATALOG_TARGETS[path], branch);
      if (count !== null) counts[path] = count;
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  return counts;
};
