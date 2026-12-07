import { describe, expect, it } from 'vitest';
import { productImageUrl } from './productImage';

describe('fotografías de productos', () => {
  it('convierte enlaces de Drive a imágenes y conserva la clave de recurso', () => {
    expect(productImageUrl('https://drive.google.com/file/d/abc-123/view?resourcekey=key')).toBe(
      'https://drive.google.com/thumbnail?id=abc-123&sz=w1200&resourcekey=key',
    );
  });
  it('admite enlaces open y miniaturas sin duplicar parámetros', () => {
    expect(productImageUrl('https://drive.google.com/open?id=abc')).toBe(
      'https://drive.google.com/thumbnail?id=abc&sz=w1200',
    );
    expect(productImageUrl('https://drive.google.com/thumbnail?id=abc&sz=w1200')).toBe(
      'https://drive.google.com/thumbnail?id=abc&sz=w1200',
    );
  });
  it('preserva imágenes HTTPS externas, incluidas URLs firmadas', () => {
    expect(productImageUrl('https://example.com/photo.jpg?token=abc')).toBe(
      'https://example.com/photo.jpg?token=abc',
    );
    expect(productImageUrl('https://drive.google.com.evil.test/file/d/abc')).toBe(
      'https://drive.google.com.evil.test/file/d/abc',
    );
  });
  it('rechaza protocolos inseguros y enlaces Drive sin archivo', () => {
    for (const url of [
      null,
      '',
      'broken',
      'http://example.com/a.jpg',
      'javascript:alert(1)',
      'https://drive.google.com/drive/folders/abc',
    ])
      expect(productImageUrl(url)).toBeNull();
  });
});
