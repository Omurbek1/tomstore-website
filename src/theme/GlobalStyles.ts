import { createGlobalStyle } from "styled-components";

const GlobalStyles = createGlobalStyle`
  html,
  body {
    margin: 0;
    padding: 0;
    font-size: 14px;
    line-height: 1.5;
    color: ${({ theme }) => theme.colors.body.text};
    background: ${({ theme }) => theme.colors.body.default};
    transition: background-color 0.3s ease, color 0.2s ease;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  html {
    font-size: 16px;
    scroll-behavior: smooth;
  }

  * {
    box-sizing: border-box;
  }

  a {
    text-decoration: none;
    color: ${({ theme }) => theme.colors.body.text};
  }

  h1, h2, h3, h4, h5, h6 {
    color: ${({ theme }) => theme.colors.text.primary};
  }

  .cursor-pointer { cursor: pointer; }

  /* ── Text selection ── */
  ::selection {
    background: color-mix(in srgb, var(--color-primary) 40%, transparent);
    color: ${({ theme }) => theme.colors.text.primary};
  }

  /* ── Focus ring ── */
  :focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primary.main};
    outline-offset: 2px;
    border-radius: 4px;
  }

  /* ── Custom scrollbar ── */
  ::-webkit-scrollbar { width: 5px; height: 5px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb {
    background: var(--gray-400);
    border-radius: 3px;
  }
  ::-webkit-scrollbar-thumb:hover {
    background: var(--gray-500);
  }
  ::-webkit-scrollbar-corner { background: transparent; }

  /* ── Card / surface shadow ring (dark mode only) ── */
  [data-theme="dark"] .card-ring { box-shadow: var(--edge); }

  /* ────────────────────────────────────────────────────────────────────
     Ant Design overrides for dark mode — portals render outside the
     ThemeProvider tree so styled-components can't reach them directly.
     We target [data-theme="dark"] which is set on <html> by DarkModeContext.
  ──────────────────────────────────────────────────────────────────── */
  [data-theme="dark"] {

    /* ── Dropdowns (Cascader, Select, AutoComplete) ── */
    .ant-cascader-dropdown,
    .ant-select-dropdown,
    .ant-picker-dropdown {
      background-color: var(--surface-muted) !important;
      border: 1px solid var(--border-color) !important;
      box-shadow: 0 8px 32px rgba(0,0,0,0.6) !important;

      .ant-cascader-menu-item,
      .ant-select-item,
      .ant-select-item-group { background: transparent; color: var(--text-primary) !important; }

      .ant-cascader-menu { border-right-color: var(--border-color) !important; }

      .ant-cascader-menu-item:hover,
      .ant-select-item-option-active:not(.ant-select-item-option-disabled) {
        background-color: var(--border-color) !important;
      }

      .ant-cascader-menu-item-active,
      .ant-select-item-option-selected:not(.ant-select-item-option-disabled) {
        background-color: rgba(122, 88, 255, 0.20) !important;
        color: var(--text-primary) !important;
        font-weight: 600;
      }

      .ant-select-item-empty { color: var(--text-muted) !important; }
    }

    /* ── Drawer ── */
    .ant-drawer-content    { background-color: var(--surface-paper) !important; }
    .ant-drawer-header     { background-color: var(--surface-paper) !important; border-bottom-color: var(--border-color) !important; }
    .ant-drawer-title      { color: var(--text-primary) !important; }
    .ant-drawer-close      { color: var(--text-muted) !important; }
    .ant-drawer-close:hover { color: var(--text-primary) !important; }

    /* ── Modal ── */
    .ant-modal-content  { background-color: var(--surface-paper) !important; box-shadow: var(--shadow-pop) !important; }
    .ant-modal-header   { background-color: var(--surface-paper) !important; border-bottom-color: var(--border-color) !important; }
    .ant-modal-title    { color: var(--text-primary) !important; }
    .ant-modal-close    { color: var(--text-muted) !important; }
    .ant-modal-close:hover { color: var(--text-primary) !important; }
    .ant-modal-footer   { border-top-color: var(--border-color) !important; }

    /* ── Inputs ── */
    .ant-input,
    .ant-input-affix-wrapper,
    .ant-input-number,
    .ant-picker {
      background-color: var(--surface-muted) !important;
      border-color: var(--border-color) !important;
      color: var(--text-primary) !important;
    }
    .ant-input::placeholder,
    .ant-input-affix-wrapper input::placeholder { color: var(--text-muted) !important; }
    .ant-input:focus,
    .ant-input-affix-wrapper:focus,
    .ant-input-affix-wrapper-focused {
      border-color: var(--color-primary) !important;
      box-shadow: 0 0 0 2px rgba(122, 88, 255, 0.18) !important;
    }
    .ant-input-prefix, .ant-input-suffix { color: var(--text-muted) !important; }

    /* ── Select ── */
    .ant-select-selector {
      background-color: var(--surface-muted) !important;
      border-color: var(--border-color) !important;
      color: var(--text-primary) !important;
    }
    .ant-select-focused .ant-select-selector {
      border-color: var(--color-primary) !important;
      box-shadow: 0 0 0 2px rgba(122, 88, 255, 0.18) !important;
    }
    .ant-select-arrow { color: var(--text-muted) !important; }
    .ant-select-clear { background: var(--surface-muted) !important; color: var(--text-muted) !important; }

    /* ── Checkbox ── */
    .ant-checkbox-inner {
      background-color: var(--surface-muted) !important;
      border-color: var(--border-color) !important;
    }
    .ant-checkbox-checked .ant-checkbox-inner {
      background-color: var(--color-primary) !important;
      border-color: var(--color-primary) !important;
    }
    .ant-checkbox-wrapper { color: var(--text-primary) !important; }

    /* ── Table ── */
    .ant-table          { background-color: var(--surface-paper) !important; }
    .ant-table-thead > tr > th {
      background-color: var(--surface-muted) !important;
      color: var(--text-muted) !important;
      border-bottom-color: var(--border-color) !important;
    }
    .ant-table-tbody > tr > td { border-bottom-color: var(--border-color) !important; }
    .ant-table-tbody > tr:hover > td { background-color: var(--surface-muted) !important; }
    .ant-table-column-sorter { color: var(--text-muted) !important; }

    /* ── Pagination ── */
    .ant-pagination-item { background: var(--surface-muted) !important; border-color: var(--border-color) !important; }
    .ant-pagination-item a { color: var(--text-primary) !important; }
    .ant-pagination-item-active { background: rgba(122, 88, 255, 0.18) !important; border-color: var(--color-primary) !important; }
    .ant-pagination-item-active a { color: var(--link) !important; }
    .ant-pagination-prev .ant-pagination-item-link,
    .ant-pagination-next .ant-pagination-item-link {
      background: var(--surface-muted) !important;
      border-color: var(--border-color) !important;
      color: var(--text-primary) !important;
    }

    /* ── Tabs ── */
    .ant-tabs-nav { border-bottom-color: var(--border-color) !important; }
    .ant-tabs-nav::before { border-bottom-color: var(--border-color) !important; }

    /* ── Tag ── */
    .ant-tag { background: var(--surface-muted) !important; border-color: var(--border-color) !important; color: var(--text-muted) !important; }

    /* ── Divider ── */
    .ant-divider { border-color: var(--border-color) !important; }

    /* ── Spin ── */
    .ant-spin-dot-item { background-color: var(--color-primary) !important; }

    /* ── Tooltip ── */
    .ant-tooltip-inner { background: var(--surface-muted) !important; color: var(--text-primary) !important; }
    .ant-tooltip-arrow::before { background: var(--surface-muted) !important; }

    /* ── Notification / Message ── */
    .ant-notification-notice,
    .ant-message-notice-content {
      background-color: var(--surface-muted) !important;
      border: 1px solid var(--border-color) !important;
      box-shadow: 0 8px 24px rgba(0,0,0,0.5) !important;
      color: var(--text-primary) !important;
    }
    .ant-notification-notice-message { color: var(--text-primary) !important; }
    .ant-notification-notice-description { color: var(--text-muted) !important; }

    /* ── Form label ── */
    .ant-form-item-label > label { color: var(--text-muted) !important; }
    .ant-form-item-explain-error { color: var(--danger-text) !important; }

    /* ── Radio ── */
    .ant-radio-inner {
      background-color: var(--surface-muted) !important;
      border-color: var(--border-color) !important;
    }
    .ant-radio-checked .ant-radio-inner { border-color: var(--color-primary) !important; }
    .ant-radio-checked .ant-radio-inner::after { background-color: var(--color-primary) !important; }
    .ant-radio-wrapper { color: var(--text-primary) !important; }

    /* ── DatePicker ── */
    .ant-picker-panel-container { background: var(--surface-muted) !important; border-color: var(--border-color) !important; }
    .ant-picker-header, .ant-picker-footer { border-color: var(--border-color) !important; color: var(--text-primary) !important; }
    .ant-picker-content th { color: var(--text-muted) !important; }
    .ant-picker-cell-inner { color: var(--text-primary) !important; }
    .ant-picker-cell-disabled .ant-picker-cell-inner { color: var(--gray-500) !important; }
  }
`;

export default GlobalStyles;
