import React, { useEffect, useState } from 'react';
import {
  ContentTypeDef,
  PageSection,
  ShowcaseFolder,
  ShowcaseItem,
  SiteContent,
  Tag,
} from '../types/portfolio';
import {
  getContentTypes,
  getPageSections,
  getPublicShowcaseData,
  getSiteContent,
  getTags,
} from '../services/siteService';
import { DEFAULT_SITE_CONTENT } from '../data/defaultData';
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

export const PublicPortfolio: React.FC<PublicPortfolioProps> = ({ onSelectProject }) => {
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [showcaseFolders, setShowcaseFolders] = useState<ShowcaseFolder[]>([]);
  const [showcaseItems, setShowcaseItems] = useState<ShowcaseItem[]>([]);
  const [contentTypes, setContentTypes] = useState<ContentTypeDef[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [sections, setSections] = useState<PageSection[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        const [siteData, showcaseData, typeList, tagList, secList] = await Promise.all([
          getSiteContent(),
          getPublicShowcaseData(),
          getContentTypes(false),
          getTags(),
          getPageSections(),
        ]);
        if (isMounted) {
          setContent(siteData);
          setShowcaseFolders(showcaseData.folders || []);
          setShowcaseItems(showcaseData.items || []);
          setContentTypes(typeList || []);
          setTags(tagList || []);
          setSections(secList || []);
        }
      } catch (err) {
        if (import.meta.env.DEV) {
          console.error('Error loading portfolio data:', err);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  // Filter visible sections and sort by order
  const visibleSections = sections
    .filter((s) => s.isVisible !== false)
    .sort((a, b) => a.order - b.order);

  // Fallback default order if no sections configured
  const effectiveSections =
    visibleSections.length > 0
      ? visibleSections
      : [
          { id: 'sec-hero', type: 'hero' as const, isVisible: true, order: 1 },
          { id: 'sec-ticker', type: 'ticker' as const, isVisible: true, order: 2 },
          { id: 'sec-projects', type: 'projects' as const, isVisible: true, order: 3 },
          { id: 'sec-about', type: 'about' as const, isVisible: true, order: 4 },
          { id: 'sec-skills', type: 'skills' as const, isVisible: true, order: 5 },
          { id: 'sec-contact', type: 'contact' as const, isVisible: true, order: 6 },
        ];

  return (
    <div id="top">
      <Header
        brandName={content.hero.displayName}
        monogram={content.hero.monogram}
      />
      <main>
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
                  isLoading={loading}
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
