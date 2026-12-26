/**
 * Палитра styled-components. Значения — CSS-переменные из src/app/tokens.css:
 * тему переключает data-theme на <html>, поэтому страница верного цвета уже в
 * HTML с сервера, без вспышки. Складывать с этими строками прозрачность нельзя —
 * для неё есть color-mix().
 */
const gray = {
  900: "var(--gray-900)",
  800: "var(--gray-800)",
  700: "var(--gray-700)",
  600: "var(--gray-600)",
  500: "var(--gray-500)",
  400: "var(--gray-400)",
  300: "var(--gray-300)",
  200: "var(--gray-200)",
  100: "var(--gray-100)",
  white: "#ffffff"
};

const textColor = {
  hint: "var(--text-muted)",
  muted: "var(--text-muted)",
  primary: "var(--text-primary)",
  disabled: gray[400],
  secondary: gray[700]
};

const bodyColor = {
  default: "var(--page-bg)",
  paper: "var(--surface-paper)",
  text: "var(--text-primary)"
};

// main — заливка под белый текст, link — тот же цвет для текста и значков.
const primaryColor = {
  light: "var(--primary-soft)",
  main: "var(--color-primary)",
  link: "var(--link)",
  dark: "var(--primary-dark)",
  text: "#ffffff",
  50: "var(--surface-muted)",
  100: "var(--surface-muted)",
  200: "var(--primary-soft)",
  400: "var(--action-bg-hover)",
  500: "var(--color-primary)",
  600: "var(--action-bg-hover)"
};

const secondaryColor = {
  light: "var(--primary-soft)",
  main: "var(--color-primary)",
  dark: "var(--primary-dark)",
  text: "#ffffff",
  900: "var(--header-bg)",
  100: "var(--surface-muted)"
};

const dark = { main: "var(--text-primary)" };

const warningColor = {
  main: "#FFCD4E",
  text: textColor.primary
};

const errorColor = {
  main: "var(--sale)",
  light: "var(--danger-soft)",
  text: textColor.primary
};

const successColor = {
  text: textColor.primary,
  main: "var(--success)",
  light: "var(--ok-soft)"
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
