import { useState } from 'react';
import { Icon } from './Icon';
import { productImageUrl } from '../utils/productImage';

type ProductMediaProps = {
  imageUrl: string | null;
  name: string;
  placeholderLabel: string;
};

export function ProductMedia({ imageUrl, name, placeholderLabel }: ProductMediaProps) {
  const src = productImageUrl(imageUrl);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  if (src && src !== failedUrl) {
    return (
      <img
        alt={name}
        decoding="async"
        loading="lazy"
        onError={() => setFailedUrl(src)}
        referrerPolicy="no-referrer"
        src={src}
      />
    );
  }

  return (
    <div
      className="product-placeholder"
      role="img"
      aria-label={`Fotografía no disponible: ${name}`}
    >
      <Icon name="gift" />
      <span>{placeholderLabel}</span>
      <small>Fotografía no disponible</small>
    </div>
  );
}
