const gray = {
  900: "#2B3445", // Main Text
  800: "#373F50", // Paragraph
  700: "#4B566B",
  600: "#7D879C", // Low Priority form Title/Text
  500: "#AEB4BE",
  400: "#DAE1E7", // Border
  300: "#E3E9EF",
  200: "#F3F5F9", // Line Stroke
  100: "#F6F9FC",
  white: "#FFFFFF"
};

const textColor = {
  hint: gray[700],   // #4B566B — 7:1 on white, was gray[600] (#7D879C, 3.5:1 — failed WCAG AA)
  muted: gray[700],  // #4B566B — 7:1 on white, was gray[600] (#7D879C, 3.5:1 — failed WCAG AA)
  primary: gray[900],
  disabled: gray[400],
  secondary: gray[700]
};

const bodyColor = {
  default: "#f2f3f5",
  paper: gray["white"],
  text: textColor.primary
};

// Бренд — цвета логотипа: синий #0F006E и оранжевый #EF8121.
// На оранжевом фоне текст синий (белый — 2,7:1, не проходит AA).
const primaryColor = {
  light: "#ECEBF6",
  main: "#0f006e",
  dark: "#0A004D",
  text: "#ffffff",
  100: "#F3F2FA",
  200: "#E0DDF2",
  300: "#A9A3D6",
  400: "#6B61B5",
  500: "#0f006e",
  600: "#0D0061",
  700: "#0B0055",
  800: "#0A004D",
  900: "#08003D"
};

const secondaryColor = {
  light: "rgba(15, 0, 110, 0.2)",
  main: "rgba(15, 0, 110, 1)",
  dark: "#303A47",
  text: "#ffffff",
  900: "#041533",
  100: "#F3F6F9"
};

const dark = { main: "#222" };

const warningColor = {
  main: "#FFCD4E",
  text: textColor.primary
};

const errorColor = {
  main: "#d92d20",
  light: "#FDECEA",
  text: textColor.primary
};

const successColor = {
  text: textColor.primary,
  main: "rgba(51, 208, 103, 1)",
  light: "rgba(51, 208, 103, 0.15)"
};

const defaultColor = {
  main: textColor.primary,
  dark: textColor.primary,
  text: textColor.primary,
  light: textColor.secondary
};

const paste = {
  50: "#F5F5F5",
  100: "#DDFBF1",
  main: "#4BB4B4"
};

const marron = {
  50: "#f3f5f9",
  100: "#F6F2ED",
  main: "#BE7374"
};

export const blue = {
  100: "#DBF0FE",
  200: "#B8DEFE",
  300: "#94C9FE",
  400: "#7AB6FD",
  500: "#4E97FD",
  600: "#3975D9",
  700: "#2756B6",
  800: "#183C92",
  900: "#0E2979",
  main: "#4E97FD"
};

export const colors = {
  dark,
  gray,
  blue,
  paste,
  marron,
  text: textColor,
  body: bodyColor,
  error: errorColor,
  warn: warningColor,
  success: successColor,
  default: defaultColor,
  primary: primaryColor,
  secondary: secondaryColor
};

// ── Dark mode palette ──────────────────────────────────────────────────────────
// Premium deep-space dark for an electronics store.
export const darkColors: typeof colors = {
  dark: { main: "#e0e6f5" },
  paste,
  marron,
  blue,
  gray: {
    900: "#eaf0ff",   // main text — cool white
    800: "#b0bdd8",   // paragraph
    700: "#6e7fa0",   // low-priority text
    600: "#4a5572",
    500: "#323c58",
    400: "#252e46",   // border
    300: "#1c2338",   // divider
    200: "#141c30",   // subtle surface / input bg
    100: "#0c1220",   // deeply elevated
    white: "#ffffff",
  },
  text: {
    primary:   "#eaf0ff",
    secondary: "#8fa3cc",
    hint:      "#6e7fa0",
    muted:     "#6e7fa0",
    disabled:  "#252e46",
  },
  body: {
    default: "#070c18",  // ultra-deep navy-black
    paper:   "#0f1525",  // card / header surface
    text:    "#eaf0ff",
  },
  primary: {
    ...primaryColor,
    main:   "#6f61ee", // тот же синий, осветлён: белый текст 4,6:1
    500:    "#6f61ee",
    600:    "#8479f2",
    dark:   "#5a4bdc",
    light:  "rgba(111, 97, 238, 0.20)",
    100:    "rgba(111, 97, 238, 0.10)",
    200:    "rgba(111, 97, 238, 0.16)",
  },
  secondary: {
    light: "rgba(5, 8, 20, 0.55)",
    main:  "#05080f",   // topbar — near-black with blue tint
    dark:  "#030508",
    text:  "#ffffff",
    900:   "#020408",
    100:   "#141c30",
  },
  error: {
    main:  "#ff4d6a",
    light: "rgba(255, 77, 106, 0.18)",
    text:  "#eaf0ff",
  },
  warn: {
    main: "#ffd233",
    text: "#eaf0ff",
  },
  success: {
    main:  "rgba(32, 214, 96, 1)",
    light: "rgba(32, 214, 96, 0.14)",
    text:  "#eaf0ff",
  },
  default: {
    main:  "#eaf0ff",
    dark:  "#eaf0ff",
    text:  "#eaf0ff",
    light: "#8fa3cc",
  },
};
