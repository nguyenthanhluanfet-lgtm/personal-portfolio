import React from 'react';
import { HeroContent } from '../../types/portfolio';
import { sanitizeUrl } from '../../utils/sanitizeUrl';

interface HeroProps {
  content: HeroContent;
}

export const Hero: React.FC<HeroProps> = ({ content }) => {
  const safePortrait = sanitizeUrl(content.portraitImageUrl);
  const safeBg = sanitizeUrl(content.heroBackgroundUrl);
  const safePrimaryHref =
    sanitizeUrl(content.primaryLinkHref, { allowMailto: true }) || '#work';
  const safeSecondaryHref =
    sanitizeUrl(content.secondaryLinkHref, { allowMailto: true }) || '#about';

  const isExternalUrl = (href: string) =>
    href.startsWith('http://') || href.startsWith('https://');

  const safeGithub = sanitizeUrl(content.githubUrl);
  const safeCv = sanitizeUrl(content.cvUrl);
  const extraLinks = [
    ...(safeGithub ? [{ id: 'hero-github', label: 'GitHub', url: safeGithub }] : []),
    ...(safeCv ? [{ id: 'hero-cv', label: 'CV / Hồ sơ', url: safeCv }] : []),
    ...(content.relatedLinks || [])
      .map((l) => ({ ...l, url: sanitizeUrl(l.url, { allowMailto: true }) }))
      .filter((l) => l.label.trim() && l.url),
  ];

  const heroContent = (
    <>
      <div>
        <div className="eyebrow mono">{content.eyebrow}</div>
        <h1>
          {content.headlineFirst}
          <br />
          <span>{content.headlineSecond}</span>
        </h1>
        {content.roleTitle?.trim() && (
          <div className="hero-role mono">{content.roleTitle}</div>
        )}
        <p className="hero-description">{content.description}</p>
        <div className="hero-links">
          <a
            className="primary-link"
            href={safePrimaryHref}
            target={isExternalUrl(safePrimaryHref) ? '_blank' : undefined}
            rel={isExternalUrl(safePrimaryHref) ? 'noopener noreferrer' : undefined}
          >
            {content.primaryLinkText} <span>↘</span>
          </a>
          <a
            className="text-link"
            href={safeSecondaryHref}
            target={isExternalUrl(safeSecondaryHref) ? '_blank' : undefined}
            rel={isExternalUrl(safeSecondaryHref) ? 'noopener noreferrer' : undefined}
          >
            {content.secondaryLinkText}
          </a>
        </div>

        {extraLinks.length > 0 && (
          <div className="hero-extra-links">
            {extraLinks.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target={isExternalUrl(link.url) ? '_blank' : undefined}
                rel={isExternalUrl(link.url) ? 'noopener noreferrer' : undefined}
                className="text-link mono"
              >
                {link.label} ↗
              </a>
            ))}
          </div>
        )}
      </div>

      <aside className="hero-aside">
        <div
          className={`portrait-card ${safePortrait ? 'has-photo' : ''}`}
          aria-label="Khung ảnh chân dung cá nhân"
        >
          {safePortrait ? (
            <img
              src={safePortrait}
              alt={content.portraitLabel || content.displayName || 'Ảnh chân dung'}
              className="portrait-photo"
              loading="eager"
            />
          ) : (
            <div className="portrait-monogram">{content.monogram || 'L.'}</div>
          )}
          {content.portraitLabel?.trim() && (
            <div className={`portrait-label mono ${safePortrait ? 'has-photo' : ''}`}>
              {content.portraitLabel}
            </div>
          )}
        </div>
        <div className="side-note mono">
          <span>{content.sideNoteLeft || 'Based in Vietnam'}</span>
          <span>{content.sideNoteRight || 'Engineering · Education'}</span>
        </div>
      </aside>
    </>
  );

  if (safeBg) {
    return (
      <section className="hero-has-bg">
        <div className="hero-bg-layer" aria-hidden="true">
          <img src={safeBg} alt="" />
        </div>
        <div className="page-shell hero">{heroContent}</div>
      </section>
    );
  }

  return <section className="page-shell hero">{heroContent}</section>;
};
