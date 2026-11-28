import {
  DocumentFontMissingError,
  DocumentFontsLoader,
  readFontFile,
} from './document-fonts.js';

describe('DocumentFontsLoader', () => {
  it('loads the three brand fonts from the versioned assets', async () => {
    const fonts = await new DocumentFontsLoader().load();

    for (const bytes of Object.values(fonts)) {
      expect(bytes.byteLength).toBeGreaterThan(0);
      // TrueType sfntVersion.
      expect(Array.from(bytes.slice(0, 4))).toEqual([0, 1, 0, 0]);
    }
  });

  it('rejects a missing font file with a controlled error', async () => {
    await expect(
      readFontFile('/tmp/does-not-exist-font.ttf', 'body'),
    ).rejects.toBeInstanceOf(DocumentFontMissingError);
  });
});
