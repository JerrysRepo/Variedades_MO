import type { Category, SiteContent } from '@variedades-mo/contracts';

import { Icon } from './Icon';
import { SectionHeading } from './SectionHeading';

type CategoryShowcaseProps = {
  categories: Category[];
  content: SiteContent['collections'];
  onSelect: (categoryId: string) => void;
};

export function CategoryShowcase({ categories, content, onSelect }: CategoryShowcaseProps) {
  if (categories.length === 0) return null;

  const selectCategory = (categoryId: string) => {
    onSelect(categoryId);
    const target = document.getElementById('catalogo');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <section className="collections-section" aria-labelledby="collections-title">
      <div className="page-container collections-layout" id="colecciones">
        <SectionHeading
          description={content.description}
          eyebrow={content.eyebrow}
          id="collections-title"
          title={content.title}
        />
        <div className="category-list">
          {categories.map((category) => (
            <button
              className="category-choice"
              key={category.id}
              onClick={() => selectCategory(category.id)}
              type="button"
            >
              {category.imageUrl ? <img alt="" loading="lazy" src={category.imageUrl} /> : null}
              <span className="category-choice__copy">
                <strong>{category.name}</strong>
                <span>{category.description}</span>
              </span>
              <span className="category-choice__arrow">
                <Icon name="arrow" />
                <span className="sr-only">{content.actionLabel}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
