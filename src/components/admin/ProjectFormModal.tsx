import React, { useState, useEffect } from 'react';
import {
  Project,
  Category,
  Tag,
  CustomFieldDef,
  ContentBlock,
  ProjectContentType,
  ProjectStatus,
} from '../../types/portfolio';
import { slugify } from '../../utils/slugify';
import { parseMediaUrl } from '../../utils/mediaUrl';
import { sanitizeUrl } from '../../utils/sanitizeUrl';
import { ContentBlockBuilder } from './ContentBlockBuilder';

interface ProjectFormModalProps {
  isOpen: boolean;
  project: Project | null;
  categories: Category[];
  tags: Tag[];
  customFields: CustomFieldDef[];
  onClose: () => void;
  onSave: (projectData: Omit<Project, 'id'> & { id?: string }) => Promise<void>;
}

export const ProjectFormModal: React.FC<ProjectFormModalProps> = ({
  isOpen,
  project,
  categories,
  tags,
  customFields,
  onClose,
  onSave,
}) => {
  const isEditing = Boolean(project?.id);

  // Active Editor Tab
  type EditorTab = 'basic' | 'category-tags' | 'content-builder' | 'media' | 'technical' | 'seo' | 'publishing';
  const [activeTab, setActiveTab] = useState<EditorTab>('basic');

  // Tab 1: Basic Info
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugManual, setSlugManual] = useState(false);
  const [year, setYear] = useState('2026');
  const [summary, setSummary] = useState('');
  const [contentType, setContentType] = useState<ProjectContentType>('standard');
  const [featured, setFeatured] = useState(false);
  const [displayOrder, setDisplayOrder] = useState<number>(1);
  const [artType, setArtType] = useState<'control-panel' | 'circuit' | 'learning-board' | 'image'>('image');

  // Tab 2: Categories & Tags
  const [selectedCatId, setSelectedCatId] = useState<string>('');
  const [selectedSubcatId, setSelectedSubcatId] = useState<string>('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [newTagInput, setNewTagInput] = useState('');

  // Tab 3: Content Builder
  const [blocks, setBlocks] = useState<ContentBlock[]>([]);
  const [legacyContent, setLegacyContent] = useState('');
  const [contentMode, setContentMode] = useState<'builder' | 'markdown'>('builder');

  // Tab 4: Media
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [coverImageOriginalUrl, setCoverImageOriginalUrl] = useState('');
  const [coverWarning, setCoverWarning] = useState<string | null>(null);
  const [galleryText, setGalleryText] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');

  // Tab 5: Technical Information & Custom Fields
  const [fieldValues, setFieldValues] = useState<Record<string, any>>({});

  // Tab 6: SEO
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [ogImage, setOgImage] = useState('');

  // Tab 7: Publishing
  const [status, setStatus] = useState<ProjectStatus>('draft');

  // UI state
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (project) {
      setTitle(project.title || '');
      setSlug(project.slug || '');
      setSlugManual(true);
      setYear(project.year || '2026');
      setSummary(project.summary || '');
      setContentType(project.contentType || 'standard');
      setFeatured(Boolean(project.featured));
      setDisplayOrder(project.displayOrder ?? 1);
      setArtType(project.artType || 'image');

      setSelectedCatId(project.categoryId || '');
      setSelectedSubcatId(project.subcategoryId || '');
      setSelectedTags(project.tags || project.technologies || []);

      setBlocks(project.blocks || []);
      setLegacyContent(project.content || '');
      setContentMode(project.blocks && project.blocks.length > 0 ? 'builder' : 'markdown');

      setCoverImageUrl(project.coverImageUrl || '');
      setCoverImageOriginalUrl(project.coverImageOriginalUrl || project.coverImageUrl || '');
      setGalleryText(project.galleryUrls ? project.galleryUrls.join('\n') : '');
      setGithubUrl(project.githubUrl || '');
      setVideoUrl(project.videoUrl || '');

      setFieldValues(project.customFields || {});
      setMetaTitle(project.seo?.metaTitle || '');
      setMetaDescription(project.seo?.metaDescription || '');
      setOgImage(project.seo?.ogImage || '');

      setStatus(project.status || 'draft');
    } else {
      // Defaults
      setTitle('');
      setSlug('');
      setSlugManual(false);
      setYear(String(new Date().getFullYear()));
      setSummary('');
      setContentType('standard');
      setFeatured(false);
      setDisplayOrder(1);
      setArtType('image');

      const firstCat = categories.find((c) => !c.parentId);
      setSelectedCatId(firstCat ? firstCat.id : '');
      setSelectedSubcatId('');
      setSelectedTags(['arduino', 'cpp']);

      setBlocks([]);
      setLegacyContent('## Mô tả vấn đề\n\n## Mục tiêu dự án\n\n## Linh kiện và công nghệ sử dụng\n\n## Nguyên lý hoạt động\n\n## Quá trình thực hiện\n\n## Kết quả đạt được');
      setContentMode('markdown');

      setCoverImageUrl('');
      setCoverImageOriginalUrl('');
      setCoverWarning(null);
      setGalleryText('');
      setGithubUrl('');
      setVideoUrl('');

      setFieldValues({});
      setMetaTitle('');
      setMetaDescription('');
      setOgImage('');
      setStatus('draft');
    }
    setError(null);
    setActiveTab('basic');
  }, [project, isOpen, categories]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugManual) {
      setSlug(slugify(val));
    }
    if (!metaTitle) {
      setMetaTitle(`${val} — Nguyễn Thành Luân`);
    }
  };

  const handleCoverUrlChange = (val: string) => {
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

  const handleTagToggle = (tagSlug: string) => {
    if (selectedTags.includes(tagSlug)) {
      setSelectedTags(selectedTags.filter((t) => t !== tagSlug));
    } else {
      setSelectedTags([...selectedTags, tagSlug]);
    }
  };

  const handleAddNewTag = () => {
    const trimmed = newTagInput.trim();
    if (!trimmed) return;
    const tagSlug = slugify(trimmed);
    if (!selectedTags.includes(tagSlug)) {
      setSelectedTags([...selectedTags, tagSlug]);
    }
    setNewTagInput('');
  };

  const handleCustomFieldChange = (key: string, val: any) => {
    setFieldValues((prev) => ({
      ...prev,
      [key]: val,
    }));
  };

  const handleSubmit = async (overrideStatus?: ProjectStatus) => {
    if (!title.trim()) {
      setError('Vui lòng nhập tên dự án (Tiêu đề).');
      setActiveTab('basic');
      return;
    }
    if (!slug.trim()) {
      setError('Vui lòng nhập định danh URL (Slug).');
      setActiveTab('basic');
      return;
    }

    setSaving(true);
    setError(null);

    const galleryUrls = galleryText
      .split('\n')
      .map((s) => s.trim())
      .filter((s) => s.length > 0)
      .map((url) => parseMediaUrl(url).directUrl);

    // Resolve primary category name
    const foundCat = categories.find((c) => c.id === selectedCatId);
    const categoryName = foundCat ? foundCat.name : 'Engineering';

    const finalStatus = overrideStatus || status;

    const seoPayload: { metaTitle?: string; metaDescription?: string; ogImage?: string } = {};
    if (metaTitle.trim()) seoPayload.metaTitle = metaTitle.trim();
    if (metaDescription.trim()) seoPayload.metaDescription = metaDescription.trim();
    const resolvedOgImage = ogImage.trim() || coverImageUrl.trim();
    if (resolvedOgImage) seoPayload.ogImage = resolvedOgImage;

    try {
      await onSave({
        id: project?.id,
        title: title.trim(),
        slug: slug.trim(),
        category: categoryName,
        categoryId: selectedCatId || undefined,
        subcategoryId: selectedSubcatId || undefined,
        year: year.trim(),
        summary: summary.trim(),
        contentType,
        featured,
        status: finalStatus,
        displayOrder: Number(displayOrder) || 1,
        artType,
        coverImageUrl: coverImageUrl.trim() || undefined,
        coverImageOriginalUrl: coverImageOriginalUrl.trim() || undefined,
        galleryUrls: galleryUrls.length > 0 ? galleryUrls : undefined,
        content: legacyContent.trim() || undefined,
        blocks: blocks.length > 0 ? blocks : undefined,
        technologies: selectedTags,
        tags: selectedTags,
        githubUrl: githubUrl.trim() || undefined,
        videoUrl: videoUrl.trim() || undefined,
        customFields: fieldValues,
        seo: Object.keys(seoPayload).length > 0 ? seoPayload : undefined,
      });
      onClose();
    } catch (err: any) {
      setError(err.message || 'Lỗi khi lưu dự án.');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  // Subcategories for selected parent
  const subcategories = categories.filter((c) => c.parentId === selectedCatId);

  return (
    <div className="admin-modal-backdrop" onClick={onClose}>
      <div
        className="admin-modal-card"
        style={{ maxWidth: '960px', width: '95vw', maxHeight: '92vh', padding: '30px 36px' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="advanced-editor-title"
      >
        {/* Top Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
          <div>
            <div className="eyebrow mono" style={{ marginBottom: '4px' }}>
              {isEditing ? 'CHỈNH SỬA BÀI VIẾT DỰ ÁN' : 'TẠO BÀI VIẾT KỸ THUẬT MỚI'}
            </div>
            <h2 id="advanced-editor-title" style={{ fontSize: '24px', letterSpacing: '-0.04em', margin: 0 }}>
              {isEditing ? title || 'Chỉnh sửa dự án' : 'Dự án mới'}
            </h2>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: '1px solid var(--line)',
              padding: '6px 14px',
              fontFamily: 'var(--mono)',
              fontSize: '11px',
              cursor: 'pointer',
            }}
          >
            ĐÓNG [ESC]
          </button>
        </div>

        {error && (
          <div
            style={{
              background: '#f8e9e4',
              border: '1px solid #e58a6c',
              color: '#8b2b13',
              padding: '10px 14px',
              fontSize: '13px',
              marginBottom: '16px',
            }}
          >
            {error}
          </div>
        )}

        {/* 7 Navigation Tabs */}
        <div
          style={{
            display: 'flex',
            overflowX: 'auto',
            gap: '8px',
            borderBottom: '1px solid var(--line)',
            marginBottom: '24px',
            paddingBottom: '8px',
          }}
        >
          {[
            { id: 'basic', label: '1. Thông tin cơ bản' },
            { id: 'category-tags', label: '2. Danh mục & Tags' },
            { id: 'content-builder', label: '3. Content Builder (17 Khối)' },
            { id: 'media', label: '4. Ảnh & Media' },
            { id: 'technical', label: '5. Thông số kỹ thuật' },
            { id: 'seo', label: '6. SEO Meta' },
            { id: 'publishing', label: '7. Xuất bản' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className="admin-tab"
              onClick={() => setActiveTab(tab.id as EditorTab)}
              style={{
                fontSize: '12px',
                padding: '8px 12px',
                borderBottom: activeTab === tab.id ? '2px solid var(--accent)' : '2px solid transparent',
                color: activeTab === tab.id ? 'var(--ink)' : 'var(--muted)',
                whiteSpace: 'nowrap',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
          {/* TAB 1: BASIC INFORMATION */}
          {activeTab === 'basic' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
              <div className="admin-input-group" style={{ gridColumn: '1 / -1' }}>
                <label>Tiêu đề dự án (Title) *</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="VD: Bộ điều khiển nhiệt độ phòng tự động..."
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  required
                />
              </div>

              <div className="admin-input-group">
                <label>Slug URL (Tự động hoặc tùy chỉnh) *</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="bo-dieu-khien-nhiet-do"
                  value={slug}
                  onChange={(e) => {
                    setSlugManual(true);
                    setSlug(e.target.value);
                  }}
                  required
                />
              </div>

              <div className="admin-input-group">
                <label>Năm thực hiện / Timeline</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="2026 hoặc Ongoing"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                />
              </div>

              <div className="admin-input-group">
                <label>Loại nội dung (Content Type)</label>
                <select
                  className="admin-input"
                  value={contentType}
                  onChange={(e) => setContentType(e.target.value as ProjectContentType)}
                >
                  <option value="standard">Dự án thông thường (Standard Project)</option>
                  <option value="tutorial">Bài hướng dẫn kỹ thuật (Tutorial / How-To)</option>
                  <option value="documentation">Tài liệu kỹ thuật hệ thống (Documentation)</option>
                  <option value="research">Đề tài nghiên cứu (Research Project)</option>
                  <option value="stem">Tài liệu giảng dạy STEM (STEM Material)</option>
                </select>
              </div>

              <div className="admin-input-group">
                <label>Kiểu khối Artwork gốc (Nếu không dùng ảnh Cover)</label>
                <select
                  className="admin-input"
                  value={artType}
                  onChange={(e) => setArtType(e.target.value as any)}
                >
                  <option value="image">Sử dụng ảnh đại diện (Cover Image)</option>
                  <option value="control-panel">Khối Artwork 01: Bảng giám sát nhiệt độ</option>
                  <option value="circuit">Khối Artwork 02: Sơ đồ mạng Relay ESP32</option>
                  <option value="learning-board">Khối Artwork 03: Quy trình STEM 3 bước</option>
                </select>
              </div>

              <div className="admin-input-group" style={{ gridColumn: '1 / -1' }}>
                <label>Mô tả ngắn (Short description / Subtitle tóm tắt)</label>
                <textarea
                  className="admin-input"
                  style={{ minHeight: '75px' }}
                  placeholder="Arduino Uno / DHT11 / LCD I2C / Relay..."
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '24px', alignItems: 'center', gridColumn: '1 / -1' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                  />
                  Dự án nổi bật (Featured - Chiếm full hàng rộng)
                </label>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span className="mono" style={{ fontSize: '11px', color: 'var(--muted)' }}>
                    THỨ TỰ HIỂN THỊ:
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

          {/* TAB 2: CATEGORIES & TAGS */}
          {activeTab === 'category-tags' && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
                <div className="admin-input-group">
                  <label>Danh mục chính (Primary Category)</label>
                  <select
                    className="admin-input"
                    value={selectedCatId}
                    onChange={(e) => {
                      setSelectedCatId(e.target.value);
                      setSelectedSubcatId('');
                    }}
                  >
                    <option value="">(Chọn danh mục)</option>
                    {categories
                      .filter((c) => !c.parentId)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          📁 {c.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="admin-input-group">
                  <label>Danh mục con (Subcategory)</label>
                  <select
                    className="admin-input"
                    value={selectedSubcatId}
                    onChange={(e) => setSelectedSubcatId(e.target.value)}
                    disabled={subcategories.length === 0}
                  >
                    <option value="">(Không có danh mục con)</option>
                    {subcategories.map((sc) => (
                      <option key={sc.id} value={sc.id}>
                        ↳ {sc.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Tags Selector */}
              <div className="admin-input-group">
                <label>Tags dự án (Chọn từ danh mục hoặc tạo mới):</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
                  {tags.map((t) => {
                    const isSelected = selectedTags.includes(t.slug) || selectedTags.includes(t.name);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleTagToggle(t.slug)}
                        className="mono"
                        style={{
                          padding: '6px 10px',
                          border: '1px solid var(--line)',
                          background: isSelected ? 'var(--ink)' : 'var(--white)',
                          color: isSelected ? 'var(--white)' : 'var(--ink)',
                          cursor: 'pointer',
                          fontSize: '11px',
                        }}
                      >
                        {isSelected ? '✓ ' : ''}#{t.name}
                      </button>
                    );
                  })}
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="Nhập tên tag mới..."
                    value={newTagInput}
                    onChange={(e) => setNewTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddNewTag();
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="admin-button admin-button-secondary"
                    onClick={handleAddNewTag}
                  >
                    + Thêm
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CONTENT BUILDER */}
          {activeTab === 'content-builder' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <span className="mono" style={{ fontSize: '11px', color: 'var(--muted)' }}>
                  CHỌN PHƯƠNG THỨC SOẠN THẢO:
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
                    KHỐI NỘI DUNG LINH HOẠT (17 BLOCKS)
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
                    MARKDOWN ĐƠN THUẦN
                  </button>
                </div>
              </div>

              {contentMode === 'builder' ? (
                <ContentBlockBuilder
                  blocks={blocks}
                  onChange={(newBlocks) => setBlocks(newBlocks)}
                />
              ) : (
                <div className="admin-input-group">
                  <textarea
                    className="admin-input admin-textarea"
                    style={{ minHeight: '340px', fontFamily: 'var(--mono)', fontSize: '13px' }}
                    value={legacyContent}
                    onChange={(e) => setLegacyContent(e.target.value)}
                    placeholder="Soạn thảo Markdown..."
                  />
                </div>
              )}
            </div>
          )}

          {/* TAB 4: MEDIA & COVER */}
          {activeTab === 'media' && (
            <div>
              <div className="admin-input-group">
                <label>URL Ảnh đại diện (Cover Image):</label>
                <input
                  type="url"
                  className="admin-input"
                  placeholder="Dán link Google Drive, GitHub raw hoặc direct image URL..."
                  value={coverImageOriginalUrl}
                  onChange={(e) => handleCoverUrlChange(e.target.value)}
                />
                {coverWarning && (
                  <div style={{ color: '#8b4513', background: '#fcf4ea', padding: '8px 12px', fontSize: '11px', marginTop: '6px' }}>
                    ⚠️ {coverWarning}
                  </div>
                )}
                {coverImageUrl && (
                  <div style={{ marginTop: '10px' }}>
                    <span className="mono" style={{ fontSize: '10px', color: 'var(--muted)' }}>
                      PREVIEW ẢNH ĐẠI DIỆN:
                    </span>
                    <div className="admin-image-preview">
                      {sanitizeUrl(coverImageUrl) ? (
                        <img src={sanitizeUrl(coverImageUrl)} alt="Cover Preview" />
                      ) : (
                        <div className="mono" style={{ padding: '16px', fontSize: '11px', color: 'var(--accent)' }}>
                          URL ảnh không hợp lệ hoặc bị chặn vì lý do bảo mật.
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="admin-input-group">
                  <label>GitHub Repository URL</label>
                  <input
                    type="url"
                    className="admin-input"
                    placeholder="https://github.com/..."
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                  />
                </div>

                <div className="admin-input-group">
                  <label>Video Demo URL (YouTube / Vimeo / Drive)</label>
                  <input
                    type="url"
                    className="admin-input"
                    placeholder="https://youtube.com/watch?v=..."
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                  />
                </div>
              </div>

              <div className="admin-input-group">
                <label>Bộ ảnh dự án (Mỗi dòng một URL ảnh công khai hoặc Google Drive):</label>
                <textarea
                  className="admin-input admin-textarea"
                  placeholder="https://...&#10;https://drive.google.com/file/d/..."
                  value={galleryText}
                  onChange={(e) => setGalleryText(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* TAB 5: TECHNICAL SPECS & CUSTOM FIELDS */}
          {activeTab === 'technical' && (
            <div>
              <div className="eyebrow mono" style={{ marginBottom: '14px' }}>
                CÁC TRƯỜNG THÔNG TIN TÙY CHỈNH (CUSTOM FIELDS)
              </div>

              {customFields.length === 0 ? (
                <div style={{ color: 'var(--muted)', fontSize: '13px' }}>
                  Chưa có trường tùy chỉnh nào trong hệ thống. Bạn có thể định nghĩa trong tab "Custom Fields".
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
                  {customFields.map((cf) => {
                    const val = fieldValues[cf.key] !== undefined ? fieldValues[cf.key] : cf.defaultValue || '';

                    return (
                      <div key={cf.id} className="admin-input-group">
                        <label>{cf.label} {cf.required && '*'}</label>
                        {cf.type === 'textarea' ? (
                          <textarea
                            className="admin-input"
                            style={{ minHeight: '70px' }}
                            value={val}
                            onChange={(e) => handleCustomFieldChange(cf.key, e.target.value)}
                            required={cf.required}
                          />
                        ) : cf.type === 'select' && cf.options ? (
                          <select
                            className="admin-input"
                            value={val}
                            onChange={(e) => handleCustomFieldChange(cf.key, e.target.value)}
                            required={cf.required}
                          >
                            <option value="">(Chọn)</option>
                            {cf.options.map((opt, i) => (
                              <option key={i} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : cf.type === 'boolean' ? (
                          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginTop: '8px' }}>
                            <input
                              type="checkbox"
                              checked={Boolean(val)}
                              onChange={(e) => handleCustomFieldChange(cf.key, e.target.checked)}
                            />
                            Kích hoạt
                          </label>
                        ) : (
                          <input
                            type={cf.type === 'number' ? 'number' : cf.type === 'date' ? 'date' : cf.type === 'url' ? 'url' : 'text'}
                            className="admin-input"
                            value={val}
                            onChange={(e) => handleCustomFieldChange(cf.key, e.target.value)}
                            required={cf.required}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 6: SEO */}
          {activeTab === 'seo' && (
            <div>
              <div className="admin-input-group">
                <label>SEO Meta Title</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="Tiêu đề hiển thị trên Google & Social Card..."
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                />
              </div>

              <div className="admin-input-group">
                <label>SEO Meta Description</label>
                <textarea
                  className="admin-input"
                  style={{ minHeight: '80px' }}
                  placeholder="Đoạn mô tả ngắn 150-160 ký tự cho công cụ tìm kiếm..."
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                />
              </div>

              <div className="admin-input-group">
                <label>Social Share Image URL (OG Image)</label>
                <input
                  type="url"
                  className="admin-input"
                  placeholder="Để trống sẽ dùng ảnh Cover..."
                  value={ogImage}
                  onChange={(e) => setOgImage(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* TAB 7: PUBLISHING */}
          {activeTab === 'publishing' && (
            <div>
              <div style={{ background: '#faf9f5', border: '1px solid var(--line)', padding: '24px', marginBottom: '20px' }}>
                <div className="eyebrow mono" style={{ marginBottom: '12px' }}>
                  TRẠNG THÁI BÀI VIẾT HIỆN TẠI
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="status"
                      checked={status === 'draft'}
                      onChange={() => setStatus('draft')}
                    />
                    <div>
                      <div style={{ fontWeight: 600 }}>Bản nháp (Draft)</div>
                      <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                        Chỉ hiển thị trong trang quản trị Admin, ẩn hoàn toàn khỏi khách truy cập.
                      </div>
                    </div>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="status"
                      checked={status === 'published'}
                      onChange={() => setStatus('published')}
                    />
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--green)' }}>Đã xuất bản (Published)</div>
                      <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                        Hiển thị công khai trên trang chủ Portfolio và có trang chi tiết `/projects/:slug`.
                      </div>
                    </div>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="status"
                      checked={status === 'archived'}
                      onChange={() => setStatus('archived')}
                    />
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--muted)' }}>Lưu trữ (Archived)</div>
                      <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                        Dự án cũ được lưu trữ, không xuất hiện ở Selected Projects.
                      </div>
                    </div>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Modal Action Buttons Footer */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: '30px',
              paddingTop: '18px',
              borderTop: '1px solid var(--line)',
            }}
          >
            <button
              type="button"
              className="admin-button admin-button-secondary"
              onClick={onClose}
              disabled={saving}
            >
              Hủy bỏ
            </button>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                className="admin-button admin-button-secondary"
                onClick={() => handleSubmit('draft')}
                disabled={saving}
              >
                {saving ? 'Đang lưu...' : 'Lưu bản nháp (Draft)'}
              </button>
              <button
                type="button"
                className="admin-button"
                style={{ background: 'var(--accent)', borderColor: 'var(--accent)' }}
                onClick={() => handleSubmit('published')}
                disabled={saving}
              >
                {saving ? 'Đang xuất bản...' : 'Xuất bản dự án (Publish) ↗'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
