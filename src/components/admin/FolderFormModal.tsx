import React, { useEffect, useState } from 'react';
import { ShowcaseFolder, ShowcaseFolderIcon } from '../../types/portfolio';
import { slugify } from '../../utils/slugify';
import {
  buildAdminFolderTree,
  flattenFolderTree,
  wouldCreateFolderCycle,
} from '../../utils/showcaseTree';
import { SHOWCASE_ICON_OPTIONS, ShowcaseIcon } from './ShowcaseIcon';

interface FolderFormModalProps {
  isOpen: boolean;
  folder: ShowcaseFolder | null;
  initialParentId?: string | null;
  allFolders: ShowcaseFolder[];
  onClose: () => void;
  onSave: (data: Omit<ShowcaseFolder, 'id'> & { id?: string }) => Promise<void>;
}

export const FolderFormModal: React.FC<FolderFormModalProps> = ({
  isOpen,
  folder,
  initialParentId = null,
  allFolders,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugManual, setSlugManual] = useState(false);
  const [parentId, setParentId] = useState<string>('');
  const [icon, setIcon] = useState<ShowcaseFolderIcon>('folder');
  const [description, setDescription] = useState('');
  const [displayOrder, setDisplayOrder] = useState(1);
  const [isPublic, setIsPublic] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (folder) {
      setName(folder.name);
      setSlug(folder.slug);
      setSlugManual(true);
      setParentId(folder.parentId || '');
      setIcon(folder.icon || 'folder');
      setDescription(folder.description || '');
      setDisplayOrder(folder.displayOrder || 1);
      setIsPublic(folder.isPublic !== false);
    } else {
      const siblingCount = allFolders.filter(
        (f) => (f.parentId || null) === (initialParentId || null)
      ).length;
      setName('');
      setSlug('');
      setSlugManual(false);
      setParentId(initialParentId || '');
      setIcon('folder');
      setDescription('');
      setDisplayOrder(siblingCount + 1);
      setIsPublic(true);
    }
    setError(null);
  }, [isOpen, folder, initialParentId, allFolders]);

  if (!isOpen) return null;

  const flatFolders = flattenFolderTree(buildAdminFolderTree(allFolders, []));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Vui lòng nhập tên thư mục.');
      return;
    }
    if (!slug.trim()) {
      setError('Vui lòng nhập slug URL.');
      return;
    }
    if (folder && wouldCreateFolderCycle(folder.id, parentId || null, allFolders)) {
      setError('Không thể đặt thư mục cha là chính thư mục này hoặc thư mục con của nó.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSave({
        id: folder?.id,
        name: name.trim(),
        slug: slug.trim(),
        parentId: parentId || null,
        icon,
        description: description.trim(),
        displayOrder: Number(displayOrder) || 1,
        isPublic,
      });
      onClose();
    } catch (err: any) {
      setError(err.message || 'Lỗi khi lưu thư mục.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-modal-backdrop" onClick={onClose}>
      <div
        className="admin-modal-card"
        style={{ maxWidth: '580px' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
          <div>
            <div className="eyebrow mono" style={{ marginBottom: '4px' }}>
              {folder ? 'CẬP NHẬT THƯ MỤC' : 'TẠO THƯ MỤC TRƯNG BÀY'}
            </div>
            <h3 style={{ fontSize: '22px', margin: 0, letterSpacing: '-0.03em' }}>
              {folder ? folder.name : 'Thư mục mới'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="mono"
            style={{ background: 'none', border: '1px solid var(--line)', padding: '6px 12px', cursor: 'pointer' }}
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

        <form onSubmit={handleSubmit}>
          <div className="admin-input-group">
            <label>Tên thư mục *</label>
            <input
              type="text"
              className="admin-input"
              placeholder="VD: Embedded & IoT, Chứng chỉ..."
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!slugManual) {
                  setSlug(slugify(e.target.value));
                }
              }}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div className="admin-input-group">
              <label>Slug URL *</label>
              <input
                type="text"
                className="admin-input"
                value={slug}
                onChange={(e) => {
                  setSlugManual(true);
                  setSlug(slugify(e.target.value));
                }}
                required
              />
            </div>

            <div className="admin-input-group">
              <label>Thư mục cha</label>
              <select
                className="admin-input"
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
              >
                <option value="">(Thư mục gốc — Cấp cao nhất)</option>
                {flatFolders
                  .filter(
                    ({ folder: f }) =>
                      !folder || !wouldCreateFolderCycle(folder.id, f.id, allFolders)
                  )
                  .map(({ folder: f, depth }) => (
                    <option key={f.id} value={f.id}>
                      {'— '.repeat(depth)}
                      {f.name}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <div className="admin-input-group">
            <label>Biểu tượng đại diện</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '6px' }}>
              {SHOWCASE_ICON_OPTIONS.map((opt) => {
                const selected = icon === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setIcon(opt.value)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '8px 10px',
                      border: `1px solid ${selected ? 'var(--accent)' : 'var(--line)'}`,
                      background: selected ? 'var(--accent-soft)' : 'var(--paper)',
                      color: 'var(--ink)',
                      fontSize: '12px',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <ShowcaseIcon icon={opt.value} size={15} />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="admin-input-group">
            <label>Mô tả thư mục</label>
            <textarea
              className="admin-input"
              style={{ minHeight: '72px' }}
              placeholder="Mô tả ngắn hiển thị khi người xem mở thư mục..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', alignItems: 'center' }}>
            <div className="admin-input-group" style={{ marginBottom: 0 }}>
              <label>Thứ tự hiển thị</label>
              <input
                type="number"
                className="admin-input"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(parseInt(e.target.value, 10) || 1)}
                min={1}
              />
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, marginTop: '18px' }}>
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
              />
              Cho phép hiển thị công khai
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '26px', paddingTop: '16px', borderTop: '1px solid var(--line)' }}>
            <button type="button" className="admin-button admin-button-secondary" onClick={onClose}>
              Hủy
            </button>
            <button type="submit" className="admin-button" disabled={saving}>
              {saving ? 'Đang lưu...' : folder ? 'Lưu thay đổi' : 'Tạo thư mục'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
