import React, { useState } from 'react';
import { exportPortfolioJson, importPortfolioJson } from '../../services/siteService';

interface DataBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRefreshData: () => Promise<void>;
}

export const DataBackupModal: React.FC<DataBackupModalProps> = ({
  isOpen,
  onClose,
  onRefreshData,
}) => {
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importJson, setImportJson] = useState('');
  const [statusMessage, setStatusMessage] = useState<{ text: string; success: boolean } | null>(null);

  const [confirmRestore, setConfirmRestore] = useState(false);

  if (!isOpen) return null;

  const handleExport = async () => {
    setExporting(true);
    setStatusMessage(null);
    try {
      const jsonStr = await exportPortfolioJson();
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateStr = new Date().toISOString().split('T')[0];
      a.href = url;
      a.download = `portfolio-backup-${dateStr}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setStatusMessage({ text: 'Đã xuất file sao lưu JSON thành công!', success: true });
    } catch (err: any) {
      setStatusMessage({ text: err.message || 'Lỗi khi xuất file sao lưu.', success: false });
    } finally {
      setExporting(false);
    }
  };

  const handleImport = async () => {
    if (!importJson.trim()) {
      setStatusMessage({ text: 'Vui lòng dán nội dung file JSON vào ô bên dưới.', success: false });
      return;
    }

    if (!confirmRestore) {
      setConfirmRestore(true);
      return;
    }

    setImporting(true);
    setConfirmRestore(false);
    setStatusMessage(null);
    try {
      const res = await importPortfolioJson(importJson);
      setStatusMessage({ text: res.message, success: res.success });
      if (res.success) {
        await onRefreshData();
      }
    } catch (err: any) {
      setStatusMessage({ text: err.message || 'Lỗi khi nhập dữ liệu.', success: false });
    } finally {
      setImporting(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setImportJson(content);
    };
    reader.readAsText(file);
  };

  return (
    <div className="admin-modal-backdrop" onClick={onClose}>
      <div
        className="admin-modal-card"
        style={{ maxWidth: '640px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <div className="eyebrow mono" style={{ marginBottom: '6px' }}>
              SAO LƯU & KHÔI PHỤC (BACKUP / RESTORE)
            </div>
            <h3 style={{ fontSize: '22px', margin: 0, letterSpacing: '-0.03em' }}>
              Quản trị dữ liệu JSON
            </h3>
          </div>
          <button
            onClick={onClose}
            className="mono"
            style={{ background: 'none', border: '1px solid var(--line)', padding: '6px 12px', cursor: 'pointer' }}
          >
            ĐÓNG [ESC]
          </button>
        </div>

        {statusMessage && (
          <div
            style={{
              padding: '12px 16px',
              fontSize: '13px',
              marginBottom: '20px',
              background: statusMessage.success ? '#edf5ed' : '#f8e9e4',
              color: statusMessage.success ? '#226027' : '#8b2b13',
              border: `1px solid ${statusMessage.success ? '#8bc38f' : '#e58a6c'}`,
            }}
          >
            {statusMessage.text}
          </div>
        )}

        {/* Export Section */}
        <div style={{ background: '#faf9f5', border: '1px solid var(--line)', padding: '20px', marginBottom: '24px' }}>
          <h4 style={{ fontSize: '15px', margin: '0 0 6px', fontWeight: 600 }}>
            1. Xuất dữ liệu Portfolio (Export JSON)
          </h4>
          <p style={{ color: 'var(--muted)', fontSize: '13px', margin: '0 0 14px', lineHeight: 1.5 }}>
            Tải về toàn bộ dự án, danh mục, tags, trường tùy chỉnh và nội dung website thành một file JSON duy nhất để lưu trữ an toàn.
          </p>
          <button
            type="button"
            className="admin-button"
            onClick={handleExport}
            disabled={exporting}
          >
            {exporting ? 'Đang đóng gói dữ liệu...' : 'Tải về file Backup JSON 💾'}
          </button>
        </div>

        {/* Import Section */}
        <div style={{ background: '#faf9f5', border: '1px solid var(--line)', padding: '20px' }}>
          <h4 style={{ fontSize: '15px', margin: '0 0 6px', fontWeight: 600 }}>
            2. Khôi phục dữ liệu (Import JSON)
          </h4>
          <p style={{ color: 'var(--muted)', fontSize: '13px', margin: '0 0 12px', lineHeight: 1.5 }}>
            Chọn file backup hoặc dán trực tiếp mã JSON vào ô dưới để đồng bộ vào Cloud Firestore:
          </p>

          <input
            type="file"
            accept=".json"
            onChange={handleFileUpload}
            style={{ marginBottom: '12px', fontSize: '12px' }}
          />

          <textarea
            className="admin-input admin-textarea"
            placeholder="Dán nội dung JSON vào đây..."
            value={importJson}
            onChange={(e) => setImportJson(e.target.value)}
            style={{ minHeight: '130px', fontFamily: 'var(--mono)', fontSize: '11px', marginBottom: '14px' }}
          />

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="admin-button"
              style={{ background: 'var(--accent)', borderColor: 'var(--accent)' }}
              onClick={handleImport}
              disabled={importing}
            >
              {importing
                ? 'Đang nạp vào Firestore...'
                : confirmRestore
                ? 'Xác nhận nạp dữ liệu JSON vào Firestore ↗'
                : 'Bắt đầu Khôi phục dữ liệu (Import) ↗'}
            </button>
            {confirmRestore && !importing && (
              <button
                type="button"
                className="admin-button admin-button-secondary"
                onClick={() => setConfirmRestore(false)}
              >
                Hủy xác nhận
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
