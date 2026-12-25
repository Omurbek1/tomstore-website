"use client";

import type { PropsWithChildren } from "react";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { App as AntdApp, ConfigProvider, theme as antdTheme } from "antd";
import { useDarkMode } from "@context/DarkModeContext";

/**
 * AntD ConfigProvider + App: только корзина, оформление и кабинет — layout'ы
 * группы (store). Отдельный файл обязателен: пока он лежал рядом с Provider,
 * ~100 КБ AntD грузились на каждой странице сайта.
 */
export default function AntdProvider({ children }: PropsWithChildren) {
  const { isDark } = useDarkMode();

  return (
    <AntdRegistry>
    <ConfigProvider
      theme={{
        algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
        token: isDark
          ? {
              colorPrimary:          "#6f61ee",
              colorInfo:             "#4E97FD",
              colorSuccess:          "#28dc64",
              colorWarning:          "#FFCD4E",
              colorError:            "#ff4d6a",
              colorText:             "#e0e6f5",
              colorTextSecondary:    "#8896be",
              colorTextTertiary:     "#6a7898",
              colorBgLayout:         "#080b12",
              colorBgContainer:      "#10141f",
              colorBgElevated:       "#141a2f",
              colorBgSpotlight:      "#1a2140",
              colorBorder:           "#222a42",
              colorBorderSecondary:  "#192036",
              colorFill:             "rgba(255,255,255,0.06)",
              colorFillSecondary:    "rgba(255,255,255,0.04)",
              colorFillTertiary:     "rgba(255,255,255,0.02)",
              colorSplit:            "#192036",
              borderRadius:          12,
              borderRadiusSM:        8,
              borderRadiusLG:        16,
              fontFamily:            "inherit",
              fontSize:              14,
              lineHeight:            1.5714,
              boxShadow:             "0 4px 24px rgba(0,0,0,0.45)",
              boxShadowSecondary:    "0 2px 12px rgba(0,0,0,0.35)",
            }
          : {
              colorPrimary:          "#0f006e",
              colorInfo:             "#4E97FD",
              colorSuccess:          "#1a9e4e",
              colorWarning:          "#e8a200",
              colorError:            "#d92d20",
              colorText:             "#2B3445",
              colorTextSecondary:    "#4B566B",
              colorTextTertiary:     "#7D879C",
              colorBgLayout:         "#f2f3f5",
              colorBgContainer:      "#ffffff",
              colorBgElevated:       "#ffffff",
              colorBorder:           "#DAE1E7",
              colorBorderSecondary:  "#E3E9EF",
              colorFill:             "rgba(0,0,0,0.04)",
              colorFillSecondary:    "rgba(0,0,0,0.02)",
              colorSplit:            "#E3E9EF",
              borderRadius:          12,
              borderRadiusSM:        8,
              borderRadiusLG:        16,
              fontFamily:            "inherit",
              fontSize:              14,
              lineHeight:            1.5714,
              boxShadow:             "0 2px 16px rgba(0,0,0,0.08)",
              boxShadowSecondary:    "0 1px 8px rgba(0,0,0,0.06)",
            },
        components: {
          Button: {
            borderRadius:       16,
            borderRadiusSM:     8,
            controlHeight:      40,
            controlHeightSM:    32,
            fontWeight:         600,
            primaryShadow:      "none",
            defaultShadow:      "none",
            dangerShadow:       "none",
          },
          Card: {
            borderRadiusLG:     16,
            paddingLG:          20,
          },
          Input: {
            borderRadius:       16,
            controlHeight:      42,
          },
          Select: {
            borderRadius:       16,
            controlHeight:      42,
          },
          Drawer: {
            borderRadiusLG:     20,
          },
          Modal: {
            borderRadiusLG:     20,
          },
          Table: {
            borderRadiusLG:     14,
            headerBorderRadius: 14,
          },
          Tabs: {
            itemColor:        isDark ? "#8896be" : "#4B566B",
            itemHoverColor:   isDark ? "#e0e6f5" : "#2B3445",
            itemSelectedColor: isDark ? "#a9a0ff" : "#0f006e",
            inkBarColor:      isDark ? "#a9a0ff" : "#0f006e",
            cardBg:           isDark ? "#141a2f"  : "#f2f3f5",
          },
          Form: {
            labelColor:   isDark ? "#a8b4d0" : "#4B566B",
            labelFontSize: 13,
          },
          Checkbox: {
            borderRadiusSM: 5,
          },
        },
      }}
    >
      <AntdApp>{children}</AntdApp>
    </ConfigProvider>
    </AntdRegistry>
  );
}
