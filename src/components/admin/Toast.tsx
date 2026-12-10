import React, { useEffect } from 'react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error';
  text: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onClose }) => {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      onClose();
    }, 4000);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  return (
    <div
      className={`admin-toast ${toast.type}`}
      role="alert"
      aria-live="polite"
    >
      <span className="mono" style={{ fontWeight: 600 }}>
        {toast.type === 'success' ? '✓ THÀNH CÔNG' : '✕ LỖI'}
      </span>
      <span>{toast.text}</span>
      <button
        onClick={onClose}
        style={{
          background: 'none',
          border: 'none',
          color: 'var(--muted)',
          cursor: 'pointer',
          padding: '0 4px',
          marginLeft: '8px',
        }}
        aria-label="Đóng thông báo"
      >
        ✕
      </button>
    </div>
  );
};
