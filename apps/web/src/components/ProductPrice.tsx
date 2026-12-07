import type { Product } from '@variedades-mo/contracts';
import { formatPrice } from '../utils/formatPrice';

type Props = {
  product: Pick<Product, 'price' | 'salePrice' | 'currency'>;
  prefix: string;
  className?: string;
};
export function ProductPrice({ product, prefix, className = '' }: Props) {
  const sale = product.salePrice;
  const hasSale =
    typeof sale === 'number' && Number.isFinite(sale) && sale >= 0 && sale < product.price;
  return (
    <p className={`product-price ${hasSale ? 'product-price--sale' : ''} ${className}`}>
      <span>{hasSale ? 'Promoción' : prefix}</span>
      <strong>{formatPrice(hasSale ? sale : product.price, product.currency)}</strong>
      {hasSale ? (
        <del>
          <span className="sr-only">Precio anterior: </span>
          {formatPrice(product.price, product.currency)}
        </del>
      ) : null}
    </p>
  );
}
