import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Tag, Project } from '../../types/portfolio';
import { slugify } from '../../utils/slugify';
import { ConfirmDialog } from './ConfirmDialog';

interface TagManagerProps {
  tags: Tag[];
  projects: Project[];
  onSaveTag: (tag: Omit<Tag, 'id'> & { id?: string }) => Promise<void>;
  onDeleteTag: (tagId: string) => Promise<void>;
}

export const TagManager: React.FC<TagManagerProps> = ({
  tags,
  projects,
  onSaveTag,
  onDeleteTag,
}) => {
  const [tagName, setTagName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [editName, setEditName] = useState('');
  const [editSlug, setEditSlug] = useState('');
  const [deletingTag, setDeletingTag] = useState<Tag | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getTagProjectCount = (tag: Tag) => {
    return projects.filter((p) => {
      const matchInTech = p.technologies?.some(
        (t) => slugify(t) === tag.slug || t.toLowerCase() === tag.name.toLowerCase()
      );
      const matchInTags = p.tags?.includes(tag.slug);
      return matchInTech || matchInTags;
    }).length;
  };

  const filteredTags = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return tags;
    return tags.filter(
      (t) => t.name.toLowerCase().includes(q) || t.slug.toLowerCase().includes(q)
    );
  }, [tags, searchQuery]);

  const handleAddTag = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = tagName.trim();
    if (!trimmed) return;

    const cleanSlug = slugify(trimmed);
    if (tags.some((t) => t.slug === cleanSlug)) {
      setError(`Thẻ #${trimmed} (${cleanSlug}) đã tồn tại.`);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSaveTag({
        name: trimmed,
        slug: cleanSlug,
      });
      setTagName('');
    } catch (err: any) {
      setError(err.message || 'Lỗi khi thêm thẻ.');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateTag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTag || !editName.trim()) return;

    setSaving(true);
    setError(null);
    try {
      await onSaveTag({
        id: editingTag.id,
        name: editName.trim(),
        slug: slugify(editSlug.trim() || editName),
      });
      setEditingTag(null);
    } catch (err: any) {
      setError(err.message || 'Lỗi khi cập nhật thẻ.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '20px' }}>
        <h2 style={{ fontSize: '26px', letterSpacing: '-0.04em', margin: 0 }}>
          Quản lý Thẻ (Tags)
        </h2>
        <p style={{ color: 'var(--muted)', fontSize: '13px', margin: '4px 0 0' }}>
          Thẻ đại diện cho công nghệ, linh kiện hoặc chủ đề (Arduino, ESP32, C++, Python, OpenCV...). Một dự án có thể gắn nhiều thẻ, tách biệt hoàn toàn với Danh mục chính.
        </p>
      </div>

      {/* Add Tag Inline Form */}
      <div className="admin-card">
        <div className="eyebrow mono" style={{ marginBottom: '12px' }}>
          THÊM THẺ MỚI
        </div>
        <form
          onSubmit={handleAddTag}
          style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}
        >
          <input
            type="text"
            className="admin-input"
            style={{ maxWidth: '340px' }}
            placeholder="VD: OpenCV, TinyML, FreeRTOS, Firebase..."
            value={tagName}
            onChange={(e) => {
              setTagName(e.target.value);
              setError(null);
            }}
            required
          />
          <button type="submit" className="admin-button" disabled={saving}>
            {saving ? 'Đang thêm...' : '+ Thêm thẻ'}
          </button>
        </form>
        {error && (
          <div style={{ color: 'var(--accent)', fontSize: '12px', marginTop: '10px' }}>
            {error}
          </div>
        )}
      </div>

      {/* Search Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '14px',
          flexWrap: 'wrap',
          gap: '10px',
        }}
      >
        <div style={{ position: 'relative', maxWidth: '300px', width: '100%' }}>
          <Search
            size={14}
            style={{
              position: 'absolute',
              left: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--muted)',
            }}
          />
          <input
            type="text"
            className="admin-input"
            placeholder="Tìm thẻ theo tên hoặc slug..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ padding: '8px 12px 8px 34px', background: 'var(--white)' }}
          />
        </div>
        <span className="mono" style={{ fontSize: '11px', color: 'var(--muted)' }}>
          HIỂN THỊ {filteredTags.length} / {tags.length} THẺ
        </span>
      </div>

      {/* Tags Table */}
      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th style={{ width: '44px' }}>#</th>
              <th>Tên Thẻ</th>
              <th>Slug</th>
              <th style={{ textAlign: 'center' }}>Số dự án sử dụng</th>
              <th style={{ textAlign: 'right' }}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filteredTags.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '36px', color: 'var(--muted)' }}>
                  {tags.length === 0
                    ? 'Chưa có thẻ nào được tạo.'
                    : 'Không tìm thấy thẻ nào khớp từ khóa.'}
                </td>
              </tr>
            ) : (
              filteredTags.map((t, idx) => {
                const count = getTagProjectCount(t);
                const isEditingThis = editingTag?.id === t.id;

                if (isEditingThis) {
                  return (
                    <tr key={t.id} style={{ background: '#f5f4ed' }}>
                      <td className="mono">{idx + 1}</td>
                      <td>
                        <input
                          type="text"
                          className="admin-input"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          style={{ padding: '6px 10px', fontSize: '13px' }}
                          required
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          className="admin-input"
                          value={editSlug}
                          onChange={(e) => setEditSlug(e.target.value)}
                          style={{ padding: '6px 10px', fontSize: '13px' }}
                          required
                        />
                      </td>
                      <td style={{ textAlign: 'center' }}>{count}</td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <button
                          type="button"
                          onClick={handleUpdateTag}
                          className="text-link mono"
                          style={{ background: 'none', border: 'none', cursor: 'pointer', marginRight: '10px' }}
                        >
                          Lưu
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingTag(null)}
                          className="mono"
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}
                        >
                          Hủy
                        </button>
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr key={t.id}>
                    <td className="mono" style={{ color: 'var(--muted)' }}>
                      {idx + 1}
                    </td>
                    <td>
                      <span className="mono" style={{ background: '#eae8e0', padding: '3px 8px', fontWeight: 600 }}>
                        #{t.name}
                      </span>
                    </td>
                    <td className="mono" style={{ fontSize: '12px', color: 'var(--muted)' }}>
                      {t.slug}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span className="mono" style={{ fontWeight: 600 }}>
                        {count}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTag(t);
                          setEditName(t.name);
                          setEditSlug(t.slug);
                        }}
                        className="text-link mono"
                        style={{ background: 'none', border: 'none', cursor: 'pointer', marginRight: '14px' }}
                      >
                        Sửa
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingTag(t)}
                        className="mono"
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--accent)' }}
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        isOpen={Boolean(deletingTag)}
        title={`Xác nhận xóa thẻ #${deletingTag?.name || ''}?`}
        message={
          deletingTag && getTagProjectCount(deletingTag) > 0
            ? `Hiện có ${getTagProjectCount(deletingTag)} dự án đang sử dụng thẻ này. Xóa thẻ khỏi danh sách quản lý sẽ không làm mất dữ liệu bài viết, nhưng thẻ sẽ không còn xuất hiện trong bộ lọc.`
            : 'Bạn có chắc chắn muốn xóa thẻ này?'
        }
        confirmLabel="Xác nhận xóa"
        onConfirm={async () => {
          if (deletingTag) {
            await onDeleteTag(deletingTag.id);
            setDeletingTag(null);
          }
        }}
        onCancel={() => setDeletingTag(null)}
      />
    </div>
  );
};
