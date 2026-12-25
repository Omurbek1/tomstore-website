import type { StorefrontBonusTerms } from "@utils/__api__/storefront";

/**
 * Сколько бонусов вернётся за покупку — по тем же правилам, что у кассы CRM
 * (loyalty/bonus-rules computeEarn): вниз до целого, от минимальной суммы, на
 * товар со скидкой — только если это разрешено. 0 — не показываем.
 */
export const bonusFor = (
  terms: StorefrontBonusTerms | null,
  item: { price: number; hasOld: boolean; earnsBonus?: boolean },
): number => {
  if (!terms || !item.earnsBonus || !(item.price > 0)) return 0;
  if (item.price < terms.minOrderToEarn) return 0;
  if (item.hasOld && !terms.earnOnDiscounted) return 0;
  return Math.max(0, Math.floor((item.price * terms.percent) / 100));
};
