import React, { useState } from 'react';
import { ContentBlock, CodeBlock } from '../../types/portfolio';
import { renderMarkdown } from '../../utils/markdown';
import { sanitizeUrl, sanitizeEmbedUrl } from '../../utils/sanitizeUrl';

interface ContentBlockRendererProps {
  blocks?: ContentBlock[];
  fallbackMarkdown?: string;
}

export const ContentBlockRenderer: React.FC<ContentBlockRendererProps> = ({
  blocks,
  fallbackMarkdown,
}) => {
  // If no blocks are defined, fallback seamlessly to markdown string
  if (!blocks || blocks.length === 0) {
    if (fallbackMarkdown) {
      return renderMarkdown(fallbackMarkdown);
    }
    return (
      <div className="editorial-prose">
        <p>Nội dung chi tiết dự án đang được cập nhật.</p>
      </div>
    );
  }

  return (
    <div className="editorial-blocks-container">
      {blocks.map((block) => (
        <BlockItem key={block.id} block={block} />
      ))}
    </div>
  );
};

const BlockItem: React.FC<{ block: ContentBlock }> = ({ block }) => {
  switch (block.type) {
    case 'heading': {
      if (block.level === 'h3') {
        return <h3 className="editorial-h3">{block.text}</h3>;
      }
      return <h2 className="editorial-h2">{block.text}</h2>;
    }

    case 'rich-text': {
      const paragraphs = block.text.split('\n\n').filter(Boolean);
      return (
        <div className="editorial-prose">
          {paragraphs.map((p, i) => (
            <p key={i} className="editorial-paragraph">
              {p}
            </p>
          ))}
        </div>
      );
    }

    case 'markdown': {
      return renderMarkdown(block.content);
    }

    case 'image': {
      const alignClass =
        block.alignment === 'full'
          ? 'image-block-full'
          : block.alignment === 'left'
          ? 'image-block-left'
          : block.alignment === 'right'
          ? 'image-block-right'
          : 'image-block-center';

      const safeImgUrl = sanitizeUrl(block.url);
      const safeOrigUrl = sanitizeUrl(block.originalUrl);

      return (
        <figure className={`editorial-image-block ${alignClass}`}>
          {safeImgUrl && (
            <div className="image-frame">
              <img
                src={safeImgUrl}
                alt={block.alt || block.caption || 'Project illustration'}
                loading="lazy"
                onError={(e) => {
                  (e.target as HTMLElement).style.opacity = '0.3';
                }}
              />
            </div>
          )}
          {(block.caption || safeOrigUrl) && (
            <figcaption className="mono editorial-caption">
              {block.caption && <span>{block.caption}</span>}
              {safeOrigUrl && (
                <a
                  href={safeOrigUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link"
                  style={{ marginLeft: '12px' }}
                >
                  Mở ảnh gốc ↗
                </a>
              )}
            </figcaption>
          )}
        </figure>
      );
    }

    case 'gallery': {
      return (
        <div className="editorial-gallery-block">
          <div
            className={`gallery-grid ${
              block.layout === 'strip' ? 'gallery-strip' : ''
            }`}
            style={{
              gridTemplateColumns:
                block.columns === 2
                  ? 'repeat(auto-fit, minmax(320px, 1fr))'
                  : block.columns === 4
                  ? 'repeat(auto-fit, minmax(200px, 1fr))'
                  : 'repeat(auto-fit, minmax(260px, 1fr))',
            }}
          >
            {block.images.map((img, i) => {
              const safeSrc = sanitizeUrl(img.url);
              if (!safeSrc) return null;
              return (
                <div key={i} className="gallery-item-card">
                  <div className="gallery-item-img-wrapper">
                    <img
                      src={safeSrc}
                      alt={img.alt || img.caption || `Gallery ${i + 1}`}
                      loading="lazy"
                    />
                  </div>
                  {img.caption && (
                    <div className="mono gallery-item-caption">{img.caption}</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    case 'two-column': {
      return (
        <div className="editorial-two-column-block">
          <div className="two-column-cell">
            {block.leftTitle && <h3 className="editorial-h3">{block.leftTitle}</h3>}
            <div className="editorial-prose">{renderMarkdown(block.leftContent)}</div>
          </div>
          <div className="two-column-cell">
            {block.rightTitle && <h3 className="editorial-h3">{block.rightTitle}</h3>}
            <div className="editorial-prose">{renderMarkdown(block.rightContent)}</div>
          </div>
        </div>
      );
    }

    case 'image-text': {
      const isImageLeft = block.imagePosition === 'left';
      const safeImage = sanitizeUrl(block.imageUrl);
      return (
        <div className={`editorial-image-text-block ${isImageLeft ? 'image-left' : 'image-right'}`}>
          <div className="image-text-visual">
            {safeImage && <img src={safeImage} alt={block.title || 'Visual'} loading="lazy" />}
            {block.caption && <span className="mono editorial-caption">{block.caption}</span>}
          </div>
          <div className="image-text-body">
            {block.title && <h3 className="editorial-h3">{block.title}</h3>}
            <div className="editorial-prose">{renderMarkdown(block.text)}</div>
          </div>
        </div>
      );
    }

    case 'video': {
      const safeEmbed = sanitizeEmbedUrl(block.url);
      if (!safeEmbed) return null;
      return (
        <div className="editorial-video-block">
          <div className="video-responsive-wrapper">
            <iframe
              src={safeEmbed}
              title={block.caption || 'Video Demonstration'}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
              allowFullScreen
            />
          </div>
          {block.caption && (
            <div className="mono editorial-caption" style={{ marginTop: '8px' }}>
              {block.caption}
            </div>
          )}
        </div>
      );
    }

    case 'code': {
      return <CodeBlockComponent block={block} />;
    }

    case 'specs': {
      return (
        <div className="editorial-specs-block">
          {block.title && (
            <div className="eyebrow mono" style={{ marginBottom: '14px' }}>
              {block.title}
            </div>
          )}
          <div className="specs-table">
            {block.items.map((item, idx) => (
              <div key={idx} className="specs-row">
                <span className="mono specs-label">{item.label}</span>
                <span className="specs-value">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'table': {
      return (
        <div className="editorial-table-block">
          {block.title && (
            <div className="eyebrow mono" style={{ marginBottom: '12px' }}>
              {block.title}
            </div>
          )}
          <div className="table-responsive-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  {block.headers.map((h, i) => (
                    <th key={i}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    case 'timeline': {
      return (
        <div className="editorial-timeline-block">
          {block.title && <h3 className="editorial-h3">{block.title}</h3>}
          <div className="timeline-flow">
            {block.steps.map((st, i) => (
              <div key={i} className="timeline-step-card">
                <div className="timeline-step-head">
                  <span className="mono timeline-no">
                    {st.stepNumber || String(i + 1).padStart(2, '0')}
                  </span>
                  {st.timeBadge && (
                    <span className="mono timeline-badge">{st.timeBadge}</span>
                  )}
                </div>
                <h4 className="timeline-step-title">{st.title}</h4>
                <p className="timeline-step-desc">{st.description}</p>
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'quote': {
      return (
        <blockquote className="editorial-quote-block">
          <p className="quote-body">“{block.quote}”</p>
          {(block.author || block.source) && (
            <footer className="mono quote-author">
              — {block.author}
              {block.source && <span>, {block.source}</span>}
            </footer>
          )}
        </blockquote>
      );
    }

    case 'callout': {
      const typeClass = `callout-${block.calloutType || 'info'}`;
      return (
        <aside className={`editorial-callout-block ${typeClass}`}>
          {block.title && <div className="mono callout-title">{block.title}</div>}
          <div className="callout-body">{block.text}</div>
        </aside>
      );
    }

    case 'document': {
      const safeFileUrl = sanitizeUrl(block.fileUrl);
      return (
        <div className="editorial-doc-block">
          <div className="doc-icon mono">DOC / {block.fileType || 'PDF'}</div>
          <div className="doc-details">
            <h4 className="doc-title">{block.title}</h4>
            {block.description && <p className="doc-desc">{block.description}</p>}
            {block.fileSize && (
              <span className="mono doc-size">{block.fileSize}</span>
            )}
          </div>
          {safeFileUrl && (
            <a
              href={safeFileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="primary-link doc-btn"
            >
              Mở tài liệu <span>↗</span>
            </a>
          )}
        </div>
      );
    }

    case 'links': {
      return (
        <div className="editorial-links-block">
          {block.title && (
            <div className="mono" style={{ color: 'var(--muted)', marginBottom: '12px' }}>
              {block.title}
            </div>
          )}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px' }}>
            {block.links.map((link, idx) => {
              const safeHref = sanitizeUrl(link.url);
              if (!safeHref) return null;
              return (
                <a
                  key={idx}
                  href={safeHref}
                  target={link.isExternal ? '_blank' : '_self'}
                  rel={link.isExternal ? 'noopener noreferrer' : undefined}
                  className={link.isPrimary ? 'primary-link' : 'text-link'}
                >
                  {link.label} {link.isExternal && <span>↗</span>}
                </a>
              );
            })}
          </div>
        </div>
      );
    }

    case 'custom-field': {
      return (
        <div className="editorial-custom-field-block mono">
          <span className="field-label">{block.label}:</span>{' '}
          <span className="field-value">{String(block.value)}</span>
        </div>
      );
    }

    default:
      return null;
  }
};

const CodeBlockComponent: React.FC<{ block: CodeBlock }> = ({ block }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(block.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="editorial-code-container">
      <div className="code-header mono">
        <span>{block.language || 'plaintext'}</span>
        {block.enableCopy !== false && (
          <button type="button" onClick={handleCopy} className="code-copy-btn">
            {copied ? '✓ ĐÃ CHÉP' : 'COPY'}
          </button>
        )}
      </div>
      <pre className="editorial-code-block">
        <code>{block.code}</code>
      </pre>
      {block.caption && (
        <div className="mono editorial-caption" style={{ marginTop: '6px' }}>
          {block.caption}
        </div>
      )}
    </div>
  );
};
