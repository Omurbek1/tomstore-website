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
              colorPrimary:          "#6a4dff",
              colorInfo:             "#4E97FD",
              colorLink:             "#b9a9ff",
              colorLinkHover:        "#d6ccff",
              colorSuccess:          "#5cf0a3",
              colorWarning:          "#FFCD4E",
              colorError:            "#ff4d6a",
              colorText:             "#f1eeff",
              colorTextSecondary:    "#aca4d0",
              colorTextTertiary:     "#8d83b8",
              colorBgLayout:         "#070316",
              colorBgContainer:      "#0f0a26",
              colorBgElevated:       "#19123a",
              colorBgSpotlight:      "#211851",
              colorBorder:           "#2b2158",
              colorBorderSecondary:  "#2b2158",
              colorFill:             "rgba(255,255,255,0.06)",
              colorFillSecondary:    "rgba(255,255,255,0.04)",
              colorFillTertiary:     "rgba(255,255,255,0.02)",
              colorSplit:            "#2b2158",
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
              colorLink:             "#0f006e",
              colorLinkHover:        "#1c0a8c",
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
            primaryShadow:      isDark ? "0 0 18px rgba(122,88,255,0.5)" : "none",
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
            itemColor:        isDark ? "#aca4d0" : "#4B566B",
            itemHoverColor:   isDark ? "#f1eeff" : "#2B3445",
            itemSelectedColor: isDark ? "#b9a9ff" : "#0f006e",
            inkBarColor:      isDark ? "#b9a9ff" : "#0f006e",
            cardBg:           isDark ? "#19123a"  : "#f2f3f5",
          },
          Form: {
            labelColor:   isDark ? "#aca4d0" : "#4B566B",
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
