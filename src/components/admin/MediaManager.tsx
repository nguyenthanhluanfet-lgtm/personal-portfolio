import React, { useState } from 'react';
import { MediaReference } from '../../types/portfolio';
import { parseMediaUrl, ParsedMediaResult } from '../../utils/mediaUrl';
import { sanitizeUrl, sanitizeEmbedUrl } from '../../utils/sanitizeUrl';

interface MediaManagerProps {
  mediaList: MediaReference[];
  onSaveMedia: (media: Omit<MediaReference, 'id'> & { id?: string }) => Promise<void>;
  onDeleteMedia: (id: string) => Promise<void>;
}

export const MediaManager: React.FC<MediaManagerProps> = ({
  mediaList,
  onSaveMedia,
  onDeleteMedia,
}) => {
  const [inputUrl, setInputUrl] = useState('');
  const [mediaTitle, setMediaTitle] = useState('');
  const [parsedResult, setParsedResult] = useState<ParsedMediaResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleTestUrl = () => {
    if (!inputUrl.trim()) return;
    const res = parseMediaUrl(inputUrl);
    setParsedResult(res);
    if (!mediaTitle && res.fileId) {
      setMediaTitle(`${res.providerName} - ${res.fileId.substring(0, 8)}`);
    } else if (!mediaTitle) {
      setMediaTitle(`${res.providerName} Asset`);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!parsedResult || !parsedResult.isValid) return;

    setSaving(true);
    try {
      await onSaveMedia({
        title: mediaTitle.trim() || 'Untitled Media',
        originalUrl: parsedResult.originalUrl,
        parsedUrl: parsedResult.directUrl,
        previewUrl: parsedResult.embedUrl || parsedResult.directUrl,
        type: parsedResult.type,
        fileId: parsedResult.fileId || '',
        createdAt: new Date().toISOString(),
      });
      setInputUrl('');
      setMediaTitle('');
      setParsedResult(null);
    } finally {
      setSaving(false);
    }
  };

  const handleCopyUrl = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '28px', letterSpacing: '-0.04em', margin: 0 }}>
          Trình Quản lý Phương tiện Tham chiếu (Media Manager)
        </h2>
        <p style={{ color: 'var(--muted)', fontSize: '13px', margin: '4px 0 0' }}>
          Quản lý và chuyển đổi linh hoạt URL ảnh công khai, link chia sẻ Google Drive, kho ảnh GitHub và video nhúng
        </p>
      </div>

      {/* URL Parser & Ingest Tool */}
      <div
        style={{
          background: 'var(--white)',
          border: '1px solid var(--line)',
          padding: '28px',
          marginBottom: '35px',
        }}
      >
        <div className="eyebrow mono" style={{ marginBottom: '14px' }}>
          PHÂN TÍCH & KIỂM TRA ĐƯỜNG DẪN MEDIA
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
          <div style={{ flex: 1 }}>
            <input
              type="url"
              className="admin-input"
              placeholder="Dán link Google Drive, GitHub blob, YouTube hoặc Direct Image URL..."
              value={inputUrl}
              onChange={(e) => {
                setInputUrl(e.target.value);
                setParsedResult(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleTestUrl();
                }
              }}
            />
          </div>
          <button
            type="button"
            className="admin-button admin-button-secondary"
            onClick={handleTestUrl}
            style={{ whiteSpace: 'nowrap' }}
          >
            Phân tích URL ↗
          </button>
        </div>

        {/* Parsed Result & Live Preview Card */}
        {parsedResult && (
          <div
            style={{
              marginTop: '20px',
              padding: '20px',
              background: '#f8f7f2',
              border: `1px solid ${parsedResult.isValid ? 'var(--line)' : 'var(--accent)'}`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div>
                <span className="mono" style={{ fontWeight: 600, color: parsedResult.isValid ? 'var(--green)' : 'var(--accent)' }}>
                  {parsedResult.isValid ? '✓ ĐỊNH DẠNG HỢP LỆ' : '✕ URL KHÔNG HỢP LỆ'}:
                </span>{' '}
                <span className="mono" style={{ background: '#eae8e0', padding: '2px 8px' }}>
                  {parsedResult.providerName} ({parsedResult.type.toUpperCase()})
                </span>
              </div>
              {parsedResult.fileId && (
                <span className="mono" style={{ fontSize: '11px', color: 'var(--muted)' }}>
                  FILE ID: {parsedResult.fileId}
                </span>
              )}
            </div>

            {parsedResult.warning && (
              <div
                style={{
                  background: '#fcf4ea',
                  border: '1px solid #e8c49e',
                  color: '#8b4513',
                  padding: '10px 14px',
                  fontSize: '12px',
                  marginBottom: '16px',
                  lineHeight: 1.5,
                }}
              >
                ⚠️ {parsedResult.warning}
              </div>
            )}

            {/* Visual Preview */}
            <div style={{ marginBottom: '16px' }}>
              <div className="mono" style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '6px' }}>
                XEM TRƯỚC (LIVE PREVIEW):
              </div>
              <div
                style={{
                  border: '1px solid var(--line)',
                  background: 'var(--white)',
                  minHeight: '180px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  maxHeight: '340px',
                }}
              >
                {parsedResult.type === 'video' ? (
                  <iframe
                    src={sanitizeEmbedUrl(parsedResult.embedUrl || parsedResult.directUrl)}
                    title="Video Preview"
                    style={{ width: '100%', height: '300px', border: 'none' }}
                    sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
                    allowFullScreen
                  />
                ) : parsedResult.type === 'document' ? (
                  <div style={{ textAlign: 'center', padding: '30px' }}>
                    <div style={{ fontSize: '36px', marginBottom: '8px' }}>📄</div>
                    <div style={{ fontWeight: 600 }}>Tài liệu PDF / Datasheet</div>
                    <a
                      href={sanitizeUrl(parsedResult.directUrl) || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link mono"
                      style={{ marginTop: '8px', display: 'inline-block' }}
                    >
                      Mở tài liệu trong tab mới ↗
                    </a>
                  </div>
                ) : (
                  <img
                    src={sanitizeUrl(parsedResult.directUrl)}
                    alt="Parsed Preview"
                    style={{ maxWidth: '100%', maxHeight: '320px', objectFit: 'contain' }}
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                )}
              </div>
            </div>

            {/* Save to library form */}
            {parsedResult.isValid && (
              <form onSubmit={handleSave} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="Đặt tiêu đề / tên gợi nhớ cho ảnh này..."
                  value={mediaTitle}
                  onChange={(e) => setMediaTitle(e.target.value)}
                  required
                />
                <button type="submit" className="admin-button" disabled={saving}>
                  {saving ? 'Đang lưu...' : '+ Lưu vào Thư viện Media'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>

      {/* Media Catalog Table */}
      <div>
        <div className="eyebrow mono" style={{ marginBottom: '14px' }}>
          DANH MỤC MEDIA ĐÃ LƯU ({mediaList.length})
        </div>

        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th style={{ width: '80px' }}>Preview</th>
                <th>Tiêu đề</th>
                <th>Nguồn</th>
                <th>Direct URL (Sử dụng trong Content / Cover)</th>
                <th style={{ textAlign: 'right' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {mediaList.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '40px', color: 'var(--muted)' }}>
                    Chưa có media reference nào được lưu. Bạn có thể dán link Google Drive, GitHub hoặc ảnh công khai ở trên để kiểm tra và lưu vào danh mục.
                  </td>
                </tr>
              ) : (
                mediaList.map((m) => {
                  const isCopied = copiedId === m.id;
                  return (
                    <tr key={m.id}>
                      <td>
                        <div
                          style={{
                            width: '64px',
                            height: '50px',
                            background: '#eae8e0',
                            border: '1px solid var(--line)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            overflow: 'hidden',
                          }}
                        >
                          {m.type === 'video' ? (
                            <span className="mono" style={{ fontSize: '10px' }}>VID ▶</span>
                          ) : m.type === 'document' ? (
                            <span className="mono" style={{ fontSize: '10px' }}>PDF 📄</span>
                          ) : (
                            <img
                              src={sanitizeUrl(m.parsedUrl)}
                              alt={m.title}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              onError={(e) => {
                                (e.target as HTMLElement).style.display = 'none';
                              }}
                            />
                          )}
                        </div>
                      </td>
                      <td style={{ fontWeight: 600 }}>{m.title}</td>
                      <td>
                        <span className="mono" style={{ fontSize: '10px', background: '#eae8e0', padding: '2px 6px' }}>
                          {m.type.toUpperCase()}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', maxWidth: '400px' }}>
                          <span
                            className="mono"
                            style={{
                              fontSize: '11px',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              color: '#555850',
                            }}
                          >
                            {m.parsedUrl}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyUrl(m.parsedUrl, m.id)}
                            className="mono admin-badge"
                            style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}
                          >
                            {isCopied ? '✓ ĐÃ CHÉP' : 'COPY'}
                          </button>
                        </div>
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <a
                          href={sanitizeUrl(m.originalUrl) || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-link mono"
                          style={{ marginRight: '14px', fontSize: '12px' }}
                        >
                          Mở gốc ↗
                        </a>
                        <button
                          type="button"
                          onClick={() => onDeleteMedia(m.id)}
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
      </div>
    </div>
  );
};
