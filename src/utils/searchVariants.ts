const EN = "`qwertyuiop[]asdfghjkl;'zxcvbnm,.";
const RU = "ёйцукенгшщзхъфывапролджэячсмитьбю";

const swap = (text: string, from: string, to: string) =>
  Array.from(text.toLowerCase())
    .map((ch) => {
      const i = from.indexOf(ch);
      return i < 0 ? ch : to[i];
    })
    .join("");

/** Бренды, которые часто пишут кириллицей, а в каталоге они латиницей. */
const BRANDS: Record<string, string> = {
  эпсон: "epson",
  епсон: "epson",
  кэнон: "canon",
  канон: "canon",
  пантум: "pantum",
  асус: "asus",
  айсер: "acer",
  эйсер: "acer",
  асер: "acer",
  леново: "lenovo",
  делл: "dell",
  самсунг: "samsung",
  сяоми: "xiaomi",
  ксиоми: "xiaomi",
  хп: "hp",
  майкрософт: "microsoft",
};

/**
 * Запасные варианты запроса, если по исходному ничего нет: бренд кириллицей
 * («эпсон») и набор не в той раскладке («yjen,er» → «ноутбук»).
 */
export const searchVariants = (query: string): string[] => {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const brand = q
    .split(/\s+/)
    .map((word) => BRANDS[word] ?? word)
    .join(" ");
  const layout = /[а-яё]/.test(q) ? swap(q, RU, EN) : swap(q, EN, RU);
  return Array.from(new Set([brand, layout])).filter((v) => v !== q);
};
