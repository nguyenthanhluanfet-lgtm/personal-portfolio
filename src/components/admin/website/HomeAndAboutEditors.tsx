import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import {
  PageSection,
  ShowcaseItem,
  SiteContent,
} from '../../../types/portfolio';
import { parseMediaUrl } from '../../../utils/mediaUrl';
import { sanitizeUrl } from '../../../utils/sanitizeUrl';
import { Hero } from '../../public/Hero';
import { Ticker } from '../../public/Ticker';
import { About } from '../../public/About';

interface EditorShellProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  isDirty: boolean;
  isSaving: boolean;
  existsInFirestore: boolean;
  saveStatus: { type: 'success' | 'error'; text: string } | null;
  showPreview: boolean;
  onTogglePreview: () => void;
  onSave: () => void;
  onDiscard: () => void;
  previewNode: React.ReactNode;
  children: React.ReactNode;
}

export const WebsitePageEditorShell: React.FC<EditorShellProps> = ({
  eyebrow,
  title,
  subtitle,
  isDirty,
  isSaving,
  existsInFirestore,
  saveStatus,
  showPreview,
  onTogglePreview,
  onSave,
  onDiscard,
  previewNode,
  children,
}) => {
  return (
    <div>
      {/* Sticky Editorial Action Bar */}
      <div
        style={{
          background: 'var(--white)',
          border: '1px solid var(--line)',
          padding: '20px 24px',
          marginBottom: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '16px',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '6px' }}>
            <span className="mono" style={{ fontSize: '10px', color: 'var(--accent)', fontWeight: 700 }}>
              {eyebrow}
            </span>
            <span
              className="admin-badge"
              style={{
                background: existsInFirestore ? '#edf3ed' : '#f7f3e4',
                borderColor: existsInFirestore ? '#9bb59c' : '#d8c98a',
                color: existsInFirestore ? '#2d5030' : '#735a12',
              }}
            >
              {existsInFirestore ? 'ĐÃ ĐỒNG BỘ FIRESTORE' : 'DỮ LIỆU KHỞI TẠO MẶC ĐỊNH'}
            </span>
            {isDirty && (
              <span
                className="admin-badge"
                style={{
                  background: 'var(--accent-soft)',
                  borderColor: 'var(--accent)',
                  color: 'var(--accent)',
                  fontWeight: 700,
                }}
              >
                CHƯA LƯU THAY ĐỔI
              </span>
            )}
          </div>
          <h2 style={{ fontSize: '26px', margin: 0, letterSpacing: '-0.04em' }}>{title}</h2>
          <p style={{ color: 'var(--muted)', fontSize: '13px', margin: '4px 0 0' }}>{subtitle}</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={onTogglePreview}
            className="admin-button admin-button-secondary"
            style={{ padding: '9px 14px', fontSize: '12px' }}
          >
            {showPreview ? <Pencil size={14} /> : <Eye size={14} />}
            <span>{showPreview ? 'Quay lại chỉnh sửa' : 'Xem trước trực tiếp'}</span>
          </button>

          <button
            type="button"
            onClick={onDiscard}
            disabled={!isDirty || isSaving}
            className="admin-button admin-button-secondary"
            style={{
              padding: '9px 14px',
              fontSize: '12px',
              opacity: !isDirty || isSaving ? 0.5 : 1,
              cursor: !isDirty || isSaving ? 'not-allowed' : 'pointer',
            }}
          >
            <RotateCcw size={14} />
            <span>Hủy thay đổi</span>
          </button>

          <button
            type="button"
            onClick={onSave}
            disabled={isSaving}
            className="admin-button"
            style={{
              padding: '9px 18px',
              fontSize: '12px',
              background: 'var(--accent)',
              borderColor: 'var(--accent)',
            }}
          >
            <Save size={14} />
            <span>{isSaving ? 'Đang lưu lên Firestore...' : 'Lưu thay đổi ↗'}</span>
          </button>
        </div>
      </div>

      {/* Inline Save Feedback */}
      {saveStatus && (
        <div
          style={{
            marginBottom: '18px',
            padding: '12px 16px',
            border: `1px solid ${saveStatus.type === 'success' ? '#9bb59c' : '#e58a6c'}`,
            background: saveStatus.type === 'success' ? '#edf3ed' : '#f8e9e4',
            color: saveStatus.type === 'success' ? '#2d5030' : '#8b2b13',
            fontSize: '13px',
          }}
        >
          {saveStatus.text}
        </div>
      )}

      {showPreview ? (
        <div style={{ border: '1px solid var(--line)', background: 'var(--paper)' }}>
          <div
            className="mono"
            style={{
              padding: '10px 16px',
              borderBottom: '1px solid var(--line)',
              background: '#f0eee6',
              fontSize: '10px',
              color: 'var(--muted)',
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <span>LIVE PREVIEW — BẢN XEM TRƯỚC TRƯỚC KHI LƯU</span>
            <span>{isDirty ? 'ĐANG XEM DỮ LIỆU CHƯA LƯU' : 'KHỚP VỚI FIRESTORE'}</span>
          </div>
          <div style={{ overflowX: 'hidden' }}>{previewNode}</div>
        </div>
      ) : (
        children
      )}
    </div>
  );
};

/* ============================================================================
 * A. TRANG CHỦ EDITOR (HERO + MEDIA + LINKS + SECTIONS + PINNED ITEMS)
 * ============================================================================ */
interface HomeContentEditorProps {
  draft: SiteContent;
  onChange: (next: SiteContent) => void;
  sections: PageSection[];
  onChangeSections: (next: PageSection[]) => void;
  sectionsDirty: boolean;
  availableItems: ShowcaseItem[];
  isDirty: boolean;
  isSaving: boolean;
  existsInFirestore: boolean;
  saveStatus: { type: 'success' | 'error'; text: string } | null;
  onSave: () => void;
  onDiscard: () => void;
}

export const HomeContentEditor: React.FC<HomeContentEditorProps> = ({
  draft,
  onChange,
  sections,
  onChangeSections,
  sectionsDirty,
  availableItems,
  isDirty,
  isSaving,
  existsInFirestore,
  saveStatus,
  onSave,
  onDiscard,
}) => {
  const [showPreview, setShowPreview] = useState(false);

  const updateHero = (patch: Partial<SiteContent['hero']>) => {
    onChange({
      ...draft,
      hero: { ...draft.hero, ...patch },
    });
  };

  const handlePortraitUrlInput = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) {
      updateHero({ portraitImageUrl: '', portraitImageOriginalUrl: '' });
      return;
    }
    const parsed = parseMediaUrl(trimmed);
    updateHero({
      portraitImageUrl: parsed.directUrl,
      portraitImageOriginalUrl: trimmed,
    });
  };

  const handleBgUrlInput = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) {
      updateHero({ heroBackgroundUrl: '', heroBackgroundOriginalUrl: '' });
      return;
    }
    const parsed = parseMediaUrl(trimmed);
    updateHero({
      heroBackgroundUrl: parsed.directUrl,
      heroBackgroundOriginalUrl: trimmed,
    });
  };

  const moveTicker = (idx: number, dir: -1 | 1) => {
    const list = [...(draft.hero.tickerItems || [])];
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    [list[idx], list[target]] = [list[target], list[idx]];
    updateHero({ tickerItems: list });
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const list = [...sections];
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    [list[idx], list[target]] = [list[target], list[idx]];
    onChangeSections(list.map((s, i) => ({ ...s, order: i + 1 })));
  };

  const togglePinnedItem = (itemId: string) => {
    const current = draft.hero.pinnedItemIds || [];
    const exists = current.includes(itemId);
    const next = exists ? current.filter((id) => id !== itemId) : [...current, itemId];
    updateHero({ pinnedItemIds: next });
  };

  const publishedShowcaseItems = availableItems.filter(
    (it) => it.status === 'published' && it.isVisible !== false
  );

  const combinedDirty = isDirty || sectionsDirty;

  return (
    <WebsitePageEditorShell
      eyebrow="QUẢN LÝ TRANG WEBSITE · TRANG CHỦ"
      title="Chỉnh sửa Trang chủ (Hero, Liên kết, Bố cục & Ghim nổi bật)"
      subtitle="Mọi thay đổi được lưu trực tiếp vào Firestore và đồng bộ ngay lập tức với giao diện công khai."
      isDirty={combinedDirty}
      isSaving={isSaving}
      existsInFirestore={existsInFirestore}
      saveStatus={saveStatus}
      showPreview={showPreview}
      onTogglePreview={() => setShowPreview((p) => !p)}
      onSave={onSave}
      onDiscard={onDiscard}
      previewNode={
        <div>
          <Hero content={draft.hero} />
          <Ticker items={draft.hero.tickerItems || []} />
        </div>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* 1. Identity & Headlines */}
        <div style={{ background: 'var(--white)', border: '1px solid var(--line)', padding: '24px' }}>
          <div className="eyebrow mono" style={{ marginBottom: '14px' }}>
            1. ĐỊNH DANH & TIÊU ĐỀ CHÍNH
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
            <div className="admin-input-group">
              <label>Tên hiển thị (Header / Thương hiệu)</label>
              <input
                type="text"
                className="admin-input"
                value={draft.hero.displayName || ''}
                placeholder="VD: NGUYỄN THÀNH LUÂN"
                onChange={(e) => updateHero({ displayName: e.target.value })}
              />
            </div>

            <div className="admin-input-group">
              <label>Chữ ký Monogram (Ô vuông L.)</label>
              <input
                type="text"
                className="admin-input"
                value={draft.hero.monogram}
                maxLength={6}
                onChange={(e) => updateHero({ monogram: e.target.value })}
              />
            </div>

            <div className="admin-input-group">
              <label>Nhãn trên tiêu đề (Eyebrow)</label>
              <input
                type="text"
                className="admin-input"
                value={draft.hero.eyebrow}
                onChange={(e) => updateHero({ eyebrow: e.target.value })}
              />
            </div>

            <div className="admin-input-group">
              <label>Chức danh / Câu giới thiệu nghề nghiệp ngắn</label>
              <input
                type="text"
                className="admin-input"
                value={draft.hero.roleTitle || ''}
                placeholder="VD: Kỹ sư Nhúng · IoT · Giáo dục STEM"
                onChange={(e) => updateHero({ roleTitle: e.target.value })}
              />
            </div>

            <div className="admin-input-group">
              <label>Tiêu đề chính (Dòng 1)</label>
              <input
                type="text"
                className="admin-input"
                value={draft.hero.headlineFirst}
                onChange={(e) => updateHero({ headlineFirst: e.target.value })}
              />
            </div>

            <div className="admin-input-group">
              <label>Tiêu đề chính (Dòng 2 — Chữ nghiêng nhấn mạnh)</label>
              <input
                type="text"
                className="admin-input"
                value={draft.hero.headlineSecond}
                onChange={(e) => updateHero({ headlineSecond: e.target.value })}
              />
            </div>

            <div className="admin-input-group" style={{ gridColumn: '1 / -1' }}>
              <label>Đoạn giới thiệu ngắn (Hero Description)</label>
              <textarea
                className="admin-input admin-textarea"
                value={draft.hero.description}
                onChange={(e) => updateHero({ description: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* 2. Portrait & Background Media */}
        <div style={{ background: 'var(--white)', border: '1px solid var(--line)', padding: '24px' }}>
          <div className="eyebrow mono" style={{ marginBottom: '14px' }}>
            2. ẢNH ĐẠI DIỆN, ẢNH NỀN & GHI CHÚ BÊN CẠNH
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
            <div>
              <div className="admin-input-group">
                <label>URL Ảnh đại diện (Hỗ trợ Google Drive, GitHub, link ảnh trực tiếp)</label>
                <input
                  type="url"
                  className="admin-input"
                  placeholder="https://... (Để trống nếu dùng khung Monogram L.)"
                  value={draft.hero.portraitImageOriginalUrl || draft.hero.portraitImageUrl || ''}
                  onChange={(e) => handlePortraitUrlInput(e.target.value)}
                />
              </div>
              {sanitizeUrl(draft.hero.portraitImageUrl) && (
                <div className="admin-image-preview" style={{ marginBottom: '12px' }}>
                  <img src={sanitizeUrl(draft.hero.portraitImageUrl)} alt="Xem trước ảnh đại diện" />
                </div>
              )}
              <div className="admin-input-group">
                <label>Chú thích khung chân dung</label>
                <input
                  type="text"
                  className="admin-input"
                  value={draft.hero.portraitLabel}
                  onChange={(e) => updateHero({ portraitLabel: e.target.value })}
                />
              </div>
            </div>

            <div>
              <div className="admin-input-group">
                <label>URL Ảnh nền Hero (Tùy chọn)</label>
                <input
                  type="url"
                  className="admin-input"
                  placeholder="https://... (Để trống để giữ nền giấy chuẩn Swiss)"
                  value={draft.hero.heroBackgroundOriginalUrl || draft.hero.heroBackgroundUrl || ''}
                  onChange={(e) => handleBgUrlInput(e.target.value)}
                />
              </div>
              {sanitizeUrl(draft.hero.heroBackgroundUrl) && (
                <div className="admin-image-preview" style={{ marginBottom: '12px' }}>
                  <img src={sanitizeUrl(draft.hero.heroBackgroundUrl)} alt="Xem trước ảnh nền Hero" />
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="admin-input-group">
                  <label>Ghi chú trái (dưới ảnh)</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={draft.hero.sideNoteLeft}
                    onChange={(e) => updateHero({ sideNoteLeft: e.target.value })}
                  />
                </div>
                <div className="admin-input-group">
                  <label>Ghi chú phải (dưới ảnh)</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={draft.hero.sideNoteRight}
                    onChange={(e) => updateHero({ sideNoteRight: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. CTAs, GitHub, CV & Related Links */}
        <div style={{ background: 'var(--white)', border: '1px solid var(--line)', padding: '24px' }}>
          <div className="eyebrow mono" style={{ marginBottom: '14px' }}>
            3. NÚT HÀNH ĐỘNG (CTA), GITHUB, CV & LIÊN KẾT LIÊN QUAN
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
            <div className="admin-input-group">
              <label>Nhãn nút CTA chính</label>
              <input
                type="text"
                className="admin-input"
                value={draft.hero.primaryLinkText}
                onChange={(e) => updateHero({ primaryLinkText: e.target.value })}
              />
            </div>
            <div className="admin-input-group">
              <label>Đích nút CTA chính</label>
              <input
                type="text"
                className="admin-input"
                value={draft.hero.primaryLinkHref || '#work'}
                onChange={(e) => updateHero({ primaryLinkHref: e.target.value })}
              />
            </div>
            <div className="admin-input-group">
              <label>Nhãn nút CTA phụ</label>
              <input
                type="text"
                className="admin-input"
                value={draft.hero.secondaryLinkText}
                onChange={(e) => updateHero({ secondaryLinkText: e.target.value })}
              />
            </div>
            <div className="admin-input-group">
              <label>Đích nút CTA phụ</label>
              <input
                type="text"
                className="admin-input"
                value={draft.hero.secondaryLinkHref || '#about'}
                onChange={(e) => updateHero({ secondaryLinkHref: e.target.value })}
              />
            </div>
            <div className="admin-input-group">
              <label>Link GitHub hiển thị tại Trang chủ</label>
              <input
                type="url"
                className="admin-input"
                placeholder="https://github.com/..."
                value={draft.hero.githubUrl || ''}
                onChange={(e) => updateHero({ githubUrl: e.target.value })}
              />
            </div>
            <div className="admin-input-group">
              <label>Link CV / Hồ sơ PDF (Tùy chọn)</label>
              <input
                type="url"
                className="admin-input"
                placeholder="https://..."
                value={draft.hero.cvUrl || ''}
                onChange={(e) => updateHero({ cvUrl: e.target.value })}
              />
            </div>
          </div>

          <div style={{ marginTop: '10px', borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span className="mono" style={{ fontSize: '11px', color: 'var(--muted)' }}>
                CÁC LIÊN KẾT LIÊN QUAN KHÁC ({(draft.hero.relatedLinks || []).length})
              </span>
              <button
                type="button"
                className="admin-button admin-button-secondary"
                style={{ padding: '6px 10px', fontSize: '11px' }}
                onClick={() =>
                  updateHero({
                    relatedLinks: [
                      ...(draft.hero.relatedLinks || []),
                      { id: `hl-${Date.now()}`, label: '', url: '' },
                    ],
                  })
                }
              >
                <Plus size={12} /> Thêm liên kết
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {(draft.hero.relatedLinks || []).map((link, idx) => (
                <div key={link.id} style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr auto', gap: '8px', alignItems: 'center' }}>
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="Tên hiển thị (VD: Google Scholar)"
                    value={link.label}
                    onChange={(e) => {
                      const next = [...(draft.hero.relatedLinks || [])];
                      next[idx] = { ...next[idx], label: e.target.value };
                      updateHero({ relatedLinks: next });
                    }}
                  />
                  <input
                    type="url"
                    className="admin-input"
                    placeholder="https://..."
                    value={link.url}
                    onChange={(e) => {
                      const next = [...(draft.hero.relatedLinks || [])];
                      next[idx] = { ...next[idx], url: e.target.value };
                      updateHero({ relatedLinks: next });
                    }}
                  />
                  <button
                    type="button"
                    className="admin-button admin-button-secondary"
                    style={{ padding: '10px', color: 'var(--accent)' }}
                    onClick={() => {
                      const next = (draft.hero.relatedLinks || []).filter((_, i) => i !== idx);
                      updateHero({ relatedLinks: next });
                    }}
                    title="Xóa liên kết"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 4. Visual Ticker Items */}
        <div style={{ background: 'var(--white)', border: '1px solid var(--line)', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <div className="eyebrow mono" style={{ margin: 0 }}>
              4. DẢI LĨNH VỰC QUAN TÂM (TICKER)
            </div>
            <button
              type="button"
              className="admin-button admin-button-secondary"
              style={{ padding: '6px 10px', fontSize: '11px' }}
              onClick={() =>
                updateHero({
                  tickerItems: [
                    ...(draft.hero.tickerItems || []),
                    `${String((draft.hero.tickerItems || []).length + 1).padStart(2, '0')} Lĩnh vực mới`,
                  ],
                })
              }
            >
              <Plus size={12} /> Thêm mục Ticker
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {(draft.hero.tickerItems || []).map((item, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  type="text"
                  className="admin-input"
                  value={item}
                  onChange={(e) => {
                    const next = [...(draft.hero.tickerItems || [])];
                    next[idx] = e.target.value;
                    updateHero({ tickerItems: next });
                  }}
                />
                <button
                  type="button"
                  className="admin-button admin-button-secondary"
                  style={{ padding: '10px' }}
                  disabled={idx === 0}
                  onClick={() => moveTicker(idx, -1)}
                >
                  <ArrowUp size={13} />
                </button>
                <button
                  type="button"
                  className="admin-button admin-button-secondary"
                  style={{ padding: '10px' }}
                  disabled={idx === (draft.hero.tickerItems || []).length - 1}
                  onClick={() => moveTicker(idx, 1)}
                >
                  <ArrowDown size={13} />
                </button>
                <button
                  type="button"
                  className="admin-button admin-button-secondary"
                  style={{ padding: '10px', color: 'var(--accent)' }}
                  onClick={() => {
                    const next = (draft.hero.tickerItems || []).filter((_, i) => i !== idx);
                    updateHero({ tickerItems: next });
                  }}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* 5. Pinned Showcase Items */}
        <div style={{ background: 'var(--white)', border: '1px solid var(--line)', padding: '24px' }}>
          <div className="eyebrow mono" style={{ marginBottom: '8px' }}>
            5. MỤC ĐƯỢC GHIM NỔI BẬT TRÊN TRANG CHỦ
          </div>
          <p style={{ fontSize: '12px', color: 'var(--muted)', margin: '0 0 14px' }}>
            Chọn các dự án, chứng chỉ hoặc thành tích muốn ưu tiên hiển thị đầu danh sách trên trang chủ.
          </p>
          {publishedShowcaseItems.length === 0 ? (
            <div className="mono" style={{ fontSize: '11px', color: 'var(--muted)' }}>
              Chưa có mục công khai nào trong Showcase Manager.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '10px' }}>
              {publishedShowcaseItems.map((it) => {
                const isPinned = (draft.hero.pinnedItemIds || []).includes(it.id);
                return (
                  <label
                    key={it.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '10px 12px',
                      border: `1px solid ${isPinned ? 'var(--accent)' : 'var(--line)'}`,
                      background: isPinned ? 'var(--accent-soft)' : 'var(--paper)',
                      cursor: 'pointer',
                      fontSize: '13px',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={isPinned}
                      onChange={() => togglePinnedItem(it.id)}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {it.title}
                      </div>
                      <div className="mono" style={{ fontSize: '10px', color: 'var(--muted)' }}>
                        {it.type.toUpperCase()}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        {/* 6. Homepage Section Toggle & Ordering */}
        <div style={{ background: 'var(--white)', border: '1px solid var(--line)', padding: '24px' }}>
          <div className="eyebrow mono" style={{ marginBottom: '8px' }}>
            6. BẬT / TẮT & SẮP XẾP THỨ TỰ CÁC SECTION TRÊN TRANG CHỦ
          </div>
          <p style={{ fontSize: '12px', color: 'var(--muted)', margin: '0 0 14px' }}>
            Các section đang tắt sẽ bị ẩn hoàn toàn khỏi website công khai. Thay đổi sẽ được lưu cùng nút "Lưu thay đổi".
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {sections.map((sec, idx) => (
              <div
                key={sec.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  border: '1px solid var(--line)',
                  background: sec.isVisible ? 'var(--paper)' : '#eeece4',
                  opacity: sec.isVisible ? 1 : 0.65,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span className="mono" style={{ fontSize: '11px', color: 'var(--muted)' }}>
                    #{idx + 1}
                  </span>
                  <span style={{ fontWeight: 600, fontSize: '13px' }}>
                    {sec.title || sec.type.toUpperCase()}
                  </span>
                  <span className="mono" style={{ fontSize: '10px', color: 'var(--muted)' }}>
                    ({sec.type})
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button
                    type="button"
                    className={`admin-badge ${sec.isVisible ? 'published' : 'draft'}`}
                    style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                    onClick={() => {
                      const next = sections.map((s, i) =>
                        i === idx ? { ...s, isVisible: !s.isVisible } : s
                      );
                      onChangeSections(next);
                    }}
                  >
                    {sec.isVisible ? <Eye size={11} /> : <EyeOff size={11} />}
                    {sec.isVisible ? 'HIỂN THỊ' : 'ĐANG ẨN'}
                  </button>
                  <button
                    type="button"
                    className="admin-button admin-button-secondary"
                    style={{ padding: '6px 8px' }}
                    disabled={idx === 0}
                    onClick={() => moveSection(idx, -1)}
                  >
                    <ArrowUp size={12} />
                  </button>
                  <button
                    type="button"
                    className="admin-button admin-button-secondary"
                    style={{ padding: '6px 8px' }}
                    disabled={idx === sections.length - 1}
                    onClick={() => moveSection(idx, 1)}
                  >
                    <ArrowDown size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </WebsitePageEditorShell>
  );
};

/* ============================================================================
 * B. GIỚI THIỆU EDITOR (PARAGRAPHS + IMAGE + TIMELINE + CAREER + DETAILS)
 * ============================================================================ */
interface AboutContentEditorProps {
  draft: SiteContent;
  onChange: (next: SiteContent) => void;
  isDirty: boolean;
  isSaving: boolean;
  existsInFirestore: boolean;
  saveStatus: { type: 'success' | 'error'; text: string } | null;
  onSave: () => void;
  onDiscard: () => void;
}

export const AboutContentEditor: React.FC<AboutContentEditorProps> = ({
  draft,
  onChange,
  isDirty,
  isSaving,
  existsInFirestore,
  saveStatus,
  onSave,
  onDiscard,
}) => {
  const [showPreview, setShowPreview] = useState(false);

  const updateAbout = (patch: Partial<SiteContent['about']>) => {
    const nextAbout = { ...draft.about, ...patch };
    onChange({
      ...draft,
      about: nextAbout,
      education: nextAbout.education || draft.education,
    });
  };

  const paragraphs = draft.about.paragraphs && draft.about.paragraphs.length > 0
    ? draft.about.paragraphs
    : [draft.about.copy || ''];

  const setParagraphs = (nextParagraphs: string[]) => {
    updateAbout({
      paragraphs: nextParagraphs,
      copy: nextParagraphs.filter((p) => p.trim()).join('\n\n'),
    });
  };

  const handleAboutImageUrl = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) {
      updateAbout({ aboutImageUrl: '', aboutImageOriginalUrl: '' });
      return;
    }
    const parsed = parseMediaUrl(trimmed);
    updateAbout({
      aboutImageUrl: parsed.directUrl,
      aboutImageOriginalUrl: trimmed,
    });
  };

  const moveTimeline = (idx: number, dir: -1 | 1) => {
    const list = [...(draft.about.timeline || [])];
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    [list[idx], list[target]] = [list[target], list[idx]];
    updateAbout({ timeline: list });
  };

  return (
    <WebsitePageEditorShell
      eyebrow="QUẢN LÝ TRANG WEBSITE · GIỚI THIỆU"
      title="Chỉnh sửa trang Giới thiệu (About, Hành trình & Định hướng)"
      subtitle="Quản lý nội dung giới thiệu bản thân, hình ảnh, định hướng nghề nghiệp, các mốc thời gian và thông tin công khai."
      isDirty={isDirty}
      isSaving={isSaving}
      existsInFirestore={existsInFirestore}
      saveStatus={saveStatus}
      showPreview={showPreview}
      onTogglePreview={() => setShowPreview((p) => !p)}
      onSave={onSave}
      onDiscard={onDiscard}
      previewNode={<About content={draft.about} />}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* 1. Core Copy & Multiple Paragraphs */}
        <div style={{ background: 'var(--white)', border: '1px solid var(--line)', padding: '24px' }}>
          <div className="eyebrow mono" style={{ marginBottom: '14px' }}>
            1. NỘI DUNG GIỚI THIỆU & CÁC ĐOẠN VĂN
          </div>
          <div className="admin-input-group">
            <label>Tiêu đề Section</label>
            <input
              type="text"
              className="admin-input"
              value={draft.about.sectionTitle}
              onChange={(e) => updateAbout({ sectionTitle: e.target.value })}
            />
          </div>
          <div className="admin-input-group">
            <label>Câu dẫn nổi bật (Lead Serif Quote)</label>
            <textarea
              className="admin-input"
              style={{ minHeight: '80px' }}
              value={draft.about.lead}
              onChange={(e) => updateAbout({ lead: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span className="mono" style={{ fontSize: '11px', color: 'var(--muted)' }}>
              CÁC ĐOẠN NỘI DUNG CHI TIẾT ({paragraphs.length})
            </span>
            <button
              type="button"
              className="admin-button admin-button-secondary"
              style={{ padding: '6px 10px', fontSize: '11px' }}
              onClick={() => setParagraphs([...paragraphs, ''])}
            >
              <Plus size={12} /> Thêm đoạn văn mới
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {paragraphs.map((p, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div className="mono" style={{ fontSize: '10px', color: 'var(--muted)', marginBottom: '4px' }}>
                    ĐOẠN #{idx + 1}
                  </div>
                  <textarea
                    className="admin-input admin-textarea"
                    style={{ minHeight: '95px' }}
                    value={p}
                    onChange={(e) => {
                      const next = [...paragraphs];
                      next[idx] = e.target.value;
                      setParagraphs(next);
                    }}
                  />
                </div>
                {paragraphs.length > 1 && (
                  <button
                    type="button"
                    className="admin-button admin-button-secondary"
                    style={{ marginTop: '20px', padding: '10px', color: 'var(--accent)' }}
                    onClick={() => setParagraphs(paragraphs.filter((_, i) => i !== idx))}
                    title="Xóa đoạn này"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 2. About Photo & Career Direction */}
        <div style={{ background: 'var(--white)', border: '1px solid var(--line)', padding: '24px' }}>
          <div className="eyebrow mono" style={{ marginBottom: '14px' }}>
            2. HÌNH ẢNH MINH HỌA & ĐỊNH HƯỚNG NGHỀ NGHIỆP
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
            <div>
              <div className="admin-input-group">
                <label>URL Ảnh giới thiệu (Hỗ trợ Google Drive, GitHub, URL trực tiếp)</label>
                <input
                  type="url"
                  className="admin-input"
                  placeholder="https://..."
                  value={draft.about.aboutImageOriginalUrl || draft.about.aboutImageUrl || ''}
                  onChange={(e) => handleAboutImageUrl(e.target.value)}
                />
              </div>
              {sanitizeUrl(draft.about.aboutImageUrl) && (
                <div className="admin-image-preview" style={{ marginBottom: '12px' }}>
                  <img src={sanitizeUrl(draft.about.aboutImageUrl)} alt="Ảnh phần giới thiệu" />
                </div>
              )}
              <div className="admin-input-group">
                <label>Chú thích ảnh</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="VD: Thực hành lắp mạch IoT tại phòng lab"
                  value={draft.about.aboutImageCaption || ''}
                  onChange={(e) => updateAbout({ aboutImageCaption: e.target.value })}
                />
              </div>
            </div>

            <div>
              <div className="admin-input-group">
                <label>Định hướng nghề nghiệp (Career Direction)</label>
                <textarea
                  className="admin-input admin-textarea"
                  style={{ minHeight: '140px' }}
                  placeholder="Mô tả mục tiêu dài hạn hoặc định hướng công việc bạn đang theo đuổi..."
                  value={draft.about.careerDirection || ''}
                  onChange={(e) => updateAbout({ careerDirection: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 3. Public Personal Details */}
        <div style={{ background: 'var(--white)', border: '1px solid var(--line)', padding: '24px' }}>
          <div className="eyebrow mono" style={{ marginBottom: '14px' }}>
            3. THÔNG TIN CÁ NHÂN CÔNG KHAI
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
            <div className="admin-input-group">
              <label>Học vấn (Education)</label>
              <input
                type="text"
                className="admin-input"
                value={draft.about.education}
                onChange={(e) => updateAbout({ education: e.target.value })}
              />
            </div>
            <div className="admin-input-group">
              <label>Trọng tâm (Focus)</label>
              <input
                type="text"
                className="admin-input"
                value={draft.about.focus}
                onChange={(e) => updateAbout({ focus: e.target.value })}
              />
            </div>
            <div className="admin-input-group">
              <label>Phương pháp (Approach)</label>
              <input
                type="text"
                className="admin-input"
                value={draft.about.approach}
                onChange={(e) => updateAbout({ approach: e.target.value })}
              />
            </div>
          </div>

          <div style={{ marginTop: '10px', borderTop: '1px solid var(--line)', paddingTop: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span className="mono" style={{ fontSize: '11px', color: 'var(--muted)' }}>
                THÔNG TIN CÔNG KHAI BỔ SUNG ({(draft.about.customDetails || []).length})
              </span>
              <button
                type="button"
                className="admin-button admin-button-secondary"
                style={{ padding: '6px 10px', fontSize: '11px' }}
                onClick={() =>
                  updateAbout({
                    customDetails: [
                      ...(draft.about.customDetails || []),
                      { id: `ad-${Date.now()}`, label: '', value: '' },
                    ],
                  })
                }
              >
                <Plus size={12} /> Thêm dòng thông tin
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {(draft.about.customDetails || []).map((row, idx) => (
                <div key={row.id} style={{ display: 'grid', gridTemplateColumns: '1fr 1.8fr auto', gap: '8px', alignItems: 'center' }}>
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="Nhãn (VD: Ngôn ngữ)"
                    value={row.label}
                    onChange={(e) => {
                      const next = [...(draft.about.customDetails || [])];
                      next[idx] = { ...next[idx], label: e.target.value };
                      updateAbout({ customDetails: next });
                    }}
                  />
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="Nội dung (VD: Tiếng Việt, Tiếng Anh đọc tài liệu kỹ thuật)"
                    value={row.value}
                    onChange={(e) => {
                      const next = [...(draft.about.customDetails || [])];
                      next[idx] = { ...next[idx], value: e.target.value };
                      updateAbout({ customDetails: next });
                    }}
                  />
                  <button
                    type="button"
                    className="admin-button admin-button-secondary"
                    style={{ padding: '10px', color: 'var(--accent)' }}
                    onClick={() =>
                      updateAbout({
                        customDetails: (draft.about.customDetails || []).filter((_, i) => i !== idx),
                      })
                    }
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 4. Timeline Milestones */}
        <div style={{ background: 'var(--white)', border: '1px solid var(--line)', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <div className="eyebrow mono" style={{ margin: 0 }}>
              4. MỐC THỜI GIAN HỌC TẬP & PHÁT TRIỂN ({(draft.about.timeline || []).length})
            </div>
            <button
              type="button"
              className="admin-button admin-button-secondary"
              style={{ padding: '6px 10px', fontSize: '11px' }}
              onClick={() =>
                updateAbout({
                  timeline: [
                    ...(draft.about.timeline || []),
                    { id: `tl-${Date.now()}`, period: '', title: '', organization: '', description: '' },
                  ],
                })
              }
            >
              <Plus size={12} /> Thêm mốc thời gian
            </button>
          </div>

          {(draft.about.timeline || []).length === 0 ? (
            <div className="mono" style={{ fontSize: '11px', color: 'var(--muted)' }}>
              Chưa có mốc thời gian nào. Nhấn "+ Thêm mốc thời gian" để bổ sung hành trình học tập/nghiên cứu.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {(draft.about.timeline || []).map((item, idx) => (
                <div key={item.id} style={{ background: 'var(--paper)', border: '1px solid var(--line)', padding: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span className="mono" style={{ fontSize: '10px', color: 'var(--accent)', fontWeight: 700 }}>
                      MỐC #{idx + 1}
                    </span>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        type="button"
                        className="admin-button admin-button-secondary"
                        style={{ padding: '5px 7px' }}
                        disabled={idx === 0}
                        onClick={() => moveTimeline(idx, -1)}
                      >
                        <ArrowUp size={12} />
                      </button>
                      <button
                        type="button"
                        className="admin-button admin-button-secondary"
                        style={{ padding: '5px 7px' }}
                        disabled={idx === (draft.about.timeline || []).length - 1}
                        onClick={() => moveTimeline(idx, 1)}
                      >
                        <ArrowDown size={12} />
                      </button>
                      <button
                        type="button"
                        className="admin-button admin-button-secondary"
                        style={{ padding: '5px 7px', color: 'var(--accent)' }}
                        onClick={() =>
                          updateAbout({
                            timeline: (draft.about.timeline || []).filter((_, i) => i !== idx),
                          })
                        }
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr 1.4fr', gap: '10px', marginBottom: '10px' }}>
                    <input
                      type="text"
                      className="admin-input"
                      style={{ background: 'var(--white)' }}
                      placeholder="Thời gian (VD: 2023 – Hiện tại)"
                      value={item.period}
                      onChange={(e) => {
                        const next = [...(draft.about.timeline || [])];
                        next[idx] = { ...next[idx], period: e.target.value };
                        updateAbout({ timeline: next });
                      }}
                    />
                    <input
                      type="text"
                      className="admin-input"
                      style={{ background: 'var(--white)' }}
                      placeholder="Tiêu đề / Dấu mốc"
                      value={item.title}
                      onChange={(e) => {
                        const next = [...(draft.about.timeline || [])];
                        next[idx] = { ...next[idx], title: e.target.value };
                        updateAbout({ timeline: next });
                      }}
                    />
                    <input
                      type="text"
                      className="admin-input"
                      style={{ background: 'var(--white)' }}
                      placeholder="Tổ chức / Trường học"
                      value={item.organization || ''}
                      onChange={(e) => {
                        const next = [...(draft.about.timeline || [])];
                        next[idx] = { ...next[idx], organization: e.target.value };
                        updateAbout({ timeline: next });
                      }}
                    />
                  </div>
                  <textarea
                    className="admin-input"
                    style={{ background: 'var(--white)', minHeight: '60px' }}
                    placeholder="Mô tả ngắn về trải nghiệm / kết quả trong giai đoạn này..."
                    value={item.description || ''}
                    onChange={(e) => {
                      const next = [...(draft.about.timeline || [])];
                      next[idx] = { ...next[idx], description: e.target.value };
                      updateAbout({ timeline: next });
                    }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </WebsitePageEditorShell>
  );
};
