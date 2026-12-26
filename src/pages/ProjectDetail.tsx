import React, { useEffect, useRef, useState } from 'react';
import {
  ContentTypeDef,
  CustomFieldDef,
  Project,
  ShowcaseFolder,
  ShowcaseItem,
  SiteContent,
} from '../types/portfolio';
import {
  getContentTypes,
  getCustomFieldDefs,
  getShowcaseItemBySlug,
  getSiteContentPublic,
} from '../services/siteService';
import {
  getFolderBreadcrumb,
  getItemTypeLabel,
} from '../utils/showcaseTree';
import { Header } from '../components/public/Header';
import { ProjectArtwork } from '../components/public/ProjectArtwork';
import { ContentBlockRenderer } from '../components/public/ContentBlockRenderer';
import { useAuth } from '../context/AuthContext';
import { sanitizeUrl } from '../utils/sanitizeUrl';

interface ProjectDetailProps {
  slug: string;
  onBack: () => void;
}

export const ProjectDetail: React.FC<ProjectDetailProps> = ({ slug, onBack }) => {
  const { isAdmin } = useAuth();
  const [item, setItem] = useState<ShowcaseItem | null>(null);
  const [folders, setFolders] = useState<ShowcaseFolder[]>([]);
  const [contentTypes, setContentTypes] = useState<ContentTypeDef[]>([]);
  const [customFields, setCustomFields] = useState<CustomFieldDef[]>([]);
  const [siteContent, setSiteContent] = useState<SiteContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const requestIdRef = useRef(0);

  useEffect(() => {
    const reqId = ++requestIdRef.current;
    async function loadData() {
      setLoading(true);
      setNotFound(false);
      try {
        const [result, types, fields, siteRes] = await Promise.all([
          getShowcaseItemBySlug(slug, isAdmin),
          getContentTypes(isAdmin).catch(() => []),
          getCustomFieldDefs().catch(() => []),
          getSiteContentPublic(),
        ]);

        if (reqId !== requestIdRef.current) return;

        setSiteContent(siteRes.content);

        if (result && result.item) {
          const loaded = result.item;
          setItem(loaded);
          setFolders(result.folders || []);
          setContentTypes(types || []);
          setCustomFields(fields || []);

          // SEO Document title & meta description
          const pageTitle = loaded.seo?.metaTitle || `${loaded.title} — ${siteRes.content.hero.displayName || 'Nguyễn Thành Luân'}`;
          document.title = pageTitle;

          const descContent = loaded.seo?.metaDescription || loaded.summary || '';
          if (descContent) {
            let metaDesc = document.querySelector('meta[name="description"]');
            if (!metaDesc) {
              metaDesc = document.createElement('meta');
              metaDesc.setAttribute('name', 'description');
              document.head.appendChild(metaDesc);
            }
            metaDesc.setAttribute('content', descContent);
          }
        } else {
          setNotFound(true);
        }
      } catch (err) {
        if (import.meta.env.DEV) {
          console.error('Error loading showcase detail:', err);
        }
        if (reqId === requestIdRef.current) setNotFound(true);
      } finally {
        if (reqId === requestIdRef.current) setLoading(false);
      }
    }
    loadData();
    window.scrollTo(0, 0);

    return () => {
      requestIdRef.current += 1;
      document.title = 'Nguyễn Thành Luân — Portfolio & CMS';
    };
  }, [slug, isAdmin]);

  if (loading) {
    return (
      <div aria-busy="true" aria-label="Đang tải chi tiết hồ sơ">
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
        <div className="page-shell" style={{ padding: '72px 0 96px' }}>
          <div className="swiss-skeleton-block" style={{ width: '210px', height: '12px', marginBottom: '20px' }} />
          <div className="swiss-skeleton-block" style={{ width: '68%', height: '48px', marginBottom: '16px' }} />
          <div className="swiss-skeleton-block" style={{ width: '52%', height: '18px', marginBottom: '36px' }} />
          <div className="swiss-skeleton-block" style={{ width: '100%', height: '320px' }} />
        </div>
      </div>
    );
  }

  if (notFound || !item) {
    return (
      <div>
        <Header
          onNavigateHome={onBack}
          isDetailPage={true}
          brandName={siteContent?.hero.displayName}
          monogram={siteContent?.hero.monogram}
        />
        <div className="page-shell" style={{ padding: '100px 0' }}>
          <div className="breadcrumb-nav">
            <button
              onClick={onBack}
              className="back-link mono"
              style={{ background: 'none', border: 'none', cursor: 'pointer' }}
            >
              ← Quay lại hồ sơ năng lực
            </button>
          </div>
          <h1 style={{ fontSize: '48px', margin: '30px 0 16px' }}>Không tìm thấy nội dung</h1>
          <p style={{ color: 'var(--muted)', fontSize: '15px', maxWidth: '500px' }}>
            Mục này có thể đã bị gỡ bỏ, đang ở trạng thái nháp/ẩn hoặc đường dẫn không chính xác.
          </p>
          <div style={{ marginTop: '30px' }}>
            <button onClick={onBack} className="primary-link">
              Về trang chủ <span>↖</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const folderBreadcrumb = getFolderBreadcrumb(item.folderId, folders);
  const currentFolder = folderBreadcrumb[folderBreadcrumb.length - 1];
  const typeLabel = getItemTypeLabel(item.type, contentTypes);
  const timelineDisplay = item.timePeriod || item.issueDate || item.year || '—';

  const displayTags =
    item.tags && item.tags.length > 0
      ? item.tags
      : item.technologies && item.technologies.length > 0
      ? item.technologies
      : [];

  const itemCustomFields = customFields
    .map((fieldDef) => ({
      def: fieldDef,
      value: item.customFields?.[fieldDef.key],
    }))
    .filter(
      (entry) =>
        entry.value !== undefined &&
        entry.value !== null &&
        entry.value !== '' &&
        entry.def.displayOnPublic !== false
    );

  const safeCoverUrl = sanitizeUrl(item.coverImageUrl);
  const safeDocumentUrl = sanitizeUrl(item.documentUrl);
  const safeVerifyUrl = sanitizeUrl(item.verifyUrl);
  const safeGithubUrl = sanitizeUrl(item.githubUrl);
  const safeDemoUrl = sanitizeUrl(item.demoUrl);
  const safeVideoUrl = sanitizeUrl(item.videoUrl);
  const safeExternalUrl = sanitizeUrl(item.externalUrl);

  const legacyProjectAdapter: Project = {
    id: item.id,
    title: item.title,
    slug: item.slug,
    category: currentFolder?.name || 'Engineering',
    year: timelineDisplay,
    summary: item.summary,
    technologies: item.technologies || [],
    status: item.status,
    featured: item.featured,
    artType: item.artType,
    coverImageUrl: safeCoverUrl,
    displayOrder: item.displayOrder,
  };

  return (
    <div>
      <Header
        onNavigateHome={onBack}
        isDetailPage={true}
        brandName={siteContent?.hero.displayName}
        monogram={siteContent?.hero.monogram}
      />

      <main className="page-shell">
        {/* Detail Hero Header */}
        <div className="project-detail-hero">
          <div
            className="breadcrumb-nav"
            style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}
          >
            <button
              onClick={onBack}
              className="back-link mono"
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
            >
              ← QUAY LẠI HỒ SƠ
            </button>

            {folderBreadcrumb.map((fld, idx) => {
              const isLast = idx === folderBreadcrumb.length - 1;
              return (
                <React.Fragment key={fld.id}>
                  <span className="mono" style={{ color: 'var(--line)' }}>
                    /
                  </span>
                  <span
                    className="mono"
                    style={{
                      color: isLast ? 'var(--accent)' : 'var(--muted)',
                      fontSize: '12px',
                      fontWeight: isLast ? 600 : 400,
                    }}
                  >
                    {fld.name}
                  </span>
                </React.Fragment>
              );
            })}
          </div>

          <div className="eyebrow mono" style={{ marginTop: '16px' }}>
            {typeLabel}
            {currentFolder ? ` · ${currentFolder.name}` : ''}
            {timelineDisplay !== '—' ? ` · ${timelineDisplay}` : ''}
            {item.status === 'draft' && (
              <span style={{ marginLeft: '12px', color: 'var(--accent)' }}>
                [BẢN NHÁP / DRAFT PREVIEW]
              </span>
            )}
            {item.status === 'archived' && (
              <span style={{ marginLeft: '12px', color: 'var(--muted)' }}>
                [LƯU TRỮ / ARCHIVED]
              </span>
            )}
            {item.isVisible === false && (
              <span style={{ marginLeft: '12px', color: 'var(--muted)' }}>
                [ĐANG ẨN CÔNG KHAI]
              </span>
            )}
          </div>

          <h1 className="project-detail-title">{item.title}</h1>

          {item.summary && <p className="project-detail-summary">{item.summary}</p>}

          {/* Adaptive Metadata Bar per Content Type */}
          <div className="project-meta-grid mono">
            <div className="project-meta-item">
              <div className="meta-label">Loại nội dung</div>
              <div className="meta-value">{typeLabel}</div>
            </div>

            {currentFolder && (
              <div className="project-meta-item">
                <div className="meta-label">Thư mục</div>
                <div className="meta-value">
                  {folderBreadcrumb.map((f) => f.name).join(' › ')}
                </div>
              </div>
            )}

            <div className="project-meta-item">
              <div className="meta-label">
                {item.type === 'certificate' ? 'Ngày cấp' : 'Thời gian'}
              </div>
              <div className="meta-value">{timelineDisplay}</div>
            </div>

            {item.issuer && (
              <div className="project-meta-item">
                <div className="meta-label">Đơn vị cấp</div>
                <div className="meta-value">{item.issuer}</div>
              </div>
            )}

            {item.credentialId && (
              <div className="project-meta-item">
                <div className="meta-label">Mã chứng chỉ</div>
                <div className="meta-value">{item.credentialId}</div>
              </div>
            )}

            {item.organization && (
              <div className="project-meta-item">
                <div className="meta-label">Tổ chức / Đơn vị</div>
                <div className="meta-value">{item.organization}</div>
              </div>
            )}

            {item.result && (
              <div className="project-meta-item">
                <div className="meta-label">Kết quả / Danh hiệu</div>
                <div className="meta-value" style={{ color: 'var(--accent)', fontWeight: 700 }}>
                  {item.result}
                </div>
              </div>
            )}

            {item.role && (
              <div className="project-meta-item">
                <div className="meta-label">Vai trò</div>
                <div className="meta-value">{item.role}</div>
              </div>
            )}

            {safeVerifyUrl && (
              <div className="project-meta-item">
                <div className="meta-label">Xác thực chứng chỉ</div>
                <div className="meta-value">
                  <a
                    href={safeVerifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-link"
                  >
                    Kiểm tra liên kết ↗
                  </a>
                </div>
              </div>
            )}

            {safeGithubUrl && (
              <div className="project-meta-item">
                <div className="meta-label">Source Code</div>
                <div className="meta-value">
                  <a
                    href={safeGithubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-link"
                  >
                    GitHub Repository ↗
                  </a>
                </div>
              </div>
            )}

            {safeVideoUrl && (
              <div className="project-meta-item">
                <div className="meta-label">Live Demo / Video</div>
                <div className="meta-value">
                  <a
                    href={safeVideoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-link"
                  >
                    Video Demo ↗
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Visual Showcase Frame */}
        {(safeCoverUrl || item.type === 'project') && (
          <div style={{ margin: '40px 0 30px' }}>
            {safeCoverUrl ? (
              <div
                className="project-main-cover-frame"
                style={{
                  border: '1px solid var(--line)',
                  background: 'var(--white)',
                  overflow: 'hidden',
                }}
              >
                <img
                  src={safeCoverUrl}
                  alt={item.title}
                  style={{
                    width: '100%',
                    maxHeight: '540px',
                    objectFit: item.type === 'certificate' ? 'contain' : 'cover',
                    background: item.type === 'certificate' ? '#fbfaf7' : undefined,
                    display: 'block',
                  }}
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
            ) : (
              <ProjectArtwork project={legacyProjectAdapter} index={0} />
            )}
          </div>
        )}

        {/* Document / PDF Certificate Attachment */}
        {safeDocumentUrl && (
          <div className="editorial-doc-block" style={{ marginTop: '24px' }}>
            <div className="doc-icon mono">PDF / DOC</div>
            <div className="doc-details">
              <div className="doc-title">Tài liệu / Chứng nhận đính kèm</div>
              <div className="doc-desc mono">Mở hoặc tải bản gốc tài liệu liên quan</div>
            </div>
            <a
              href={safeDocumentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="admin-button doc-btn"
            >
              Mở tài liệu ↗
            </a>
          </div>
        )}

        {/* Content Body Grid */}
        <div className="project-body-grid">
          <article className="project-main-content">
            {/* Flexible Key-Value Data Specs */}
            {item.customData && item.customData.length > 0 && (
              <div className="editorial-specs-block" style={{ marginTop: 0, marginBottom: '36px' }}>
                <div className="eyebrow mono" style={{ marginBottom: '12px' }}>
                  THÔNG TIN CHI TIẾT
                </div>
                <div className="specs-table">
                  {item.customData.map((row, idx) => (
                    <div key={`${row.label}-${idx}`} className="specs-row">
                      <span className="specs-label mono">{row.label}</span>
                      <span className="specs-value">{row.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <ContentBlockRenderer
              blocks={item.blocks}
              fallbackMarkdown={item.content || ''}
            />

            {/* Fallback message when item has only metadata + summary */}
            {(!item.blocks || item.blocks.length === 0) &&
              !item.content &&
              (!item.customData || item.customData.length === 0) && (
                <div
                  style={{
                    padding: '24px',
                    border: '1px solid var(--line)',
                    background: 'var(--white)',
                  }}
                >
                  <div className="mono" style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '8px' }}>
                    MÔ TẢ TỔNG QUAN
                  </div>
                  <p style={{ margin: 0, lineHeight: 1.75 }}>
                    {item.summary || 'Thông tin chi tiết đang được cập nhật.'}
                  </p>
                </div>
              )}

            {/* Gallery Images Section */}
            {(!item.blocks || item.blocks.length === 0) &&
              item.galleryUrls &&
              item.galleryUrls.length > 0 && (
                <div style={{ marginTop: '48px' }}>
                  <div className="eyebrow mono">HÌNH ẢNH MINH HỌA & TƯ LIỆU</div>
                  <div className="gallery-grid">
                    {item.galleryUrls.map((url, idx) => {
                      const safeGalleryUrl = sanitizeUrl(url);
                      if (!safeGalleryUrl) return null;
                      return (
                        <div key={idx} className="gallery-item">
                          <img
                            src={safeGalleryUrl}
                            alt={`${item.title} - ảnh ${idx + 1}`}
                            loading="lazy"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
          </article>

          {/* Sidebar Info */}
          <aside>
            <div className="project-sidebar-card">
              <h4 className="mono">
                {item.type === 'project' ? 'Công nghệ & Tags' : 'Từ khóa & Chủ đề'}
              </h4>
              <div className="skill-list" style={{ marginTop: '12px' }}>
                {displayTags.length > 0 ? (
                  displayTags.map((tagVal, tIdx) => <span key={tIdx}>{tagVal}</span>)
                ) : (
                  <span className="mono" style={{ color: 'var(--muted)' }}>
                    Chưa gắn thẻ
                  </span>
                )}
              </div>

              {/* Dynamic Custom Fields Section */}
              {itemCustomFields.length > 0 && (
                <div style={{ marginTop: '28px', paddingTop: '20px', borderTop: '1px solid #d4d0c4' }}>
                  <h4 className="mono">Thông số bổ sung</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '12px' }}>
                    {itemCustomFields.map(({ def, value }) => (
                      <div key={def.id} style={{ fontSize: '13px' }}>
                        <div
                          className="mono"
                          style={{ color: 'var(--muted)', fontSize: '11px', textTransform: 'uppercase' }}
                        >
                          {def.label}
                        </div>
                        <div style={{ fontWeight: 500, marginTop: '2px', color: 'var(--ink)' }}>
                          {def.type === 'boolean'
                            ? value
                              ? '✓ Có'
                              : '✗ Không'
                            : def.type === 'url' && sanitizeUrl(String(value)) ? (
                              <a
                                href={sanitizeUrl(String(value))}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-link"
                              >
                                {String(value)} ↗
                              </a>
                            ) : Array.isArray(value) ? (
                              value.join(', ')
                            ) : (
                              String(value)
                            )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Links & Resources */}
              <div style={{ marginTop: '28px', paddingTop: '20px', borderTop: '1px solid #d4d0c4' }}>
                <h4 className="mono">Liên kết & Tài nguyên</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
                  {safeGithubUrl && (
                    <a
                      href={safeGithubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link"
                    >
                      Xem mã nguồn GitHub ↗
                    </a>
                  )}

                  {safeDemoUrl && (
                    <a
                      href={safeDemoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link"
                    >
                      Xem Live Demo ↗
                    </a>
                  )}

                  {safeVideoUrl && (
                    <a
                      href={safeVideoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link"
                    >
                      Xem video demo / mô phỏng ↗
                    </a>
                  )}

                  {safeVerifyUrl && (
                    <a
                      href={safeVerifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link"
                    >
                      Xác thực chứng chỉ gốc ↗
                    </a>
                  )}

                  {safeDocumentUrl && (
                    <a
                      href={safeDocumentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link"
                    >
                      Tài liệu / PDF đính kèm ↗
                    </a>
                  )}

                  {safeExternalUrl && (
                    <a
                      href={safeExternalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link"
                    >
                      Liên kết tham khảo ↗
                    </a>
                  )}

                  {!safeGithubUrl &&
                    !safeDemoUrl &&
                    !safeVideoUrl &&
                    !safeVerifyUrl &&
                    !safeDocumentUrl &&
                    !safeExternalUrl && (
                      <span className="mono" style={{ color: 'var(--muted)' }}>
                        Tài nguyên nội bộ
                      </span>
                    )}
                </div>
              </div>

              <div style={{ marginTop: '35px' }}>
                <button
                  onClick={onBack}
                  className="admin-button admin-button-secondary"
                  style={{ width: '100%', fontSize: '12px', padding: '10px' }}
                >
                  ← Về hồ sơ năng lực
                </button>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Editorial Footer */}
      <footer className="contact-section" style={{ marginTop: '40px', padding: '40px 0 24px' }}>
        <div className="page-shell">
          <div className="footer mono" style={{ borderTop: 'none', paddingTop: 0 }}>
            <span>{siteContent?.footer.copyright || '© 2026 Nguyễn Thành Luân'}</span>
            <span>{siteContent?.footer.tagline || 'Personal Competency Portfolio & CMS'}</span>
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              {siteContent?.footer.backToTopText || 'Back to top ↑'}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
