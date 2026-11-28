import { Injectable } from '@nestjs/common';
import fontkit from '@pdf-lib/fontkit';
import {
  PDFDocument,
  type PDFFont,
  type PDFImage,
  type PDFPage,
  type RGB,
} from 'pdf-lib';
import type {
  CommercialPdfProjection,
  ProductionOrderCurtainProjection,
  ProductionOrderProjection,
} from '../../application/documents/document-projections.js';
import {
  formatCurrency,
  formatDate,
  formatMeasure,
  formatTaxId,
} from '../../application/documents/document-formatters.js';
import { QuoteDocumentRenderer } from '../../application/documents/quote-document-renderer.js';
import { DocumentRenderError } from '../../application/errors/document-render.error.js';
import {
  BusinessLogoLoader,
  LogoAssetMissingError,
} from './business-logo-loader.js';
import { DocumentFontsLoader } from './document-fonts.js';
import {
  DOCUMENT_COLORS as COLORS,
  DOCUMENT_CONTENT_WIDTH as CONTENT_WIDTH,
  DOCUMENT_LOGO,
  DOCUMENT_PAGE,
  DOCUMENT_SPACING as SPACING,
  DOCUMENT_TEXT as TEXT,
} from './document-theme.js';

// Production order table (D169/D170). Column widths add up to CONTENT_WIDTH.
const TABLE_COLUMNS = [
  { label: 'Cortina', width: 45 },
  { label: 'Ambiente', width: 80 },
  { label: 'Descrição', width: 135 },
  { label: 'Material', width: 100 },
  { label: 'Largura final', width: 75 },
  { label: 'Altura', width: 64.28 },
] as const;

const TABLE_HEADER_HEIGHT = SPACING.tablePadding * 2 + TEXT.tableLine;

const TOTAL_CARD_HEIGHT = 60;
const CUSTOMER_PANEL_HEIGHT =
  SPACING.panelPadding * 2 + TEXT.labelLine + 4 + 12 + 14;

interface DocumentFonts {
  body: PDFFont;
  bodyBold: PDFFont;
  display: PDFFont;
}

interface EmbeddedLogo {
  image: PDFImage;
  width: number;
  height: number;
}

interface TextOptions {
  font?: PDFFont;
  size?: number;
  lineHeight?: number;
  indent?: number;
  color?: RGB;
}

interface RuleOptions {
  color?: RGB;
  thickness?: number;
  x2?: number;
}

// Vertical cursor with automatic page breaks (D152). Content never crosses the
// bottom margin; long values are wrapped before being drawn.
class DocumentWriter {
  private readonly pages: PDFPage[] = [];
  private page: PDFPage;
  private cursorY: number;

  constructor(
    private readonly document: PDFDocument,
    readonly fonts: DocumentFonts,
  ) {
    this.page = this.addPage();
    this.cursorY = DOCUMENT_PAGE.height - DOCUMENT_PAGE.margin;
  }

  get currentPage(): PDFPage {
    return this.page;
  }

  get y(): number {
    return this.cursorY;
  }

  hasSpace(height: number): boolean {
    return this.cursorY - height >= DOCUMENT_PAGE.margin;
  }

  pageBreak(): void {
    this.page = this.addPage();
    this.cursorY = DOCUMENT_PAGE.height - DOCUMENT_PAGE.margin;
  }

  ensureSpace(height: number): void {
    if (!this.hasSpace(height)) {
      this.pageBreak();
    }
  }

  advance(height: number): void {
    this.ensureSpace(height);
    this.cursorY -= height;
  }

  moveTo(y: number): void {
    this.cursorY = y;
  }

  drawLine(value: string, options: TextOptions = {}): void {
    const font = options.font ?? this.fonts.body;
    const size = options.size ?? TEXT.body;
    const lineHeight = options.lineHeight ?? TEXT.bodyLine;
    const indent = options.indent ?? 0;

    for (const line of wrapText(value, font, size, CONTENT_WIDTH - indent)) {
      this.ensureSpace(lineHeight);
      this.page.drawText(line, {
        x: DOCUMENT_PAGE.margin + indent,
        y: this.cursorY - size,
        size,
        font,
        color: options.color ?? COLORS.textPrimary,
      });
      this.cursorY -= lineHeight;
    }
  }

  drawAt(
    value: string,
    x: number,
    baseline: number,
    options: TextOptions = {},
  ): void {
    this.page.drawText(value, {
      x,
      y: baseline,
      size: options.size ?? TEXT.body,
      font: options.font ?? this.fonts.body,
      color: options.color ?? COLORS.textPrimary,
    });
  }

  drawRightAligned(
    value: string,
    rightX: number,
    baseline: number,
    options: TextOptions = {},
  ): void {
    const font = options.font ?? this.fonts.body;
    const size = options.size ?? TEXT.body;
    const width = font.widthOfTextAtSize(value, size);

    this.drawAt(value, rightX - width, baseline, options);
  }

  drawRectangle(options: {
    x: number;
    y: number;
    width: number;
    height: number;
    color: RGB;
  }): void {
    this.page.drawRectangle(options);
  }

  drawRule(y: number, options: RuleOptions = {}): void {
    this.page.drawLine({
      start: { x: DOCUMENT_PAGE.margin, y },
      end: { x: options.x2 ?? DOCUMENT_PAGE.width - DOCUMENT_PAGE.margin, y },
      thickness: options.thickness ?? 0.5,
      color: options.color ?? COLORS.border,
    });
  }

  drawFooters(quoteNumber: string): void {
    this.pages.forEach((page, index) => {
      page.drawText(quoteNumber, {
        x: DOCUMENT_PAGE.margin,
        y: DOCUMENT_PAGE.margin / 2,
        size: TEXT.footer,
        font: this.fonts.body,
        color: COLORS.textSecondary,
      });

      const label = `Página ${index + 1}`;
      const width = this.fonts.body.widthOfTextAtSize(label, TEXT.footer);

      page.drawText(label, {
        x: DOCUMENT_PAGE.width - DOCUMENT_PAGE.margin - width,
        y: DOCUMENT_PAGE.margin / 2,
        size: TEXT.footer,
        font: this.fonts.body,
        color: COLORS.textSecondary,
      });
    });
  }

  private addPage(): PDFPage {
    const page = this.document.addPage([
      DOCUMENT_PAGE.width,
      DOCUMENT_PAGE.height,
    ]);
    this.pages.push(page);

    return page;
  }
}

@Injectable()
export class PdfLibQuoteDocumentRenderer extends QuoteDocumentRenderer {
  constructor(
    private readonly logoLoader: BusinessLogoLoader,
    private readonly fontsLoader: DocumentFontsLoader,
  ) {
    super();
  }

  async renderCommercialPdf(
    projection: CommercialPdfProjection,
  ): Promise<Uint8Array> {
    try {
      const { document, fonts } = await this.createDocument();
      const writer = new DocumentWriter(document, fonts);
      const logo = await this.embedLogo(document);

      this.drawCommercialHeader(writer, projection, logo);
      this.drawBusinessIdentity(writer, projection);
      this.drawCustomer(writer, projection);
      this.drawServices(writer, projection);
      this.drawTotal(writer, projection);
      this.drawValidity(writer, projection);
      writer.drawFooters(projection.quoteNumber);

      return await document.save();
    } catch (error) {
      throw new DocumentRenderError(error);
    }
  }

  async renderProductionOrder(
    projection: ProductionOrderProjection,
  ): Promise<Uint8Array> {
    try {
      const { document, fonts } = await this.createDocument();
      const writer = new DocumentWriter(document, fonts);

      this.drawProductionHeader(writer, projection);
      this.drawProductionTableHeader(writer);

      projection.curtains.forEach((curtain, index) => {
        this.drawCurtainRow(writer, curtain, index % 2 === 1);
      });

      writer.drawFooters(projection.quoteNumber);

      return await document.save();
    } catch (error) {
      throw new DocumentRenderError(error);
    }
  }

  private async createDocument(): Promise<{
    document: PDFDocument;
    fonts: DocumentFonts;
  }> {
    const document = await PDFDocument.create();
    document.registerFontkit(fontkit);

    const assets = await this.fontsLoader.load();
    const [body, bodyBold, display] = await Promise.all([
      document.embedFont(assets.body, { subset: true }),
      document.embedFont(assets.bodyBold, { subset: true }),
      document.embedFont(assets.display, { subset: true }),
    ]);

    return { document, fonts: { body, bodyBold, display } };
  }

  // D150: the real logo is embedded when present. The fixed asset is the only
  // image allowed in the commercial PDF; no substitute is ever generated.
  private async embedLogo(document: PDFDocument): Promise<EmbeddedLogo | null> {
    let image: PDFImage;

    try {
      image = await document.embedPng(await this.logoLoader.load());
    } catch (error) {
      if (error instanceof LogoAssetMissingError) {
        return null;
      }

      throw error;
    }

    const scale = Math.min(
      DOCUMENT_LOGO.maxWidth / image.width,
      DOCUMENT_LOGO.maxHeight / image.height,
      1,
    );

    return {
      image,
      width: image.width * scale,
      height: image.height * scale,
    };
  }

  private drawCommercialHeader(
    writer: DocumentWriter,
    projection: CommercialPdfProjection,
    logo: EmbeddedLogo | null,
  ): void {
    const top = DOCUMENT_PAGE.height - DOCUMENT_PAGE.margin;
    const right = DOCUMENT_PAGE.width - DOCUMENT_PAGE.margin;
    const titleBaseline = top - TEXT.documentTitle;
    const numberBaseline = titleBaseline - 18;

    if (logo !== null) {
      writer.currentPage.drawImage(logo.image, {
        x: DOCUMENT_PAGE.margin,
        y: top - logo.height,
        width: logo.width,
        height: logo.height,
      });
    }

    writer.drawRightAligned('ORÇAMENTO', right, titleBaseline, {
      font: writer.fonts.display,
      size: TEXT.documentTitle,
      color: COLORS.navy,
    });
    writer.drawRightAligned(
      `Orçamento nº ${projection.quoteNumber}`,
      right,
      numberBaseline,
      {
        font: writer.fonts.bodyBold,
        size: TEXT.quoteNumber,
        color: COLORS.textSecondary,
      },
    );

    const headerHeight = Math.max(
      logo?.height ?? 0,
      TEXT.documentTitleLine + 4 + TEXT.quoteNumber,
    );
    const ruleY = top - headerHeight - SPACING.headerGap;

    writer.drawRule(ruleY, { color: COLORS.orange, thickness: 2 });
    writer.moveTo(ruleY - SPACING.ruleGap);
  }

  private drawBusinessIdentity(
    writer: DocumentWriter,
    projection: CommercialPdfProjection,
  ): void {
    const identity = projection.businessIdentity;
    const name = identity.commercialNameOrConsultant.trim();
    const contacts: string[] = [];

    if (identity.phone.trim() !== '') {
      contacts.push(`Telefone: ${identity.phone}`);
    }

    if (identity.email !== undefined && identity.email.trim() !== '') {
      contacts.push(`E-mail: ${identity.email}`);
    }

    if (identity.taxId !== undefined && identity.taxId.trim() !== '') {
      contacts.push(`CPF/CNPJ: ${formatTaxId(identity.taxId)}`);
    }

    if (name !== '') {
      writer.drawLine(name, {
        font: writer.fonts.bodyBold,
        size: 9.5,
        lineHeight: 13,
        color: COLORS.navy,
      });
    }

    if (contacts.length > 0) {
      writer.drawLine(contacts.join(' · '), {
        size: TEXT.small,
        lineHeight: TEXT.smallLine,
        color: COLORS.textSecondary,
      });
    }

    writer.advance(SPACING.block);
  }

  private drawCustomer(
    writer: DocumentWriter,
    projection: CommercialPdfProjection,
  ): void {
    const padding = SPACING.panelPadding;
    const left = DOCUMENT_PAGE.margin + padding;

    writer.ensureSpace(CUSTOMER_PANEL_HEIGHT + SPACING.block);

    const top = writer.y;
    writer.drawRectangle({
      x: DOCUMENT_PAGE.margin,
      y: top - CUSTOMER_PANEL_HEIGHT,
      width: CONTENT_WIDTH,
      height: CUSTOMER_PANEL_HEIGHT,
      color: COLORS.navyTint,
    });

    writer.drawAt('CLIENTE', left, top - padding - TEXT.label, {
      font: writer.fonts.bodyBold,
      size: TEXT.label,
      color: COLORS.textSecondary,
    });
    writer.drawAt(
      projection.customer.name,
      left,
      top - padding - TEXT.labelLine - 4 - 11.5,
      {
        font: writer.fonts.bodyBold,
        size: 11.5,
        color: COLORS.navy,
      },
    );
    writer.drawAt(
      projection.customer.phone,
      left,
      top - padding - TEXT.labelLine - 4 - 12 - 14,
      {
        size: TEXT.body,
        color: COLORS.textPrimary,
      },
    );

    writer.moveTo(top - CUSTOMER_PANEL_HEIGHT - SPACING.block);
  }

  private drawServices(
    writer: DocumentWriter,
    projection: CommercialPdfProjection,
  ): void {
    writer.ensureSpace(TEXT.sectionLine + 10);
    writer.drawLine('SERVIÇOS', {
      font: writer.fonts.bodyBold,
      size: TEXT.section,
      lineHeight: TEXT.sectionLine,
      color: COLORS.navy,
    });
    writer.drawRule(writer.y, {
      color: COLORS.orange,
      thickness: 1.5,
      x2: DOCUMENT_PAGE.margin + 56,
    });
    writer.moveTo(writer.y - 10);

    for (const serviceLine of projection.serviceLines) {
      writer.ensureSpace(14 + 12 + 6);
      writer.drawLine(serviceLine.room, {
        font: writer.fonts.bodyBold,
        size: 10.5,
        lineHeight: 14,
        color: COLORS.navy,
      });

      const description = serviceLine.description?.trim();
      writer.drawLine(
        description === undefined || description === ''
          ? 'Cortina sob medida'
          : `${description} · Cortina sob medida`,
        {
          size: 9.5,
          lineHeight: 12,
          indent: 10,
          color: COLORS.textSecondary,
        },
      );
      writer.advance(6);
    }

    writer.advance(SPACING.section - 6);
  }

  private drawTotal(
    writer: DocumentWriter,
    projection: CommercialPdfProjection,
  ): void {
    // D165/D166: a DRAFT preview omits the summary while the total is zero.
    if (projection.totalCents === undefined) {
      return;
    }

    writer.ensureSpace(TOTAL_CARD_HEIGHT + SPACING.block);

    const top = writer.y;
    const right = DOCUMENT_PAGE.width - DOCUMENT_PAGE.margin;

    writer.drawRectangle({
      x: DOCUMENT_PAGE.margin,
      y: top - TOTAL_CARD_HEIGHT,
      width: CONTENT_WIDTH,
      height: TOTAL_CARD_HEIGHT,
      color: COLORS.navy,
    });
    writer.drawRectangle({
      x: DOCUMENT_PAGE.margin,
      y: top - TOTAL_CARD_HEIGHT,
      width: 3,
      height: TOTAL_CARD_HEIGHT,
      color: COLORS.orange,
    });

    writer.drawAt(
      'VALOR TOTAL DO SERVIÇO',
      DOCUMENT_PAGE.margin + 16,
      top - 34,
      {
        font: writer.fonts.bodyBold,
        size: TEXT.totalLabel,
        color: COLORS.textInverse,
      },
    );
    writer.drawRightAligned(
      formatCurrency(projection.totalCents),
      right - 16,
      top - 36,
      {
        font: writer.fonts.bodyBold,
        size: TEXT.totalValue,
        color: COLORS.textInverse,
      },
    );

    writer.moveTo(top - TOTAL_CARD_HEIGHT - SPACING.block);
  }

  private drawValidity(
    writer: DocumentWriter,
    projection: CommercialPdfProjection,
  ): void {
    // D164/D166: only generation states and previews with a defined date show
    // the validity line.
    if (projection.validUntil === undefined) {
      return;
    }

    const label = `Orçamento válido até: ${formatDate(projection.validUntil)}`;
    const width = writer.fonts.body.widthOfTextAtSize(label, 9);

    writer.ensureSpace(14);
    writer.drawAt(
      label,
      DOCUMENT_PAGE.margin + (CONTENT_WIDTH - width) / 2,
      writer.y - 9,
      {
        size: 9,
        color: COLORS.textSecondary,
      },
    );
    writer.advance(14);
  }

  private drawProductionHeader(
    writer: DocumentWriter,
    projection: ProductionOrderProjection,
  ): void {
    writer.drawLine('ORDEM DE PRODUÇÃO', {
      font: writer.fonts.display,
      size: 18,
      lineHeight: 22,
      color: COLORS.navy,
    });
    writer.drawLine(`Orçamento nº ${projection.quoteNumber}`, {
      font: writer.fonts.bodyBold,
      size: 10,
      lineHeight: 14,
      color: COLORS.textSecondary,
    });
    writer.advance(6);
    writer.drawRule(writer.y, { color: COLORS.orange, thickness: 2 });
    writer.moveTo(writer.y - 12);
  }

  // Repeats the table header whenever a new page starts (D152).
  private drawProductionTableHeader(writer: DocumentWriter): void {
    writer.ensureSpace(TABLE_HEADER_HEIGHT + TEXT.tableLine);

    const top = writer.y;
    writer.drawRectangle({
      x: DOCUMENT_PAGE.margin,
      y: top - TABLE_HEADER_HEIGHT,
      width: CONTENT_WIDTH,
      height: TABLE_HEADER_HEIGHT,
      color: COLORS.navyTint,
    });

    let x = DOCUMENT_PAGE.margin;

    for (const column of TABLE_COLUMNS) {
      writer.drawAt(
        column.label,
        x + SPACING.tablePadding,
        top - SPACING.tablePadding - TEXT.table,
        {
          font: writer.fonts.bodyBold,
          size: TEXT.table,
          color: COLORS.navy,
        },
      );
      x += column.width;
    }

    writer.moveTo(top - TABLE_HEADER_HEIGHT);
    writer.drawRule(writer.y, { color: COLORS.border, thickness: 0.5 });
  }

  private drawCurtainRow(
    writer: DocumentWriter,
    curtain: ProductionOrderCurtainProjection,
    zebra: boolean,
  ): void {
    const values = [
      String(curtain.sequence),
      curtain.room,
      curtain.description?.trim() ?? '',
      curtain.material,
      formatMeasure(curtain.finalWidth),
      formatMeasure(curtain.height),
    ];
    const cells = values.map((value, index) =>
      wrapText(
        value,
        writer.fonts.body,
        TEXT.table,
        TABLE_COLUMNS[index].width - SPACING.tablePadding * 2,
      ),
    );
    const lineCount = Math.max(1, ...cells.map((lines) => lines.length));
    const rowHeight = lineCount * TEXT.tableLine + SPACING.tablePadding * 2;

    if (rowHeight <= writer.y - DOCUMENT_PAGE.margin && rowHeight <= 700) {
      const top = writer.y;

      if (zebra) {
        writer.drawRectangle({
          x: DOCUMENT_PAGE.margin,
          y: top - rowHeight,
          width: CONTENT_WIDTH,
          height: rowHeight,
          color: COLORS.canvas,
        });
      }

      let baseline = top - SPACING.tablePadding - TEXT.table;

      for (let lineIndex = 0; lineIndex < lineCount; lineIndex += 1) {
        drawRowLine(writer, cells, lineIndex, baseline);
        baseline -= TEXT.tableLine;
      }

      writer.moveTo(top - rowHeight);
      writer.drawRule(writer.y, { color: COLORS.border, thickness: 0.5 });

      return;
    }

    // Rows taller than the page are drawn line by line, repeating the table
    // header on every page (D152).
    for (let lineIndex = 0; lineIndex < lineCount; lineIndex += 1) {
      const isFirst = lineIndex === 0;
      const isLast = lineIndex === lineCount - 1;
      const required =
        TEXT.tableLine +
        (isFirst ? SPACING.tablePadding : 0) +
        (isLast ? SPACING.tablePadding : 0);

      if (!writer.hasSpace(required)) {
        writer.pageBreak();
        this.drawProductionTableHeader(writer);
      }

      if (isFirst) {
        writer.advance(SPACING.tablePadding);
      }

      drawRowLine(writer, cells, lineIndex, writer.y - TEXT.table);
      writer.advance(TEXT.tableLine);

      if (isLast) {
        writer.advance(SPACING.tablePadding);
        writer.drawRule(writer.y, { color: COLORS.border, thickness: 0.5 });
      }
    }
  }
}

function drawRowLine(
  writer: DocumentWriter,
  cells: string[][],
  lineIndex: number,
  baseline: number,
): void {
  let x = DOCUMENT_PAGE.margin;

  cells.forEach((lines, columnIndex) => {
    const line = lines[lineIndex];

    if (line !== undefined) {
      writer.drawAt(line, x + SPACING.tablePadding, baseline, {
        size: TEXT.table,
        color: COLORS.textPrimary,
      });
    }

    x += TABLE_COLUMNS[columnIndex].width;
  });
}

// Greedy word wrapping with a fixed maximum width (D152). A word wider than
// the available width is split by characters so it cannot overflow the page.
function wrapText(
  value: string,
  font: PDFFont,
  size: number,
  maxWidth: number,
): string[] {
  const words = value
    .trim()
    .split(/\s+/)
    .filter((word) => word !== '');

  if (words.length === 0) {
    return [];
  }

  const lines: string[] = [];
  let line = '';

  for (const word of words) {
    const candidate = line === '' ? word : `${line} ${word}`;

    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      line = candidate;
      continue;
    }

    if (line !== '') {
      lines.push(line);
      line = '';
    }

    if (font.widthOfTextAtSize(word, size) <= maxWidth) {
      line = word;
      continue;
    }

    let chunk = '';

    for (const character of word) {
      const next = chunk + character;

      if (chunk !== '' && font.widthOfTextAtSize(next, size) > maxWidth) {
        lines.push(chunk);
        chunk = character;
      } else {
        chunk = next;
      }
    }

    line = chunk;
  }

  if (line !== '') {
    lines.push(line);
  }

  return lines;
}
