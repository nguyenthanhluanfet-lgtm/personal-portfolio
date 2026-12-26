import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ContentTypeDef,
  PageSection,
  ShowcaseFolder,
  ShowcaseItem,
  SiteContent,
  Tag,
} from '../types/portfolio';
import {
  DEFAULT_PAGE_SECTIONS,
  getContentTypes,
  getPageSections,
  getPublicShowcaseData,
  getSiteContentPublic,
  getTags,
} from '../services/siteService';
import { Header } from '../components/public/Header';
import { Hero } from '../components/public/Hero';
import { Ticker } from '../components/public/Ticker';
import { ShowcaseSection } from '../components/public/ShowcaseSection';
import { About } from '../components/public/About';
import { Toolkit } from '../components/public/Toolkit';
import { ContactFooter } from '../components/public/ContactFooter';
import { renderMarkdown } from '../utils/markdown';

interface PublicPortfolioProps {
  onSelectProject: (slug: string, type?: string) => void;
}

const PortfolioLoadingSkeleton: React.FC = () => (
  <div id="top" aria-busy="true" aria-label="Đang tải dữ liệu portfolio">
    <header className="page-shell topbar">
      <div className="wordmark" aria-hidden="true">
        <span
          className="wordmark-mark swiss-skeleton-block"
          style={{ borderColor: 'var(--line)' }}
        />
        <span className="swiss-skeleton-block" style={{ width: '160px', height: '13px' }} />
      </div>
      <nav className="nav" aria-hidden="true">
        <span className="swiss-skeleton-block" style={{ width: '48px', height: '12px' }} />
        <span className="swiss-skeleton-block" style={{ width: '68px', height: '12px' }} />
        <span className="swiss-skeleton-block" style={{ width: '56px', height: '12px' }} />
        <span className="swiss-skeleton-block" style={{ width: '92px', height: '36px' }} />
      </nav>
    </header>

    <main>
      <section className="page-shell hero">
        <div>
          <div
            className="swiss-skeleton-block"
            style={{ width: '180px', height: '12px', marginBottom: '28px' }}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxWidth: '640px' }}>
            <div className="swiss-skeleton-block" style={{ width: '88%', height: '64px' }} />
            <div className="swiss-skeleton-block" style={{ width: '56%', height: '64px' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '480px', marginTop: '34px' }}>
            <div className="swiss-skeleton-block" style={{ width: '100%', height: '14px' }} />
            <div className="swiss-skeleton-block" style={{ width: '92%', height: '14px' }} />
            <div className="swiss-skeleton-block" style={{ width: '70%', height: '14px' }} />
          </div>
          <div className="hero-links">
            <div className="swiss-skeleton-block" style={{ width: '158px', height: '46px' }} />
            <div className="swiss-skeleton-block" style={{ width: '110px', height: '18px' }} />
          </div>
        </div>

        <aside className="hero-aside">
          <div
            className="portrait-card swiss-skeleton-block"
            style={{ background: '#e5e2d9' }}
          />
          <div className="side-note" style={{ marginTop: '14px' }}>
            <span className="swiss-skeleton-block" style={{ width: '95px', height: '11px' }} />
            <span className="swiss-skeleton-block" style={{ width: '125px', height: '11px' }} />
          </div>
        </aside>
      </section>

      <section className="page-shell" style={{ paddingBottom: '72px' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '22px',
          }}
        >
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="swiss-skeleton-card">
              <div className="swiss-skeleton-block" style={{ width: '100%', height: '160px' }} />
              <div className="swiss-skeleton-block" style={{ width: '38%', height: '11px' }} />
              <div className="swiss-skeleton-block" style={{ width: '82%', height: '20px' }} />
              <div className="swiss-skeleton-block" style={{ width: '65%', height: '13px' }} />
            </div>
          ))}
        </div>
      </section>
    </main>
  </div>
);

export const PublicPortfolio: React.FC<PublicPortfolioProps> = ({ onSelectProject }) => {
  const [content, setContent] = useState<SiteContent | null>(null);
  const [showcaseFolders, setShowcaseFolders] = useState<ShowcaseFolder[]>([]);
  const [showcaseItems, setShowcaseItems] = useState<ShowcaseItem[]>([]);
  const [contentTypes, setContentTypes] = useState<ContentTypeDef[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [sections, setSections] = useState<PageSection[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [connectionWarning, setConnectionWarning] = useState<boolean>(false);

  const requestIdRef = useRef(0);

  const loadData = useCallback(async () => {
    const reqId = ++requestIdRef.current;
    setLoading(true);
    setConnectionWarning(false);

    try {
      const [siteResult, showcaseData, typeList, tagList, secList] = await Promise.all([
        getSiteContentPublic(),
        getPublicShowcaseData(),
        getContentTypes(false),
        getTags(),
        getPageSections(),
      ]);

      if (reqId !== requestIdRef.current) return;

      setContent(siteResult.content);
      setConnectionWarning(siteResult.hasConnectionError);
      setShowcaseFolders(showcaseData.folders || []);
      setShowcaseItems(showcaseData.items || []);
      setContentTypes(typeList || []);
      setTags(tagList || []);
      setSections(secList && secList.length > 0 ? secList : DEFAULT_PAGE_SECTIONS);
    } catch (err) {
      if (import.meta.env.DEV) {
        console.error('Error loading portfolio data:', err);
      }
      if (reqId !== requestIdRef.current) return;
      const { content: fallbackContent } = await getSiteContentPublic();
      if (reqId !== requestIdRef.current) return;
      setContent(fallbackContent);
      setSections(DEFAULT_PAGE_SECTIONS);
      setConnectionWarning(true);
    } finally {
      if (reqId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadData();
    return () => {
      // Invalidate any in-flight request on unmount
      requestIdRef.current += 1;
    };
  }, [loadData]);

  // Do not render default/stale content before Firestore initialization completes
  if (loading || !content || !sections) {
    return <PortfolioLoadingSkeleton />;
  }

  // Filter visible sections and sort by order
  const effectiveSections = sections
    .filter((s) => s.isVisible !== false)
    .sort((a, b) => a.order - b.order);

  return (
    <div id="top">
      <Header
        brandName={content.hero.displayName}
        monogram={content.hero.monogram}
      />
      <main>
        {connectionWarning && (
          <div className="page-shell">
            <div className="swiss-connection-notice" role="status">
              <span>
                Không thể đồng bộ dữ liệu mới nhất từ máy chủ. Đang hiển thị nội dung dự phòng.
              </span>
              <button
                type="button"
                onClick={loadData}
                className="text-link mono"
                style={{ background: 'none', borderTop: 'none', borderLeft: 'none', borderRight: 'none' }}
              >
                Thử tải lại ↻
              </button>
            </div>
          </div>
        )}

        {effectiveSections.map((sec) => {
          switch (sec.type) {
            case 'hero':
              return <Hero key={sec.id} content={content.hero} />;

            case 'ticker':
              return (
                <Ticker
                  key={sec.id}
                  items={content.hero.tickerItems || []}
                />
              );

            case 'projects':
            case 'category-showcase':
              return (
                <ShowcaseSection
                  key={sec.id}
                  folders={showcaseFolders}
                  items={showcaseItems}
                  contentTypes={contentTypes}
                  tags={tags}
                  pinnedItemIds={content.hero.pinnedItemIds}
                  sectionTitleOverride={
                    sec.title && sec.title !== 'Selected Projects Showcase' ? sec.title : undefined
                  }
                  sectionSubtitleOverride={sec.subtitle}
                  onSelectItem={onSelectProject}
                  isLoading={false}
                />
              );

            case 'about':
              return (
                <About
                  key={sec.id}
                  content={content.about}
                  sectionTitleOverride={
                    sec.title && sec.title !== 'About & Education' ? sec.title : undefined
                  }
                />
              );

            case 'skills':
              return (
                <Toolkit
                  key={sec.id}
                  categories={content.skills.categories || []}
                  sectionTitle={
                    content.skills.sectionTitle ||
                    (sec.title && sec.title !== 'Skills & Toolkit' ? sec.title : undefined)
                  }
                  sectionDescription={content.skills.sectionDescription || sec.subtitle}
                />
              );

            case 'custom-text':
            case 'education':
            case 'timeline':
            case 'gallery':
              return (
                <section key={sec.id} className="about-section" style={{ background: '#f0eee6' }}>
                  <div className="page-shell">
                    <div className="eyebrow mono">MỤC NỘI DUNG TÙY CHỌN</div>
                    {sec.title && <h2 style={{ marginBottom: '14px' }}>{sec.title}</h2>}
                    {sec.subtitle && (
                      <div className="editorial-prose" style={{ marginTop: '20px' }}>
                        {renderMarkdown(sec.subtitle)}
                      </div>
                    )}
                    {sec.content && (
                      <div className="editorial-prose" style={{ marginTop: '14px' }}>
                        {renderMarkdown(sec.content)}
                      </div>
                    )}
                  </div>
                </section>
              );

            case 'contact':
              return (
                <ContactFooter
                  key={sec.id}
                  contact={content.contacts}
                  socialLinks={content.socialLinks}
                  footer={content.footer}
                  sectionTitleOverride={
                    sec.title && sec.title !== 'Contact & Footer' ? sec.title : undefined
                  }
                />
              );

            default:
              return null;
          }
        })}
      </main>
    </div>
  );
};
