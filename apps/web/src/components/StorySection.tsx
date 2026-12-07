import type { SiteContent } from '@variedades-mo/contracts';

type StorySectionProps = {
  content: SiteContent['story'];
  tagline: string;
};

export function StorySection({ content, tagline }: StorySectionProps) {
  return (
    <section className="story-section" aria-labelledby="story-title">
      <div className="page-container story-section__grid" id="nosotros">
        <div className="story-manifesto" aria-label={tagline}>
          {tagline.split(',').map((word) => (
            <span key={word} aria-hidden="true">
              {word.trim()}.
            </span>
          ))}
        </div>
        <div className="story-section__copy">
          <h2 id="story-title">{content.title}</h2>
          <p>{content.description}</p>
          <a className="text-link" href="#contacto">
            Hablemos de tu idea <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}
