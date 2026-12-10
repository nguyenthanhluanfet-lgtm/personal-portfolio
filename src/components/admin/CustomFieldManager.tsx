import React, { useState } from 'react';
import { CustomFieldDef, CustomFieldType } from '../../types/portfolio';
import { slugify } from '../../utils/slugify';

interface CustomFieldManagerProps {
  fields: CustomFieldDef[];
  onSaveField: (f: Omit<CustomFieldDef, 'id'> & { id?: string }) => Promise<void>;
  onDeleteField: (id: string) => Promise<void>;
}

export const CustomFieldManager: React.FC<CustomFieldManagerProps> = ({
  fields,
  onSaveField,
  onDeleteField,
}) => {
  const [editingField, setEditingField] = useState<CustomFieldDef | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [label, setLabel] = useState('');
  const [key, setKey] = useState('');
  const [keyManual, setKeyManual] = useState(false);
  const [type, setType] = useState<CustomFieldType>('text');
  const [defaultValue, setDefaultValue] = useState('');
  const [optionsText, setOptionsText] = useState('');
  const [required, setRequired] = useState(false);
  const [displayOnPublic, setDisplayOnPublic] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreateModal = () => {
    setEditingField(null);
    setLabel('');
    setKey('');
    setKeyManual(false);
    setType('text');
    setDefaultValue('');
    setOptionsText('');
    setRequired(false);
    setDisplayOnPublic(true);
    setError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (f: CustomFieldDef) => {
    setEditingField(f);
    setLabel(f.label);
    setKey(f.key);
    setKeyManual(true);
    setType(f.type);
    setDefaultValue(f.defaultValue || '');
    setOptionsText(f.options ? f.options.join('\n') : '');
    setRequired(f.required);
    setDisplayOnPublic(f.displayOnPublic !== false);
    setError(null);
    setIsModalOpen(true);
  };

  const handleLabelChange = (val: string) => {
    setLabel(val);
    if (!keyManual) {
      // CamelCase or snake_case key
      setKey(slugify(val).replace(/-/g, '_'));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) {
      setError('Vui lòng nhập tên nhãn hiển thị.');
      return;
    }
    if (!key.trim()) {
      setError('Vui lòng nhập mã trường (Key).');
      return;
    }

    setSaving(true);
    setError(null);
    const options = optionsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      await onSaveField({
        id: editingField?.id,
        label: label.trim(),
        key: key.trim(),
        type,
        defaultValue: defaultValue.trim(),
        options: options.length > 0 ? options : undefined,
        required,
        displayOnPublic,
        displayOrder: editingField?.displayOrder || fields.length + 1,
      });
      setIsModalOpen(false);
    } catch (err: any) {
      setError(err.message || 'Lỗi khi lưu trường tùy chỉnh.');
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
            Quản lý Trường Thông tin Tùy chỉnh (Custom Fields)
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: '13px', margin: '4px 0 0' }}>
            Tự định nghĩa các thông số bổ sung cho dự án (Microcontroller, Giao thức, Độ khó, v.v.) không cần sửa code
          </p>
        </div>
        <button onClick={openCreateModal} className="admin-button">
          + Thêm trường tùy chỉnh
        </button>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Tên nhãn (Label)</th>
              <th>Mã Field Key</th>
              <th>Kiểu dữ liệu</th>
              <th>Giá trị mặc định</th>
              <th>Bắt buộc</th>
              <th>Hiện công khai</th>
              <th style={{ textAlign: 'right' }}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {fields.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '30px', color: 'var(--muted)' }}>
                  Chưa có trường tùy chỉnh nào.
                </td>
              </tr>
            ) : (
              fields.map((f) => (
                <tr key={f.id}>
                  <td style={{ fontWeight: 600 }}>{f.label}</td>
                  <td className="mono" style={{ fontSize: '12px', color: 'var(--accent)' }}>
                    {f.key}
                  </td>
                  <td>
                    <span className="mono" style={{ background: '#eae8e0', padding: '2px 6px', fontSize: '10px' }}>
                      {f.type.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ color: 'var(--muted)', fontSize: '12px' }}>
                    {f.defaultValue ? String(f.defaultValue) : '—'}
                  </td>
                  <td className="mono" style={{ fontSize: '11px' }}>
                    {f.required ? '✓ Bắt buộc' : 'Tùy chọn'}
                  </td>
                  <td>
                    <span className={`admin-badge ${f.displayOnPublic ? 'published' : 'draft'}`}>
                      {f.displayOnPublic ? 'HIỂN THỊ' : 'ẨN'}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <button
                      onClick={() => openEditModal(f)}
                      className="text-link mono"
                      style={{ background: 'none', border: 'none', cursor: 'pointer', marginRight: '14px' }}
                    >
                      Sửa
                    </button>
                    <button
                      onClick={() => onDeleteField(f.id)}
                      className="mono"
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--accent)' }}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="admin-modal-backdrop" onClick={() => setIsModalOpen(false)}>
          <div
            className="admin-modal-card"
            style={{ maxWidth: '500px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="eyebrow mono" style={{ marginBottom: '8px' }}>
              {editingField ? 'CHỈNH SỬA TRƯỜNG DỮ LIỆU' : 'TẠO TRƯỜNG TÙY CHỈNH'}
            </div>
            <h3 style={{ fontSize: '20px', margin: '0 0 18px' }}>
              {editingField ? editingField.label : 'Trường mới'}
            </h3>

            {error && (
              <div style={{ background: '#f8e9e4', color: '#8b2b13', padding: '10px', fontSize: '12px', marginBottom: '16px' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSave}>
              <div className="admin-input-group">
                <label>Tên nhãn hiển thị (Label) *</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="VD: Vi điều khiển chính, Độ phức tạp..."
                  value={label}
                  onChange={(e) => handleLabelChange(e.target.value)}
                  required
                />
              </div>

              <div className="admin-input-group">
                <label>Mã trường (Field Key - viết liền không dấu) *</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="microcontroller, difficulty"
                  value={key}
                  onChange={(e) => {
                    setKeyManual(true);
                    setKey(e.target.value);
                  }}
                  required
                />
              </div>

              <div className="admin-input-group">
                <label>Kiểu dữ liệu (Field Type)</label>
                <select
                  className="admin-input"
                  value={type}
                  onChange={(e) => setType(e.target.value as CustomFieldType)}
                >
                  <option value="text">Văn bản ngắn (Text)</option>
                  <option value="textarea">Văn bản dài (Textarea)</option>
                  <option value="number">Số (Number)</option>
                  <option value="url">Đường dẫn URL</option>
                  <option value="date">Ngày tháng (Date)</option>
                  <option value="boolean">Đúng / Sai (Boolean)</option>
                  <option value="select">Chọn 1 tùy chọn (Select)</option>
                  <option value="multi-select">Chọn nhiều tùy chọn (Multi-select)</option>
                </select>
              </div>

              {(type === 'select' || type === 'multi-select') && (
                <div className="admin-input-group">
                  <label>Các lựa chọn (Mỗi dòng một tùy chọn)</label>
                  <textarea
                    className="admin-input admin-textarea"
                    placeholder="Lựa chọn 1&#10;Lựa chọn 2&#10;Lựa chọn 3"
                    value={optionsText}
                    onChange={(e) => setOptionsText(e.target.value)}
                    style={{ minHeight: '80px' }}
                  />
                </div>
              )}

              <div className="admin-input-group">
                <label>Giá trị mặc định</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="Để trống nếu không có..."
                  value={defaultValue}
                  onChange={(e) => setDefaultValue(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '20px', margin: '20px 0' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px' }}>
                  <input
                    type="checkbox"
                    checked={required}
                    onChange={(e) => setRequired(e.target.checked)}
                  />
                  Bắt buộc nhập
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px' }}>
                  <input
                    type="checkbox"
                    checked={displayOnPublic}
                    onChange={(e) => setDisplayOnPublic(e.target.checked)}
                  />
                  Hiển thị trên trang chi tiết
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  className="admin-button admin-button-secondary"
                  onClick={() => setIsModalOpen(false)}
                >
                  Hủy
                </button>
                <button type="submit" className="admin-button" disabled={saving}>
                  {saving ? 'Đang lưu...' : 'Lưu trường'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
