import { Injectable, type OnModuleInit } from '@nestjs/common';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

// Brand typography for generated documents (D350): Montserrat for text and
// Playfair Display for document titles. The TTFs are versioned fixed assets
// and copied to dist by nest-cli.json; the OFL licenses live beside them.

export type DocumentFontFamily = 'body' | 'bodyBold' | 'display';

const FONT_FILES: Record<DocumentFontFamily, string> = {
  body: 'Montserrat-Regular.ttf',
  bodyBold: 'Montserrat-Bold.ttf',
  display: 'PlayfairDisplay-SemiBold.ttf',
};

export const DOCUMENT_FONT_DIR = fileURLToPath(
  new URL('./assets/fonts/', import.meta.url),
);

export class DocumentFontMissingError extends Error {
  constructor(family: DocumentFontFamily) {
    super(`Document font asset is not available: ${family}`);
    this.name = 'DocumentFontMissingError';
  }
}

export async function readDocumentFont(
  family: DocumentFontFamily,
): Promise<Uint8Array> {
  return readFontFile(`${DOCUMENT_FONT_DIR}${FONT_FILES[family]}`, family);
}

export async function readFontFile(
  path: string,
  family: DocumentFontFamily,
): Promise<Uint8Array> {
  try {
    return await readFile(path);
  } catch (error) {
    if (isNotFound(error)) {
      throw new DocumentFontMissingError(family);
    }

    throw error;
  }
}

@Injectable()
export class DocumentFontsLoader implements OnModuleInit {
  private fonts: Record<DocumentFontFamily, Uint8Array> | null = null;
  private failure: DocumentFontMissingError | null = null;

  async onModuleInit(): Promise<void> {
    await this.tryLoad();
  }

  async load(): Promise<Record<DocumentFontFamily, Uint8Array>> {
    if (this.fonts !== null) {
      return this.fonts;
    }

    await this.tryLoad();

    if (this.fonts !== null) {
      return this.fonts;
    }

    throw this.failure ?? new DocumentFontMissingError('body');
  }

  private async tryLoad(): Promise<void> {
    try {
      const [body, bodyBold, display] = await Promise.all([
        readDocumentFont('body'),
        readDocumentFont('bodyBold'),
        readDocumentFont('display'),
      ]);

      this.fonts = { body, bodyBold, display };
      this.failure = null;
    } catch (error) {
      if (error instanceof DocumentFontMissingError) {
        this.failure = error;

        return;
      }

      throw error;
    }
  }
}

function isNotFound(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === 'ENOENT'
  );
}
