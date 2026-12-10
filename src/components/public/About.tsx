import React from 'react';
import { AboutContent } from '../../types/portfolio';
import { sanitizeUrl } from '../../utils/sanitizeUrl';

interface AboutProps {
  content: AboutContent;
  sectionTitleOverride?: string;
}

export const About: React.FC<AboutProps> = ({ content, sectionTitleOverride }) => {
  const paragraphs =
    content.paragraphs && content.paragraphs.length > 0
      ? content.paragraphs.map((p) => p.trim()).filter(Boolean)
      : content.copy
      ? [content.copy]
      : [];

  const safeAboutImage = sanitizeUrl(content.aboutImageUrl);
  const customDetails = (content.customDetails || []).filter(
    (d) => d.label.trim() && d.value.trim()
  );
  const timeline = (content.timeline || []).filter(
    (t) => t.title.trim() || t.period.trim()
  );

  return (
    <section className="about-section" id="about">
      <div className="page-shell about-grid">
        <div>
          <div className="section-index mono">02 / About</div>
          <h2>
            {sectionTitleOverride ||
              content.sectionTitle ||
              'Không chỉ học cách dùng công nghệ.'}
          </h2>

          {safeAboutImage && (
            <figure className="about-media-frame">
              <img
                src={safeAboutImage}
                alt={content.aboutImageCaption || content.sectionTitle || 'Giới thiệu'}
                loading="lazy"
              />
              {content.aboutImageCaption?.trim() && (
                <figcaption className="mono">{content.aboutImageCaption}</figcaption>
              )}
            </figure>
          )}
        </div>

        <div>
          <p className="about-lead">{content.lead}</p>
          {paragraphs.map((paragraph, idx) => (
            <p key={idx} className="about-copy">
              {paragraph}
            </p>
          ))}

          {content.careerDirection?.trim() && (
            <div className="about-career-box">
              <div className="mono about-career-label">ĐỊNH HƯỚNG NGHỀ NGHIỆP</div>
              <p className="about-career-text">{content.careerDirection}</p>
            </div>
          )}

          <div className="about-details">
            {content.education?.trim() && (
              <div className="detail-row">
                <span className="mono">Education</span>
                <span>{content.education}</span>
              </div>
            )}
            {content.focus?.trim() && (
              <div className="detail-row">
                <span className="mono">Focus</span>
                <span>{content.focus}</span>
              </div>
            )}
            {content.approach?.trim() && (
              <div className="detail-row">
                <span className="mono">Approach</span>
                <span>{content.approach}</span>
              </div>
            )}
            {customDetails.map((row) => (
              <div key={row.id} className="detail-row">
                <span className="mono">{row.label}</span>
                <span>{row.value}</span>
              </div>
            ))}
          </div>

          {timeline.length > 0 && (
            <div className="about-timeline-wrap">
              <div className="mono about-timeline-heading">
                HÀNH TRÌNH HỌC TẬP &amp; PHÁT TRIỂN
              </div>
              <div className="about-timeline-list">
                {timeline.map((item) => (
                  <div key={item.id} className="about-timeline-item">
                    <div className="mono about-timeline-period">{item.period}</div>
                    <div>
                      <div className="about-timeline-title">{item.title}</div>
                      {item.organization?.trim() && (
                        <div className="about-timeline-org">{item.organization}</div>
                      )}
                      {item.description?.trim() && (
                        <p className="about-timeline-desc">{item.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
