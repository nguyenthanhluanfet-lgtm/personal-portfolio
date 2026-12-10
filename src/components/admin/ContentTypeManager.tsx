import React, { useState } from 'react';
import {
  ContentTypeDef,
  ContentTypeFieldSchema,
  ShowcaseFolderIcon,
} from '../../types/portfolio';
import { slugify } from '../../utils/slugify';
import { SHOWCASE_ICON_OPTIONS, ShowcaseIcon } from './ShowcaseIcon';
import { ConfirmDialog } from './ConfirmDialog';

interface ContentTypeManagerProps {
  contentTypes: ContentTypeDef[];
  itemCountsByType: Record<string, number>;
  onSaveContentType: (ct: Omit<ContentTypeDef, 'id'> & { id?: string }) => Promise<void>;
  onDeleteContentType: (id: string) => Promise<void>;
}

export const ContentTypeManager: React.FC<ContentTypeManagerProps> = ({
  contentTypes,
  itemCountsByType,
  onSaveContentType,
  onDeleteContentType,
}) => {
  const [editing, setEditing] = useState<ContentTypeDef | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [key, setKey] = useState('');
  const [singularLabel, setSingularLabel] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState<ShowcaseFolderIcon>('layers');
  const [displayOrder, setDisplayOrder] = useState(10);
  const [isActive, setIsActive] = useState(true);
  const [fieldsSchema, setFieldsSchema] = useState<ContentTypeFieldSchema[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setKey('');
    setSingularLabel('');
    setDescription('');
    setIcon('layers');
    setDisplayOrder(contentTypes.length + 1);
    setIsActive(true);
    setFieldsSchema([
      { key: 'organization', label: 'Đơn vị / Nguồn', inputType: 'text', placeholder: '' },
      { key: 'timePeriod', label: 'Thời gian', inputType: 'text', placeholder: 'VD: 2026' },
    ]);
    setError(null);
    setIsModalOpen(true);
  };

  const openEdit = (ct: ContentTypeDef) => {
    setEditing(ct);
    setName(ct.name);
    setKey(ct.key);
    setSingularLabel(ct.singularLabel);
    setDescription(ct.description || '');
    setIcon(ct.icon || 'layers');
    setDisplayOrder(ct.displayOrder || 1);
    setIsActive(ct.isActive !== false);
    setFieldsSchema(ct.fieldsSchema || []);
    setError(null);
    setIsModalOpen(true);
  };

  const addSchemaField = () => {
    setFieldsSchema((prev) => [
      ...prev,
      { key: `field_${prev.length + 1}`, label: 'Trường mới', inputType: 'text', placeholder: '' },
    ]);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !key.trim() || !singularLabel.trim()) {
      setError('Vui lòng nhập đầy đủ Tên, Mã định danh (Key) và Nhãn hiển thị.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSaveContentType({
        id: editing?.id,
        key: slugify(key).replace(/-/g, '_'),
        name: name.trim(),
        singularLabel: singularLabel.trim(),
        description: description.trim(),
        icon,
        isBuiltIn: editing?.isBuiltIn || false,
        isActive,
        displayOrder: Number(displayOrder) || 10,
        fieldsSchema: fieldsSchema.filter((f) => f.label.trim() && f.key.trim()),
      });
      setIsModalOpen(false);
    } catch (err: any) {
      setError(err.message || 'Không thể lưu loại nội dung.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '28px', letterSpacing: '-0.04em', margin: 0 }}>
            Loại nội dung (Content Types)
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: '13px', margin: '4px 0 0' }}>
            Quản lý 5 loại nội dung mặc định và mở rộng thêm các mẫu nội dung mới không cần sửa code
          </p>
        </div>
        <button type="button" onClick={openCreate} className="admin-button">
          + Tạo loại nội dung mới
        </button>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th style={{ width: '50px' }}>Thứ tự</th>
              <th>Loại nội dung</th>
              <th>Key</th>
              <th>Nhãn</th>
              <th>Số mục đang dùng</th>
              <th>Trạng thái</th>
              <th style={{ textAlign: 'right' }}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {contentTypes.map((ct) => (
              <tr key={ct.id || ct.key}>
                <td className="mono">{ct.displayOrder}</td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 600 }}>
                    <ShowcaseIcon icon={ct.icon} size={16} />
                    <div>
                      <div>{ct.name}</div>
                      {ct.description && (
                        <div style={{ fontSize: '12px', fontWeight: 400, color: 'var(--muted)' }}>
                          {ct.description}
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="mono" style={{ fontSize: '11px' }}>{ct.key}</td>
                <td className="mono" style={{ fontSize: '11px' }}>{ct.singularLabel}</td>
                <td className="mono" style={{ fontWeight: 600 }}>{itemCountsByType[ct.key] || 0}</td>
                <td>
                  <span className={`admin-badge ${ct.isActive ? 'published' : 'draft'}`}>
                    {ct.isActive ? 'KÍCH HOẠT' : 'TẠM ẨN'}
                  </span>
                </td>
                <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                  <button
                    type="button"
                    onClick={() => openEdit(ct)}
                    className="text-link mono"
                    style={{ background: 'none', border: 'none', cursor: 'pointer', marginRight: '12px' }}
                  >
                    Sửa
                  </button>
                  {!ct.isBuiltIn && (
                    <button
                      type="button"
                      onClick={() => setDeletingId(ct.id)}
                      className="mono"
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--accent)' }}
                    >
                      Xóa
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="admin-modal-backdrop" onClick={() => setIsModalOpen(false)}>
          <div
            className="admin-modal-card"
            style={{ maxWidth: '640px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="eyebrow mono" style={{ marginBottom: '6px' }}>
              {editing ? 'CHỈNH SỬA LOẠI NỘI DUNG' : 'MỞ RỘNG LOẠI NỘI DUNG MỚI'}
            </div>
            <h3 style={{ fontSize: '22px', margin: '0 0 18px', letterSpacing: '-0.03em' }}>
              {editing ? editing.name : 'Loại nội dung mới'}
            </h3>

            {error && (
              <div style={{ background: '#f8e9e4', border: '1px solid #e58a6c', color: '#8b2b13', padding: '10px 14px', fontSize: '13px', marginBottom: '16px' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSave}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div className="admin-input-group">
                  <label>Tên loại nội dung *</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (!editing) {
                        setKey(slugify(e.target.value));
                        setSingularLabel(e.target.value);
                      }
                    }}
                    placeholder="VD: Bài báo khoa học (Publication)"
                    required
                  />
                </div>
                <div className="admin-input-group">
                  <label>Mã Key (Slug) *</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={key}
                    onChange={(e) => setKey(e.target.value)}
                    disabled={Boolean(editing?.isBuiltIn)}
                    placeholder="publication"
                    required
                  />
                </div>
                <div className="admin-input-group">
                  <label>Nhãn ngắn (Badge Label) *</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={singularLabel}
                    onChange={(e) => setSingularLabel(e.target.value)}
                    placeholder="Publication"
                    required
                  />
                </div>
                <div className="admin-input-group">
                  <label>Biểu tượng</label>
                  <select
                    className="admin-input"
                    value={icon}
                    onChange={(e) => setIcon(e.target.value as ShowcaseFolderIcon)}
                  >
                    {SHOWCASE_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="admin-input-group">
                <label>Mô tả</label>
                <input
                  type="text"
                  className="admin-input"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              {(!editing || !editing.isBuiltIn || editing.key === 'custom') && (
                <div style={{ background: 'var(--paper)', border: '1px solid var(--line)', padding: '14px', marginBottom: '18px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span className="mono" style={{ fontSize: '11px', color: 'var(--muted)' }}>
                      CÁC TRƯỜNG MẪU CHO LOẠI NỘI DUNG NÀY
                    </span>
                    <button type="button" onClick={addSchemaField} className="text-link mono" style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '11px' }}>
                      + Thêm trường
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {fieldsSchema.map((f, idx) => (
                      <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 110px 32px', gap: '8px' }}>
                        <input
                          type="text"
                          className="admin-input"
                          style={{ padding: '6px 10px', fontSize: '12px' }}
                          placeholder="Tên hiển thị"
                          value={f.label}
                          onChange={(e) => {
                            const next = [...fieldsSchema];
                            next[idx] = { ...next[idx], label: e.target.value };
                            setFieldsSchema(next);
                          }}
                        />
                        <input
                          type="text"
                          className="admin-input"
                          style={{ padding: '6px 10px', fontSize: '12px' }}
                          placeholder="Key"
                          value={f.key}
                          onChange={(e) => {
                            const next = [...fieldsSchema];
                            next[idx] = { ...next[idx], key: slugify(e.target.value).replace(/-/g, '_') };
                            setFieldsSchema(next);
                          }}
                        />
                        <select
                          className="admin-input"
                          style={{ padding: '6px 8px', fontSize: '12px' }}
                          value={f.inputType}
                          onChange={(e) => {
                            const next = [...fieldsSchema];
                            next[idx] = { ...next[idx], inputType: e.target.value as any };
                            setFieldsSchema(next);
                          }}
                        >
                          <option value="text">Text</option>
                          <option value="textarea">Textarea</option>
                          <option value="url">URL</option>
                          <option value="date">Date</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => setFieldsSchema(fieldsSchema.filter((_, i) => i !== idx))}
                          style={{ border: '1px solid var(--line)', background: 'var(--white)', cursor: 'pointer', color: 'var(--accent)' }}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px' }}>
                  <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
                  Kích hoạt sử dụng
                </label>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button type="button" className="admin-button admin-button-secondary" onClick={() => setIsModalOpen(false)}>
                    Hủy
                  </button>
                  <button type="submit" className="admin-button" disabled={saving}>
                    {saving ? 'Đang lưu...' : 'Lưu loại nội dung'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deletingId)}
        title="Xóa loại nội dung?"
        message="Các mục nội dung đã tạo trước đó vẫn được giữ nguyên trong cơ sở dữ liệu."
        confirmLabel="Xóa"
        onConfirm={async () => {
          if (deletingId) {
            await onDeleteContentType(deletingId);
            setDeletingId(null);
          }
        }}
        onCancel={() => setDeletingId(null)}
      />
    </div>
  );
};
