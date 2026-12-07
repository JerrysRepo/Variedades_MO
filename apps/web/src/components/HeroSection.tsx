import { useState } from 'react';

import type { SiteContent } from '@variedades-mo/contracts';

import { ButtonLink } from './ButtonLink';
import { Icon } from './Icon';

type HeroSectionProps = {
  content: SiteContent['hero'];
};

const paperColors = [
  { id: 'lilac', label: 'Lavanda' },
  { id: 'rose', label: 'Rosa' },
  { id: 'vanilla', label: 'Vainilla' },
];

export function HeroSection({ content }: HeroSectionProps) {
  const [name, setName] = useState('María');
  const [paper, setPaper] = useState('lilac');

  return (
    <section className="hero-section" aria-labelledby="hero-title">
      <div className="page-container hero-section__grid">
        <div className="hero-section__copy">
          <h1 id="hero-title">
            {content.title} <em>{content.highlight}</em>
          </h1>
          <p className="hero-section__description">{content.description}</p>
          <div className="hero-section__actions">
            <ButtonLink href="#catalogo">
              {content.primaryLabel}
              <Icon className="button-link__icon" name="arrow" />
            </ButtonLink>
            <a className="text-link" href="#colecciones">
              {content.secondaryLabel}
            </a>
          </div>
        </div>

        <div className="personalization">
          <div className="gift-tag-stage">
            <div className={`gift-tag gift-tag--${paper}`}>
              <span className="gift-tag__hole" aria-hidden="true" />
              <span className="gift-tag__to">Un detalle para</span>
              <span className="gift-tag__name" dir="auto">
                {name.trim() || 'ti'}
              </span>
              <span className="gift-tag__note">{content.note}</span>
              <svg className="gift-tag__bow" viewBox="0 0 100 58" fill="none" aria-hidden="true">
                <path
                  d="M50 30C26-9 0 9 14 24c7 8 23 7 36 6Zm0 0C74-9 100 9 86 24c-7 8-23 7-36 6ZM50 30 32 53m18-23 18 23"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
          <div className="personalization__controls">
            <label className="personalization__name" htmlFor="gift-name">
              Prueba con un nombre
              <input
                id="gift-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={24}
                autoComplete="off"
                aria-describedby="gift-preview-note"
              />
            </label>
            <fieldset className="paper-colors">
              <legend>Elige un color</legend>
              <div>
                {paperColors.map((color) => (
                  <label className={`paper-color paper-color--${color.id}`} key={color.id}>
                    <input
                      type="radio"
                      name="paper-color"
                      value={color.id}
                      checked={paper === color.id}
                      onChange={() => setPaper(color.id)}
                    />
                    <span aria-hidden="true" />
                    <span className="sr-only">{color.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
          <p className="personalization__disclaimer" id="gift-preview-note">
            Vista de inspiración. Tu pedido se coordina por contacto.
          </p>
        </div>
      </div>
    </section>
  );
}
