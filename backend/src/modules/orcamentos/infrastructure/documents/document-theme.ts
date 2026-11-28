import { rgb, type RGB } from 'pdf-lib';

// Visual tokens for generated documents (D349). They mirror the frontend
// direction from 11-frontend-visual.md, converted to RGB for pdf-lib. PDF is
// not colour-managed, so these are approximations for screen and office print.

export const DOCUMENT_COLORS: Readonly<Record<string, RGB>> = {
  navy: rgb(32 / 255, 56 / 255, 100 / 255),
  orange: rgb(236 / 255, 124 / 255, 48 / 255),
  navyTint: rgb(233 / 255, 237 / 255, 243 / 255),
  orangeTint: rgb(251 / 255, 238 / 255, 229 / 255),
  canvas: rgb(249 / 255, 247 / 255, 246 / 255),
  textPrimary: rgb(30 / 255, 36 / 255, 51 / 255),
  textSecondary: rgb(95 / 255, 100 / 255, 112 / 255),
  textInverse: rgb(1, 1, 1),
  border: rgb(227 / 255, 222 / 255, 218 / 255),
};

export const DOCUMENT_PAGE = {
  width: 595.28,
  height: 841.89,
  margin: 48,
} as const;

export const DOCUMENT_CONTENT_WIDTH =
  DOCUMENT_PAGE.width - DOCUMENT_PAGE.margin * 2;

export const DOCUMENT_TEXT = {
  body: 10,
  bodyLine: 13.5,
  small: 8.5,
  smallLine: 11,
  label: 8,
  labelLine: 10,
  section: 9,
  sectionLine: 12,
  documentTitle: 20,
  documentTitleLine: 24,
  quoteNumber: 10.5,
  totalLabel: 8.5,
  totalValue: 18,
  totalLine: 20,
  table: 8.5,
  tableLine: 10.5,
  footer: 8,
  footerLine: 10,
} as const;

export const DOCUMENT_SPACING = {
  block: 14,
  section: 12,
  panelPadding: 10,
  tablePadding: 5,
  headerGap: 12,
  ruleGap: 8,
} as const;

export const DOCUMENT_LOGO = {
  maxWidth: 120,
  maxHeight: 64,
} as const;
