import React, { useEffect, useState } from 'react';
import { PageSection, PageSectionType } from '../../types/portfolio';

interface PageBuilderProps {
  sections: PageSection[];
  onSaveSections: (sections: PageSection[]) => Promise<void>;
}

export const PageBuilder: React.FC<PageBuilderProps> = ({
  sections,
  onSaveSections,
}) => {
  const [sectionList, setSectionList] = useState<PageSection[]>(sections);

  useEffect(() => {
    setSectionList(sections);
  }, [sections]);
  const [editingSection, setEditingSection] = useState<PageSection | null>(null);
  const [saving, setSaving] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newType, setNewType] = useState<PageSectionType>('custom-text');
  const [newTitle, setNewTitle] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const copy = [...sectionList];
    const temp = copy[index - 1];
    copy[index - 1] = copy[index];
    copy[index] = temp;
    // update order
    copy.forEach((s, i) => (s.order = i + 1));
    setSectionList(copy);
  };

  const handleMoveDown = (index: number) => {
    if (index === sectionList.length - 1) return;
    const copy = [...sectionList];
    const temp = copy[index + 1];
    copy[index + 1] = copy[index];
    copy[index] = temp;
    copy.forEach((s, i) => (s.order = i + 1));
    setSectionList(copy);
  };

  const handleToggleVisible = (index: number) => {
    const copy = [...sectionList];
    copy[index].isVisible = !copy[index].isVisible;
    setSectionList(copy);
  };

  const handleAddSection = () => {
    const newSec: PageSection = {
      id: `sec-custom-${Date.now()}`,
      type: newType,
      title: newTitle || 'Mục nội dung mới',
      subtitle: newSubtitle,
      isVisible: true,
      order: sectionList.length + 1,
    };
    setSectionList([...sectionList, newSec]);
    setShowAddModal(false);
    setNewTitle('');
    setNewSubtitle('');
  };

  const handleDeleteSection = (id: string) => {
    const copy = sectionList.filter((s) => s.id !== id);
    copy.forEach((s, i) => (s.order = i + 1));
    setSectionList(copy);
  };

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      await onSaveSections(sectionList);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '24px',
        }}
      >
        <div>
          <h2 style={{ fontSize: '28px', letterSpacing: '-0.04em', margin: 0 }}>
            Tùy biến Bố cục Trang chủ (Page Builder)
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: '13px', margin: '4px 0 0' }}>
            Sắp xếp thứ tự các section, ẩn/hiện và tạo các khối văn bản hoặc showcase tùy chỉnh
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            type="button"
            className="admin-button admin-button-secondary"
            onClick={() => setShowAddModal(true)}
          >
            + Thêm Section mới
          </button>
          <button
            type="button"
            className="admin-button"
            onClick={handleSaveAll}
            disabled={saving}
          >
            {saving ? 'Đang lưu...' : 'Lưu bố cục Website ↗'}
          </button>
        </div>
      </div>

      {/* Sections List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {sectionList.map((sec, idx) => (
          <div
            key={sec.id}
            style={{
              background: 'var(--white)',
              border: '1px solid var(--line)',
              padding: '16px 22px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              opacity: sec.isVisible ? 1 : 0.6,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <span className="mono" style={{ background: 'var(--ink)', color: 'var(--white)', padding: '3px 8px', fontSize: '11px' }}>
                #{sec.order}
              </span>
              <div>
                <div style={{ fontWeight: 600, fontSize: '14px' }}>
                  {sec.title || sec.type.toUpperCase()}
                </div>
                <div className="mono" style={{ fontSize: '10px', color: 'var(--muted)' }}>
                  TYPE: {sec.type.toUpperCase()}{' '}
                  {sec.subtitle && `· ${sec.subtitle.substring(0, 50)}...`}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                type="button"
                onClick={() => handleToggleVisible(idx)}
                className="admin-badge"
                style={{
                  cursor: 'pointer',
                  background: sec.isVisible ? 'var(--accent-soft)' : '#eae8e0',
                  color: sec.isVisible ? 'var(--accent)' : 'var(--muted)',
                }}
              >
                {sec.isVisible ? 'HIỂN THỊ' : 'ĐANG ẨN'}
              </button>

              <button
                type="button"
                onClick={() => handleMoveUp(idx)}
                disabled={idx === 0}
                className="admin-badge"
                style={{ cursor: idx === 0 ? 'not-allowed' : 'pointer' }}
              >
                ▲
              </button>
              <button
                type="button"
                onClick={() => handleMoveDown(idx)}
                disabled={idx === sectionList.length - 1}
                className="admin-badge"
                style={{ cursor: idx === sectionList.length - 1 ? 'not-allowed' : 'pointer' }}
              >
                ▼
              </button>
              <button
                type="button"
                onClick={() => setEditingSection(sec)}
                className="text-link mono"
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '12px' }}
              >
                Sửa
              </button>
              {sec.id.startsWith('sec-custom-') && (
                <button
                  type="button"
                  onClick={() => handleDeleteSection(sec.id)}
                  className="mono"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--accent)', fontSize: '12px' }}
                >
                  Xóa
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Edit Section Modal */}
      {editingSection && (
        <div className="admin-modal-backdrop" onClick={() => setEditingSection(null)}>
          <div
            className="admin-modal-card"
            style={{ maxWidth: '520px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="eyebrow mono" style={{ marginBottom: '8px' }}>
              CHỈNH SỬA SECTION
            </div>
            <h3 style={{ fontSize: '20px', margin: '0 0 16px' }}>
              Section: {editingSection.type.toUpperCase()}
            </h3>

            <div className="admin-input-group">
              <label>Tiêu đề Section (Heading)</label>
              <input
                type="text"
                className="admin-input"
                value={editingSection.title || ''}
                onChange={(e) =>
                  setEditingSection({ ...editingSection, title: e.target.value })
                }
              />
            </div>

            <div className="admin-input-group">
              <label>Mô tả ngắn (Subtitle / Description)</label>
              <textarea
                className="admin-input"
                value={editingSection.subtitle || ''}
                onChange={(e) =>
                  setEditingSection({ ...editingSection, subtitle: e.target.value })
                }
                style={{ minHeight: '65px' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
              <button
                type="button"
                className="admin-button admin-button-secondary"
                onClick={() => setEditingSection(null)}
              >
                Hủy
              </button>
              <button
                type="button"
                className="admin-button"
                onClick={() => {
                  const copy = sectionList.map((s) =>
                    s.id === editingSection.id ? editingSection : s
                  );
                  setSectionList(copy);
                  setEditingSection(null);
                }}
              >
                Cập nhật
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Custom Section Modal */}
      {showAddModal && (
        <div className="admin-modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div
            className="admin-modal-card"
            style={{ maxWidth: '480px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="eyebrow mono" style={{ marginBottom: '8px' }}>
              THÊM SECTION MẪU
            </div>
            <h3 style={{ fontSize: '20px', margin: '0 0 16px' }}>
              Thêm khối section mới vào trang chủ
            </h3>

            <div className="admin-input-group">
              <label>Loại Section</label>
              <select
                className="admin-input"
                value={newType}
                onChange={(e) => setNewType(e.target.value as any)}
              >
                <option value="custom-text">Văn bản tùy chỉnh (Custom Text Section)</option>
                <option value="gallery">Bộ ảnh minh họa (Image Gallery Section)</option>
                <option value="category-showcase">Danh mục nổi bật (Category Showcase)</option>
                <option value="timeline">Dòng thời gian / Lộ trình (Timeline)</option>
              </select>
            </div>

            <div className="admin-input-group">
              <label>Tiêu đề</label>
              <input
                type="text"
                className="admin-input"
                placeholder="VD: Nghiên cứu kỹ thuật & Thử nghiệm..."
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
              />
            </div>

            <div className="admin-input-group">
              <label>Mô tả ngắn</label>
              <textarea
                className="admin-input"
                placeholder="Mô tả bổ sung bên dưới tiêu đề..."
                value={newSubtitle}
                onChange={(e) => setNewSubtitle(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
              <button
                type="button"
                className="admin-button admin-button-secondary"
                onClick={() => setShowAddModal(false)}
              >
                Hủy
              </button>
              <button
                type="button"
                className="admin-button"
                onClick={handleAddSection}
              >
                Thêm vào danh sách
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
