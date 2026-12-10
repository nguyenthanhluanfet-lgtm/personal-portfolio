import React, { useState } from 'react';
import {
  ContentBlock,
  HeadingBlock,
  RichTextBlock,
  MarkdownBlock,
  SingleImageBlock,
  ImageGalleryBlock,
  TwoColumnBlock,
  ImageTextBlock,
  VideoBlock,
  CodeBlock,
  TechnicalSpecsBlock,
  DataTableBlock,
  TimelineBlock,
  QuoteBlock,
  CalloutBlock,
  DocumentBlock,
  ExternalLinksBlock,
} from '../../types/portfolio';
import { ContentBlockRenderer } from '../public/ContentBlockRenderer';
import { parseMediaUrl } from '../../utils/mediaUrl';
import { sanitizeEmbedUrl, sanitizeUrl } from '../../utils/sanitizeUrl';

interface ContentBlockBuilderProps {
  blocks: ContentBlock[];
  onChange: (blocks: ContentBlock[]) => void;
}

export const ContentBlockBuilder: React.FC<ContentBlockBuilderProps> = ({
  blocks,
  onChange,
}) => {
  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');
  const [showAddMenu, setShowAddMenu] = useState(false);

  const generateId = () => `blk-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

  // Move Up
  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const updated = [...blocks];
    const temp = updated[index - 1];
    updated[index - 1] = updated[index];
    updated[index] = temp;
    onChange(updated);
  };

  // Move Down
  const handleMoveDown = (index: number) => {
    if (index === blocks.length - 1) return;
    const updated = [...blocks];
    const temp = updated[index + 1];
    updated[index + 1] = updated[index];
    updated[index] = temp;
    onChange(updated);
  };

  // Duplicate Block
  const handleDuplicate = (index: number) => {
    const original = blocks[index];
    const copy = JSON.parse(JSON.stringify(original));
    copy.id = generateId();
    const updated = [...blocks];
    updated.splice(index + 1, 0, copy);
    onChange(updated);
  };

  // Delete Block
  const handleDelete = (index: number) => {
    const updated = blocks.filter((_, i) => i !== index);
    onChange(updated);
  };

  // Update specific block
  const handleUpdateBlock = (index: number, updatedBlock: ContentBlock) => {
    const updated = [...blocks];
    updated[index] = updatedBlock;
    onChange(updated);
  };

  // Add New Block by Type
  const handleAddBlock = (type: string) => {
    let newBlock: ContentBlock;

    switch (type) {
      case 'heading':
        newBlock = { id: generateId(), type: 'heading', level: 'h2', text: 'Tiêu đề mục mới' };
        break;
      case 'rich-text':
        newBlock = { id: generateId(), type: 'rich-text', text: 'Đoạn văn bản mô tả kỹ thuật...' };
        break;
      case 'markdown':
        newBlock = { id: generateId(), type: 'markdown', content: '### Đề mục\n- Điểm quan trọng 1\n- Điểm quan trọng 2' };
        break;
      case 'image':
        newBlock = { id: generateId(), type: 'image', url: '', caption: '', alignment: 'center', width: 'large' };
        break;
      case 'gallery':
        newBlock = { id: generateId(), type: 'gallery', images: [{ url: '', caption: '' }, { url: '', caption: '' }], layout: 'grid', columns: 3 };
        break;
      case 'two-column':
        newBlock = { id: generateId(), type: 'two-column', leftTitle: 'Vấn đề', leftContent: 'Nội dung cột trái...', rightTitle: 'Giải pháp', rightContent: 'Nội dung cột phải...' };
        break;
      case 'image-text':
        newBlock = { id: generateId(), type: 'image-text', imageUrl: '', imagePosition: 'left', title: 'Mô hình hệ thống', text: 'Mô tả cấu trúc sơ đồ...' };
        break;
      case 'video':
        newBlock = { id: generateId(), type: 'video', url: '', provider: 'youtube', caption: 'Video demo vận hành' };
        break;
      case 'code':
        newBlock = { id: generateId(), type: 'code', language: 'cpp', code: '// Arduino C++ Code\nvoid setup() {\n  Serial.begin(115200);\n}', caption: 'Mã nguồn vi điều khiển', enableCopy: true };
        break;
      case 'specs':
        newBlock = { id: generateId(), type: 'specs', title: 'Thông số kỹ thuật phần cứng', items: [{ label: 'Vi điều khiển', value: 'ESP32 NodeMCU' }, { label: 'Điện áp hoạt động', value: '5V DC' }, { label: 'Cảm biến', value: 'DHT11' }] };
        break;
      case 'table':
        newBlock = { id: generateId(), type: 'table', title: 'Bảng dữ liệu đo đạc', headers: ['Thời gian', 'Nhiệt độ (°C)', 'Trạng thái Relay'], rows: [['00:00', '28.5', 'OFF'], ['00:15', '30.2', 'ON']] };
        break;
      case 'timeline':
        newBlock = { id: generateId(), type: 'timeline', title: 'Các giai đoạn thực hiện', steps: [{ stepNumber: '01', title: 'Nghiên cứu & Sơ đồ nguyên lý', description: 'Tính toán linh kiện và đấu dây trên breadboard.' }, { stepNumber: '02', title: 'Lập trình Firmware', description: 'Viết code đọc cảm biến và thuật toán điều khiển.' }, { stepNumber: '03', title: 'Thử nghiệm & Đánh giá', description: 'Kiểm thử độ trễ và sai số nhiệt độ.' }] };
        break;
      case 'quote':
        newBlock = { id: generateId(), type: 'quote', quote: 'Học bằng cách tạo ra và chia sẻ kiến thức.', author: 'Nguyễn Thành Luân', source: 'FET' };
        break;
      case 'callout':
        newBlock = { id: generateId(), type: 'callout', calloutType: 'tip', title: 'Lưu ý khi đấu nối dây', text: 'Cần sử dụng nguồn ngoài 5V riêng biệt cho relay để tránh sụt áp gây reset ESP32.' };
        break;
      case 'document':
        newBlock = { id: generateId(), type: 'document', title: 'Datasheet vi điều khiển & Sơ đồ mạch', description: 'Tài liệu hướng dẫn chi tiết file PDF', fileUrl: '', fileType: 'PDF' };
        break;
      case 'links':
        newBlock = { id: generateId(), type: 'links', title: 'Tài liệu & Mã nguồn tham khảo', links: [{ label: 'GitHub Repository', url: 'https://github.com', isPrimary: true, isExternal: true }] };
        break;
      default:
        newBlock = { id: generateId(), type: 'markdown', content: '' };
    }

    onChange([...blocks, newBlock]);
    setShowAddMenu(false);
  };

  return (
    <div className="content-block-builder">
      {/* Top Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            className="admin-badge"
            onClick={() => setActiveTab('editor')}
            style={{
              cursor: 'pointer',
              background: activeTab === 'editor' ? 'var(--ink)' : 'transparent',
              color: activeTab === 'editor' ? 'var(--white)' : 'var(--muted)',
              padding: '6px 14px',
            }}
          >
            DANH SÁCH KHỐI NỘI DUNG ({blocks.length})
          </button>
          <button
            type="button"
            className="admin-badge"
            onClick={() => setActiveTab('preview')}
            style={{
              cursor: 'pointer',
              background: activeTab === 'preview' ? 'var(--ink)' : 'transparent',
              color: activeTab === 'preview' ? 'var(--white)' : 'var(--muted)',
              padding: '6px 14px',
            }}
          >
            XEM TRƯỚC BÀI VIẾT (LIVE PREVIEW)
          </button>
        </div>

        <button
          type="button"
          className="admin-button"
          onClick={() => setShowAddMenu(!showAddMenu)}
          style={{ background: 'var(--accent)', borderColor: 'var(--accent)', padding: '8px 16px', fontSize: '12px' }}
        >
          {showAddMenu ? 'Đóng menu ▲' : '+ Thêm Khối Nội Dung (17 loại) ▼'}
        </button>
      </div>

      {/* Add Block Menu Popover */}
      {showAddMenu && (
        <div
          style={{
            background: 'var(--white)',
            border: '2px solid var(--accent)',
            padding: '20px',
            marginBottom: '25px',
            boxShadow: '6px 6px 0 rgba(32, 34, 31, .08)',
          }}
        >
          <div className="mono" style={{ color: 'var(--accent)', fontWeight: 600, marginBottom: '12px' }}>
            CHỌN LOẠI KHỐI CẦN THÊM:
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
              gap: '10px',
            }}
          >
            {[
              { type: 'heading', label: '1. Tiêu đề H2/H3' },
              { type: 'rich-text', label: '2. Đoạn văn Rich Text' },
              { type: 'markdown', label: '3. Soạn thảo Markdown' },
              { type: 'image', label: '4. Ảnh đơn (Drive/URL)' },
              { type: 'gallery', label: '5. Bộ sưu tập ảnh' },
              { type: 'two-column', label: '6. Bố cục 2 Cột' },
              { type: 'image-text', label: '7. Ảnh + Chữ song song' },
              { type: 'video', label: '8. Video (YouTube/Drive)' },
              { type: 'code', label: '9. Khối Code & Copy' },
              { type: 'specs', label: '10. Bảng thông số kỹ thuật' },
              { type: 'table', label: '11. Bảng dữ liệu (Table)' },
              { type: 'timeline', label: '12. Tiến trình từng bước' },
              { type: 'quote', label: '13. Trích dẫn / Note' },
              { type: 'callout', label: '14. Hộp cảnh báo / Mẹo' },
              { type: 'document', label: '15. Tài liệu đính kèm (PDF)' },
              { type: 'links', label: '16. Nút liên kết ngoài' },
            ].map((item) => (
              <button
                key={item.type}
                type="button"
                className="admin-button admin-button-secondary"
                style={{ textAlign: 'left', fontSize: '11px', padding: '10px 12px' }}
                onClick={() => handleAddBlock(item.type)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Preview Tab */}
      {activeTab === 'preview' && (
        <div
          style={{
            background: 'var(--paper)',
            border: '1px solid var(--line)',
            padding: '35px',
            minHeight: '300px',
          }}
        >
          <div className="eyebrow mono" style={{ marginBottom: '20px' }}>
            BẢN XEM TRƯỚC GIAO DIỆN EDITORIAL CÔNG KHAI
          </div>
          <ContentBlockRenderer blocks={blocks} />
        </div>
      )}

      {/* Editor Tab (List of draggable/reorderable blocks) */}
      {activeTab === 'editor' && (
        <div>
          {blocks.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '50px 20px',
                border: '2px dashed var(--line)',
                background: 'var(--white)',
                color: 'var(--muted)',
              }}
            >
              <div style={{ fontSize: '30px', marginBottom: '10px' }}>🧱</div>
              <div style={{ fontWeight: 600, fontSize: '15px' }}>Chưa có khối nội dung nào</div>
              <p style={{ fontSize: '13px', margin: '6px 0 16px' }}>
                Nhấn nút "+ Thêm Khối Nội Dung" ở trên để xây dựng bài viết kỹ thuật linh hoạt.
              </p>
              <button
                type="button"
                className="admin-button admin-button-secondary"
                onClick={() => setShowAddMenu(true)}
              >
                + Bắt đầu thêm khối đầu tiên
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {blocks.map((block, index) => (
                <div
                  key={block.id}
                  style={{
                    background: 'var(--white)',
                    border: '1px solid var(--line)',
                    padding: '20px 22px',
                    boxShadow: '4px 4px 0 rgba(32, 34, 31, .04)',
                  }}
                >
                  {/* Block Header with Reorder Actions */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingBottom: '14px',
                      marginBottom: '16px',
                      borderBottom: '1px solid var(--line)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span
                        className="mono"
                        style={{
                          background: 'var(--ink)',
                          color: 'var(--white)',
                          padding: '2px 7px',
                          fontSize: '10px',
                        }}
                      >
                        #{index + 1}
                      </span>
                      <span className="mono" style={{ fontWeight: 600, fontSize: '11px', color: 'var(--accent)' }}>
                        {block.type.toUpperCase()} BLOCK
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        type="button"
                        onClick={() => handleMoveUp(index)}
                        disabled={index === 0}
                        className="admin-badge"
                        style={{ cursor: index === 0 ? 'not-allowed' : 'pointer' }}
                        title="Di chuyển lên"
                      >
                        ▲ LÊN
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveDown(index)}
                        disabled={index === blocks.length - 1}
                        className="admin-badge"
                        style={{ cursor: index === blocks.length - 1 ? 'not-allowed' : 'pointer' }}
                        title="Di chuyển xuống"
                      >
                        ▼ XUỐNG
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicate(index)}
                        className="admin-badge"
                        style={{ cursor: 'pointer' }}
                        title="Nhân bản khối này"
                      >
                        📋 NHÂN BẢN
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(index)}
                        className="admin-badge"
                        style={{ cursor: 'pointer', color: 'var(--accent)', borderColor: 'var(--accent)' }}
                        title="Xóa khối"
                      >
                        ✕ XÓA
                      </button>
                    </div>
                  </div>

                  {/* Block Inline Editor */}
                  <BlockEditor
                    block={block}
                    onChange={(updated) => handleUpdateBlock(index, updated)}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// INLINE FORM EDITORS FOR INDIVIDUAL BLOCKS
// ============================================================================
const BlockEditor: React.FC<{
  block: ContentBlock;
  onChange: (b: ContentBlock) => void;
}> = ({ block, onChange }) => {
  switch (block.type) {
    case 'heading': {
      const b = block as HeadingBlock;
      return (
        <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
          <select
            className="admin-input"
            style={{ width: '90px' }}
            value={b.level}
            onChange={(e) => onChange({ ...b, level: e.target.value as 'h2' | 'h3' })}
          >
            <option value="h2">H2</option>
            <option value="h3">H3</option>
          </select>
          <input
            type="text"
            className="admin-input"
            placeholder="Nội dung tiêu đề..."
            value={b.text}
            onChange={(e) => onChange({ ...b, text: e.target.value })}
            style={{ flex: 1, fontWeight: 600 }}
          />
        </div>
      );
    }

    case 'rich-text': {
      const b = block as RichTextBlock;
      return (
        <textarea
          className="admin-input admin-textarea"
          placeholder="Nhập nội dung văn bản..."
          value={b.text}
          onChange={(e) => onChange({ ...b, text: e.target.value })}
          style={{ minHeight: '90px' }}
        />
      );
    }

    case 'markdown': {
      const b = block as MarkdownBlock;
      return (
        <textarea
          className="admin-input admin-textarea"
          placeholder="Soạn thảo cú pháp Markdown..."
          value={b.content}
          onChange={(e) => onChange({ ...b, content: e.target.value })}
          style={{ minHeight: '120px', fontFamily: 'var(--mono)', fontSize: '13px' }}
        />
      );
    }

    case 'image': {
      const b = block as SingleImageBlock;
      const handleUrlChange = (val: string) => {
        const parsed = parseMediaUrl(val);
        onChange({
          ...b,
          url: parsed.directUrl,
          originalUrl: val,
          isGoogleDrive: parsed.type === 'google-drive',
        });
      };

      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div className="admin-input-group" style={{ marginBottom: 0 }}>
            <label>URL Ảnh (Hỗ trợ link Google Drive, GitHub blob hoặc Direct URL):</label>
            <input
              type="url"
              className="admin-input"
              placeholder="https://drive.google.com/file/d/... hoặc https://..."
              value={b.originalUrl || b.url}
              onChange={(e) => handleUrlChange(e.target.value)}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <input
              type="text"
              className="admin-input"
              placeholder="Chú thích ảnh (Caption)..."
              value={b.caption || ''}
              onChange={(e) => onChange({ ...b, caption: e.target.value })}
            />
            <input
              type="text"
              className="admin-input"
              placeholder="Văn bản thay thế (Alt text)..."
              value={b.alt || ''}
              onChange={(e) => onChange({ ...b, alt: e.target.value })}
            />
          </div>

          {b.url && (
            <div style={{ marginTop: '4px', border: '1px solid var(--line)', background: 'var(--paper)', maxHeight: '180px', minHeight: '64px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
              {sanitizeUrl(b.url) ? (
                <img src={sanitizeUrl(b.url)} alt="Preview" style={{ maxHeight: '170px', objectFit: 'contain' }} />
              ) : (
                <span className="mono" style={{ fontSize: '11px', color: 'var(--accent)', padding: '12px' }}>
                  URL ảnh không hợp lệ hoặc không an toàn (chỉ hỗ trợ http/https hoặc đường dẫn nội bộ).
                </span>
              )}
            </div>
          )}
        </div>
      );
    }

    case 'gallery': {
      const b = block as ImageGalleryBlock;
      const handleImageChange = (idx: number, url: string, caption?: string) => {
        const parsed = parseMediaUrl(url);
        const copy = [...b.images];
        copy[idx] = {
          url: parsed.directUrl,
          originalUrl: url,
          caption: caption !== undefined ? caption : copy[idx]?.caption,
        };
        onChange({ ...b, images: copy });
      };

      const handleAddImage = () => {
        onChange({ ...b, images: [...b.images, { url: '', caption: '' }] });
      };

      const handleRemoveImage = (idx: number) => {
        onChange({ ...b, images: b.images.filter((_, i) => i !== idx) });
      };

      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label className="mono" style={{ fontSize: '11px', color: 'var(--muted)' }}>
              DANH SÁCH ẢNH GALLERY ({b.images.length})
            </label>
            <button
              type="button"
              className="admin-badge"
              onClick={handleAddImage}
              style={{ cursor: 'pointer' }}
            >
              + Thêm ảnh vào bộ sưu tập
            </button>
          </div>

          {b.images.map((img, i) => (
            <div key={i} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span className="mono" style={{ fontSize: '11px', color: 'var(--muted)', width: '24px' }}>
                {i + 1}.
              </span>
              <input
                type="url"
                className="admin-input"
                placeholder="URL ảnh (Drive / Web)..."
                value={img.originalUrl || img.url}
                onChange={(e) => handleImageChange(i, e.target.value)}
                style={{ flex: 2 }}
              />
              <input
                type="text"
                className="admin-input"
                placeholder="Chú thích..."
                value={img.caption || ''}
                onChange={(e) => handleImageChange(i, img.originalUrl || img.url, e.target.value)}
                style={{ flex: 1 }}
              />
              <button
                type="button"
                onClick={() => handleRemoveImage(i)}
                style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      );
    }

    case 'two-column': {
      const b = block as TwoColumnBlock;
      return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div>
            <input
              type="text"
              className="admin-input"
              placeholder="Tiêu đề cột trái..."
              value={b.leftTitle || ''}
              onChange={(e) => onChange({ ...b, leftTitle: e.target.value })}
              style={{ marginBottom: '8px', fontWeight: 600 }}
            />
            <textarea
              className="admin-input admin-textarea"
              placeholder="Nội dung cột trái (hỗ trợ Markdown)..."
              value={b.leftContent}
              onChange={(e) => onChange({ ...b, leftContent: e.target.value })}
              style={{ minHeight: '120px' }}
            />
          </div>
          <div>
            <input
              type="text"
              className="admin-input"
              placeholder="Tiêu đề cột phải..."
              value={b.rightTitle || ''}
              onChange={(e) => onChange({ ...b, rightTitle: e.target.value })}
              style={{ marginBottom: '8px', fontWeight: 600 }}
            />
            <textarea
              className="admin-input admin-textarea"
              placeholder="Nội dung cột phải (hỗ trợ Markdown)..."
              value={b.rightContent}
              onChange={(e) => onChange({ ...b, rightContent: e.target.value })}
              style={{ minHeight: '120px' }}
            />
          </div>
        </div>
      );
    }

    case 'video': {
      const b = block as VideoBlock;
      const handleVideoUrl = (val: string) => {
        const parsed = parseMediaUrl(val);
        onChange({
          ...b,
          url: parsed.embedUrl || parsed.directUrl,
          originalUrl: val,
          provider: parsed.type === 'video' ? 'youtube' : 'custom',
        });
      };

      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <input
            type="url"
            className="admin-input"
            placeholder="Dán link YouTube (https://youtube.com/watch?v=...) hoặc Vimeo, Drive..."
            value={b.originalUrl || b.url}
            onChange={(e) => handleVideoUrl(e.target.value)}
          />
          <input
            type="text"
            className="admin-input"
            placeholder="Mô tả / chú thích video..."
            value={b.caption || ''}
            onChange={(e) => onChange({ ...b, caption: e.target.value })}
          />
          {b.url && (
            <div style={{ marginTop: '8px', border: '1px solid var(--line)' }}>
              {sanitizeEmbedUrl(b.url) ? (
                <iframe
                  src={sanitizeEmbedUrl(b.url)}
                  title="Preview"
                  style={{ width: '100%', height: '200px', border: 'none' }}
                  sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
                  allowFullScreen
                />
              ) : (
                <div className="mono" style={{ fontSize: '11px', color: 'var(--accent)', padding: '16px', background: 'var(--paper)' }}>
                  URL video không hợp lệ hoặc không được hỗ trợ nhúng an toàn.
                </div>
              )}
            </div>
          )}
        </div>
      );
    }

    case 'code': {
      const b = block as CodeBlock;
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', gap: '12px' }}>
            <input
              type="text"
              className="admin-input"
              placeholder="Ngôn ngữ (cpp, python, javascript, html, v.v.)..."
              value={b.language}
              onChange={(e) => onChange({ ...b, language: e.target.value })}
              style={{ width: '180px' }}
            />
            <input
              type="text"
              className="admin-input"
              placeholder="Tiêu đề / Caption file code..."
              value={b.caption || ''}
              onChange={(e) => onChange({ ...b, caption: e.target.value })}
              style={{ flex: 1 }}
            />
          </div>
          <textarea
            className="admin-input admin-textarea"
            placeholder="Dán mã nguồn vào đây..."
            value={b.code}
            onChange={(e) => onChange({ ...b, code: e.target.value })}
            style={{
              minHeight: '140px',
              fontFamily: 'var(--mono)',
              fontSize: '12px',
              background: '#20221f',
              color: '#fbfaf7',
            }}
          />
        </div>
      );
    }

    case 'specs': {
      const b = block as TechnicalSpecsBlock;
      const handleItemChange = (idx: number, label: string, value: string) => {
        const copy = [...b.items];
        copy[idx] = { label, value };
        onChange({ ...b, items: copy });
      };

      const handleAddItem = () => {
        onChange({ ...b, items: [...b.items, { label: '', value: '' }] });
      };

      const handleRemoveItem = (idx: number) => {
        onChange({ ...b, items: b.items.filter((_, i) => i !== idx) });
      };

      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <input
            type="text"
            className="admin-input"
            placeholder="Tiêu đề bảng thông số (vd: Thông số kỹ thuật)..."
            value={b.title || ''}
            onChange={(e) => onChange({ ...b, title: e.target.value })}
            style={{ fontWeight: 600 }}
          />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {b.items.map((it, i) => (
              <div key={i} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="Nhãn (Label)..."
                  value={it.label}
                  onChange={(e) => handleItemChange(i, e.target.value, it.value)}
                  style={{ flex: 1, fontFamily: 'var(--mono)', fontSize: '12px' }}
                />
                <input
                  type="text"
                  className="admin-input"
                  placeholder="Giá trị (Value)..."
                  value={it.value}
                  onChange={(e) => handleItemChange(i, it.label, e.target.value)}
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  onClick={() => handleRemoveItem(i)}
                  style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer' }}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="admin-badge"
            onClick={handleAddItem}
            style={{ alignSelf: 'flex-start', cursor: 'pointer', marginTop: '6px' }}
          >
            + Thêm dòng thông số
          </button>
        </div>
      );
    }

    case 'timeline': {
      const b = block as TimelineBlock;
      const handleStepChange = (idx: number, field: string, val: string) => {
        const copy = [...b.steps];
        copy[idx] = { ...copy[idx], [field]: val };
        onChange({ ...b, steps: copy });
      };

      const handleAddStep = () => {
        onChange({
          ...b,
          steps: [
            ...b.steps,
            {
              stepNumber: String(b.steps.length + 1).padStart(2, '0'),
              title: '',
              description: '',
            },
          ],
        });
      };

      const handleRemoveStep = (idx: number) => {
        onChange({ ...b, steps: b.steps.filter((_, i) => i !== idx) });
      };

      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <input
            type="text"
            className="admin-input"
            placeholder="Tiêu đề quy trình (vd: Quá trình triển khai)..."
            value={b.title || ''}
            onChange={(e) => onChange({ ...b, title: e.target.value })}
            style={{ fontWeight: 600 }}
          />

          {b.steps.map((st, i) => (
            <div
              key={i}
              style={{
                background: '#f9f8f4',
                border: '1px solid var(--line)',
                padding: '12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="01"
                  value={st.stepNumber || ''}
                  onChange={(e) => handleStepChange(i, 'stepNumber', e.target.value)}
                  style={{ width: '60px', fontFamily: 'var(--mono)', textAlign: 'center' }}
                />
                <input
                  type="text"
                  className="admin-input"
                  placeholder="Tên bước thực hiện..."
                  value={st.title}
                  onChange={(e) => handleStepChange(i, 'title', e.target.value)}
                  style={{ flex: 1, fontWeight: 600 }}
                />
                <button
                  type="button"
                  onClick={() => handleRemoveStep(i)}
                  style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer' }}
                >
                  ✕
                </button>
              </div>
              <textarea
                className="admin-input"
                placeholder="Mô tả chi tiết những việc đã làm ở bước này..."
                value={st.description}
                onChange={(e) => handleStepChange(i, 'description', e.target.value)}
                style={{ minHeight: '50px' }}
              />
            </div>
          ))}

          <button
            type="button"
            className="admin-badge"
            onClick={handleAddStep}
            style={{ alignSelf: 'flex-start', cursor: 'pointer', marginTop: '6px' }}
          >
            + Thêm bước tiếp theo
          </button>
        </div>
      );
    }

    case 'callout': {
      const b = block as CalloutBlock;
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', gap: '10px' }}>
            <select
              className="admin-input"
              value={b.calloutType}
              onChange={(e) => onChange({ ...b, calloutType: e.target.value as any })}
              style={{ width: '130px' }}
            >
              <option value="tip">💡 Mẹo (Tip)</option>
              <option value="info">ℹ️ Thông tin (Info)</option>
              <option value="warning">⚠️ Cảnh báo (Warning)</option>
              <option value="note">📝 Ghi chú (Note)</option>
            </select>
            <input
              type="text"
              className="admin-input"
              placeholder="Tiêu đề hộp thông báo..."
              value={b.title || ''}
              onChange={(e) => onChange({ ...b, title: e.target.value })}
              style={{ flex: 1, fontWeight: 600 }}
            />
          </div>
          <textarea
            className="admin-input"
            placeholder="Nội dung lưu ý hoặc mẹo..."
            value={b.text}
            onChange={(e) => onChange({ ...b, text: e.target.value })}
            style={{ minHeight: '60px' }}
          />
        </div>
      );
    }

    case 'quote': {
      const b = block as QuoteBlock;
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <textarea
            className="admin-input"
            placeholder="Nội dung trích dẫn..."
            value={b.quote}
            onChange={(e) => onChange({ ...b, quote: e.target.value })}
            style={{ minHeight: '70px', fontStyle: 'italic' }}
          />
          <div style={{ display: 'flex', gap: '10px' }}>
            <input
              type="text"
              className="admin-input"
              placeholder="Tác giả..."
              value={b.author || ''}
              onChange={(e) => onChange({ ...b, author: e.target.value })}
            />
            <input
              type="text"
              className="admin-input"
              placeholder="Nguồn trích dẫn..."
              value={b.source || ''}
              onChange={(e) => onChange({ ...b, source: e.target.value })}
            />
          </div>
        </div>
      );
    }

    case 'document': {
      const b = block as DocumentBlock;
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', gap: '10px' }}>
            <input
              type="text"
              className="admin-input"
              placeholder="Tên tài liệu / Datasheet..."
              value={b.title}
              onChange={(e) => onChange({ ...b, title: e.target.value })}
              style={{ flex: 2, fontWeight: 600 }}
            />
            <input
              type="text"
              className="admin-input"
              placeholder="Loại file (PDF, ZIP, DOC)..."
              value={b.fileType || 'PDF'}
              onChange={(e) => onChange({ ...b, fileType: e.target.value })}
              style={{ flex: 1 }}
            />
          </div>
          <input
            type="url"
            className="admin-input"
            placeholder="Link công khai tới file tài liệu (Google Drive / GitHub / Web)..."
            value={b.fileUrl}
            onChange={(e) => onChange({ ...b, fileUrl: e.target.value })}
          />
          <input
            type="text"
            className="admin-input"
            placeholder="Mô tả ngắn gọn về tài liệu..."
            value={b.description || ''}
            onChange={(e) => onChange({ ...b, description: e.target.value })}
          />
        </div>
      );
    }

    case 'links': {
      const b = block as ExternalLinksBlock;
      const handleLinkChange = (idx: number, field: string, val: any) => {
        const copy = [...b.links];
        copy[idx] = { ...copy[idx], [field]: val };
        onChange({ ...b, links: copy });
      };

      const handleAddLink = () => {
        onChange({
          ...b,
          links: [...b.links, { label: 'Link mới', url: '', isExternal: true }],
        });
      };

      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <input
            type="text"
            className="admin-input"
            placeholder="Tiêu đề nhóm liên kết..."
            value={b.title || ''}
            onChange={(e) => onChange({ ...b, title: e.target.value })}
          />

          {b.links.map((lk, i) => (
            <div key={i} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <input
                type="text"
                className="admin-input"
                placeholder="Nhãn nút..."
                value={lk.label}
                onChange={(e) => handleLinkChange(i, 'label', e.target.value)}
                style={{ width: '180px' }}
              />
              <input
                type="url"
                className="admin-input"
                placeholder="https://..."
                value={lk.url}
                onChange={(e) => handleLinkChange(i, 'url', e.target.value)}
                style={{ flex: 1 }}
              />
              <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', whiteSpace: 'nowrap' }}>
                <input
                  type="checkbox"
                  checked={lk.isPrimary}
                  onChange={(e) => handleLinkChange(i, 'isPrimary', e.target.checked)}
                />
                Nút đen
              </label>
            </div>
          ))}

          <button
            type="button"
            className="admin-badge"
            onClick={handleAddLink}
            style={{ alignSelf: 'flex-start', cursor: 'pointer' }}
          >
            + Thêm liên kết
          </button>
        </div>
      );
    }

    default:
      return <div>Khối: {block.type}</div>;
  }
};
