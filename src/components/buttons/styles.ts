import { space, border, layout, shadow, compose, variant } from "styled-system";
import styled from "styled-components";
import { isValidProp } from "@utils/utils";
import { StyledButtonProps } from "./Button";

const FALLBACK_COLORS = {
  text: "var(--text-primary)",
  hint: "var(--text-muted)",
  disabled: "var(--gray-400)",
  primaryMain: "var(--color-primary)",
  primaryLight: "var(--primary-soft)",
  primaryText: "#ffffff",
  hover: "var(--surface-muted)",
};

type ButtonTheme = {
  colors?: {
    body?: { text?: string };
    text?: { hint?: string; disabled?: string };
    gray?: { 100?: string };
    primary?: { main?: string; light?: string; text?: string };
    secondary?: { main?: string; light?: string; text?: string };
    warn?: { main?: string; light?: string; text?: string };
    error?: { main?: string; light?: string; text?: string };
    dark?: { main?: string; light?: string; text?: string };
  };
};

type ColorPalette = { main?: string; link?: string; light?: string; text?: string };

function getPalette(
  theme: ButtonTheme,
  color?: StyledButtonProps["color"],
): ColorPalette | undefined {
  if (!color || color === "inherit") return undefined;
  return theme.colors?.[color as keyof NonNullable<ButtonTheme["colors"]>] as
    | ColorPalette
    | undefined;
}

export const StyledButton = styled.button.withConfig({
  shouldForwardProp: isValidProp,
})<StyledButtonProps>(
  ({ color, fullWidth, size, theme }) => {
    const palette = getPalette(theme, color);

    return {
      display: "flex",
      width: fullWidth ? "100%" : "unset",
      justifyContent: "center",
      alignItems: "center",
      outline: "none",
      border: "none",
      cursor: "pointer",
      padding: "11px 1.5rem",
      fontSize: "1rem",
      fontWeight: 600,
      fontFamily: "inherit",
      color:
        color === "inherit"
          ? "inherit"
          : (palette?.link ?? palette?.main ?? theme.colors?.body?.text ?? FALLBACK_COLORS.text),
      backgroundColor: "transparent",
      transition: "all 150ms ease-in-out",
      lineHeight: 1,
      "&:disabled": {
        cursor: "unset",
        color: theme.colors?.text?.hint ?? FALLBACK_COLORS.hint,
        borderColor: theme.colors?.text?.disabled ?? FALLBACK_COLORS.disabled,
        backgroundColor:
          theme.colors?.text?.disabled ?? FALLBACK_COLORS.disabled,
        "svg path": { fill: theme.colors?.text?.hint ?? FALLBACK_COLORS.hint },
        "svg polyline, svg polygon": {
          color: theme.colors?.text?.hint ?? FALLBACK_COLORS.hint,
        },
      },
      ...(size === "large" && { height: "56px", px: 30, borderRadius: "1rem" }),
      ...(size === "medium" && {
        height: "48px",
        px: 30,
        borderRadius: "0.75rem",
      }),
      ...(size === "small" && {
        height: "40px",
        fontSize: 14,
        borderRadius: "0.5rem",
      }),
      ...(size === "none" && {
        height: "unset",
        px: 0,
        borderRadius: "0.3rem",
      }),
    };
  },
  ({ theme, color }) => {
    const palette = getPalette(theme, color);
    const main =
      color === "inherit"
        ? "inherit"
        : (palette?.main ?? FALLBACK_COLORS.primaryMain);
    // Текст и контур на тёмном фоне светлее заливки, иначе не читаются.
    const ink = color === "inherit" ? "inherit" : (palette?.link ?? main);
    const light = palette?.light ?? FALLBACK_COLORS.primaryLight;
    const text =
      color === "inherit"
        ? "inherit"
        : (palette?.text ?? FALLBACK_COLORS.primaryText);
    const hover = theme.colors?.gray?.[100] ?? FALLBACK_COLORS.hover;

    return variant({
      prop: "variant",
      variants: {
        text: {
          border: "none",
          color: ink,
          "&:hover": { backgroundColor: color === "inherit" ? hover : light },
        },
        outlined: {
          padding: "10px 16px",
          color: ink,
          border: "1px solid",
          borderColor: color === "inherit" ? "currentColor" : ink,
          "&:enabled svg path": {
            fill: `${color === "inherit" ? "currentColor" : ink} !important`,
          },
          "&:enabled svg polyline, svg polygon": {
            color: `${color === "inherit" ? "currentColor" : ink} !important`,
          },
          "&:focus": {
            boxShadow: `0px 1px 4px 0px ${light}`,
          },
          "&:hover:enabled": {
            backgroundColor: color === "inherit" ? hover : main,
            borderColor: color === "inherit" ? "currentColor" : main,
            color: text,
            "svg path": {
              fill: `${color === "inherit" ? "currentColor" : text} !important`,
            },
            "svg polyline, svg polygon": {
              color: `${color === "inherit" ? "currentColor" : text} !important`,
            },
            ...(color === "dark" && { color: "white" }),
          },
        },
        contained: {
          border: "none",
          color: text,
          backgroundColor: color === "inherit" ? "transparent" : main,
          boxShadow: color === "primary" ? "var(--glow)" : undefined,
          "&:focus": {
            boxShadow: `0px 1px 4px 0px ${light}`,
          },
          "&:enabled svg path": {
            fill: `${color === "inherit" ? "currentColor" : text} !important`,
          },
          "&:enabled svg polyline, svg polygon": {
            color: `${color === "inherit" ? "currentColor" : text} !important`,
          },
        },
      },
    });
  },
  compose(layout, space, border, shadow),
);
