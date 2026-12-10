import React from 'react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  isDestructive?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Xác nhận',
  cancelLabel = 'Hủy bỏ',
  onConfirm,
  onCancel,
  isDestructive = true,
}) => {
  if (!isOpen) return null;

  return (
    <div className="admin-modal-backdrop" onClick={onCancel}>
      <div
        className="admin-modal-card"
        style={{ maxWidth: '440px', padding: '30px' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
      >
        <div className="eyebrow mono" style={{ color: isDestructive ? 'var(--accent)' : 'var(--muted)' }}>
          {isDestructive ? 'CẢNH BÁO / CONFIRM ACTION' : 'XÁC NHẬN'}
        </div>
        <h3 id="confirm-dialog-title" style={{ fontSize: '20px', margin: '14px 0 10px', letterSpacing: '-0.03em' }}>
          {title}
        </h3>
        <p style={{ color: '#5e6159', fontSize: '14px', lineHeight: 1.6, margin: '0 0 24px' }}>
          {message}
        </p>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
          <button
            type="button"
            className="admin-button admin-button-secondary"
            onClick={onCancel}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`admin-button ${isDestructive ? 'admin-button-danger' : ''}`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
