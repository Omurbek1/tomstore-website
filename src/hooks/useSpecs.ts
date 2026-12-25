import { useTranslations } from "next-intl";
import type { ProductSpecs } from "@models/product.model";

/** Подписи характеристик: в API — коды («16», «inkjet»), здесь — слова. */
export const useSpecs = () => {
  const t = useTranslations("specs");
  const size = (value: string) => {
    const n = Number(value);
    return n >= 1024 ? t("tb", { n: n / 1024 }) : t("gb", { n });
  };

  const valueLabel = (key: string, value: string): string => {
    if (key === "ram" || key === "ssd") return size(value);
    if (key === "screen") return `${value}"`;
    if (value === "yes") return t("yes");
    if (key === "gpu" && value === "integrated") return t("integrated");
    if (key === "print" && ["inkjet", "laser", "thermal"].includes(value)) return t(value as "inkjet");
    if (key === "color" && ["color", "mono"].includes(value)) return t(value as "color");
    return value;
  };

  const nameLabel = (key: string) => t(`name.${key}` as "name.cpu");

  /** 2–3 главные характеристики одной строкой для карточки. */
  const summary = (specs?: ProductSpecs): string => {
    if (!specs) return "";
    const parts = specs.cpu
      ? [
          specs.cpu,
          specs.gpu && specs.gpu !== "integrated" ? specs.gpu : "",
          specs.ram && size(specs.ram),
          specs.ssd && t("ssdShort", { v: size(specs.ssd) }),
        ]
      : [
          specs.print && valueLabel("print", specs.print),
          specs.color && t(specs.color === "mono" ? "monoPrint" : "colorPrint"),
          specs.wifi && "Wi-Fi",
          specs.ciss && t("cissShort"),
        ];
    return parts.filter(Boolean).slice(0, 3).join(" · ");
  };

  return { valueLabel, nameLabel, summary };
};
