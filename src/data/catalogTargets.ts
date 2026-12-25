/**
 * Что показывать по адресам меню. Адреса (/catalog/laptops…) менять нельзя —
 * они в sitemap, а категории в CRM называются иначе (noutbuki, printery):
 * без этой таблицы все разделы меню были пустыми.
 *
 * Адреса, которых здесь нет (/catalog/noutbuki, /catalog/proektory…), — это
 * сами категории CRM, они открываются как есть.
 */
export type CatalogTarget = {
  category?: string;
  brand?: string;
  q?: string;
  minPrice?: number;
  maxPrice?: number;
  label?: string;
  /** Вид техники: «printer» — принтеры и МФУ из всех категорий CRM. */
  kind?: string;
  ram?: string;
  print?: string;
  color?: string;
  wifi?: string;
  ciss?: string;
};

const LAPTOPS = "noutbuki";
const SUPPLIES = "rashodnik-dlya-pechati";
const PARTS = "komplektuyuschie";
const NETWORK = "setevoe-oborudovanie";

export const CATALOG_TARGETS: Record<string, CatalogTarget> = {
  "/catalog/laptops": { category: LAPTOPS },
  "/catalog/laptops/brands": { category: LAPTOPS },
  "/catalog/laptops/office": { category: LAPTOPS },
  "/catalog/laptops/study": { category: LAPTOPS, maxPrice: 45000 },
  "/catalog/laptops/budget": { category: LAPTOPS, maxPrice: 40000 },
  "/catalog/laptops/business": { category: LAPTOPS, q: "EliteBook" },
  "/catalog/laptops/design": { category: LAPTOPS, ram: "16" },
  "/catalog/laptops/premium": { category: LAPTOPS, minPrice: 60000 },
  "/catalog/laptops/ssd": { category: LAPTOPS, q: "SSD" },
  "/catalog/laptops/touch": { category: LAPTOPS, q: "сенсорный" },
  "/catalog/laptops/gaming": { category: LAPTOPS, q: "RTX" },
  "/catalog/laptops/gaming-budget": { category: LAPTOPS, q: "RTX", maxPrice: 80000 },
  "/catalog/laptops/gaming-pro": { category: LAPTOPS, q: "RTX", minPrice: 80000 },
  "/catalog/laptops/rtx-3050": { category: LAPTOPS, q: "RTX 3050" },
  "/catalog/laptops/rtx-4050": { category: LAPTOPS, q: "RTX 4050" },
  "/catalog/laptops/rtx-4060": { category: LAPTOPS, q: "RTX 4060" },
  "/catalog/laptops/hp": { category: LAPTOPS, brand: "HP" },
  "/catalog/laptops/dell": { category: LAPTOPS, brand: "DELL" },
  "/catalog/laptops/lenovo": { category: LAPTOPS, brand: "Lenovo" },
  "/catalog/laptops/acer": { category: LAPTOPS, brand: "Acer" },
  "/catalog/laptops/asus": { category: LAPTOPS, brand: "ASUS" },
  "/catalog/laptops/msi": { category: LAPTOPS, brand: "MSI" },

  // Принтеры лежат в двух категориях CRM («Принтеры», «Офисная техника»),
  // поэтому раздел — по виду техники, а не по категории.
  "/catalog/printers": { kind: "printer" },
  "/catalog/printers/office": { category: "ofisnaya-tehnika" },
  "/catalog/printers/mfu": { kind: "printer", q: "МФУ" },
  "/catalog/printers/mfu-office": { kind: "printer", q: "МФУ" },
  "/catalog/printers/mfu-business": { kind: "printer", q: "МФУ", minPrice: 20000 },
  "/catalog/printers/home": { kind: "printer", ciss: "yes", maxPrice: 25000 },
  "/catalog/printers/inkjet": { kind: "printer", print: "inkjet" },
  "/catalog/printers/laser": { kind: "printer", print: "laser" },
  // В меню это «Монохромные лазерные» и «Цветные лазерные».
  "/catalog/printers/mono": { kind: "printer", color: "mono", print: "laser" },
  "/catalog/printers/color": { kind: "printer", color: "color", print: "laser" },
  "/catalog/printers/wifi": { kind: "printer", wifi: "yes" },
  "/catalog/printers/photo": { kind: "printer", q: "фото" },
  "/catalog/printers/epson": { kind: "printer", brand: "Epson" },
  "/catalog/printers/canon": { kind: "printer", brand: "Canon" },

  "/catalog/supplies": { category: SUPPLIES },
  "/catalog/supplies/ink": { category: SUPPLIES, q: "чернила" },
  "/catalog/supplies/cartridge": { category: SUPPLIES, q: "картридж" },
  "/catalog/supplies/toner": { category: SUPPLIES, q: "тонер" },

  "/catalog/accessories": { category: "aksessuary" },
  "/catalog/peripherals": { category: "periferiya" },
  "/catalog/peripherals/mouse": { q: "мыш" },
  "/catalog/peripherals/keyboard": { q: "клавиатура" },
  "/catalog/peripherals/headphones": { q: "наушники" },
  "/catalog/peripherals/speakers": { q: "колонки" },
  "/catalog/stands": { q: "подставка" },
  "/catalog/bags": { q: "сумка" },
  "/catalog/webcams": { q: "веб-камера" },

  "/catalog/components": { category: PARTS },
  "/catalog/components/core": { category: PARTS },
  "/catalog/components/gpu": { category: PARTS, q: "GeForce" },
  "/catalog/components/ssd": { category: PARTS, q: "Western Digital" },

  "/catalog/network": { category: NETWORK },
  "/catalog/network/wifi": { category: NETWORK },
  "/catalog/network/router": { q: "TL-WR" },
  "/catalog/network/adapter": { q: "Wi-Fi адаптер" },
  "/catalog/network/usb": { q: "USB" },
  "/catalog/network/hdmi": { q: "HDMI" },
  "/catalog/network/typec": { q: "Type-C" },
  "/catalog/network/cables": { q: "кабель" },

  "/catalog/sale": { label: "sale" },
  "/catalog/all": {},
};
