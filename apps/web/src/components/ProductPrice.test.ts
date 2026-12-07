import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ProductPrice } from './ProductPrice';
import { formatPrice } from '../utils/formatPrice';

function render(salePrice?: number | null, className = '') {
  return renderToStaticMarkup(
    createElement(ProductPrice, {
      product: { price: 149.99, salePrice, currency: 'GTQ' },
      prefix: 'Desde',
      className,
    }),
  );
}
describe('precio de tarjeta y detalle', () => {
  it('muestra primero la promoción y después el precio anterior tachado', () => {
    for (const className of ['', 'product-modal__price']) {
      const html = render(119.99, className);
      expect(html).toContain('Promoción');
      expect(html).toContain(`<strong>${formatPrice(119.99, 'GTQ')}</strong>`);
      expect(html).toContain('<del>');
      expect(html.indexOf('119.99')).toBeLessThan(html.indexOf('149.99'));
      expect(html).toContain('Precio anterior:');
    }
  });
  it('no tacha el precio normal cuando no hay promoción válida', () => {
    for (const price of [undefined, null, -1, 149.99, 200, NaN]) {
      const html = render(price);
      expect(html).not.toContain('<del>');
      expect(html).toContain('Desde');
    }
  });
  it('muestra una promoción de cero', () => {
    expect(render(0)).toContain(`<strong>${formatPrice(0, 'GTQ')}</strong>`);
    expect(render(0)).toContain('<del>');
  });
});
