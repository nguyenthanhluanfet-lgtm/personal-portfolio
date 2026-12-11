import React, { useEffect, useState } from 'react';
import {
  ContentBlock,
  ContentTypeDef,
  CustomFieldDef,
  CustomKeyValueField,
  ProjectStatus,
  ShowcaseFolder,
  ShowcaseItem,
  ShowcaseItemType,
  Tag,
} from '../../types/portfolio';
import { slugify } from '../../utils/slugify';
import { parseMediaUrl } from '../../utils/mediaUrl';
import { sanitizeUrl } from '../../utils/sanitizeUrl';
import { buildAdminFolderTree, flattenFolderTree } from '../../utils/showcaseTree';
import { ContentBlockBuilder } from './ContentBlockBuilder';
import { ShowcaseIcon } from './ShowcaseIcon';

interface ShowcaseItemModalProps {
  isOpen: boolean;
  item: ShowcaseItem | null;
  defaultFolderId?: string;
  defaultType?: ShowcaseItemType;
  folders: ShowcaseFolder[];
  contentTypes: ContentTypeDef[];
  tags: Tag[];
  customFields: CustomFieldDef[];
  onClose: () => void;
  onSave: (data: Omit<ShowcaseItem, 'id'> & { id?: string }) => Promise<void>;
}

type EditorTab = 'main' | 'media' | 'content' | 'meta' | 'publish';

export const ShowcaseItemModal: React.FC<ShowcaseItemModalProps> = ({
  isOpen,
  item,
  defaultFolderId,
  defaultType = 'project',
  folders,
  contentTypes,
  tags,
  customFields,
  onClose,
  onSave,
}) => {
  const isEditing = Boolean(item?.id);
  const [activeTab, setActiveTab] = useState<EditorTab>('main');

  // Core routing & classification
  const [folderId, setFolderId] = useState('');
  const [type, setType] = useState<ShowcaseItemType>(defaultType);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugManual, setSlugManual] = useState(false);
  const [summary, setSummary] = useState('');
  const [displayOrder, setDisplayOrder] = useState(1);

  // Common / Time / Attribution
  const [year, setYear] = useState('');
  const [timePeriod, setTimePeriod] = useState('');
  const [role, setRole] = useState('');

  // Project fields
  const [technologiesText, setTechnologiesText] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [newTagInput, setNewTagInput] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [featured, setFeatured] = useState(false);
  const [artType, setArtType] = useState<'control-panel' | 'circuit' | 'learning-board' | 'image'>('image');

  // Certificate fields
  const [issuer, setIssuer] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [credentialId, setCredentialId] = useState('');
  const [verifyUrl, setVerifyUrl] = useState('');

  // Achievement & Activity fields
  const [organization, setOrganization] = useState('');
  const [result, setResult] = useState('');
  const [externalUrl, setExternalUrl] = useState('');

  // Media & Docs
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [coverImageOriginalUrl, setCoverImageOriginalUrl] = useState('');
  const [coverWarning, setCoverWarning] = useState<string | null>(null);
  const [documentUrl, setDocumentUrl] = useState('');
  const [documentOriginalUrl, setDocumentOriginalUrl] = useState('');
  const [galleryText, setGalleryText] = useState('');

  // Content
  const [blocks, setBlocks] = useState<ContentBlock[]>([]);
  const [markdownContent, setMarkdownContent] = useState('');
  const [contentMode, setContentMode] = useState<'builder' | 'markdown'>('markdown');

  // Flexible custom fields + SEO
  const [customData, setCustomData] = useState<CustomKeyValueField[]>([]);
  const [fieldValues, setFieldValues] = useState<Record<string, any>>({});
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [ogImage, setOgImage] = useState('');

  // Publishing
  const [status, setStatus] = useState<'draft' | 'published' | 'archived'>('draft');
  const [isVisible, setIsVisible] = useState(true);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (item) {
      setFolderId(item.folderId || defaultFolderId || folders[0]?.id || '');
      setType(item.type || 'project');
      setTitle(item.title || '');
      setSlug(item.slug || '');
      setSlugManual(true);
      setSummary(item.summary || '');
      setDisplayOrder(item.displayOrder || 1);

      setYear(item.year || '');
      setTimePeriod(item.timePeriod || item.year || '');
      setRole(item.role || '');

      setTechnologiesText((item.technologies || []).join(', '));
      setSelectedTags(item.tags || item.technologies || []);
      setGithubUrl(item.githubUrl || '');
      setDemoUrl(item.demoUrl || '');
      setVideoUrl(item.videoUrl || '');
      setFeatured(Boolean(item.featured));
      setArtType(item.artType || 'image');

      setIssuer(item.issuer || '');
      setIssueDate(item.issueDate || '');
      setCredentialId(item.credentialId || '');
      setVerifyUrl(item.verifyUrl || '');

      setOrganization(item.organization || '');
      setResult(item.result || '');
      setExternalUrl(item.externalUrl || '');

      setCoverImageUrl(item.coverImageUrl || '');
      setCoverImageOriginalUrl(item.coverImageOriginalUrl || item.coverImageUrl || '');
      setDocumentUrl(item.documentUrl || '');
      setDocumentOriginalUrl(item.documentOriginalUrl || item.documentUrl || '');
      setGalleryText((item.galleryUrls || []).join('\n'));

      setBlocks(item.blocks || []);
      setMarkdownContent(item.content || '');
      setContentMode(item.blocks && item.blocks.length > 0 ? 'builder' : 'markdown');

      setCustomData(item.customData || []);
      setFieldValues(item.customFields || {});
      setMetaTitle(item.seo?.metaTitle || '');
      setMetaDescription(item.seo?.metaDescription || '');
      setOgImage(item.seo?.ogImage || '');

      setStatus(item.status || 'draft');
      setIsVisible(item.isVisible !== false);
    } else {
      setFolderId(defaultFolderId || folders[0]?.id || '');
      setType(defaultType || 'project');
      setTitle('');
      setSlug('');
      setSlugManual(false);
      setSummary('');
      setDisplayOrder(1);

      const thisYear = String(new Date().getFullYear());
      setYear(thisYear);
      setTimePeriod(thisYear);
      setRole('');

      setTechnologiesText('');
      setSelectedTags([]);
      setGithubUrl('');
      setDemoUrl('');
      setVideoUrl('');
      setFeatured(false);
      setArtType('image');

      setIssuer('');
      setIssueDate('');
      setCredentialId('');
      setVerifyUrl('');

      setOrganization('');
      setResult('');
      setExternalUrl('');

      setCoverImageUrl('');
      setCoverImageOriginalUrl('');
      setDocumentUrl('');
      setDocumentOriginalUrl('');
      setGalleryText('');

      setBlocks([]);
      setMarkdownContent('');
      setContentMode('markdown');

      setCustomData([]);
      setFieldValues({});
      setMetaTitle('');
      setMetaDescription('');
      setOgImage('');

      setStatus('published');
      setIsVisible(true);
    }

    setCoverWarning(null);
    setError(null);
    setActiveTab('main');
  }, [isOpen, item, defaultFolderId, defaultType, folders]);

  if (!isOpen) return null;

  const flatFolders = flattenFolderTree(buildAdminFolderTree(folders, []));
  const activeTypeDef = contentTypes.find((ct) => ct.key === type);

  const handleCoverChange = (val: string) => {
    setCoverImageOriginalUrl(val);
    if (!val.trim()) {
      setCoverImageUrl('');
      setCoverWarning(null);
      return;
    }
    const parsed = parseMediaUrl(val);
    setCoverImageUrl(parsed.directUrl);
    setCoverWarning(parsed.warning || null);
  };

  const handleDocumentChange = (val: string) => {
    setDocumentOriginalUrl(val);
    if (!val.trim()) {
      setDocumentUrl('');
      return;
    }
    const parsed = parseMediaUrl(val);
    setDocumentUrl(parsed.embedUrl || parsed.directUrl || val.trim());
  };

  const handleTagToggle = (tagSlug: string) => {
    setSelectedTags((prev) =>
      prev.includes(tagSlug) ? prev.filter((t) => t !== tagSlug) : [...prev, tagSlug]
    );
  };

  const handleAddCustomTag = () => {
    const trimmed = newTagInput.trim();
    if (!trimmed) return;
    const s = slugify(trimmed);
    if (!selectedTags.includes(s)) {
      setSelectedTags((prev) => [...prev, s]);
    }
    setNewTagInput('');
  };

  const handleAddCustomRow = () => {
    setCustomData((prev) => [...prev, { label: '', value: '' }]);
  };

  const handleSubmit = async (overrideStatus?: 'draft' | 'published' | 'archived') => {
    if (!folderId) {
      setError('Vui lòng chọn thư mục chứa nội dung này.');
      setActiveTab('main');
      return;
    }
    if (!title.trim()) {
      setError('Vui lòng nhập tiêu đề.');
      setActiveTab('main');
      return;
    }
    if (!slug.trim()) {
      setError('Vui lòng nhập slug URL.');
      setActiveTab('main');
      return;
    }

    setSaving(true);
    setError(null);

    const parsedTechs = technologiesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const galleryUrls = galleryText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((u) => parseMediaUrl(u).directUrl);

    const finalStatus = overrideStatus || status;

    const finalSlug = slugify(slug.trim());
    if (!finalSlug) {
      setError('Slug URL phải chứa ít nhất một ký tự chữ cái hoặc số hợp lệ.');
      setActiveTab('main');
      setSaving(false);
      return;
    }

    const seoPayload: { metaTitle?: string; metaDescription?: string; ogImage?: string } = {};
    if (metaTitle.trim()) seoPayload.metaTitle = metaTitle.trim();
    if (metaDescription.trim()) seoPayload.metaDescription = metaDescription.trim();
    const resolvedOgImage = ogImage.trim() || coverImageUrl.trim();
    if (resolvedOgImage) seoPayload.ogImage = resolvedOgImage;

    try {
      await onSave({
        id: item?.id,
        folderId,
        type,
        title: title.trim(),
        slug: finalSlug,
        summary: summary.trim(),
        status: finalStatus,
        isVisible,
        displayOrder: Number(displayOrder) || 1,
        coverImageUrl: coverImageUrl.trim() || undefined,
        coverImageOriginalUrl: coverImageOriginalUrl.trim() || undefined,
        galleryUrls: galleryUrls.length > 0 ? galleryUrls : undefined,
        documentUrl: documentUrl.trim() || undefined,
        documentOriginalUrl: documentOriginalUrl.trim() || undefined,
        year: (year || timePeriod || '').trim() || undefined,
        timePeriod: timePeriod.trim() || undefined,
        role: role.trim() || undefined,
        technologies: parsedTechs.length > 0 ? parsedTechs : selectedTags,
        tags: selectedTags.length > 0 ? selectedTags : parsedTechs.map(slugify),
        githubUrl: githubUrl.trim() || undefined,
        demoUrl: demoUrl.trim() || undefined,
        videoUrl: videoUrl.trim() || undefined,
        featured,
        artType,
        issuer: issuer.trim() || undefined,
        issueDate: issueDate.trim() || undefined,
        credentialId: credentialId.trim() || undefined,
        verifyUrl: verifyUrl.trim() || undefined,
        organization: organization.trim() || undefined,
        result: result.trim() || undefined,
        externalUrl: externalUrl.trim() || undefined,
        customData: customData.filter((r) => r.label.trim() && r.value.trim()),
        customFields: fieldValues,
        content: markdownContent.trim() || undefined,
        blocks: blocks.length > 0 ? blocks : undefined,
        seo: Object.keys(seoPayload).length > 0 ? seoPayload : undefined,
        legacyProjectId: item?.legacyProjectId,
      });
      onClose();
    } catch (err: any) {
      setError(err.message || 'Lỗi khi lưu nội dung.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-modal-backdrop" onClick={onClose}>
      <div
        className="admin-modal-card"
        style={{ maxWidth: '980px', width: '95vw', maxHeight: '92vh', padding: '28px 34px' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', gap: '12px', flexWrap: 'wrap' }}>
          <div>
            <div className="eyebrow mono" style={{ marginBottom: '4px' }}>
              {isEditing ? 'CHỈNH SỬA MỤC NĂNG LỰC' : 'THÊM NỘI DUNG TRƯNG BÀY MỚI'}
              {activeTypeDef ? ` · ${activeTypeDef.singularLabel.toUpperCase()}` : ''}
            </div>
            <h2 style={{ fontSize: '24px', letterSpacing: '-0.04em', margin: 0 }}>
              {isEditing ? title || 'Chỉnh sửa nội dung' : 'Nội dung mới'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="mono"
            style={{ background: 'none', border: '1px solid var(--line)', padding: '6px 14px', cursor: 'pointer' }}
          >
            ĐÓNG [ESC]
          </button>
        </div>

        {error && (
          <div style={{ background: '#f8e9e4', border: '1px solid #e58a6c', color: '#8b2b13', padding: '10px 14px', fontSize: '13px', marginBottom: '14px' }}>
            {error}
          </div>
        )}

        {/* Type Selector Strip */}
        <div style={{ background: 'var(--paper)', border: '1px solid var(--line)', padding: '12px 14px', marginBottom: '18px' }}>
          <div className="mono" style={{ fontSize: '10px', color: 'var(--muted)', marginBottom: '8px' }}>
            CHỌN LOẠI NỘI DUNG (FORM SẼ TỰ THAY ĐỔI TRƯỜNG PHÙ HỢP):
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {contentTypes
              .filter((ct) => ct.isActive !== false)
              .map((ct) => {
                const selected = type === ct.key;
                return (
                  <button
                    key={ct.key}
                    type="button"
                    onClick={() => setType(ct.key)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '7px',
                      padding: '7px 12px',
                      border: `1px solid ${selected ? 'var(--ink)' : 'var(--line)'}`,
                      background: selected ? 'var(--ink)' : 'var(--white)',
                      color: selected ? 'var(--white)' : 'var(--ink)',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <ShowcaseIcon icon={ct.icon} size={14} />
                    <span>{ct.singularLabel}</span>
                  </button>
                );
              })}
          </div>
        </div>

        {/* 5 Tabs */}
        <div style={{ display: 'flex', overflowX: 'auto', gap: '10px', borderBottom: '1px solid var(--line)', marginBottom: '22px' }}>
          {[
            { id: 'main', label: '1. Thông tin chính' },
            { id: 'media', label: '2. Ảnh, Tài liệu & Liên kết' },
            { id: 'content', label: '3. Nội dung chi tiết (Blocks)' },
            { id: 'meta', label: '4. Trường tùy biến & SEO' },
            { id: 'publish', label: '5. Xuất bản & Hiển thị' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              className="admin-tab"
              onClick={() => setActiveTab(t.id as EditorTab)}
              style={{
                fontSize: '12px',
                padding: '9px 10px',
                borderBottom: activeTab === t.id ? '2px solid var(--accent)' : '2px solid transparent',
                color: activeTab === t.id ? 'var(--ink)' : 'var(--muted)',
                whiteSpace: 'nowrap',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
          {/* TAB 1: MAIN & TYPE-SPECIFIC FIELDS */}
          {activeTab === 'main' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="admin-input-group">
                <label>Thư mục lưu trữ *</label>
                <select
                  className="admin-input"
                  value={folderId}
                  onChange={(e) => setFolderId(e.target.value)}
                  required
                >
                  <option value="">(Chọn thư mục)</option>
                  {flatFolders.map(({ folder, depth }) => (
                    <option key={folder.id} value={folder.id}>
                      {'— '.repeat(depth)}
                      {folder.name}
                      {!folder.isPublic ? ' [Đang ẩn]' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-input-group">
                <label>Slug URL *</label>
                <input
                  type="text"
                  className="admin-input"
                  value={slug}
                  onChange={(e) => {
                    setSlugManual(true);
                    setSlug(e.target.value);
                  }}
                  placeholder="duong-dan-url"
                  required
                />
              </div>

              <div className="admin-input-group" style={{ gridColumn: '1 / -1' }}>
                <label>
                  {type === 'project'
                    ? 'Tên dự án *'
                    : type === 'certificate'
                    ? 'Tên chứng chỉ *'
                    : type === 'achievement'
                    ? 'Tên thành tích / Giải thưởng *'
                    : type === 'activity'
                    ? 'Tên hoạt động / Trải nghiệm *'
                    : 'Tiêu đề nội dung *'}
                </label>
                <input
                  type="text"
                  className="admin-input"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (!slugManual) setSlug(slugify(e.target.value));
                  }}
                  required
                />
              </div>

              {/* A. PROJECT FIELDS */}
              {type === 'project' && (
                <>
                  <div className="admin-input-group">
                    <label>Vai trò của tôi</label>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="VD: Thiết kế mạch & Lập trình Firmware"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                    />
                  </div>
                  <div className="admin-input-group">
                    <label>Thời gian / Năm</label>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="VD: 2026 hoặc 01/2026 – 04/2026"
                      value={timePeriod}
                      onChange={(e) => {
                        setTimePeriod(e.target.value);
                        setYear(e.target.value);
                      }}
                    />
                  </div>
                  <div className="admin-input-group" style={{ gridColumn: '1 / -1' }}>
                    <label>Công nghệ sử dụng (phân cách bằng dấu phẩy)</label>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="ESP32, Arduino, C++, MQTT, React..."
                      value={technologiesText}
                      onChange={(e) => setTechnologiesText(e.target.value)}
                    />
                  </div>
                </>
              )}

              {/* B. CERTIFICATE FIELDS */}
              {type === 'certificate' && (
                <>
                  <div className="admin-input-group">
                    <label>Đơn vị cấp chứng chỉ *</label>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="VD: Coursera / Google / Đại học..."
                      value={issuer}
                      onChange={(e) => setIssuer(e.target.value)}
                    />
                  </div>
                  <div className="admin-input-group">
                    <label>Ngày cấp</label>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="VD: 03/2026"
                      value={issueDate}
                      onChange={(e) => {
                        setIssueDate(e.target.value);
                        setTimePeriod(e.target.value);
                        setYear(e.target.value);
                      }}
                    />
                  </div>
                  <div className="admin-input-group">
                    <label>Mã chứng chỉ (Không bắt buộc)</label>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="VD: CERT-2026-XYZ"
                      value={credentialId}
                      onChange={(e) => setCredentialId(e.target.value)}
                    />
                  </div>
                  <div className="admin-input-group">
                    <label>Link xác minh chứng chỉ (Nếu có)</label>
                    <input
                      type="url"
                      className="admin-input"
                      placeholder="https://..."
                      value={verifyUrl}
                      onChange={(e) => setVerifyUrl(e.target.value)}
                    />
                  </div>
                </>
              )}

              {/* C. ACHIEVEMENT FIELDS */}
              {type === 'achievement' && (
                <>
                  <div className="admin-input-group">
                    <label>Đơn vị trao tặng / Ban tổ chức</label>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="VD: Bộ GD&ĐT / Hội Tin học..."
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                    />
                  </div>
                  <div className="admin-input-group">
                    <label>Thời gian</label>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="VD: 2025"
                      value={timePeriod}
                      onChange={(e) => {
                        setTimePeriod(e.target.value);
                        setYear(e.target.value);
                      }}
                    />
                  </div>
                  <div className="admin-input-group">
                    <label>Vai trò</label>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="VD: Thành viên chính / Trưởng nhóm"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                    />
                  </div>
                  <div className="admin-input-group">
                    <label>Kết quả đạt được / Danh hiệu</label>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="VD: Giải Nhì cấp Quốc gia"
                      value={result}
                      onChange={(e) => setResult(e.target.value)}
                    />
                  </div>
                </>
              )}

              {/* D. ACTIVITY FIELDS */}
              {type === 'activity' && (
                <>
                  <div className="admin-input-group">
                    <label>Đơn vị tổ chức</label>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="VD: CLB STEM / Khoa Kỹ thuật..."
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                    />
                  </div>
                  <div className="admin-input-group">
                    <label>Thời gian</label>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="VD: Học kỳ I 2025 – 2026"
                      value={timePeriod}
                      onChange={(e) => {
                        setTimePeriod(e.target.value);
                        setYear(e.target.value);
                      }}
                    />
                  </div>
                  <div className="admin-input-group" style={{ gridColumn: '1 / -1' }}>
                    <label>Vai trò của tôi</label>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="VD: Giảng viên hướng dẫn STEM / Điều phối chuyên môn"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                    />
                  </div>
                </>
              )}

              {/* E. CUSTOM OR EXTENSIBLE TYPE FIELDS */}
              {type !== 'project' && type !== 'certificate' && type !== 'achievement' && type !== 'activity' && (
                <>
                  <div className="admin-input-group">
                    <label>Thời gian / Dấu mốc</label>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="VD: 2026"
                      value={timePeriod}
                      onChange={(e) => {
                        setTimePeriod(e.target.value);
                        setYear(e.target.value);
                      }}
                    />
                  </div>
                  <div className="admin-input-group">
                    <label>Đơn vị / Vai trò liên quan</label>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="VD: Tổ chức / Vai trò"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                    />
                  </div>
                </>
              )}

              <div className="admin-input-group" style={{ gridColumn: '1 / -1' }}>
                <label>Mô tả tóm tắt</label>
                <textarea
                  className="admin-input"
                  style={{ minHeight: '84px' }}
                  placeholder="Tóm tắt ngắn gọn hiển thị trên thẻ ngoài trang chủ..."
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '20px', alignItems: 'center', gridColumn: '1 / -1', flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                  />
                  Đánh dấu nổi bật (Chiếm ô rộng khi hiển thị)
                </label>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="mono" style={{ fontSize: '11px', color: 'var(--muted)' }}>
                    THỨ TỰ:
                  </span>
                  <input
                    type="number"
                    className="admin-input"
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(parseInt(e.target.value, 10) || 1)}
                    style={{ width: '80px', padding: '6px 10px' }}
                    min={1}
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MEDIA, DOCS & LINKS */}
          {activeTab === 'media' && (
            <div>
              <div className="admin-input-group">
                <label>
                  {type === 'certificate'
                    ? 'Ảnh chụp / Scan chứng chỉ (URL Google Drive, GitHub Raw hoặc Direct)'
                    : type === 'achievement'
                    ? 'Ảnh giấy khen / Giải thưởng (URL)'
                    : 'Ảnh đại diện / Hình ảnh chính (URL)'}
                </label>
                <input
                  type="url"
                  className="admin-input"
                  placeholder="https://... hoặc link chia sẻ Google Drive"
                  value={coverImageOriginalUrl}
                  onChange={(e) => handleCoverChange(e.target.value)}
                />
                {coverWarning && (
                  <div style={{ color: '#8b4513', background: '#fcf4ea', padding: '8px 12px', fontSize: '11px', marginTop: '6px' }}>
                    {coverWarning}
                  </div>
                )}
                {coverImageUrl && (
                  <div className="admin-image-preview" style={{ marginTop: '10px' }}>
                    {sanitizeUrl(coverImageUrl) ? (
                      <img src={sanitizeUrl(coverImageUrl)} alt="Preview" />
                    ) : (
                      <div className="mono" style={{ padding: '16px', fontSize: '11px', color: 'var(--accent)' }}>
                        URL ảnh không hợp lệ hoặc bị chặn vì lý do bảo mật.
                      </div>
                    )}
                  </div>
                )}
              </div>

              {type === 'project' && !coverImageUrl && (
                <div className="admin-input-group">
                  <label>Đồ họa Swiss mặc định (Khi chưa có ảnh đại diện)</label>
                  <select
                    className="admin-input"
                    value={artType}
                    onChange={(e) => setArtType(e.target.value as any)}
                  >
                    <option value="image">Mặc định theo thứ tự</option>
                    <option value="control-panel">Bảng giám sát nhiệt độ</option>
                    <option value="circuit">Sơ đồ mạng ESP32 Relay</option>
                    <option value="learning-board">Quy trình STEM 3 bước</option>
                  </select>
                </div>
              )}

              <div className="admin-input-group">
                <label>
                  {type === 'certificate'
                    ? 'File PDF chứng chỉ hoặc đường dẫn xem tài liệu'
                    : 'Tài liệu PDF / Hồ sơ đính kèm (URL Google Drive hoặc Direct PDF)'}
                </label>
                <input
                  type="url"
                  className="admin-input"
                  placeholder="https://drive.google.com/file/d/... hoặc https://.../certificate.pdf"
                  value={documentOriginalUrl}
                  onChange={(e) => handleDocumentChange(e.target.value)}
                />
              </div>

              {type === 'project' ? (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
                  <div className="admin-input-group">
                    <label>GitHub URL</label>
                    <input
                      type="url"
                      className="admin-input"
                      placeholder="https://github.com/..."
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                    />
                  </div>
                  <div className="admin-input-group">
                    <label>Live Demo URL</label>
                    <input
                      type="url"
                      className="admin-input"
                      placeholder="https://..."
                      value={demoUrl}
                      onChange={(e) => setDemoUrl(e.target.value)}
                    />
                  </div>
                  <div className="admin-input-group">
                    <label>Video Demo URL</label>
                    <input
                      type="url"
                      className="admin-input"
                      placeholder="https://youtube.com/..."
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                    />
                  </div>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div className="admin-input-group">
                    <label>Liên kết tham chiếu ngoài (URL)</label>
                    <input
                      type="url"
                      className="admin-input"
                      placeholder="https://..."
                      value={externalUrl}
                      onChange={(e) => setExternalUrl(e.target.value)}
                    />
                  </div>
                  <div className="admin-input-group">
                    <label>Video liên quan (Nếu có)</label>
                    <input
                      type="url"
                      className="admin-input"
                      placeholder="https://youtube.com/..."
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <div className="admin-input-group">
                <label>Bộ sưu tập ảnh (Gallery — mỗi dòng 1 URL)</label>
                <textarea
                  className="admin-input admin-textarea"
                  placeholder="https://...&#10;https://drive.google.com/file/d/..."
                  value={galleryText}
                  onChange={(e) => setGalleryText(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* TAB 3: CONTENT BUILDER / MARKDOWN */}
          {activeTab === 'content' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
                <span className="mono" style={{ fontSize: '11px', color: 'var(--muted)' }}>
                  CHẾ ĐỘ SOẠN NỘI DUNG CHI TIẾT:
                </span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    className="admin-badge"
                    onClick={() => setContentMode('builder')}
                    style={{
                      cursor: 'pointer',
                      background: contentMode === 'builder' ? 'var(--ink)' : 'transparent',
                      color: contentMode === 'builder' ? 'var(--white)' : 'var(--muted)',
                    }}
                  >
                    KHỐI NỘI DUNG (17 BLOCKS)
                  </button>
                  <button
                    type="button"
                    className="admin-badge"
                    onClick={() => setContentMode('markdown')}
                    style={{
                      cursor: 'pointer',
                      background: contentMode === 'markdown' ? 'var(--ink)' : 'transparent',
                      color: contentMode === 'markdown' ? 'var(--white)' : 'var(--muted)',
                    }}
                  >
                    MARKDOWN THUẦN
                  </button>
                </div>
              </div>

              {contentMode === 'builder' ? (
                <ContentBlockBuilder blocks={blocks} onChange={setBlocks} />
              ) : (
                <textarea
                  className="admin-input admin-textarea"
                  style={{ minHeight: '320px', fontFamily: 'var(--mono)', fontSize: '13px' }}
                  value={markdownContent}
                  onChange={(e) => setMarkdownContent(e.target.value)}
                  placeholder="Soạn thảo nội dung chi tiết bằng Markdown..."
                />
              )}
            </div>
          )}

          {/* TAB 4: FLEXIBLE CUSTOM DATA, TAGS & SEO */}
          {activeTab === 'meta' && (
            <div>
              {/* Flexible Key/Value Custom Attributes (Always available, especially great for Custom Type) */}
              <div style={{ background: 'var(--paper)', border: '1px solid var(--line)', padding: '16px', marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <div>
                    <div className="mono" style={{ fontSize: '11px', color: 'var(--ink)', fontWeight: 600 }}>
                      TRƯỜNG THÔNG TIN LINH HOẠT (KEY / VALUE)
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                      Thêm bất kỳ cặp thông tin nào (VD: Địa điểm, Giảng viên hướng dẫn, Điểm số, Số giờ...)
                    </div>
                  </div>
                  <button type="button" onClick={handleAddCustomRow} className="admin-button admin-button-secondary" style={{ padding: '6px 12px', fontSize: '12px' }}>
                    + Thêm trường
                  </button>
                </div>

                {customData.length === 0 ? (
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                    Chưa có trường bổ sung riêng cho mục này.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {customData.map((row, idx) => (
                      <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr 36px', gap: '8px' }}>
                        <input
                          type="text"
                          className="admin-input"
                          style={{ padding: '8px 10px', fontSize: '13px', background: 'var(--white)' }}
                          placeholder="Tên trường (VD: Địa điểm)"
                          value={row.label}
                          onChange={(e) => {
                            const next = [...customData];
                            next[idx] = { ...next[idx], label: e.target.value };
                            setCustomData(next);
                          }}
                        />
                        <input
                          type="text"
                          className="admin-input"
                          style={{ padding: '8px 10px', fontSize: '13px', background: 'var(--white)' }}
                          placeholder="Giá trị (VD: TP. Hồ Chí Minh)"
                          value={row.value}
                          onChange={(e) => {
                            const next = [...customData];
                            next[idx] = { ...next[idx], value: e.target.value };
                            setCustomData(next);
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => setCustomData(customData.filter((_, i) => i !== idx))}
                          style={{ border: '1px solid var(--line)', background: 'var(--white)', cursor: 'pointer', color: 'var(--accent)' }}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Tags */}
              <div className="admin-input-group">
                <label>Thẻ phân loại (Tags)</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
                  {tags.map((t) => {
                    const selected = selectedTags.includes(t.slug) || selectedTags.includes(t.name);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleTagToggle(t.slug)}
                        className="mono"
                        style={{
                          padding: '5px 10px',
                          border: '1px solid var(--line)',
                          background: selected ? 'var(--ink)' : 'var(--white)',
                          color: selected ? 'var(--white)' : 'var(--ink)',
                          cursor: 'pointer',
                          fontSize: '11px',
                        }}
                      >
                        {selected ? '✓ ' : ''}#{t.name}
                      </button>
                    );
                  })}
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="Thêm tag mới..."
                    value={newTagInput}
                    onChange={(e) => setNewTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCustomTag();
                      }
                    }}
                  />
                  <button type="button" className="admin-button admin-button-secondary" onClick={handleAddCustomTag}>
                    + Thêm
                  </button>
                </div>
              </div>

              {/* Global Custom Fields */}
              {customFields.length > 0 && (
                <div style={{ marginBottom: '20px' }}>
                  <div className="mono" style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '10px' }}>
                    THÔNG SỐ KỸ THUẬT CHUNG (CUSTOM FIELDS):
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    {customFields.map((cf) => {
                      const val = fieldValues[cf.key] ?? '';
                      return (
                        <div key={cf.id} className="admin-input-group" style={{ marginBottom: 0 }}>
                          <label>{cf.label}</label>
                          <input
                            type="text"
                            className="admin-input"
                            value={val}
                            onChange={(e) => setFieldValues((prev) => ({ ...prev, [cf.key]: e.target.value }))}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* SEO */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div className="admin-input-group">
                  <label>SEO Meta Title</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={metaTitle}
                    onChange={(e) => setMetaTitle(e.target.value)}
                  />
                </div>
                <div className="admin-input-group">
                  <label>OG Image URL</label>
                  <input
                    type="url"
                    className="admin-input"
                    value={ogImage}
                    onChange={(e) => setOgImage(e.target.value)}
                  />
                </div>
                <div className="admin-input-group" style={{ gridColumn: '1 / -1' }}>
                  <label>SEO Meta Description</label>
                  <textarea
                    className="admin-input"
                    style={{ minHeight: '64px' }}
                    value={metaDescription}
                    onChange={(e) => setMetaDescription(e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: PUBLISH & VISIBILITY */}
          {activeTab === 'publish' && (
            <div style={{ background: 'var(--paper)', border: '1px solid var(--line)', padding: '22px' }}>
              <div className="eyebrow mono" style={{ marginBottom: '14px' }}>
                TRẠNG THÁI & QUYỀN HIỂN THỊ CÔNG KHAI
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                  <input type="radio" name="item-status" checked={status === 'published'} onChange={() => setStatus('published')} />
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--green)' }}>Đã xuất bản (Published)</div>
                    <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Cho phép xuất hiện trên Portfolio công khai khi thư mục cha cũng công khai.</div>
                  </div>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                  <input type="radio" name="item-status" checked={status === 'draft'} onChange={() => setStatus('draft')} />
                  <div>
                    <div style={{ fontWeight: 600 }}>Bản nháp (Draft)</div>
                    <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Chỉ hiển thị trong trang quản trị Admin.</div>
                  </div>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                  <input type="radio" name="item-status" checked={status === 'archived'} onChange={() => setStatus('archived')} />
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--muted)' }}>Lưu trữ (Archived)</div>
                    <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Lưu giữ trong kho dữ liệu nhưng ẩn khỏi trang chủ.</div>
                  </div>
                </label>
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', paddingTop: '14px', borderTop: '1px solid var(--line)', fontSize: '13px', fontWeight: 600 }}>
                <input type="checkbox" checked={isVisible} onChange={(e) => setIsVisible(e.target.checked)} />
                Hiển thị công khai mục này (Tắt để tạm ẩn nhanh mà không đổi trạng thái)
              </label>
            </div>
          )}

          {/* Footer Buttons */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '26px', paddingTop: '16px', borderTop: '1px solid var(--line)', flexWrap: 'wrap', gap: '10px' }}>
            <button type="button" className="admin-button admin-button-secondary" onClick={onClose} disabled={saving}>
              Hủy
            </button>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                className="admin-button admin-button-secondary"
                onClick={() => handleSubmit('draft')}
                disabled={saving}
              >
                {saving ? 'Đang lưu...' : 'Lưu bản nháp'}
              </button>
              <button
                type="button"
                className="admin-button"
                style={{ background: 'var(--accent)', borderColor: 'var(--accent)' }}
                onClick={() => handleSubmit('published')}
                disabled={saving}
              >
                {saving ? 'Đang lưu...' : 'Lưu & Xuất bản ↗'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
